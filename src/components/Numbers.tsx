import { ar } from "@/lib/ar";
import { stats, totalAudience } from "@/lib/brands";
import s from "./Numbers.module.css";

/**
 * Dragon in one sentence, where the numbers are the sentence's loudest words.
 * Reads like speech, not like a dashboard of four boxes.
 */
export default function Numbers() {
  const millions = Math.floor(totalAudience / 1_000_000);
  return (
    <section className={s.band} aria-label="Dragon بالأرقام">
      <p className={`wrap ${s.line}`}>
        <span>
          <b>{ar(stats.brands)}</b> براند
        </span>{" "}
        <span>
          في <b>{ar(stats.cities)}</b> مدن،
        </span>{" "}
        {millions > 0 && (
          <>
            <span>
              صفحاتهم فيها <b className={s.hot}>+{ar(millions)} مليون</b> متابع،
            </span>{" "}
          </>
        )}
        <span>
          من <b>{ar(stats.firstYear)}</b> لحد النهارده
        </span>
      </p>
    </section>
  );
}
