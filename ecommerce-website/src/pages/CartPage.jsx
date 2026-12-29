import React, { useContext } from "react";
import Cart from "../components/Cart";
import { CartContext } from "./_CartContext";

const CartPage = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    addOrder,
    showToast,
  } = useContext(CartContext);

  return (
    <div className="cart-page">
      <Cart
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onClearCart={clearCart}
        onAddOrder={addOrder}
        showToast={showToast}
      />
    </div>
  );
};

export default CartPage;
