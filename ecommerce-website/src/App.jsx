import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import WishlistPage from "./pages/WishlistPage";
import AddProductPage from "./pages/AddProductPage";
import OrdersPage from "./pages/OrdersPage";
import WelcomePage from "./pages/WelcomePage";
import SearchPage from "./pages/SearchPage";
import CategoryPage from "./pages/CategoryPage";
import DealsPage from "./pages/DealsPage";
import AccountPage from "./pages/AccountPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import VisualSearchPage from "./pages/VisualSearchPage";
import ChatWindow from "./components/ChatWindow";
import MiniCartDrawer from "./components/MiniCartDrawer";
import CompareDrawer from "./components/CompareDrawer";
import ToastContainer from "./components/ToastContainer";
import { CartProvider } from "./pages/_CartContext";

function PageTransition({ children }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </Motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  return (
    <div className="app-shell">
      {!isLanding && <Navbar />}

      <main className="app-main">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <WelcomePage />
                </PageTransition>
              }
            />
            <Route
              path="/store"
              element={
                <PageTransition>
                  <HomePage />
                </PageTransition>
              }
            />
            <Route
              path="/search"
              element={
                <PageTransition>
                  <SearchPage />
                </PageTransition>
              }
            />
            <Route
              path="/category/:categoryName"
              element={
                <PageTransition>
                  <CategoryPage />
                </PageTransition>
              }
            />
            <Route
              path="/deals"
              element={
                <PageTransition>
                  <DealsPage />
                </PageTransition>
              }
            />
            <Route
              path="/account"
              element={
                <PageTransition>
                  <AccountPage />
                </PageTransition>
              }
            />
            <Route
              path="/track"
              element={
                <PageTransition>
                  <OrderTrackingPage />
                </PageTransition>
              }
            />
            <Route
              path="/track/:orderNumber"
              element={
                <PageTransition>
                  <OrderTrackingPage />
                </PageTransition>
              }
            />
            <Route
              path="/visual-search"
              element={
                <PageTransition>
                  <VisualSearchPage />
                </PageTransition>
              }
            />
            <Route
              path="/product/:id"
              element={
                <PageTransition>
                  <ProductPage />
                </PageTransition>
              }
            />
            <Route
              path="/cart"
              element={
                <PageTransition>
                  <CartPage />
                </PageTransition>
              }
            />
            <Route
              path="/wishlist"
              element={
                <PageTransition>
                  <WishlistPage />
                </PageTransition>
              }
            />
            <Route
              path="/add-product"
              element={
                <PageTransition>
                  <AddProductPage />
                </PageTransition>
              }
            />
            <Route
              path="/orders"
              element={
                <PageTransition>
                  <OrdersPage />
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      {!isLanding && <Footer />}
      <MiniCartDrawer />
      {!isLanding && <CompareDrawer />}
      <ChatWindow />
      <ToastContainer />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <Router>
        <AppContent />
      </Router>
    </CartProvider>
  );
}

export default App;
