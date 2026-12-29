/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect, useCallback, useMemo } from "react";
import { products as baseProducts, categories as baseCategories } from "../data/data";
import { enrichProduct } from "../utils/aiEngine";
import { api } from "../services/api";

export const CartContext = createContext();

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const DEFAULT_DEMO_PROFILE = {
  fullName: "Alex Rivera",
  email: "alex.rivera@shopora-demo.com",
  phone: "+1 (415) 555-0194",
  accountType: "Demo Guest Account",
  favoriteCategories: ["Electronics", "Home & Garden"],
  budgetPreference: "$50 – $300",
  newsletter: true,
};

const DEFAULT_ADDRESSES = [
  {
    id: "addr-1",
    label: "Home (Demo)",
    recipient: "Alex Rivera",
    street: "742 Evergreen Terrace, Apt 4B",
    city: "San Francisco, CA 94107",
    phone: "+1 (415) 555-0194",
    isDefault: true,
  },
];

export const CartProvider = ({ children }) => {
  const [customProducts, setCustomProducts] = useState(() =>
    loadStorage("novashop_custom_products", [])
  );
  const [productOverrides, setProductOverrides] = useState(() =>
    loadStorage("novashop_product_overrides", {})
  );
  const [deletedProductIds, setDeletedProductIds] = useState(() =>
    loadStorage("novashop_deleted_products", [])
  );
  const [cartItems, setCartItems] = useState(() => loadStorage("novashop_cart", []));
  const [wishlist, setWishlist] = useState(() => loadStorage("novashop_wishlist", []));
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    loadStorage("novashop_recent", [])
  );
  const [compareIds, setCompareIds] = useState([]);
  const [reviewsMap, setReviewsMap] = useState(() =>
    loadStorage("novashop_reviews", {})
  );
  const [orders, setOrders] = useState(() => loadStorage("novashop_orders", []));
  const [recentSearches, setRecentSearches] = useState(() =>
    loadStorage("novashop_recent_searches", [])
  );
  const [userProfile, setUserProfile] = useState(() =>
    loadStorage("novashop_demo_profile", DEFAULT_DEMO_PROFILE)
  );
  const [savedAddresses, setSavedAddresses] = useState(() =>
    loadStorage("novashop_addresses", DEFAULT_ADDRESSES)
  );
  const [analyticsMap, setAnalyticsMap] = useState(() =>
    loadStorage("novashop_analytics", {})
  );
  const [backendStatus, setBackendStatus] = useState({
    online: false,
    ragMode: "checking",
    productCount: 0,
    warning: null,
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingChatPrompt, setPendingChatPrompt] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => loadStorage("novashop_theme", "light"));

  useEffect(() => {
    localStorage.setItem("novashop_custom_products", JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    localStorage.setItem("novashop_product_overrides", JSON.stringify(productOverrides));
  }, [productOverrides]);

  useEffect(() => {
    localStorage.setItem("novashop_deleted_products", JSON.stringify(deletedProductIds));
  }, [deletedProductIds]);

  useEffect(() => {
    localStorage.setItem("novashop_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("novashop_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("novashop_recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem("novashop_reviews", JSON.stringify(reviewsMap));
  }, [reviewsMap]);

  useEffect(() => {
    localStorage.setItem("novashop_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("novashop_recent_searches", JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem("novashop_demo_profile", JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem("novashop_addresses", JSON.stringify(savedAddresses));
  }, [savedAddresses]);

  useEffect(() => {
    localStorage.setItem("novashop_analytics", JSON.stringify(analyticsMap));
  }, [analyticsMap]);

  useEffect(() => {
    localStorage.setItem("novashop_theme", JSON.stringify(theme));
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Monitor FastAPI backend health
  useEffect(() => {
    let active = true;
    api
      .checkHealth()
      .then((data) => {
        if (!active) return;
        setBackendStatus({
          online: true,
          ragMode: data.rag_mode || "lexical_fallback",
          productCount: data.product_count || 0,
          warning: data.warning || null,
        });
      })
      .catch(() => {
        if (!active) return;
        setBackendStatus({
          online: false,
          ragMode: "offline_local_fallback",
          productCount: 0,
          warning: "Backend API offline — using local catalog & Smart Local AI.",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const allProducts = useMemo(() => {
    const merged = [...customProducts, ...baseProducts]
      .filter((p) => !deletedProductIds.includes(p.id))
      .map((p) => enrichProduct({ ...p, ...(productOverrides[p.id] || {}) }));
    return merged;
  }, [customProducts, productOverrides, deletedProductIds]);

  const allCategories = useMemo(() => {
    const extra = allProducts
      .map((p) => p.category)
      .filter((c) => c && !baseCategories.includes(c));
    return [...baseCategories, ...Array.from(new Set(extra))];
  }, [allProducts]);

  const toggleTheme = useCallback(() => {
    const order = ["light", "dark", "sunset", "ocean", "emerald"];
    setTheme((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const trackProductEvent = useCallback((productId, metric) => {
    if (!productId) return;
    setAnalyticsMap((prev) => {
      const current = prev[productId] || { views: 0, clicks: 0, cartAdds: 0 };
      return {
        ...prev,
        [productId]: {
          ...current,
          [metric]: (current[metric] || 0) + 1,
        },
      };
    });
  }, []);

  const addProduct = useCallback(
    (newProductData) => {
      const nextId =
        Math.max(113, ...allProducts.map((p) => Number(p.id) || 0)) + 1;
      const created = enrichProduct({
        ...newProductData,
        id: nextId,
        price: Number(newProductData.price),
        rating: Number(newProductData.rating || 4.8),
        reviews: Number(newProductData.reviews || 1),
        inStock: newProductData.inStock !== false,
        stockCount: Number(newProductData.stockCount ?? 25),
        badge: newProductData.badge || "New Arrival",
        isCustom: true,
      });
      setCustomProducts((prev) => [created, ...prev]);

      // Best-effort sync to FastAPI SQLite backend when online
      api.createProduct(created).catch(() => {});

      showToast(`Published "${created.name}" to Shopora AI!`, "success");
      return created;
    },
    [allProducts, showToast]
  );

  const editProduct = useCallback(
    (id, updates) => {
      const normalized = {
        ...updates,
        ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
        ...(updates.stockCount !== undefined
          ? {
              stockCount: Number(updates.stockCount),
              inStock: Number(updates.stockCount) > 0,
            }
          : {}),
      };

      const isCustom = customProducts.some((p) => p.id === id);
      if (isCustom) {
        setCustomProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, ...normalized } : p))
        );
      } else {
        setProductOverrides((prev) => ({
          ...prev,
          [id]: { ...(prev[id] || {}), ...normalized },
        }));
      }

      api.updateProduct(id, normalized).catch(() => {});
      showToast("Product updated successfully", "success");
    },
    [customProducts, showToast]
  );

  const deleteCustomProduct = useCallback(
    (id) => {
      const isCustom = customProducts.some((p) => p.id === id);
      if (isCustom) {
        setCustomProducts((prev) => prev.filter((p) => p.id !== id));
      } else {
        setDeletedProductIds((prev) => Array.from(new Set([...prev, id])));
      }
      setCartItems((prev) => prev.filter((item) => item.id !== id));
      setWishlist((prev) => prev.filter((wid) => wid !== id));
      setCompareIds((prev) => prev.filter((cid) => cid !== id));
      api.deleteProduct(id).catch(() => {});
      showToast("Product removed from catalog", "info");
    },
    [customProducts, showToast]
  );

  const addToCart = useCallback(
    (product, quantity = 1, variant = null) => {
      if (!product || !product.inStock) {
        showToast("This item is currently out of stock.", "error");
        return;
      }
      const cartKey = variant
        ? `${product.id}-${variant.color || ""}-${variant.size || ""}`
        : String(product.id);

      setCartItems((prev) => {
        const exists = prev.find(
          (item) => (item.cartKey || String(item.id)) === cartKey
        );
        if (exists) {
          return prev.map((item) =>
            (item.cartKey || String(item.id)) === cartKey
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { ...product, cartKey, variant, quantity }];
      });
      trackProductEvent(product.id, "cartAdds");
      showToast(`Added "${product.name}" to cart`, "success");
    },
    [showToast, trackProductEvent]
  );

  const updateQuantity = useCallback((keyOrId, newQty) => {
    const target = String(keyOrId);
    if (newQty <= 0) {
      setCartItems((prev) =>
        prev.filter((item) => (item.cartKey || String(item.id)) !== target)
      );
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        (item.cartKey || String(item.id)) === target
          ? { ...item, quantity: newQty }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (keyOrId) => {
      const target = String(keyOrId);
      setCartItems((prev) =>
        prev.filter((item) => (item.cartKey || String(item.id)) !== target)
      );
      showToast("Item removed from cart", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`Removed "${product.name}" from wishlist`, "info");
          return prev.filter((id) => id !== product.id);
        }
        showToast(`Saved "${product.name}" to wishlist`, "success");
        return [...prev, product.id];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback((id) => wishlist.includes(id), [wishlist]);

  const toggleCompare = useCallback(
    (product) => {
      setCompareIds((prev) => {
        if (prev.includes(product.id)) {
          showToast(`Removed "${product.name}" from compare`, "info");
          return prev.filter((id) => id !== product.id);
        }
        if (prev.length >= 3) {
          showToast("You can compare up to 3 products at once.", "error");
          return prev;
        }
        showToast(`Added "${product.name}" to compare`, "success");
        return [...prev, product.id];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);
  const isInCompare = useCallback((id) => compareIds.includes(id), [compareIds]);

  const addReview = useCallback(
    (productId, review) => {
      const entry = {
        id: Date.now(),
        author: review.author.trim() || "Verified Shopper",
        rating: Number(review.rating),
        comment: review.comment.trim(),
        date: new Date().toLocaleDateString(),
      };
      setReviewsMap((prev) => ({
        ...prev,
        [productId]: [entry, ...(prev[productId] || [])],
      }));
      showToast("Thanks! Your review has been posted.", "success");
    },
    [showToast]
  );

  const addOrder = useCallback((order) => {
    const withTracking = {
      ...order,
      trackingStage: order.trackingStage ?? 1, // 0..4 simulated stage
      createdAtMs: Date.now(),
    };
    setOrders((prev) => [withTracking, ...prev]);
  }, []);

  const advanceDemoOrderStage = useCallback((orderNumber, nextStage) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber ? { ...o, trackingStage: nextStage } : o
      )
    );
  }, []);

  const addRecentlyViewed = useCallback(
    (product) => {
      if (!product) return;
      setRecentlyViewed((prev) => {
        const filtered = prev.filter((id) => id !== product.id);
        return [product.id, ...filtered].slice(0, 8);
      });
      trackProductEvent(product.id, "views");
    },
    [trackProductEvent]
  );

  const addRecentSearch = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (t) => t.toLowerCase() !== clean.toLowerCase()
      );
      return [clean, ...filtered].slice(0, 8);
    });
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const updateUserProfile = useCallback(
    (updates) => {
      setUserProfile((prev) => ({ ...prev, ...updates }));
      showToast("Demo account profile updated", "success");
    },
    [showToast]
  );

  const addAddress = useCallback(
    (addr) => {
      const entry = { ...addr, id: `addr-${Date.now()}` };
      setSavedAddresses((prev) => [entry, ...prev]);
      showToast("Saved address added", "success");
    },
    [showToast]
  );

  const deleteAddress = useCallback(
    (id) => {
      setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("Address removed", "info");
    },
    [showToast]
  );

  const openChatWithPrompt = useCallback((prompt = "") => {
    setIsChatOpen(true);
    if (prompt) setPendingChatPrompt(prompt);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        allProducts,
        allCategories,
        customProducts,
        addProduct,
        editProduct,
        deleteCustomProduct,
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isChatOpen,
        setIsChatOpen,
        pendingChatPrompt,
        setPendingChatPrompt,
        openChatWithPrompt,
        wishlist,
        toggleWishlist,
        isInWishlist,
        compareIds,
        toggleCompare,
        clearCompare,
        isInCompare,
        reviewsMap,
        addReview,
        orders,
        addOrder,
        advanceDemoOrderStage,
        recentlyViewed,
        addRecentlyViewed,
        searchQuery,
        setSearchQuery,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        userProfile,
        updateUserProfile,
        savedAddresses,
        addAddress,
        deleteAddress,
        analyticsMap,
        trackProductEvent,
        backendStatus,
        toasts,
        showToast,
        dismissToast,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
