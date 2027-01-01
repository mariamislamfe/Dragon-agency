import Image from "next/image";
import Link from "next/link";
import { brands, stats } from "@/lib/brands";
import { ar } from "@/lib/ar";
import VideoWall from "./VideoWall";
import s from "./Hero.module.css";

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
        <h1 id="hero-title" className={s.title}>
          رحلتنا بدأت معاكوا
          <br />
          <span className={s.l2}>من {ar(2022)} ومكمّلة.</span>
        </h1>
        <p className={s.lead}>
          <b><span>اشتغلنا مع أكتر من {ar(30)} براند مصري،</span> <span>وحققنا معاهم {ar(900)} مليون مشاهدة.</span></b>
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
