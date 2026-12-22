/**
 * Videos Dragon made for its clients, from the brands' public pages
 * (each Facebook caption ends with "SMM: Dragon Marketing Agency").
 * Numbers are what the page showed on 2026-12-09: views from the reels grid,
 * reactions / comments / shares from the reel itself. Never round up.
 */
export type Reel = {
  id: string;
  brand: string; // brand slug
  platform: "Facebook" | "TikTok";
  url: string;
  /** 540px-wide H.264 under /public/reels, poster next to it */
  src: string;
  poster: string;
  date: string; // YYYY-MM-DD
  /** Seconds */
  dur: number;
  views: number;
  likes?: number; // reactions on Facebook, likes on TikTok
  comments?: number;
  shares?: number;
  /** What the video is, in a few words (ours) */
  title: string;
  /** Their caption's first line, quoted */
  caption: string;
  /** A trend or sound the video rode, if the caption names one */
  /**
   * top: the most-watched; offer: a deal that asked people to comment
   * ("كومنت ونبعتلك التفاصيل"); opening: a new branch.
   */
  kind: "top" | "offer" | "opening";
};

const fb = (id: string) => `https://www.facebook.com/reel/${id}/`;
const files = (id: string) => ({ src: `/reels/${id}.mp4`, poster: `/reels/${id}.webp` });

/** A Facebook reel: views from the reels grid, the rest from the reel page. */
function fbReel(
  id: string,
  brand: string,
  date: string,
  dur: number,
  views: number,
  likes: number,
  comments: number | undefined,
  shares: number | undefined,
  title: string,
  caption: string,
  kind: Reel["kind"],
): Reel {
  return { id, brand, platform: "Facebook", url: fb(id), ...files(id), date, dur, views, likes, comments, shares, title, caption, kind };
}

export const reels: Reel[] = [
  // The most-watched video on each featured brand's page
  {
    id: "7473607286259338514",
    brand: "toma",
    platform: "TikTok",
    url: "https://www.tiktok.com/@tomaegypt/video/7473607286259338514",
    ...files("7473607286259338514"),
    date: "2025-02-20",
    dur: 18,
    views: 2_500_000,
    likes: 54_500,
    comments: 2_205,
    shares: 18_000,
    title: "عرض الدويتو: ٢ كشري بأقل من ١٠٠ جنيه",
    caption: "باقل من ١٠٠ج بس 😱🔥",
    kind: "top",
  },
  {
    id: "1650545943307817",
    brand: "crepe-and-waffle",
    platform: "Facebook",
    url: fb("1650545943307817"),
    ...files("1650545943307817"),
    date: "2026-09-15",
    dur: 27,
    views: 1_400_000,
    likes: 572,
    comments: 170,
    shares: 2,
    title: "قضمة واحدة",
    caption: "One bite. Instant mood boost. 🌟😋",
    kind: "top",
  },
  {
    id: "1029437526796172",
    brand: "ben-istanbul",
    platform: "Facebook",
    url: fb("1029437526796172"),
    ...files("1029437526796172"),
    date: "2026-09-09",
    dur: 26,
    views: 1_000_000,
    likes: 692,
    comments: 334,
    shares: 11,
    title: "قهوة كوستاريكي",
    caption: "قهوة كوستاريكي … مش قهوه عاديه ☕",
    kind: "top",
  },
  {
    id: "2630303137409479",
    brand: "al-sayad",
    platform: "Facebook",
    url: fb("2630303137409479"),
    ...files("2630303137409479"),
    date: "2026-11-08",
    dur: 19,
    views: 395_000,
    likes: 1_744,
    comments: 2_934,
    shares: 7,
    title: "منيو الشتا رجع",
    caption: "منيو الشتا رجع خلاص! 😍🔥",
    kind: "top",
  },

  // Openings
  {
    id: "896267946879113",
    brand: "ben-istanbul",
    platform: "Facebook",
    url: fb("896267946879113"),
    ...files("896267946879113"),
    date: "2026-11-30",
    dur: 78,
    views: 334_000,
    likes: 503,
    comments: 189,
    shares: 3,
    title: "افتتاح الفرع الخامس، المحلة",
    caption: "الافتتاح الاقوى والاكبر في تاريخ بن اسطنبول 🚨🔥",
    kind: "opening",
  },
  {
    id: "1081436184515030",
    brand: "al-sayad",
    platform: "Facebook",
    url: fb("1081436184515030"),
    ...files("1081436184515030"),
    date: "2026-09-22",
    dur: 70,
    views: 355_000,
    likes: 1_958,
    comments: 355,
    shares: 22,
    title: "التشويقة قبل فرع شكري القوتلي",
    caption: "عرفت ايه اللي هيحصل يوم الاثنين الجاي؟ 😱",
    kind: "opening",
  },
  {
    id: "1626389309201425",
    brand: "al-sayad",
    platform: "Facebook",
    url: fb("1626389309201425"),
    ...files("1626389309201425"),
    date: "2026-09-23",
    dur: 78,
    views: 291_000,
    likes: 1_327,
    comments: 1_161,
    shares: 14,
    title: "افتتاح فرع شكري القوتلي، المحلة",
    caption: "خصم ٢٥٪ وهدايا كتير بمناسبة افتتاح فرع شكري القوتلي 🔥",
    kind: "opening",
  },
  {
    id: "4402424479997843",
    brand: "crepe-and-waffle",
    platform: "Facebook",
    url: fb("4402424479997843"),
    ...files("4402424479997843"),
    date: "2026-08-20",
    dur: 35,
    views: 477_000,
    likes: 40,
    comments: 11,
    shares: 4,
    title: "افتتاح فرع الشيخ زايد",
    caption: "Crepe & Waffle is officially in Sheikh Zayed ✨",
    kind: "opening",
  },

  // More from every brand (reels grids and reel pages on 2026-12-09)
  fbReel("1792196715529392", "crepe-and-waffle", "2026-09-11", 10, 1_300_000, 784, 161, 5, "لحظة لذيذة", "Caught in the middle of a very delicious moment. ✨😋", "top"),
  fbReel("1354740049942559", "crepe-and-waffle", "2026-06-26", 17, 983_000, 1_342, 720, 10, "كريب الستيك", "Craving something unforgettable?", "top"),
  fbReel("900458786111331", "ben-istanbul", "2026-08-22", 26, 468_000, 291, 181, 4, "نسكافيه بن اسطنبول", "لو بتحب المذاق الغني والجودة العالية، نسكافيه من بن إسطنبول هو اختيارك المثالي ☕✨", "top"),
  fbReel("1694157434998517", "ben-istanbul", "2026-08-16", 62, 428_000, 1_612, 352, 9, "تحويجة لكل ذوق", "كل مشكلة وليها حل مع بن إسطنبول ☕✨", "top"),
  fbReel("1895555215128219", "al-sayad", "2026-11-24", 17, 298_000, 1_220, 2_370, 5, "مشكل قشطات، العرض الأكثر طلبًا", "من حقك تعرف ليه العرض ده الاكثر طلبا بسبب سعره وحجمه وطعمه 🔥⚠️", "offer"),
  {
    id: "7495426652420328712",
    brand: "toma",
    platform: "TikTok",
    url: "https://www.tiktok.com/@tomaegypt/video/7495426652420328712",
    ...files("7495426652420328712"),
    date: "2025-04-20",
    dur: 21,
    views: 2_100_000,
    likes: 33_400,
    comments: 763,
    shares: 4_740,
    title: "وجبة شم النسيم لاتنين بأقل من ١٠٠ جنيه",
    caption: "اعمله منشن بسرعه 😂♥️",
    kind: "offer",
  },
  {
    id: "7513987603142610194",
    brand: "toma",
    platform: "TikTok",
    url: "https://www.tiktok.com/@tomaegypt/video/7513987603142610194",
    ...files("7513987603142610194"),
    date: "2025-06-09",
    dur: 14,
    views: 2_100_000,
    likes: 28_600,
    comments: 990,
    shares: 5_427,
    title: "منشنله حالا",
    caption: "منشنله حالا 😂♥️",
    kind: "top",
  },
  fbReel("1587800766198410", "pochinki", "2026-06-30", 34, 531_000, 573, 187, 6, "بوكس الميني كريب، ٦ أنواع", "البوكس المثالي لانفصام الشخصية 👥🍱", "top"),
  fbReel("1433042295028407", "pochinki", "2026-03-18", 11, 404_000, 1_378, 2_072, 5, "كريبات العيد لبنها وشبين", "اقوي كريبات في مصر بمناسبه العييد⚠️🔥", "offer"),
  fbReel("2097989247821286", "pochinki", "2026-08-09", 18, 348_000, 330, 109, 4, "كريب الجمبري الجديد", "كريب الجمبري الجديد ده مش هتلاقيه في حته تانية 😎✋", "top"),
  fbReel("1407097418295054", "dozen", "2026-10-04", 109, 293_000, 533, 253, 4, "منيو دوزين: شاورما ومكسات", "منيو كبير باسعار خطيره 😎", "top"),
  fbReel("2147859346133387", "dozen", "2026-09-03", 13, 94_000, 197, 233, 1, "الفاير بوكس", "كالعادة اي حد بيسألك هتطلب اي 😉 الاجابه دايما : فاير بوكس من دوزين 😎🔥", "offer"),
  fbReel("1048541640854962", "dozen", "2026-07-04", 12, 64_000, 358, 586, 1, "بوكس الاحتفال بفوز مصر", "اطلب بوكس او جي تشيكن انت وصاحبك عشان تحتفل بفوز مصر بضمير 😉❤️", "offer"),
  fbReel("944205288041068", "karam-el-souri", "2026-09-02", 17, 242_000, 417, 497, 5, "كل ده بأقل من ٢٠٠ جنيه", "كل ده بأقل من ٢٠٠ جنيه بس من كرم السوري 🚨🔥🔥", "top"),
  fbReel("1249214823827047", "karam-el-souri", "2026-07-01", 10, 146_000, 783, 1_534, 1, "وجبة بأقل من ١٠٠ جنيه", "كل اللي انت شايفه دا بأقل من ١٠٠ جنيه 🚨🔥", "offer"),
  fbReel("1640227960844391", "karam-el-souri", "2026-10-08", 21, 145_000, 217, 359, 0, "عرض لفترة محدودة", "ايوة بجد زي ما سمعت كده 😉🔥🔥 لفتره محدوده جدااا من كرم السوري", "offer"),
  fbReel("2276962093128965", "abu-hassan", "2026-08-22", 14, 288_000, 687, 655, 7, "عروض الافتتاح", "بسعر ما يتفوتش وقرمشه ما تتقاومش من ابو حسن 😉🔥🔥", "opening"),
  fbReel("1043661274805431", "abu-hassan", "2026-07-12", 12, 138_000, 801, 975, 1, "هدية أبو حسن", "الحق هدية ابوحسن 🚨🔥🔥 ولفتره محدوده جدااا", "offer"),
  fbReel("1750471286062198", "abu-hassan", "2026-09-30", 12, 183_000, 387, 945, 1, "عرض ٣ أيام بس", "لمده ٣ ايام فقط من ابوحسن 🚨🔥🔥", "offer"),
  fbReel("1450283906698847", "broast-el-molouk", "2026-11-27", 49, 126_000, 953, 1_060, 2, "عروض آخر نوفمبر", "نوفمبر ملك العروض هنودعه بأكبر عروض من بروست الملوك 🔥🔥🔥", "offer"),
  fbReel("1082121657538054", "broast-el-molouk", "2026-08-21", 43, 29_000, 118, 124, 2, "وجبة الويك إند", "الوجبه ديه دلوعة الويك آند بسعر جامد جدا جدا 🔥🔥🔥", "offer"),
  fbReel("1171014895463860", "broast-el-molouk", "2026-12-01", 54, 24_000, 114, 106, 1, "الفرخة الكاملة", "العلم الحقيقي للمه في تالا وصل 🚨🔥🔥 الفرخه الكامله بسعر خطير ⚠", "offer"),
  fbReel("1790545158874447", "hamour", "2026-11-15", 17, 76_000, 509, 1_003, 18, "صينية العمدة: فيليه وجمبري", "ازاي الصينيه دي بالسعر ده 😱😱", "top"),
  fbReel("2130268697862290", "hamour", "2026-11-28", 23, 73_000, 402, 1_079, 7, "منتجات عمده جاهزة للتسوية", "متوفر لدينا الان منتجات عمده للمؤكولات البحريه 🚨🔥🔥", "offer"),
  fbReel("1719812856154423", "hamour", "2026-12-07", 27, 22_000, 195, 379, 3, "صينية التوفير", "بسعر اقتصادي ولفتره محدوده 🔥⚠️", "offer"),
  fbReel("2599670277180448", "korven", "2026-11-22", 14, 329_000, 737, 226, 10, "حمو بيكا في افتتاح كورڤن", "اقوي افتتاح ف المحله ولاول مره🔥🔥 النجم حمو بيكا في كورفين يوم 23/12✨", "opening"),
  fbReel("2667987386981514", "korven", "2026-12-04", 26, 266_000, 1_085, 175, 10, "التشويقة لليلة الافتتاح", "استعدوا لليلة عمرها ما هتتكرر في المحله الكبري 🔥🔥🔥", "opening"),
  fbReel("1472409478170943", "mova", "2026-11-18", 37, 43_000, 58, 19, 0, "الكوليكشن الجديد", "New collection is here! It's time to upgrade your style and make every look count 🤍", "top"),
  fbReel("1664554951876412", "omda", "2026-11-26", 23, 756, 7, 38, 0, "سي فود كل يوم", "بأسعارهم الخطيرة هنأكلك سي فود كل يوم ⚠🔥🔥", "offer"),
];

const byViews = (a: Reel, b: Reel) => b.views - a.views;
const byComments = (a: Reel, b: Reel) => (b.comments ?? 0) - (a.comments ?? 0);

/** One per brand: its most-watched video, then by views. Pages that just opened wait until a video passes 10K. */
export const topReels = Object.values(
  reels.reduce<Record<string, Reel>>((m, r) => {
    if (!m[r.brand] || r.views > m[r.brand].views) m[r.brand] = r;
    return m;
  }, {}),
)
  .filter((r) => r.views >= 10_000)
  .sort(byViews);

/** Deals that brought the most comments ("comment and we'll send the price"). */
export const offers = reels.filter((r) => r.kind === "offer" && (r.comments ?? 0) >= 900).sort(byComments);

export const openings = reels.filter((r) => r.kind === "opening").sort(byViews);

export function reelsFor(brand: string) {
  return reels.filter((r) => r.brand === brand).sort(byViews);
}
