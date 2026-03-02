import { Minus, Plus } from "lucide-react";
import type { Product } from "../../services/productService";
import { formatCOP } from "../../services/productService";
import "./OrderSummary.css";

interface OrderSummaryProps {
  product: Product;
  quantity: number;
  selectedVariants: Record<string, string>;
  onQuantityChange: (delta: number) => void;
  onBuyNow: () => void;
}

export const OrderSummary = ({
  product,
  quantity,
  selectedVariants,
  onQuantityChange,
  onBuyNow,
}: OrderSummaryProps) => {
  const totalPrice = product.price * quantity;

  return (
    <section className="order-summary-section">
      <div className="order-card">
        <h3 className="order-card-title">Resumen del Pedido</h3>

        <div className="order-quantity-row">
          <span className="text-muted">Cantidad</span>
          <div className="quantity-selector">
            <button
              onClick={() => onQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              <Minus size={14} />
            </button>
            <span>{quantity}</span>
            <button
              onClick={() => onQuantityChange(1)}
              disabled={quantity >= product.stock}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        <div className="order-summary-list">
          {Object.entries(selectedVariants).map(([label, value]) => (
            <div className="summary-item" key={label}>
              <span className="text-muted">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
          <div className="summary-item">
            <span className="text-muted">Precio unitario</span>
            <span className="font-medium">{formatCOP(product.price)}</span>
          </div>
          <div className="summary-item">
            <span className="text-muted">Envío</span>
            <span className="font-medium text-success">Gratis</span>
          </div>
        </div>

        <div className="total-row">
          <span className="text-muted">Total</span>
          <span className="total-price">{formatCOP(totalPrice)}</span>
        </div>

        <div className="checkout-actions">
          <button className="btn-secondary">Añadir al carrito</button>
          <button
            className="btn-primary"
            onClick={onBuyNow}
            disabled={product.stock === 0}
          >
            Comprar Ahora
          </button>
        </div>
      </div>
    </section>
  );
};
