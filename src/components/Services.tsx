import { arCount } from "@/lib/ar";
import s from "./Services.module.css";

/**
 * What Dragon does, from its own Facebook page and its clients' posts
 * (every caption is signed "SMM: Dragon Marketing Agency"). Each service
 * carries one number from a real post, with the brand and the month.
 */
type Service = {
  title: string;
  text: string;
  /** Dragon's own words, from a post on its page */
  quote?: { t: string; en: boolean };
  proof: { n: string; label: string; who: string };
};

const services: Service[] = [
  {
    title: "إدارة الصفحة",
    text: "البوست والكابشن والرد على الناس. كل بوست بيقفل بـ«كومنت ونبعتلك التفاصيل».",
    proof: { n: "٢٬٩٣٤", label: "كومنت على بوست واحد", who: "حلواني الصياد، نوفمبر ٢٠٢٦" },
  },
  {
    title: "تصوير الريلز",
    text: "من الكاستينج للتصوير للمونتاج. فيديو يوقّف الصباع وهو بيسكرول.",
    quote: { t: "Every reel we create is designed to grab attention", en: true },
    proof: { n: arCount(2_500_000), label: "مشاهدة لفيديو واحد", who: "تومة، فبراير ٢٠٢٥" },
  },
  {
    title: "العروض والمواسم",
    text: "عيد، شم نسيم، ماتش لمصر: العرض ينزل في وقته وبسعره.",
    proof: { n: arCount(2_100_000), label: "مشاهدة لعرض شم النسيم", who: "تومة، أبريل ٢٠٢٥" },
  },
  {
    title: "افتتاح الفروع",
    text: "من التشويقة قبلها بأيام لحد يوم الافتتاح نفسه.",
    quote: { t: "علشان احنا اللي عاملين افتتاح بن اسطنبول ينجم", en: false },
    proof: { n: arCount(334_000), label: "مشاهدة لافتتاح الفرع الخامس", who: "بن اسطنبول، نوفمبر ٢٠٢٦" },
  },
  {
    title: "الترندات",
    text: "نركب الترند وهو لسه سخن، بلغة البراند.",
    quote: { t: "we turned the GTA trend into a marketing game!", en: true },
    proof: { n: "١٨ ألف", label: "شير لفيديو ترند", who: "تومة، #الشعب_الصيني_ماله_حل" },
  },
];

export default function Services() {
  return (
    <section id="services" className={s.services} aria-labelledby="services-title">
      <div className="wrap">
        <div className={s.head}>
          <h2 id="services-title">بنعمل إيه</h2>
          <p className={s.own}>
            زي ما Dragon بتقول عن نفسها:{" "}
            <q dir="ltr" lang="en">
              upgrade your business with our creative ideas in social media and digital marketing
            </q>
          </p>
        </div>

        <ol className={s.list}>
          {services.map((sv) => (
            <li key={sv.title} className={s.item}>
              <h3 className={s.title}>{sv.title}</h3>
              <p className={s.text}>{sv.text}</p>
              {sv.quote && (
                <p className={s.quote}>
                  <q dir={sv.quote.en ? "ltr" : "rtl"} lang={sv.quote.en ? "en" : "ar"}>
                    {sv.quote.t}
                  </q>
                  <span>Dragon على صفحتها</span>
                </p>
              )}
              <p className={s.proof}>
                <b>{sv.proof.n}</b>
                <span>{sv.proof.label}</span>
                <small>{sv.proof.who}</small>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
