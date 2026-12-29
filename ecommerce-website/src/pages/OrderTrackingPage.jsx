import React, { useContext, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { CartContext } from "./_CartContext";

const TRACKING_STAGES = [
  {
    title: "Order Placed",
    desc: "Order received and confirmed in Shopora AI.",
    icon: "🧾",
  },
  {
    title: "Processing",
    desc: "Items are being quality-checked and packed.",
    icon: "📦",
  },
  {
    title: "Shipped",
    desc: "Handed off to our express courier partner.",
    icon: "✈️",
  },
  {
    title: "Out for Delivery",
    desc: "Courier is en route to your delivery address.",
    icon: "🚚",
  },
  {
    title: "Delivered",
    desc: "Package delivered safely to recipient.",
    icon: "✅",
  },
];

const OrderTrackingPage = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const { orders, advanceDemoOrderStage } = useContext(CartContext);
  const [lookupInput, setLookupInput] = useState(orderNumber || "");

  const selectedOrder =
    orders.find(
      (o) =>
        orderNumber &&
        o.orderNumber.toLowerCase() === orderNumber.toLowerCase()
    ) ||
    (!orderNumber ? orders[0] : null);

  const activeStage = selectedOrder?.trackingStage ?? 1;

  const handleLookup = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (cleaned) {
      navigate(`/track/${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <span className="demo-account-pill">
            ✦ Simulated Demo Tracking • Live Timeline Preview
          </span>
          <h1 className="page-heading">Order Tracking</h1>
          <p className="page-subheading">
            Enter your Order ID or pick a recent order to inspect its 5-stage
            delivery status.
          </p>
        </div>
        <Link to="/orders" className="nav-icon-btn">
          ← All Orders
        </Link>
      </div>

      {/* Order Lookup Form */}
      <form className="track-lookup-form" onSubmit={handleLookup}>
        <input
          type="text"
          value={lookupInput}
          onChange={(e) => setLookupInput(e.target.value)}
          placeholder="Enter Order ID (e.g., NS-482910)"
          aria-label="Order ID"
        />
        <button type="submit" className="btn-primary">
          Track Order
        </button>
      </form>

      {orders.length > 0 && (
        <div className="track-quick-pills">
          <span>Your Recent Orders:</span>
          {orders.map((o) => (
            <Link
              key={o.orderNumber}
              to={`/track/${o.orderNumber}`}
              className={`search-term-chip ${
                selectedOrder?.orderNumber === o.orderNumber ? "trending" : ""
              }`}
            >
              {o.orderNumber} (${Number(o.total).toFixed(2)})
            </Link>
          ))}
        </div>
      )}

      {!selectedOrder ? (
        <div className="empty-state-card">
          <div className="empty-icon">🚚</div>
          <h2>
            {orderNumber
              ? `Order "${orderNumber}" not found`
              : "No orders to track yet"}
          </h2>
          <p>
            Place a demo order from your shopping cart and you’ll get an Order
            ID to track through all 5 delivery stages.
          </p>
          <Link to="/store" className="btn-primary">
            Explore Store →
          </Link>
        </div>
      ) : (
        <div className="tracking-card">
          <div className="tracking-card-header">
            <div>
              <span className="order-id-pill">{selectedOrder.orderNumber}</span>
              <span className="order-date-text">
                Placed on {selectedOrder.date}
              </span>
            </div>

            <div className="order-head-right">
              <span className="payment-method-pill">
                {selectedOrder.paymentMethod}
              </span>
              <span className="stock-pill in">
                ● {TRACKING_STAGES[activeStage]?.title}
              </span>
            </div>
          </div>

          {/* 5-Stage Timeline */}
          <div className="tracking-timeline">
            {TRACKING_STAGES.map((stage, idx) => {
              const completed = idx <= activeStage;
              const current = idx === activeStage;
              return (
                <div
                  key={stage.title}
                  className={`timeline-step ${completed ? "completed" : ""} ${
                    current ? "current" : ""
                  }`}
                >
                  <div className="timeline-dot">{stage.icon}</div>
                  <div className="timeline-content">
                    <strong>
                      {idx + 1}. {stage.title}
                    </strong>
                    <p>{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Demo Stage Simulator Control */}
          <div className="demo-stage-controls">
            <span>
              <strong>Demo Simulation:</strong> Preview delivery stage updates:
            </span>
            <div className="demo-stage-btns">
              {TRACKING_STAGES.map((stage, idx) => (
                <button
                  key={stage.title}
                  type="button"
                  className={`stage-sim-btn ${idx === activeStage ? "active" : ""}`}
                  onClick={() =>
                    advanceDemoOrderStage(selectedOrder.orderNumber, idx)
                  }
                >
                  {stage.title}
                </button>
              ))}
            </div>
          </div>

          {/* Ordered Products */}
          <div className="tracking-items-section">
            <h3>Order Items ({selectedOrder.itemCount})</h3>
            <div className="order-history-items">
              {selectedOrder.items.map((item, idx) => (
                <Link
                  to={`/product/${item.id}`}
                  className="order-mini-item"
                  key={idx}
                >
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="order-history-foot">
            <span>
              Delivering to <strong>{selectedOrder.customerName}</strong> —{" "}
              {selectedOrder.city}
            </span>
            <strong className="order-total-val">
              Order Total: ${Number(selectedOrder.total).toFixed(2)}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTrackingPage;
