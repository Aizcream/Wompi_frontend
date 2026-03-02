import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getDeliveryByTransactionId,
  type Delivery,
} from "../../services/deliveryService";
import { getBackendTransactionInfo } from "../../services/transactionService";
import { Check, Truck, Search, ShoppingBag } from "lucide-react";
import "./OrderTracker.css";
import wompiLogoLight from "../../assets/icons/Wompi_LogoPrincipal.svg";

export const OrderTracker = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTransactionId = searchParams.get("id") || "";

  const [transactionId, setTransactionId] = useState(initialTransactionId);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [transaction, setTransaction] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const trackDelivery = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setErrorMsg("");
    setDelivery(null);
    setTransaction(null);

    try {
      const data = await getDeliveryByTransactionId(id);
      if (data) {
        setDelivery(data);
        const txData = await getBackendTransactionInfo(id);
        if (txData) setTransaction(txData);
      } else {
        setErrorMsg("No se encontró ningún pedido con ese ID.");
      }
    } catch (error) {
      setErrorMsg("Ocurrió un error al buscar el pedido.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTransactionId) {
      trackDelivery(initialTransactionId);
    }
  }, [initialTransactionId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // update URL parameter
    navigate(`/rastreo?id=${transactionId}`, { replace: true });
    trackDelivery(transactionId);
  };

  const getStatusInfo = (status: Delivery["status"]) => {
    switch (status) {
      case "PENDING":
        return {
          label: "En Preparación",
          dateLabel: "Pago procesado",
          icon: Check,
          color: "primary",
        };
      case "SHIPPED":
        return {
          label: "Enviado",
          dateLabel: "En camino",
          icon: Truck,
          color: "accent",
        };
      case "DELIVERED":
        return {
          label: "Entregado",
          dateLabel: "Entregado el",
          icon: Check,
          color: "gray",
        };
      default:
        return {
          label: "Desconocido",
          dateLabel: "--",
          icon: Check,
          color: "gray",
        };
    }
  };

  const renderSteps = () => {
    if (!delivery) return null;

    // In a real scenario we'd track timestamps for these, mock it for now
    const statuses = ["PENDING", "SHIPPED", "DELIVERED"];
    const currentIndex = statuses.indexOf(delivery.status);

    const steps = [
      {
        statusText: "Pago Recibido",
        desc: "Tu pago ha sido procesado exitosamente.",
        dateStr: new Date(delivery.createdAt).toLocaleDateString("es-CO"),
        isCompleted: currentIndex >= 0 || delivery.status === "DELIVERED",
        isActive: false,
      },
      {
        statusText: "En Preparación",
        desc: "Tu pedido está siendo empacado con cuidado.",
        dateStr: new Date(delivery.createdAt).toLocaleDateString("es-CO"),
        isCompleted: currentIndex >= 0,
        isActive: delivery.status === "PENDING",
      },
      {
        statusText: "Enviado",
        desc: "El paquete ha salido de nuestro centro de distribución.",
        dateStr: delivery.updatedAt
          ? new Date(delivery.updatedAt).toLocaleDateString("es-CO")
          : "",
        isCompleted: currentIndex >= 1,
        isActive: delivery.status === "SHIPPED",
        company: delivery.shippingCompany,
        trackingN: delivery.trackingNumber,
      },
      {
        statusText: "Entregado",
        desc: "El paquete ha llegado a tu dirección registrada.",
        dateStr: delivery.updatedAt
          ? new Date(delivery.updatedAt).toLocaleDateString("es-CO")
          : "",
        isCompleted: currentIndex >= 2,
        isActive: delivery.status === "DELIVERED",
      },
    ];

    return (
      <div className="tracker-steps-container">
        <h3 className="tracker-steps-title">Progreso del Envío</h3>
        <div className="tracker-steps-timeline">
          <div className="tracker-steps-line"></div>
          {steps.map((s, i) => (
            <div
              key={i}
              className={`tracker-step ${s.isCompleted ? "completed" : "pending"} ${s.isActive ? "active" : ""}`}
            >
              <div className="tracker-step-icon">
                {s.isActive && !s.isCompleted ? (
                  <div className="pulse-dot"></div>
                ) : (
                  <Check size={16} />
                )}
              </div>
              <div className="tracker-step-content">
                <h4 className="step-title">{s.statusText}</h4>
                <p className="step-desc">{s.desc}</p>
                {s.isCompleted && <p className="step-date">{s.dateStr}</p>}

                {s.company && (
                  <div className="step-shipping-info">
                    <p>
                      Transportadora: <strong>{s.company}</strong>
                    </p>
                    {s.trackingN && (
                      <p>
                        Guía: <strong>{s.trackingN}</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="order-tracker-page">
      <header className="tracker-header">
        <nav className="tracker-nav">
          <div className="tracker-nav-brand" onClick={() => navigate("/")}>
            <img
              src={wompiLogoLight}
              alt="Wompi Logo"
              className="tracker-logo"
            />
          </div>
          <div className="tracker-nav-links">
            <button onClick={() => navigate("/")}>Inicio</button>
            <button>Ayuda</button>
            <button className="tracker-btn-account">Mi Cuenta</button>
          </div>
        </nav>

        <div className="tracker-hero">
          <h1 className="tracker-title">Rastrea tu pedido</h1>
          <p className="tracker-subtitle">
            Ingresa el ID de transacción para ver el estado actual de tu compra
            en tiempo real.
          </p>
        </div>

        <div className="header-bottom-curve-tracker">
          <svg
            preserveAspectRatio="none"
            viewBox="0 0 1200 120"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M1200 120L0 120 1200 0z" fill="#F3F4F6"></path>
          </svg>
        </div>
      </header>

      <main className="tracker-main">
        <div className="tracker-search-card">
          <form className="tracker-search-form" onSubmit={handleSubmit}>
            <div className="search-input-wrapper">
              <label htmlFor="tx-id">Transaction ID</label>
              <div className="input-with-icon">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  id="tx-id"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Ej: f3b123..."
                />
              </div>
            </div>
            <button type="submit" className="search-btn" disabled={loading}>
              {loading ? "Rastreando..." : "Rastrear"}
            </button>
          </form>
          {errorMsg && <p className="tracker-error">{errorMsg}</p>}
        </div>

        {delivery && (
          <div className="tracker-results-grid">
            <div className="tracker-results-main">
              <div className="tracker-current-status-card">
                <div className="status-current-left">
                  <p className="status-label">Estado Actual</p>
                  <h2 className="status-value">
                    {getStatusInfo(delivery.status).label}
                    <span
                      className={`status-badge-icon ${getStatusInfo(delivery.status).color}`}
                    >
                      <Truck size={20} />
                    </span>
                  </h2>
                  <p className="status-updated">
                    Última actualización:{" "}
                    {new Date(delivery.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="status-current-right">
                  <p className="status-label">Fecha Estimada</p>
                  <p className="status-estimated">Por confirmar</p>
                </div>
              </div>

              {renderSteps()}
            </div>

            <div className="tracker-results-sidebar">
              <div className="tracker-summary-card">
                <h3 className="summary-title">Resumen del Pedido</h3>
                {transaction?.items &&
                  transaction.items.map((item: any, idx: number) => (
                    <div key={idx} className="summary-product">
                      <div className="summary-img">
                        <img
                          src={
                            item.product?.imageUrl || "https://placehold.co/100"
                          }
                          alt="product"
                        />
                      </div>
                      <div>
                        <h4 className="summary-product-name">
                          {item.product?.name || "Producto"}
                        </h4>
                        <p className="summary-product-qty">
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}

                <div className="summary-totals">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>${transaction?.amount || 0}</span>
                  </div>
                  <div className="summary-row">
                    <span>Envío</span>
                    <span className="text-green">Gratis</span>
                  </div>
                </div>
                <div className="summary-total-final">
                  <span>Total</span>
                  <span className="total-price">
                    ${transaction?.amount || 0}
                  </span>
                </div>

                <button onClick={() => navigate("/")} className="buy-again-btn">
                  <ShoppingBag size={20} />
                  Comprar de nuevo
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
