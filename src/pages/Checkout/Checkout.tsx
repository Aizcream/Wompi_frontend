import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ChevronDown, ChevronUp, CreditCard } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../store/hooks";
import {
  setShippingInfo,
  setTransactionStatus,
} from "../../store/checkoutSlice";
import { PaymentModal } from "../../components/PaymentModal/PaymentModal";
import { formatCOP } from "../../services/productService";
import "./Checkout.css";

const checkoutSchema = z
  .object({
    firstName: z.string().min(2, "Mínimo 2 caracteres"),
    lastName: z.string().min(2, "Mínimo 2 caracteres"),
    email: z.string().email("Correo electrónico inválido"),
    phone: z.string().min(10, "Debe tener al menos 10 dígitos"),
    address: z.string().min(5, "Dirección es requerida"),
    city: z.string().min(2, "Ciudad es requerida"),
    postCode: z.string().min(4, "Código postal requerido"),
    country: z.string().min(2, "País es requerido"),
    region: z.string().min(2, "Región es requerida"),
    sameAsPersonal: z.boolean(),
    shippingAddress: z.string().optional(),
    shippingCity: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.sameAsPersonal) {
        return !!data.shippingAddress && data.shippingAddress.length >= 5;
      }
      return true;
    },
    {
      message: "Dirección de envío es requerida si es diferente",
      path: ["shippingAddress"],
    },
  )
  .refine(
    (data) => {
      if (!data.sameAsPersonal) {
        return !!data.shippingCity && data.shippingCity.length >= 2;
      }
      return true;
    },
    {
      message: "Ciudad de envío es requerida si es diferente",
      path: ["shippingCity"],
    },
  );

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { selectedProduct, selectedQuantity } = useAppSelector(
    (state: any) => state.checkout,
  );

  const [activeSection, setActiveSection] = useState<"personal" | "shipping">(
    "personal",
  );
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      sameAsPersonal: true,
    },
  });

  const sameAsPersonal = watch("sameAsPersonal");

  const onInvalidSubmit = (validErrors: any) => {
    // Si hay errores en la info personal, abrimos ese acordeón
    const personalFields = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "address",
      "city",
      "postCode",
      "country",
      "region",
    ];
    const hasPersonalError = personalFields.some((field) => validErrors[field]);

    if (hasPersonalError) {
      setActiveSection("personal");
    } else {
      setActiveSection("shipping");
    }
  };

  const onOpenPayment = (data: CheckoutFormData) => {
    dispatch(
      setShippingInfo({
        address: data.sameAsPersonal
          ? data.address
          : data.shippingAddress || data.address,
        city: data.sameAsPersonal ? data.city : data.shippingCity || data.city,
        region: data.region,
        email: data.email,
        fullName: `${data.firstName} ${data.lastName}`,
        phone: data.phone,
      }),
    );
    setIsPaymentModalOpen(true);
  };

  const handlePaymentComplete = (
    transaction: any,
    trackingId: string | null,
  ) => {
    setIsPaymentModalOpen(false);
    dispatch(setTransactionStatus(transaction.status));

    navigate("/purchase-status", {
      state: {
        transaction,
        product: selectedProduct,
        quantity: selectedQuantity,
        trackingId,
      },
    });
  };

  if (!selectedProduct) {
    return (
      <div className="checkout-empty">
        <h2>Tu carrito está vacío</h2>
        <Link
          to="/"
          className="btn-primary"
          style={{
            display: "inline-block",
            marginTop: "1rem",
            textDecoration: "none",
          }}
        >
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const subtotal = selectedProduct.price * selectedQuantity;
  const total = subtotal; // Free shipping

  return (
    <main className="checkout-container">
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onComplete={handlePaymentComplete}
      />

      <div className="checkout-layout">
        {/* === Izquierda en Desktop, Arriba en Mobile: Formulario === */}
        <div className="checkout-form-col">
          <form
            id="checkout-form"
            className="checkout-form-container"
            onSubmit={handleSubmit(onOpenPayment, onInvalidSubmit)}
          >
            {/* Acordeón 1: Detalles Personales */}
            <div
              className={`accordion-panel ${activeSection === "personal" ? "active" : ""}`}
            >
              <div
                className="accordion-header"
                onClick={() => setActiveSection("personal")}
              >
                <h3>Tus Datos Personales</h3>
                {activeSection === "personal" ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </div>

              {activeSection === "personal" && (
                <div className="accordion-body">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Nombre</label>
                      <input
                        type="text"
                        placeholder="Nombre"
                        {...register("firstName")}
                        className={errors.firstName ? "input-error" : ""}
                      />
                      {errors.firstName && (
                        <span className="error-text">
                          {errors.firstName.message}
                        </span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Apellido</label>
                      <input
                        type="text"
                        placeholder="Apellido"
                        {...register("lastName")}
                        className={errors.lastName ? "input-error" : ""}
                      />
                      {errors.lastName && (
                        <span className="error-text">
                          {errors.lastName.message}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Correo Electrónico</label>
                      <input
                        type="email"
                        placeholder="Correo electrónico"
                        {...register("email")}
                        className={errors.email ? "input-error" : ""}
                      />
                      {errors.email && (
                        <span className="error-text">
                          {errors.email.message}
                        </span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Teléfono</label>
                      <input
                        type="tel"
                        placeholder="Teléfono"
                        {...register("phone")}
                        className={errors.phone ? "input-error" : ""}
                      />
                      {errors.phone && (
                        <span className="error-text">
                          {errors.phone.message}
                        </span>
                      )}
                    </div>

                    <div className="form-group full-width">
                      <label>Dirección Postal</label>
                      <input
                        type="text"
                        placeholder="Dirección Postal"
                        {...register("address")}
                        className={errors.address ? "input-error" : ""}
                      />
                      {errors.address && (
                        <span className="error-text">
                          {errors.address.message}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Ciudad</label>
                      <input
                        type="text"
                        placeholder="Ciudad"
                        {...register("city")}
                        className={errors.city ? "input-error" : ""}
                      />
                      {errors.city && (
                        <span className="error-text">
                          {errors.city.message}
                        </span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Código Postal</label>
                      <input
                        type="text"
                        placeholder="Código Postal"
                        {...register("postCode")}
                        className={errors.postCode ? "input-error" : ""}
                      />
                      {errors.postCode && (
                        <span className="error-text">
                          {errors.postCode.message}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>País</label>
                      <input
                        type="text"
                        placeholder="País"
                        {...register("country")}
                        className={errors.country ? "input-error" : ""}
                      />
                      {errors.country && (
                        <span className="error-text">
                          {errors.country.message}
                        </span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Región/Estado</label>
                      <select
                        {...register("region")}
                        className={errors.region ? "input-error" : ""}
                      >
                        <option value="">Selecciona un estado</option>
                        <option value="antioquia">Antioquia</option>
                        <option value="bogota">Bogotá D.C</option>
                        <option value="valle">Valle del Cauca</option>
                      </select>
                      {errors.region && (
                        <span className="error-text">
                          {errors.region.message}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-primary next-step-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveSection("shipping");
                    }}
                  >
                    Siguiente Paso
                  </button>
                </div>
              )}
            </div>

            {/* Acordeón 2: Dirección de Envío */}
            <div
              className={`accordion-panel ${activeSection === "shipping" ? "active" : ""}`}
            >
              <div
                className="accordion-header"
                onClick={() => setActiveSection("shipping")}
              >
                <h3>Dirección de Envío</h3>
                {activeSection === "shipping" ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </div>

              {activeSection === "shipping" && (
                <div className="accordion-body">
                  <div
                    className="form-group full-width"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: "0.5rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      id="sameAddress"
                      {...register("sameAsPersonal")}
                      style={{ width: "auto" }}
                    />
                    <label
                      htmlFor="sameAddress"
                      style={{ fontSize: "0.9rem", cursor: "pointer" }}
                    >
                      Usar mi información personal para el envío
                    </label>
                  </div>

                  {!sameAsPersonal && (
                    <div className="form-grid">
                      <div className="form-group full-width">
                        <label>Dirección de Envío</label>
                        <input
                          type="text"
                          placeholder="Avenida Siempre Viva 123"
                          {...register("shippingAddress")}
                          className={
                            errors.shippingAddress ? "input-error" : ""
                          }
                        />
                        {errors.shippingAddress && (
                          <span className="error-text">
                            {errors.shippingAddress.message}
                          </span>
                        )}
                      </div>
                      <div className="form-group full-width">
                        <label>Ciudad de Envío</label>
                        <input
                          type="text"
                          placeholder="Ciudad"
                          {...register("shippingCity")}
                          className={errors.shippingCity ? "input-error" : ""}
                        />
                        {errors.shippingCity && (
                          <span className="error-text">
                            {errors.shippingCity.message}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      padding: "1.5rem",
                      backgroundColor: "#eff6ff",
                      borderRadius: "8px",
                      border: "1px solid #bfdbfe",
                      marginTop: "1rem",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "0.9rem",
                        color: "#1e3a8a",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Tu información será validada justo antes de pagar.
                    </p>
                    <p style={{ fontSize: "0.8rem", color: "#3b82f6" }}>
                      Si te falta algún dato necesario, serás notificado.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* === Derecha en Desktop, Abajo en Mobile: Resumen del Carrito === */}
        <div className="checkout-summary-col">
          <div className="checkout-card shopping-cart-card">
            <div className="checkout-card-header">
              <h2>Carrito de Compras</h2>
              <span className="subtitle">
                Tienes {selectedQuantity} artículo(s)
              </span>
            </div>

            <div className="cart-items">
              <div className="cart-item">
                <img
                  src={
                    selectedProduct.imageUrl || "https://placehold.co/100x100"
                  }
                  alt={selectedProduct.name}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <h3>{selectedProduct.name}</h3>
                  <span className="cart-item-desc">
                    {selectedProduct.category}
                  </span>
                </div>
                <div className="cart-item-price">{formatCOP(subtotal)}</div>
              </div>
            </div>

            <div className="cart-totals">
              <div className="total-line">
                <span>Subtotal</span>
                <span>{formatCOP(subtotal)}</span>
              </div>
              <div className="total-line">
                <span>Envío</span>
                <span className="text-success">Gratis</span>
              </div>
            </div>

            <div className="cart-final-total">
              <span>Total a Pagar</span>
              <span className="total-amount">{formatCOP(total)}</span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="btn-primary place-order-btn"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              <CreditCard size={18} />
              Pagar con tarjeta de crédito
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
