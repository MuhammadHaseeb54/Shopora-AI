# Shopora AI — AI-Powered RAG-Based E-Commerce Platform

Shopora AI is a full-stack, AI-powered e-commerce web application built with **React 19 + Vite** on the frontend and a **FastAPI + SQLite + RAG (LangChain / FAISS / HuggingFace / Groq)** backend.

It combines a complete multi-page editorial storefront with an intelligent AI shopping concierge (**ShopBot**), personalized recommendations, grounded product comparison, AI review intelligence, and a full **Seller Studio** with AI copywriting.

---

## Key Features

### Storefront & Shopping Experience
- **Editorial Landing Page (`/`)**: Standalone front page with a 3-card product collage, signature collections, platform pillars, verified reviews, and direct entry into the store.
- **Main Storefront (`/store`)**: Split hero with rotating product spotlight, value perks ribbon, trending spotlight, category pills, max-price slider, in-stock filter, sorting, Load More pagination, personalized recommendations, and Recently Explored.
- **Advanced Search (`/search`)**: Live Navbar autocomplete dropdown (matching product name, brand, category, and description), recent search history, trending searches, full search results filtering/sorting, and helpful no-results suggestions.
- **Dedicated Category Pages (`/category/:categoryName`)**: Department hero banners, popular brand filter chips, featured picks, filtering, sorting, and related categories.
- **Deals & Offers (`/deals`)**: Real catalog pricing with active promo code cards (`WELCOME20` for 20% off, `SAVE10` for 10% off, free shipping over $100), Under-$50 finds, Best Sellers, and Editor's Picks.
- **Product Details (`/product/:id`)**: Multi-view image gallery, color & size variants, quantity stepper, technical specifications grid, customer reviews, AI Review Intelligence summary, similar products, and *Because You Viewed* recommendations.
- **Shopping Cart, Mini Cart Drawer & Demo Checkout (`/cart`)**: Slide-out mini cart drawer, full cart with quantity controls, free-shipping progress bar, promo code validation, shipping + optional separate billing details, and **5 Demo Payment Gateways** (Stripe Card, PayPal, JazzCash, EasyPaisa, Cash on Delivery).
- **Order History & 5-Stage Order Tracking (`/orders`, `/track`, `/track/:orderNumber`)**: Persistent order receipts and an interactive 5-stage tracking timeline (*Order Placed → Processing → Shipped → Out for Delivery → Delivered*).
- **Customer Account Dashboard (`/account`)**: Clearly labelled Demo Guest Account with profile preferences, saved addresses (add/remove), order receipts, and wishlist overview—structured for future JWT/OAuth integration.
- **Wishlist (`/wishlist`) & Side-by-Side Comparison**: Save favorites (`Add All to Cart`) and compare up to 3 products side-by-side with grounded AI insights.
- **Visual Product Search (`/visual-search`)**: Image upload, preview, and FastAPI multipart validation endpoint (`POST /visual-search`), ready for OpenCLIP/ViT embeddings.
- **Dual Themes**: **Aurora Light** (`#F8F7FF`, `#FFFFFF`, `#7557E8`, `#24B8CF`, `#FF719A`) and **Aurora Dark** (`#111122`, `#1C1C32`, `#927AFF`, `#27D5D0`, `#FF75B7`), enhanced with subtle Framer Motion transitions.

### AI & RAG Capabilities
- **ShopBot AI Concierge**: Understands natural-language budgets and use cases (*"Headphones under $250"*), explains *why* each product matches, supports conversation history, renders in-chat comparison cards, and lets users add items to cart or compare directly from chat.
- **Hybrid RAG Pipeline**: Uses **LangChain + HuggingFace (`all-MiniLM-L6-v2`) + persistent FAISS + Groq (`llama-3.1-8b-instant`)** when configured, and gracefully falls back to grounded lexical retrieval over SQLite (backend) or the local catalog (frontend) when optional packages or `GROQ_API_KEY` are absent.
- **Personalized Recommendations**: Combines recently viewed items, wishlist, cart, and order history (`POST /recommendations`) with a transparent popular-items fallback.
- **AI Product Comparison (`POST /compare`)**: Grounded strictly in real catalog prices, ratings, features, and specifications—never invents missing specs.
- **AI Review Intelligence (`POST /review-summary`)**: Generates positive/negative summaries, sentiment, and recurring themes strictly from actual customer reviews (requires at least 2 reviews and is clearly separated from original reviews).
- **Seller Studio (`/add-product`)**: Dashboard KPIs, simulated+live product analytics (clearly labelled), full product CRUD (add, edit, delete, stock updates, local image upload), and an **AI Product Description Generator** (`POST /generate-description`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router DOM 7, Framer Motion, Context API + `localStorage`, Custom CSS Design System |
| **Backend API** | FastAPI, Uvicorn, Pydantic v2, Python-Multipart, SQLite (`rag/data/novashop.db`) |
| **RAG & AI** | LangChain, FAISS (`faiss-cpu`), HuggingFace Embeddings (`all-MiniLM-L6-v2`), Groq (`llama-3.1-8b-instant`), Grounded Lexical Fallback |

---

## Project Structure

```text
RAG_Based_Ecommerce_Store-main/
├── ecommerce-website/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── services/api.js                # Centralized FastAPI HTTP client
│       ├── utils/aiEngine.js              # Grounded fallback AI, recommendations, compare, review intelligence
│       ├── data/data.js                   # 113 curated products & categories
│       ├── components/
│       │   ├── Navbar.jsx                 # Sticky nav + live search suggestions dropdown
│       │   ├── Footer.jsx
│       │   ├── ChatWindow.jsx             # ShopBot AI concierge + in-chat comparison
│       │   ├── MiniCartDrawer.jsx         # Slide-out shopping bag
│       │   ├── CompareDrawer.jsx          # Floating bar + side-by-side matrix
│       │   ├── RecommendedSection.jsx     # Personalized AI recommendations
│       │   ├── ProductCard.jsx / ProductList.jsx / ProductDetail.jsx
│       │   ├── QuickViewModal.jsx / Cart.jsx / ToastContainer.jsx
│       └── pages/
│           ├── _CartContext.jsx           # Global state + localStorage + backend sync
│           ├── WelcomePage.jsx            # Standalone editorial front page (/)
│           ├── HomePage.jsx               # Main storefront (/store)
│           ├── SearchPage.jsx             # Advanced search (/search)
│           ├── CategoryPage.jsx           # Dedicated department pages (/category/:categoryName)
│           ├── DealsPage.jsx              # Deals & promo codes (/deals)
│           ├── ProductPage.jsx            # Product detail + reviews (/product/:id)
│           ├── CartPage.jsx               # Full cart & demo checkout (/cart)
│           ├── WishlistPage.jsx           # Saved favorites (/wishlist)
│           ├── OrdersPage.jsx             # Order receipts (/orders)
│           ├── OrderTrackingPage.jsx      # 5-stage tracking timeline (/track/:orderNumber)
│           ├── AccountPage.jsx            # Demo Guest Account dashboard (/account)
│           ├── VisualSearchPage.jsx       # Visual search UI (/visual-search)
│           └── AddProductPage.jsx         # Seller Studio (/add-product)
└── rag/
    ├── .env.example
    ├── requirements.txt
    ├── database.py                        # SQLite persistence auto-seeded from Product.json
    ├── rag_service.py                     # FAISS + Groq RAG + grounded lexical fallback
    ├── main.py                            # FastAPI REST & AI endpoints
    ├── test_api.py                        # Automated backend test suite
    └── data/Product.json                  # Synced 113-product catalog
```

---

## Installation & Setup

### 1. Frontend Setup
```bash
cd ecommerce-website
npm install
cp .env.example .env   # Optional: customize VITE_API_URL (defaults to http://localhost:8000)
npm run dev
```
The frontend runs at **http://localhost:5173/**.

### 2. Backend Setup (FastAPI + SQLite + Optional Full Vector RAG)
```bash
cd rag
# Core API dependencies (SQLite + grounded lexical RAG works immediately):
pip install fastapi uvicorn python-dotenv pydantic python-multipart httpx

# Optional: install full LangChain + FAISS + HuggingFace + Groq LLM pipeline:
pip install -r requirements.txt
```

Create `rag/.env` from `rag/.env.example`:
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

Start the FastAPI backend:
```bash
python main.py
```
The API runs at **http://127.0.0.1:8000** (interactive Swagger docs at **http://127.0.0.1:8000/docs**).

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health status, SQLite product count, and active `rag_mode` |
| `GET` | `/products` | List products with optional `category`, `search`, `max_price`, `in_stock_only` |
| `GET` | `/products/{id}` | Retrieve a single product by ID |
| `POST` | `/products` | Create a new product in SQLite and rebuild FAISS index if active |
| `PUT` | `/products/{id}` | Update product details, price, or stock |
| `DELETE` | `/products/{id}` | Delete a product from SQLite |
| `POST` | `/chat` | Grounded RAG shopping concierge with conversation history |
| `POST` | `/recommendations` | Personalized product recommendations from user activity |
| `POST` | `/compare` | Grounded side-by-side comparison for 2–3 products |
| `POST` | `/review-summary` | AI sentiment & theme summary from actual customer reviews |
| `POST` | `/generate-description` | AI product description generator for Seller Studio |
| `POST` | `/visual-search` | Image upload & validation endpoint (ready for OpenCLIP embeddings) |

---

## Testing & Verification

### Frontend Build & Lint
```bash
cd ecommerce-website
npm run build
npm run lint
```

### Backend Unit & API Tests
```bash
cd rag
python -m unittest test_api.py -v
```

---

## Demo-Mode Disclosures & Known Limitations
- **Demo Payment Gateways**: Stripe Card, PayPal, JazzCash, EasyPaisa, and Cash on Delivery run in **Sandbox / Demo Mode**. No real money is charged and no secret keys exist in frontend code.
- **Demo Guest Account**: `/account` stores profile details and saved addresses locally in `localStorage` and is clearly labelled as a guest demo account ready for future JWT/OAuth authentication.
- **Simulated Order Tracking & Seller Analytics**: Order tracking stage progression on `/track` and baseline views/clicks in Seller Studio are clearly marked as demo/simulated alongside live session counts.
- **Visual Product Search**: Image upload and FastAPI validation are active, but true visual similarity requires installing an image-embedding model (e.g., OpenCLIP / ViT-B-32) and indexing product photos; the UI clearly communicates this status instead of fabricating matches.
- **Vector RAG + Groq LLM**: Requires installing `rag/requirements.txt` and setting `GROQ_API_KEY` in `rag/.env`. Without them, the backend automatically uses its grounded lexical retrieval fallback over SQLite.
