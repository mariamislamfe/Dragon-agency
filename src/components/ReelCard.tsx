"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Reel } from "@/lib/reels";
import { ar, arCount, arShort } from "@/lib/ar";
import { Bubble, Heart, Share } from "./Icons";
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
export default function ReelCard({ r, brand, logo, auto, plain = false, under = "all" }: { r: Reel; brand: string; logo?: string; auto: boolean; /** just the video and its name */ plain?: boolean; /** under it: brand and name, the brand alone, or nothing */ under?: "all" | "brand" | "none" }) {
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

  const likeWord = r.platform === "Facebook" ? "تفاعل" : "لايك";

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
          <p className={s.views}>
            <b>{r.views ? arCount(r.views) : arShort(r.likes!)}</b> {r.views ? "مشاهدة" : likeWord}
          </p>
          <ul className={s.counts} aria-label="تفاعل الناس">
            {r.views && r.likes ? (
              <li>
                <Heart />
                <span className="sr-only">{likeWord}</span> {arShort(r.likes)}
              </li>
            ) : null}
            {r.comments ? (
              <li className={r.home.includes("offers") ? s.hot : undefined}>
                <Bubble />
                <span className="sr-only">كومنت</span> {arShort(r.comments)}
              </li>
            ) : null}
            {r.shares ? (
              <li>
                <Share />
                <span className="sr-only">شير</span> {arShort(r.shares)}
              </li>
            ) : null}
          </ul>
        </div> : null}
      </div>

      {under !== "none" && <div className={s.meta}>
        <div className={s.who}>
          {logo && <Image src={logo} alt="" width={28} height={28} className={s.logo} unoptimized />}
          <b>{brand}</b>
          {r.date && <span className={s.date}>{day(r.date)}</span>}
        </div>
        {under === "all" && <h3 className={s.title}>
          {r.url ? (
            <a href={r.url} target="_blank" rel="noopener noreferrer">
              {r.title}
            </a>
          ) : (
            r.title
          )}
        </h3>}
      </div>}
    </article>
  );
}
