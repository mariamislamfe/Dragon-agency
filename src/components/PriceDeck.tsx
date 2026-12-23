"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ar } from "@/lib/ar";
import { ArrowForward } from "./Icons";
import s from "./PriceDeck.module.css";

/**
 * The Ads Manager screenshots themselves, dealt one on top of the other, dearest
 * first down to the cheapest, then round again for as long as the pile is on
 * screen. Hovering holds it; the arrows go through it by hand.
 */
export default function PriceDeck({ items }: { items: { src: string; price: string }[] }) {
  const n = items.length;
  const [top, setTop] = useState(0);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [byHand, setByHand] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || held) return;
    // longer on the cheapest, and after someone used the arrows
    const t = setTimeout(
      () => {
        setByHand(false);
        setTop((v) => (v + 1) % n);
      },
      byHand ? 4000 : top === n - 1 ? 2400 : 1300,
    );
    return () => clearTimeout(t);
  }, [seen, held, byHand, top, n]);

  const go = (d: number) => {
    setByHand(true);
    setTop((v) => (v + d + n) % n);
  };

  return (
    <div className={s.root} ref={root}>
      <div className={s.pile} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}>
        {items.map((x, k) => {
          const d = (top - k + n) % n; // how deep under the top card
          const out = d > 3; // off the table, waiting for its turn
          return (
            <Image
              key={x.src}
              src={x.src}
              alt={`تكلفة الرسالة ${x.price} جنيه`}
              aria-hidden={d !== 0}
              width={720}
              height={249}
              unoptimized
              className={`${s.card} ${out ? s.wait : ""}`}
              style={{ zIndex: n - d, transform: out ? undefined : `translateY(${-d * 22}%) scale(${1 - d * 0.055})`, opacity: out ? 0 : 1, filter: d > 0 && !out ? `brightness(${1 - d * 0.16})` : undefined }}
            />
          );
        })}
      </div>
      <div className={s.nav}>
        <button type="button" onClick={() => go(-1)} aria-label="الصورة اللي قبلها">
          <ArrowForward className={s.back} />
        </button>
        <span aria-live={byHand ? "polite" : "off"}>
          {ar(top + 1)} من {ar(n)}
        </span>
        <button type="button" onClick={() => go(1)} aria-label="الصورة اللي بعدها">
          <ArrowForward />
        </button>
      </div>
    </div>
  );
}
