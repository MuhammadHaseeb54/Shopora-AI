import React, { useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CartContext } from "./_CartContext";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";
import { TRENDING_SEARCHES } from "../utils/aiEngine";

const SearchPage = () => {
  const {
    allProducts,
    allCategories,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    setSearchQuery,
  } = useContext(CartContext);

  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [localInput, setLocalInput] = useState(urlQuery);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("relevance");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setLocalInput(urlQuery);
    setSearchQuery(urlQuery);
    if (urlQuery.trim()) {
      addRecentSearch(urlQuery.trim());
    }
  }, [urlQuery, addRecentSearch, setSearchQuery]);

  const highestPrice = useMemo(
    () =>
      Math.max(
        500,
        Math.ceil(Math.max(...allProducts.map((p) => Number(p.price) || 0)) / 50) * 50
      ),
    [allProducts]
  );

  const effectiveMax = Math.min(maxPrice, highestPrice);

  const results = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);

    const scored = allProducts
      .filter((p) => {
        if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
        if (p.price > effectiveMax) return false;
        if (inStockOnly && !p.inStock) return false;
        if (!q) return true;

        const haystack = [
          p.name,
          p.brand,
          p.category,
          p.description,
          p.badge,
          ...(p.features || []),
        ]
          .join(" ")
          .toLowerCase();
        return tokens.every((t) => haystack.includes(t)) || haystack.includes(q);
      })
      .map((p) => {
        let score = 0;
        if (q) {
          if (p.name.toLowerCase().includes(q)) score += 10;
          if ((p.brand || "").toLowerCase().includes(q)) score += 7;
          if (p.category.toLowerCase().includes(q)) score += 5;
          if (p.description.toLowerCase().includes(q)) score += 3;
        }
        return { product: p, score };
      });

    switch (sortBy) {
      case "price-asc":
        scored.sort((a, b) => a.product.price - b.product.price);
        break;
      case "price-desc":
        scored.sort((a, b) => b.product.price - a.product.price);
        break;
      case "rating-desc":
        scored.sort((a, b) => b.product.rating - a.product.rating);
        break;
      default:
        scored.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
        break;
    }

    return scored.map((s) => s.product);
  }, [allProducts, urlQuery, selectedCategory, effectiveMax, inStockOnly, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = localInput.trim();
    setSearchParams(trimmed ? { q: trimmed } : {});
  };

  const applyQuickQuery = (term) => {
    setLocalInput(term);
    setSearchParams({ q: term });
  };

  return (
    <div className="home-page">
      <section className="search-hero-box">
        <span className="section-kicker">ADVANCED CATALOG SEARCH</span>
        <h1>
          {urlQuery ? (
            <>
              Search results for <span>“{urlQuery}”</span>
            </>
          ) : (
            "Search the Complete Shopora AI Catalog"
          )}
        </h1>

        <form className="search-page-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder="Search by product name, brand, category, or feature..."
            aria-label="Search catalog"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
          <Link to="/visual-search" className="nav-icon-btn">
            📷 Visual Search
          </Link>
        </form>

        <div className="search-chips-groups">
          {recentSearches.length > 0 && (
            <div className="search-chip-bar">
              <span className="chip-bar-label">Recent:</span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="search-term-chip"
                  onClick={() => applyQuickQuery(term)}
                >
                  ↺ {term}
                </button>
              ))}
              <button
                type="button"
                className="clear-history-link"
                onClick={clearRecentSearches}
              >
                Clear
              </button>
            </div>
          )}

          <div className="search-chip-bar">
            <span className="chip-bar-label">Trending:</span>
            {TRENDING_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className="search-term-chip trending"
                onClick={() => applyQuickQuery(term)}
              >
                ✦ {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="filter-toolbar">
        <div className="filter-left">
          <span className="results-summary">
            Found <strong>{results.length}</strong>{" "}
            {results.length === 1 ? "product" : "products"}
          </span>
          <select
            className="sort-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {allCategories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>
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
            aria-label="Sort results"
          >
            <option value="relevance">Sort: Best Match</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
          </select>
        </div>
      </section>

      {results.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">🔎</div>
          <h2>No products matched “{urlQuery}”</h2>
          <p>
            Try broader keywords, switch categories, or pick one of these
            popular searches:
          </p>
          <div className="no-results-suggestions">
            {TRENDING_SEARCHES.slice(0, 5).map((term) => (
              <button
                key={term}
                type="button"
                className="category-btn"
                onClick={() => applyQuickQuery(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ProductList products={results} onQuickView={setQuickViewProduct} />
      )}

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default SearchPage;
