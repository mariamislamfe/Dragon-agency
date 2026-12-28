import { brands, featured } from "@/lib/brands";
import { readContent } from "@/lib/content";
import { requireAdmin } from "@/lib/server/auth";
import { localMedia } from "@/lib/server/media";
import Library from "./Library";

export const maxDuration = 120;

export default async function AdminPage() {
  await requireAdmin();
  const { reels, photos } = await readContent();
  return <Library reels={reels} photos={photos} brands={brands.map((b) => ({ slug: b.slug, ar: b.ar, logo: b.logo, road: featured.includes(b) }))} local={localMedia} />;
}
