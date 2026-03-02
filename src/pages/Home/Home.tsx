import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchProducts } from "../../store/productSlice";
import { Navbar } from "../../components/Navbar/Navbar";
import { Hero } from "../../components/Hero/Hero";
import { Footer } from "../../components/Footer/Footer";
import { ProductCard } from "../../components/ProductCard/ProductCard";
import type { Product } from "../../services/productService";
import "./Home.css";

export const Home = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { products, status } = useAppSelector((state) => state.products);
  const [activeTab, setActiveTab] = useState("Todos");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  const handleBuy = (product: Product) => {
    navigate(`/product/${product.id}`);
  };

  const tabs = ["Todos", "Relojes", "Perfumes", "Zapatos"];

  const filteredProducts = products.filter((p) => {
    if (activeTab === "Todos") return true;
    return p.category?.toLowerCase() === activeTab.toLowerCase();
  });

  return (
    <div className="home-container">
      <Navbar />

      <Hero />

      <main className="main-content">
        <div className="filter-tabs animate-on-load slide-up delay-300">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              className={`filter-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
              style={{ animationDelay: `${400 + index * 50}ms` }}
            >
              {tab}
            </button>
          ))}
        </div>

        {status === "loading" && products.length === 0 ? (
          <div className="loader-container">
            <div className="loader"></div>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                onBuy={handleBuy}
                index={index}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
