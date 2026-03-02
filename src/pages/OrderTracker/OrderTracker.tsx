import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  getDeliveryByTransactionId,
  type Delivery,
} from "../../services/deliveryService";
import { getBackendTransactionInfo } from "../../services/transactionService";
import { Search, Truck } from "lucide-react";
import { TrackerSteps } from "./TrackerSteps";
import { TrackerSummary } from "./TrackerSummary";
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
    navigate(`/rastreo?id=${transactionId}`, { replace: true });
    trackDelivery(transactionId);
  };

  const getStatusInfo = (status: Delivery["status"]) => {
    switch (status) {
      case "PENDING":
        return { label: "En Preparación", color: "primary" };
      case "PREPARING":
        return { label: "En Preparación", color: "primary" };
      case "IN_TRANSIT":
        return { label: "Enviado", color: "accent" };
      case "DELIVERED":
        return { label: "Entregado", color: "gray" };
      default:
        return { label: "Desconocido", color: "gray" };
    }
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
                    {new Date(delivery.updatedAt).toLocaleDateString("es-CO")}
                  </p>
                </div>
                <div className="status-current-right">
                  <p className="status-label">Fecha Estimada</p>
                  <p className="status-estimated">Por confirmar</p>
                </div>
              </div>

              <TrackerSteps delivery={delivery} />
            </div>

            <div className="tracker-results-sidebar">
              <TrackerSummary
                transaction={transaction}
                onContinueShopping={() => navigate("/")}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
