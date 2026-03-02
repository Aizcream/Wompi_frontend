import { useEffect } from "react";
import { X, CreditCard, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAppSelector, useAppDispatch } from "../../store/hooks";
import { processWompiPayment, resetWompi } from "../../store/wompiSlice";
import { formatCOP } from "../../services/productService";
import type { WompiTransaction } from "../../services/wompiService";
import "./PaymentModal.css";

const paymentSchema = z.object({
  cardName: z.string().min(3, "Nombre en la tarjeta requerido"),
  cardNumber: z
    .string()
    .regex(/^[0-9]{16}$/, "Deben ser exactamente 16 dígitos"),
  expiryDate: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, "Formato MM/YY (ej. 12/28)"),
  cvc: z.string().regex(/^[0-9]{3,4}$/, "3 o 4 dígitos"),
  installments: z.string(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (
    transaction: WompiTransaction,
    trackingId: string | null,
  ) => void;
}

export const PaymentModal = ({
  isOpen,
  onClose,
  onComplete,
}: PaymentModalProps) => {
  const dispatch = useAppDispatch();
  const { selectedProduct, selectedQuantity } = useAppSelector(
    (state: any) => state.checkout,
  );
  const {
    transaction,
    trackingId,
    status: wompiStatus,
    errorMessage,
  } = useAppSelector((state) => state.wompi);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema) as any,
    mode: "onTouched",
    defaultValues: { installments: "1" },
  });

  const cardNumber = watch("cardNumber") || "";
  const isVisa = cardNumber.startsWith("4");
  const isMasterCard = cardNumber.startsWith("5");

  const isProcessing =
    wompiStatus === "tokenizing" ||
    wompiStatus === "creating" ||
    wompiStatus === "polling";

  // When transaction completes, wait a bit so user sees outcome, then notify parent
  useEffect(() => {
    if (wompiStatus === "done" && transaction) {
      if (
        transaction.status === "APPROVED" ||
        transaction.status === "DECLINED" ||
        transaction.status === "ERROR" ||
        transaction.status === "VOIDED"
      ) {
        // We delay slightly so the error or success banner is briefly visible
        const timer = setTimeout(() => {
          onComplete(transaction, trackingId);
          dispatch(resetWompi());
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [wompiStatus, transaction, trackingId, onComplete, dispatch]);

  // Reset wompi state when modal closes
  useEffect(() => {
    if (!isOpen) {
      dispatch(resetWompi());
    }
  }, [isOpen, dispatch]);

  if (!isOpen || !selectedProduct) return null;

  const productAmount = selectedProduct.price * selectedQuantity;
  const total = productAmount;

  const onSubmit = (data: PaymentFormData) => {
    const [expMonth, expYear] = data.expiryDate.split("/");

    dispatch(
      processWompiPayment({
        number: data.cardNumber,
        cvc: data.cvc,
        expMonth,
        expYear,
        cardHolder: data.cardName,
        installments: parseInt(data.installments, 10),
      }),
    );
  };

  const getStatusLabel = () => {
    switch (wompiStatus) {
      case "tokenizing":
        return "Tokenizando tarjeta...";
      case "creating":
        return "Creando transacción...";
      case "polling":
        return "Verificando pago...";
      default:
        return `Pagar ${formatCOP(total)}`;
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="payment-modal">
        <button className="close-btn" onClick={onClose} disabled={isProcessing}>
          <X size={20} />
        </button>

        <div className="modal-header">
          <ShieldCheck size={28} className="secure-icon" />
          <h2>Pago Seguro Wompi</h2>
          <p>Estás a un paso de completar tu compra</p>
        </div>

        <div className="modal-content">
          <form className="payment-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="summary-box">
              <h3 className="summary-title">Resumen de Pago</h3>
              <div className="summary-row">
                <span>Monto del Producto</span>
                <span>{formatCOP(productAmount)}</span>
              </div>
              <div className="summary-row">
                <span>Envío</span>
                <span className="text-success">Gratis</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total">
                <span>Total a Pagar</span>
                <span>{formatCOP(total)}</span>
              </div>
            </div>

            <div className="card-input-container">
              <label>Número de Tarjeta</label>
              <div className="card-input-wrapper">
                <CreditCard size={18} className="card-icon" />
                <input
                  type="text"
                  maxLength={16}
                  placeholder="4242424242424242"
                  className={errors.cardNumber ? "input-error" : ""}
                  {...register("cardNumber")}
                />
                <div className="card-brand-logos">
                  {isVisa && (
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Visa_Inc._logo_%282021%E2%80%93present%29.svg/640px-Visa_Inc._logo_%282021%E2%80%93present%29.svg.png"
                      alt="Visa"
                      className="brand-logo"
                    />
                  )}
                  {isMasterCard && (
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                      alt="Mastercard"
                      className="brand-logo"
                    />
                  )}
                  {!isVisa && !isMasterCard && (
                    <span className="unknown-card">?</span>
                  )}
                </div>
              </div>
              {errors.cardNumber && (
                <span className="error-text">{errors.cardNumber.message}</span>
              )}
            </div>

            <div className="form-group">
              <label>Nombre en la Tarjeta</label>
              <input
                type="text"
                placeholder="Como aparece en la tarjeta"
                {...register("cardName")}
                className={errors.cardName ? "input-error" : ""}
              />
              {errors.cardName && (
                <span className="error-text">{errors.cardName.message}</span>
              )}
            </div>

            <div className="card-details-row">
              <div className="form-group half">
                <label>Fecha Expiración</label>
                <input
                  type="text"
                  placeholder="08/28"
                  maxLength={5}
                  {...register("expiryDate", {
                    onChange: (e) => {
                      let value = e.target.value.replace(/\D/g, "");
                      if (value.length > 2) {
                        value =
                          value.substring(0, 2) + "/" + value.substring(2, 4);
                      }
                      setValue("expiryDate", value);
                    },
                  })}
                  className={errors.expiryDate ? "input-error" : ""}
                />
                {errors.expiryDate && (
                  <span className="error-text">
                    {errors.expiryDate.message}
                  </span>
                )}
              </div>
              <div className="form-group half">
                <label>CVC</label>
                <input
                  type="password"
                  placeholder="123"
                  maxLength={4}
                  {...register("cvc")}
                  className={errors.cvc ? "input-error" : ""}
                />
                {errors.cvc && (
                  <span className="error-text">{errors.cvc.message}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Cuotas</label>
              <select {...register("installments")}>
                {[1, 2, 3, 6, 12, 24, 36].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "cuota" : "cuotas"}
                  </option>
                ))}
              </select>
            </div>

            {/* Error message from Wompi */}
            {wompiStatus === "error" && errorMessage && (
              <div className="error-banner">
                <p>⚠️ {errorMessage}</p>
              </div>
            )}

            {/* Transaction result */}
            {wompiStatus === "done" &&
              transaction &&
              transaction.status !== "APPROVED" && (
                <div className="error-banner tx-declined">
                  <p>
                    ❌ Transacción {transaction.status}
                    {transaction.status_message
                      ? `: ${transaction.status_message}`
                      : ""}
                  </p>
                </div>
              )}

            {wompiStatus === "done" &&
              transaction &&
              transaction.status === "APPROVED" && (
                <div className="success-banner">
                  <p>✅ Transacción Aprobada! Redirigiendo...</p>
                </div>
              )}

            <button
              type="submit"
              className="btn-primary pay-now-btn"
              disabled={isProcessing || wompiStatus === "done"}
            >
              {isProcessing ? getStatusLabel() : `Pagar ${formatCOP(total)}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
