"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { brands } from "@/lib/brands";
import { META_ID, readContent, TAG, TIKTOK_ID } from "@/lib/content";
import { inRow, rowOrder, type HomeTab, type Reel } from "@/lib/reels";
import { changePassword, requireAdmin, signIn, signOut } from "@/lib/server/auth";
import { readFacebook } from "@/lib/server/facebook";
import { isMp4, isOurs, localMedia, LOCAL_DIR, MAX_VIDEO, mediaReady, newId, removeFiles, save, saveCover } from "@/lib/server/media";
import { del, get, merge, set } from "@/lib/server/store";
import { open } from "node:fs/promises";
import path from "node:path";

type Said = { error?: string; ok?: string };

const ID = /^[\w-]{1,64}$/;
const isBrand = (s: unknown): s is string => brands.some((b) => b.slug === s);
const text = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const whole = (v: unknown) => {
  const n = Number(v);
  return v === null || v === "" || !Number.isFinite(n) || n < 0 || n > 1e10 ? null : Math.round(n);
};

export async function login(_: Said, f: FormData): Promise<Said> {
  const error = await signIn(String(f.get("password") ?? ""));
  if (error) return { error };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function newPassword(_: Said, f: FormData): Promise<Said> {
  await requireAdmin();
  const error = await changePassword(String(f.get("current") ?? ""), String(f.get("next") ?? ""), String(f.get("again") ?? ""));
  return error ? { error } : { ok: "كلمة السر اتغيّرت." };
}

export async function savePixels(_: Said, f: FormData): Promise<Said> {
  await requireAdmin();
  const read = (k: string, up = false) => [...new Set(String(f.get(k) ?? "").split(/[\s,]+/).filter(Boolean).map((x) => (up ? x.toUpperCase() : x)))];
  const metaPixels = read("meta");
  const tiktokPixels = read("tiktok", true);
  if (metaPixels.length > 5 || tiktokPixels.length > 5) return { error: "أقصى عدد ٥ من كل نوع." };
  const bad = metaPixels.find((x) => !META_ID.test(x)) ?? tiktokPixels.find((x) => !TIKTOK_ID.test(x));
  if (bad) return { error: `الكود ده مش مظبوط: ${bad.slice(0, 40)}` };
  await set("settings", { metaPixels, tiktokPixels });
  updateTag(TAG);
  return { ok: "اتحفظ." };
}

export type VideoPatch = Partial<{ title: string; note: string; views: number | null; hero: boolean; page: Reel["page"]; home: HomeTab[]; brand: string; first: boolean; back: boolean | "first"; backFrom: number }>;

export async function editVideo(id: string, p: VideoPatch): Promise<Said> {
  await requireAdmin();
  if (!ID.test(id)) return { error: "الفيديو مش موجود." };
  const all = (await readContent()).reels;
  const v = all.find((r) => r.id === id);
  if (!v) return { error: "الفيديو مش موجود." };
  const out: Record<string, unknown> = {};
  if (p.title !== undefined) {
    out.title = text(p.title, 80);
    if (!out.title) return { error: "اكتب اسم للفيديو." };
  }
  if (p.note !== undefined) out.note = text(p.note, 60);
  if (p.views !== undefined) out.views = whole(p.views);
  if (p.hero !== undefined) out.hero = p.hero === true;
  if (p.page !== undefined) {
    const page = (["best", "top", "both"] as const).find((x) => x === p.page) ?? "";
    out.page = page;
    // leaving a row gives up its place there
    if (!inRow({ ...v, page }, "best")) out.pageOrder = null;
    if (!inRow({ ...v, page }, "top")) out.topOrder = null;
  }
  if (p.home !== undefined) out.home = (["top", "offers", "openings"] as const).filter((t) => Array.isArray(p.home) && p.home.includes(t));
  if (p.brand !== undefined && isBrand(p.brand)) out.brand = p.brand;
  if (p.back !== undefined) {
    const at = all.filter((r) => r.brand === v.brand && r.back != null).map((r) => r.back!);
    out.back = p.back === "first" ? Math.min(0, ...at) - 1 : p.back === true ? Math.max(-1, ...at) + 1 : null;
  }
  if (p.backFrom !== undefined) out.backFrom = Math.min(whole(p.backFrom) ?? 0, 600);
  if (p.first) out.order = Math.min(0, ...all.map((r) => r.order)) - 1;
  await merge(`video:${id}`, out);
  updateTag(TAG);
  return { ok: "اتحفظ" };
}

/** The whole of one row on a brand's page, in its new order */
export async function arrange(brand: string, row: "best" | "top" | "photos", ids: string[]): Promise<Said> {
  await requireAdmin();
  if (!isBrand(brand) || !Array.isArray(ids) || ids.length > 300) return { error: "الترتيب متحفظش." };
  const { reels, photos } = await readContent();
  const here = new Set(row === "photos" ? photos.filter((x) => x.brand === brand).map((x) => x.id) : reels.filter((r) => r.brand === brand && inRow(r, row)).map((r) => r.id));
  const list = [...new Set(ids)].filter((id) => here.has(id));
  await Promise.all(list.map((id, i) => merge(row === "photos" ? `photo:${id}` : `video:${id}`, row === "photos" ? { order: i } : { [rowOrder(row)]: i })));
  updateTag(TAG);
  return { ok: "الترتيب اتحفظ" };
}

export async function deleteVideo(id: string): Promise<Said> {
  await requireAdmin();
  if (!ID.test(id)) return { error: "الفيديو مش موجود." };
  const row = await get<Partial<Reel>>(`video:${id}`);
  if (row?.src) {
    await removeFiles([row.src, row.poster, row.thumb]);
    await del(`video:${id}`);
  } else await set(`video:${id}`, { deleted: true });
  updateTag(TAG);
  return { ok: "اتشال" };
}

export async function editPhoto(id: string, p: { alt?: string; show?: boolean; first?: boolean }): Promise<Said> {
  await requireAdmin();
  const all = (await readContent()).photos;
  if (!ID.test(id) || !all.some((x) => x.id === id)) return { error: "الصورة مش موجودة." };
  const out: Record<string, unknown> = {};
  if (p.alt !== undefined) out.alt = text(p.alt, 80);
  if (p.show !== undefined) out.show = p.show === true;
  if (p.first) out.order = Math.min(0, ...all.map((x) => x.order)) - 1;
  await merge(`photo:${id}`, out);
  updateTag(TAG);
  return { ok: "اتحفظ" };
}

export async function deletePhoto(id: string): Promise<Said> {
  await requireAdmin();
  if (!ID.test(id)) return { error: "الصورة مش موجودة." };
  const row = await get<{ src?: string; small?: string }>(`photo:${id}`);
  if (row?.src) {
    await removeFiles([row.src, row.small]);
    await del(`photo:${id}`);
  } else await set(`photo:${id}`, { deleted: true });
  updateTag(TAG);
  return { ok: "اتشالت" };
}

/** One Facebook link → a video on the site */
export async function addLink(brand: string, link: string, page: "best" | "top"): Promise<Said> {
  await requireAdmin();
  if (!isBrand(brand)) return { error: "اختار البراند." };
  if (!mediaReady) return { error: "مكان حفظ الملفات لسه مش متظبط على Vercel." };
  try {
    const f = await readFacebook(String(link).slice(0, 600));
    if ("error" in f) return { error: f.error };
    const { reels } = await readContent();
    if (reels.some((r) => r.id === f.id)) return { error: "الفيديو ده موجود قبل كده." };
    const [src, cover] = await Promise.all([save(`videos/${f.id}.mp4`, f.video, "video/mp4"), saveCover(f.id, f.cover)]);
    await set(`video:${f.id}`, {
      brand,
      platform: "Facebook",
      url: f.url,
      src,
      ...cover,
      views: f.views,
      likes: f.likes,
      comments: f.comments,
      shares: f.shares,
      title: text(f.caption, 60) || "فيديو جديد",
      caption: f.caption,
      hero: false,
      page: page === "best" ? "best" : "top",
      home: [],
      order: 0,
    });
    updateTag(TAG);
    return { ok: "اتضاف" };
  } catch (e) {
    console.error("addLink", e);
    return { error: "حصلت مشكلة وإحنا بنجيب الفيديو. جرّب تاني أو ارفعه كملف." };
  }
}

async function firstBytes(src: string): Promise<{ head: Uint8Array; size: number }> {
  if (localMedia) {
    const h = await open(path.join(LOCAL_DIR, src.replace("/api/media/", "")));
    try {
      const b = Buffer.alloc(16);
      await h.read(b, 0, 16, 0);
      return { head: b, size: (await h.stat()).size };
    } finally {
      await h.close();
    }
  }
  const r = await fetch(src, { headers: { Range: "bytes=0-15" }, cache: "no-store" });
  return { head: new Uint8Array(await r.arrayBuffer()).slice(0, 16), size: Number(r.headers.get("content-range")?.split("/")[1] ?? 0) };
}

/** A video file already uploaded: checked, then listed */
export async function addUploaded(v: { brand: string; src: string; poster: string; thumb: string; dur: number; title: string; page: "best" | "top" }): Promise<Said> {
  await requireAdmin();
  if (!isBrand(v.brand)) return { error: "اختار البراند." };
  if (!isOurs(v.src, "videos") || !isOurs(v.poster, "covers") || !isOurs(v.thumb, "covers")) return { error: "الملف مش مظبوط." };
  const { head, size } = await firstBytes(v.src);
  if (!isMp4(head) || size > MAX_VIDEO) {
    await removeFiles([v.src, v.poster, v.thumb]);
    return { error: "الفيديو لازم يكون MP4 وأقل من ٦٠ ميجا." };
  }
  await set(`video:${newId()}`, {
    brand: v.brand,
    platform: "Facebook",
    src: v.src,
    poster: v.poster,
    thumb: v.thumb,
    dur: whole(v.dur) ?? undefined,
    title: text(v.title, 60) || "فيديو جديد",
    hero: false,
    page: v.page === "best" ? "best" : "top",
    home: [],
    order: 0,
  });
  updateTag(TAG);
  return { ok: "اتضاف" };
}
