export const usd = (n: number): string => "$" + Math.round(n).toLocaleString("en-US");
export const num = (n: number): string => Math.round(n).toLocaleString("en-US");
export const pct = (n: number): string => n.toFixed(1) + "%";
export const signed = (n: number, f: (v: number) => string): string =>
  (n > 0 ? "+" : n < 0 ? "−" : "") + f(Math.abs(n));

export function realPurchasingPower(medianIncomeBlack: number, rppAllItems: number): number {
  return Math.round((medianIncomeBlack * 100) / rppAllItems);
}
