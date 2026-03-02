import type { Product } from "../../services/productService";
import { formatCOP } from "../../services/productService";
import { categoryLabels } from "../../utils/constants";
import { CheckCircle2 } from "lucide-react";
import "./ProductCard.css";

interface ProductCardProps {
  product: Product;
  onBuy: (product: Product) => void;
  index?: number;
}

export const ProductCard = ({
  product,
  onBuy,
  index = 0,
}: ProductCardProps) => {
  return (
    <div
      className="pc-wrapper animate-on-load slide-up"
      style={{ animationDelay: `${500 + index * 100}ms` }}
    >
      <div className="pc-image-container">
        <img
          src={
            product.imageUrl || "https://placehold.co/400x300?text=Sin+imagen"
          }
          alt={product.name}
          className="pc-image"
          loading="lazy"
        />
        {product.stock === 0 ? (
          <div className="pc-badge warning">Agotado</div>
        ) : (
          <div className="pc-badge">Stock: {product.stock}</div>
        )}
      </div>

      <div className="pc-header">
        <h3 className="pc-title">{product.name}</h3>
        <span className="pc-price">{formatCOP(product.price)}</span>
      </div>

      <div className="pc-footer border-t">
        <div className="pc-author">
          <img
            src={"https://i.pravatar.cc/150?u=" + product.id}
            alt="Seller"
            className="pc-avatar"
          />
          <div className="pc-author-info">
            <span className="pc-author-name">Wompi Store</span>
            <span className="pc-category">
              {categoryLabels[product.category || ""] ||
                product.category ||
                "General"}
            </span>
          </div>
        </div>
        <CheckCircle2 className="pc-verified-icon" size={18} />
      </div>

      <div className="pc-actions">
        <button
          className="pc-buy-button"
          onClick={() => onBuy(product)}
          disabled={product.stock === 0}
        >
          {product.stock > 0 ? "Comprar ahora" : "Agotado"}
        </button>
      </div>
    </div>
  );
};
