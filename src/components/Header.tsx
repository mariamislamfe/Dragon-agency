"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Wordmark from "./Wordmark";
import { nav } from "@/lib/site";
import s from "./Header.module.css";

export default function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`${s.header} ${solid || open ? s.solid : ""}`}>
      <div className={`wrap ${s.bar}`}>
        <Link href="/" className={s.brand} aria-label="Dragon، الرئيسية">
          {/* Same file as the hero dragon (the home page's largest image), so it loads first */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/dragon-emblem-ink.svg" alt="" width={30} height={34} className={s.mark} fetchPriority="high" />
          <Wordmark className={s.word} eager />
        </Link>

        <nav aria-label="القايمة الرئيسية" className={s.nav}>
          {nav.slice(0, -1).map((n) => (
            <Link key={n.href} href={n.href} className={s.link}>
              {n.label}
            </Link>
          ))}
        </nav>

        <Link href="/#contact" className={`btn btn-sun ${s.cta}`}>
          كلّمنا
        </Link>

        <button
          type="button"
          className={s.burger}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "اقفل القايمة" : "افتح القايمة"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>

      <div id="menu" className={`${s.menu} ${open ? s.menuOpen : ""}`} hidden={!open}>
        <nav aria-label="القايمة" className="wrap">
          {nav.map((n, i) => (
            <Link key={n.href} href={n.href} className={s.menuLink} style={{ transitionDelay: `${60 * i}ms` }} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
