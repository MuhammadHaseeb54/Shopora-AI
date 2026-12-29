import React from "react";

const LoadingSkeleton = ({ count = 4 }) => {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="skeleton-card" key={idx}>
          <div className="skeleton-img shimmer" />
          <div className="skeleton-body">
            <div className="skeleton-line sm shimmer" />
            <div className="skeleton-line lg shimmer" />
            <div className="skeleton-line md shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
