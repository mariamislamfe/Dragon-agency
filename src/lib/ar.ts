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

/** 160961 → "١٦١ ألف", 1400000 → "١٫٤ مليون", 54 → "٥٤". */
export function arCount(n: number): string {
  if (n >= 1_000_000) {
    const m = Math.round(n / 100_000) / 10;
    return m === 1 ? "مليون" : `${ar(m).replace(".", "٫")} مليون`;
  }
  if (n >= 1000) return `${ar(Math.round(n / 1000))} ألف`;
  return ar(n);
}

/** For a tight row of counts: "٩٦ ألف", "١٫٩ ألف", "٧١٧" */
export const arShort = (n: number) => (n >= 1000 && n < 10_000 ? `${ar(Math.round(n / 100) / 10).replace(".", "٫")} ألف` : arCount(n));
