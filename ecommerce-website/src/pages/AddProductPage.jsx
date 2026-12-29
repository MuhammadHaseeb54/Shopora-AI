import React, { useState, useContext, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CartContext } from "./_CartContext";
import { api } from "../services/api";
import { localGenerateDescription } from "../utils/aiEngine";

const SAMPLE_IMAGES = [
  {
    label: "Tech Gadget",
    url: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop",
  },
  {
    label: "Sneakers",
    url: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=400&h=400&fit=crop",
  },
  {
    label: "Home Decor",
    url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
  },
  {
    label: "Backpack",
    url: "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=400&h=400&fit=crop",
  },
];

const AddProductPage = () => {
  const {
    allProducts,
    allCategories,
    orders,
    analyticsMap,
    addProduct,
    editProduct,
    deleteCustomProduct,
    showToast,
  } = useContext(CartContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | form | manage
  const [editingId, setEditingId] = useState(null);
  const [inventorySearch, setInventorySearch] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [customCategory, setCustomCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stockCount, setStockCount] = useState("25");
  const [rating, setRating] = useState("4.8");
  const [image, setImage] = useState(SAMPLE_IMAGES[0].url);
  const [description, setDescription] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [specsText, setSpecsText] = useState(
    "Warranty: 1 Year\nMaterial: Premium Grade"
  );
  const [inStock, setInStock] = useState(true);

  // Dashboard metrics
  const totalRevenue = useMemo(
    () => orders.reduce((s, o) => s + Number(o.total || 0), 0),
    [orders]
  );
  const lowStockProducts = useMemo(
    () => allProducts.filter((p) => !p.inStock || (p.stockCount ?? 25) <= 5),
    [allProducts]
  );

  // Simulated + live session analytics rows (clearly labelled)
  const analyticsRows = useMemo(() => {
    return allProducts.slice(0, 8).map((p) => {
      const live = analyticsMap[p.id] || { views: 0, clicks: 0, cartAdds: 0 };
      const simBaseViews = 120 + ((p.id * 37) % 340);
      const simBaseClicks = Math.round(simBaseViews * 0.34);
      const simBaseCart = Math.round(simBaseClicks * 0.22);
      return {
        product: p,
        views: simBaseViews + live.views,
        clicks: simBaseClicks + live.clicks,
        cartAdds: simBaseCart + live.cartAdds,
        liveViews: live.views,
        liveCartAdds: live.cartAdds,
      };
    });
  }, [allProducts, analyticsMap]);

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 30);
    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [allProducts, inventorySearch]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setBrand("");
    setCategory("Electronics");
    setCustomCategory("");
    setPrice("");
    setStockCount("25");
    setRating("4.8");
    setImage(SAMPLE_IMAGES[0].url);
    setDescription("");
    setFeaturesText("");
    setSpecsText("Warranty: 1 Year\nMaterial: Premium Grade");
    setInStock(true);
  };

  const startEditing = (prod) => {
    setEditingId(prod.id);
    setName(prod.name);
    setBrand(prod.brand || "");
    if (allCategories.includes(prod.category)) {
      setCategory(prod.category);
      setCustomCategory("");
    } else {
      setCategory("__custom__");
      setCustomCategory(prod.category);
    }
    setPrice(String(prod.price));
    setStockCount(String(prod.stockCount ?? (prod.inStock ? 25 : 0)));
    setRating(String(prod.rating || 4.8));
    setImage(prod.image || SAMPLE_IMAGES[0].url);
    setDescription(prod.description || "");
    setFeaturesText((prod.features || []).join(", "));
    setSpecsText(
      Object.entries(prod.specifications || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    );
    setInStock(Boolean(prod.inStock));
    setActiveTab("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
        showToast("Product image uploaded for preview!", "success");
      }
    };
    reader.readAsDataURL(file);
  };

  const parseSpecs = () => {
    const specifications = {};
    specsText.split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k && v) specifications[k] = v;
      }
    });
    return specifications;
  };

  const handleGenerateDescription = async () => {
    if (!name.trim()) {
      showToast("Enter a product name first to generate a description.", "error");
      return;
    }
    setIsGenerating(true);
    const features = featuresText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const specifications = parseSpecs();
    const finalCat =
      category === "__custom__" ? customCategory.trim() || "General" : category;

    try {
      const res = await api.generateDescription({
        name: name.trim(),
        category: finalCat,
        brand: brand.trim() || undefined,
        features,
        specifications,
      });
      setDescription(res.description);
      showToast(`AI description drafted (${res.source}) — edit as needed!`, "success");
    } catch {
      const drafted = localGenerateDescription({
        name: name.trim(),
        category: finalCat,
        brand: brand.trim(),
        features,
        specifications,
      });
      setDescription(drafted);
      showToast("AI description drafted locally — feel free to edit!", "info");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    const finalCategory =
      category === "__custom__"
        ? customCategory.trim() || "General"
        : category;

    const features = featuresText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      brand: brand.trim() || undefined,
      category: finalCategory,
      price: parseFloat(price),
      stockCount: Math.max(0, parseInt(stockCount, 10) || 0),
      rating: parseFloat(rating) || 4.8,
      image: image.trim() || SAMPLE_IMAGES[0].url,
      description:
        description.trim() || "Newly added product available now in Shopora AI.",
      features: features.length ? features : ["New Arrival", "Verified Quality"],
      specifications: parseSpecs(),
      inStock: inStock && (parseInt(stockCount, 10) || 0) > 0,
    };

    if (editingId) {
      editProduct(editingId, payload);
      resetForm();
      setActiveTab("manage");
      return;
    }

    const created = addProduct(payload);
    resetForm();
    navigate(`/product/${created.id}`);
  };

  return (
    <div className="home-page">
      <div className="page-header-bar">
        <div>
          <span className="demo-account-pill">
            ✦ Seller Studio • Live Catalog & SQLite Sync
          </span>
          <h1 className="page-heading">Seller Dashboard</h1>
          <p className="page-subheading">
            Check store stats, update product prices or stock, and add new
            products easily.
          </p>
        </div>
        <div className="landing-nav-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              resetForm();
              setActiveTab("form");
            }}
          >
            ＋ Add New Product
          </button>
          <Link to="/store" className="nav-icon-btn">
            ← Storefront
          </Link>
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="studio-tabs">
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          📊 Dashboard & Analytics
        </button>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "form" ? "active" : ""}`}
          onClick={() => setActiveTab("form")}
        >
          {editingId ? `✏️ Editing Product #${editingId}` : "＋ Add Product"}
        </button>
        <button
          type="button"
          className={`studio-tab-btn ${activeTab === "manage" ? "active" : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          📦 Manage Inventory ({allProducts.length})
        </button>
      </div>

      {/* TAB 1: DASHBOARD & ANALYTICS */}
      {activeTab === "dashboard" && (
        <div className="studio-dashboard">
          <div className="seller-kpi-grid">
            <div className="kpi-card tone-purple">
              <span>Total Products</span>
              <strong>{allProducts.length}</strong>
              <small>Across {allCategories.length - 1} categories</small>
            </div>
            <div className="kpi-card tone-cyan">
              <span>Total Orders</span>
              <strong>{orders.length}</strong>
              <small>Recorded from demo checkouts</small>
            </div>
            <div className="kpi-card tone-pink">
              <span>Session Revenue</span>
              <strong>${totalRevenue.toFixed(2)}</strong>
              <small>Demo session sales</small>
            </div>
            <div className="kpi-card tone-orange">
              <span>Low / Out of Stock</span>
              <strong>{lowStockProducts.length}</strong>
              <small>Items with ≤ 5 units</small>
            </div>
          </div>

          {/* Colorful Demo Sales Chart + Recent Orders Grid */}
          <div className="seller-charts-row">
            <div className="account-panel-card">
              <div className="section-header-row">
                <div>
                  <h2>Weekly Sales Performance</h2>
                  <span>Category distribution & simulated 7-day trend</span>
                </div>
                <span className="demo-badge-inline">Demo Analytics</span>
              </div>

              <div className="sales-bar-chart" aria-label="Simulated weekly sales chart">
                {[
                  { day: "Mon", val: 48, color: "#7557E8", amt: "$1,420" },
                  { day: "Tue", val: 64, color: "#5486E8", amt: "$1,910" },
                  { day: "Wed", val: 58, color: "#24B8CF", amt: "$1,740" },
                  { day: "Thu", val: 82, color: "#FF719A", amt: "$2,480" },
                  { day: "Fri", val: 94, color: "#7557E8", amt: "$2,890" },
                  { day: "Sat", val: 76, color: "#FFB65C", amt: "$2,290" },
                  {
                    day: "Today",
                    val: Math.min(100, Math.max(35, 35 + Math.round(totalRevenue / 25))),
                    color: "#24B8CF",
                    amt: totalRevenue > 0 ? `$${totalRevenue.toFixed(0)} live` : "$1,050",
                  },
                ].map((bar) => (
                  <div className="chart-col" key={bar.day}>
                    <span className="chart-val">{bar.amt}</span>
                    <div className="chart-track">
                      <div
                        className="chart-bar"
                        style={{
                          height: `${bar.val}%`,
                          background: bar.color,
                        }}
                      />
                    </div>
                    <span className="chart-day">{bar.day}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="account-panel-card">
              <div className="section-header-row">
                <h2>Recent Orders</h2>
                <Link to="/orders" className="section-link">
                  View all →
                </Link>
              </div>

              {orders.length === 0 ? (
                <p className="panel-note">
                  No demo orders placed yet. Complete a checkout in the Cart to
                  see live order entries here.
                </p>
              ) : (
                <div className="custom-products-list">
                  {orders.slice(0, 5).map((o) => (
                    <div className="custom-prod-row" key={o.orderNumber}>
                      <div className="custom-prod-info">
                        <Link to={`/track/${o.orderNumber}`}>
                          {o.orderNumber} — {o.customerName}
                        </Link>
                        <span>
                          ${Number(o.total).toFixed(2)} • {o.paymentMethod}
                        </span>
                      </div>
                      <Link
                        to={`/track/${o.orderNumber}`}
                        className="sample-img-chip"
                      >
                        Track
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="account-panel-card">
            <div className="section-header-row">
              <div>
                <h2>Product Engagement Analytics</h2>
                <span>
                  Clearly labelled: combines simulated baseline store traffic
                  with your real live session views & cart additions.
                </span>
              </div>
              <span className="demo-badge-inline">Simulated Baseline + Live</span>
            </div>

            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Views (Sim + Live)</th>
                    <th>Clicks (Sim)</th>
                    <th>Add-to-Cart</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsRows.map((row) => (
                    <tr key={row.product.id}>
                      <td>
                        <Link
                          to={`/product/${row.product.id}`}
                          className="table-prod-link"
                        >
                          {row.product.name}
                        </Link>
                      </td>
                      <td>{row.product.category}</td>
                      <td>${Number(row.product.price).toFixed(2)}</td>
                      <td>
                        {row.views}{" "}
                        {row.liveViews > 0 && (
                          <small className="in-stock">(+{row.liveViews} live)</small>
                        )}
                      </td>
                      <td>{row.clicks}</td>
                      <td>
                        {row.cartAdds}{" "}
                        {row.liveCartAdds > 0 && (
                          <small className="in-stock">
                            (+{row.liveCartAdds} live)
                          </small>
                        )}
                      </td>
                      <td>
                        <span
                          className={
                            row.product.inStock ? "in-stock" : "out-stock"
                          }
                        >
                          {row.product.stockCount ?? 24} units
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADD / EDIT PRODUCT FORM */}
      {activeTab === "form" && (
        <div className="add-product-layout">
          <form className="add-product-form" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <label>
                Product Name *
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Wireless Noise-Canceling Earbuds"
                />
              </label>

              <label>
                Brand
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g., AeroPulse, Shopora AI"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                Price (USD) *
                <input
                  type="number"
                  step="0.01"
                  min="0.99"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="79.99"
                />
              </label>

              <label>
                Inventory Stock Count
                <input
                  type="number"
                  min="0"
                  value={stockCount}
                  onChange={(e) => setStockCount(e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {allCategories
                    .filter((c) => c !== "All")
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  <option value="__custom__">+ New Custom Category</option>
                </select>
              </label>

              <label>
                Initial Rating (1–5)
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </label>
            </div>

            {category === "__custom__" && (
              <label>
                Custom Category Name *
                <input
                  type="text"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g., Gaming, Smart Home, Pet Care"
                />
              </label>
            )}

            <div className="form-row-2">
              <label>
                Product Image URL
                <input
                  type="url"
                  value={image.startsWith("data:") ? "" : image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
              </label>

              <label>
                Or Upload Local Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="file-upload-input"
                />
              </label>
            </div>

            <div className="sample-images-row">
              <span>Quick sample photos:</span>
              {SAMPLE_IMAGES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className="sample-img-chip"
                  onClick={() => setImage(sample.url)}
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <label>
              Key Features (comma-separated)
              <input
                type="text"
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Fast Charging, Waterproof IPX7, 2-Year Warranty"
              />
            </label>

            <label>
              Specifications (one per line as Key: Value)
              <textarea
                rows="3"
                value={specsText}
                onChange={(e) => setSpecsText(e.target.value)}
              />
            </label>

            <div className="ai-desc-field">
              <div className="ai-desc-head">
                <span>Product Description *</span>
                <button
                  type="button"
                  className="ai-gen-btn"
                  disabled={isGenerating}
                  onClick={handleGenerateDescription}
                >
                  {isGenerating
                    ? "Drafting..."
                    : "✦ Generate AI Description"}
                </button>
              </div>
              <textarea
                rows="3"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter specs & features above, then click Generate AI Description — or write your own..."
              />
            </div>

            <label className="stock-toggle">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
              />
              <span>Available In Stock</span>
            </label>

            <div className="form-row-2">
              <button type="submit" className="btn-primary full-width">
                {editingId ? "✓ Save Product Changes" : "✦ Publish Product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="nav-icon-btn"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* Live Card Preview */}
          <aside className="add-product-preview">
            <h3>Live Storefront Preview</h3>
            <div className="product-card">
              <div className="image-wrapper">
                <img
                  src={image || SAMPLE_IMAGES[0].url}
                  alt={name || "Preview"}
                  className="product-image"
                />
                <div className="card-top-left-badges">
                  <span className="card-category-tag">
                    ✦{" "}
                    {category === "__custom__"
                      ? customCategory || "Category"
                      : category}
                  </span>
                </div>
              </div>
              <div className="product-content">
                <div className="card-meta-row">
                  <div className="rating-badge">★ {rating || "4.8"}</div>
                  <span className={inStock ? "in-stock" : "out-stock"}>
                    {inStock ? `${stockCount} in stock` : "Out of Stock"}
                  </span>
                </div>
                <h3>{name || "Your New Product Title"}</h3>
                <p className="product-description">
                  {description || "Your product description will appear here."}
                </p>
                <div className="product-footer">
                  <span className="price">
                    ${price ? Number(price).toFixed(2) : "0.00"}
                  </span>
                  <span className="card-add-btn">+ Add</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 3: INVENTORY MANAGER */}
      {activeTab === "manage" && (
        <div className="account-panel-card">
          <div className="section-header-row">
            <h2>Catalog Inventory ({allProducts.length} items)</h2>
            <input
              type="text"
              className="inventory-search-input"
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              placeholder="Filter products by name, brand, or category..."
            />
          </div>

          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-prod-cell">
                        <img src={item.image} alt={item.name} />
                        <Link
                          to={`/product/${item.id}`}
                          className="table-prod-link"
                        >
                          {item.name}
                        </Link>
                      </div>
                    </td>
                    <td>{item.brand}</td>
                    <td>{item.category}</td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>
                      <span className={item.inStock ? "in-stock" : "out-stock"}>
                        {item.inStock
                          ? `${item.stockCount ?? 24} units`
                          : "Out of stock"}
                      </span>
                    </td>
                    <td>
                      <div className="table-action-btns">
                        <button
                          type="button"
                          className="sample-img-chip"
                          onClick={() => startEditing(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="remove-link-btn"
                          onClick={() => deleteCustomProduct(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProductPage;
