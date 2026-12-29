import React from "react";
import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <BrandLogo size="md" showTagline />
          <p>
            Simple, fast, and smart online shopping for electronics, clothes,
            home goods, and everyday needs—powered by Shopora AI.
          </p>
        </div>

        <div className="footer-links-group">
          <h4>Explore Shopora AI</h4>
          <Link to="/">Front Page</Link>
          <Link to="/store">All Collections</Link>
          <Link to="/deals">Deals & Offers</Link>
          <Link to="/search">Advanced Search</Link>
          <Link to="/visual-search">Visual Search</Link>
        </div>

        <div className="footer-links-group">
          <h4>Account & Seller Tools</h4>
          <Link to="/account">Account Dashboard (Demo)</Link>
          <Link to="/track">Order Tracking</Link>
          <Link to="/orders">Order Receipts</Link>
          <Link to="/wishlist">Saved Favorites</Link>
          <Link to="/add-product">Seller Studio</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Shopora AI — Intelligent Shopping.
          Beautifully Simple.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
