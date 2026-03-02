import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home/Home";
import { ProductDetail } from "./pages/ProductDetail/ProductDetail";
import { Checkout } from "./pages/Checkout/Checkout";
import { PurchaseStatus } from "./pages/PurchaseStatus/PurchaseStatus";
import { OrderTracker } from "./pages/OrderTracker/OrderTracker";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/purchase-status" element={<PurchaseStatus />} />
          <Route path="/rastreo" element={<OrderTracker />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
