import { branchesPerCity, cities, type CityKey } from "@/lib/brands";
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

// Labels that would collide sit on the other side of their dot
const LABEL_SIDE: Partial<Record<CityKey, "start" | "end" | "up">> = { tala: "end", tanta: "end", shibin: "end", mahalla: "up", newcairo: "start", nasrcity: "up", zayed: "end" };

/** Where the clients' shops are: the map and the cities' names, no counts. */
export default function DeltaMap() {
  const per = branchesPerCity();
  const here = (Object.keys(cities) as CityKey[]).filter((k) => per[k]).sort((a, b) => per[b] - per[a]);

  return (
    <section id="map" className={s.map} aria-labelledby="map-title">
      <div className={s.grid}>
        <div className={s.figure} aria-hidden="true">
          <svg viewBox={`0 0 ${W} ${H}`} className={s.svg}>
            <path d={path(FAN, true)} className={s.fan} />
            <path d={path(NILE)} className={s.river} />
            <path d={path(ROSETTA)} className={s.river} />
            <path d={path(DAMIETTA)} className={s.river} />
            {here.map((k) => {
              const [x, y] = px([cities[k].lon, cities[k].lat]);
              return (
                <g key={k}>
                  <circle cx={x} cy={y} r={34} className={s.halo} />
                  <circle cx={x} cy={y} r={17} className={s.dot} />
                </g>
              );
            })}
          </svg>

          {here.map((k) => {
            const [x, y] = px([cities[k].lon, cities[k].lat]);
            return (
              <span key={k} className={`${s.label} ${s[LABEL_SIDE[k] ?? "start"]}`} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}>
                {cities[k].ar}
              </span>
            );
          })}
        </div>

        <div className={s.panel}>
          <h2 id="map-title">فين شغلنا</h2>
          <ul className={s.cities}>
            {here.map((k) => (
              <li key={k}>{cities[k].ar}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
