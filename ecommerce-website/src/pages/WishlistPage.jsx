import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./_CartContext";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";

const WishlistPage = () => {
  const { allProducts, wishlist, addToCart } = useContext(CartContext);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const savedProducts = allProducts.filter((p) => wishlist.includes(p.id));

  const handleMoveAllToCart = () => {
    savedProducts.forEach((p) => {
      if (p.inStock) addToCart(p, 1);
    });
  };

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <h1 className="page-heading">Saved Favorites</h1>
          <p className="page-subheading">
            {savedProducts.length}{" "}
            {savedProducts.length === 1 ? "curated item" : "curated items"} bookmarked for later
          </p>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            className="btn-primary"
            onClick={handleMoveAllToCart}
          >
            Add All to Cart
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart icon on any product to save it here for later.</p>
          <Link to="/store" className="btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <ProductList
          products={savedProducts}
          onQuickView={setQuickViewProduct}
        />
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

export default WishlistPage;
