import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop";

function getBadgeTone(badge = "") {
  const b = badge.toLowerCase();
  if (b.includes("best") || b.includes("hot")) return "pink";
  if (b.includes("new")) return "cyan";
  if (b.includes("eco")) return "green";
  if (b.includes("trend")) return "orange";
  return "purple";
}

const ProductCard = ({ product, onQuickView, variant = "default" }) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
  } = useContext(CartContext);
  const wishlisted = isInWishlist(product.id);
  const compared = isInCompare(product.id);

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
    addToCart(product, 1);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  // Dark Featured Band Card (matching Template #9)
  if (variant === "dark-featured") {
    return (
      <Motion.article
        className="tpl-dark-card"
        whileHover={{ y: -6 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <Link to={`/product/${product.id}`} className="tpl-dark-img-wrap">
          <img
            src={product.image || FALLBACK_IMG}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_IMG) {
                e.currentTarget.src = FALLBACK_IMG;
              }
            }}
          />
          <span
            className={`card-product-badge tone-${getBadgeTone(
              product.badge || "Featured"
            )}`}
          >
            {product.badge || "Featured"}
          </span>
          <button
            type="button"
            className={`tpl-dark-heart ${wishlisted ? "wishlisted" : ""}`}
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
          >
            {wishlisted ? "♥" : "♡"}
          </button>
        </Link>

        <div className="tpl-dark-body">
          <div className="tpl-dark-rating">
            <span className="tpl-stars">★★★★★</span>
            <span>
              {Number(product.rating).toFixed(1)} ({product.reviews || 0})
            </span>
          </div>

          <Link to={`/product/${product.id}`}>
            <h3>{product.name}</h3>
          </Link>

          <p>{product.description}</p>

          <div className="tpl-dark-footer">
            <span className="tpl-dark-price">
              ${Number(product.price).toFixed(2)}
            </span>
            <button
              type="button"
              className="tpl-dark-add-btn"
              disabled={!product.inStock}
              onClick={handleQuickAdd}
            >
              {product.inStock ? "Add to Cart" : "Sold Out"}
            </button>
          </div>
        </div>
      </Motion.article>
    );
  }

  // Standard Clean Editorial Card (matching Templates #4 & #8)
  return (
    <Motion.article
      className="product-card tpl-product-card"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Link to={`/product/${product.id}`} className="image-wrapper tpl-img-stage">
        <img
          src={product.image || FALLBACK_IMG}
          alt={product.name}
          className="product-image"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMG) {
              e.currentTarget.src = FALLBACK_IMG;
            }
          }}
        />

        <div className="card-top-left-badges">
          {product.badge ? (
            <span
              className={`card-product-badge tone-${getBadgeTone(product.badge)}`}
            >
              {product.badge}
            </span>
          ) : (
            <span className="card-category-tag">{product.category}</span>
          )}
        </div>

        <div className="card-top-actions">
          <button
            type="button"
            className={`card-compare-btn ${compared ? "active" : ""}`}
            onClick={handleCompare}
            aria-label="Compare product"
            title={compared ? "Remove from compare" : "Compare side-by-side"}
          >
            ⚖
          </button>
          {onQuickView && (
            <button
              type="button"
              className="card-compare-btn"
              onClick={handleQuickView}
              aria-label="Quick view product"
              title="Quick View"
            >
              👁
            </button>
          )}
        </div>

        {/* Bottom-of-Image Action Bar (matching Template #4) */}
        <div className="tpl-img-action-bar">
          <button
            type="button"
            className="tpl-img-cart-btn"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
          >
            {product.inStock ? "🛒 Add to Cart" : "Out of Stock"}
          </button>
          <button
            type="button"
            className={`tpl-img-wish-btn ${wishlisted ? "wishlisted" : ""}`}
            onClick={handleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          >
            {wishlisted ? "♥" : "♡"}
          </button>
        </div>
      </Link>

      <div className="product-content tpl-card-body">
        <span className="tpl-card-cat">
          {product.brand || product.category} • {product.category}
        </span>

        <Link to={`/product/${product.id}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>

        <div className="tpl-card-rating-row">
          <span className="tpl-stars">
            {"★".repeat(Math.round(product.rating || 4))}
          </span>
          <span className="tpl-rating-num">
            {Number(product.rating).toFixed(1)} ({product.reviews || 0})
          </span>
        </div>

        <div className="tpl-card-price-row">
          <span className="price">${Number(product.price).toFixed(2)}</span>
          <span className={product.inStock ? "in-stock" : "out-stock"}>
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </div>
    </Motion.article>
  );
};

export default ProductCard;
