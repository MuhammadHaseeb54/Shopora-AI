import React from "react";

const BrandLogo = ({ size = "md", showTagline = false }) => {
  const iconSize = size === "sm" ? 30 : size === "lg" ? 42 : 36;

  return (
    <span className={`brand-logo-wrap size-${size}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="brand-logo-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="shoporaLogoGrad"
            x1="0"
            y1="0"
            x2="64"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#7557E8" />
            <stop offset="55%" stopColor="#5486E8" />
            <stop offset="100%" stopColor="#24B8CF" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#shoporaLogoGrad)" />
        <path
          d="M22 24V20C22 14.477 26.477 10 32 10C37.523 10 42 14.477 42 20V24"
          stroke="#FFFFFF"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <rect
          x="15"
          y="23"
          width="34"
          height="29"
          rx="8"
          fill="rgba(255,255,255,0.16)"
          stroke="#FFFFFF"
          strokeWidth="3"
        />
        <path
          d="M32 28.5L34.3 34.7L40.5 37L34.3 39.3L32 45.5L29.7 39.3L23.5 37L29.7 34.7L32 28.5Z"
          fill="#FFFFFF"
        />
      </svg>

      <span className="brand-logo-words">
        <span className="logo-text">
          Shopora<span className="logo-accent"> AI</span>
        </span>
        {showTagline && (
          <small className="brand-logo-tagline">
            Intelligent Shopping. Beautifully Simple.
          </small>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
