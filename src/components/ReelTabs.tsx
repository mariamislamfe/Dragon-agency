"use client";

import { useRef, useState } from "react";
import ReelCard from "./ReelCard";
import { getBrand } from "@/lib/brands";
import type { HomeTab, Reel } from "@/lib/reels";
import s from "./Reels.module.css";

const allTabs = [
  { key: "top", label: "الأعلى مشاهدة", note: "أكتر الفيديوهات اللي الناس شافتها." },
  { key: "offers", label: "عروض جابت كومنتات", note: "«كومنت ونبعتلك التفاصيل»، والناس كومنتت بالآلاف." },
  { key: "openings", label: "افتتاحات", note: "فروع جديدة، من التشويقة ليوم الافتتاح." },
] as const;

/** The videos people actually watched, with their numbers, on one screen. */
export default function ReelTabs({ lists }: { lists: Record<HomeTab, Reel[]> }) {
  const tabs = allTabs.filter((x) => lists[x.key].length);
  const [tab, setTab] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const t = tabs[tab];
  if (!t) return null;

  const card = (r: Reel) => {
    const b = getBrand(r.brand);
    return <ReelCard key={r.id} r={r} brand={b?.ar ?? r.brand} logo={b?.logo} auto={t.key === "top"} under={t.key === "top" ? "brand" : "all"} />;
  };

  // RTL: the row starts on the right, "next" scrolls left
  const scroll = (dir: 1 | -1) => row.current?.scrollBy({ left: -dir * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section id="videos" className={`dark ${s.section}`} aria-labelledby="videos-title">
      <div className={`wrap ${s.head}`}>
        <div>
          <h2 id="videos-title">
            فيديوهات اتشافت <span>ملايين المرات.</span>
          </h2>
          <p className={s.note}>{t.note}</p>
        </div>

        <div className={s.tabs} role="tablist" aria-label="نوع الفيديوهات">
          {tabs.map((x, i) => (
            <button
              key={x.key}
              type="button"
              role="tab"
              id={`tab-${x.key}`}
              aria-selected={i === tab}
              aria-controls="videos-row"
              className={s.tab}
              onClick={() => {
                setTab(i);
                row.current?.scrollTo({ left: 0 });
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.rail}>
        <div ref={row} id="videos-row" role="tabpanel" aria-labelledby={`tab-${t.key}`} className={`wrap ${s.row}`} key={t.key}>
          {lists[t.key].map(card)}
        </div>
        <button type="button" className={`${s.arrow} ${s.prev}`} onClick={() => scroll(-1)} aria-label="الفيديوهات اللي قبل">
          <span aria-hidden="true">›</span>
        </button>
        <button type="button" className={`${s.arrow} ${s.next}`} onClick={() => scroll(1)} aria-label="فيديوهات تانية">
          <span aria-hidden="true">‹</span>
        </button>
      </div>
    </section>
  );
}
