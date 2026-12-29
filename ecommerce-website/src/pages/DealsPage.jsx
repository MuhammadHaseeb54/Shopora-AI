import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./_CartContext";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";

const PROMOS = [
  {
    code: "WELCOME20",
    discount: "20% OFF",
    detail: "Applies across your entire cart at checkout — no minimum required.",
    accent: "coral",
  },
  {
    code: "SAVE10",
    discount: "10% OFF",
    detail: "Instant savings on any electronics, home, or lifestyle order.",
    accent: "teal",
  },
  {
    code: "FREESHIP",
    discount: "FREE SHIPPING",
    detail: "Automatic complimentary express shipping on every order over $100.",
    accent: "gold",
    auto: true,
  },
];

const DealsPage = () => {
  const { allProducts, showToast } = useContext(CartContext);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const bestSellers = useMemo(
    () =>
      allProducts
        .filter((p) => p.badge === "Best Seller" || (p.reviews || 0) >= 500)
        .slice(0, 8),
    [allProducts]
  );

  const underFifty = useMemo(
    () =>
      allProducts
        .filter((p) => p.inStock && p.price <= 50)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 8),
    [allProducts]
  );

  const editorPicks = useMemo(
    () =>
      allProducts
        .filter((p) => p.badge === "Editor's Pick" || p.rating >= 4.9)
        .slice(0, 4),
    [allProducts]
  );

  const copyCode = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Copied promo code "${code}" — apply it in your cart!`, "success");
  };

  return (
    <div className="home-page">
      {/* Deals Banner */}
      <section className="hero-section">
        <div className="hero-eyebrow">✦ GREAT PRICES • PROMO CODES</div>
        <h1>
          Today’s Deals &amp; <span>Best Sellers</span>
        </h1>
        <p>
          Honest prices on every product. Use our promo codes at checkout to
          save extra money on your order.
        </p>

        <div className="promo-cards-grid">
          {PROMOS.map((promo) => (
            <div className={`promo-offer-card ${promo.accent}`} key={promo.code}>
              <span className="promo-discount-badge">{promo.discount}</span>
              <h3>{promo.auto ? "Orders Over $100" : `Code: ${promo.code}`}</h3>
              <p>{promo.detail}</p>
              {!promo.auto ? (
                <button
                  type="button"
                  className="promo-copy-btn"
                  onClick={() => copyCode(promo.code)}
                >
                  Copy {promo.code}
                </button>
              ) : (
                <Link to="/cart" className="promo-copy-btn">
                  Check Cart Progress →
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Under $50 Everyday Value */}
      <section className="trending-section">
        <div className="section-header-row">
          <div>
            <h2>Smart Finds Under $50</h2>
            <span>Top-rated essentials priced $50 and under</span>
          </div>
          <Link to="/search?q=under%2050" className="section-link">
            Search all budget finds →
          </Link>
        </div>
        <ProductList products={underFifty} onQuickView={setQuickViewProduct} />
      </section>

      {/* Best Sellers */}
      <section className="trending-section">
        <div className="section-header-row">
          <div>
            <h2>Customer Best Sellers</h2>
            <span>Most reviewed and most purchased favorites in Shopora AI</span>
          </div>
          <Link to="/store" className="section-link">
            Browse full store →
          </Link>
        </div>
        <ProductList products={bestSellers} onQuickView={setQuickViewProduct} />
      </section>

      {/* Editor's Picks */}
      <section className="trending-section">
        <div className="section-header-row">
          <div>
            <h2>Editor’s Showcase</h2>
            <span>Standout design, craftsmanship, and 4.8★+ ratings</span>
          </div>
        </div>
        <ProductList products={editorPicks} onQuickView={setQuickViewProduct} />
      </section>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default DealsPage;
