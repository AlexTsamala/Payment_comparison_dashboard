/** Format an amount as a currency string (defaults to Georgian Lari). */
export function formatCurrency(amount: number, currency = "GEL"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Format a 0..1 ratio as a percentage, e.g. 0.8652 -> "86.5%". */
export function formatPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`;
}

/** Format an ISO date (`YYYY-MM-DD`) as a short readable date. */
export function formatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
