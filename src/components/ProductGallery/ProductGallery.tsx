import { Star, MapPin, Store } from "lucide-react";
import type { Product } from "../../services/productService";
import verifiedIcon from "../../assets/icons/check-circle-verified.svg";
import "./ProductGallery.css";

interface ProductGalleryProps {
  product: Product;
}

export const ProductGallery = ({ product }: ProductGalleryProps) => {
  return (
    <section className="product-gallery-section">
      <div className="main-image-wrapper">
        <img
          src={
            product.imageUrl || "https://placehold.co/600x600?text=Sin+imagen"
          }
          alt={product.name}
          className="main-image"
        />
      </div>

      <div className="vendor-card">
        <div className="vendor-header">
          <div className="vendor-name-row">
            <Store size={18} />
            <strong>Wompi Store</strong>
            <img
              src={verifiedIcon}
              alt="Verificado"
              className="verified-icon"
              width={14}
              height={14}
            />
          </div>
          <div className="vendor-rating">
            <Star size={14} fill="#fbbf24" stroke="#fbbf24" />
            <strong>(4.8)</strong>
            <span className="text-success">Vendedor Verificado</span>
          </div>
        </div>
        <div className="vendor-footer">
          <div className="vendor-location">
            <MapPin size={16} />
            <span>Colombia</span>
          </div>
          <button className="visit-store-btn">Visitar Tienda</button>
        </div>
      </div>
    </section>
  );
};
