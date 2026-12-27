"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Reel } from "@/lib/reels";
import { ar, arCount, arNum } from "@/lib/ar";
import s from "./Reels.module.css";

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const day = (d: string) => {
  const [y, m] = d.split("-").map(Number);
  return `${MONTHS[m - 1]} ${ar(y)}`;
};

/**
 * One vertical video. Nothing downloads until it's needed.
 * - auto: a muted preview: on hover with a mouse, or when it fills the
 *   screen's row on a phone. One tap turns the sound on.
 * - otherwise: poster + play button; tap to play with sound.
 */
export default function ReelCard({ r, brand, logo, auto, plain = false }: { r: Reel; brand: string; logo?: string; auto: boolean; /** just the video and its name */ plain?: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [near, setNear] = useState(false); // poster loads only when close to the screen

  const load = (el: HTMLVideoElement) => {
    if (!el.getAttribute("src")) el.src = r.src;
  };

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = matchMedia("(hover: none)").matches;
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.9) {
          if (auto && touch && !reduce) {
            load(el);
            el.play().catch(() => {});
          }
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: [0, 0.9] },
    );
    io.observe(el);
    const pre = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          setNear(true);
          pre.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    pre.observe(el);
    return () => {
      io.disconnect();
      pre.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, r.src]);

  const hover = (on: boolean) => {
    const el = v.current;
    if (!el || !auto || !el.muted || matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    if (on) {
      load(el);
      el.play().catch(() => {});
    } else el.pause();
  };

  const start = () => {
    const el = v.current;
    if (!el) return;
    load(el);
    if (!el.paused && el.muted) {
      // A muted preview: the tap turns the sound on
      el.muted = false;
      setMuted(false);
      return;
    }
    if (el.paused) {
      el.muted = false;
      setMuted(false);
      el.play().catch(() => {});
    } else el.pause();
  };

  const likeWord = r.platform === "TikTok" ? "لايك" : "تفاعل";

  return (
    <article className={s.card} onPointerEnter={() => hover(true)} onPointerLeave={() => hover(false)}>
      <div className={s.frame}>
        <video
          ref={v}
          className={s.video}
          poster={near ? r.poster : undefined}
          muted={muted}
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label={`${r.title}، ${brand}`}
        />

        {/* Tap anywhere: play with sound / pause */}
        <button type="button" className={s.hit} onClick={start} aria-label={playing ? (muted ? "شغّل الصوت" : "وقّف الفيديو") : "شغّل الفيديو بالصوت"}>
          {!playing && <span className={s.play} aria-hidden="true" />}
        </button>

        {playing && (
          <button
            type="button"
            className={s.sound}
            onClick={() => {
              const el = v.current;
              if (!el) return;
              el.muted = !el.muted;
              setMuted(el.muted);
            }}
            aria-label={muted ? "شغّل الصوت" : "اكتم الصوت"}
          >
            {muted ? "🔇" : "🔊"}
          </button>
        )}

        {/* The numbers, on the video */}
        {r.note && <p className={s.badge}>{r.note}</p>}
        {!plain && (r.views || r.likes) ? <div className={s.over}>
          <b className={s.views}>{r.views ? arCount(r.views) : arNum(r.likes!)}</b>
          <span className={s.viewsLabel}>{r.views ? "مشاهدة" : likeWord}</span>
          <ul className={s.counts} aria-label="تفاعل الناس">
            {r.views && r.likes ? (
              <li>
                <b>{arNum(r.likes)}</b> {likeWord}
              </li>
            ) : null}
            {r.comments != null && r.comments > 0 && (
              <li className={r.home.includes("offers") ? s.hot : undefined}>
                <b>{arNum(r.comments)}</b> كومنت
              </li>
            )}
            {r.shares != null && r.shares > 0 && (
              <li>
                <b>{arNum(r.shares)}</b> شير
              </li>
            )}
          </ul>
        </div> : null}
      </div>

      <div className={s.meta}>
        <div className={s.who}>
          {logo && <Image src={logo} alt="" width={28} height={28} className={s.logo} unoptimized />}
          <b>{brand}</b>
          {r.date && <span className={s.date}>{day(r.date)}</span>}
        </div>
        <h3 className={s.title}>
          {r.url ? (
            <a href={r.url} target="_blank" rel="noopener noreferrer">
              {r.title}
            </a>
          ) : (
            r.title
          )}
        </h3>
      </div>
    </article>
  );
}
