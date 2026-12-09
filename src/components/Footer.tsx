import Link from "next/link";
import Wordmark from "./Wordmark";
import { nav, site } from "@/lib/site";
import { ar } from "@/lib/ar";
import s from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={`dark ${s.footer}`}>
      <div className={`wrap ${s.top}`}>
        <div className={s.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/dragon-emblem-3d.svg" alt="" width={56} height={63} loading="lazy" />
          <p>وكالة تسويق للمطاعم والكافيهات والحلواني.</p>
        </div>
        <nav aria-label="روابط الفوتر" className={s.nav}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="wrap">
        <Wordmark className={s.word} onDark />
      </div>

      <div className={`wrap ${s.bottom}`}>
        <span>
          © {ar(new Date().getFullYear())} <span className="ltr">{site.fullName}</span>
        </span>
        <span dir="ltr" className={s.credit}>
          Made by{" "}
          <a href="https://www.instagram.com/websity.eg/" target="_blank" rel="noopener noreferrer">
            Websity
          </a>
        </span>
      </div>
    </footer>
  );
}
