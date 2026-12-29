import React, { useState, useMemo, useContext } from "react";
import { Link } from "react-router-dom";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";
import RecommendedSection from "../components/RecommendedSection";
import { CartContext } from "./_CartContext";

const PAGE_SIZE = 12;

const HomePage = () => {
  const {
    allProducts,
    allCategories,
    searchQuery,
    setSearchQuery,
    recentlyViewed,
    addToCart,
  } = useContext(CartContext);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);

  const highestPrice = useMemo(
    () =>
      Math.max(
        500,
        Math.ceil(
          Math.max(...allProducts.map((p) => Number(p.price) || 0)) / 50
        ) * 50
      ),
    [allProducts]
  );

  const effectiveMaxPrice = Math.min(maxPrice, highestPrice);

  const spotlightItems = useMemo(() => {
    const picks = allProducts.filter(
      (p) => p.badge === "Editor's Pick" || p.badge === "Best Seller"
    );
    return (picks.length >= 4 ? picks : allProducts).slice(0, 4);
  }, [allProducts]);

  const activeHeroProduct =
    spotlightItems[heroIndex % spotlightItems.length] || allProducts[0];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = allProducts.filter((product) => {
      if (selectedCategory !== "All" && product.category !== selectedCategory) {
        return false;
      }
      if (product.price > effectiveMaxPrice) return false;
      if (inStockOnly && !product.inStock) return false;
      if (q) {
        const haystack = [
          product.name,
          product.category,
          product.description,
          product.badge || "",
          ...(product.features || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "reviews-desc":
        sorted.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
        break;
      default:
        break;
    }
    return sorted;
  }, [
    allProducts,
    selectedCategory,
    searchQuery,
    effectiveMaxPrice,
    inStockOnly,
    sortBy,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => allProducts.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [recentlyViewed, allProducts]
  );

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setSortBy("featured");
    setMaxPrice(highestPrice);
    setInStockOnly(false);
    setVisibleCount(PAGE_SIZE);
  };

  const hasActiveFilters =
    selectedCategory !== "All" ||
    searchQuery.trim() !== "" ||
    effectiveMaxPrice < highestPrice ||
    inStockOnly ||
    sortBy !== "featured";

  const scrollToCatalog = () => {
    document
      .getElementById("catalog-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="home-page">
      {/* Editorial Split Front-Page Hero */}
      <section className="front-hero">
        <div className="front-hero-left">
          <div className="hero-eyebrow">
            ✦ Shopora AI • Smart Online Store
          </div>
          <h1>
            Find <span>Great Products</span>, Fast &amp; Easy
          </h1>
          <p>
            Browse {allProducts.length} quality items across{" "}
            {allCategories.length - 1} categories. Compare products, add your
            own items, or ask our AI assistant to help you pick.
          </p>

          <div className="front-hero-actions">
            <button
              type="button"
              className="tpl-btn-orange"
              onClick={scrollToCatalog}
            >
              🛍 Shop Now ↓
            </button>
            <Link to="/add-product" className="tpl-btn-black">
              ＋ Add a Product
            </Link>
          </div>

          <div className="front-hero-metrics">
            <div className="hero-metric">
              <strong>{allProducts.length}+</strong>
              <span>Products</span>
            </div>
            <div className="hero-metric">
              <strong>4.8★</strong>
              <span>Avg Rating</span>
            </div>
            <div className="hero-metric">
              <strong>Free</strong>
              <span>Delivery $100+</span>
            </div>
            <div className="hero-metric">
              <strong>5</strong>
              <span>Payment Ways</span>
            </div>
          </div>
        </div>

        {/* Right Spotlight Showcase Card */}
        {activeHeroProduct && (
          <div className="front-hero-showcase">
            <div className="showcase-top-bar">
              <span className="showcase-pill">
                ✦ {activeHeroProduct.badge || "Featured Pick"}
              </span>
              <div className="showcase-dots">
                {spotlightItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`showcase-dot ${
                      idx === heroIndex % spotlightItems.length ? "active" : ""
                    }`}
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`Preview ${item.name}`}
                  />
                ))}
              </div>
            </div>

            <Link
              to={`/product/${activeHeroProduct.id}`}
              className="showcase-img-wrap"
            >
              <img
                src={activeHeroProduct.image}
                alt={activeHeroProduct.name}
              />
            </Link>

            <div className="showcase-info">
              <span className="showcase-cat">{activeHeroProduct.category}</span>
              <Link to={`/product/${activeHeroProduct.id}`}>
                <h3>{activeHeroProduct.name}</h3>
              </Link>
              <div className="showcase-bottom">
                <div>
                  <span className="showcase-price">
                    ${Number(activeHeroProduct.price).toFixed(2)}
                  </span>
                  <span className="showcase-rating">
                    ★ {Number(activeHeroProduct.rating).toFixed(1)}
                  </span>
                </div>
                <button
                  type="button"
                  className="showcase-add-btn"
                  onClick={() => addToCart(activeHeroProduct, 1)}
                >
                  + Add to Bag
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Value Perks Ribbon */}
      <section className="perks-ribbon">
        <div className="perk-tile">
          <span className="perk-icon teal">🚚</span>
          <div>
            <strong>Fast Delivery</strong>
            <span>Free shipping over $100</span>
          </div>
        </div>
        <div className="perk-tile">
          <span className="perk-icon coral">🤖</span>
          <div>
            <strong>AI Shopping Helper</strong>
            <span>Get quick product tips</span>
          </div>
        </div>
        <div className="perk-tile">
          <span className="perk-icon gold">⚖</span>
          <div>
            <strong>Easy Compare</strong>
            <span>Compare up to 3 items</span>
          </div>
        </div>
        <div className="perk-tile">
          <span className="perk-icon plum">💳</span>
          <div>
            <strong>5 Payment Options</strong>
            <span>Card, PayPal, JazzCash, EasyPaisa, COD</span>
          </div>
        </div>
      </section>

      {/* Trending Spotlight (hidden while actively searching/filtering) */}
      {!hasActiveFilters && spotlightItems.length > 0 && (
        <section className="trending-section">
          <div className="section-header-row">
            <div>
              <h2>Popular Right Now</h2>
              <span>Top-rated products shoppers love most</span>
            </div>
            <button
              type="button"
              className="section-link-btn"
              onClick={scrollToCatalog}
            >
              See all {allProducts.length} items ↓
            </button>
          </div>
          <ProductList
            products={spotlightItems}
            onQuickView={setQuickViewProduct}
          />
        </section>
      )}

      {/* Main Catalog Section */}
      <section id="catalog-section" className="catalog-section">
        <div className="section-header-row catalog-heading-row">
          <div>
            <h2>Browse All Products</h2>
            <span>
              Filter by category, price, stock, or rating
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="category-section" aria-label="Product categories">
          {allCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {selectedCategory !== "All" && (
          <div className="category-page-jump">
            <Link
              to={`/category/${encodeURIComponent(selectedCategory)}`}
              className="section-link"
            >
              Open dedicated {selectedCategory} department page →
            </Link>
          </div>
        )}

        {/* Filter & Sort Toolbar */}
        <div className="filter-toolbar">
          <div className="filter-left">
            <span className="results-summary">
              Showing <strong>{displayedProducts.length}</strong> of{" "}
              <strong>{filteredProducts.length}</strong> products
              {selectedCategory !== "All" && ` in ${selectedCategory}`}
              {searchQuery.trim() && ` for "${searchQuery.trim()}"`}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                className="reset-filters-btn"
                onClick={resetFilters}
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="filter-controls">
            <label className="price-filter">
              <span>Max Price: ${effectiveMaxPrice}</span>
              <input
                type="range"
                min="25"
                max={highestPrice}
                step="25"
                value={effectiveMaxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setVisibleCount(PAGE_SIZE);
                }}
              />
            </label>

            <label className="stock-toggle">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
              <span>In Stock Only</span>
            </label>

            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="reviews-desc">Most Reviewed</option>
            </select>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {displayedProducts.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-icon">🔍</div>
            <h2>No matching products found</h2>
            <p>
              Try adjusting your search keywords, price limit, or category
              filter.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={resetFilters}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <ProductList
              products={displayedProducts}
              onQuickView={setQuickViewProduct}
            />

            {hasMore && (
              <div className="load-more-wrap">
                <button
                  type="button"
                  className="load-more-btn"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load More Products ({filteredProducts.length - visibleCount}{" "}
                  remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Personalized AI Recommendations */}
      <RecommendedSection
        title="Recommended for You"
        limit={4}
        onQuickView={setQuickViewProduct}
      />

      {/* Recently Viewed Section */}
      {recentProducts.length > 0 && (
        <section className="recent-section">
          <div className="section-header-row">
            <h2>Recently Viewed</h2>
            <span>Products you checked out earlier</span>
          </div>
          <ProductList
            products={recentProducts}
            onQuickView={setQuickViewProduct}
          />
        </section>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default HomePage;
