import { whatsappLink } from "@/lib/site";
import { WhatsApp } from "./Icons";
import TrackedLink from "./TrackedLink";
import s from "./WhatsAppFab.module.css";

/** WhatsApp, one tap away on every page, in the corner where thumbs rest. */
export default function WhatsAppFab() {
  const wa = whatsappLink();
  if (!wa) return null;
  return (
    <TrackedLink href={wa} event="whatsapp" className={s.fab} external>
      <WhatsApp />
      <span className="sr-only">كلّمنا على واتساب</span>
    </TrackedLink>
  );
}
