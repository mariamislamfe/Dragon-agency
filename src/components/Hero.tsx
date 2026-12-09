import Image from "next/image";
import Link from "next/link";
import { getBrand } from "@/lib/brands";
import { offers, openings, topReels, type Reel } from "@/lib/reels";
import { arCount, arNum } from "@/lib/ar";
import { ArrowDown } from "./Icons";
import s from "./Hero.module.css";

type Sticker = { r: Reel; n: string; label: string };

/**
 * A red field, the promise in huge type, and the 3D dragon standing in front
 * of it (the dragon lives on DragonStage's sticky layer, so it follows the
 * visitor down). Around it, three real results from the clients' own pages.
 */
export default function Hero() {
  const top = topReels[0];
  const offer = offers[0];
  const opening = openings[0];
  const stickers: Sticker[] = [
    top && { r: top, n: arCount(top.views), label: "مشاهدة لفيديو واحد" },
    offer && { r: offer, n: arNum(offer.comments ?? 0), label: "كومنت على عرض واحد" },
    opening && { r: opening, n: arCount(opening.views), label: "شافوا افتتاح الفرع" },
  ].filter(Boolean) as Sticker[];

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={s.title}>
        <span className="sr-only">Dragon، وكالة تسويق للمطاعم: </span>
        <span className={s.l1}>إعلانات</span>
        <span className={s.l2}>تجوّع.</span>
      </h1>

      <ul className={s.stickers} aria-label="من شغلنا">
        {stickers.map(({ r, n, label }, i) => {
          const b = getBrand(r.brand);
          return (
            <li key={r.id} className={s[`k${i}`]} style={{ animationDelay: `${400 + i * 140}ms` }}>
              <Link href={`/work/${r.brand}`} className={s.sticker}>
                {b?.logo && <Image src={b.logo} alt="" width={40} height={40} className={s.avatar} unoptimized />}
                <span className={s.sBody}>
                  <b>{n}</b>
                  <span>
                    {label}، {b?.ar}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className={`wrap ${s.foot}`}>
        <p className={s.lead}>وكالة تسويق للمطاعم والكافيهات، من المحلة لكل الدلتا.</p>
        <div className={s.actions}>
          <Link href="/#work" className="btn btn-ink">
            شوف الشغل
            <ArrowDown />
          </Link>
          <Link href="/#contact" className="btn btn-paper">
            كلّمنا
          </Link>
        </div>
      </div>
    </section>
  );
}
