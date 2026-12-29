import React, { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { CartContext } from "./_CartContext";
import ProductCard from "../components/ProductCard";
import QuickViewModal from "../components/QuickViewModal";
import BrandLogo from "../components/BrandLogo";
import ThemeSwitcher from "../components/ThemeSwitcher";

const CATEGORY_BENTO = [
  {
    name: "Electronics",
    kicker: "Audio & Smart Tech",
    title: "Electronics",
    span: "wide",
    tone: "lavender",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=420&fit=crop",
  },
  {
    name: "Sports",
    kicker: "Running & Fitness",
    title: "Sports",
    span: "normal",
    tone: "sky",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=420&fit=crop",
  },
  {
    name: "Beauty & Personal Care",
    kicker: "Glow & Skincare",
    title: "Beauty",
    span: "normal",
    tone: "blush",
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&h=420&fit=crop",
  },
  {
    name: "Clothing",
    kicker: "Everyday Layers",
    title: "Fashion",
    span: "normal",
    tone: "mint",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&h=420&fit=crop",
  },
  {
    name: "Accessories",
    kicker: "Travel & Carry",
    title: "Accessories",
    span: "normal",
    tone: "lavender",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=420&fit=crop",
  },
  {
    name: "Home & Garden",
    kicker: "Kitchen & Living",
    title: "Home & Living",
    span: "wide",
    tone: "sky",
    image:
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&h=420&fit=crop",
  },
];

const AI_PROMPTS = [
  "Wireless headphones under $250",
  "Compare headphones for music",
  "Best gifts under $50",
];

const WelcomePage = () => {
  const {
    allProducts,
    cartCount,
    wishlist,
    setIsCartDrawerOpen,
    openChatWithPrompt,
    addToCart,
  } = useContext(CartContext);

  const navigate = useNavigate();
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroSearch, setHeroSearch] = useState("");
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const heroProducts = useMemo(() => {
    const ids = [102, 106, 110, 108];
    const picked = ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter(Boolean);
    return picked.length ? picked : allProducts.slice(0, 4);
  }, [allProducts]);

  const activeHero = heroProducts[heroIdx % heroProducts.length];

  const featuredProducts = useMemo(() => {
    const ids = [102, 106, 110, 111];
    const picked = ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter(Boolean);
    return picked.length === 4 ? picked : allProducts.slice(0, 4);
  }, [allProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="landing-page">
      {/* 1. Clean Top Navbar */}
      <header className="landing-nav tpl-top-nav">
        <div className="landing-nav-inner">
          <div className="tpl-nav-left">
            <Link to="/" className="logo">
              <BrandLogo size="sm" />
            </Link>

            <nav className="landing-nav-links">
              <Link to="/store">Store</Link>
              <Link to="/deals">Deals</Link>
              <Link to="/track">Track</Link>
              <Link to="/add-product">Seller Studio</Link>
            </nav>
          </div>

          <form className="tpl-nav-search" onSubmit={handleSearchSubmit}>
            <span>⌕</span>
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
            />
          </form>

          <div className="landing-nav-actions">
            <Link to="/wishlist" className="tpl-icon-btn" title="Wishlist">
              ♡
              {wishlist.length > 0 && (
                <span className="nav-badge">{wishlist.length}</span>
              )}
            </Link>

            <button
              type="button"
              className="tpl-icon-btn"
              onClick={() => setIsCartDrawerOpen(true)}
              aria-label="Open Shopping Bag"
              title="Shopping Bag"
            >
              🛒
              {cartCount > 0 && (
                <span className="nav-badge indigo">{cartCount}</span>
              )}
            </button>

            <ThemeSwitcher />

            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate("/store")}
            >
              Enter Store →
            </button>
          </div>
        </div>
      </header>

      {/* 2. Concise Full-Bleed Aurora Hero */}
      <section className="tpl-fullbleed-hero concise-hero">
        <div className="aurora-orb orb-1" />
        <div className="aurora-orb orb-2" />

        <div className="tpl-hero-container">
          <Motion.div
            className="tpl-hero-left"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
          >
            <span className="tpl-hero-pill">
              ✦ Shopora AI • {allProducts.length} Quality Products
            </span>

            <h1>
              Easy Shopping,
              <br />
              <span>Made Smarter.</span>
            </h1>

            <p>
              Shop electronics, clothes, home items, and daily needs in one
              place. Ask our AI helper anytime to find the best product for
              your budget.
            </p>

            <div className="tpl-hero-btns">
              <button
                type="button"
                className="btn-highlight-cta"
                onClick={() => navigate("/store")}
              >
                Go to Store →
              </button>
              <button
                type="button"
                className="tpl-btn-black"
                onClick={() => openChatWithPrompt("")}
              >
                ✦ Ask AI Helper
              </button>
            </div>

            <div className="tpl-hero-trust-pills">
              <span>
                <i className="dot-cyan" /> Free Delivery $100+
              </span>
              <span>
                <i className="dot-purple" /> 24/7 AI Helper
              </span>
              <span>
                <i className="dot-pink" /> 5 Payment Ways
              </span>
            </div>
          </Motion.div>

          {/* Clean Framed Featured Product Card */}
          {activeHero && (
            <Motion.div
              className="tpl-hero-frame"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.38, delay: 0.05 }}
            >
              <span className="tpl-hero-circle-badge">
                {Number(activeHero.rating).toFixed(1)}★
              </span>

              <button
                type="button"
                className="tpl-hero-spark-btn"
                onClick={() =>
                  openChatWithPrompt(`Tell me about ${activeHero.name}`)
                }
                title="Ask ShopBot AI about this item"
              >
                ✦
              </button>

              <Link
                to={`/product/${activeHero.id}`}
                className="tpl-hero-frame-img"
              >
                <img src={activeHero.image} alt={activeHero.name} />
              </Link>

              <div className="tpl-hero-frame-meta">
                <h3>{activeHero.name}</h3>
                <p>
                  ${Number(activeHero.price).toFixed(2)} • {activeHero.category}
                </p>
              </div>

              <div className="showcase-dots center">
                {heroProducts.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`showcase-dot ${
                      idx === heroIdx % heroProducts.length ? "active" : ""
                    }`}
                    onClick={() => setHeroIdx(idx)}
                    aria-label={`Preview ${item.name}`}
                  />
                ))}
              </div>
            </Motion.div>
          )}
        </div>
      </section>

      {/* 3. Single Clean Category Bento Grid */}
      <section className="landing-section">
        <div className="landing-section-head">
          <div>
            <span className="section-kicker">CATEGORIES</span>
            <h2>Shop by Category</h2>
          </div>
          <Link to="/store" className="section-link">
            See all {allProducts.length} products →
          </Link>
        </div>

        <div className="category-bento-grid">
          {CATEGORY_BENTO.map((cat) => {
            const count = allProducts.filter(
              (p) => p.category === cat.name
            ).length;
            return (
              <Motion.div
                key={cat.name}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.18 }}
                className={`bento-cat-tile ${cat.span} tone-${cat.tone}`}
                onClick={() =>
                  navigate(`/category/${encodeURIComponent(cat.name)}`)
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  navigate(`/category/${encodeURIComponent(cat.name)}`)
                }
              >
                <div className="bento-cat-copy">
                  <span className="bento-cat-kicker">{cat.kicker}</span>
                  <h3>{cat.title}</h3>
                  <span className="bento-cat-count">{count} items</span>
                  <span className="bento-cat-btn">SHOP NOW →</span>
                </div>
                <div className="bento-cat-media">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                </div>
              </Motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Products (Clean 4-Card Row) */}
      <section className="landing-section compact-top">
        <div className="landing-section-head">
          <div>
            <span className="section-kicker">TOP PICKS</span>
            <h2>Featured Products</h2>
          </div>
          <Link to="/store" className="btn-primary">
            View Full Store →
          </Link>
        </div>

        <div className="product-grid">
          {featuredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 5. Compact AI Concierge Banner + 4-Column Trust Strip */}
      <section className="landing-section compact-top">
        <div className="concise-ai-banner">
          <div className="concise-ai-copy">
            <span className="aurora-eyebrow">✦ SHOPORA AI HELPER</span>
            <h2>Not Sure What to Buy? Ask ShopBot.</h2>
            <p>
              Tell ShopBot your budget or compare products side-by-side—it picks
              real items straight from our store.
            </p>
            <div className="ai-promo-prompts">
              {AI_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="ai-promo-chip"
                  onClick={() => openChatWithPrompt(p)}
                >
                  ✦ “{p}”
                </button>
              ))}
            </div>
          </div>

          {activeHero && (
            <div className="concise-ai-card">
              <img src={activeHero.image} alt={activeHero.name} />
              <div>
                <small>Top AI Recommendation</small>
                <strong>{activeHero.name}</strong>
                <span>${Number(activeHero.price).toFixed(2)}</span>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => addToCart(activeHero, 1)}
              >
                + Add
              </button>
            </div>
          )}
        </div>

        <div className="tpl-trust-bar concise-trust">
          <div className="tpl-trust-item">
            <span className="tpl-trust-icon">🚚</span>
            <div>
              <strong>FREE SHIPPING</strong>
              <span>Orders over $100</span>
            </div>
          </div>
          <div className="tpl-trust-item">
            <span className="tpl-trust-icon">🛡</span>
            <div>
              <strong>SECURE CHECKOUT</strong>
              <span>5 demo gateways</span>
            </div>
          </div>
          <div className="tpl-trust-item">
            <span className="tpl-trust-icon">🏷</span>
            <div>
              <strong>PROMO CODES</strong>
              <span>WELCOME20 & SAVE10</span>
            </div>
          </div>
          <div className="tpl-trust-item">
            <span className="tpl-trust-icon">🤖</span>
            <div>
              <strong>SHOPORA AI</strong>
              <span>24/7 RAG assistant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Compact Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <BrandLogo size="sm" />
          <span>
            © {new Date().getFullYear()} Shopora AI — Intelligent Shopping.
            Beautifully Simple.
          </span>
          <div className="landing-footer-links">
            <Link to="/store">Store</Link>
            <Link to="/deals">Deals</Link>
            <Link to="/account">Account</Link>
            <Link to="/add-product">Seller Studio</Link>
          </div>
        </div>
      </footer>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default WelcomePage;
