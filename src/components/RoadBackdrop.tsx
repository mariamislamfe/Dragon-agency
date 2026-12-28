"use client";

import { useEffect, useRef, useState } from "react";
import s from "./RoadBackdrop.module.css";

export type Clip = { src: string; from: number };
const LEN = 4; // seconds shown of each video, over and over

/**
 * Behind a brand's road, from edge to edge of the screen: a few seconds of
 * food from its own videos, muted and darkened so the road stays on top.
 * Four side by side on wide screens, one on phones. Nothing is fetched until
 * the road is near the screen, and nothing plays away from it.
 */
export default function RoadBackdrop({ clips }: { clips: Clip[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setOn(e.isIntersecting);
        if (e.isIntersecting) setCount(matchMedia("(max-width: 760px)").matches ? 1 : 4);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fewer than four picked: the same videos again, a little further in
  const cells = clips.length ? Array.from({ length: count }, (_, i) => ({ src: clips[i % clips.length].src, from: clips[i % clips.length].from + Math.floor(i / clips.length) * (LEN + 1) })) : [];
  return (
    <div ref={box} className={s.back} aria-hidden="true">
      {cells.map((c, i) => (
        <Loop key={i} {...c} on={on} />
      ))}
    </div>
  );
}

function Loop({ src, from, on }: Clip & { on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  const start = (v: HTMLVideoElement) => Math.max(0, Math.min(from, (v.duration || from + LEN) - LEN));

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (on && !matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else v.pause();
  }, [on]);

  return (
    <span className={s.cell}>
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        data-seen={seen ? "" : undefined}
        onLoadedMetadata={(e) => (e.currentTarget.currentTime = start(e.currentTarget))}
        onSeeked={() => setSeen(true)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          const a = start(v);
          if (!v.seeking && (v.currentTime > a + LEN || v.currentTime < a - 0.5)) v.currentTime = a;
        }}
      />
    </span>
  );
}
