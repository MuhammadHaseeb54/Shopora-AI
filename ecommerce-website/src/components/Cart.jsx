import React, { useState } from "react";
import { Link } from "react-router-dom";

const PROMO_CODES = {
  SAVE10: 0.1,
  WELCOME20: 0.2,
};

const FREE_SHIPPING_THRESHOLD = 100;

const PAYMENT_GATEWAYS = [
  {
    id: "stripe",
    name: "Stripe (Card)",
    badge: "Visa / Mastercard",
    icon: "💳",
  },
  {
    id: "paypal",
    name: "PayPal",
    badge: "Express",
    icon: "🅿️",
  },
  {
    id: "jazzcash",
    name: "JazzCash",
    badge: "Mobile Wallet",
    icon: "📱",
  },
  {
    id: "easypaisa",
    name: "EasyPaisa",
    badge: "Mobile Wallet",
    icon: "🟢",
  },
  {
    id: "cod",
    name: "Cash on Delivery",
    badge: "Pay at Door",
    icon: "🚚",
  },
];

const Cart = ({
  cartItems,
  onUpdateQuantity,
  onRemove,
  onClearCart,
  onAddOrder,
  showToast,
}) => {
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [paymentGateway, setPaymentGateway] = useState("stripe");
  const [sameBilling, setSameBilling] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    address: "",
    city: "",
    billingAddress: "",
    billingCity: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
    walletPhone: "",
    paypalEmail: "",
  });

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const discountRate = appliedPromo ? PROMO_CODES[appliedPromo] : 0;
  const discount = subtotal * discountRate;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const total = Math.max(0, subtotal - discount + shipping);
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const shippingProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const selectedGatewayObj = PAYMENT_GATEWAYS.find(
    (g) => g.id === paymentGateway
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoInput("");
      showToast?.(
        `Promo code ${code} applied (${PROMO_CODES[code] * 100}% off)!`,
        "success"
      );
    } else {
      showToast?.("Invalid promo code. Try SAVE10 or WELCOME20.", "error");
    }
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const orderNumber = `NS-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      orderNumber,
      date: new Date().toLocaleString(),
      total,
      itemCount: cartItems.reduce((s, i) => s + i.quantity, 0),
      items: cartItems.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        image: i.image,
        variant: i.variant || null,
      })),
      customerName: formData.fullName,
      email: formData.email,
      city: formData.city,
      paymentMethod: selectedGatewayObj?.name || "Stripe (Card)",
    };

    onAddOrder?.(newOrder);
    setOrderConfirmation(newOrder);
    setShowCheckout(false);
    onClearCart();
    setAppliedPromo(null);
    showToast?.("Order placed successfully!", "success");
  };

  if (orderConfirmation) {
    return (
      <div className="order-success-card">
        <div className="order-success-icon">✓</div>
        <h1>Order Confirmed!</h1>
        <p className="order-number">
          Order Reference: <strong>{orderConfirmation.orderNumber}</strong>
        </p>
        <p className="order-detail-text">
          Thank you, <strong>{orderConfirmation.customerName}</strong>! Your
          order of {orderConfirmation.itemCount}{" "}
          {orderConfirmation.itemCount === 1 ? "item" : "items"} totaling{" "}
          <strong>${orderConfirmation.total.toFixed(2)}</strong> via{" "}
          <strong>{orderConfirmation.paymentMethod}</strong> has been confirmed.
        </p>
        <div className="order-success-actions">
          <Link
            to={`/track/${orderConfirmation.orderNumber}`}
            className="btn-primary"
          >
            🚚 Track Order Status
          </Link>
          <Link to="/orders" className="nav-icon-btn">
            View Order History
          </Link>
          <Link to="/store" className="nav-icon-btn">
            Continue Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header-bar">
        <div>
          <h1 className="page-heading">Your Shopping Bag</h1>
          <p className="page-subheading">
            {cartItems.length === 0
              ? "Your bag is currently empty — let's find something great"
              : `${cartItems.reduce((s, i) => s + i.quantity, 0)} curated items ready for express checkout`}
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            className="btn-ghost-danger"
            onClick={() => {
              onClearCart();
              showToast?.("Cart cleared", "info");
            }}
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Discover curated products and add your favorites to the cart.</p>
          <Link to="/store" className="btn-primary">
            Start Shopping →
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-main-col">
            {/* Free Shipping Progress */}
            <div className="shipping-banner">
              <div className="shipping-banner-text">
                {remainingForFreeShipping === 0 ? (
                  <span>
                    🎉 You unlocked <strong>Free Express Shipping</strong>!
                  </span>
                ) : (
                  <span>
                    Add <strong>${remainingForFreeShipping.toFixed(2)}</strong>{" "}
                    more for <strong>Free Express Shipping</strong>
                  </span>
                )}
              </div>
              <div className="shipping-bar-track">
                <div
                  className="shipping-bar-fill"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="cart-items">
              {cartItems.map((item) => {
                const key = item.cartKey || String(item.id);
                return (
                  <div className="cart-item-card" key={key}>
                    <Link to={`/product/${item.id}`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-image"
                      />
                    </Link>

                    <div className="cart-info">
                      <span className="cart-item-cat">{item.category}</span>
                      <Link to={`/product/${item.id}`}>
                        <h3>{item.name}</h3>
                      </Link>
                      {item.variant && (
                        <div className="variant-pill-row">
                          {item.variant.color && (
                            <span className="mini-variant-tag">
                              Color: {item.variant.color}
                            </span>
                          )}
                          {item.variant.size && (
                            <span className="mini-variant-tag">
                              Size: {item.variant.size}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="cart-unit-price">
                        ${Number(item.price).toFixed(2)} each
                      </p>
                    </div>

                    <div className="qty-stepper sm">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(key, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-price">
                      <div className="subtotal">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                      <button
                        type="button"
                        className="remove-link-btn"
                        onClick={() => onRemove(key)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sticky Summary Card */}
          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <form className="promo-form" onSubmit={handleApplyPromo}>
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (SAVE10 / WELCOME20)"
              />
              <button type="submit">Apply</button>
            </form>

            {appliedPromo && (
              <div className="promo-applied-pill">
                <span>✓ {appliedPromo} applied</span>
                <button
                  type="button"
                  onClick={() => setAppliedPromo(null)}
                  aria-label="Remove promo code"
                >
                  ×
                </button>
              </div>
            )}

            <div className="summary-lines">
              <div className="summary-line">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div className="summary-line discount">
                  <span>Discount ({appliedPromo})</span>
                  <span>−${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-line">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              <div className="summary-divider" />

              <div className="summary-line grand-total">
                <span>Total</span>
                <span className="total-price">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="supported-gateways-strip">
              <span>Supported Payment Gateways (Demo Mode):</span>
              <div className="gateway-badges-mini">
                {PAYMENT_GATEWAYS.map((g) => (
                  <span key={g.id}>
                    {g.icon} {g.name}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn-primary full-width"
              onClick={() => setShowCheckout(true)}
            >
              Proceed to Checkout →
            </button>

            <Link to="/store" className="continue-shopping-link">
              ← Continue Shopping
            </Link>
          </aside>
        </div>
      )}

      {/* Checkout Modal with Payment Gateways */}
      {showCheckout && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCheckout(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="checkout-modal wide"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setShowCheckout(false)}
              aria-label="Close checkout"
            >
              ×
            </button>

            <h2>Checkout & Payment</h2>
            <p className="checkout-subtitle">
              Total due: <strong>${total.toFixed(2)}</strong> • Sandbox / Demo
              Payment Mode
            </p>

            <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
              <div className="form-row-2">
                <label>
                  Full Name *
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    placeholder="Alex Johnson"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="alex@example.com"
                  />
                </label>
              </div>

              <div className="form-row-2">
                <label>
                  Shipping Address *
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="123 Market Street"
                  />
                </label>

                <label>
                  City *
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    placeholder="Lahore / San Francisco"
                  />
                </label>
              </div>

              <label className="stock-toggle">
                <input
                  type="checkbox"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                />
                <span>Billing address is the same as shipping address</span>
              </label>

              {!sameBilling && (
                <div className="form-row-2">
                  <label>
                    Billing Street Address *
                    <input
                      type="text"
                      required
                      value={formData.billingAddress}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          billingAddress: e.target.value,
                        })
                      }
                      placeholder="456 Billing Ave"
                    />
                  </label>
                  <label>
                    Billing City *
                    <input
                      type="text"
                      required
                      value={formData.billingCity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          billingCity: e.target.value,
                        })
                      }
                      placeholder="City & Postal Code"
                    />
                  </label>
                </div>
              )}

              {/* Payment Gateway Selector */}
              <div className="gateway-section">
                <span className="gateway-heading">Select Payment Gateway</span>
                <div className="gateway-grid">
                  {PAYMENT_GATEWAYS.map((gw) => (
                    <button
                      key={gw.id}
                      type="button"
                      className={`gateway-card ${
                        paymentGateway === gw.id ? "active" : ""
                      }`}
                      onClick={() => setPaymentGateway(gw.id)}
                    >
                      <span className="gateway-icon">{gw.icon}</span>
                      <strong>{gw.name}</strong>
                      <small>{gw.badge}</small>
                    </button>
                  ))}
                </div>
              </div>

              {paymentGateway === "stripe" && (
                <div className="gateway-fields">
                  <label>
                    Card Number (Demo)
                    <input
                      type="text"
                      required
                      maxLength="19"
                      value={formData.cardNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, cardNumber: e.target.value })
                      }
                      placeholder="4242 4242 4242 4242"
                    />
                  </label>
                  <div className="form-row-2">
                    <label>
                      Expiry
                      <input
                        type="text"
                        required
                        placeholder="12/28"
                        value={formData.expiry}
                        onChange={(e) =>
                          setFormData({ ...formData, expiry: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      CVC
                      <input
                        type="text"
                        required
                        maxLength="4"
                        placeholder="424"
                        value={formData.cvc}
                        onChange={(e) =>
                          setFormData({ ...formData, cvc: e.target.value })
                        }
                      />
                    </label>
                  </div>
                </div>
              )}

              {paymentGateway === "paypal" && (
                <div className="gateway-fields">
                  <label>
                    PayPal Account Email
                    <input
                      type="email"
                      required
                      value={formData.paypalEmail}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          paypalEmail: e.target.value,
                        })
                      }
                      placeholder="buyer@paypal-demo.com"
                    />
                  </label>
                </div>
              )}

              {(paymentGateway === "jazzcash" ||
                paymentGateway === "easypaisa") && (
                <div className="gateway-fields">
                  <label>
                    {paymentGateway === "jazzcash" ? "JazzCash" : "EasyPaisa"}{" "}
                    Mobile Number
                    <input
                      type="tel"
                      required
                      value={formData.walletPhone}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          walletPhone: e.target.value,
                        })
                      }
                      placeholder="03XX-XXXXXXX"
                    />
                  </label>
                </div>
              )}

              {paymentGateway === "cod" && (
                <div className="gateway-info-box">
                  🚚 Pay <strong>${total.toFixed(2)}</strong> in cash when your
                  order arrives at your doorstep.
                </div>
              )}

              <button type="submit" className="btn-primary full-width">
                Pay ${total.toFixed(2)} with {selectedGatewayObj?.name}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
