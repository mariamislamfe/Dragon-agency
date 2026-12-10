import Image from "next/image";
import { ads, costPerMessage, roas } from "@/lib/ads";
import { arCount, arNum } from "@/lib/ar";
import { Bubble, Eye, Heart } from "./Icons";
import s from "./Ads.module.css";

const money = (n: number, digits = 0) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);

/** "١٠٠ ألف" for round thousands, exact otherwise */
const pounds = (n: number) => (n >= 10_000 && n % 1000 === 0 ? arCount(n) : money(n));

const icons = [Eye, Eye, Bubble, Heart];

/**
 * Media buying in three parts: what went in and what came back, the ad
 * itself as people saw it in their feed, and the steps in between.
 */
export default function Ads() {
  const values = ads.stages.map((st) => st.value);
  const lo = Math.log10(Math.min(...values));
  const hi = Math.log10(Math.max(...values));
  const width = (v: number) => 22 + ((Math.log10(v) - lo) / (hi - lo || 1)) * 78;

  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="ads-title">
            الإعلانات الممولة.
            <span> من الجنيه للأوردر.</span>
          </h2>
          {ads.sample && (
            <p className={s.sample} role="note">
              أرقام تجريبية لحد ما توصل أرقام Ads Manager
            </p>
          )}
        </div>

        <div className={s.grid}>
          {/* What went in, what came back */}
          <div className={s.money}>
            <p className={s.in}>
              <span>صرفنا على الإعلان</span>
              <b>
                {pounds(ads.spend)} <small>جنيه</small>
              </b>
            </p>
            <span className={s.arrow} aria-hidden="true" />
            <p className={s.out}>
              <span>رجعوا مبيعات</span>
              <b>
                {pounds(ads.sales)} <small>جنيه</small>
              </b>
            </p>
            <p className={s.roas}>
              كل جنيه رجّع <b>{money(roas, 1)}</b>، والرسالة جت بـ<b>{money(costPerMessage, 1)}</b> جنيه.
            </p>
            <p className={s.period}>{ads.period}{ads.source && `، ${ads.source}`}</p>
          </div>

          {/* The ad, as it showed up in the feed */}
          <figure className={s.phone} aria-label="شكل الإعلان على الموبايل">
            <div className={s.bar}>
              <span className={s.avatar} aria-hidden="true" />
              <span>
                <b>مطعمك</b>
                <small>ممول</small>
              </span>
            </div>
            <div className={s.shotWrap}>
            <Image
              src="/reels/1895555215128219.webp"
              alt="بوكس حلويات، من إعلان عملناه"
              width={540}
              height={960}
              sizes="(max-width: 860px) 60vw, 280px"
              className={s.shot}
            />
              <span className={s.tag}>فيديو متصور عشانك</span>
            </div>
            <div className={s.cta}>
              <span>كابشن يشد زبونك</span>
              <span className={s.send}>ابعت رسالة</span>
            </div>
          </figure>

          {/* The steps from the feed to the order */}
          <ol className={s.steps}>
            {ads.stages.map((st, i) => {
              const Icon = icons[i] ?? Eye;
              return (
                <li key={st.label}>
                  <Icon className={s.icon} />
                  <div>
                    <b>{arNum(st.value)}</b>
                    <span>
                      {st.label}
                      {st.note && <small dir="ltr">{st.note}</small>}
                    </span>
                    <i className={s.meter} style={{ width: `${width(st.value).toFixed(1)}%` }} aria-hidden="true" />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
