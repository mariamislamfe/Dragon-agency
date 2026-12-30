import Intro from "@/components/Intro";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Reels from "@/components/Reels";
import Ads from "@/components/Ads";
import Websites from "@/components/Websites";
import DeltaMap from "@/components/DeltaMap";
import Contact from "@/components/Contact";
import FoodBreak from "@/components/FoodBreak";
import { look } from "@/lib/look";

export default function Home() {
  return (
    <>
      {look.intro && <Intro />}
      <Hero />
      <Work />
      <Reels />
      <Ads />
      <Websites />
      {look.food && <FoodBreak frames={["1082121657538054", "1626389309201425", "1171014895463860", "1664554951876412"]} line="الدور على أكلك." />}
      <DeltaMap />
      <Contact />
    </>
  );
}
