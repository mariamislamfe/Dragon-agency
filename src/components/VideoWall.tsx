import { reels } from "@/lib/reels";
import WallMotion from "./WallMotion";
import s from "./VideoWall.module.css";

/** Same order on every render (server and client), different per column. */
function columns(n: number, per: number, seed: number): string[][] {
  const ids = reels.map((r) => r.id);
  let x = seed;
  const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => {
    const pool = [...ids];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, per);
  });
}

/**
 * A tilted wall of the clients' real videos (their poster frames, 180px wide),
 * drifting up and down. Decoration only: hidden from screen readers. Columns
 * past the fifth are lazy, so phones (which show five) never load them.
 */
export default function VideoWall({ seed = 7, className = "" }: { seed?: number; className?: string }) {
  const cols = columns(7, 5, seed);
  return (
    <div className={`${s.wall} ${className}`} aria-hidden="true">
      <WallMotion />
      {cols.map((ids, c) => (
        <div key={c} className={`${s.col} ${c % 2 ? s.down : ""}`}>
          <div className={s.track}>
            {[...ids, ...ids].map((id, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={`/reels/thumb/${id}.webp`} alt="" width={180} height={320} loading={c < 5 ? "eager" : "lazy"} decoding="async" fetchPriority="low" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
