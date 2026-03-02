import { describe, it, expect } from "vitest";
import {
  formatCOP,
  getVariantsByLabel,
  getVariantLabels,
  type ProductVariant,
} from "./productService";

describe("productService logic helpers", () => {
  describe("formatCOP", () => {
    it("should format numbers to Colombian Peso currency string", () => {
      // NOTE: Node's Intl.NumberFormat standard could include the narrow currency symbol
      // or "COP$" depending on the Node version, but typically it returns something like "$ 389.000" or "\xa0389.000\xa0$"
      // The safest way is to replace NBSP characters (\xa0) with spaces to predictably match,
      // or check for important substrings.

      const formatted = formatCOP(389000);

      // We check that it contains '$' and '389.000' or similar grouping separator.
      expect(formatted).toContain("$");
      expect(formatted.replace(/\D/g, "")).toBe("389000");
    });
  });

  const mockVariants: ProductVariant[] = [
    { id: "v1", productId: "p1", label: "Talla", value: "9" },
    { id: "v2", productId: "p1", label: "Color", value: "Negro" },
    { id: "v3", productId: "p1", label: "Color", value: "Blanco" },
    { id: "v4", productId: "p1", label: "Material", value: "Cuero" },
  ];

  describe("getVariantsByLabel", () => {
    it("should return only variants that match the given label", () => {
      const colorVariants = getVariantsByLabel(mockVariants, "Color");
      expect(colorVariants).toHaveLength(2);
      expect(colorVariants[0].value).toBe("Negro");
      expect(colorVariants[1].value).toBe("Blanco");

      const sizeVariants = getVariantsByLabel(mockVariants, "Talla");
      expect(sizeVariants).toHaveLength(1);
      expect(sizeVariants[0].value).toBe("9");

      const unknownVariants = getVariantsByLabel(mockVariants, "Desconocido");
      expect(unknownVariants).toHaveLength(0);
    });
  });

  describe("getVariantLabels", () => {
    it("should return a unique list of labels from variants", () => {
      const labels = getVariantLabels(mockVariants);

      expect(labels).toHaveLength(3);
      expect(labels).toContain("Talla");
      expect(labels).toContain("Color");
      expect(labels).toContain("Material");

      // Ensure 'Color' doesn't appear twice
      const colorCount = labels.filter((l) => l === "Color").length;
      expect(colorCount).toBe(1);
    });

    it("should return empty array for no variants", () => {
      expect(getVariantLabels([])).toEqual([]);
    });
  });
});
