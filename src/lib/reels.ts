/**
 * Videos Dragon made for its clients. The starting list is in
 * content/videos.json (numbers as Facebook and TikTok showed them, never
 * rounded up); the dashboard's changes are laid over it (lib/content.ts).
 */
export type HomeTab = "top" | "offers" | "openings";
export type Reel = {
  id: string;
  brand: string; // brand slug
  platform: "Facebook" | "TikTok" | "Instagram";
  /** The post itself; missing when the file was uploaded by hand */
  url?: string;
  src: string;
  /** 540px wide */
  poster: string;
  /** 180x320, for the hero's wall */
  thumb: string;
  date?: string; // YYYY-MM-DD
  dur?: number;
  /** Missing when Facebook doesn't show it: the card leads with reactions */
  views?: number;
  likes?: number; // reactions on Facebook, likes on TikTok
  comments?: number;
  shares?: number;
  /** What the video is, in a few words (ours) */
  title: string;
  /** Their caption's first line, quoted */
  caption?: string;
  /** What this one video did, on its card: "جاب ١٠٠ ألف متابع لوحده" */
  note?: string;
  /** On the hero's wall */
  hero: boolean;
  /** Where on the brand's page: its best-looking, its most-watched, both rows, or not there */
  page: "best" | "top" | "both" | "";
  /** Which tabs of the home page's video section */
  home: HomeTab[];
  /** Smaller comes first; ties go by views */
  order: number;
  /** Its place among the best and among the most-watched, once someone arranged that row */
  pageOrder?: number | null;
  topOrder?: number | null;
  /** Behind the brand's road on the home page: its place there, and the second its food starts at */
  back?: number | null;
  backFrom?: number;
};

export type Photo = {
  id: string;
  brand: string;
  src: string;
  /** 520px wide */
  small: string;
  width: number;
  height: number;
  alt: string;
  show: boolean;
  order: number;
};

export const byRank = (a: Reel, b: Reel) => a.order - b.order || (b.views ?? 0) - (a.views ?? 0) || (b.likes ?? 0) - (a.likes ?? 0);

/**
 * The most-watched, always highest first. A video whose views nobody can see
 * keeps the place it was given by hand, or comes after the others by its likes.
 */
export function mostWatched(reels: Reel[], place?: "topOrder"): Reel[] {
  const out = reels.filter((r) => r.views).sort((a, b) => b.views! - a.views!);
  const unseen = reels.filter((r) => !r.views);
  const at = (r: Reel) => (place ? r[place] : null) ?? null;
  for (const r of unseen.filter((x) => at(x) !== null).sort((a, b) => at(a)! - at(b)!)) out.splice(Math.min(at(r)!, out.length), 0, r);
  return [...out, ...unseen.filter((r) => at(r) === null).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))];
}

/** One row of a brand's page, in the order shown there */
export type Row = "best" | "top";
export const inRow = (r: Reel, row: Row) => r.page === row || r.page === "both";
export const rowOrder = (row: Row) => (row === "best" ? "pageOrder" : "topOrder");
export const forPage = (reels: Reel[], brand: string, row: Row) => {
  const mine = reels.filter((r) => r.brand === brand && inRow(r, row));
  return row === "top" ? mostWatched(mine, "topOrder") : mine.sort((a, b) => (a.pageOrder ?? 1e6) - (b.pageOrder ?? 1e6) || byRank(a, b));
};

export const forTab = (reels: Reel[], tab: HomeTab) =>
  tab === "top" ? mostWatched(reels.filter((r) => r.home.includes(tab))) : reels.filter((r) => r.home.includes(tab)).sort(tab === "offers" ? (a, b) => a.order - b.order || (b.comments ?? 0) - (a.comments ?? 0) : byRank);

export const forBack = (reels: Reel[], brand: string) => reels.filter((r) => r.brand === brand && r.back != null).sort((a, b) => a.back! - b.back!);
