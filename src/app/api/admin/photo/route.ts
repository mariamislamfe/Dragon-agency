import { revalidateTag } from "next/cache";
import { brands } from "@/lib/brands";
import { readContent, TAG } from "@/lib/content";
import { isAdmin } from "@/lib/server/auth";
import { MAX_IMAGE, mediaReady, newId, saveCover, savePhoto } from "@/lib/server/media";
import { set } from "@/lib/server/store";

const no = (error: string, status = 400) => Response.json({ error }, { status });

/** A brand's photo, or (kind=cover) the cover of a video about to be added */
export async function POST(req: Request) {
  if (!(await isAdmin())) return no("سجّل دخول الأول.", 401);
  if (!mediaReady) return no("مكان حفظ الملفات لسه مش متظبط على Vercel.", 503);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE + 10_000) return no("الصورة أكبر من ١٢ ميجا.", 413);
  const f = await req.formData();
  const file = f.get("file");
  if (!(file instanceof File) || file.size > MAX_IMAGE) return no("الصورة أكبر من ١٢ ميجا.", 413);
  const id = newId();
  const bytes = Buffer.from(await file.arrayBuffer());
  try {
    if (f.get("kind") === "cover") return Response.json(await saveCover(id, bytes));
    const brand = String(f.get("brand"));
    if (!brands.some((b) => b.slug === brand)) return no("اختار البراند.");
    const { photos } = await readContent();
    await set(`photo:${id}`, { brand, ...(await savePhoto(id, bytes)), alt: "", show: true, order: Math.max(0, ...photos.map((p) => p.order)) + 1 });
    revalidateTag(TAG, { expire: 0 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("photo", e);
    return no("الملف ده مش صورة نقدر نفتحها. جرّب JPG أو PNG.");
  }
}
