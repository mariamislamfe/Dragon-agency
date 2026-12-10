"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowForward } from "./Icons";
import RoadBackdrop from "./RoadBackdrop";
import s from "./BrandRoad.module.css";

export type RoadBrand = {
  slug: string;
  name: string;
  what: string;
  /** joined, e.g. "يونيو ٢٠٢٢" */
  since: string;
  year: string;
  logo?: string;
  /** their profile picture the month Dragon started, when we have it */
  thenLogo?: string;
  /** where they stood: "عملناله براند جديد كامل"، "بدأ معانا من الصفر" */
  start?: string;
  nowLabel?: string;
  now?: string;
  /** what happened on the way, from their public pages */
  stops: { n: string; label: string }[];
  /** the brand colour that reads best on black */
  hi: string;
  /** the video that plays behind the road (an id under /reels) */
  clip?: string;
  /** their other videos, shown as still frames beside it */
  frames: string[];
};

/**
 * The four brands Dragon grew, told as a road: first their logos, big; pick
 * one and its road draws itself from the logo Dragon got (right, where time
 * starts in Arabic) through what happened on the way, to the logo and the
 * size it has today (left).
 */
export default function BrandRoad({ items, big = true }: { items: RoadBrand[]; big?: boolean }) {
  const [i, setI] = useState(0);
  const [go, setGo] = useState(false);
  const trip = useRef<HTMLDivElement>(null);
  const b = items[i];

  // The road draws itself the first time it comes into view
  useEffect(() => {
    const el = trip.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setGo(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (k: number, scroll: boolean) => {
    setI(k);
    if (scroll) trip.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={s.root}>
      {/* The four, big. Pointing at one shows the logo it had when Dragon got it. */}
      {big && (
      <ul className={s.big}>
        {items.map((x, k) => (
          <li key={x.slug}>
            <button
              type="button"
              className={s.face}
              aria-pressed={k === i}
              aria-controls="brand-road"
              onClick={() => pick(k, true)}
              style={{ "--hi": x.hi } as CSSProperties}
            >
              <span className={s.disc}>
                {x.logo && <Image src={x.logo} alt="" width={220} height={220} sizes="(max-width: 860px) 128px, 220px" className={s.now} unoptimized />}
                {x.thenLogo && <Image src={x.thenLogo} alt="" width={220} height={220} sizes="(max-width: 860px) 128px, 220px" className={s.was} unoptimized />}
              </span>
              <b>{x.name}</b>
              <small>
                {x.what}، من {x.year}
              </small>
              {x.thenLogo && (
                <span className={s.wasTag} aria-hidden="true">
                  كان كده
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      )}

      <div id="brand-road" ref={trip} className={s.trip} style={{ "--hi": b.hi } as CSSProperties}>
        <RoadBackdrop key={b.slug} clip={b.clip} frames={b.frames} />
        {/* the same four, small, so switching never means scrolling back up */}
        <div className={s.switch} role="tablist" aria-label="البراندات">
          {items.map((x, k) => (
            <button key={x.slug} type="button" role="tab" aria-selected={k === i} aria-label={x.name} className={s.tab} onClick={() => pick(k, false)}>
              {x.logo && <Image src={x.logo} alt="" width={44} height={44} unoptimized />}
              <span>{x.name}</span>
            </button>
          ))}
        </div>

        <div key={b.slug} role="tabpanel" aria-label={`${b.name}: كانوا فين ووصلوا لفين`} className={`${s.path} ${go ? s.go : ""}`}>
          <div className={s.from}>
            <span className={s.endLogo}>
              {b.thenLogo ? (
                <Image src={b.thenLogo} alt={`لوجو ${b.name} لما استلمناه`} width={200} height={200} loading="eager" unoptimized />
              ) : (
                <span className={s.blank} aria-hidden="true">صفر</span>
              )}
            </span>
            <span className={s.words}>
              <span className={s.when}>استلمناه، {b.since}</span>
              {b.start && <b className={s.state}>{b.start}</b>}
            </span>
          </div>

          <ol className={s.stops}>
            {b.stops.map((x, j) => (
              <li key={x.label} style={{ "--j": j } as CSSProperties}>
                <b>{x.n}</b>
                <i aria-hidden="true" />
                <span>{x.label}</span>
              </li>
            ))}
          </ol>

          <div className={s.to}>
            <span className={s.endLogo}>{b.logo && <Image src={b.logo} alt={`لوجو ${b.name} النهارده`} width={200} height={200} loading="eager" unoptimized />}</span>
            <span className={s.words}>
              {b.nowLabel && <span className={s.when}>{b.nowLabel}</span>}
              {b.now && <b className={s.state}>{b.now}</b>}
            </span>
          </div>
        </div>

        <Link href={`/work/${b.slug}`} className={`btn ${s.cta}`}>
          شوف قصة {b.name} كاملة
          <ArrowForward />
        </Link>
      </div>
    </div>
  );
}
