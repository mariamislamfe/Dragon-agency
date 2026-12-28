import { highest, lowest, messageCosts, under } from "@/lib/ads";
import { ar } from "@/lib/ar";
import AdCrowd from "./AdCrowd";
import PriceDeck from "./PriceDeck";
import s from "./Ads.module.css";

const pounds = (n: number) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n);

/**
 * Media buying. The visitor sets a budget and watches the customers it brings
 * crowd around their ad, one bubble a message, at the prices Dragon really
 * paid; under it, the Ads Manager screenshots those prices come from.
 */
export default function Ads() {
  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <h2 id="ads-title" className={s.title}>
          الإعلانات الممولة. <span>زبون يكلّمك بأقل من {ar(under)} جنيه.</span>
        </h2>

        <AdCrowd />

        <div className={s.proof}>
          <dl className={s.range}>
            <div>
              <dt>الرسالة كلّفت من</dt>
              <dd>
                {pounds(lowest)} <small>جنيه</small>
              </dd>
            </div>
            <div>
              <dt>لحد</dt>
              <dd>
                {pounds(highest)} <small>جنيه</small>
              </dd>
            </div>
          </dl>
          <div className={s.deck}>
            <PriceDeck items={[...messageCosts].reverse().map((c) => ({ src: `/ads/${Math.round(c * 100)}.webp`, price: pounds(c) }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
