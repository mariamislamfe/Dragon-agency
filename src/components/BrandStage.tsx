"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowForward } from "./Icons";
import s from "./BrandStage.module.css";

export type StageBrand = {
  slug: string;
  name: string;
  meta: string;
  logo?: string;
  /** the brand colour that reads best on black */
  hi: string;
  then?: string;
  nowLabel?: string;
  now?: string;
  stats: { n: string; label: string }[];
  reel?: { src: string; poster: string; views: string; title: string };
};

const STEP = 8000;

/**
 * The featured brands on one screen. Their logos sit on top like a switcher;
 * the stage moves to the next brand every few seconds (not while the visitor
 * is pointing at it, reading it with the keyboard, or has motion turned off),
 * and each brand's best video plays big, lit in the brand's own colour.
 */
export default function BrandStage({ items }: { items: StageBrand[] }) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const b = items[i];

  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = seen && !held && !still;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((x) => (x + 1) % items.length), STEP);
    return () => clearTimeout(t);
  }, [running, i, items.length]);

  // The video only loads and plays while the stage is on screen
  useEffect(() => {
    const v = video.current;
    if (!v || !b.reel) return;
    if (seen && !still) {
      if (v.getAttribute("src") !== b.reel.src) v.src = b.reel.src;
      v.play().catch(() => {});
    } else v.pause();
  }, [seen, still, b]);

  return (
    <div
      ref={root}
      className={`${s.stage} ${running ? s.running : ""}`}
      style={{ "--hi": b.hi, "--step": `${STEP}ms` } as CSSProperties}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
    >
      <div className={s.tabs} role="tablist" aria-label="البراندات">
        {items.map((x, k) => (
          <button
            key={x.slug}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-controls="brand-panel"
            className={s.tab}
            onClick={() => setI(k)}
          >
            {x.logo ? <Image src={x.logo} alt="" width={56} height={56} unoptimized /> : null}
            <span>{x.name}</span>
            <i className={s.progress} aria-hidden="true" key={k === i ? `${i}-on` : k} />
          </button>
        ))}
      </div>

      <div id="brand-panel" role="tabpanel" className={s.panel} aria-live="polite">
        {b.reel && (
          <figure className={s.media} key={b.slug}>
            <video
              ref={video}
              className={s.video}
              poster={b.reel.poster}
              muted
              loop
              playsInline
              preload="none"
              aria-label={`${b.reel.title}، ${b.name}`}
            />
            <figcaption className={s.views}>
              <b>{b.reel.views}</b> مشاهدة
            </figcaption>
          </figure>
        )}

        <div className={s.body} key={`${b.slug}-t`}>
          <header className={s.who}>
            {b.logo && <Image src={b.logo} alt="" width={64} height={64} className={s.logo} unoptimized />}
            <div>
              <h3>{b.name}</h3>
              <p>{b.meta}</p>
            </div>
          </header>

          {b.now && (
            <div className={s.story}>
              {b.then && <p className={s.then}>{b.then}</p>}
              <p className={s.now}>
                {b.nowLabel && <span>{b.nowLabel}</span>}
                <b>{b.now}</b>
              </p>
            </div>
          )}

          {b.stats.length > 0 && (
            <dl className={s.stats}>
              {b.stats.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.n}</dd>
                </div>
              ))}
            </dl>
          )}

          <Link href={`/work/${b.slug}`} className={`btn ${s.cta}`}>
            شوف نتايج {b.name}
            <ArrowForward />
          </Link>
        </div>
      </div>
    </div>
  );
}
