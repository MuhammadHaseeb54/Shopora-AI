import React from "react";
import FloatingAvatar from "../components/FloatingAvatar";

const WelcomePage = ({ onEnter }) => {
  return (
    <div className="welcome-page">

      <div className="blob blob1"></div>
      <div className="blob blob2"></div>
      <div className="blob blob3"></div>

      <div className="hero-card">

        <FloatingAvatar />

        <h1>
          Welcome to <span>E-Commerce Store</span>
        </h1>

        <h2>Discover Premium Products</h2>

        <p>
          Shop Smarter. Shop Better.
        </p>

        <button className="enter-btn" onClick={onEnter}>
          Enter Store →
        </button>

      </div>
    </div>
  );
};

export default WelcomePage;