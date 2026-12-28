import "server-only";
import { isMp4, MAX_VIDEO } from "./media";

/** Reads a public Facebook video from its link: the file, the cover, the words
    and the counts Facebook shows to anyone. */
const okHost = (u: URL) => u.protocol === "https:" && /(^|\.)(facebook\.com|fb\.watch)$/.test(u.hostname);
const okFile = (u: URL) => u.protocol === "https:" && /(^|\.)fbcdn\.net$/.test(u.hostname);

const wait = (ms: number) => ({ signal: AbortSignal.timeout(ms) });

async function resolve(link: string): Promise<string | null> {
  let u: URL;
  try {
    u = new URL(link.trim());
  } catch {
    return null;
  }
  for (let i = 0; i < 6; i++) {
    if (!okHost(u)) return null;
    const m = /\/(?:reel|videos)\/(?:[^/?]+\/)?(\d{8,20})|[?&]v=(\d{8,20})/.exec(u.href);
    if (m) return m[1] ?? m[2];
    const r = await fetch(u, { redirect: "manual", ...wait(15000) });
    const to = r.headers.get("location");
    if (!to) return null;
    u = new URL(to, u);
  }
  return null;
}

async function file(url: string, max: number): Promise<Buffer | null> {
  const u = new URL(url);
  if (!okFile(u)) return null;
  const r = await fetch(u, { redirect: "error", ...wait(90000) });
  if (!r.ok || !r.body || Number(r.headers.get("content-length") ?? 0) > max) return null;
  const parts: Uint8Array[] = [];
  let n = 0;
  for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) {
    n += c.length;
    if (n > max) return null;
    parts.push(c);
  }
  return Buffer.concat(parts);
}

const unhtml = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** "٢٫٥ ألف تفاعل" / "2.5K reactions" → 2500 */
function count(text: string, words: string): number | undefined {
  const t = text.replace(/[\u200e\u200f]/g, "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/٫/g, ".");
  const m = new RegExp(`([\\d.,]+)\\s*(ألف|مليون|K|M)?\\s*(?:${words})`, "i").exec(t);
  if (!m) return undefined;
  const n = parseFloat(m[1].replace(/,/g, "")) * ({ ألف: 1e3, k: 1e3, مليون: 1e6, m: 1e6 }[(m[2] ?? "").toLowerCase()] ?? 1);
  return Number.isFinite(n) ? Math.round(n) : undefined;
}

export async function readFacebook(link: string) {
  const id = await resolve(link);
  if (!id) return { error: "اللينك ده مش لينك فيديو على فيسبوك." } as const;
  const url = `https://www.facebook.com/reel/${id}/`;
  const [embed, page] = await Promise.all([
    fetch(`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}`, wait(25000)).then((r) => r.text()),
    fetch(url, wait(25000)).then((r) => r.text()),
  ]);
  const src = (k: string): string | null => {
    const m = new RegExp(`"${k}":("https:[^"]+")`).exec(embed);
    return m ? JSON.parse(m[1]) : null;
  };
  const og = (p: string) => unhtml(new RegExp(`<meta property="og:${p}" content="([^"]*)"`).exec(page)?.[1] ?? "");
  const hd = src("hd_src");
  const sd = src("sd_src");
  // the sharp copy when it is light enough for a phone
  const video = (hd && (await file(hd, 3.5 * 1024 * 1024))) || (sd && (await file(sd, MAX_VIDEO))) || (hd && (await file(hd, MAX_VIDEO))) || null;
  const image = og("image");
  const cover = image ? await file(image, 12 * 1024 * 1024).catch(() => null) : null;
  if (!video || !isMp4(video) || !cover) return { error: "فيسبوك مش سامح ناخد الفيديو ده من اللينك. نزّله وارفعه كملف." } as const;
  const title = og("title");
  const [stats, ...rest] = title.split(" | ");
  const words = (rest.length ? rest[0] : og("description")).trim().split("\n")[0].slice(0, 160);
  return {
    id,
    url,
    video,
    cover,
    caption: words,
    views: count(stats, "مشاهدة|views"),
    likes: count(stats, "تفاعل|reactions?"),
    comments: count(stats, "تعليق|comments?"),
    shares: count(stats, "مشاركة|shares?"),
  } as const;
}
