import Image from "next/image";
import Link from "next/link";
import BrandStage, { type StageBrand } from "./BrandStage";
import { reach } from "./CaseSpread";
import { brands, featured, hasPage, type Brand } from "@/lib/brands";
import { reelsFor } from "@/lib/reels";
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

function toStage(b: Brand): StageBrand {
  const a = b.audience;
  const rs = b.reelStats;
  const r = reach(b);
  const stats: { n: string; label: string }[] = [];
  // Followers, unless the story line already says it
  if (a && !b.journey?.now.value.includes("متابع")) stats.push({ n: arCount(a.n), label: `متابع على ${platformAr(a.platform)}` });
  if (rs?.views) stats.push({ n: `+${arCount(rs.views)}`, label: `مشاهدة في آخر ${ar(rs.n)} فيديو` });
  else if (rs?.over1m) stats.push({ n: ar(rs.over1m), label: "فيديوهات عدّت المليون" });
  if (a?.likes) stats.push({ n: arCount(a.likes), label: "لايك على فيديوهاتهم" });
  else if (rs?.over100k) stats.push({ n: ar(rs.over100k), label: "فيديو عدّى ١٠٠ ألف مشاهدة" });
  // The story line already gives the branches when it has them
  else if (r && !/فرع|فروع/.test(b.journey?.now.value ?? "")) stats.push({ n: r.value, label: r.label });

  const top = reelsFor(b.slug)[0];
  const colors = [b.color?.accent, b.color?.bg].filter((c): c is string => !!c && c.startsWith("#"));
  const hi = colors.sort((x, y) => lum(y) - lum(x))[0] ?? "#ff3b44";
  return {
    slug: b.slug,
    name: b.ar,
    meta: `${b.what}، مع Dragon من ${arMonth(b.since)}`,
    logo: b.logo,
    hi,
    then: b.journey ? `${b.journey.then.label} ${b.journey.then.value}` : undefined,
    nowLabel: b.journey?.now.label,
    now: b.journey?.now.value,
    stats: stats.slice(0, 3),
    reel: top && { src: top.src, poster: top.poster, views: arCount(top.views), title: top.title },
  };
}

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className={`wrap ${s.head}`}>
        <h2 id="work-title">
          {ar(featured.length)} براندات. <span>كانوا فين، وبقوا فين.</span>
        </h2>
      </div>

      <div className={`wrap ${s.stageWrap}`}>
        <BrandStage items={featured.map(toStage)} />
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
