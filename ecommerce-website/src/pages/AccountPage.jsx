import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./_CartContext";

const AccountPage = () => {
  const {
    allProducts,
    allCategories,
    userProfile,
    updateUserProfile,
    savedAddresses,
    addAddress,
    deleteAddress,
    orders,
    wishlist,
  } = useContext(CartContext);

  const [activeTab, setActiveTab] = useState("profile");
  const [profileForm, setProfileForm] = useState(userProfile);
  const [addrForm, setAddrForm] = useState({
    label: "",
    recipient: userProfile.fullName,
    street: "",
    city: "",
    phone: userProfile.phone,
  });

  const savedWishlistItems = allProducts.filter((p) => wishlist.includes(p.id));

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateUserProfile(profileForm);
  };

  const toggleFavoriteCategory = (cat) => {
    const current = profileForm.favoriteCategories || [];
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    setProfileForm({ ...profileForm, favoriteCategories: next });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrForm.street.trim() || !addrForm.city.trim()) return;
    addAddress({
      ...addrForm,
      label: addrForm.label.trim() || "Saved Address",
    });
    setAddrForm({
      label: "",
      recipient: userProfile.fullName,
      street: "",
      city: "",
      phone: userProfile.phone,
    });
  };

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <div className="demo-account-pill">
            ✦ Demo Guest Account • Stored Locally (Auth-Ready Architecture)
          </div>
          <h1 className="page-heading">Account Dashboard</h1>
          <p className="page-subheading">
            Manage your demo profile, saved addresses, shopping preferences, and
            order receipts.
          </p>
        </div>

        <Link to="/track" className="btn-primary">
          🚚 Track an Order
        </Link>
      </div>

      {/* Overview Cards */}
      <div className="seller-kpi-grid">
        <div className="kpi-card">
          <span>Account Mode</span>
          <strong>Guest Demo</strong>
          <small>Ready for JWT / OAuth integration</small>
        </div>
        <div className="kpi-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
          <small>View receipts & tracking</small>
        </div>
        <div className="kpi-card">
          <span>Saved Wishlist</span>
          <strong>{wishlist.length}</strong>
          <small>Bookmarked favorites</small>
        </div>
        <div className="kpi-card">
          <span>Saved Addresses</span>
          <strong>{savedAddresses.length}</strong>
          <small>For faster checkout</small>
        </div>
      </div>

      {/* Tabs */}
      <div className="studio-tabs">
        {[
          { id: "profile", label: "Profile & Preferences" },
          { id: "addresses", label: `Addresses (${savedAddresses.length})` },
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "wishlist", label: `Wishlist (${wishlist.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`studio-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <form className="account-panel-card" onSubmit={handleProfileSave}>
          <h2>Personal Details & Preferences</h2>
          <p className="panel-note">
            Note: This is a local demo profile stored in your browser. No real
            authentication credentials are transmitted.
          </p>

          <div className="form-row-2">
            <label>
              Full Name
              <input
                type="text"
                value={profileForm.fullName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, fullName: e.target.value })
                }
              />
            </label>
            <label>
              Email Address
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, email: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-row-2">
            <label>
              Phone Number
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, phone: e.target.value })
                }
              />
            </label>
            <label>
              Preferred Price Range
              <select
                value={profileForm.budgetPreference}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    budgetPreference: e.target.value,
                  })
                }
              >
                <option value="Under $50">Under $50</option>
                <option value="$50 – $300">$50 – $300</option>
                <option value="$300 – $800">$300 – $800</option>
                <option value="Any Budget">Any Budget</option>
              </select>
            </label>
          </div>

          <div className="pref-categories-block">
            <span className="variant-label">Preferred Shopping Departments:</span>
            <div className="pref-cat-chips">
              {allCategories
                .filter((c) => c !== "All")
                .map((cat) => {
                  const active = (profileForm.favoriteCategories || []).includes(
                    cat
                  );
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`category-btn ${active ? "active" : ""}`}
                      onClick={() => toggleFavoriteCategory(cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Save Profile Preferences
          </button>
        </form>
      )}

      {activeTab === "addresses" && (
        <div className="account-two-col">
          <form className="account-panel-card" onSubmit={handleAddAddress}>
            <h2>Add New Address</h2>
            <label>
              Label (e.g., Home, Office)
              <input
                type="text"
                value={addrForm.label}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, label: e.target.value })
                }
                placeholder="Office"
              />
            </label>
            <label>
              Recipient Name
              <input
                type="text"
                required
                value={addrForm.recipient}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, recipient: e.target.value })
                }
              />
            </label>
            <label>
              Street Address *
              <input
                type="text"
                required
                value={addrForm.street}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, street: e.target.value })
                }
                placeholder="123 Main Street"
              />
            </label>
            <label>
              City & Postal Code *
              <input
                type="text"
                required
                value={addrForm.city}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, city: e.target.value })
                }
                placeholder="Lahore / New York, NY 10001"
              />
            </label>
            <button type="submit" className="btn-primary">
              Save Address
            </button>
          </form>

          <div className="addresses-list">
            {savedAddresses.map((addr) => (
              <div className="address-card" key={addr.id}>
                <div className="address-card-head">
                  <strong>{addr.label}</strong>
                  <button
                    type="button"
                    className="remove-link-btn"
                    onClick={() => deleteAddress(addr.id)}
                  >
                    Remove
                  </button>
                </div>
                <p>{addr.recipient}</p>
                <p>{addr.street}</p>
                <p>{addr.city}</p>
                <small>{addr.phone}</small>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="account-panel-card">
          <div className="section-header-row">
            <h2>Your Orders</h2>
            <Link to="/orders" className="section-link">
              Open Full Order History →
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="panel-note">
              No orders placed yet. Complete a demo checkout from your cart to
              see receipts and live tracking here.
            </p>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="custom-prod-row" key={order.orderNumber}>
                  <div className="custom-prod-info">
                    <strong>{order.orderNumber}</strong>
                    <span>
                      {order.date} • {order.paymentMethod} • $
                      {Number(order.total).toFixed(2)}
                    </span>
                  </div>
                  <Link
                    to={`/track/${order.orderNumber}`}
                    className="card-add-btn"
                  >
                    Track →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "wishlist" && (
        <div className="account-panel-card">
          <div className="section-header-row">
            <h2>Saved Favorites ({savedWishlistItems.length})</h2>
            <Link to="/wishlist" className="section-link">
              Manage Full Wishlist →
            </Link>
          </div>
          {savedWishlistItems.length === 0 ? (
            <p className="panel-note">
              No saved products yet. Click the heart icon on any item to save it.
            </p>
          ) : (
            <div className="order-history-items">
              {savedWishlistItems.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  className="order-mini-item"
                  key={item.id}
                >
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>${Number(item.price).toFixed(2)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AccountPage;
