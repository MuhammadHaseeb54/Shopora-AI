import React, { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { CartContext } from "./_CartContext";
import ProductCard from "../components/ProductCard";
import QuickViewModal from "../components/QuickViewModal";
import BrandLogo from "../components/BrandLogo";
import ThemeSwitcher from "../components/ThemeSwitcher";

// Hero Slides starting with a stylish Bag (matching Image #1)
const HERO_SLIDES = [
  {
    kicker: "Personalize",
    titleLine1: "Your Favorite",
    titleLine2: "Designer Bag",
    desc: "Explore stylish everyday bags, backpacks, tech, and daily favorites — easy shopping powered by Shopora AI.",
    watermark: ["B", "A", "G"],
    productId: 111,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=520&fit=crop",
  },
  {
    kicker: "Discover",
    titleLine1: "Your Favorite",
    titleLine2: "Smart Audio",
    desc: "Crystal-clear wireless headphones and speakers picked for comfort, battery life, and everyday music.",
    watermark: ["A", "I", "R"],
    productId: 1,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=520&fit=crop",
  },
  {
    kicker: "Upgrade",
    titleLine1: "Your Everyday",
    titleLine2: "Active Style",
    desc: "Lightweight sneakers, fitness gear, and smart watches built to keep up with your day.",
    watermark: ["R", "U", "N"],
    productId: 106,
    image:
      "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600&h=520&fit=crop",
  },
  {
    kicker: "Elevate",
    titleLine1: "Your Modern",
    titleLine2: "Home Space",
    desc: "Simple, modern coffee makers, lamps, and home items that make every room feel cozy.",
    watermark: ["H", "O", "M"],
    productId: 104,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&h=520&fit=crop",
  },
];

// Image #4 Exact Pastel Asymmetric Product Categories Template
const TEMPLATE_CATEGORIES = [
  {
    name: "Home & Garden",
    kicker: "Home & Living",
    title: "MODERN HOME",
    span: "wide",
    tone: "grey",
    hasBtn: true,
    btnStyle: "dark",
    image:
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=500&h=360&fit=crop",
  },
  {
    name: "Sports",
    kicker: "Clothing & Shoes",
    title: "SNEAKERS",
    span: "normal",
    tone: "sky",
    hasBtn: false,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=420&h=340&fit=crop",
  },
  {
    name: "Toys & Games",
    kicker: "Toys & Entertainment",
    title: "TOY SETS",
    span: "normal",
    tone: "butter",
    hasBtn: false,
    image:
      "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=420&h=340&fit=crop",
  },
  {
    name: "Books",
    kicker: "Books & Reading",
    title: "BEST BOOKS",
    span: "normal",
    tone: "sand",
    hasBtn: false,
    image:
      "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=420&h=340&fit=crop",
  },
  {
    name: "Beauty & Personal Care",
    kicker: "Beauty & Care",
    title: "SKINCARE",
    span: "normal",
    tone: "mint",
    hasBtn: false,
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=420&h=340&fit=crop",
  },
  {
    name: "Accessories",
    kicker: "Bags & Accessories",
    title: "DESIGNER BAGS",
    span: "wide",
    tone: "rose",
    hasBtn: true,
    btnStyle: "rose",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=360&fit=crop",
  },
];

const WelcomePage = () => {
  const {
    allProducts,
    cartCount,
    wishlist,
    setIsCartDrawerOpen,
    openChatWithPrompt,
  } = useContext(CartContext);

  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const activeSlide = HERO_SLIDES[slideIdx];

  const nextSlide = () =>
    setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
  const prevSlide = () =>
    setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  // 3 flagship showcase cards (matching Image #2 & Image #5 3-column layout)
  const showcaseProducts = useMemo(() => {
    const ids = [111, 102, 106, 110];
    const picked = ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter(Boolean);
    return picked.length >= 3 ? picked.slice(0, 3) : allProducts.slice(0, 3);
  }, [allProducts]);

  // 4 AI-picked cards + 5 live recommendations for Dark AI Showcase (Image #3)
  const aiShowcaseCards = useMemo(() => {
    const ids = [2, 1, 103, 109];
    const picked = ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter(Boolean);
    return picked.length === 4 ? picked : allProducts.slice(0, 4);
  }, [allProducts]);

  const aiSidebarItems = useMemo(() => allProducts.slice(0, 5), [allProducts]);

  return (
    <div className="landing-page bag-inspired-page">
      {/* 1. Image #1 — BagStore Rounded Window Lavender-to-Blush Hero */}
      <section className="bag-hero-outer">
        <div className="bag-window-frame">
          {/* Clean Integrated White Top Navbar inside Frame */}
          <header className="bag-window-nav">
            <Link to="/" className="logo">
              <BrandLogo size="sm" />
            </Link>

            <nav className="bag-nav-links" aria-label="Landing navigation">
              <Link to="/" className="bag-nav-link active">
                HOME
              </Link>
              <Link to="/store" className="bag-nav-link">
                SHOP
              </Link>
              <a href="#categories" className="bag-nav-link">
                COLLECTIONS
              </a>
              <Link to="/deals" className="bag-nav-link">
                DEALS
              </Link>
              <Link to="/add-product" className="bag-nav-link">
                STUDIO
              </Link>
            </nav>

            <div className="bag-nav-actions">
              <Link
                to="/search"
                className="tpl-icon-btn"
                aria-label="Search store"
                title="Search"
              >
                ⌕
              </Link>
              <Link
                to="/wishlist"
                className="tpl-icon-btn"
                aria-label="Wishlist"
                title="Wishlist"
              >
                ♡
                {wishlist.length > 0 && (
                  <span className="nav-badge">{wishlist.length}</span>
                )}
              </Link>
              <button
                type="button"
                className="tpl-icon-btn"
                onClick={() => setIsCartDrawerOpen(true)}
                aria-label="Open Cart"
                title="Cart"
              >
                🛒
                {cartCount > 0 && (
                  <span className="nav-badge indigo">{cartCount}</span>
                )}
              </button>
              <ThemeSwitcher />
            </div>
          </header>

          {/* Dreamy Lavender-to-Blush Hero Canvas */}
          <div className="bag-hero-canvas">
            <div className="bag-float-orb orb-left" />
            <div className="bag-float-orb orb-center" />
            <div className="bag-float-orb orb-right" />

            {/* Subtle Vertical Rail Indicators */}
            <div className="bag-side-rail left" aria-hidden="true">
              <span className="rail-line" />
              <span className="rail-dot active" />
              <span className="rail-dot" />
              <span className="rail-dot" />
              <span className="rail-line" />
            </div>

            <div className="bag-side-rail right" aria-hidden="true">
              <span className="rail-line" />
              <span className="rail-dot" />
              <span className="rail-dot active" />
              <span className="rail-dot" />
              <span className="rail-line" />
            </div>

            {/* Subtle Giant Vertical Watermark Letters */}
            <div className="bag-watermark" aria-hidden="true">
              {activeSlide.watermark.map((ch, idx) => (
                <span key={idx}>{ch}</span>
              ))}
            </div>

            {/* Hero Split Content */}
            <div className="bag-hero-grid">
              <Motion.div
                key={`copy-${slideIdx}`}
                className="bag-hero-copy"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <span className="bag-hero-kicker">{activeSlide.kicker}</span>
                <h1>
                  {activeSlide.titleLine1}
                  <br />
                  {activeSlide.titleLine2}
                </h1>
                <p>{activeSlide.desc}</p>

                <div className="bag-hero-cta-row">
                  <button
                    type="button"
                    className="bag-order-btn"
                    onClick={() => navigate("/store")}
                  >
                    SHOP NOW
                  </button>
                  <button
                    type="button"
                    className="bag-ai-ghost-btn"
                    onClick={() => openChatWithPrompt("")}
                  >
                    ✦ ASK SHOPBOT
                  </button>
                </div>
              </Motion.div>

              {/* Right Interactive Product Carousel */}
              <div className="bag-hero-stage">
                <button
                  type="button"
                  className="bag-arrow-btn"
                  onClick={prevSlide}
                  aria-label="Previous featured item"
                >
                  ‹
                </button>

                <Motion.div
                  key={`img-${slideIdx}`}
                  className="bag-stage-img-wrap"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.32 }}
                  onClick={() => navigate(`/product/${activeSlide.productId}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    navigate(`/product/${activeSlide.productId}`)
                  }
                >
                  <img src={activeSlide.image} alt={activeSlide.titleLine2} />
                </Motion.div>

                <button
                  type="button"
                  className="bag-arrow-btn"
                  onClick={nextSlide}
                  aria-label="Next featured item"
                >
                  ›
                </button>
              </div>
            </div>

            {/* Bottom Carousel Dots */}
            <div className="bag-hero-dots">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.titleLine2}
                  type="button"
                  className={`bag-dot ${idx === slideIdx ? "active" : ""}`}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show ${s.titleLine2}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Image #4 — Exact Pastel Asymmetric Product Categories Template */}
      <section id="categories" className="landing-section">
        <div className="tpl-cat-heading">
          <h2>Product Categories</h2>
        </div>

        <div className="tpl-pastel-cat-grid">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <Motion.div
              key={cat.name}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
              className={`tpl-pastel-tile ${cat.span} tone-${cat.tone}`}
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
              <div className="tpl-pastel-copy">
                <span className="tpl-pastel-kicker">{cat.kicker}</span>
                <h3>{cat.title}</h3>
                {cat.hasBtn && (
                  <span className={`tpl-pastel-btn ${cat.btnStyle}`}>
                    SHOP NOW →
                  </span>
                )}
              </div>
              <div className="tpl-pastel-img">
                <img src={cat.image} alt={cat.name} loading="lazy" />
              </div>
            </Motion.div>
          ))}
        </div>
      </section>

      {/* 3. Images #2 & #5 — Featured 3-Card Studio Product Showcase */}
      <section className="landing-section compact-top">
        <div className="landing-section-head">
          <div>
            <span className="section-kicker">POPULAR PICKS</span>
            <h2>Featured Products</h2>
          </div>
          <Link to="/store" className="btn-primary">
            View All {allProducts.length} Products →
          </Link>
        </div>

        <div className="studio-3-grid">
          {showcaseProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 4. Image #3 — Dark AI-Powered Shopping Showcase Section */}
      <section className="landing-section compact-top">
        <div className="dark-ai-showcase-panel">
          <div className="dark-ai-main">
            <div className="dark-ai-top-row">
              <div className="dark-ai-copy">
                <h2>
                  AI-Powered
                  <br />
                  Shopping
                </h2>
                <p>
                  Ask ShopBot what you need or your budget—get smart product
                  picks from our live store in seconds.
                </p>

                <div className="dark-ai-pills">
                  <button
                    type="button"
                    className="dark-ai-pill-btn active"
                    onClick={() => openChatWithPrompt("Find products under $100")}
                  >
                    ✦ Ask ShopBot
                  </button>
                  <button
                    type="button"
                    className="dark-ai-pill-btn"
                    onClick={() => navigate("/store")}
                  >
                    Browse Store
                  </button>
                </div>
              </div>

              <div className="dark-ai-glow-stage" aria-hidden="true">
                <div className="neon-ring ring-1" />
                <div className="neon-ring ring-2" />
                <div className="neon-ring ring-3" />
                <span className="neon-core-icon">✦</span>
              </div>
            </div>

            {/* 4 Clean White Mini Product Cards (like Image #3 bottom row) */}
            <div className="dark-ai-cards-row">
              {aiShowcaseCards.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  className="dark-ai-white-card"
                  key={item.id}
                >
                  <span className="dark-ai-mini-badge">
                    ${Number(item.price).toFixed(0)}
                  </span>
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <strong>{item.name}</strong>
                  <small>★ {Number(item.rating).toFixed(1)}</small>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Live AI Recommendations Panel (like Image #3 right sidebar) */}
          <aside className="dark-ai-sidebar">
            <span className="dark-ai-sidebar-title">
              AI Smart Recommendations
            </span>
            <div className="dark-ai-sidebar-list">
              {aiSidebarItems.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  className="dark-ai-sidebar-row"
                  key={item.id}
                >
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      ${Number(item.price).toFixed(2)} • ★{" "}
                      {Number(item.rating).toFixed(1)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* Clean Compact Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <BrandLogo size="sm" />
          <span>
            © {new Date().getFullYear()} Shopora AI — Easy Shopping, Made
            Smarter.
          </span>
          <div className="landing-footer-links">
            <Link to="/store">Store</Link>
            <Link to="/deals">Deals</Link>
            <Link to="/track">Track</Link>
            <Link to="/account">Account</Link>
            <Link to="/add-product">Studio</Link>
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
