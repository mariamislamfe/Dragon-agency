import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Reels from "@/components/Reels";
import Ads from "@/components/Ads";
import DeltaMap from "@/components/DeltaMap";
import Contact from "@/components/Contact";
import FoodBreak from "@/components/FoodBreak";
import { look } from "@/lib/look";

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      {look.food && <FoodBreak frames={["1082121657538054", "1626389309201425", "1171014895463860", "1664554951876412"]} line="ده مش ستوك. ده أكلهم." />}
      <Reels />
      <Ads />
      <DeltaMap />
      {look.food && <FoodBreak frames={["1790545158874447", "2130268697862290", "1029437526796172", "1433042295028407"]} line="الدور على أكلك." />}
      <Contact />
    </>
  );
}
