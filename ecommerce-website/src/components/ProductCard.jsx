import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=500&fit=crop";

const CARD_SWATCHES = [
  { name: "Slate", hex: "#5F6F6D" },
  { name: "Midnight", hex: "#1F263B" },
  { name: "Plum", hex: "#7557E8" },
  { name: "Garnet", hex: "#6B3A3A" },
];

const BACKDROP_TONES = ["lavender", "rose", "peach", "sky", "mint"];

function getBadgeTone(badge = "") {
  const b = badge.toLowerCase();
  if (b.includes("best") || b.includes("hot")) return "pink";
  if (b.includes("new")) return "cyan";
  if (b.includes("eco")) return "green";
  if (b.includes("trend")) return "orange";
  return "purple";
}

const ProductCard = ({ product, onQuickView }) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
  } = useContext(CartContext);

  const [selectedColor, setSelectedColor] = useState(CARD_SWATCHES[0].name);
  const [qty, setQty] = useState(1);

  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const backdropTone = BACKDROP_TONES[(Number(product.id) || 0) % BACKDROP_TONES.length];

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, qty, { color: selectedColor });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  const specEntries = Object.entries(product.specifications || {}).slice(0, 2);

  return (
    <Motion.article
      className="product-card studio-product-card"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {/* Top Framed Image Area (inspired by Images #2 & #5) */}
      <div className="studio-card-top">
        <Link
          to={`/product/${product.id}`}
          className={`studio-img-frame frame-${backdropTone}`}
        >
          <img
            src={product.image || FALLBACK_IMG}
            alt={product.name}
            className="studio-product-img"
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_IMG) {
                e.currentTarget.src = FALLBACK_IMG;
              }
            }}
          />

          <span
            className={`studio-pill-badge tone-${getBadgeTone(
              product.badge || "New"
            )}`}
          >
            {product.badge || "New"}
          </span>

          <div className="studio-card-icons">
            <button
              type="button"
              className={`studio-mini-icon ${wishlisted ? "wishlisted" : ""}`}
              onClick={handleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            >
              {wishlisted ? "♥" : "♡"}
            </button>
            <button
              type="button"
              className={`studio-mini-icon ${compared ? "active" : ""}`}
              onClick={handleCompare}
              aria-label="Compare product"
              title="Compare side-by-side"
            >
              ⚖
            </button>
            {onQuickView && (
              <button
                type="button"
                className="studio-mini-icon"
                onClick={handleQuickView}
                aria-label="Quick view"
                title="Quick View"
              >
                👁
              </button>
            )}
          </div>
        </Link>
      </div>

      {/* Card Content */}
      <div className="studio-card-body">
        <span className="studio-card-brand">
          {product.brand || product.category}
        </span>

        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>

        {/* Clean 2-row mini specs (like Image #2) */}
        {specEntries.length > 0 && (
          <div className="studio-mini-specs">
            {specEntries.map(([k, v]) => (
              <div className="studio-spec-line" key={k}>
                <span>{k}</span>
                <strong>{String(v)}</strong>
              </div>
            ))}
          </div>
        )}

        {/* Color Swatches + Inline Qty Stepper Row (like Images #2 & #5) */}
        <div className="studio-swatches-row">
          <div className="studio-swatch-group" aria-label="Color options">
            {CARD_SWATCHES.map((sw) => (
              <button
                key={sw.name}
                type="button"
                className={`studio-swatch-dot ${
                  selectedColor === sw.name ? "active" : ""
                }`}
                style={{ backgroundColor: sw.hex }}
                onClick={() => setSelectedColor(sw.name)}
                title={sw.name}
                aria-label={`Color ${sw.name}`}
              />
            ))}
          </div>

          <div className="studio-qty-inline">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        {/* Price & Stars Row */}
        <div className="studio-price-rating">
          <span className="studio-price">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className="studio-stars-inline">
            <span className="tpl-stars">
              {"★".repeat(Math.round(product.rating || 4))}
            </span>
            <small>{product.reviews || 0} reviews</small>
          </span>
        </div>

        {/* Rounded Pill Add to Cart Button (matching Images #2 & #5) */}
        <button
          type="button"
          className="studio-pill-cart-btn"
          disabled={!product.inStock}
          onClick={handleQuickAdd}
        >
          {product.inStock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </Motion.article>
  );
};

export default ProductCard;
