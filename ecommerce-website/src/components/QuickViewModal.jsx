import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";

const QuickViewModal = ({ product, onClose }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useContext(CartContext);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const wishlisted = isInWishlist(product.id);

  const handleAdd = () => {
    addToCart(product, qty);
    onClose();
  };

  return (
    <Motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <Motion.div
        className="quickview-modal"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close quick view"
        >
          ×
        </button>

        <div className="quickview-grid">
          <div className="quickview-image-wrap">
            <img src={product.image} alt={product.name} />
            <span className="card-category-tag">{product.category}</span>
          </div>

          <div className="quickview-body">
            <div className="quickview-meta">
              <span className="rating-badge">
                ★ {Number(product.rating).toFixed(1)} ({product.reviews} reviews)
              </span>
              <span className={product.inStock ? "in-stock" : "out-stock"}>
                {product.inStock ? "● In Stock" : "● Out of Stock"}
              </span>
            </div>

            <span className="card-brand-kicker">{product.brand}</span>
            <h2>{product.name}</h2>
            <div className="quickview-price">
              ${Number(product.price).toFixed(2)}
            </div>

            <p className="quickview-desc">{product.description}</p>

            {product.features && product.features.length > 0 && (
              <div className="quickview-features">
                {product.features.slice(0, 4).map((f, idx) => (
                  <span key={idx} className="feature-tag-sm">
                    ✓ {f}
                  </span>
                ))}
              </div>
            )}

            <div className="quickview-actions">
              <div className="qty-stepper">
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

              <button
                type="button"
                className="btn-primary flex-1"
                disabled={!product.inStock}
                onClick={handleAdd}
              >
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                type="button"
                className={`btn-icon-outline ${wishlisted ? "wishlisted" : ""}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
              >
                {wishlisted ? "♥" : "♡"}
              </button>
            </div>

            <Link
              to={`/product/${product.id}`}
              className="quickview-full-link"
              onClick={onClose}
            >
              View Full Product Details & Specifications →
            </Link>
          </div>
        </div>
      </Motion.div>
    </Motion.div>
  );
};

export default QuickViewModal;
