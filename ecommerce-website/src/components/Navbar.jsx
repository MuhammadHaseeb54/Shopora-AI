import React, { useContext, useMemo, useRef, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";
import { TRENDING_SEARCHES } from "../utils/aiEngine";
import BrandLogo from "./BrandLogo";
import ThemeSwitcher from "./ThemeSwitcher";

const Navbar = () => {
  const {
    allProducts,
    allCategories,
    cartCount,
    wishlist,
    compareIds,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    setIsCartDrawerOpen,
    openChatWithPrompt,
  } = useContext(CartContext);

  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const catMenuRef = useRef(null);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) {
        setCatMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCatMenuOpen(false);
  }, [location.pathname]);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { products: [], categories: [] };

    const matchingProducts = allProducts
      .filter((p) =>
        [p.name, p.brand, p.category, p.description]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);

    const matchingCats = allCategories
      .filter((c) => c !== "All" && c.toLowerCase().includes(q))
      .slice(0, 3);

    return { products: matchingProducts, categories: matchingCats };
  }, [allProducts, allCategories, searchQuery]);

  const submitSearch = (term) => {
    const clean = (term ?? searchQuery).trim();
    setDropdownOpen(false);
    setMobileOpen(false);
    if (clean) {
      addRecentSearch(clean);
      setSearchQuery(clean);
      navigate(`/search?q=${encodeURIComponent(clean)}`);
    } else {
      navigate("/search");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitSearch();
    } else if (e.key === "Escape") {
      setDropdownOpen(false);
    }
  };

  const navCategories = allCategories.filter((c) => c !== "All");

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-left-cluster">
          <button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>

          <Link to="/" className="logo" title="Shopora AI Home">
            <BrandLogo size="sm" />
          </Link>

          <nav className="desktop-primary-nav" aria-label="Main navigation">
            <Link
              to="/"
              className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
            >
              Home
            </Link>
            <Link
              to="/store"
              className={`nav-link ${location.pathname === "/store" ? "active" : ""}`}
            >
              Explore
            </Link>

            <div className="nav-cat-dropdown-wrap" ref={catMenuRef}>
              <button
                type="button"
                className={`nav-link nav-cat-trigger ${
                  location.pathname.startsWith("/category") ? "active" : ""
                }`}
                onClick={() => setCatMenuOpen((v) => !v)}
                aria-expanded={catMenuOpen}
              >
                Categories ▾
              </button>

              {catMenuOpen && (
                <div className="nav-cat-popover">
                  {navCategories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/category/${encodeURIComponent(cat)}`}
                      className="nav-cat-link"
                      onClick={() => setCatMenuOpen(false)}
                    >
                      <span>{cat}</span>
                      <small>
                        {allProducts.filter((p) => p.category === cat).length}
                      </small>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/deals"
              className={`nav-link ${location.pathname === "/deals" ? "active" : ""}`}
            >
              Deals
            </Link>

            <button
              type="button"
              className="nav-ai-pill"
              onClick={() => openChatWithPrompt("")}
            >
              ✦ AI Shopping
            </button>
          </nav>
        </div>

        {/* Smart Search Bar with Live Suggestions Dropdown */}
        <div className="nav-search" ref={searchWrapRef}>
          <span className="nav-search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDropdownOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search products, brands, categories..."
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="nav-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <Link
            to="/visual-search"
            className="nav-visual-btn"
            title="Visual Product Search"
            aria-label="Visual Product Search"
          >
            📷
          </Link>

          {dropdownOpen && (
            <div className="search-dropdown">
              {!searchQuery.trim() ? (
                <>
                  {recentSearches.length > 0 && (
                    <div className="search-dd-section">
                      <span className="search-dd-title">Recent Searches</span>
                      <div className="search-dd-chips">
                        {recentSearches.slice(0, 5).map((term) => (
                          <button
                            key={term}
                            type="button"
                            className="search-term-chip"
                            onClick={() => submitSearch(term)}
                          >
                            ↺ {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="search-dd-section">
                    <span className="search-dd-title">Trending Now</span>
                    <div className="search-dd-chips">
                      {TRENDING_SEARCHES.slice(0, 6).map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="search-term-chip trending"
                          onClick={() => submitSearch(term)}
                        >
                          ✦ {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {suggestions.categories.length > 0 && (
                    <div className="search-dd-section">
                      <span className="search-dd-title">Categories</span>
                      <div className="search-dd-chips">
                        {suggestions.categories.map((cat) => (
                          <Link
                            key={cat}
                            to={`/category/${encodeURIComponent(cat)}`}
                            className="search-term-chip trending"
                            onClick={() => setDropdownOpen(false)}
                          >
                            {cat} →
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="search-dd-section">
                    <span className="search-dd-title">Matching Products</span>
                    {suggestions.products.length === 0 ? (
                      <p className="search-dd-empty">
                        No instant match — press Enter to view full search.
                      </p>
                    ) : (
                      suggestions.products.map((prod) => (
                        <Link
                          key={prod.id}
                          to={`/product/${prod.id}`}
                          className="search-dd-item"
                          onClick={() => {
                            addRecentSearch(searchQuery);
                            setDropdownOpen(false);
                          }}
                        >
                          <img src={prod.image} alt={prod.name} />
                          <div className="search-dd-item-info">
                            <strong>{prod.name}</strong>
                            <span>
                              {prod.brand} • {prod.category}
                            </span>
                          </div>
                          <span className="search-dd-price">
                            ${Number(prod.price).toFixed(2)}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    className="search-dd-view-all"
                    onClick={() => submitSearch()}
                  >
                    See all results for “{searchQuery.trim()}” →
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Action Controls */}
        <div className="nav-links">
          <Link
            to="/add-product"
            className={`nav-add-product-btn ${
              location.pathname === "/add-product" ? "active" : ""
            }`}
            title="Seller Studio"
          >
            <span>✦</span>
            <span className="nav-btn-label">Studio</span>
          </Link>

          {compareIds.length > 0 && (
            <span
              className="nav-icon-btn active"
              title={`${compareIds.length} products selected for comparison`}
            >
              ⚖ <span className="nav-badge indigo">{compareIds.length}</span>
            </span>
          )}

          <Link
            to="/wishlist"
            className={`nav-icon-btn ${
              location.pathname === "/wishlist" ? "active" : ""
            }`}
            aria-label="Wishlist"
            title="Wishlist"
          >
            <span>♡</span>
            {wishlist.length > 0 && (
              <span className="nav-badge">{wishlist.length}</span>
            )}
          </Link>

          <Link
            to="/account"
            className={`nav-icon-btn ${
              location.pathname === "/account" ? "active" : ""
            }`}
            aria-label="Account Dashboard"
            title="Account Dashboard"
          >
            <span>👤</span>
          </Link>

          <ThemeSwitcher />

          <button
            type="button"
            className="cart-button"
            onClick={() => setIsCartDrawerOpen(true)}
            aria-label="Open Shopping Cart"
          >
            <span>🛒</span>
            <span className="nav-btn-label">Cart</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <Motion.div
            className="mobile-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <Motion.nav
              className="mobile-nav-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile navigation"
            >
              <div className="mobile-drawer-head">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  ×
                </button>
              </div>

              <div className="mobile-drawer-links">
                <Link to="/">🏠 Home</Link>
                <Link to="/store">🛍 Explore Store</Link>
                <Link to="/deals">🏷 Deals & Offers</Link>
                <Link to="/search">🔍 Advanced Search</Link>
                <Link to="/visual-search">📷 Visual Search</Link>
                <Link to="/track">🚚 Track Order</Link>
                <Link to="/orders">📦 Order History</Link>
                <Link to="/account">👤 Account (Demo)</Link>
                <Link to="/add-product">✦ Seller Studio</Link>
                <button
                  type="button"
                  className="btn-primary full-width"
                  onClick={() => {
                    setMobileOpen(false);
                    openChatWithPrompt("");
                  }}
                >
                  ✦ Launch ShopBot AI
                </button>
              </div>

              <div className="mobile-drawer-cats">
                <span className="search-dd-title">Departments</span>
                <div className="search-dd-chips">
                  {navCategories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/category/${encodeURIComponent(cat)}`}
                      className="search-term-chip trending"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </Motion.nav>
          </Motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
