import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrand, hasPage, withPages } from "@/lib/brands";
import { arMonth } from "@/lib/ar";
import Results from "@/components/Results";
import Contact from "@/components/Contact";
import CaseSpread from "@/components/CaseSpread";
import ReelCard from "@/components/ReelCard";
import { reelsFor } from "@/lib/reels";
import rs from "@/components/Reels.module.css";
import { ArrowForward, ArrowOut } from "@/components/Icons";
import s from "./case.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return withPages.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = getBrand(slug);
  if (!b) return {};
  const description = b.intro ?? `${b.what}. مع Dragon من ${arMonth(b.since)}: أعلى فيديوهاتهم وأرقام صفحتهم.`;
  return {
    title: `${b.ar}: ${b.what}`,
    description,
    alternates: { canonical: `/work/${b.slug}` },
    openGraph: { title: `${b.ar} | Dragon`, description, images: ["/opengraph-image.jpg"] },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getBrand(slug);
  if (!b || !hasPage(b)) notFound();

  const i = withPages.findIndex((f) => f.slug === b.slug);
  const next = withPages[(i + 1) % withPages.length];
  const mine = reelsFor(b.slug);

  return (
    <article className={s.page}>
      <CaseSpread b={b} page />

      {mine.length > 0 && (
        <section className={`${rs.section} ${s.videos}`} aria-labelledby="case-videos">
          <div className={`wrap ${rs.head}`}>
            <h2 id="case-videos" className={s.videosTitle}>
              أعلى فيديوهات {b.ar}
            </h2>
          </div>
          <div className={`wrap ${rs.row}`}>
            {mine.map((r, k) => (
              <ReelCard key={r.id} r={r} brand={b.ar} logo={b.logo} auto={k === 0} />
            ))}
          </div>
        </section>
      )}

      {(b.motto || b.intro) && (
        <section className={`wrap ${s.story} ${b.motto ? "" : s.solo}`}>
          {b.motto && <p className={s.motto}>«{b.motto}»</p>}
          <div>
            <p className={s.intro}>{b.intro}</p>
            {b.url && (
              <a href={b.url} target="_blank" rel="noopener noreferrer" className={s.ext}>
                صفحتهم على {b.platform === "TikTok" ? "تيك توك" : "فيسبوك"}
                <ArrowOut />
              </a>
            )}
          </div>
        </section>
      )}

      {b.media && b.media.length > 0 ? (
        <section className={`wrap ${s.gallery}`} aria-label={`من شغلنا مع ${b.ar}`}>
          {b.media.map((m, k) => (
            <figure key={m.src} className={k % 3 === 0 ? s.wide : ""}>
              {m.video ? (
                <video src={m.video} poster={m.src} muted loop playsInline autoPlay preload="none" aria-label={m.alt} />
              ) : (
                <Image src={m.src} alt={m.alt} width={m.width} height={m.height} sizes="(max-width: 860px) 100vw, 60vw" />
              )}
            </figure>
          ))}
        </section>
      ) : null}

      {b.services && b.services.length > 0 ? (
        <section className={`wrap ${s.role}`}>
          <h2>عملنا إيه</h2>
          <ul>
            {b.services.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <Results brand={b.slug} title={`أرقام ${b.ar}`} />

      <Link href={`/work/${next.slug}`} className={s.next}>
        <span className="wrap">
          <span className={s.nextLabel}>الحكاية اللي بعدها</span>
          <span className={s.nextName}>
            {next.ar}
            <ArrowForward />
          </span>
        </span>
      </Link>

      <Contact />
    </article>
  );
}
