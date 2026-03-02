import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Breadcrumb } from "../../components/Breadcrumb/Breadcrumb";
import { ProductGallery } from "../../components/ProductGallery/ProductGallery";
import { ProductInfo } from "../../components/ProductInfo/ProductInfo";
import { OrderSummary } from "../../components/OrderSummary/OrderSummary";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchProductById,
  clearCurrentProduct,
} from "../../store/productSlice";
import { selectProduct } from "../../store/checkoutSlice";
import {
  getVariantLabels,
  getVariantsByLabel,
} from "../../services/productService";
import { categoryLabels } from "../../utils/constants";
import "./ProductDetail.css";

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentProduct: product, status } = useAppSelector(
    (state) => state.products,
  );

  const [quantity, setQuantity] = useState<number>(1);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
    }
    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [id, dispatch]);

  // Initialize default selected variants when product loads
  useEffect(() => {
    if (product && product.variants.length > 0) {
      const defaults: Record<string, string> = {};
      const labels = getVariantLabels(product.variants);
      labels.forEach((label) => {
        const options = getVariantsByLabel(product.variants, label);
        if (options.length > 0) {
          defaults[label] = options[0].value;
        }
      });
      setSelectedVariants(defaults);
    }
  }, [product]);

  if (status === "loading" || !product) {
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );
  }

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > product.stock) return product.stock;
      return next;
    });
  };

  const handleSelectVariant = (label: string, value: string) => {
    setSelectedVariants((prev) => ({ ...prev, [label]: value }));
  };

  const handleBuyNow = () => {
    dispatch(selectProduct({ product, quantity }));
    navigate("/checkout");
  };

  return (
    <main className="product-detail-container">
      <Breadcrumb
        items={[
          { label: "Inicio", path: "/" },
          {
            label: categoryLabels[product.category || ""] || "Productos",
            path: "/",
          },
          { label: product.name },
        ]}
      />

      <div className="product-detail-layout">
        <ProductGallery product={product} />

        <ProductInfo
          product={product}
          selectedVariants={selectedVariants}
          onSelectVariant={handleSelectVariant}
        />

        <OrderSummary
          product={product}
          quantity={quantity}
          selectedVariants={selectedVariants}
          onQuantityChange={handleQuantityChange}
          onBuyNow={handleBuyNow}
        />
      </div>
    </main>
  );
};
