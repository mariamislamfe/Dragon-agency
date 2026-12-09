import DragonStage from "@/components/DragonStage";
import Hero from "@/components/Hero";
import Numbers from "@/components/Numbers";
import LogoStrip from "@/components/LogoStrip";
import Work from "@/components/Work";
import Reels from "@/components/Reels";
import Services from "@/components/Services";
import Ads from "@/components/Ads";
import DeltaMap from "@/components/DeltaMap";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      {/* The dragon stays with you through these, and the brands slide over it */}
      <DragonStage>
        <Hero />
        <Numbers />
        <LogoStrip />
        <Work />
      </DragonStage>
      <Reels />
      <Services />
      <Ads />
      <DeltaMap />
      <Contact />
    </>
  );
}
