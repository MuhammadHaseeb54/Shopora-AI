import React, { useContext, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CartContext } from "./_CartContext";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";
import { CATEGORY_METADATA } from "../utils/aiEngine";

const CategoryPage = () => {
  const { categoryName } = useParams();
  const decodedCategory = decodeURIComponent(categoryName || "");
  const { allProducts, allCategories } = useContext(CartContext);

  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const categoryProducts = useMemo(
    () =>
      allProducts.filter(
        (p) => p.category.toLowerCase() === decodedCategory.toLowerCase()
      ),
    [allProducts, decodedCategory]
  );

  const brands = useMemo(() => {
    const counts = {};
    categoryProducts.forEach((p) => {
      const b = p.brand || "Shopora AI";
      counts[b] = (counts[b] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name)
      .slice(0, 8);
  }, [categoryProducts]);

  const highestPrice = useMemo(() => {
    if (!categoryProducts.length) return 500;
    return Math.max(
      100,
      Math.ceil(Math.max(...categoryProducts.map((p) => Number(p.price) || 0)) / 25) * 25
    );
  }, [categoryProducts]);

  const effectiveMax = Math.min(maxPrice, highestPrice);

  const filtered = useMemo(() => {
    const list = categoryProducts.filter((p) => {
      if (selectedBrand !== "All" && p.brand !== selectedBrand) return false;
      if (p.price > effectiveMax) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });
    const sorted = [...list];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating-desc") sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [categoryProducts, selectedBrand, effectiveMax, inStockOnly, sortBy]);

  const featured = useMemo(
    () =>
      [...categoryProducts]
        .sort((a, b) => b.rating - a.rating || (b.reviews || 0) - (a.reviews || 0))
        .slice(0, 3),
    [categoryProducts]
  );

  const relatedCategories = allCategories.filter(
    (c) => c !== "All" && c.toLowerCase() !== decodedCategory.toLowerCase()
  );

  const meta = CATEGORY_METADATA[decodedCategory] || {
    tagline: `Curated ${decodedCategory} Collection`,
    description: `Explore top-rated ${decodedCategory} items hand-selected from the Shopora AI catalog.`,
    accent: "teal",
    bannerImage:
      categoryProducts[0]?.image ||
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=420&fit=crop",
  };

  return (
    <div className="home-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/store">Store</Link>
        <span>/</span>
        <span className="breadcrumb-current">{decodedCategory}</span>
      </nav>

      {/* Category Hero Banner */}
      <section className="category-hero-banner">
        <img
          src={meta.bannerImage}
          alt={decodedCategory}
          className="category-banner-bg"
        />
        <div className="category-banner-overlay">
          <span className="landing-eyebrow light">✦ DEPARTMENT SPOTLIGHT</span>
          <h1>{decodedCategory}</h1>
          <p className="category-banner-tagline">{meta.tagline}</p>
          <p className="category-banner-desc">{meta.description}</p>
          <div className="category-banner-stats">
            <span>{categoryProducts.length} Products</span>
            <span>•</span>
            <span>{brands.length} Featured Brands</span>
            <span>•</span>
            <span>Free Express Shipping $100+</span>
          </div>
        </div>
      </section>

      {/* Popular Brands Strip */}
      {brands.length > 0 && (
        <section className="brands-strip">
          <span className="brands-strip-label">Popular Brands:</span>
          <button
            type="button"
            className={`category-btn ${selectedBrand === "All" ? "active" : ""}`}
            onClick={() => setSelectedBrand("All")}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              className={`category-btn ${selectedBrand === brand ? "active" : ""}`}
              onClick={() => setSelectedBrand(brand)}
            >
              {brand}
            </button>
          ))}
        </section>
      )}

      {/* Featured Top Picks in Category */}
      {featured.length > 0 && selectedBrand === "All" && (
        <section className="trending-section">
          <div className="section-header-row">
            <div>
              <h2>Featured in {decodedCategory}</h2>
              <span>Highest rated customer favorites in this department</span>
            </div>
          </div>
          <ProductList products={featured} onQuickView={setQuickViewProduct} />
        </section>
      )}

      {/* Filter & Sort Bar */}
      <section className="filter-toolbar">
        <div className="filter-left">
          <span className="results-summary">
            Showing <strong>{filtered.length}</strong> of{" "}
            <strong>{categoryProducts.length}</strong> items in{" "}
            <strong>{decodedCategory}</strong>
          </span>
        </div>

        <div className="filter-controls">
          <label className="price-filter">
            <span>Max Price: ${effectiveMax}</span>
            <input
              type="range"
              min="25"
              max={highestPrice}
              step="25"
              value={effectiveMax}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </label>

          <label className="stock-toggle">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span>In Stock Only</span>
          </label>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort category products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">📦</div>
          <h2>No products found in {decodedCategory}</h2>
          <p>Try resetting your brand or price filter, or explore other departments.</p>
          <Link to="/store" className="btn-primary">
            Back to Full Store
          </Link>
        </div>
      ) : (
        <ProductList products={filtered} onQuickView={setQuickViewProduct} />
      )}

      {/* Related Categories */}
      <section className="related-section">
        <div className="section-header-row">
          <h2>Explore Related Categories</h2>
          <Link to="/store" className="section-link">
            View full catalog →
          </Link>
        </div>
        <div className="related-cats-grid">
          {relatedCategories.slice(0, 6).map((cat) => {
            const count = allProducts.filter((p) => p.category === cat).length;
            return (
              <Link
                key={cat}
                to={`/category/${encodeURIComponent(cat)}`}
                className="related-cat-card"
              >
                <strong>{cat}</strong>
                <span>{count} items →</span>
              </Link>
            );
          })}
        </div>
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

export default CategoryPage;
