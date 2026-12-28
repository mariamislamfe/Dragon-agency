import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { type Brand, cities } from "@/lib/brands";
import { ar, arCount, arMonth } from "@/lib/ar";
import { ArrowForward } from "./Icons";
import LogoCompare from "./LogoCompare";
import s from "./CaseSpread.module.css";

/** Branch count and where, from the brand's public page. */
export function reach(b: Brand): { value: string; label: string } | null {
  const total = b.cities.reduce((t, c) => t + (b.branches?.[c] ?? 1), 0);
  const names = b.cities.map((c) => cities[c].ar);
  if (total > 1) return { value: total === 2 ? "فرعين" : `${ar(total)} ${total > 10 ? "فرع" : "فروع"}`, label: names.length > 2 ? `في ${ar(names.length)} مدن` : names.length === 2 ? "في مدينتين" : `في ${names[0]}` };
  if (names.length === 1) return { value: names[0], label: "فين" };
  return null;
}

const platformAr = (p: "Facebook" | "TikTok") => (p === "TikTok" ? "تيك توك" : "فيسبوك");

/**
 * One brand, opened up: its logo (then and now, where the page kept the old
 * one), when it joined Dragon, and the numbers anyone can check on its page.
 */
export default function CaseSpread({ b, flip = false, page = false }: { b: Brand; flip?: boolean; page?: boolean }) {
  const H = page ? "h1" : "h3";
  const style = { "--bg": b.color?.bg ?? "#111", "--fg": b.color?.fg ?? "var(--paper)", "--ac": b.color?.accent ?? "var(--red)" } as CSSProperties;
  const r = reach(b);
  // a page that opened this month has no audience to show yet
  const a = b.audience && b.audience.n >= 1000 ? b.audience : undefined;
  const growth = a && b.then?.followers ? a.n / b.then.followers : 0;
  const rs = b.reelStats;
  const all: { n: string; label: string }[] = [];
  if (a) all.push({ n: arCount(a.n), label: `متابع على ${platformAr(a.platform)}` });
  if (growth > 1) all.push({ n: `×${ar(Math.round(growth))}`, label: "الصفحة كبرت" });
  if (rs) all.push({ n: arCount(rs.top), label: "مشاهدة لأعلى فيديو" });
  if (b.views) {
    all.push({ n: arCount(b.views.total), label: `مشاهدة ${b.views.span}` });
    if (b.views.y2026) all.push({ n: arCount(b.views.y2026), label: "مشاهدة في ٢٠٢٦" });
  } else if (rs?.views) all.push({ n: `+${arCount(rs.views)}`, label: `مشاهدة في آخر ${ar(rs.n)} فيديو` });
  else if (rs?.over1m) all.push({ n: ar(rs.over1m), label: "فيديوهات عدّت المليون" });
  if (a?.likes) all.push({ n: arCount(a.likes), label: "لايك على فيديوهاتهم" });
  else if (r) all.push({ n: r.value, label: r.label });
  // two by two, never one left alone on its line
  const stats = all.length > 2 ? all.slice(0, all.length - (all.length % 2)) : all;

  return (
    <article className={`${s.spread} ${flip ? s.flip : ""} ${page ? s.page : ""}`} style={style}>
      <div className={`wrap ${s.inner}`}>
        <div className={s.logoCol}>
          {b.thenLogo && b.logo ? (
            <LogoCompare then={b.thenLogo.src} now={b.logo} thenLabel={arMonth(b.thenLogo.date)} name={b.ar} priority={page} />
          ) : (
            b.logo && <Image src={b.logo} alt={`لوجو ${b.ar}`} width={320} height={320} className={s.logo} unoptimized sizes="(max-width: 860px) 200px, 440px" priority={page} fetchPriority={page ? "high" : "auto"} />
          )}
        </div>

        <div className={s.body}>
          <p className={s.what}>{b.what}</p>
          <H className={s.name}>{b.ar}</H>

          <p className={s.since}>
            مع Dragon من <b>{arMonth(b.since)}</b>
          </p>

          {b.journey && (
            <p className={s.journey}>
              <span>
                {b.journey.then.label} <b>{b.journey.then.value}</b>
              </span>
              <span className={s.arrow} aria-hidden="true">←</span>
              <span className={s.now}>
                {b.journey.now.label} <b>{b.journey.now.value}</b>
              </span>
            </p>
          )}

          <dl className={s.stats}>
            {stats.map((x, i) => (
              <div key={x.label} className={i === 0 && a ? s.big : undefined}>
                <dt>{x.label}</dt>
                <dd>{x.n}</dd>
              </div>
            ))}
          </dl>

          {!page && (
            <Link href={`/work/${b.slug}`} className={`btn ${s.cta}`}>
              شوف نتايج {b.ar}
              <ArrowForward />
            </Link>
          )}
        </div>
      </div>

      {!page && b.media && b.media.length > 0 && (
        <div className={`wrap ${s.media}`}>
          {b.media.slice(0, 3).map((m) => (
            <Image key={m.src} src={m.src} alt={m.alt} width={m.width} height={m.height} sizes="(max-width: 860px) 80vw, 30vw" />
          ))}
        </div>
      )}
    </article>
  );
}
