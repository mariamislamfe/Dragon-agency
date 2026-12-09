/**
 * Agency details, from Dragon's own Facebook page (Intro box, 2026-12-09).
 * Fill the rest in from Dragon — every empty value is simply
 * hidden on the site, never shown as a dead link.
 */
export const site = {
  name: "Dragon",
  fullName: "Dragon Marketing Agency",
  description:
    "Dragon وكالة تسويق للمطاعم والكافيهات من المحلة الكبرى: إدارة صفحات، تصوير ريلز، عروض، وافتتاحات فروع.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  contact: {
    /** International format, digits only, e.g. "201001234567" */
    whatsapp: "",
    /** Display + dial format, e.g. "+20 100 123 4567" */
    phone: "+20 106 459 8029",
    email: "dragonmarketing7@gmail.com",
    facebook: "https://www.facebook.com/Dragon.marketing.agency1",
    instagram: "",
    tiktok: "",
  },

  /** Pre-filled WhatsApp message for the "how much?" button. */
  whatsappMessage: "أهلاً Dragon، عندي مطعم وعايز أعرف الباقات بكام.",
};

export const nav = [
  { href: "/#work", label: "الشغل" },
  { href: "/#services", label: "بنعمل إيه" },
  { href: "/#ads", label: "الإعلانات" },
  { href: "/#map", label: "فين" },
  { href: "/#contact", label: "كلّمنا" },
];

export function whatsappLink(): string | null {
  const n = site.contact.whatsapp.replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(site.whatsappMessage)}`;
}

export function hasAnyContact(): boolean {
  return Object.values(site.contact).some(Boolean);
}
