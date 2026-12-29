import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { localReviewIntelligence } from "../utils/aiEngine";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop";

const COLOR_OPTIONS = [
  { name: "Aurora Purple", hex: "#7557E8" },
  { name: "Electric Cyan", hex: "#24B8CF" },
  { name: "Coral Pink", hex: "#FF719A" },
  { name: "Midnight", hex: "#24233A" },
];

const CLOTHING_SIZES = ["S", "M", "L", "XL"];
const SHOE_SIZES = ["7", "8", "9", "10", "11"];

const ProductDetail = ({
  product,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare,
  userReviews = [],
  onAddReview,
}) => {
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].name);
  const [selectedSize, setSelectedSize] = useState("");
  const [activeThumb, setActiveThumb] = useState(0);

  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [aiReviewSummary, setAiReviewSummary] = useState(null);

  const isClothing = product?.category === "Clothing";
  const isShoe =
    product?.name?.toLowerCase().includes("shoe") ||
    product?.name?.toLowerCase().includes("sneaker");
  const sizeList = useMemo(
    () => (isShoe ? SHOE_SIZES : isClothing ? CLOTHING_SIZES : []),
    [isShoe, isClothing]
  );

  useEffect(() => {
    setQuantity(1);
    setSelectedColor(COLOR_OPTIONS[0].name);
    setSelectedSize(sizeList[1] || sizeList[0] || "");
    setActiveThumb(0);
  }, [product?.id, sizeList]);

  // Grounded AI Review Intelligence (only uses actual submitted reviews)
  useEffect(() => {
    if (!product) return;
    let active = true;
    const localSummary = localReviewIntelligence(userReviews);
    setAiReviewSummary(localSummary);

    if (userReviews.length >= 2) {
      api
        .summarizeReviews(
          product.id,
          userReviews.map((r) => ({
            author: r.author,
            rating: r.rating,
            comment: r.comment,
          }))
        )
        .then((remote) => {
          if (active && remote) setAiReviewSummary(remote);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [product, userReviews]);

  if (!product) {
    return (
      <div className="empty-state-card">
        <div className="empty-icon">📦</div>
        <h2>Product not found</h2>
        <p>The product you are looking for does not exist or was removed.</p>
        <Link to="/store" className="btn-primary">
          Back to Store
        </Link>
      </div>
    );
  }

  const gallery = [
    { label: "Main View", style: {} },
    { label: "Close-Up", style: { transform: "scale(1.18)" } },
    { label: "Studio Tone", style: { filter: "contrast(1.08) saturate(1.15)" } },
  ];

  const specs = product.specifications
    ? Object.entries(product.specifications)
    : [];

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    onAddReview?.({
      author: reviewAuthor || "Verified Shopper",
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewAuthor("");
    setReviewRating(5);
    setReviewComment("");
  };

  return (
    <>
      <div className="product-detail">
        {/* Left: Image Gallery */}
        <div className="product-image-panel">
          <div className="detail-image-stage">
            <img
              src={product.image || FALLBACK_IMG}
              alt={product.name}
              className="detail-image"
              style={gallery[activeThumb].style}
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_IMG) {
                  e.currentTarget.src = FALLBACK_IMG;
                }
              }}
            />
          </div>

          <div className="gallery-thumbs">
            {gallery.map((g, idx) => (
              <button
                key={g.label}
                type="button"
                className={`gallery-thumb-btn ${
                  activeThumb === idx ? "active" : ""
                }`}
                onClick={() => setActiveThumb(idx)}
              >
                <img src={product.image} alt={g.label} style={g.style} />
                <span>{g.label}</span>
              </button>
            ))}
          </div>

          <div className="detail-perks">
            <span>🚚 Free shipping over $100</span>
            <span>↩ 30-day easy returns</span>
            <span>🛡 Verified quality</span>
          </div>
        </div>

        {/* Right: Info, Variants & Specs */}
        <div className="product-info-panel">
          <div className="detail-badges-row">
            <Link
              to={`/category/${encodeURIComponent(product.category)}`}
              className="category-pill"
            >
              {product.category}
            </Link>
            {product.badge && (
              <span className="detail-highlight-pill">✦ {product.badge}</span>
            )}
            <span
              className={product.inStock ? "stock-pill in" : "stock-pill out"}
            >
              {product.inStock
                ? `● Ready to Ship (${product.stockCount ?? 24} left)`
                : "● Out of Stock"}
            </span>
          </div>

          <span className="detail-brand-label">Brand: {product.brand}</span>
          <h1>{product.name}</h1>

          <div className="rating-section">
            <span className="rating-stars">
              ★ {Number(product.rating).toFixed(1)}
            </span>
            <span>
              ({(product.reviews || 0) + userReviews.length} catalog & buyer
              reviews)
            </span>
          </div>

          <div className="price-large">${Number(product.price).toFixed(2)}</div>

          <p className="detail-description">{product.description}</p>

          {/* Variants */}
          <div className="variants-box">
            <div className="variant-group">
              <span className="variant-label">
                Finish / Color: <strong>{selectedColor}</strong>
              </span>
              <div className="color-swatches">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`color-swatch ${
                      selectedColor === c.name ? "active" : ""
                    }`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                  />
                ))}
              </div>
            </div>

            {sizeList.length > 0 && (
              <div className="variant-group">
                <span className="variant-label">
                  Size: <strong>{selectedSize}</strong>
                </span>
                <div className="size-pills">
                  {sizeList.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-pill ${
                        selectedSize === sz ? "active" : ""
                      }`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {product.features && product.features.length > 0 && (
            <div className="detail-block">
              <h3>Why You’ll Love It</h3>
              <div className="feature-container">
                {product.features.map((feature, index) => (
                  <div className="feature-chip" key={index}>
                    ✓ {feature}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="detail-actions-row">
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="add-cart-btn"
              disabled={!product.inStock}
              onClick={() =>
                onAddToCart(quantity, {
                  color: selectedColor,
                  size: selectedSize || undefined,
                })
              }
            >
              {product.inStock
                ? `Add to Cart — $${(product.price * quantity).toFixed(2)}`
                : "Currently Out of Stock"}
            </button>

            <button
              type="button"
              className="buy-now-btn"
              disabled={!product.inStock}
              onClick={() => {
                onAddToCart(quantity, {
                  color: selectedColor,
                  size: selectedSize || undefined,
                });
                navigate("/cart");
              }}
            >
              Buy Now
            </button>

            <button
              type="button"
              className={`btn-icon-outline lg ${
                isWishlisted ? "wishlisted" : ""
              }`}
              onClick={onToggleWishlist}
              aria-label="Toggle wishlist"
              title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            >
              {isWishlisted ? "♥" : "♡"}
            </button>

            <button
              type="button"
              className={`btn-icon-outline lg ${
                isCompared ? "compared" : ""
              }`}
              onClick={onToggleCompare}
              aria-label="Compare product"
              title={isCompared ? "Remove from compare" : "Compare side-by-side"}
            >
              ⚖
            </button>
          </div>

          {specs.length > 0 && (
            <div className="specs-panel">
              <h3>Technical Specifications</h3>
              <div className="specs-grid">
                {specs.map(([key, value]) => (
                  <div className="spec-row" key={key}>
                    <span className="spec-key">{key}</span>
                    <span className="spec-val">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Review Intelligence Card (Grounded strictly in real user reviews) */}
      <section className="ai-review-intel-card">
        <div className="ai-intel-head">
          <div>
            <span className="ai-generated-badge">
              ✦ AI-Generated Review Intelligence
            </span>
            <h2>Buyer Sentiment Summary</h2>
          </div>
          {aiReviewSummary?.sufficientData && (
            <span className="sentiment-pill">{aiReviewSummary.sentiment}</span>
          )}
        </div>

        {!aiReviewSummary?.sufficientData ? (
          <p className="ai-intel-empty">
            {aiReviewSummary?.message ||
              "Post at least 2 customer reviews below to unlock an AI-generated summary of strengths, complaints, and recurring themes."}
          </p>
        ) : (
          <div className="ai-intel-grid">
            <div className="ai-intel-box positive">
              <h4>👍 Positive Highlights</h4>
              <p>{aiReviewSummary.positiveSummary}</p>
            </div>
            <div className="ai-intel-box negative">
              <h4>⚠ Common Watch-Outs</h4>
              <p>{aiReviewSummary.negativeSummary}</p>
            </div>
            <div className="ai-intel-themes">
              <span>Frequently Mentioned:</span>
              {(aiReviewSummary.frequentlyMentioned || []).map((t) => (
                <span key={t} className="mini-variant-tag">
                  {t}
                </span>
              ))}
              <small className="ai-disclaimer">
                Generated automatically from {aiReviewSummary.reviewCount}{" "}
                submitted customer reviews below (avg{" "}
                {aiReviewSummary.averageRating}★).
              </small>
            </div>
          </div>
        )}
      </section>

      {/* Original Customer Reviews Section */}
      <section className="reviews-section">
        <div className="section-header-row">
          <h2>Customer Reviews ({userReviews.length})</h2>
          <span>Original unedited reviews posted by Shopora AI shoppers</span>
        </div>

        <div className="reviews-layout">
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <h3>Write a Review</h3>
            <label>
              Your Name
              <input
                type="text"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="e.g., Sarah A."
              />
            </label>

            <div className="star-picker-row">
              <span>Rating:</span>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={star <= reviewRating ? "star active" : "star"}
                    onClick={() => setReviewRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <label>
              Your Review *
              <textarea
                rows="3"
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share quality, comfort, battery life, or value impressions..."
              />
            </label>

            <button type="submit" className="btn-primary full-width">
              Post Review
            </button>
          </form>

          <div className="reviews-list">
            {userReviews.length === 0 ? (
              <div className="empty-state-card">
                <div className="empty-icon">💬</div>
                <h3>No customer reviews submitted yet</h3>
                <p>
                  Be the first to review {product.name}! Posting 2+ reviews also
                  unlocks the AI Review Intelligence summary above.
                </p>
              </div>
            ) : (
              userReviews.map((rev) => (
                <div className="review-card" key={rev.id}>
                  <div className="review-card-head">
                    <strong>{rev.author}</strong>
                    <span className="review-stars">
                      {"★".repeat(rev.rating)}
                      {"☆".repeat(5 - rev.rating)}
                    </span>
                  </div>
                  <p>{rev.comment}</p>
                  <span className="review-date">{rev.date}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default ProductDetail;
