import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./_CartContext";

const OrdersPage = () => {
  const { orders } = useContext(CartContext);

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <h1 className="page-heading">Order Receipts & Tracking</h1>
          <p className="page-subheading">
            Review your past purchases, payment methods, and delivery details.
          </p>
        </div>
        <Link to="/store" className="btn-primary">
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">📦</div>
          <h2>No orders placed yet</h2>
          <p>
            Complete a checkout from your shopping cart and your order receipt
            will appear here.
          </p>
          <Link to="/store" className="btn-primary">
            Explore Store →
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-history-card" key={order.orderNumber}>
              <div className="order-history-head">
                <div>
                  <span className="order-id-pill">{order.orderNumber}</span>
                  <span className="order-date-text">{order.date}</span>
                </div>
                <div className="order-head-right">
                  <span className="payment-method-pill">
                    {order.paymentMethod}
                  </span>
                  <span className="stock-pill in">● Confirmed</span>
                </div>
              </div>

              <div className="order-history-items">
                {order.items.map((item, idx) => (
                  <div className="order-mini-item" key={idx}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <Link to={`/product/${item.id}`}>
                        <strong>{item.name}</strong>
                      </Link>
                      <span>
                        Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-history-foot">
                <span>
                  Shipping to <strong>{order.customerName}</strong> ({order.city})
                </span>
                <div className="order-head-right">
                  <Link
                    to={`/track/${order.orderNumber}`}
                    className="sample-img-chip"
                  >
                    🚚 Track Order →
                  </Link>
                  <strong className="order-total-val">
                    Total: ${Number(order.total).toFixed(2)}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
