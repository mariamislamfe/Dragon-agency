"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ar } from "@/lib/ar";
import { whatsappLink } from "@/lib/site";
import { WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import s from "./AdCrowd.module.css";

/** What the support brings, in the order the crowd shows it */
const STEPS = [
  { title: "ناس قريبة منك", text: "إعلانك يوصل لكل اللي حوالين فروعك." },
  { title: "ومهتمة بأكلك", text: "نختار جمهورك على ذوق مطعمك." },
  { title: "وتبدأ الكلام معاك", text: "عن المنيو، وأقرب فرع، والتوصيل." },
];

const POP = 280; // ms for one person to change
// someone, and what they say, each in a 20x20 box
const PERSON = "M10 1.5a4.3 4.3 0 1 1 0 8.6a4.3 4.3 0 0 1 0-8.6ZM1.8 19c0-4.6 3.600-7.400 8.200-7.400s8.200 2.800 8.200 7.400Z";
const BUBBLE = "M4 1.5h12a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-6.5l-4.5 4v-4H4a3 3 0 0 1-3-3V4.5a3 3 0 0 1 3-3Z";
/** Not reached yet, saw the ad, not interested after all, interested */
const TONES = ["#262626", "#c9c9c9", "#4a4a4a", "#d31821"];
const AWAY = 0, SAW = 1, PASSED = 2, KEEN = 3, TALKS = 4;

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** The shape drawn once, to be stamped from then on */
function stamp(shape: string, tone: string, px: number) {
  const el = document.createElement("canvas");
  el.width = el.height = Math.max(1, Math.ceil(px));
  const g = el.getContext("2d");
  if (g) {
    g.scale(el.width / 20, el.width / 20);
    g.fillStyle = tone;
    g.fill(new Path2D(shape));
  }
  return el;
}

type Someone = { x: number; y: number; keen: boolean };

/** People all around the phone, the nearest first */
function people(w: number, h: number, c: number, hole: { x: number; y: number; w: number; h: number }): Someone[] {
  const cols = Math.floor(w / c);
  const rows = Math.floor(h / c);
  const out: (Someone & { d: number })[] = [];
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const x = (w - cols * c) / 2 + (k + 0.5) * c;
      const y = (h - rows * c) / 2 + (r + 0.5) * c;
      const dx = Math.max(hole.x - x, 0, x - hole.x - hole.w);
      const dy = Math.max(hole.y - y, 0, y - hole.y - hole.h);
      if (Math.max(dx, dy) < c * 0.55) continue;
      // a steady "random" for each place: a crowd, not a table
      const n = Math.abs(Math.sin(r * 12.9898 + k * 78.233) * 43758.5453) % 1;
      out.push({ x: x + (n - 0.5) * c * 0.22, y: y + (((n * 7) % 1) - 0.5) * c * 0.22, keen: (n * 13) % 1 < 0.55, d: Math.hypot(dx, dy) + n * c * 1.4 });
    }
  return out.sort((a, b) => a.d - b.d);
}

/**
 * Scrolling puts more support behind the ad, and three waves leave the phone:
 * the people nearby see it, the interested ones turn red, then they start
 * talking. A picture of how it works, with no amounts and no promised counts.
 * Drawn only while something is changing.
 */
export default function AdCrowd({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const phone = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const crowd = useRef({ p: 0, c: 0, list: [] as Someone[], state: [] as number[], since: [] as number[], art: [] as HTMLCanvasElement[], raf: 0, w: 0, h: 0 });

  const draw = useCallback(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    const q = crowd.current;
    q.raf = 0;
    if (!el || !g || !q.w) return;
    const now = performance.now();
    const dpr = el.width / q.w;
    const size = q.c * 0.74 * dpr;
    g.clearRect(0, 0, el.width, el.height);
    let busy = false;
    q.list.forEach((one, i) => {
      const st = q.state[i];
      const t = Math.min(1, (now - q.since[i]) / POP);
      if (t < 1) busy = true;
      const e = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // up to size with a small overshoot
      const k = st === AWAY || st === PASSED || st === TALKS ? size : size * (0.5 + 0.5 * e);
      g.drawImage(q.art[Math.min(st, KEEN)], one.x * dpr - k / 2, one.y * dpr - k / 2, k, k);
      if (st === TALKS) {
        const b = size * 0.62 * e;
        g.drawImage(q.art[4], one.x * dpr + size * 0.42 - b / 2, one.y * dpr - size * 0.42 - b / 2, b, b);
      }
    });
    if (busy) q.raf = requestAnimationFrame(draw);
  }, []);

  /** Puts everyone where they should be at this point of the scroll */
  const move = useCallback(
    (p: number, calm = false) => {
      const q = crowd.current;
      q.p = p;
      const n = q.list.length;
      const saw = n * clamp(0.06 + p / 0.85);
      const chosen = n * clamp((p - 0.28) / 0.55);
      const talk = n * clamp((p - 0.62) / 0.36);
      const now = performance.now();
      let changed = calm;
      for (let i = 0; i < n; i++) {
        const st = i >= saw ? AWAY : i >= chosen ? SAW : !q.list[i].keen ? PASSED : i >= talk ? KEEN : TALKS;
        if (st === q.state[i]) continue;
        q.state[i] = st;
        q.since[i] = calm ? 0 : now;
        changed = true;
      }
      if (changed && !q.raf) q.raf = requestAnimationFrame(draw);
    },
    [draw],
  );

  // keep the drawing the size of its box
  useEffect(() => {
    const el = canvas.current;
    const ph = phone.current;
    if (!el || !ph) return;
    const q = crowd.current;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === q.w && el.clientHeight === q.h) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      q.w = el.clientWidth;
      q.h = el.clientHeight;
      el.width = q.w * dpr;
      el.height = q.h * dpr;
      q.c = q.w < 600 ? 23 : Math.max(32, Math.min(42, q.w / 24));
      const a = el.getBoundingClientRect();
      const b = ph.getBoundingClientRect();
      q.list = people(q.w, q.h, q.c, { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height });
      q.state = [];
      const px = q.c * 0.74 * dpr;
      q.art = [...TONES.map((t) => stamp(PERSON, t, px)), stamp(BUBBLE, "#ffffff", px)];
      move(q.p, true);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(q.raf);
      q.raf = 0;
    };
  }, [move]);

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
      const pin = el.firstElementChild;
      const still = way < 100 || (!!pin && getComputedStyle(pin).position === "static");
      const p = still ? 1 : clamp(-el.getBoundingClientRect().top / (way * 0.88));
      if (p !== crowd.current.p) move(p, still);
      setStep(Math.min(2, Math.floor(p * 3)));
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
  }, [move]);

  const wa = whatsappLink("عايز خدمة الإعلانات الممولة.");

  return (
    <div className={s.track} ref={root}>
      <div className={s.pin}>
        {children}
        <div className={s.root}>
          <div className={s.side}>
            <p className={s.support}>
              <span>دعم الإعلان</span>
              <b key={step}>×{ar(step + 1)}</b>
            </p>
            <ol className={s.steps}>
              {STEPS.map((x, k) => (
                <li key={x.title} className={k === step ? s.now : k < step ? s.done : undefined}>
                  <b>{x.title}</b>
                  <span>{x.text}</span>
                </li>
              ))}
            </ol>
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
