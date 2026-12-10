import { ar, arCount } from "@/lib/ar";
import { brands, totalAudience } from "@/lib/brands";
import Audience, { type Part } from "./Audience";

/**
 * The one number Dragon's clients care about: how many people follow the
 * pages Dragon runs. Then where it comes from, brand by brand, so the
 * million reads as work, not as a boast.
 */
export default function Numbers() {
  const withPage = brands.filter((b) => b.audience).sort((a, b) => b.audience!.n - a.audience!.n);
  const named = withPage.slice(0, 5);
  const rest = withPage.slice(5);
  const parts: Part[] = [
    ...named.map((b) => ({ key: b.slug, name: b.ar, logo: b.logo, n: b.audience!.n, label: arCount(b.audience!.n) })),
    {
      key: "rest",
      name: `${ar(rest.length)} براندات تانيين`,
      n: rest.reduce((t, b) => t + b.audience!.n, 0),
      label: arCount(rest.reduce((t, b) => t + b.audience!.n, 0)),
    },
  ];
  return (
    <section aria-labelledby="audience-title">
      <Audience
        total={totalAudience}
        parts={parts}
        caption="متابع على صفحات المطاعم اللي بنشتغل معاها. وده جاي منين:"
      />
    </section>
  );
}
