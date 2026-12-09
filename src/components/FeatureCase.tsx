import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Brand } from "@/lib/brands";
import { reelsFor } from "@/lib/reels";
import { ar, arCount, arMonth } from "@/lib/ar";
import { ArrowForward } from "./Icons";
import CaseVideo from "./CaseVideo";
import { reach } from "./CaseSpread";
import s from "./FeatureCase.module.css";

const platformAr = (p: "Facebook" | "TikTok") => (p === "TikTok" ? "تيك توك" : "فيسبوك");

/**
 * One featured brand on the home page, in its own colours: its best video
 * playing in a phone, the story from where it started to where it is today
 * in big type, three numbers from its page, and the way into its results.
 */
export default function FeatureCase({ b, flip = false }: { b: Brand; flip?: boolean }) {
  const style = { "--bg": b.color?.bg ?? "#111", "--fg": b.color?.fg ?? "#fff", "--ac": b.color?.accent ?? "var(--sun)" } as CSSProperties;
  const top = reelsFor(b.slug)[0];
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
  else if (r && !b.journey?.now.value.includes("فرع") && !b.journey?.now.value.includes("فروع")) stats.push({ n: r.value, label: r.label });

  return (
    <article className={`${s.case} ${flip ? s.flip : ""}`} style={style}>
      <div className={`wrap ${s.inner}`}>
        {top && (
          <div className={s.media}>
            <CaseVideo r={top} brand={b.ar} />
          </div>
        )}

        <div className={s.body}>
          <header className={s.who}>
            {b.logo && <Image src={b.logo} alt={`لوجو ${b.ar}`} width={72} height={72} className={s.logo} unoptimized />}
            <div>
              <h3 className={s.name}>{b.ar}</h3>
              <p className={s.meta}>
                {b.what}، مع Dragon من {arMonth(b.since)}
              </p>
            </div>
          </header>

          {b.journey && (
            <div className={s.story}>
              <p className={s.then}>
                {b.journey.then.label} {b.journey.then.value}
              </p>
              <p className={s.now}>
                <span>{b.journey.now.label}</span>
                <b>{b.journey.now.value}</b>
              </p>
            </div>
          )}

          {stats.length > 0 && (
            <dl className={s.stats}>
              {stats.slice(0, 3).map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.n}</dd>
                </div>
              ))}
            </dl>
          )}

          <Link href={`/work/${b.slug}`} className={`btn ${s.cta}`}>
            شوف نتايج {b.ar}
            <ArrowForward />
          </Link>
        </div>
      </div>
    </article>
  );
}
