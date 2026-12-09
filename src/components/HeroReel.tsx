"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The front phone in the hero. On a laptop it starts playing (muted) once the
 * page has finished loading, so it never competes with the first paint; on a
 * phone it waits for a tap, to spare the visitor's data.
 */
export default function HeroReel({ src, poster, label }: { src: string; poster: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const wide = matchMedia("(min-width: 861px)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!wide || reduce || save) return;
    let t = 0;
    const go = () => {
      t = window.setTimeout(() => {
        el.src = src;
        el.play().then(() => setPlaying(true)).catch(() => {});
      }, 1200);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", go);
    };
  }, [src]);

  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (!el.getAttribute("src")) el.src = src;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
    else {
      el.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <video ref={v} poster={poster} muted loop playsInline preload="none" aria-label={label} />
      <button type="button" data-play={playing ? "on" : "off"} onClick={toggle} aria-label={playing ? "وقّف الفيديو" : "شغّل الفيديو"}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </>
  );
}
