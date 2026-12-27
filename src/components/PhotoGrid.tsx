"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/reels";
import { ar } from "@/lib/ar";
import { ArrowForward } from "./Icons";
import s from "./PhotoGrid.module.css";

const FIRST = 8;

/** The brand's photos, in their own shapes. A tap opens one large. */
export default function PhotoGrid({ photos, brand }: { photos: Photo[]; brand: string }) {
  const [all, setAll] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const x0 = useRef<number | null>(null);
  const n = photos.length;
  const shown = all ? photos : photos.slice(0, FIRST);
  const p = at === null ? null : photos[at];

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (at !== null && !d.open) d.showModal();
    if (at === null && d.open) d.close();
    document.documentElement.style.overflow = at === null ? "" : "hidden";
    return () => void (document.documentElement.style.overflow = "");
  }, [at]);

  const go = (d: number) => setAt((v) => (v === null ? v : (v + d + n) % n));

  return (
    <div className="wrap">
      <ul className={s.grid}>
        {shown.map((x, i) => (
          <li key={x.id}>
            <button type="button" onClick={() => setAt(i)} aria-label={`كبّر الصورة: ${x.alt || brand}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.small} alt={x.alt || brand} width={x.width} height={x.height} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      {!all && n > FIRST && (
        <button type="button" className={`btn ${s.more}`} onClick={() => setAll(true)}>
          شوف كل الصور ({ar(n)})
        </button>
      )}

      <dialog
        ref={box}
        className={s.box}
        aria-label={`صور ${brand}`}
        onClose={() => setAt(null)}
        onClick={(e) => e.target === e.currentTarget && setAt(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(1);
          if (e.key === "ArrowRight") go(-1);
        }}
        onPointerDown={(e) => (x0.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = x0.current === null ? 0 : e.clientX - x0.current;
          x0.current = null;
          if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1);
        }}
      >
        {p && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={p.id} src={p.src} alt={p.alt || brand} width={p.width} height={p.height} draggable={false} />
            <button type="button" className={s.close} onClick={() => setAt(null)} aria-label="اقفل">
              ×
            </button>
            {n > 1 && (
              <div className={s.nav}>
                <button type="button" onClick={() => go(-1)} aria-label="الصورة اللي قبلها">
                  <ArrowForward className={s.back} />
                </button>
                <span>
                  {ar((at ?? 0) + 1)} من {ar(n)}
                </span>
                <button type="button" onClick={() => go(1)} aria-label="الصورة اللي بعدها">
                  <ArrowForward />
                </button>
              </div>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
