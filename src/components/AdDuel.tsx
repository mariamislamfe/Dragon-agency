"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode, type Ref, type SyntheticEvent } from "react";
import { whatsappLink } from "@/lib/site";
import { Bubble, Heart, Share, WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import s from "./AdDuel.module.css";

const REEL = "/reels/1401851897809474";
/** The food starts here; before it is the shop front, so the loop comes back to this second */
const FROM = 7.6;

/** The same restaurant on both phones: where the counts start and where the scroll takes them */
const START = { likes: 0, comments: 0, followers: 1500 };
const SLOW = { likes: 63, comments: 4, followers: 1512 };
const FAST = { likes: 9840, comments: 412, followers: 6200 };

const COMMENTS = ["شكله تحفة", "فرعكم فين؟", "لازم نجربه", "بكام؟", "جعت بسببكم", "رايحين النهارده", "أحلى من الصورة", "بيوصل لحد البيت؟", "طلبته وجاي"];
const MESSAGES = ["عايز أحجز لأربعة", "ممكن المنيو؟", "فيه توصيل؟", "أقرب فرع فين؟"];

const HEART = "M10 17.600C4.500 13.300 1.500 10.400 1.500 6.900A4.400 4.400 0 0 1 10 5a4.400 4.400 0 0 1 8.500 1.900c0 3.500-3 6.400-8.500 10.700Z";
const TONES = ["#fe2c55", "#ff5a7a", "#d31821"];
const LIFE = 1300; // ms a heart lives
const MOST = 60;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const digits = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });

type Counts = typeof START;
type Beat = { x: number; y: number; r: number; k: number; tone: number; at: number; drift: number };

function Screen({ fast, root, children, media }: { fast?: boolean; root: Ref<HTMLDivElement>; children?: ReactNode; media: ReactNode }) {
  return (
    <div className={s.screen} ref={root}>
      <Image src={`${REEL}.webp`} alt="" fill sizes="280px" unoptimized />
      {media}
      <div className={s.top}>
        <span className={s.avatar} />
        <span>
          <b>مطعمك</b>
          <small>
            <i data-n="followers">{digits.format(START.followers)}</i> متابع
          </small>
        </span>
      </div>
      <div className={s.rail}>
        <span className={fast ? s.loved : undefined}>
          <Heart />
          <i data-n="likes">{digits.format(0)}</i>
        </span>
        <span>
          <Bubble />
          <i data-n="comments">{digits.format(0)}</i>
        </span>
        <span>
          <Share />
        </span>
      </div>
      <div className={s.talk}>{children}</div>
    </div>
  );
}

/**
 * One video on two phones. The scroll likes the promoted one over and over, the
 * way people tap on TikTok, and its followers, comments and messages climb; the
 * other one crawls. The second screen is painted from the first one's video, so
 * the file is downloaded and decoded once.
 */
export default function AdDuel({ children }: { children: ReactNode }) {
  const [said, setSaid] = useState(0);
  const [slowSaid, setSlowSaid] = useState(false);
  const [asked, setAsked] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const fast = useRef<HTMLDivElement>(null);
  const slow = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const copy = useRef<HTMLCanvasElement>(null);
  const q = useRef({ p: 0, extra: 0, raf: 0, hearts: [] as Beat[], art: [] as HTMLCanvasElement[], box: { x: 0, y: 0, w: 0, h: 0 }, calm: true, size: 30 });

  const write = useCallback(() => {
    const put = (el: HTMLElement | null, to: Counts, p: number, extra: number) => {
      if (!el) return;
      for (const key of ["likes", "comments", "followers"] as const) {
        const node = el.querySelector(`[data-n="${key}"]`);
        const v = START[key] + (to[key] - START[key]) * p + (key === "likes" ? extra : 0);
        if (node) node.textContent = digits.format(Math.floor(v));
      }
    };
    const { p, extra } = q.current;
    put(fast.current, FAST, p ** 1.5, extra);
    put(slow.current, SLOW, p, 0);
  }, []);

  const fly = useCallback(() => {
    const c = q.current;
    c.raf = 0;
    const el = sky.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const now = performance.now();
    const dpr = el.width / Math.max(1, el.clientWidth);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, el.clientWidth, el.clientHeight);
    c.hearts = c.hearts.filter((h) => now - h.at < LIFE);
    for (const h of c.hearts) {
      const t = (now - h.at) / LIFE;
      // lands big, settles, then floats away
      const pop = t < 0.12 ? 0.4 + (t / 0.12) * 0.9 : t < 0.22 ? 1.3 - ((t - 0.12) / 0.1) * 0.3 : 1 + (t - 0.22) * 0.35;
      const size = c.size * h.k * pop;
      g.save();
      g.globalAlpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
      g.translate(h.x + h.drift * t * t, h.y - c.box.h * 0.3 * t * t);
      g.rotate(h.r);
      g.drawImage(c.art[h.tone], -size / 2, -size / 2, size, size);
      g.restore();
    }
    if (c.hearts.length) c.raf = requestAnimationFrame(fly);
  }, []);

  const beat = useCallback(
    (n: number, at?: { x: number; y: number }) => {
      const c = q.current;
      if (c.calm || !c.art.length) return;
      const { x, y, w, h } = c.box;
      for (let i = 0; i < n && c.hearts.length < MOST; i++)
        c.hearts.push({
          x: at ? at.x + (Math.random() - 0.5) * 18 : x + w * (0.12 + Math.random() * 0.76),
          y: at ? at.y : y + h * (0.42 + Math.random() * 0.36),
          r: (Math.random() - 0.5) * 0.9,
          k: 0.65 + Math.random() * 0.75,
          tone: Math.floor(Math.random() * TONES.length),
          at: performance.now(),
          drift: (Math.random() - 0.5) * 90,
        });
      if (!c.raf) c.raf = requestAnimationFrame(fly);
    },
    [fly],
  );

  // the hearts' canvas follows the size of the stage
  useEffect(() => {
    const el = sky.current;
    const c = q.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const a = el.getBoundingClientRect();
      const b = fast.current?.getBoundingClientRect();
      if (!b || !a.width) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      el.width = Math.round(a.width * dpr);
      el.height = Math.round(a.height * dpr);
      c.box = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      c.size = Math.max(26, b.width * 0.17);
      c.art = TONES.map((tone) => {
        const cut = document.createElement("canvas");
        cut.width = cut.height = Math.ceil(c.size * 1.5 * dpr);
        const g = cut.getContext("2d");
        if (g) {
          g.scale(cut.width / 20, cut.width / 20);
          g.fillStyle = tone;
          g.fill(new Path2D(HEART));
        }
        return cut;
      });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(c.raf);
      c.raf = 0;
      c.hearts = [];
    };
  }, []);

  // the scroll is the support: hearts for every bit of it, and the counts follow
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const c = q.current;
    let raf = 0;
    let owed = 0;
    const read = () => {
      raf = 0;
      const still = !!pin.current && getComputedStyle(pin.current).position === "static";
      const way = Math.max(1, el.offsetHeight - innerHeight);
      const p = still ? 1 : clamp(-el.getBoundingClientRect().top / (way * 0.9));
      if (p === c.p) return;
      if (p > c.p && !still) {
        owed += (p - c.p) * (40 + 90 * p);
        const n = Math.floor(owed);
        owed -= n;
        if (n) beat(Math.min(n, 5));
      }
      c.p = p;
      write();
      setSaid(Math.round(p * COMMENTS.length));
      setSlowSaid(p > 0.7);
      setAsked(p < 0.3 ? 0 : Math.min(MESSAGES.length, 1 + Math.floor((p - 0.3) / 0.17)));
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
  }, [beat, write]);

  // while it is on screen: the video plays, its copy is painted, and likes keep landing
  useEffect(() => {
    const el = stage.current;
    const c = q.current;
    const v = video.current;
    const to = copy.current;
    if (!el || !v || !to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    c.calm = false;
    let on = false;
    let frame = 0;
    let likes: ReturnType<typeof setInterval> | undefined;
    let last = 0;
    const g = to.getContext("2d");
    const paint = (now: number) => {
      frame = 0;
      if (!on) return;
      if (now - last > 40 && v.readyState > 1 && g) {
        last = now;
        const w = Math.round(to.clientWidth * Math.min(1.5, devicePixelRatio || 1));
        const h = Math.round((w * to.clientHeight) / Math.max(1, to.clientWidth));
        if (to.width !== w || to.height !== h) {
          to.width = w;
          to.height = h;
        }
        const k = Math.max(w / v.videoWidth, h / v.videoHeight);
        g.drawImage(v, (w - v.videoWidth * k) / 2, (h - v.videoHeight * k) / 2, v.videoWidth * k, v.videoHeight * k);
      }
      frame = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting === on) return;
        on = e.isIntersecting;
        if (!on) {
          v.pause();
          clearInterval(likes);
          return;
        }
        v.play().catch(() => {});
        if (!frame) frame = requestAnimationFrame(paint);
        likes = setInterval(() => {
          if (c.p < 0.15 || document.hidden) return;
          beat(c.p > 0.6 ? 2 : 1);
          c.extra += c.p > 0.6 ? 3 : 1;
          write();
        }, 420);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(likes);
      cancelAnimationFrame(frame);
      c.calm = true;
    };
  }, [beat, write]);

  const replay = (e: SyntheticEvent<HTMLVideoElement>) => {
    e.currentTarget.currentTime = FROM;
    e.currentTarget.play().catch(() => {});
  };

  // tapping the phone likes it, as on TikTok
  const tap = (e: PointerEvent) => {
    const a = sky.current?.getBoundingClientRect();
    if (!a) return;
    beat(3, { x: e.clientX - a.left, y: e.clientY - a.top });
    q.current.extra += 1;
    write();
  };

  const wa = whatsappLink("عايز خدمة الإعلانات الممولة.");
  const shown = COMMENTS.slice(0, said).slice(-3);

  return (
    <div className={s.track} ref={root}>
      <div className={s.pin} ref={pin}>
        <div className={s.side}>
          {children}
          {wa && (
            <TrackedLink href={wa} event="whatsapp" className="btn btn-red" external>
              <WhatsApp />
              عايز الخدمة دي
            </TrackedLink>
          )}
        </div>

        <div className={s.stage} ref={stage}>
          <figure className={s.slow}>
            <figcaption>من غير إعلان</figcaption>
            <div aria-hidden="true">
              <Screen root={slow} media={<canvas ref={copy} />}>
                {slowSaid && <p>حلو</p>}
              </Screen>
            </div>
          </figure>

          <figure className={s.fast}>
            <figcaption>مع إعلان من دراجون</figcaption>
            <div aria-hidden="true" onPointerDown={tap}>
              <Screen fast root={fast} media={<video ref={video} src={`${REEL}.mp4#t=${FROM}`} onEnded={replay} muted playsInline preload="none" />}>
                {shown.map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </Screen>
              <ul className={s.inbox}>
                {MESSAGES.map((x, k) => (
                  <li key={x} data-in={k < asked ? "" : undefined}>
                    <Bubble />
                    <span>
                      <small>رسالة جديدة</small>
                      {x}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </figure>
          <canvas ref={sky} className={s.sky} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
