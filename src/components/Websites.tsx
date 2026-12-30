"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/lib/site";
import { benIstanbul as web } from "@/lib/websites";
import { WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import s from "./Websites.module.css";

const END = 0.95;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

function Strip({ kind, near }: { kind: "d" | "m"; near: boolean }) {
  return (
    <div className={s.strip} data-strip>
      {web.shots.map((x) => (
        <div key={x.name} style={{ aspectRatio: `${kind === "d" ? 1440 : 560} / ${x[kind]}` }}>
          {near && <Image src={`/web/${web.slug}/${kind}-${x.name}.webp`} alt="" fill sizes="100vw" unoptimized loading="lazy" />}
        </div>
      ))}
    </div>
  );
}

/**
 * The restaurant's own website on a laptop and a phone; the page's scroll
 * carries on inside both of them.
 */
export default function Websites() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    const box = pin.current;
    if (!el || !box) return;
    let raf = 0;
    let still = false;
    let strips: { el: HTMLElement; tops: number[]; most: number }[] = [];

    const measure = () => {
      still = getComputedStyle(box).position === "static";
      strips = [...box.querySelectorAll<HTMLElement>("[data-strip]")]
        .filter((x) => x.offsetHeight)
        .map((x) => ({
          el: x,
          tops: [...x.children].map((c) => (c as HTMLElement).offsetTop),
          most: x.offsetHeight - x.parentElement!.clientHeight,
        }));
    };

    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight * 1.5 || r.bottom < -innerHeight * 0.5) return;
      const p = still ? 0 : clamp(-r.top / Math.max(1, el.offsetHeight - innerHeight));
      // it rests on every section, then moves to the next
      const last = web.shots.length - 1;
      const at = clamp(p / END) * last;
      const i = Math.min(last - 1, Math.floor(at));
      const go = smooth(clamp((at - i - 0.25) / 0.5));
      for (const x of strips) {
        const y = x.tops[i] + (x.tops[i + 1] - x.tops[i]) * go;
        x.el.style.transform = `translateY(${-Math.min(y, x.most)}px)`;
      }
      setStep(still ? web.steps.length : web.shots[go > 0.5 ? i + 1 : i].step);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => {
      measure();
      ask();
    });
    ro.observe(box);
    addEventListener("scroll", ask, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
    };
  }, []);

  const wa = whatsappLink("عايز ويبسايت لمطعمي.");

  return (
    <section id="web" ref={root} className={s.track} aria-labelledby="web-title">
      <div className={s.pin} ref={pin}>
        <div className={`wrap ${s.in}`}>
          <div className={s.side}>
            <h2 id="web-title">
              ويبسايت لمطعمك، <span>حلو زي أكلك.</span>
            </h2>
            <ol className={s.steps}>
              {web.steps.map((x, k) => (
                <li key={x} data-on={k === step || step === web.steps.length ? "" : undefined}>
                  {x}
                </li>
              ))}
            </ol>
            <div className={s.go}>
              {wa && (
                <TrackedLink href={wa} event="whatsapp" className="btn btn-red" external>
                  <WhatsApp />
                  عايز ويبسايت
                </TrackedLink>
              )}
              <a href={web.url} target="_blank" rel="noopener noreferrer" className="btn" aria-label={`افتحه وجرّبه، ويبسايت ${web.brand}`}>
                افتحه وجرّبه
              </a>
            </div>
          </div>

          <div className={s.stage} aria-hidden="true">
            <div className={s.laptop}>
              <div className={s.lid}>
                <div className={s.screen}>
                  <Strip kind="d" near={near} />
                </div>
              </div>
              <div className={s.base} />
            </div>
            <div className={s.phone}>
              <div className={s.screen}>
                <Strip kind="m" near={near} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
