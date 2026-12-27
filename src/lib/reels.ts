/**
 * Videos Dragon made for its clients. The starting list is in
 * content/videos.json (numbers as Facebook and TikTok showed them, never
 * rounded up); the dashboard's changes are laid over it (lib/content.ts).
 */
export type HomeTab = "top" | "offers" | "openings";
export type Reel = {
  id: string;
  brand: string; // brand slug
  platform: "Facebook" | "TikTok";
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
  /** Where on the brand's page: its best-looking, its most-watched, or not there */
  page: "best" | "top" | "";
  /** Which tabs of the home page's video section */
  home: HomeTab[];
  /** Smaller comes first; ties go by views */
  order: number;
  /** Its place in its row on the brand's page, once someone arranged that row */
  pageOrder?: number | null;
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

/** One row of a brand's page, in the order shown there */
export const forPage = (reels: Reel[], brand: string, page: Reel["page"]) =>
  reels.filter((r) => r.brand === brand && r.page === page).sort((a, b) => (a.pageOrder ?? 1e6) - (b.pageOrder ?? 1e6) || byRank(a, b));

export const forTab = (reels: Reel[], tab: HomeTab) =>
  reels.filter((r) => r.home.includes(tab)).sort(tab === "offers" ? (a, b) => a.order - b.order || (b.comments ?? 0) - (a.comments ?? 0) : byRank);
