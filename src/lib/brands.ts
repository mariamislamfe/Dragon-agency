/**
 * Dragon's clients, from the agency's client list (oldest first) and each
 * brand's public page. Only facts we can point to live here.
 *
 * To add real work for a brand, drop files in /public/work/<slug>/ and list
 * them under `media`: the site switches from the typographic sign to the photos.
 */

export type CityKey = "mahalla" | "tanta" | "mansoura" | "zagazig" | "shibin" | "benha" | "tala" | "newcairo" | "zayed";

export const cities: Record<CityKey, { ar: string; lon: number; lat: number }> = {
  mahalla: { ar: "المحلة الكبرى", lon: 31.17, lat: 30.97 },
  tanta: { ar: "طنطا", lon: 31.0, lat: 30.79 },
  mansoura: { ar: "المنصورة", lon: 31.38, lat: 31.04 },
  zagazig: { ar: "الزقازيق", lon: 31.5, lat: 30.59 },
  shibin: { ar: "شبين الكوم", lon: 31.01, lat: 30.55 },
  benha: { ar: "بنها", lon: 31.18, lat: 30.47 },
  tala: { ar: "تلا", lon: 30.94, lat: 30.68 },
  newcairo: { ar: "التجمع الخامس", lon: 31.47, lat: 30.03 },
  zayed: { ar: "الشيخ زايد", lon: 30.98, lat: 30.04 },
};

export type Media = {
  /** Path under /public, e.g. "/work/al-sayad/cover.webp" */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Optional short muted loop shown on hover / in the gallery */
  video?: string;
};

export type Brand = {
  slug: string;
  ar: string;
  en: string;
  what: string;
  /** "YYYY-MM": when the brand joined Dragon */
  since: string;
  cities: CityKey[];
  /** Branch count per city where the public page lists several */
  branches?: Partial<Record<CityKey, number>>;
  platform: "Facebook" | "TikTok";
  url?: string;
  featured?: boolean;
  /** Food & drink, or another category */
  food: boolean;
  /** Short intro for case-study pages, from the brand's own public page */
  intro?: string;
  /** Their own line, quoted from their page */
  motto?: string;
  /** What Dragon did for them — fill from Dragon, shown only when present */
  services?: string[];
  media?: Media[];
  /** Their logo (profile picture from their public page), under /public/clients */
  logo?: string;
  /** Brand colours taken from the logo, used on the case panels */
  color?: { bg: string; fg: string; accent: string };
  /** Followers on their main page today, read from the public page */
  audience?: { n: number; platform: "Facebook" | "TikTok"; asOf: string; likes?: number };
  /**
   * Where the brand was when Dragon started. Only from Dragon's own records
   * (Meta Business Suite, old files). Never estimate these.
   */
  then?: { followers?: number; logo?: string; branches?: number };
  /**
   * The page's profile picture in the month Dragon started (from the page's
   * public "Profile pictures" album) and the month it went up.
   */
  thenLogo?: { src: string; date: string };
  /**
   * Where the brand started with Dragon and where it is today, in Dragon's
   * own words (told to us on 2026-12-09; exact facts to follow from Dragon).
   */
  journey?: { then: { label: string; value: string }; now: { label: string; value: string } };
  /**
   * Their reels grid on 2026-12-09: how many reels we counted, their views
   * added up (floored to the million), how many passed 100K / 1M, the best one.
   */
  reelStats?: { n: number; views?: number; over100k?: number; over1m?: number; top: number };
};

export const brands: Brand[] = [
  {
    slug: "al-sayad",
    journey: { then: { label: "عملناله", value: "براند جديد كامل" }, now: { label: "النهارده", value: "٤ فروع" } },
    logo: "/clients/al-sayad.webp",
    audience: { n: 160961, platform: "Facebook", asOf: "2026-12" },
    color: { bg: "#021f32", fg: "#f3e6c8", accent: "#c8a25c" },
    thenLogo: { src: "/clients/then/al-sayad-2022.webp", date: "2022-07" },
    reelStats: { n: 40, views: 4_000_000, over100k: 15, top: 395_000 },
    ar: "حلواني الصياد",
    en: "Al Sayad",
    what: "حلويات شرقي وغربي",
    since: "2022-06",
    cities: ["mahalla", "mansoura"],
    branches: { mahalla: 3, mansoura: 1 },
    platform: "Facebook",
    url: "https://www.facebook.com/share/1KDHKaZVJY/",
    featured: true,
    food: true,
    intro:
      "حلواني من سنة ١٩٤٥، شرقي وغربي. تلات فروع في المحلة وفرع في المنصورة قدام نادي جزيرة الورد. أول براند اشتغل مع Dragon، من صيف ٢٠٢٢.",
    motto: "خبرة في صناعة أجود الحلويات الشرقية والغربية منذ ١٩٤٥",
  },
  {
    slug: "hamour",
    reelStats: { n: 30, views: 310_000, top: 76_000 },
    logo: "/clients/hamour.webp",
    audience: { n: 127458, platform: "Facebook", asOf: "2026-12" },
    ar: "أسماك هامور",
    en: "Hamour",
    what: "أسماك ومأكولات بحرية",
    since: "2023-04",
    cities: ["mahalla"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1AGBLYMopj/",
    food: true,
  },
  {
    slug: "crepe-and-waffle",
    journey: { then: { label: "عملناله", value: "البراندنج" }, now: { label: "النهارده", value: "٧ فروع في ٥ مدن" } },
    logo: "/clients/crepe-and-waffle.webp",
    audience: { n: 265787, platform: "Facebook", asOf: "2026-12" },
    color: { bg: "#007a5c", fg: "#ffffff", accent: "#ffe27a" },
    thenLogo: { src: "/clients/then/crepe-and-waffle-2023.webp", date: "2022-12" },
    reelStats: { n: 30, views: 8_000_000, over100k: 11, over1m: 2, top: 1_400_000 },
    ar: "كريب أند وافل",
    en: "Crepe & Waffle",
    what: "كريب ووافل",
    since: "2023-06",
    cities: ["tanta", "zagazig", "mahalla", "newcairo", "zayed"],
    branches: { tanta: 3, zagazig: 1, mahalla: 1, newcairo: 1, zayed: 1 },
    platform: "Facebook",
    url: "https://www.facebook.com/share/1DzfmyayRc/",
    featured: true,
    food: true,
    intro:
      "كريب ووافل بفروع في طنطا (ش الجيش وش سعيد وش النادي)، والزقازيق، والمحلة، والتجمع الخامس، وآخرهم في الشيخ زايد (The Isle Mall) في أغسطس ٢٠٢٦. صفحتهم موثّقة على فيسبوك، ومع Dragon من يونيو ٢٠٢٣.",
  },
  {
    slug: "pochinki",
    reelStats: { n: 30, views: 3_000_000, over100k: 10, top: 531_000 },
    logo: "/clients/pochinki.webp",
    audience: { n: 100989, platform: "Facebook", asOf: "2026-12" },
    ar: "بوشنكي",
    en: "Pochinki",
    what: "فاست فود",
    since: "2023-10",
    cities: ["shibin", "benha"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1ACAEfDsd6/",
    food: true,
  },
  {
    slug: "ben-istanbul",
    journey: { then: { label: "بدأ معانا", value: "بفرع واحد" }, now: { label: "النهارده", value: "٥ فروع" } },
    logo: "/clients/ben-istanbul.webp",
    audience: { n: 33364, platform: "Facebook", asOf: "2026-12" },
    color: { bg: "#b89f81", fg: "#2a1214", accent: "#6e2f33" },
    thenLogo: { src: "/clients/then/ben-istanbul-2024.webp", date: "2023-06" },
    reelStats: { n: 30, views: 6_000_000, over100k: 21, over1m: 1, top: 1_000_000 },
    ar: "بن اسطنبول",
    en: "Istanbul Coffee",
    what: "محمصة بن وكافيه",
    since: "2024-03",
    cities: ["tanta", "mahalla"],
    branches: { tanta: 2, mahalla: 3 },
    platform: "Facebook",
    url: "https://www.facebook.com/share/1FcxgepeXh/",
    featured: true,
    food: true,
    intro:
      "محمصة بن وكافيه بدأت في طنطا. النهارده ٥ فروع: اتنين في طنطا وتلاتة في المحلة، آخرهم في شارع البحر اتفتح في نوفمبر ٢٠٢٦. شعارهم «قهوة لا تُنسى». مع Dragon من مارس ٢٠٢٤.",
    motto: "قهوة لا تُنسى",
  },
  {
    slug: "toma",
    journey: { then: { label: "بدأ معانا", value: "من الصفر" }, now: { label: "النهارده", value: "٢٨٢ ألف متابع" } },
    logo: "/clients/toma.webp",
    audience: { n: 282000, platform: "TikTok", asOf: "2026-12", likes: 1400000 },
    color: { bg: "#3f1a52", fg: "#ffffff", accent: "#9ccc4a" },
    reelStats: { n: 177, over1m: 8, top: 2_500_000 },
    ar: "تومة",
    en: "Toma",
    what: "كشري",
    since: "2024-06",
    cities: [],
    platform: "TikTok",
    url: "https://www.tiktok.com/@tomaegypt",
    featured: true,
    food: true,
    intro:
      "سلسلة مطاعم بتقدّم الكشري المصري بشكل كلاس وجودة عالية. نجوميتهم على تيك توك، ومع Dragon من يونيو ٢٠٢٤.",
    motto: "الكشري المصري بشكل كلاس",
  },
  {
    slug: "abu-hassan",
    reelStats: { n: 30, views: 1_500_000, over100k: 6, top: 288_000 },
    logo: "/clients/abu-hassan.webp",
    audience: { n: 33863, platform: "Facebook", asOf: "2026-12" },
    ar: "شاورما أبو حسن",
    en: "Shawarma Abu Hassan",
    what: "شاورما لبناني ومكسيكي",
    since: "2025-03",
    cities: ["mahalla"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1bQ2ESQKHM/",
    food: true,
  },
  {
    slug: "broast-el-molouk",
    reelStats: { n: 30, views: 500_000, over100k: 1, top: 126_000 },
    logo: "/clients/broast-el-molouk.webp",
    audience: { n: 38150, platform: "Facebook", asOf: "2026-12" },
    ar: "بروست الملوك",
    en: "Broast El Molouk",
    what: "فرايد تشيكن",
    since: "2025-03",
    cities: ["tala"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1CnLto8PxX/",
    food: true,
  },
  {
    slug: "dozen",
    reelStats: { n: 0, top: 293_000 },
    logo: "/clients/dozen.webp",
    audience: { n: 14323, platform: "Facebook", asOf: "2026-12" },
    ar: "دوزين",
    en: "Dozen",
    what: "شاورما مصري",
    since: "2026-03",
    cities: ["mahalla"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1A53cafJfL/",
    food: true,
  },
  {
    slug: "karam-el-souri",
    reelStats: { n: 0, top: 242_000 },
    logo: "/clients/karam-el-souri.webp",
    audience: { n: 23000, platform: "Facebook", asOf: "2026-12" },
    ar: "كرم السوري",
    en: "Karam El Souri",
    what: "أكل سوري",
    since: "2026-05",
    cities: ["mahalla"],
    branches: { mahalla: 2 },
    platform: "Facebook",
    url: "https://www.facebook.com/share/19zbebwctY/",
    food: true,
  },
  {
    slug: "mova",
    reelStats: { n: 0, top: 43_000 },
    logo: "/clients/mova.webp",
    audience: { n: 54, platform: "Facebook", asOf: "2026-12" },
    ar: "موڤا",
    en: "Mova for Men",
    what: "ملابس رجالي أونلاين",
    since: "2026-11",
    cities: [],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1dVqJ76nb8/",
    food: false,
  },
  {
    slug: "omda",
    logo: "/clients/omda.webp",
    audience: { n: 183, platform: "Facebook", asOf: "2026-12" },
    ar: "عمده",
    en: "Omda",
    what: "مأكولات بحرية",
    since: "2026-11",
    cities: ["mahalla"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1HoJyvqKWU/",
    food: true,
  },
  {
    slug: "korven",
    reelStats: { n: 0, top: 329_000 },
    logo: "/clients/korven.webp",
    audience: { n: 2900, platform: "Facebook", asOf: "2026-12" },
    ar: "كورڤن",
    en: "Korven",
    what: "عناية وحلاقة رجالي",
    since: "2026-11",
    cities: ["mahalla"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1AABxVmuzg/",
    food: false,
  },
  {
    slug: "cono",
    logo: "/clients/cono.webp",
    ar: "كونو",
    en: "Cono",
    what: "مطعم",
    since: "2026-11",
    cities: [],
    platform: "Facebook",
    // facebook.com/cono.restaurant is closed to signed-out visitors; its numbers and videos come from Dragon.
    food: true,
  },
  {
    slug: "barqouqa",
    logo: "/clients/barqouqa.webp",
    audience: { n: 31000, platform: "Facebook", asOf: "2026-12" },
    ar: "برقوقة",
    en: "Barqouqa",
    what: "أكل سعودي تيك أواي",
    since: "2026-12",
    cities: ["tanta"],
    platform: "Facebook",
    url: "https://www.facebook.com/share/1N7o6jB9A9/",
    food: true,
  },
];

export const featured = brands.filter((b) => b.featured);

/** Every brand with a public page gets its own results page on the site. */
export const hasPage = (b: Brand) => Boolean(b.url && b.audience);
export const withPages = brands.filter(hasPage);
export const others = brands.filter((b) => !b.featured);

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}

/** Number of brands with at least one branch in each city. */
export function brandsPerCity(list: Brand[] = brands): Record<CityKey, number> {
  const out = Object.fromEntries(Object.keys(cities).map((k) => [k, 0])) as Record<CityKey, number>;
  for (const b of list) for (const c of b.cities) out[c] += 1;
  return out;
}

/** Branches in each city (from each brand's public page; 1 where none is listed). */
export function branchesPerCity(list: Brand[] = brands): Record<CityKey, number> {
  const out = Object.fromEntries(Object.keys(cities).map((k) => [k, 0])) as Record<CityKey, number>;
  for (const b of list) for (const c of b.cities) out[c] += b.branches?.[c] ?? 1;
  return out;
}

/** Followers across all client pages today (Facebook + TikTok). */
export const totalAudience = brands.reduce((t, b) => t + (b.audience?.n ?? 0), 0);

export const stats = {
  brands: brands.length,
  cities: Object.values(brandsPerCity()).filter(Boolean).length,
  firstYear: Number(brands[0].since.slice(0, 4)),
  mahalla: brandsPerCity().mahalla,
};
