import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";
import { isLocal } from "./store";

export const MAX_VIDEO = 60 * 1024 * 1024;
export const MAX_IMAGE = 12 * 1024 * 1024;
const hasBlob = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const mediaReady = hasBlob || isLocal;
export const localMedia = !hasBlob && isLocal;
export const LOCAL_DIR = path.join(process.cwd(), ".data", "media");

export const newId = () => `u${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;

/** Our own files only: nothing from the browser may point elsewhere */
export const isOurs = (u: string, folder: string) =>
  new RegExp(`^(https://[a-z0-9]+\\.public\\.blob\\.vercel-storage\\.com|/api/media)/${folder}/[\\w-]+\\.(mp4|webp)$`, "i").test(u);

export async function save(name: string, body: Buffer, type: string): Promise<string> {
  if (hasBlob) return (await put(name, body, { access: "public", contentType: type, addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 31536000 })).url;
  if (!localMedia) throw new Error("no media store");
  const f = path.join(LOCAL_DIR, name);
  await mkdir(path.dirname(f), { recursive: true });
  await writeFile(f, body);
  return `/api/media/${name}`;
}

export async function removeFiles(urls: (string | undefined)[]) {
  const ours = urls.filter((u): u is string => !!u && (isOurs(u, "videos") || isOurs(u, "photos") || isOurs(u, "covers")));
  if (!ours.length) return;
  if (hasBlob) await del(ours.filter((u) => u.startsWith("https:")));
  else for (const u of ours) await rm(path.join(LOCAL_DIR, u.replace("/api/media/", "")), { force: true });
}

const open = async (b: Buffer) => {
  const m = await sharp(b, { limitInputPixels: 60_000_000 }).metadata();
  if (!["jpeg", "png", "webp", "avif", "heif"].includes(m.format ?? "")) throw new Error("not an image");
  return sharp(b, { limitInputPixels: 60_000_000 }).rotate();
};

export async function savePhoto(id: string, b: Buffer) {
  const img = await open(b);
  const big = await img.clone().resize({ width: 1200, height: 1500, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer({ resolveWithObject: true });
  const data = big.data.length > 200_000 ? await sharp(big.data).webp({ quality: 60 }).toBuffer() : big.data;
  const small = await img.clone().resize({ width: 520, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
  const [src, s] = await Promise.all([save(`photos/${id}.webp`, data, "image/webp"), save(`photos/${id}-s.webp`, small, "image/webp")]);
  return { src, small: s, width: big.info.width, height: big.info.height };
}

/** A video's cover: 540 wide for its card, 180x320 for the hero's wall */
export async function saveCover(id: string, b: Buffer) {
  const img = await open(b);
  const [poster, thumb] = await Promise.all([
    img.clone().resize({ width: 540, height: 960, fit: "inside", withoutEnlargement: true }).webp({ quality: 74 }).toBuffer().then((x) => save(`covers/${id}.webp`, x, "image/webp")),
    img.clone().resize({ width: 180, height: 320, fit: "cover" }).webp({ quality: 62 }).toBuffer().then((x) => save(`covers/${id}-t.webp`, x, "image/webp")),
  ]);
  return { poster, thumb };
}

export const isMp4 = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.slice(4, 8)) === "ftyp";
