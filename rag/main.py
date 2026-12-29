import logging
import os
import sys
from typing import Any, Dict, List, Optional

_SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if _SCRIPT_DIR not in sys.path:
    sys.path.insert(0, _SCRIPT_DIR)

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import database
from rag_service import RAGService

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("novashop.api")

app = FastAPI(
    title="Shopora AI E-Commerce RAG API",
    version="3.0.0",
    description="SQLite-backed product catalog with FAISS + Groq RAG search, recommendations, comparisons, and review intelligence.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize SQLite database & RAG service
database.init_db()
rag_service = RAGService()


# ================= SCHEMAS =================
class ProductOut(BaseModel):
    id: int
    name: str
    brand: str = "NovaShop"
    category: str
    price: float
    description: str = ""
    image: str = ""
    rating: float = 4.5
    reviews: int = 0
    inStock: bool = True
    stockCount: int = 25
    badge: str = ""
    features: List[str] = []
    specifications: Dict[str, Any] = {}
    isCustom: bool = False


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    brand: Optional[str] = None
    category: str = Field(..., min_length=2, max_length=80)
    price: float = Field(..., gt=0)
    description: str = Field(..., min_length=5)
    image: Optional[str] = ""
    rating: float = Field(4.8, ge=1.0, le=5.0)
    inStock: bool = True
    stockCount: int = Field(25, ge=0)
    badge: Optional[str] = "New Arrival"
    features: List[str] = []
    specifications: Dict[str, Any] = {}


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=160)
    brand: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    description: Optional[str] = None
    image: Optional[str] = None
    rating: Optional[float] = Field(None, ge=1.0, le=5.0)
    inStock: Optional[bool] = None
    stockCount: Optional[int] = Field(None, ge=0)
    badge: Optional[str] = None
    features: Optional[List[str]] = None
    specifications: Optional[Dict[str, Any]] = None


class ChatTurn(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    user_id: Optional[str] = None
    history: List[ChatTurn] = []
    category: Optional[str] = None
    max_price: Optional[float] = Field(None, gt=0)


class ChatResponse(BaseModel):
    response: str
    sources: List[str] = []
    products: List[Dict[str, Any]] = []
    mode: str = "lexical_fallback"
    comparison: Optional[Dict[str, Any]] = None


class RecommendationRequest(BaseModel):
    viewed_ids: List[int] = []
    wishlist_ids: List[int] = []
    cart_ids: List[int] = []
    purchased_ids: List[int] = []
    limit: int = Field(8, ge=1, le=24)


class CompareRequest(BaseModel):
    product_ids: List[int] = Field(..., min_length=2, max_length=3)
    use_case: Optional[str] = None


class ReviewItem(BaseModel):
    author: str = "Shopper"
    rating: float = Field(..., ge=1.0, le=5.0)
    comment: str = ""


class ReviewSummaryRequest(BaseModel):
    product_id: int
    reviews: List[ReviewItem] = []


class DescriptionRequest(BaseModel):
    name: str = Field(..., min_length=2)
    category: str = Field(..., min_length=2)
    brand: Optional[str] = None
    features: List[str] = []
    specifications: Dict[str, str] = {}


# ================= ROUTES =================
@app.get("/")
def read_root():
    return {
        "message": "Shopora AI E-Commerce RAG API is running.",
        "version": "3.0.0",
        "rag_mode": rag_service.mode,
        "endpoints": [
            "/health",
            "/products",
            "/products/{id}",
            "/chat",
            "/recommendations",
            "/compare",
            "/review-summary",
            "/generate-description",
            "/visual-search",
        ],
    }


@app.get("/health")
def health_check():
    products = database.get_all_products()
    return {
        "status": "healthy",
        "service": "Shopora AI RAG API",
        "database": "sqlite",
        "product_count": len(products),
        "rag_mode": rag_service.mode,
        "rag_initialized": rag_service.mode in ("faiss_groq_rag", "groq_rag"),
        "warning": rag_service.warning,
    }


@app.get("/products")
def list_products(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    max_price: Optional[float] = Query(None, gt=0),
    in_stock_only: bool = Query(False),
):
    items = database.get_all_products(
        category=category,
        search=search,
        max_price=max_price,
        in_stock_only=in_stock_only,
    )
    return {"count": len(items), "products": items}


@app.get("/products/{product_id}")
def get_product(product_id: int):
    product = database.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found.")
    return {"product": product}


@app.post("/products", status_code=201)
def create_product(payload: ProductCreate):
    created = database.create_product(payload.model_dump())
    rag_service.rebuild_index()
    logger.info("Created product id=%s (%s)", created["id"], created["name"])
    return {"product": created}


@app.put("/products/{product_id}")
def update_product(product_id: int, payload: ProductUpdate):
    updated = database.update_product(product_id, payload.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found.")
    rag_service.rebuild_index()
    logger.info("Updated product id=%s", product_id)
    return {"product": updated}


@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    deleted = database.delete_product(product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Product {product_id} not found.")
    rag_service.rebuild_index()
    logger.info("Deleted product id=%s", product_id)
    return {"deleted": True, "id": product_id}


@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    try:
        history_dicts = [turn.model_dump() for turn in request.history]
        result = rag_service.query(
            request.message,
            history=history_dicts,
            category=request.category,
            max_price=request.max_price,
        )
        return ChatResponse(**result)
    except Exception as exc:
        logger.exception("Error in /chat: %s", exc)
        raise HTTPException(status_code=500, detail="Error processing chat query.")


@app.post("/recommendations")
def recommendations_endpoint(request: RecommendationRequest):
    return rag_service.recommend_products(
        viewed_ids=request.viewed_ids,
        wishlist_ids=request.wishlist_ids,
        cart_ids=request.cart_ids,
        purchased_ids=request.purchased_ids,
        limit=request.limit,
    )


@app.post("/compare")
def compare_endpoint(request: CompareRequest):
    try:
        return rag_service.compare_products(
            product_ids=request.product_ids,
            use_case=request.use_case,
        )
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err))


@app.post("/review-summary")
def review_summary_endpoint(request: ReviewSummaryRequest):
    return rag_service.summarize_reviews(
        product_id=request.product_id,
        reviews=[r.model_dump() for r in request.reviews],
    )


@app.post("/generate-description")
def generate_description_endpoint(request: DescriptionRequest):
    return rag_service.generate_product_description(
        name=request.name,
        category=request.category,
        brand=request.brand,
        features=request.features,
        specifications=request.specifications,
    )


@app.post("/visual-search")
async def visual_search_endpoint(file: UploadFile = File(...)):
    """
    Visual search contract endpoint.
    Validates uploaded image and checks whether a CLIP/image-embedding index is configured.
    Never fabricates visual similarity matches when no image-embedding model is installed.
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file (PNG, JPG, WebP).")

    raw_bytes = await file.read()
    size_kb = round(len(raw_bytes) / 1024, 1)

    return {
        "status": "embedding_model_not_configured",
        "filename": file.filename,
        "content_type": file.content_type,
        "size_kb": size_kb,
        "message": (
            "Image received and validated, but no visual embedding model (e.g., OpenCLIP / ViT-B-32) "
            "or precomputed product-image FAISS index is active on this server yet. "
            "Use keyword hints below or enable a CLIP embedding backend to activate true visual similarity."
        ),
        "products": [],
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("PORT", "8000")))
