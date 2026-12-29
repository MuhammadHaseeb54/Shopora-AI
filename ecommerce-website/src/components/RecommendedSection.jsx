import React, { useContext, useEffect, useMemo, useState } from "react";
import { CartContext } from "../pages/_CartContext";
import ProductList from "./ProductList";
import { api } from "../services/api";
import { localRecommend } from "../utils/aiEngine";

const RecommendedSection = ({
  title = "Recommended for You",
  excludeId = null,
  limit = 4,
  onQuickView,
}) => {
  const { allProducts, recentlyViewed, wishlist, cartItems, orders } =
    useContext(CartContext);

  const cartIds = useMemo(() => cartItems.map((i) => i.id), [cartItems]);
  const purchasedIds = useMemo(
    () => orders.flatMap((o) => (o.items || []).map((i) => i.id)),
    [orders]
  );

  const [recState, setRecState] = useState(() =>
    localRecommend(allProducts, {
      viewedIds: recentlyViewed,
      wishlistIds: wishlist,
      cartIds,
      purchasedIds,
      limit: limit + 1,
    })
  );

  useEffect(() => {
    let active = true;
    const localResult = localRecommend(allProducts, {
      viewedIds: recentlyViewed,
      wishlistIds: wishlist,
      cartIds,
      purchasedIds,
      limit: limit + 1,
    });
    setRecState(localResult);

    api
      .getRecommendations({
        viewed_ids: recentlyViewed,
        wishlist_ids: wishlist,
        cart_ids: cartIds,
        purchased_ids: purchasedIds,
        limit: limit + 1,
      })
      .then((remote) => {
        if (!active || !remote?.products?.length) return;
        const hydrated = remote.products
          .map((rp) => allProducts.find((p) => p.id === rp.id) || rp)
          .filter((p) => p.id !== excludeId)
          .slice(0, limit);
        if (hydrated.length > 0) {
          setRecState({
            strategy: remote.strategy,
            reason: remote.reason,
            products: hydrated,
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [allProducts, recentlyViewed, wishlist, cartIds, purchasedIds, excludeId, limit]);

  const displayed = useMemo(
    () => recState.products.filter((p) => p.id !== excludeId).slice(0, limit),
    [recState.products, excludeId, limit]
  );

  if (!displayed.length) return null;

  return (
    <section className="recent-section">
      <div className="section-header-row">
        <div>
          <span className="section-kicker">
            {recState.strategy === "personalized"
              ? "✦ PERSONALIZED AI PICKS"
              : "✦ POPULAR FALLBACK PICKS"}
          </span>
          <h2>{title}</h2>
          <span>{recState.reason}</span>
        </div>
      </div>
      <ProductList products={displayed} onQuickView={onQuickView} />
    </section>
  );
};

export default RecommendedSection;
