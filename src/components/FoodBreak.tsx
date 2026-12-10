import Image from "next/image";
import s from "./FoodBreak.module.css";

/**
 * A pause between sections: the food itself, edge to edge, in frames from
 * videos Dragon shot for its clients, and one line over it.
 * Trial "food" in lib/look.ts.
 */
export default function FoodBreak({ frames, line }: { frames: string[]; line: React.ReactNode }) {
  return (
    <section className={s.band} aria-label="من الأكل اللي صوّرناه">
      <ul className={s.frames}>
        {frames.map((id) => (
          <li key={id}>
            <Image src={`/reels/${id}.webp`} alt="" fill sizes="(max-width: 760px) 50vw, 25vw" unoptimized />
          </li>
        ))}
      </ul>
      <p className={s.line}>{line}</p>
    </section>
  );
}
