import Image from "next/image";
import Link from "next/link";
import BrandRoad, { type RoadBrand } from "./BrandRoad";
import { reach } from "./CaseSpread";
import type { Reel } from "@/lib/reels";
import { getContent } from "@/lib/content";
import { brands, featured, hasPage, type Brand } from "@/lib/brands";
import { ar, arCount, arMonth, year } from "@/lib/ar";
import s from "./Work.module.css";

const platformAr = (p: "Facebook" | "TikTok") => (p === "TikTok" ? "تيك توك" : "فيسبوك");

/** Relative luminance, to pick the brand colour that reads on black */
function lum(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** Behind each brand's road: its lightest real video playing (all under
    1.2 MB), and frames of its other videos beside it */
const clips: Record<string, string> = {
  "al-sayad": "1895555215128219",
  "crepe-and-waffle": "1792196715529392",
  "ben-istanbul": "900458786111331",
  toma: "7513987603142610194",
};

function toRoad(b: Brand, reels: Reel[]): RoadBrand {
  const a = b.audience;
  const rs = b.reelStats;
  const r = reach(b);
  const now = b.journey?.now.value ?? "";
  // What happened on the way, from their public pages; nothing the end of the
  // road already says
  const stops: { n: string; label: string }[] = [];
  if (a && !now.includes("متابع")) stops.push({ n: arCount(a.n), label: `متابع على ${platformAr(a.platform)}` });
  if (b.views) {
    stops.push({ n: arCount(b.views.total), label: `مشاهدة ${b.views.span}` });
    if (b.views.y2026) stops.push({ n: arCount(b.views.y2026), label: "منهم في ٢٠٢٦ بس" });
  } else if (rs?.views) stops.push({ n: `+${arCount(rs.views)}`, label: `مشاهدة في آخر ${ar(rs.n)} فيديو` });
  else if (rs?.over1m) stops.push({ n: ar(rs.over1m), label: "فيديوهات عدّت المليون" });
  if (a?.likes) stops.push({ n: arCount(a.likes), label: "لايك على فيديوهاتهم" });
  else if (rs?.over100k) stops.push({ n: ar(rs.over100k), label: "فيديو عدّى ١٠٠ ألف مشاهدة" });
  else if (r && !/فرع|فروع/.test(now)) stops.push({ n: r.value, label: r.label });

  const colors = [b.color?.accent, b.color?.bg].filter((c): c is string => !!c && c.startsWith("#"));
  const hi = colors.sort((x, y) => lum(y) - lum(x))[0] ?? "#d31821";
  return {
    slug: b.slug,
    name: b.ar,
    what: b.what,
    since: arMonth(b.since),
    year: ar(year(b.since)),
    logo: b.logo,
    thenLogo: b.thenLogo?.src,
    start: b.journey ? `${b.journey.then.label} ${b.journey.then.value}` : undefined,
    startMark: b.journey?.then.value.match(/[٠-٩]+/)?.[0],
    nowLabel: b.journey?.now.label,
    now: b.journey?.now.value,
    stops: stops.slice(0, 3),
    hi,
    clip: clips[b.slug],
    frames: reels.filter((r) => r.brand === b.slug && r.id !== clips[b.slug])
      .sort((x, y) => Number(y.page === "best") - Number(x.page === "best"))
      .slice(0, 3)
      .map((r) => r.poster),
  };
}

export default async function Work() {
  const { reels } = await getContent();
  return (
    <section id="work" aria-labelledby="work-title">
      <div className={`wrap ${s.head}`}>
        <h2 id="work-title">
          {ar(featured.length)} براندات. <span>أول شركاء النجاح.</span>
        </h2>
      </div>

      <div className={`wrap ${s.stageWrap}`}>
        <BrandRoad items={featured.map((b) => toRoad(b, reels))} />
      </div>

      <div className={s.stack}>

        {/* Every client, as a wall of logos (oldest first). It sits inside the
            stack, so it slides over the last brand like the next card would. */}
        <div className={s.wallBand}>
      <div className={`wrap ${s.wallWrap}`}>
        <div className={s.wallHead}>
          <h2 id="clients-title">كل عملائنا</h2>
          <p>{ar(brands.length)} براند من {ar(year(brands[0].since))}. دوس على أي براند تشوف نتايجه.</p>
        </div>

        <ul className={s.wall} aria-labelledby="clients-title">
          {brands.map((b) => {
            const inner = (
              <>
                <span className={s.logoBox}>
                  {b.logo ? (
                    <Image src={b.logo} alt="" width={160} height={160} sizes="96px" className={s.logo} unoptimized />
                  ) : (
                    <span className={s.noLogo}>{b.ar}</span>
                  )}
                </span>
                <span className={s.name}>{b.ar}</span>
                <span className={s.year}>{ar(year(b.since))}</span>
              </>
            );
            return (
              <li key={b.slug}>
                {hasPage(b) ? (
                  <Link href={`/work/${b.slug}`} className={s.tile}>
                    {inner}
                    <span className="sr-only">، شوف نتايجه</span>
                  </Link>
                ) : (
                  <span className={s.tile}>{inner}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      </div>
      </div>
    </section>
  );
}
