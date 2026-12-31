/**
 * Websites made for restaurants. The screens are photographs of the live site,
 * one per section, in /public/web/<slug>/ as d-<name>.webp (1440 wide) and
 * m-<name>.webp (560 wide), with their heights here as d and m. `step` is the
 * line lit while that section shows. With two or more, arrows appear.
 */
export type Shot = { name: string; d: number; m: number; step: number };
export type Website = { slug: string; brand: string; url: string; shots: Shot[]; steps: string[] };

const benIstanbul: Website = {
  slug: "ben-istanbul",
  brand: "بن اسطنبول",
  url: "https://ben-istanbul.vercel.app",
  shots: [
    { name: "hero", d: 900, m: 1378, step: 0 },
    { name: "make", d: 900, m: 1378, step: 1 },
    { name: "ready", d: 718, m: 1368, step: 2 },
    { name: "store", d: 900, m: 1241, step: 2 },
    { name: "togo", d: 900, m: 1222, step: 2 },
    { name: "branches", d: 900, m: 1378, step: 3 },
  ],
  steps: [
    "شكله من شكل البراند بتاعك",
    "الزبون يختار طلبه على مزاجه",
    "كل حاجة قدامه بصورتها وسعرها",
    "والطلب يوصلك على طول",
  ],
};

export const websites: Website[] = [benIstanbul];
