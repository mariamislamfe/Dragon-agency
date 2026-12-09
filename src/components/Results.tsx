import { metricsFor, type Metric } from "@/lib/metrics";
import { ar } from "@/lib/ar";
import s from "./Results.module.css";

function fmt(m: Metric) {
  const n = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2, notation: m.value >= 100000 ? "compact" : "standard" }).format(m.value);
  return m.unit ? `${n} ${m.unit}` : n;
}

/**
 * Verified campaign results only. With no verified numbers the section
 * isn't rendered at all in production (in development it shows what's missing).
 */
export default function Results({ brand = "all", title = "الأرقام" }: { brand?: string; title?: string }) {
  const list = metricsFor(brand);

  if (!list.length) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <section className={`section ${s.results}`}>
        <div className="wrap">
          <p className="dev-note">
            <b>للتطوير فقط، مش هيظهر على الموقع:</b> قسم «{title}» مستني أرقام حقيقية من Dragon (الصرف، الوصول، الرسايل، تكلفة الرسالة، العائد على الإعلان) مع مصدرها. ضيفها في <span className="ltr">src/lib/metrics.ts</span> بعلامة verified.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={`section ${s.results}`} aria-labelledby={`results-${brand}`}>
      <div className="wrap">
        <div className="kicker">
          <h2 id={`results-${brand}`}>{title}</h2>
          <p>أرقام من حسابات الإعلانات نفسها، ومكتوب جنب كل رقم الفترة بتاعته.</p>
        </div>
        <dl className={s.grid}>
          {list.map((m) => (
            <div key={m.label} className={s.cell}>
              <dt>{m.label}</dt>
              <dd>{fmt(m)}</dd>
              <span className={s.period}>{ar(m.period)}</span>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
