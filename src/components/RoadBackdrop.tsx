"use client";

import { useEffect, useRef, useState } from "react";
import s from "./RoadBackdrop.module.css";

/**
 * Behind a brand's road, from edge to edge of the screen: its own video
 * playing in the middle and frames of its other videos on either side,
 * all darkened so the road stays on top. The video is fetched only once the
 * road is near the screen, plays only while it is on screen, and not at all
 * for readers who asked for less motion (they keep its first frame).
 */
export default function RoadBackdrop({ clip, frames }: { clip?: string; frames: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        const v = vid.current;
        if (!v || still) return;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  const side = [frames[0], frames[1] ?? frames[0], frames[2] ?? frames[0]].filter(Boolean);
  return (
    <div ref={box} className={s.back} aria-hidden="true">
      {side[0] && <Still id={side[0]} near={near} className={s.a} />}
      {clip && (
        <span className={s.main}>
          {near ? (
            <video ref={vid} src={`/reels/${clip}.mp4`} poster={`/reels/${clip}.webp`} muted loop playsInline preload="metadata" />
          ) : null}
        </span>
      )}
      {side[1] && <Still id={side[1]} near={near} className={s.b} />}
      {side[2] && <Still id={side[2]} near={near} className={s.c} />}
    </div>
  );
}

function Still({ id, near, className }: { id: string; near: boolean; className: string }) {
  return (
    <span className={`${s.still} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {near && <img src={`/reels/${id}.webp`} alt="" decoding="async" />}
    </span>
  );
}
