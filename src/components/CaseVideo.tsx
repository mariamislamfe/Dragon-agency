"use client";

import { useEffect, useRef, useState } from "react";
import type { Reel } from "@/lib/reels";
import { arCount } from "@/lib/ar";
import s from "./FeatureCase.module.css";

/**
 * The brand's best video in a phone frame. It plays muted while its panel is
 * on screen and stops when it leaves; nothing downloads before it's close.
 * A tap turns the sound on and off.
 */
export default function CaseVideo({ r, brand }: { r: Reel; brand: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pre = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          setNear(true);
          pre.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting && en.intersectionRatio >= 0.6 && !reduce) {
          if (!el.getAttribute("src")) el.src = r.src;
          el.play().catch(() => {});
        } else if (!el.paused) el.pause();
      },
      { threshold: [0, 0.6] },
    );
    pre.observe(el);
    io.observe(el);
    return () => {
      pre.disconnect();
      io.disconnect();
    };
  }, [r.src]);

  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (!el.getAttribute("src")) el.src = r.src;
    if (el.paused) el.play().catch(() => {});
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <figure className={s.phone}>
      <video
        ref={v}
        className={s.video}
        poster={near ? r.poster : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${r.title}، ${brand}`}
      />
      <button type="button" className={s.sound} onClick={toggle} aria-label={muted ? "شغّل الصوت" : "اكتم الصوت"}>
        {muted ? "🔇" : "🔊"}
      </button>
      <figcaption className={s.badge}>
        <b>{arCount(r.views)}</b> مشاهدة
      </figcaption>
    </figure>
  );
}
