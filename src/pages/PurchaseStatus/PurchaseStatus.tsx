import { useLocation, useNavigate } from "react-router-dom";
import { formatCOP, type Product } from "../../services/productService";
import { useEffect } from "react";
import { Check, X, CreditCard, Store } from "lucide-react";
import {
  HeaderShape1,
  HeaderShape2,
  HeaderCurve,
  FooterCurve,
  FooterPattern,
} from "../../assets/PurchaseSVGs";
import "./PurchaseStatus.css";

interface PurchaseStatusState {
  transaction: any;
  product: Product;
  quantity: number;
  trackingId?: string;
}

export const PurchaseStatus = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PurchaseStatusState;

  useEffect(() => {
    if (!state?.transaction) {
      navigate("/");
    }
  }, [state, navigate]);

  if (!state?.transaction) return null;

  const { transaction, product, quantity, trackingId } = state;
  const isApproved = transaction.status === "APPROVED";
  const totalPagado = transaction.amount_in_cents / 100;

  // Format dates nicely
  const dateObj = new Date(transaction.created_at);
  const formattedDate = new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(dateObj);

  return (
    <div className="status-container">
      <header className="status-header">
        <nav className="status-nav">
          <div className="nav-container">
            <div className="nav-logo" onClick={() => navigate("/")}>
              <div className="logo-circle">W</div>
            </div>
            <div className="nav-links">
              <button className="help-btn">Ayuda</button>
            </div>
          </div>
        </nav>
        <div className="header-bg-shape-1">
          <HeaderShape1 />
        </div>
        <div className="header-bg-shape-2">
          <HeaderShape2 />
        </div>
        <div className="header-bottom-curve">
          <HeaderCurve />
        </div>
      </header>

      <main className="status-main">
        <div className="status-intro">
          <div className="status-icon-wrapper">
            <div
              className={`status-ping ${isApproved ? "approved" : "failed"}`}
            ></div>
            <div
              className={`status-icon ${isApproved ? "approved" : "failed"}`}
            >
              {isApproved ? (
                <Check size={56} strokeWidth={3} />
              ) : (
                <X size={56} strokeWidth={3} />
              )}
            </div>
          </div>
          <h1 className="status-title">
            {isApproved ? "¡Pago Exitoso!" : "¡Pago Pendiente o Fallido!"}
          </h1>
          <p className="status-msg">
            {isApproved
              ? "Tu transacción ha sido procesada correctamente."
              : `El estado de tu transacción es: ${transaction.status}. Podría haber sido rechazada.`}
          </p>
        </div>

        <div className="status-card">
          <div
            className={`card-top-bar ${isApproved ? "approved" : "failed"}`}
          ></div>
          <div className="card-content">
            <div className="card-summary">
              <div>
                <p className="summary-label">Monto de la Transacción</p>
                <p className="summary-amount">{formatCOP(totalPagado)}</p>
              </div>
              <div>
                <span
                  className={`status-badge ${isApproved ? "approved" : "failed"}`}
                >
                  <span
                    className={`badge-dot ${isApproved ? "approved" : "failed"}`}
                  ></span>
                  {transaction.status}
                </span>
              </div>
            </div>

            <div className="details-grid">
              <div>
                <p className="detail-label">Referencia</p>
                <p className="detail-value">{transaction.reference}</p>
              </div>
              <div>
                <p className="detail-label">Fecha</p>
                <p className="detail-value">{formattedDate}</p>
              </div>
              <div>
                <p className="detail-label">Método de pago</p>
                <div className="detail-value-flex">
                  <CreditCard size={20} color="#4b5563" />
                  <p>
                    {transaction.payment_method?.type || "Tarjeta"}{" "}
                    {transaction.payment_method?.extra?.brand
                      ? `• ${transaction.payment_method.extra.brand}`
                      : ""}{" "}
                    {transaction.payment_method?.extra?.last_four
                      ? `•••• ${transaction.payment_method.extra.last_four}`
                      : ""}
                  </p>
                </div>
              </div>
              <div>
                <p className="detail-label">Comercio</p>
                <p className="detail-value">Wompi Shop</p>
              </div>
              {isApproved && trackingId && (
                <div
                  style={{
                    gridColumn: "1 / -1",
                    backgroundColor: "#f3f4f6",
                    padding: "16px",
                    borderRadius: "8px",
                    marginTop: "1rem",
                  }}
                >
                  <p
                    className="detail-label"
                    style={{
                      fontSize: "14px",
                      fontWeight: "bold",
                      color: "#374151",
                    }}
                  >
                    Tu Código de Rastreo
                  </p>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <p
                      className="detail-value"
                      style={{ fontFamily: "monospace", fontSize: "18px" }}
                    >
                      {trackingId}
                    </p>
                    <button
                      onClick={() => navigate(`/rastreo?id=${trackingId}`)}
                      style={{
                        backgroundColor: "#00825A",
                        cursor: "pointer",
                        color: "white",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontWeight: "600",
                        border: "none",
                        fontSize: "14px",
                      }}
                    >
                      Rastrear Pedido
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="product-info-box">
              <div className="product-img-box">
                <img
                  alt={product.name}
                  src={product.imageUrl || "https://placehold.co/100x100"}
                />
              </div>
              <div className="product-details">
                <h4>{product.name}</h4>
                <p>{product.category}</p>
              </div>
              <div className="product-price">
                <p>Cant: {quantity}</p>
                <p>{formatCOP(product.price)}</p>
              </div>
            </div>
          </div>

          <div className="card-actions">
            <button onClick={() => navigate("/")} className="action-btn">
              <Store size={20} />
              Volver a la tienda
            </button>
          </div>
        </div>

        <div className="status-footer-link">
          <a href="#">¿Tienes algún problema con tu pedido? Contáctanos</a>
        </div>
      </main>

      <footer className="status-footer">
        <div className="footer-top-curve">
          <FooterCurve />
        </div>
        <div className="footer-pattern">
          <FooterPattern />
        </div>
        <div className="footer-content">
          <div className="footer-info">
            <div className="footer-logo">W</div>
            <p className="footer-desc">
              Ofrecemos soluciones de pago innovadoras para hacer crecer tu
              negocio.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
