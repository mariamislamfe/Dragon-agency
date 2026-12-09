"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import s from "./LogoCompare.module.css";

/**
 * Before / after: the page's profile picture the month Dragon started, and
 * today's. Drag the handle (or use the arrow keys). In RTL the old one sits on
 * the right, where the line of time starts.
 * It sweeps once when it first comes into view, to show it can be dragged.
 */
export default function LogoCompare({
  then,
  now,
  thenLabel,
  name,
  priority = false,
}: {
  then: string;
  now: string;
  thenLabel: string;
  name: string;
  priority?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(50);
  const touched = useRef(false);

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        // 50 → 88 → 12 → 50 over 2.2s
        const keys = [50, 88, 12, 50];
        const step = (t: number) => {
          if (touched.current) return;
          const k = Math.min(1, (t - t0) / 2200) * (keys.length - 1);
          const i = Math.min(keys.length - 2, Math.floor(k));
          const f = k - i;
          const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
          setP(keys[i] + (keys[i + 1] - keys[i]) * e);
          if (k < keys.length - 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={box} className={s.compare} style={{ ["--p" as string]: `${p}%` }}>
      <Image src={now} alt={`لوجو ${name} النهارده`} width={320} height={320} className={s.img} unoptimized priority={priority} fetchPriority={priority ? "high" : "auto"} />
      <div className={s.then}>
        <Image src={then} alt={`لوجو ${name} في ${thenLabel}`} width={640} height={640} className={s.img} unoptimized priority={priority} />
      </div>
      <div className={s.handle} aria-hidden="true">
        <span />
      </div>
      <span className={`${s.tag} ${s.tagThen}`}>{thenLabel}</span>
      <span className={`${s.tag} ${s.tagNow}`}>النهارده</span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(p)}
        onChange={(e) => {
          touched.current = true;
          setP(Number(e.target.value));
        }}
        onPointerDown={() => (touched.current = true)}
        aria-label={`قارن لوجو ${name} القديم باللي النهارده`}
        className={s.range}
      />
    </div>
  );
}
