import { ShoppingBag } from "lucide-react";
import { formatCOP } from "../../services/productService";

interface Props {
  transaction: any | null;
  onContinueShopping: () => void;
}

export const TrackerSummary = ({ transaction, onContinueShopping }: Props) => {
  return (
    <div className="tracker-summary-card">
      <h3 className="summary-title">Resumen del Pedido</h3>
      {transaction?.items &&
        transaction.items.map((item: any, idx: number) => (
          <div key={idx} className="summary-product">
            <div className="summary-img">
              <img
                src={item.product?.imageUrl || "https://placehold.co/100"}
                alt={item.product?.name || "Producto"}
              />
            </div>
            <div>
              <h4 className="summary-product-name">
                {item.product?.name || "Producto"}
              </h4>
              <p className="summary-product-qty">Qty: {item.quantity}</p>
            </div>
          </div>
        ))}

      <div className="summary-totals">
        <div className="summary-row">
          <span>Subtotal</span>
          <span>
            {transaction?.amount ? formatCOP(transaction.amount) : "0"}
          </span>
        </div>
        <div className="summary-row">
          <span>Envío</span>
          <span className="text-green">Gratis</span>
        </div>
      </div>
      <div className="summary-total-final">
        <span>Total</span>
        <span className="total-price">
          {transaction?.amount ? formatCOP(transaction.amount) : "0"}
        </span>
      </div>

      <button onClick={onContinueShopping} className="buy-again-btn">
        <ShoppingBag size={20} />
        Seguir Comprando
      </button>
    </div>
  );
};
