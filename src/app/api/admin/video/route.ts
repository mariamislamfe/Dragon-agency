import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/server/auth";
import { isMp4, localMedia, MAX_VIDEO, newId, save } from "@/lib/server/media";

/** Lets the signed-in admin's browser send one video straight to storage */
export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "سجّل دخول الأول." }, { status: 401 });
  try {
    return Response.json(
      await handleUpload({
        request: req,
        body: (await req.json()) as HandleUploadBody,
        onBeforeGenerateToken: async (name) => {
          if (!/^videos\/[\w-]+\.mp4$/.test(name)) throw new Error("bad name");
          return { allowedContentTypes: ["video/mp4"], maximumSizeInBytes: MAX_VIDEO, addRandomSuffix: false };
        },
      }),
    );
  } catch (e) {
    console.error("video", e);
    return Response.json({ error: "الرفع منفعش." }, { status: 400 });
  }
}

/** The same, on a developer's machine */
export async function PUT(req: Request) {
  if (!localMedia) return new Response(null, { status: 404 });
  if (!(await isAdmin())) return Response.json({ error: "سجّل دخول الأول." }, { status: 401 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_VIDEO) return Response.json({ error: "الفيديو أكبر من ٦٠ ميجا." }, { status: 413 });
  const b = Buffer.from(await req.arrayBuffer());
  if (!isMp4(b)) return Response.json({ error: "الفيديو لازم يكون MP4." }, { status: 400 });
  return Response.json({ url: await save(`videos/${newId()}.mp4`, b, "video/mp4") });
}
