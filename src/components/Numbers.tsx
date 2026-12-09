import { ar } from "@/lib/ar";
import { stats, totalAudience } from "@/lib/brands";
import s from "./Numbers.module.css";

/** Four numbers instead of a paragraph. Slides up over the dragon. */
export default function Numbers() {
  const millions = Math.floor(totalAudience / 1_000_000);
  return (
    <section className={s.band} aria-label="Dragon بالأرقام">
      <dl className={`wrap ${s.numbers}`}>
        <div>
          <dt>براند اشتغلنا معاه</dt>
          <dd>{ar(stats.brands)}</dd>
        </div>
        {millions > 0 && (
          <div>
            <dt>متابع على صفحات عملائنا</dt>
            <dd>+{ar(millions)} مليون</dd>
          </div>
        )}
        <div>
          <dt>مدن في مصر</dt>
          <dd>{ar(stats.cities)}</dd>
        </div>
        <div>
          <dt>بدأنا</dt>
          <dd>{ar(stats.firstYear)}</dd>
        </div>
      </dl>
    </section>
  );
}
