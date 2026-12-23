"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ar } from "@/lib/ar";
import { ArrowForward } from "./Icons";
import s from "./PriceDeck.module.css";

/**
 * The Ads Manager screenshots themselves, dealt one on top of the other as the
 * section comes into view, dearest first, so the pile ends on the cheapest.
 * It deals once and stops; the arrows go through the pile by hand.
 */
export default function PriceDeck({ items }: { items: { src: string; price: string }[] }) {
  const last = items.length - 1;
  const [top, setTop] = useState(0);
  const [auto, setAuto] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) setTop(last);
        else setAuto(true);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [last]);

  useEffect(() => {
    if (!auto || top >= last) return;
    const t = setTimeout(() => setTop((v) => Math.min(v + 1, last)), 1000);
    return () => clearTimeout(t);
  }, [auto, top, last]);

  const go = (d: number) => {
    setAuto(false);
    setTop((v) => (v + d + items.length) % items.length);
  };

  return (
    <div className={s.root} ref={root}>
      <div className={s.pile}>
        {items.map((x, k) => {
          const d = top - k; // how deep under the top card; below 0 is not dealt yet
          return (
            <Image
              key={x.src}
              src={x.src}
              alt={`تكلفة الرسالة ${x.price} جنيه`}
              aria-hidden={d !== 0}
              width={720}
              height={249}
              unoptimized
              className={`${s.card} ${d < 0 ? s.wait : ""}`}
              style={{ zIndex: k, transform: d < 0 ? undefined : `translateY(${-d * 22}%) scale(${1 - d * 0.055})`, opacity: d < 0 || d > 3 ? 0 : 1, filter: d > 0 ? `brightness(${1 - d * 0.16})` : undefined }}
            />
          );
        })}
      </div>
      <div className={s.nav}>
        <button type="button" onClick={() => go(-1)} aria-label="الصورة اللي قبلها">
          <ArrowForward className={s.back} />
        </button>
        <span aria-live={auto ? "off" : "polite"}>
          {ar(top + 1)} من {ar(items.length)}
        </span>
        <button type="button" onClick={() => go(1)} aria-label="الصورة اللي بعدها">
          <ArrowForward />
        </button>
      </div>
    </div>
  );
}
