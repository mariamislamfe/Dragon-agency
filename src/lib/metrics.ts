/**
 * Campaign results. Never type a number here that Dragon hasn't verified.
 *
 * Each metric needs a source (e.g. "Ads Manager export, Ramadan 2026") and
 * `verified: true`. Unverified metrics show as a marked placeholder in
 * development and stop the production build, so nothing invented can ship.
 */

export type Metric = {
  /** Brand slug, or "all" for agency-wide totals */
  brand: string;
  label: string;
  value: number;
  /** e.g. "ج.م", "%", "x" */
  unit?: string;
  period: string;
  source: string;
  verified: boolean;
};

export const metrics: Metric[] = [
  // Example shape — keep commented until Dragon supplies real numbers:
  // { brand: "all", label: "رسايل من الإعلانات", value: 0, period: "2025", source: "Ads Manager export", verified: false },
];

const unverified = metrics.filter((m) => !m.verified || !m.source);
if (process.env.NODE_ENV === "production" && unverified.length) {
  throw new Error(
    `Unverified metrics can't be published: ${unverified.map((m) => `${m.brand}/${m.label}`).join(", ")}`,
  );
}

export function metricsFor(brand: string) {
  return metrics.filter((m) => m.brand === brand && m.verified);
}
