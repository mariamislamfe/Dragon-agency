import Image from "next/image";
import Link from "next/link";
import { branchesPerCity, getBrand } from "@/lib/brands";
import { offers, openings, topReels, type Reel } from "@/lib/reels";
import { ar, arCount, arNum } from "@/lib/ar";
import { ArrowDown, Bubble, Eye, Heart } from "./Icons";
import HeroReel from "./HeroReel";
import s from "./Hero.module.css";

const totalBranches = Object.values(branchesPerCity()).reduce((t, n) => t + n, 0);

type Shot = { r: Reel; pos: string; pop: { icon: "heart" | "bubble" | "eye"; n: string; label: string } };

/**
 * Night navy, the promise, and the proof stacked around the 3D dragon (which
 * lives on DragonStage's sticky layer): three real reels from the clients'
 * pages in phones, with the numbers they got popping off them like
 * notifications. Under the promise, what Dragon actually does, each linked
 * to where the site shows it.
 */
export default function Hero() {
  const top = topReels[0];
  const offer = offers.find((r) => r.brand !== top?.brand) ?? offers[0];
  const opening = openings.find((r) => r.brand !== top?.brand && r.brand !== offer?.brand) ?? openings[0];
  const shots: Shot[] = [
    top && { r: top, pos: s.front, pop: { icon: "heart", n: arNum(top.likes ?? 0), label: "لايك" } },
    offer && { r: offer, pos: s.back1, pop: { icon: "bubble", n: arNum(offer.comments ?? 0), label: "كومنت على العرض" } },
    opening && { r: opening, pos: s.back2, pop: { icon: "eye", n: arCount(opening.views), label: "شافوا الافتتاح" } },
  ].filter(Boolean) as Shot[];

  const does = [
    { href: "/#videos", what: "ريلز وفيديو", proof: top ? `${arCount(top.views)} مشاهدة لفيديو` : "" },
    { href: "/#videos", what: "عروض بتتباع", proof: offer ? `${arNum(offer.comments ?? 0)} كومنت على عرض` : "" },
    { href: "/#map", what: "افتتاح فروع", proof: `${ar(totalBranches)} فرع على الخريطة` },
    { href: "/#ads", what: "إعلانات ممولة", proof: "من الجنيه للأوردر" },
  ];

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.copy}>
        <p className={s.where}>وكالة تسويق للمطاعم والكافيهات، من المحلة لكل الدلتا</p>
        <h1 id="hero-title" className={s.title}>
          <span className="sr-only">Dragon: </span>
          <span>إعلانات</span> <span className={s.l2}>تجوّع.</span>
        </h1>
        <p className={s.lead}>بنصوّر الأكل، بنكتب العرض، بنفتح الفرع، وبنموّل الإعلان. كله عند Dragon.</p>

        <ul className={s.does}>
          {does.map((d) => (
            <li key={d.what}>
              <Link href={d.href}>
                <b>{d.what}</b>
                <span>{d.proof}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className={s.actions}>
          <Link href="/#contact" className="btn btn-red">
            كلّمنا
          </Link>
          <Link href="/#work" className="btn">
            شوف الشغل
            <ArrowDown />
          </Link>
        </div>
      </div>

      <ul className={s.shots} aria-label="من شغلنا">
        {shots.map(({ r, pos, pop }, i) => {
          const b = getBrand(r.brand);
          const label = `${r.title}، ${b?.ar ?? ""}`;
          return (
            <li key={r.id} className={`${s.shot} ${pos}`} style={{ animationDelay: `${300 + i * 160}ms` }}>
              <figure className={s.phone}>
                {i === 0 ? (
                  <HeroReel src={r.src} poster={r.poster} label={label} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.poster} alt={label} width={270} height={480} decoding="async" fetchPriority="low" />
                )}
                <figcaption className={s.who}>
                  {b?.logo && <Image src={b.logo} alt="" width={28} height={28} unoptimized />}
                  <span>{b?.ar}</span>
                </figcaption>
              </figure>
              <Link href={`/work/${r.brand}`} className={s.pop} style={{ animationDelay: `${900 + i * 220}ms` }}>
                <span className={s.ic}>{pop.icon === "heart" ? <Heart /> : pop.icon === "bubble" ? <Bubble /> : <Eye />}</span>
                <b>{pop.n}</b>
                <span>{pop.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
