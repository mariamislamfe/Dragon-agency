import { getContent } from "@/lib/content";
import { inRow, type Reel } from "@/lib/reels";
import WallMotion from "./WallMotion";
import s from "./VideoWall.module.css";

/** Same order on every render. The best-looking videos are always dealt in,
    and nothing repeats until every video has had its place. */
function columns(reels: Reel[], n: number, per: number, seed: number): Reel[][] {
  let x = seed;
  const rnd = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  const mix = (l: Reel[]) => l.map((r) => [rnd(), r] as const).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const deck = [...mix(reels.filter((r) => inRow(r, "best"))), ...mix(reels.filter((r) => !inRow(r, "best")))];
  if (!deck.length) return [];
  const cols = Array.from({ length: n }, (_, c) => Array.from({ length: per }, (_, i) => deck[(i * n + c) % deck.length]));
  return cols.map(mix);
}

/**
 * A tilted wall of the clients' real videos (their poster frames, 180px wide),
 * drifting up and down. Decoration only: hidden from screen readers. Columns
 * past the fifth are lazy, so phones (which show five) never load them.
 */
export default async function VideoWall({ seed = 7, className = "" }: { seed?: number; className?: string }) {
  const cols = columns((await getContent()).reels.filter((r) => r.hero), 7, 5, seed);
  return (
    <div className={`${s.wall} ${className}`} aria-hidden="true">
      <WallMotion />
      {cols.map((col, c) => (
        <div key={c} className={`${s.col} ${c % 2 ? s.down : ""}`}>
          <div className={s.track}>
            {[...col, ...col].map((r, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={r.thumb} alt="" width={180} height={320} loading={c < 5 ? "eager" : "lazy"} decoding="async" fetchPriority="low" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
