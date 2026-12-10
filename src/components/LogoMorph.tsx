"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import type { RoadBrand } from "./BrandRoad";
import s from "./LogoMorph.module.css";

/**
 * The four brands, one screen each, pinned while you scroll: the logo Dragon
 * got, and today's logo opening over it from the middle, the way a reveal
 * plays in a video. Trial "morph" in lib/look.ts.
 *
 * Scrolling only writes one number (--p, 0 → number of brands) on the stage;
 * everything else is CSS reading it, so nothing re-renders while you scroll.
 */
export default function LogoMorph({ items }: { items: RoadBrand[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / (run || 1)));
      el.style.setProperty("--p", String(p * items.length));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  return (
    <div ref={root} className={s.morph} style={{ "--n": items.length } as CSSProperties}>
      <div className={s.stage}>
        {items.map((b, k) => (
          <article key={b.slug} className={s.brand} style={{ "--k": k, "--hi": b.hi } as CSSProperties} aria-label={`${b.name}: كان كده، وبقى كده`}>
            {b.backdrop && (
              <span className={s.bg} aria-hidden="true">
                <Image src={b.backdrop} alt="" fill sizes="100vw" unoptimized />
              </span>
            )}
            <p className={s.side}>
              <span className={s.tag}>كان كده</span>
              <span className={s.when}>استلمناه، {b.since}</span>
              {b.start && <b>{b.start}</b>}
            </p>

            <div className={s.disc}>
              <span className={s.then}>
                {b.thenLogo ? (
                  <Image src={b.thenLogo} alt={`لوجو ${b.name} لما استلمناه`} fill sizes="(max-width: 760px) 70vw, 420px" unoptimized />
                ) : (
                  <span className={s.blank}>صفر</span>
                )}
              </span>
              {b.logo && (
                <span className={s.now}>
                  <Image src={b.logo} alt={`لوجو ${b.name} النهارده`} fill sizes="(max-width: 760px) 70vw, 420px" unoptimized />
                </span>
              )}
            </div>

            <p className={`${s.side} ${s.after}`}>
              <span className={s.tag}>بقى كده</span>
              {b.nowLabel && <span className={s.when}>{b.nowLabel}</span>}
              {b.now && <b>{b.now}</b>}
            </p>

            <h3 className={s.name}>{b.name}</h3>
          </article>
        ))}

        <ol className={s.dots} aria-hidden="true">
          {items.map((b, k) => (
            <li key={b.slug} style={{ "--k": k } as CSSProperties} />
          ))}
        </ol>
      </div>
    </div>
  );
}
