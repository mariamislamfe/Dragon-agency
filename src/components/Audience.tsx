"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./Numbers.module.css";

export type Part = { key: string; name: string; logo?: string; n: number; label: string };

const fmt = new Intl.NumberFormat("ar-EG");

/**
 * The total counts up once, the first time it comes into view, while the bar
 * under it fills brand by brand. The page is rendered with the final number,
 * so nothing moves for readers who asked for less motion, or without JS.
 */
export default function Audience({ total, parts, caption }: { total: number; parts: Part[]; caption: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(total);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Start from zero only when it is still below the fold
    if (el.getBoundingClientRect().top < innerHeight * 0.8) return;
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setGo(true);
        const t0 = performance.now();
        const dur = 1800;
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - (1 - p) ** 4;
          setShown(Math.round(total * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    el.dataset.armed = "";
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [total]);

  const max = Math.max(...parts.map((p) => p.n));
  return (
    <div ref={root} className={`wrap ${s.band} ${go ? s.go : ""}`}>
      <h2 id="audience-title" className={s.total}>
        <span className="sr-only">{fmt.format(total)} </span>
        <span aria-hidden="true">{fmt.format(shown)}</span>
      </h2>
      <p className={s.caption}>{caption}</p>

      <ol className={s.bar} aria-label="الرقم ده جاي منين">
        {parts.map((p, j) => (
          <li key={p.key} className={p.logo ? undefined : s.rest} style={{ "--w": p.n / total, "--r": p.n / max, "--j": j } as CSSProperties}>
            <span className={s.seg}>{p.logo && <Image src={p.logo} alt="" width={40} height={40} unoptimized />}</span>
            <span className={s.who}>
              <b>{p.label}</b> {p.name}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
