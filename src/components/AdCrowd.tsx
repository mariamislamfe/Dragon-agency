"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { messagesFor } from "@/lib/ads";
import { whatsappLink } from "@/lib/site";
import { WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import s from "./AdCrowd.module.css";

const MIN = 100;
const MAX = 2000;
const num = (n: number) => new Intl.NumberFormat("ar-EG").format(n);

const ROOM = messagesFor(MAX);
const POP = 260; // ms for one bubble to appear
// a speech bubble in a 20x20 box
const BUBBLE = "M4 1.5h12a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-6.5l-4.5 4v-4H4a3 3 0 0 1-3-3V4.5a3 3 0 0 1 3-3Z";

const TONES = ["#d31821", "#a81219", "#ffffff"];
/** One bubble of each tone, drawn once and stamped from then on */
function stamps(px: number) {
  return TONES.map((tone) => {
    const el = document.createElement("canvas");
    el.width = el.height = Math.max(1, Math.ceil(px));
    const g = el.getContext("2d");
    if (g) {
      g.scale(el.width / 20, el.width / 20);
      g.fillStyle = tone;
      g.fill(new Path2D(BUBBLE));
    }
    return el;
  });
}

type Spot = { x: number; y: number; tone: number };

/** Places for the whole crowd, nearest the phone first, none under it */
function spots(w: number, h: number, hole: { x: number; y: number; w: number; h: number }, room: number) {
  let c = Math.sqrt((w * h - hole.w * hole.h) / room);
  for (;;) {
    const cols = Math.floor(w / c);
    const rows = Math.floor(h / c);
    const x0 = (w - cols * c) / 2;
    const y0 = (h - rows * c) / 2;
    const out: (Spot & { d: number })[] = [];
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) {
        const x = x0 + (k + 0.5) * c;
        const y = y0 + (r + 0.5) * c;
        const dx = Math.max(hole.x - x, 0, x - hole.x - hole.w);
        const dy = Math.max(hole.y - y, 0, y - hole.y - hole.h);
        if (Math.max(dx, dy) < c * 0.5) continue;
        // a steady "random" for each place: a crowd, not a table
        const n = Math.abs(Math.sin(r * 12.9898 + k * 78.233) * 43758.5453) % 1;
        out.push({ x: x + (n - 0.5) * c * 0.16, y: y + (((n * 7) % 1) - 0.5) * c * 0.16, tone: n, d: Math.hypot(dx, dy) + n * c * 1.6 });
      }
    if (out.length >= room) return { c, list: out.sort((a, b) => a.d - b.d) as Spot[] };
    c *= 0.985;
  }
}

/**
 * Scrolling puts support behind the ad, and the messages it buys crowd around
 * it: every bubble is one message. Drawn only while something is changing.
 */
export default function AdCrowd({ children }: { children: ReactNode }) {
  const [budget, setBudget] = useState(MIN);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const phone = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const crowd = useRef({ n: 0, want: 0, c: 0, list: [] as Spot[], born: [] as number[], art: [] as HTMLCanvasElement[], raf: 0, w: 0, h: 0 });
  const count = messagesFor(budget);

  const draw = useCallback(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    const q = crowd.current;
    q.raf = 0;
    if (!el || !g) return;
    const now = performance.now();
    const dpr = el.width / q.w;
    const size = q.c * 0.8 * dpr;
    g.clearRect(0, 0, el.width, el.height);
    let busy = false;
    for (let i = 0; i < q.n; i++) {
      const p = q.list[i];
      const t = (now - q.born[i]) / POP;
      if (t < 1) busy = true;
      if (t <= 0) continue;
      const e = t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // a small overshoot
      const k = size * e;
      g.drawImage(q.art[p.tone > 0.94 ? 2 : p.tone > 0.6 ? 1 : 0], p.x * dpr - k / 2, p.y * dpr - k / 2, k, k);
    }
    if (busy) q.raf = requestAnimationFrame(draw);
  }, []);

  const fill = useCallback(
    (n: number, calm = false) => {
      const el = canvas.current;
      const ph = phone.current;
      const q = crowd.current;
      q.want = n; // asked for before the box has a size: drawn once it has one
      if (!el || !ph || !q.w) return;
      const now = performance.now();
      const from = q.n;
      if (!q.list.length) {
        const a = el.getBoundingClientRect();
        const b = ph.getBoundingClientRect();
        Object.assign(q, spots(q.w, q.h, { x: b.left - a.left - 6, y: b.top - a.top - 6, w: b.width + 12, h: b.height + 12 }, ROOM));
        q.art = stamps((q.c * 0.8 * el.width) / q.w);
      }
      // new ones arrive from the phone outwards
      const wave = Math.min(420, (n - from) * 6);
      for (let i = from; i < n; i++) q.born[i] = calm ? 0 : now + ((i - from) / (n - from)) * wave;
      q.n = n;
      if (!q.raf) q.raf = requestAnimationFrame(draw);
    },
    [draw],
  );

  // keep the drawing the size of its box
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const q = crowd.current;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (el.clientWidth === q.w && el.clientHeight === q.h) return;
      q.w = el.clientWidth;
      q.h = el.clientHeight;
      el.width = q.w * dpr;
      el.height = q.h * dpr;
      q.list = [];
      fill(q.want, true);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(q.raf);
      q.raf = 0;
    };
  }, [fill]);

  // the video plays only while it is on screen
  useEffect(() => {
    const el = phone.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.current?.play().catch(() => {});
      else video.current?.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // how far the section has been scrolled is how much support the ad gets
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const way = el.offsetHeight - innerHeight;
      // no room to scroll through (reduced motion, very short screens): show it full
      const p = way < 100 ? 1 : Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (way * 0.85)));
      setBudget(Math.round((MIN + (MAX - MIN) * p) / 50) * 50);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => fill(count, matchMedia("(prefers-reduced-motion: reduce)").matches), [count, fill]);

  const wa = whatsappLink("عايز خدمة الإعلانات الممولة.");

  return (
    <div className={s.track} ref={root}>
      <div className={s.pin}>
        {children}
        <div className={s.root}>
          <div className={s.side}>
            <p className={s.budget}>
              <span>دعم الإعلان</span>
              <b>
                {num(budget)} <small>جنيه</small>
              </b>
            </p>
            <span className={s.meter} aria-hidden="true">
              <span style={{ transform: `scaleX(${budget / MAX})` }} />
            </span>
            <p className={s.result}>
              <span>بأسعارنا، أكتر من</span>
              <b>
                {num(count)} <small>رسالة</small>
              </b>
            </p>
            {wa && (
              <TrackedLink href={wa} event="whatsapp" className="btn btn-red" external>
                <WhatsApp />
                عايز الخدمة دي
              </TrackedLink>
            )}
          </div>

          <div className={s.stage}>
            <canvas ref={canvas} className={s.crowd} aria-hidden="true" />
            <figure ref={phone} className={s.phone} aria-label="شكل الإعلان على الموبايل">
              <div className={s.bar}>
                <span className={s.avatar} aria-hidden="true" />
                <span>
                  <b>مطعمك</b>
                  <small>ممول</small>
                </span>
              </div>
              <div className={s.shot}>
                <Image src="/reels/1658059045380111.webp" alt="" fill sizes="220px" />
                <video ref={video} src="/reels/1658059045380111.mp4#t=6" muted loop playsInline preload="none" aria-hidden="true" />
                <span className={s.tag}>فيديو متصور عشانك</span>
              </div>
              <div className={s.cta}>
                <span>كابشن يشد زبونك</span>
                <span className={s.send}>ابعت رسالة</span>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
