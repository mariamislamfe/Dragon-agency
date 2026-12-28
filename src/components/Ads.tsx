import { messageCosts } from "@/lib/ads";
import AdCrowd from "./AdCrowd";
import PriceDeck from "./PriceDeck";
import s from "./Ads.module.css";

const pounds = (n: number) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n);

/**
 * Media buying. Scrolling adds support to the ad: people nearby see it, the
 * interested ones light up and start talking (AdCrowd). No amounts and no
 * promised counts there; the real prices are in the screenshots under it.
 */
export default function Ads() {
  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <AdCrowd>
          <h2 id="ads-title" className={s.title}>
            الإعلانات الممولة. <span>مش بس رسايل، دي ناس مهتمة فعلًا ومن حواليك.</span>
          </h2>
        </AdCrowd>

        <div className={s.proof}>
          <div className={s.words}>
            <h3>والدليل من مدير الإعلانات نفسه.</h3>
            <p>تكلفة الرسالة الواحدة في إعلانات عملناها.</p>
          </div>
          <div className={s.deck}>
            <PriceDeck items={[...messageCosts].reverse().map((c) => ({ src: `/ads/${Math.round(c * 100)}.webp`, price: pounds(c) }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
