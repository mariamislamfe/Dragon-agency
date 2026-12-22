import Image from "next/image";
import Link from "next/link";
import { brands, stats } from "@/lib/brands";
import { reels } from "@/lib/reels";
import { ar } from "@/lib/ar";
import VideoWall from "./VideoWall";
import s from "./Hero.module.css";

const views = reels.reduce((t, r) => t + r.views, 0);

/**
 * A screening room. Behind the promise, a slow wall of every video Dragon
 * made for its clients; the proof is the background itself.
 */
export default function Hero() {
  const logos = brands.filter((b) => b.logo).slice(0, 10);
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <VideoWall />
      <div className={s.shade} />

      <div className={s.in}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-dragon-mark className={s.mark} src="/brand/dragon-emblem-3d.svg" alt="" width={64} height={72} />
        <h1 id="hero-title" className={s.title}>
          <span className="sr-only">Dragon، وكالة تسويق للمطاعم: </span>
          إعلانات
          <br />
          <span className={s.l2}>تجوّع.</span>
        </h1>
        <p className={s.lead}>
          كل الفيديوهات اللي ورا الكلام ده عملناها لبراندات بتشتغل معانا.{" "}
          <b>
            {ar(reels.length)} فيديو، اتشافوا أكتر من {ar(Math.floor(views / 1_000_000))} مليون مرة.
          </b>
        </p>
        <div className={s.actions}>
          <Link href="/#contact" className="btn btn-red">
            كلّمنا
          </Link>
          <Link href="/#work" className={`btn ${s.ghost}`}>
            شوف الشغل
          </Link>
        </div>
      </div>

      <div className={s.strip}>
        <p>
          {ar(stats.brands)} براند في {ar(stats.cities)} مدن بيشتغلوا معانا
        </p>
        <ul aria-label="من عملائنا">
          {logos.map((b) => (
            <li key={b.slug}>
              <Link href={`/work/${b.slug}`} aria-label={b.ar}>
                <Image src={b.logo!} alt="" width={40} height={40} unoptimized />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
