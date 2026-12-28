import { messageCosts } from "@/lib/ads";
import AdDuel from "./AdDuel";
import PriceDeck from "./PriceDeck";
import s from "./Ads.module.css";

const pounds = (n: number) =>
  new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(n);

/**
 * Media buying: the same video with and without a promoted ad (AdDuel), then
 * the real prices in the screenshots under it.
 */
export default function Ads() {
  return (
    <section id="ads" className={s.ads} aria-labelledby="ads-title">
      <div className="wrap">
        <AdDuel>
          <h2 id="ads-title" className={s.title}>
            الإعلانات الممولة. <span>نفس الفيديو، بس وصل للناس الصح.</span>
          </h2>
        </AdDuel>

        <div className={s.proof}>
          <div className={s.words}>
            <h3>إعلانات عملناها، ونتايجها قدامك.</h3>
            <p>كل صورة فيها تكلفة الرسالة الواحدة.</p>
          </div>
          <div className={s.deck}>
            <PriceDeck items={[...messageCosts].reverse().map((c) => ({ src: `/ads/${Math.round(c * 100)}.webp`, price: pounds(c) }))} />
          </div>
        </div>
      </div>
    </section>
  );
}
