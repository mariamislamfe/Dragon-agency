import Header from "./Header";
import Footer from "./Footer";
import SmoothScroll from "./SmoothScroll";
import Pixels from "./Pixels";
import WhatsAppFab from "./WhatsAppFab";
import { getContent } from "@/lib/content";

/** Everything around a public page; the dashboard has its own */
export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const { settings } = await getContent();
  return (
    <>
      <a href="#main" className="skip">انتقل للمحتوى</a>
      <SmoothScroll />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppFab />
      <Pixels meta={settings.metaPixels} tiktok={settings.tiktokPixels} />
    </>
  );
}
