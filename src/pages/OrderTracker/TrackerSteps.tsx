import { Check } from "lucide-react";
import type { Delivery } from "../../services/deliveryService";

interface Props {
  delivery: Delivery;
}

export const TrackerSteps = ({ delivery }: Props) => {
  const statuses = ["PENDING", "PREPARING", "IN_TRANSIT", "DELIVERED"];
  let currentIndex = statuses.indexOf(delivery.status);
  // treat RETURNS or LOST differently but for tracking let's cap at delivered or pending if unknown.
  if (currentIndex === -1) currentIndex = 0;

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
      isCompleted: currentIndex >= 1,
      isActive:
        delivery.status === "PENDING" || delivery.status === "PREPARING",
    },
    {
      statusText: "Enviado",
      desc: "El paquete ha salido de nuestro centro de distribución.",
      dateStr: delivery.updatedAt
        ? new Date(delivery.updatedAt).toLocaleDateString("es-CO")
        : "",
      isCompleted: currentIndex >= 2,
      isActive: delivery.status === "IN_TRANSIT",
      company: delivery.shippingCompany,
      trackingN: delivery.trackingNumber,
    },
    {
      statusText: "Entregado",
      desc: "El paquete ha llegado a tu dirección registrada.",
      dateStr: delivery.updatedAt
        ? new Date(delivery.updatedAt).toLocaleDateString("es-CO")
        : "",
      isCompleted: currentIndex >= 3,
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
            className={`tracker-step ${s.isCompleted ? "completed" : "pending"} ${
              s.isActive ? "active" : ""
            }`}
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
