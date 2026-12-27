import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCAL_DIR, localMedia } from "@/lib/server/media";

/** Uploaded files on a developer's machine; on Vercel they come from Blob */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const name = (await params).path.join("/");
  if (!localMedia || !/^(videos|photos|covers)\/[\w-]+\.(mp4|webp)$/.test(name)) return new Response(null, { status: 404 });
  try {
    return new Response(await readFile(path.join(LOCAL_DIR, name)), { headers: { "Content-Type": name.endsWith("mp4") ? "video/mp4" : "image/webp" } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
