import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { CartContext } from "../pages/_CartContext";

const FREE_SHIPPING = 100;

const MiniCartDrawer = () => {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
  } = useContext(CartContext);
  const navigate = useNavigate();

  const remaining = Math.max(0, FREE_SHIPPING - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING) * 100);

  const goToCart = () => {
    setIsCartDrawerOpen(false);
    navigate("/cart");
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <Motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setIsCartDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mini shopping cart"
        >
          <Motion.aside
            className="mini-cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <h2>Your Bag ({cartCount})</h2>
                <p className="drawer-sub">
                  {remaining === 0
                    ? "🎉 Free Express Shipping unlocked!"
                    : `Add $${remaining.toFixed(2)} more for Free Shipping`}
                </p>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={() => setIsCartDrawerOpen(false)}
                aria-label="Close mini cart"
              >
                ×
              </button>
            </div>

            <div className="drawer-progress-track">
              <div
                className="drawer-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="drawer-body">
              {cartItems.length === 0 ? (
                <div className="drawer-empty">
                  <div className="empty-icon">🛍️</div>
                  <h3>Your bag is empty</h3>
                  <p>Add items from the store to see them here.</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setIsCartDrawerOpen(false)}
                  >
                    Keep Browsing
                  </button>
                </div>
              ) : (
                cartItems.map((item) => {
                  const key = item.cartKey || String(item.id);
                  return (
                    <div className="drawer-item" key={key}>
                      <Link
                        to={`/product/${item.id}`}
                        onClick={() => setIsCartDrawerOpen(false)}
                      >
                        <img src={item.image} alt={item.name} />
                      </Link>

                      <div className="drawer-item-info">
                        <Link
                          to={`/product/${item.id}`}
                          onClick={() => setIsCartDrawerOpen(false)}
                        >
                          <h4>{item.name}</h4>
                        </Link>

                        {item.variant && (
                          <div className="variant-pill-row">
                            {item.variant.color && (
                              <span className="mini-variant-tag">
                                {item.variant.color}
                              </span>
                            )}
                            {item.variant.size && (
                              <span className="mini-variant-tag">
                                Size {item.variant.size}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="drawer-item-bottom">
                          <span className="drawer-item-price">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>

                          <div className="qty-stepper xs">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(key, item.quantity - 1)
                              }
                            >
                              −
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(key, item.quantity + 1)
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="drawer-remove-x"
                        onClick={() => removeFromCart(key)}
                        aria-label="Remove item"
                      >
                        ×
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="drawer-footer">
                <div className="drawer-subtotal-row">
                  <span>Subtotal</span>
                  <strong>${cartSubtotal.toFixed(2)}</strong>
                </div>
                <p className="drawer-note">
                  Promo codes & 5 demo payment gateways available at checkout.
                </p>
                <button
                  type="button"
                  className="btn-primary full-width"
                  onClick={goToCart}
                >
                  View Cart & Checkout →
                </button>
              </div>
            )}
          </Motion.aside>
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

export default MiniCartDrawer;
