import Image from "next/image";
import Link from "next/link";
import FeatureCase from "./FeatureCase";
import { brands, featured, hasPage } from "@/lib/brands";
import { ar, year } from "@/lib/ar";
import s from "./Work.module.css";

export default function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className={`wrap ${s.head}`}>
        <h2 id="work-title">
          {ar(featured.length)} براندات.
          <br />
          <span>كانوا فين، وبقوا فين.</span>
        </h2>
      </div>

      <div className={s.stack}>
        {featured.map((b, i) => (
          <FeatureCase key={b.slug} b={b} flip={i % 2 === 1} />
        ))}

        {/* Every client, as a wall of logos (oldest first). It sits inside the
            stack, so it slides over the last brand like the next card would. */}
        <div className={s.wallBand}>
      <div className={`wrap ${s.wallWrap}`}>
        <div className={s.wallHead}>
          <h2 id="clients-title">كل عملائنا</h2>
          <p>{ar(brands.length)} براند من {ar(year(brands[0].since))}. دوس على أي براند تشوف نتايجه.</p>
        </div>

        <ul className={s.wall} aria-labelledby="clients-title">
          {brands.map((b) => {
            const inner = (
              <>
                <span className={s.logoBox}>
                  {b.logo ? (
                    <Image src={b.logo} alt="" width={160} height={160} sizes="96px" className={s.logo} unoptimized />
                  ) : (
                    <span className={s.noLogo}>{b.ar}</span>
                  )}
                </span>
                <span className={s.name}>{b.ar}</span>
                <span className={s.year}>{ar(year(b.since))}</span>
              </>
            );
            return (
              <li key={b.slug}>
                {hasPage(b) ? (
                  <Link href={`/work/${b.slug}`} className={s.tile}>
                    {inner}
                    <span className="sr-only">، شوف نتايجه</span>
                  </Link>
                ) : (
                  <span className={s.tile}>{inner}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      </div>
      </div>
    </section>
  );
}
