export const COLORS = [
  "#4f46e5", "#0891b2", "#16a34a", "#d97706",
  "#db2777", "#7c3aed", "#dc2626", "#0d9488",
];

export function rupees(paise) {
  const value = (paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return "₹" + value;
}