import { site, whatsappLink, hasAnyContact } from "@/lib/site";
import { ArrowOut, Phone, WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import VideoWall from "./VideoWall";
import s from "./Contact.module.css";

export default function Contact() {
  const wa = whatsappLink();
  const c = site.contact;
  const socials = [
    { href: c.facebook, label: "فيسبوك" },
    { href: c.instagram, label: "إنستجرام" },
    { href: c.tiktok, label: "تيك توك" },
  ].filter((x) => x.href);

  return (
    <section id="contact" className={s.contact} aria-labelledby="contact-title">
      <VideoWall seed={31} className={s.wall} />
      <div className={s.shade} />
      <div className={`wrap ${s.inner}`}>
        <h2 id="contact-title" className={s.title}>
          يلا نفتح نفس الناس
          <br />
          على مطعمك.
        </h2>

        <div className={s.side}>
          <p className={s.text}>
            قولّنا عندك كام فرع، ونبعتلك الباقة وسعرها.
          </p>

          <div className={s.actions}>
            {wa && (
              <TrackedLink href={wa} event="whatsapp" className="btn btn-red" external>
                <WhatsApp />
                بكام الباقة؟
              </TrackedLink>
            )}
            {c.phone && (
              <TrackedLink href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} event="phone" className="btn">
                <Phone />
                <span className="ltr">{c.phone}</span>
              </TrackedLink>
            )}
            {c.email && (
              <TrackedLink href={`mailto:${c.email}`} event="email" className="btn">
                <span className="ltr">{c.email}</span>
              </TrackedLink>
            )}
          </div>

          {socials.length > 0 && (
            <ul className={s.socials}>
              {socials.map((x) => (
                <li key={x.label}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.label}
                    <ArrowOut />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {!hasAnyContact() && process.env.NODE_ENV !== "production" && (
            <p className="dev-note">
              <b>للتطوير فقط:</b> ضيف رقم واتساب Dragon وباقي وسايل التواصل في <span className="ltr">src/lib/site.ts</span>. الزراير بتظهر لوحدها أول ما تتكتب.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
