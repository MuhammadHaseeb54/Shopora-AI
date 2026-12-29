import React, { useContext, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ProductDetail from "../components/ProductDetail";
import ProductList from "../components/ProductList";
import QuickViewModal from "../components/QuickViewModal";
import RecommendedSection from "../components/RecommendedSection";
import { CartContext } from "./_CartContext";

const ProductPage = () => {
  const { id } = useParams();
  const {
    allProducts,
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    addRecentlyViewed,
    reviewsMap,
    addReview,
  } = useContext(CartContext);

  const product = allProducts.find((p) => p.id === Number(id));
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (product) {
      addRecentlyViewed(product);
    }
  }, [product, addRecentlyViewed]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return allProducts
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [product, allProducts]);

  return (
    <div className="product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/store">Store</Link>
        <span>/</span>
        {product ? (
          <>
            <Link to={`/category/${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
            <span>/</span>
            <span className="breadcrumb-current">{product.name}</span>
          </>
        ) : (
          <span className="breadcrumb-current">Not Found</span>
        )}
      </nav>

      <ProductDetail
        product={product}
        onAddToCart={(qty, variant) => addToCart(product, qty, variant)}
        isWishlisted={product ? isInWishlist(product.id) : false}
        onToggleWishlist={() => product && toggleWishlist(product)}
        isCompared={product ? isInCompare(product.id) : false}
        onToggleCompare={() => product && toggleCompare(product)}
        userReviews={product ? reviewsMap[product.id] || [] : []}
        onAddReview={(rev) => product && addReview(product.id, rev)}
      />

      {relatedProducts.length > 0 && (
        <section className="related-section">
          <div className="section-header-row">
            <div>
              <h2>Similar Products in {product.category}</h2>
              <span>Frequently viewed together by Shopora AI buyers</span>
            </div>
            <Link
              to={`/category/${encodeURIComponent(product.category)}`}
              className="section-link"
            >
              View full {product.category} →
            </Link>
          </div>
          <ProductList
            products={relatedProducts}
            onQuickView={setQuickViewProduct}
          />
        </section>
      )}

      {product && (
        <RecommendedSection
          title={`Because You Viewed ${product.name}`}
          excludeId={product.id}
          limit={4}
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

export default ProductPage;
