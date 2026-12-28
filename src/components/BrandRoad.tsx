"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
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
  /** what stands in for the old logo when we have none */
  startMark?: string;
  nowLabel?: string;
  now?: string;
  /** what happened on the way, from their public pages */
  stops: { n: string; label: string }[];
  /** the brand colour that reads best on black */
  hi: string;
  /** the video that plays behind the road (an id under /reels) */
  clip?: { src: string; poster: string };
  /** covers of their other videos, shown as still frames beside it */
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
  /** which side the new road slides in from after a swipe; null until something is picked */
  const [came, setCame] = useState<"left" | "right" | "tap" | null>(null);
  const trip = useRef<HTMLDivElement>(null);
  const path = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; on: boolean } | null>(null);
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
    setCame("tap");
    if (scroll) trip.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Touch: the road follows the finger. The next brand waits on the left, as
  // Arabic reads, so pulling right brings it in; pulling left goes back.
  const follow = (dx: number) => {
    const el = path.current;
    if (!el) return;
    el.style.transition = dx ? "none" : "";
    el.style.transform = dx ? `translateX(${dx * 0.7}px)` : "";
    el.style.opacity = dx ? String(Math.max(0.35, 1 - Math.abs(dx) / 320)) : "";
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.on && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - d.y)) d.on = true;
    if (d.on) follow(dx);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const dx = e.clientX - d.x;
    if (e.type === "pointercancel" || Math.abs(dx) < 48) return follow(0);
    setCame(dx > 0 ? "left" : "right");
    setI((i + (dx > 0 ? 1 : -1) + items.length) % items.length);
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

      <div
        id="brand-road"
        ref={trip}
        className={s.trip}
        style={{ "--hi": b.hi } as CSSProperties}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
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

        <div key={b.slug} ref={path} data-came={came ?? "first"} role="tabpanel" aria-label={`${b.name}: كانوا فين ووصلوا لفين`} className={`${s.path} ${go ? s.go : ""}`}>
          <div className={s.from}>
            <span className={s.endLogo}>
              {b.thenLogo ? (
                <Image src={b.thenLogo} alt={`لوجو ${b.name} لما استلمناه`} width={200} height={200} loading="eager" unoptimized />
              ) : (
                <span className={s.blank} aria-hidden="true">{b.startMark}</span>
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
          شوف رحلة دراجون مع {b.name}
          <ArrowForward />
        </Link>
      </div>
    </div>
  );
}
