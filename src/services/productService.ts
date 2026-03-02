export interface ProductVariant {
  id: string;
  productId: string;
  label: string; // "Talla", "Color", "Concentración"
  value: string; // "9", "Negro", "Eau de Parfum"
}

export interface Product {
  id: string;
  name: string;
  price: number; // Price in COP (e.g. 389000)
  stock: number;
  description: string | null;
  imageUrl: string | null;
  category: string | null; // "relojes", "perfumes", "zapatos"
  isActive: boolean;
  createdAt: string;
  variants: ProductVariant[];
}

/** Helper: format COP price like $389.000 */
export function formatCOP(price: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/** Helper: get unique variant values by label */
export function getVariantsByLabel(
  variants: ProductVariant[],
  label: string,
): ProductVariant[] {
  return variants.filter((v) => v.label === label);
}

/** Helper: get unique labels from variants */
export function getVariantLabels(variants: ProductVariant[]): string[] {
  return [...new Set(variants.map((v) => v.label))];
}
