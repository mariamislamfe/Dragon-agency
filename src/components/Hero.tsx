import Link from "next/link";
import { ArrowDown } from "./Icons";
import s from "./Hero.module.css";

/**
 * The name, huge, with the 3D dragon standing in front of it (the dragon lives
 * on DragonStage's sticky layer, so it follows the visitor down).
 */
export default function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={s.name}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/dragon-wordmark.svg" alt="Dragon" width={1259} height={174} fetchPriority="high" />
        <span className="sr-only">، وكالة تسويق للمطاعم</span>
      </h1>

      <div className={`wrap ${s.foot}`}>
        <p className={s.line}>
          إعلانات <span className={s.red}>تجوّع.</span>
        </p>
        <p className={s.lead}>وكالة تسويق للمطاعم والكافيهات، من المحلة لكل الدلتا.</p>
        <div className={s.actions}>
          <Link href="/#work" className="btn btn-paper">
            شوف الشغل
            <ArrowDown />
          </Link>
          <Link href="/#contact" className="btn">
            كلّمنا
          </Link>
        </div>
      </div>
    </section>
  );
}
