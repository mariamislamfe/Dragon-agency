import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import videos from "@/content/videos.json";
import photos from "@/content/photos.json";
import { brands } from "./brands";
import { byRank, type Photo, type Reel } from "./reels";
import { list, storeReady } from "./server/store";

export const TAG = "content";
export type Settings = { metaPixels: string[]; tiktokPixels: string[] };
export type Content = { reels: Reel[]; photos: Photo[]; settings: Settings };

const env = (v: string | undefined, re: RegExp) => (v ?? "").split(",").map((s) => s.trim()).filter((s) => re.test(s)).slice(0, 5);
export const META_ID = /^\d{6,20}$/;
export const TIKTOK_ID = /^[A-Z0-9]{10,30}$/;

/** The built-in list with the dashboard's rows over it, by id. */
function lay<T extends { id: string; brand: string }>(seed: T[], rows: { key: string; value: unknown }[], prefix: string): T[] {
  const m = new Map(seed.map((x) => [x.id, x]));
  for (const r of rows) {
    if (!r.key.startsWith(prefix)) continue;
    const id = r.key.slice(prefix.length);
    const v = r.value as Partial<T> & { deleted?: boolean };
    if (v.deleted) m.delete(id);
    else if (m.has(id) || "src" in v) m.set(id, { ...m.get(id), ...v, id } as T);
  }
  return [...m.values()].filter((x) => brands.some((b) => b.slug === x.brand));
}

export async function readContent(): Promise<Content> {
  const rows = await list("video:", "photo:", "settings");
  const s = rows.find((r) => r.key === "settings")?.value as Partial<Settings> | undefined;
  return {
    reels: lay(videos as Reel[], rows, "video:").sort(byRank),
    photos: lay(photos as Photo[], rows, "photo:").sort((a, b) => a.order - b.order),
    settings: {
      metaPixels: s?.metaPixels ?? env(process.env.NEXT_PUBLIC_META_PIXEL_IDS, META_ID),
      tiktokPixels: s?.tiktokPixels ?? env(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_IDS, TIKTOK_ID),
    },
  };
}

const cached = unstable_cache(readContent, ["content-v1", process.env.VERCEL_DEPLOYMENT_ID ?? "local"], { tags: [TAG], revalidate: 86400 });

/** For the public pages: kept until the dashboard changes something. */
export const getContent = cache(async (): Promise<Content> => {
  if (!storeReady) return readContent();
  return cached();
});
