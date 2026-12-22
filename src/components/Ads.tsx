import Image from "next/image";
import { highest, lowest, messageCosts, under } from "@/lib/ads";
import { ar } from "@/lib/ar";
import { Bubble } from "./Icons";
import s from "./Ads.module.css";

const pounds = (n: number) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n);

/**
 * Media buying in three parts: what a customer's message costs, the ad
 * itself as people saw it in their feed, and the cost in each result.
 */
export default function Ads() {
  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="ads-title">
            الإعلانات الممولة.
            <span> زبون يبعتلك بنفسه.</span>
          </h2>
        </div>

        <div className={s.grid}>
          {/* What one message costs */}
          <div className={s.money}>
            <p className={s.out}>
              <span>الرسالة من زبون بأقل من</span>
              <b>
                {ar(under)} <small>جنيه</small>
              </b>
            </p>
            <p className={s.roas}>
              تكلفة الرسالة في إعلاناتنا من <b>{pounds(lowest)}</b> لـ <b>{pounds(highest)}</b> جنيه.
            </p>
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

          {/* Every result, cheapest first; a full bar would be the round figure */}
          <div className={s.costs}>
            <h3>
              <Bubble />
              تكلفة الرسالة بالجنيه
            </h3>
            <ol>
              {messageCosts.map((c) => (
                <li key={c}>
                  <b>{pounds(c)}</b>
                  <span className={s.rail} aria-hidden="true">
                    <i style={{ width: `${(c / under) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
