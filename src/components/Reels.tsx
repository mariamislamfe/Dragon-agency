import { getContent } from "@/lib/content";
import { forTab } from "@/lib/reels";
import ReelTabs from "./ReelTabs";

export default async function Reels() {
  const { reels } = await getContent();
  return <ReelTabs lists={{ top: forTab(reels, "top"), offers: forTab(reels, "offers"), openings: forTab(reels, "openings") }} />;
}
