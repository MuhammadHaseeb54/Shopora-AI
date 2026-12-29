import logging
import os
import re
import sys
from typing import Any, Dict, List, Optional

import httpx
from dotenv import load_dotenv

_SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if _SCRIPT_DIR not in sys.path:
    sys.path.insert(0, _SCRIPT_DIR)

import database

load_dotenv()

logger = logging.getLogger("novashop.rag")

SCRIPT_DIR = _SCRIPT_DIR
FAISS_INDEX_PATH = (
    "/tmp/faiss_index"
    if os.getenv("VERCEL")
    else os.path.join(SCRIPT_DIR, "faiss_index")
)
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

# Optional LangChain / FAISS / HuggingFace / Groq imports
LANGCHAIN_AVAILABLE = False
try:
    from langchain.schema import Document
    from langchain_community.vectorstores import FAISS
    from langchain_huggingface import HuggingFaceEmbeddings
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from langchain_groq import ChatGroq
    from langchain_core.prompts import PromptTemplate
    from langchain_core.output_parsers import StrOutputParser

    LANGCHAIN_AVAILABLE = True
except Exception as import_err:
    logger.warning(
        "LangChain/FAISS/Groq packages unavailable (%s). Using grounded lexical RAG fallback.",
        import_err,
    )

STOP_WORDS = {
    "i", "me", "my", "need", "want", "looking", "for", "a", "an", "the", "some",
    "show", "find", "give", "recommend", "best", "good", "top", "rated", "cheap",
    "budget", "under", "below", "less", "than", "over", "above", "with", "and",
    "or", "in", "on", "to", "of", "products", "product", "items", "item", "gifts",
    "gift", "please", "can", "you", "help", "compare", "between", "vs", "which",
    "should", "buy", "is", "are", "that", "this", "these", "those",
}


class RAGService:
    """
    Hybrid RAG service:
    - Uses LangChain + HuggingFaceEmbeddings (all-MiniLM-L6-v2) + persistent FAISS + Groq LLM
      when packages and GROQ_API_KEY are configured.
    - Gracefully falls back to grounded lexical retrieval over the SQLite product catalog
      when optional AI packages or GROQ_API_KEY are missing, so API routes remain functional
      and strictly grounded in real catalog data.
    """

    def __init__(self, db_path: str = database.DB_PATH):
        self.db_path = db_path
        self.embeddings = None
        self.vectorstore = None
        self.llm = None
        self.prompt = None
        self.mode = "lexical_fallback"
        self.warning: Optional[str] = None

        self._initialize_pipeline()

    def _validate_products(self, products: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        valid = []
        for p in products:
            if p.get("id") is not None and p.get("name") and p.get("price") is not None:
                valid.append(p)
        return valid

    def _build_documents(self, products: List[Dict[str, Any]]):
        docs = []
        for product in products:
            features_str = ", ".join(product.get("features", []))
            specs_str = ", ".join(
                f"{k}: {v}" for k, v in (product.get("specifications") or {}).items()
            )
            combined_text = (
                f"Product Name: {product.get('name', '')}. "
                f"Brand: {product.get('brand', '')}. "
                f"Category: {product.get('category', '')}. "
                f"Price: ${product.get('price', '')}. "
                f"Rating: {product.get('rating', '')}/5 ({product.get('reviews', 0)} reviews). "
                f"Availability: {'In Stock' if product.get('inStock', True) else 'Out of Stock'}. "
                f"Features: {features_str}. "
                f"Specifications: {specs_str}. "
                f"Description: {product.get('description', '')}"
            )
            docs.append(
                Document(
                    page_content=combined_text,
                    metadata={
                        "id": product.get("id"),
                        "name": product.get("name"),
                        "brand": product.get("brand", ""),
                        "category": product.get("category"),
                        "price": float(product.get("price", 0)),
                        "rating": float(product.get("rating", 0)),
                        "inStock": bool(product.get("inStock", True)),
                        "image": product.get("image", ""),
                    },
                )
            )
        return docs

    def _initialize_pipeline(self):
        groq_key = os.getenv("GROQ_API_KEY")

        if not LANGCHAIN_AVAILABLE:
            if groq_key:
                self.mode = "groq_rag"
                self.warning = None
                logger.info(
                    "Initialized lightweight Groq RAG mode (%s) over SQLite catalog.",
                    GROQ_MODEL,
                )
                return
            self.warning = (
                "GROQ_API_KEY not configured in environment. "
                "Running grounded lexical RAG over the live SQLite catalog."
            )
            self.mode = "lexical_fallback"
            return

        if not groq_key:
            self.warning = (
                "GROQ_API_KEY not configured in environment. "
                "Running grounded lexical fallback until GROQ_API_KEY is set."
            )
            self.mode = "lexical_fallback"
            return

        try:
            self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
            if os.path.exists(FAISS_INDEX_PATH):
                logger.info("Loading persistent FAISS index from '%s'", FAISS_INDEX_PATH)
                self.vectorstore = FAISS.load_local(
                    FAISS_INDEX_PATH,
                    self.embeddings,
                    allow_dangerous_deserialization=True,
                )
            else:
                self.rebuild_index()

            self.llm = ChatGroq(model=GROQ_MODEL, temperature=0.4)
            self.prompt = PromptTemplate.from_template(
                """
You are ShopBot, an expert AI shopping concierge for Shopora AI.
Answer strictly using the PRODUCT CONTEXT below. Never invent products, prices, or specifications not present in the context.
If no retrieved products fit the user's request, clearly say so and suggest how to broaden their search.
Briefly explain WHY each recommended product fits the user's budget or use case.

RECENT CONVERSATION:
{history}

PRODUCT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""
            )
            self.mode = "faiss_groq_rag"
            self.warning = None
            logger.info("Full FAISS + Groq RAG pipeline initialized (%s).", GROQ_MODEL)
        except Exception as exc:
            logger.exception("Failed to initialize FAISS/Groq pipeline: %s", exc)
            self.warning = f"RAG initialization fallback: {exc}"
            self.mode = "lexical_fallback"

    def rebuild_index(self) -> bool:
        """Rebuild and persist FAISS vector store from current SQLite products."""
        if not LANGCHAIN_AVAILABLE or not self.embeddings:
            return False
        products = self._validate_products(database.get_all_products(self.db_path))
        if not products:
            return False
        docs = self._build_documents(products)
        splitter = RecursiveCharacterTextSplitter(chunk_size=450, chunk_overlap=60)
        chunks = splitter.split_documents(docs)
        self.vectorstore = FAISS.from_documents(chunks, self.embeddings)
        self.vectorstore.save_local(FAISS_INDEX_PATH)
        logger.info("Rebuilt FAISS index with %d products (%d chunks).", len(products), len(chunks))
        return True

    def _extract_constraints(self, query_text: str) -> Dict[str, Any]:
        lower = query_text.lower()
        max_price = None
        min_price = None

        m_max = re.search(r"(?:under|below|less than|max|budget of?)\s*\$?(\d+(?:\.\d+)?)", lower)
        if m_max:
            max_price = float(m_max.group(1))
        elif "cheap" in lower or "affordable" in lower:
            max_price = 60.0

        m_min = re.search(r"(?:over|above|more than|at least)\s*\$?(\d+(?:\.\d+)?)", lower)
        if m_min:
            min_price = float(m_min.group(1))

        wants_top = any(w in lower for w in ("best", "top", "highest", "popular", "recommended"))
        wants_compare = any(w in lower for w in ("compare", " vs ", "versus", "difference"))

        return {
            "max_price": max_price,
            "min_price": min_price,
            "wants_top": wants_top,
            "wants_compare": wants_compare,
        }

    def _lexical_retrieve(
        self,
        query_text: str,
        max_price: Optional[float] = None,
        min_price: Optional[float] = None,
        category: Optional[str] = None,
        limit: int = 4,
    ) -> List[Dict[str, Any]]:
        products = database.get_all_products(
            self.db_path,
            category=category,
            max_price=max_price,
            in_stock_only=False,
        )
        if min_price is not None:
            products = [p for p in products if p["price"] >= min_price]

        lower = query_text.lower()
        tokens = [
            w
            for w in re.sub(r"[^a-z0-9\s]", " ", lower).split()
            if len(w) > 1 and w not in STOP_WORDS and not w.isdigit()
        ]
        constraints = self._extract_constraints(query_text)

        scored = []
        for p in products:
            name_l = p["name"].lower()
            brand_l = p.get("brand", "").lower()
            cat_l = p["category"].lower()
            desc_l = p["description"].lower()
            feat_l = " ".join(p.get("features", [])).lower()
            specs_l = " ".join(
                f"{k} {v}" for k, v in (p.get("specifications") or {}).items()
            ).lower()

            score = 0.0
            for tok in tokens:
                if tok in name_l:
                    score += 7.0
                if tok in brand_l:
                    score += 5.0
                if tok in cat_l:
                    score += 4.5
                if tok in feat_l:
                    score += 3.5
                if tok in specs_l:
                    score += 2.5
                if tok in desc_l:
                    score += 2.0

            if constraints["wants_top"]:
                score += p["rating"] * 1.1

            if not tokens:
                score += p["rating"] + (p.get("reviews", 0) / 1000.0)

            scored.append((score, p))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        min_threshold = 6.5 if (tokens and constraints["wants_top"]) else (0.5 if tokens else 0.0)
        matched = [p for s, p in scored if s > min_threshold][:limit]
        return matched

    def query(
        self,
        query_text: str,
        history: Optional[List[Dict[str, str]]] = None,
        category: Optional[str] = None,
        max_price: Optional[float] = None,
    ) -> Dict[str, Any]:
        constraints = self._extract_constraints(query_text)
        eff_max = max_price if max_price is not None else constraints["max_price"]
        eff_min = constraints["min_price"]

        # Full FAISS + Groq RAG path (single retrieval pass)
        if self.mode == "faiss_groq_rag" and self.vectorstore and self.llm and self.prompt:
            raw_docs = self.vectorstore.similarity_search(query_text, k=8)
            filtered_docs = []
            seen_ids = set()
            products = []

            for doc in raw_docs:
                meta = doc.metadata
                pid = meta.get("id")
                if pid in seen_ids:
                    continue
                if eff_max is not None and float(meta.get("price", 0)) > eff_max:
                    continue
                if eff_min is not None and float(meta.get("price", 0)) < eff_min:
                    continue
                if category and str(meta.get("category", "")).lower() != category.lower():
                    continue
                seen_ids.add(pid)
                filtered_docs.append(doc)
                full_prod = database.get_product_by_id(int(pid), self.db_path)
                products.append(full_prod or meta)
                if len(products) >= 4:
                    break

            context_str = (
                "\n\n".join(d.page_content for d in filtered_docs)
                if filtered_docs
                else "No matching products found in the catalog for these constraints."
            )
            history_str = "None"
            if history:
                history_str = "\n".join(
                    f"{t.get('role', 'user').capitalize()}: {t.get('content', '')}"
                    for t in history[-6:]
                )

            chain = self.prompt | self.llm | StrOutputParser()
            llm_response = chain.invoke(
                {
                    "history": history_str,
                    "context": context_str,
                    "question": query_text,
                }
            )
            return {
                "response": llm_response,
                "products": products,
                "sources": [str(p.get("id")) for p in products],
                "mode": self.mode,
            }

        # Grounded lexical retrieval (optionally paired with direct Groq REST LLM)
        products = self._lexical_retrieve(
            query_text,
            max_price=eff_max,
            min_price=eff_min,
            category=category,
            limit=4,
        )

        if self.mode == "groq_rag" and os.getenv("GROQ_API_KEY"):
            llm_reply = self._call_groq_chat(query_text, products[:4], history)
            if llm_reply:
                return {
                    "response": llm_reply,
                    "products": products[:3],
                    "sources": [str(p["id"]) for p in products[:3]],
                    "mode": self.mode,
                }

        if not products:
            budget_note = f" under ${eff_max:.0f}" if eff_max is not None else ""
            return {
                "response": (
                    f"I couldn't find an exact catalog match{budget_note} for \"{query_text}\". "
                    "Try broadening your budget or asking about Electronics, Home & Garden, "
                    "Sports, Clothing, Beauty & Personal Care, Office Supplies, or Accessories."
                ),
                "products": [],
                "sources": [],
                "mode": self.mode,
            }

        if constraints["wants_compare"] and len(products) >= 2:
            cmp = self.compare_products([p["id"] for p in products[:3]], query_text)
            return {
                "response": cmp["summary"],
                "products": products[:3],
                "sources": [str(p["id"]) for p in products[:3]],
                "mode": self.mode,
                "comparison": cmp,
            }

        reasons = []
        for p in products[:3]:
            top_feat = (p.get("features") or [p["category"]])[0]
            reasons.append(
                f"• {p['name']} (${p['price']:.2f}, ★ {p['rating']:.1f}) — stands out for {top_feat}."
            )
        budget_note = f" within your ${eff_max:.0f} budget" if eff_max is not None else ""
        response_text = (
            f"Based on our catalog{budget_note}, here are the strongest matches:\n"
            + "\n".join(reasons)
            + "\nClick any card below to inspect specs or add it straight to your bag."
        )
        return {
            "response": response_text,
            "products": products[:3],
            "sources": [str(p["id"]) for p in products[:3]],
            "mode": self.mode,
        }

    def _call_groq_chat(
        self,
        query_text: str,
        products: List[Dict[str, Any]],
        history: Optional[List[Dict[str, str]]] = None,
    ) -> Optional[str]:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            return None
        context_lines = []
        for p in products:
            feats = ", ".join(p.get("features", [])[:4])
            context_lines.append(
                f"- {p['name']} (Brand: {p.get('brand', '')}, Category: {p['category']}, "
                f"Price: ${p['price']:.2f}, Rating: {p['rating']:.1f}/5, "
                f"InStock: {p.get('inStock', True)}, Features: {feats}): {p.get('description', '')}"
            )
        context_str = (
            "\n".join(context_lines)
            if context_lines
            else "No matching products found in the catalog for these constraints."
        )
        messages: List[Dict[str, str]] = [
            {
                "role": "system",
                "content": (
                    "You are ShopBot, an expert AI shopping concierge for Shopora AI. "
                    "Answer strictly using the PRODUCT CONTEXT provided. Never invent products, prices, "
                    "or specifications. Briefly explain why each recommended product fits the shopper's request.\n\n"
                    f"PRODUCT CONTEXT:\n{context_str}"
                ),
            }
        ]
        if history:
            for turn in history[-6:]:
                role = "assistant" if turn.get("role") == "assistant" else "user"
                messages.append({"role": role, "content": str(turn.get("content", ""))})
        messages.append({"role": "user", "content": query_text})

        try:
            resp = httpx.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": GROQ_MODEL,
                    "messages": messages,
                    "temperature": 0.4,
                    "max_tokens": 350,
                },
                timeout=12.0,
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()
        except Exception as exc:
            logger.warning("Groq REST fallback failed (%s); using lexical response.", exc)
            return None

    def recommend_products(
        self,
        viewed_ids: List[int],
        wishlist_ids: List[int],
        cart_ids: List[int],
        purchased_ids: List[int],
        limit: int = 8,
    ) -> Dict[str, Any]:
        all_products = database.get_all_products(self.db_path)
        exclude = set(cart_ids) | set(purchased_ids)
        seed_ids = list(dict.fromkeys(viewed_ids + wishlist_ids + cart_ids + purchased_ids))

        if not seed_ids:
            top = sorted(
                [p for p in all_products if p["inStock"]],
                key=lambda x: (x["rating"], x["reviews"]),
                reverse=True,
            )[:limit]
            return {
                "strategy": "popular_fallback",
                "reason": "Top-rated favorites from the Shopora AI catalog",
                "products": top,
            }

        cat_weights: Dict[str, float] = {}
        seed_products = [p for p in all_products if p["id"] in seed_ids]
        for p in seed_products:
            weight = 1.0
            if p["id"] in wishlist_ids:
                weight += 1.5
            if p["id"] in cart_ids:
                weight += 2.0
            cat_weights[p["category"]] = cat_weights.get(p["category"], 0.0) + weight

        avg_price = (
            sum(p["price"] for p in seed_products) / len(seed_products)
            if seed_products
            else 100.0
        )

        scored = []
        for p in all_products:
            if p["id"] in exclude or not p["inStock"]:
                continue
            score = cat_weights.get(p["category"], 0.0) * 3.0
            score += p["rating"] * 0.8
            price_diff = abs(p["price"] - avg_price) / max(avg_price, 1.0)
            score += max(0.0, 1.5 - price_diff)
            if p["id"] in viewed_ids:
                score -= 1.0
            scored.append((score, p))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        top_cat = max(cat_weights.items(), key=lambda kv: kv[1])[0]
        return {
            "strategy": "personalized",
            "reason": f"Tailored from your interest in {top_cat} and recent activity",
            "products": [p for _, p in scored[:limit]],
        }

    def compare_products(
        self, product_ids: List[int], use_case: Optional[str] = None
    ) -> Dict[str, Any]:
        items = [
            p
            for pid in product_ids[:3]
            if (p := database.get_product_by_id(int(pid), self.db_path)) is not None
        ]
        if len(items) < 2:
            raise ValueError("At least 2 valid product IDs are required for comparison.")

        cheapest = min(items, key=lambda x: x["price"])
        highest_rated = max(items, key=lambda x: (x["rating"], x["reviews"]))

        analysis = []
        for item in items:
            pros = list(item.get("features", [])[:3])
            if item["id"] == cheapest["id"]:
                pros.insert(0, f"Lowest price at ${item['price']:.2f}")
            if item["id"] == highest_rated["id"]:
                pros.insert(0, f"Highest rated ({item['rating']:.1f}★)")

            cons = []
            if item["price"] > cheapest["price"] * 1.4:
                cons.append(f"Higher price than {cheapest['name']} (${cheapest['price']:.2f})")
            if not item.get("inStock", True):
                cons.append("Currently out of stock")
            if not cons:
                cons.append("No major drawbacks noted in catalog specs")

            best_for = (
                f"Budget-conscious buyers seeking {item['category']}"
                if item["id"] == cheapest["id"]
                else (
                    f"Quality-first buyers prioritizing customer satisfaction ({item['rating']:.1f}★)"
                    if item["id"] == highest_rated["id"]
                    else f"Balanced everyday use in {item['category']}"
                )
            )
            analysis.append(
                {
                    "id": item["id"],
                    "name": item["name"],
                    "price": item["price"],
                    "rating": item["rating"],
                    "reviews": item["reviews"],
                    "pros": pros[:4],
                    "cons": cons,
                    "bestFor": best_for,
                    "specifications": item.get("specifications", {}),
                }
            )

        focus = f" for {use_case}" if use_case else ""
        summary = (
            f"Comparing {len(items)} products{focus}: "
            f"{cheapest['name']} is the best value at ${cheapest['price']:.2f}, while "
            f"{highest_rated['name']} leads on customer satisfaction ({highest_rated['rating']:.1f}★ across "
            f"{highest_rated['reviews']} reviews)."
        )
        return {
            "summary": summary,
            "bestValueId": cheapest["id"],
            "topRatedId": highest_rated["id"],
            "items": analysis,
            "groundedInCatalog": True,
        }

    def summarize_reviews(
        self, product_id: int, reviews: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        if len(reviews) < 2:
            return {
                "productId": product_id,
                "sufficientData": False,
                "message": "At least 2 customer reviews are required before generating an AI review summary.",
                "reviewCount": len(reviews),
            }

        positives = [r for r in reviews if float(r.get("rating", 0)) >= 4]
        negatives = [r for r in reviews if float(r.get("rating", 0)) <= 3]
        avg_rating = sum(float(r.get("rating", 0)) for r in reviews) / len(reviews)

        theme_keywords = [
            "quality", "battery", "comfort", "design", "price", "value",
            "delivery", "packaging", "sound", "durable", "lightweight", "easy",
            "fast", "fit", "size", "material",
        ]
        all_text = " ".join(str(r.get("comment", "")).lower() for r in reviews)
        mentioned = [kw.capitalize() for kw in theme_keywords if kw in all_text][:5]

        sentiment = (
            "Overwhelmingly Positive"
            if avg_rating >= 4.5
            else "Positive"
            if avg_rating >= 3.8
            else "Mixed"
            if avg_rating >= 2.8
            else "Critical"
        )

        pos_summary = (
            f"{len(positives)} of {len(reviews)} reviewers rated this 4★ or higher, highlighting "
            + (", ".join(mentioned[:3]).lower() if mentioned else "overall satisfaction and build quality")
            + "."
            if positives
            else "No 4★–5★ reviews submitted yet."
        )
        neg_summary = (
            f"{len(negatives)} reviewer(s) noted room for improvement: "
            + "; ".join(str(r.get("comment", ""))[:90] for r in negatives[:2])
            if negatives
            else "No negative complaints reported across submitted reviews."
        )

        return {
            "productId": product_id,
            "sufficientData": True,
            "isAiGenerated": True,
            "reviewCount": len(reviews),
            "averageRating": round(avg_rating, 2),
            "sentiment": sentiment,
            "positiveSummary": pos_summary,
            "negativeSummary": neg_summary,
            "frequentlyMentioned": mentioned or ["Quality", "Value"],
            "commonComplaints": [str(r.get("comment", ""))[:100] for r in negatives[:2]],
        }

    def generate_product_description(
        self,
        name: str,
        category: str,
        brand: Optional[str] = None,
        features: Optional[List[str]] = None,
        specifications: Optional[Dict[str, str]] = None,
    ) -> Dict[str, Any]:
        feats = [f.strip() for f in (features or []) if f.strip()]
        specs = specifications or {}
        brand_label = (brand or "").strip()

        if self.mode == "faiss_groq_rag" and self.llm:
            prompt = (
                f"Write a concise, compelling 2-sentence e-commerce product description for:\n"
                f"Name: {name}\nBrand: {brand_label or 'NovaShop'}\nCategory: {category}\n"
                f"Features: {', '.join(feats) or 'N/A'}\n"
                f"Specifications: {', '.join(f'{k}: {v}' for k, v in specs.items()) or 'N/A'}\n"
                f"Use ONLY the provided facts. Do not invent claims."
            )
            generated = (self.llm | StrOutputParser()).invoke(prompt).strip()
            return {"description": generated, "source": f"groq:{GROQ_MODEL}"}

        # Deterministic grounded description builder
        prefix = f"The {brand_label} {name}" if brand_label and not name.lower().startswith(brand_label.lower()) else f"The {name}"
        feat_clause = (
            f" combines {', '.join(feats[:3])}"
            if feats
            else f" delivers dependable everyday performance in {category}"
        )
        spec_items = [f"{k}: {v}" for k, v in list(specs.items())[:2]]
        spec_clause = f" Key specs include {' and '.join(spec_items)}." if spec_items else ""
        description = (
            f"{prefix}{feat_clause}, thoughtfully crafted for modern {category.lower()} enthusiasts."
            f"{spec_clause}"
        )
        return {"description": description, "source": "grounded_template"}
