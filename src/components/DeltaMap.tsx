"use client";

import { useMemo, useState } from "react";
import { brands, cities, branchesPerCity, stats, type CityKey } from "@/lib/brands";
import { ar, year } from "@/lib/ar";
import s from "./DeltaMap.module.css";

// Stylised Nile Delta: fan outline and the two branches (lon, lat).
const FAN: [number, number][] = [
  [31.13, 30.19], [30.7, 30.55], [30.35, 30.95], [30.05, 31.25], [30.37, 31.46], [30.9, 31.58],
  [31.4, 31.56], [31.84, 31.52], [32.25, 31.28], [32.1, 30.95], [31.75, 30.55], [31.45, 30.3],
];
const ROSETTA: [number, number][] = [[31.13, 30.19], [30.95, 30.4], [30.8, 30.62], [30.82, 30.82], [30.65, 31.05], [30.5, 31.2], [30.37, 31.46]];
const DAMIETTA: [number, number][] = [[31.13, 30.19], [31.19, 30.47], [31.25, 30.7], [31.3, 30.95], [31.38, 31.04], [31.62, 31.25], [31.84, 31.52]];
const NILE: [number, number][] = [[31.23, 29.9], [31.13, 30.19]];

// Framed on the client cities, wide enough to fill the space beside the text;
// the Delta's edges run off the frame.
const X0 = 30.34, X1 = 32.07, Y0 = 29.93, Y1 = 31.22, W = 1000;
const H = Math.round((W * (Y1 - Y0)) / ((X1 - X0) * Math.cos((31 * Math.PI) / 180)));
const px = ([lon, lat]: [number, number]) => [((lon - X0) / (X1 - X0)) * W, ((Y1 - lat) / (Y1 - Y0)) * H] as const;
const path = (pts: [number, number][], close = false) =>
  "M" + pts.map((p) => px(p).map((v) => v.toFixed(1)).join(" ")).join("L") + (close ? "Z" : "");

const YEARS = [2022, 2023, 2024, 2025, 2026];
// Labels that would collide sit on the other side of their dot
const LABEL_SIDE: Partial<Record<CityKey, "start" | "end" | "up">> = { tala: "end", tanta: "end", shibin: "end", mahalla: "up", newcairo: "end", zayed: "end" };

const totalBranches = Object.values(branchesPerCity()).reduce((t, n) => t + n, 0);

export default function DeltaMap() {
  const [upTo, setUpTo] = useState<number>(2026);
  const live = useMemo(() => brands.filter((b) => year(b.since) <= upTo), [upTo]);
  const per = useMemo(() => branchesPerCity(live), [live]);
  const branches = Object.values(per).reduce((t, n) => t + n, 0);
  const uncounted = live.filter((b) => b.food && b.cities.length === 0).length;
  const ranked = (Object.keys(cities) as CityKey[]).filter((k) => per[k]).sort((a, b) => per[b] - per[a]);

  return (
    <section id="map" className={s.map} aria-labelledby="map-title">
        <div className={s.grid}>
          <div className={s.figure}>
            <svg viewBox={`0 0 ${W} ${H}`} className={s.svg} role="img" aria-label={`خريطة الدلتا: فروع عملاء Dragon لحد سنة ${upTo}`}>
              <path d={path(FAN, true)} className={s.fan} />
              <path d={path(NILE)} className={s.river} />
              <path d={path(ROSETTA)} className={s.river} />
              <path d={path(DAMIETTA)} className={s.river} />
              {(Object.keys(cities) as CityKey[]).map((k) => {
                const [x, y] = px([cities[k].lon, cities[k].lat]);
                const n = per[k];
                const r = n ? 12 + Math.sqrt(n) * 8 : 6;
                return (
                  <g key={k} className={n ? s.on : s.off}>
                    {n > 0 && <circle cx={x} cy={y} r={r * 1.9} className={s.halo} />}
                    <circle cx={x} cy={y} r={r} className={s.dot} />
                  </g>
                );
              })}
            </svg>

            {(Object.keys(cities) as CityKey[]).map((k) => {
              const [x, y] = px([cities[k].lon, cities[k].lat]);
              const side = LABEL_SIDE[k] ?? "start";
              const n = per[k];
              return (
                <span
                  key={k}
                  className={`${s.label} ${s[side]} ${n ? s.labelOn : ""}`}
                  style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
                >
                  {cities[k].ar}
                  {n > 0 && <b>{ar(n)}</b>}
                </span>
              );
            })}
            <span className={`${s.label} ${s.cairo}`} style={{ left: `${(px([31.24, 29.98])[0] / W) * 100}%`, top: `${(px([31.24, 29.98])[1] / H) * 100}%` }}>
              القاهرة
            </span>
          </div>

          <div className={s.panel}>
            <div className={s.title}>
              <h2 id="map-title">فين شغلنا</h2>
              <p>
                {ar(stats.brands)} براند بـ{ar(totalBranches)} فرع وأكتر، في {ar(stats.cities)} مدن.
              </p>
            </div>
            <div className={s.years} role="group" aria-label="اختار السنة">
              {YEARS.map((y) => (
                <button key={y} type="button" aria-pressed={upTo === y} onClick={() => setUpTo(y)}>
                  {ar(y)}
                </button>
              ))}
            </div>

            <dl className={s.count}>
              <div>
                <dd>{ar(live.length)}</dd>
                <dt>براند لحد {ar(upTo)}</dt>
              </div>
              <div>
                <dd>
                  {uncounted > 0 && "+"}
                  {ar(branches)}
                </dd>
                <dt>فرع على الخريطة</dt>
              </div>
            </dl>

            <ul className={s.cities}>
              {ranked.map((k) => (
                <li key={k}>
                  <span>{cities[k].ar}</span>
                  <span className={s.bar} style={{ width: `${(per[k] / Math.max(...ranked.map((r) => per[r]))) * 100}%` }} />
                  <span className={s.n}>{ar(per[k])}</span>
                </li>
              ))}
            </ul>
            <p className={s.note}>الرقم جنب كل مدينة = عدد الفروع، من العناوين المكتوبة على صفحات العملاء. فروع تومة وكونو مش مكتوبة، فمش محسوبة (عشان كده «+»). موڤا أونلاين.</p>
          </div>
        </div>
    </section>
  );
}
