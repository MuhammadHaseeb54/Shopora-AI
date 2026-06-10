// // import React, { useState } from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Navbar from "./components/Navbar";
// import HomePage from "./pages/HomePage";
// import ProductPage from "./pages/ProductPage";
// import CartPage from "./pages/CartPage";
// import ChatWindow from "./components/ChatWindow";
// import WelcomePage from "./pages/WelcomePage";
// import { CartProvider } from "./pages/_CartContext";

// function App() {
//   const [enteredStore, setEnteredStore] = useState(false);

//   return (
//     <CartProvider>
//       <Router>
//         {!enteredStore ? (
//           <WelcomePage onEnter={() => setEnteredStore(true)} />
//         ) : (
//           <>
//             <Navbar />

//             <Routes>
//               <Route path="/" element={<HomePage />} />
//               <Route path="/product/:id" element={<ProductPage />} />
//               <Route path="/cart" element={<CartPage />} />
//             </Routes>

//             <ChatWindow />
//           </>
//         )}
//       </Router>
//     </CartProvider>
//   );
// }
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import ChatWindow from "./components/ChatWindow";
import WelcomePage from "./pages/WelcomePage";
import { CartProvider } from "./pages/_CartContext";

function App() {
  const [enteredStore, setEnteredStore] = useState(false);

  return (
    <CartProvider>
      <Router>
        {!enteredStore ? (
          <WelcomePage onEnter={() => setEnteredStore(true)} />
        ) : (
          <>
            <Navbar />

            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/cart" element={<CartPage />} />
            </Routes>

            <ChatWindow />
          </>
        )}
      </Router>
    </CartProvider>
  );
}

export default App;
// export default App;