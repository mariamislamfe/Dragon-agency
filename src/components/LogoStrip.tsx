import Image from "next/image";
import { brands } from "@/lib/brands";
import s from "./LogoStrip.module.css";

/** A slow ribbon of client logos under the hero. Pure CSS; stops for reduced motion. */
export default function LogoStrip() {
  const withLogo = brands.filter((b) => b.logo);
  return (
    <section className={s.strip} aria-label="عملاء Dragon">
      <ul className={s.track}>
        {[0, 1].map((copy) =>
          withLogo.map((b) => (
            <li key={`${copy}-${b.slug}`} aria-hidden={copy === 1 || undefined}>
              <Image src={b.logo!} alt={copy === 0 ? b.ar : ""} width={96} height={96} sizes="96px" className={s.logo} unoptimized />
            </li>
          )),
        )}
      </ul>
    </section>
  );
}
