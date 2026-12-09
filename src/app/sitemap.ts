import type { MetadataRoute } from "next";
import { withPages } from "@/lib/brands";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    ...withPages.map((b) => ({ url: `${site.url}/work/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
