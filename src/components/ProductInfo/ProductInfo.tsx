import { Star, MapPin, Truck } from "lucide-react";
import type { Product } from "../../services/productService";
import {
  formatCOP,
  getVariantLabels,
  getVariantsByLabel,
} from "../../services/productService";
import { categoryLabels, getColorHex } from "../../utils/constants";
import "./ProductInfo.css";

interface ProductInfoProps {
  product: Product;
  selectedVariants: Record<string, string>;
  onSelectVariant: (label: string, value: string) => void;
}

export const ProductInfo = ({
  product,
  selectedVariants,
  onSelectVariant,
}: ProductInfoProps) => {
  const variantLabels = getVariantLabels(product.variants);

  return (
    <section className="product-info-section">
      <span className="brand-name">
        {categoryLabels[product.category || ""] || "Producto"}
      </span>
      <h1 className="product-title-large">{product.name}</h1>

      <div className="product-rating-row">
        <div className="stars">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              size={16}
              fill={i <= 4 ? "#fbbf24" : "transparent"}
              stroke={i <= 4 ? "#fbbf24" : "#d1d5db"}
            />
          ))}
        </div>
        <span className="rating-score">(4.8)</span>
        <span className="text-success">Vendedor Verificado</span>
      </div>

      <div className="price-row">
        <h2 className="current-price">{formatCOP(product.price)}</h2>
        <div className="stock-container">
          <span
            className={`stock-badge ${product.stock > 0 ? "in-stock" : "out-of-stock"}`}
          >
            {product.stock > 0 ? `${product.stock} Disponibles` : "Agotado"}
          </span>
        </div>
      </div>

      {/* Dynamic Variants from Backend */}
      {variantLabels.map((label) => {
        const options = getVariantsByLabel(product.variants, label);
        const isColorVariant = label.toLowerCase() === "color";

        return (
          <div className="selection-group" key={label}>
            <h3 className="section-title">Seleccionar {label} :</h3>
            <div className={isColorVariant ? "color-options" : "size-options"}>
              {options.map((variant) =>
                isColorVariant ? (
                  <button
                    key={variant.id}
                    className={`color-btn ${
                      selectedVariants[label] === variant.value ? "active" : ""
                    }`}
                    onClick={() => onSelectVariant(label, variant.value)}
                    title={variant.value}
                    style={{
                      backgroundColor: getColorHex(variant.value),
                    }}
                    aria-label={`Seleccionar color ${variant.value}`}
                  />
                ) : (
                  <button
                    key={variant.id}
                    className={`size-btn ${
                      selectedVariants[label] === variant.value ? "active" : ""
                    }`}
                    onClick={() => onSelectVariant(label, variant.value)}
                  >
                    {variant.value}
                  </button>
                ),
              )}
            </div>
          </div>
        );
      })}

      <div className="product-description">
        <h3 className="section-title">Descripción</h3>
        <p>{product.description}</p>
      </div>

      <div className="product-details">
        <h3 className="section-title">Detalles</h3>
        <ul className="details-list">
          <li>
            <MapPin size={18} />
            <span>Enviado desde Colombia</span>
          </li>
          <li>
            <Truck size={18} />
            <span>Envío gratuito</span>
            <span className="text-link">Detalles de Envío ˅</span>
          </li>
        </ul>
      </div>
    </section>
  );
};
