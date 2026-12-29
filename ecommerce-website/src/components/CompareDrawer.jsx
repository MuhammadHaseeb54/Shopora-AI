import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../pages/_CartContext";
import { api } from "../services/api";
import { localCompare } from "../utils/aiEngine";

const CompareDrawer = () => {
  const { allProducts, compareIds, toggleCompare, clearCompare, addToCart } =
    useContext(CartContext);
  const [isOpen, setIsOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState(null);

  const items = useMemo(
    () =>
      compareIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter(Boolean),
    [compareIds, allProducts]
  );

  useEffect(() => {
    if (!isOpen || items.length < 2) return;
    let active = true;
    setAiInsights(localCompare(items));

    api
      .compareProducts(items.map((i) => i.id))
      .then((res) => {
        if (active && res) setAiInsights(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isOpen, items]);

  if (items.length === 0) return null;

  const allSpecKeys = Array.from(
    new Set(
      items.flatMap((item) =>
        item.specifications ? Object.keys(item.specifications) : []
      )
    )
  );

  return (
    <>
      {/* Floating Compare Bar */}
      <div className="compare-bar">
        <div className="compare-bar-items">
          <span className="compare-bar-label">
            ⚖ Compare ({items.length}/3):
          </span>
          {items.map((item) => (
            <div className="compare-chip" key={item.id}>
              <img src={item.image} alt={item.name} />
              <span>{item.name}</span>
              <button
                type="button"
                onClick={() => toggleCompare(item)}
                aria-label={`Remove ${item.name} from compare`}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="compare-bar-actions">
          <button
            type="button"
            className="compare-clear-btn"
            onClick={clearCompare}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={items.length < 2}
            onClick={() => setIsOpen(true)}
          >
            {items.length < 2 ? "Pick 1 more" : "Compare Now →"}
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      {isOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close comparison"
            >
              ×
            </button>

            <h2>Side-by-Side Product Comparison</h2>
            <p className="compare-subtitle">
              Comparing {items.length} selected products across price, rating,
              features, and specifications.
            </p>

            {aiInsights && (
              <div className="compare-ai-banner">
                <span className="ai-generated-badge">
                  ✦ AI Catalog Comparison
                </span>
                <p>{aiInsights.summary}</p>
              </div>
            )}

            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    {items.map((item) => (
                      <th key={item.id}>
                        <div className="compare-col-head">
                          <img src={item.image} alt={item.name} />
                          <Link
                            to={`/product/${item.id}`}
                            onClick={() => setIsOpen(false)}
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            className="card-add-btn"
                            disabled={!item.inStock}
                            onClick={() => addToCart(item, 1)}
                          >
                            + Add to Cart
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="compare-row-label">Price</td>
                    {items.map((item) => {
                      const isBestPrice = aiInsights?.bestValueId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={`compare-price-cell ${
                            isBestPrice ? "compare-win-cell" : ""
                          }`}
                        >
                          ${Number(item.price).toFixed(2)}
                          {isBestPrice && (
                            <span className="compare-win-tag">Best Value</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="compare-row-label">Category</td>
                    {items.map((item) => (
                      <td key={item.id}>{item.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="compare-row-label">Rating</td>
                    {items.map((item) => {
                      const isTopRated = aiInsights?.topRatedId === item.id;
                      return (
                        <td
                          key={item.id}
                          className={isTopRated ? "compare-win-cell" : ""}
                        >
                          ★ {Number(item.rating).toFixed(1)} ({item.reviews || 0})
                          {isTopRated && (
                            <span className="compare-win-tag">Top Rated</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="compare-row-label">Availability</td>
                    {items.map((item) => (
                      <td key={item.id}>
                        <span
                          className={item.inStock ? "in-stock" : "out-stock"}
                        >
                          {item.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="compare-row-label">Key Features</td>
                    {items.map((item) => (
                      <td key={item.id}>
                        {(item.features || []).join(" • ") || "—"}
                      </td>
                    ))}
                  </tr>
                  {allSpecKeys.map((specKey) => (
                    <tr key={specKey}>
                      <td className="compare-row-label">{specKey}</td>
                      {items.map((item) => (
                        <td key={item.id}>
                          {item.specifications?.[specKey] || "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CompareDrawer;
