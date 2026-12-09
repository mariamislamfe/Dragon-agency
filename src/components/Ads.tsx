import { ads, costPerMessage, roas } from "@/lib/ads";
import { arNum } from "@/lib/ar";
import s from "./Ads.module.css";

const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

/**
 * Media buying as one stream: the money goes in at the top and the stream
 * narrows at each step to the orders at the bottom. Bar widths follow the
 * real ratios on a log scale, so the small steps stay visible.
 */
export default function Ads() {
  const values = ads.stages.map((st) => st.value);
  const lo = Math.log10(Math.min(...values));
  const hi = Math.log10(Math.max(...values));
  const width = (v: number) => 18 + ((Math.log10(v) - lo) / (hi - lo || 1)) * 82;

  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="ads-title">
            الإعلانات الممولة.
            <span> من الجنيه للأوردر.</span>
          </h2>
          <p>
            إحنا اللي بنعمل الإعلان وبنصرف عليه ونتابعه لحد ما يجيب أوردرات. ده شكل حملة واحدة من أولها لآخرها.
          </p>
        </div>

        {ads.sample && (
          <p className={s.sample} role="note">
            أرقام تجريبية. هتتغير بالأرقام الحقيقية من Ads Manager.
          </p>
        )}

        <div className={s.grid}>
          <ol className={s.stream}>
            <li className={s.spend}>
              <span className={s.label}>اتصرف على الإعلان</span>
              <span className={s.track}>
                <span className={s.bar} style={{ width: "100%" }} />
              </span>
              <span className={s.n}>
                {money(ads.spend)} <small>ج.م</small>
              </span>
            </li>
            {ads.stages.map((st) => (
              <li key={st.label}>
                <span className={s.label}>
                  {st.label}
                  {st.note && <small dir="ltr">{st.note}</small>}
                </span>
                <span className={s.track}>
                  <span className={s.bar} style={{ width: `${width(st.value).toFixed(1)}%` }} />
                </span>
                <span className={s.n}>{arNum(st.value)}</span>
              </li>
            ))}
          </ol>

          <div className={s.side}>
          <dl className={s.kpis}>
            <div>
              <dt>تكلفة الرسالة الواحدة</dt>
              <dd>
                {money(costPerMessage, 1)} <small>ج.م</small>
              </dd>
            </div>
            <div className={s.roas}>
              <dt>
                كل جنيه في الإعلان رجّع <small dir="ltr">ROAS</small>
              </dt>
              <dd>
                {money(roas, 1)} <small>جنيه</small>
              </dd>
            </div>
          </dl>
          <p className={s.period}>{ads.period}{ads.source && `، ${ads.source}`}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
