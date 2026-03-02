/** Human-readable labels for product categories */
export const categoryLabels: Record<string, string> = {
  relojes: "Relojes",
  perfumes: "Perfumes",
  zapatos: "Zapatos",
};

/** Maps color names (in Spanish) to hex codes for the color swatches */
export function getColorHex(colorName: string): string {
  const map: Record<string, string> = {
    Negro: "#2C2A29",
    "Verde Militar": "#4B5320",
    "Azul Marino": "#003366",
    Plateado: "#C0C0C0",
    "Dorado Rosa": "#B76E79",
    Blanco: "#FAFAFA",
    "Blanco/Rojo": "#FAFAFA",
    "Blanco/Negro": "#FAFAFA",
    "Negro/Blanco": "#2C2A29",
    Verde: "#2E8B57",
    "Blanco/Verde": "#FAFAFA",
    "Blanco/Azul": "#FAFAFA",
    Gris: "#808080",
  };
  return map[colorName] || "#CCCCCC";
}
