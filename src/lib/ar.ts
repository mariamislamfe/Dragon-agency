const DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Arabic-Indic digits, the way Egyptian signs and menus write numbers. */
export function ar(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
}

const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

/** "2023-06" → "يونيو ٢٠٢٣" */
export function arMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${ar(y)}`;
}

export function year(ym: string): number {
  return Number(ym.slice(0, 4));
}

/**
 * 160961 → "١٦١ ألف", 1400000 → "مليون و٤٠٠ ألف", 54 → "٥٤".
 * Words instead of a decimal point: in Kufi "١٫٤" reads like "١٠٤".
 */
export function arCount(n: number): string {
  if (n >= 1_000_000) {
    const m = Math.floor(n / 1_000_000);
    const k = Math.round((n % 1_000_000) / 100_000) * 100;
    const head = m === 1 ? "مليون" : m === 2 ? "٢ مليون" : `${ar(m)} مليون`;
    return k ? `${head} و${ar(k)} ألف` : head;
  }
  if (n >= 1000) return `${ar(Math.round(n / 1000))} ألف`;
  return ar(n);
}

/** Exact under 100K ("١٬٥٣٤"), words above: likes and comments shouldn't round. */
export function arNum(n: number): string {
  return n < 100_000 ? new Intl.NumberFormat("ar-EG").format(n) : arCount(n);
}
