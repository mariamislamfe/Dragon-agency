import type { Metadata, Viewport } from "next";
import { Alexandria } from "next/font/google";
import "./globals.css";
import "./look.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Pixels from "@/components/Pixels";
import WhatsAppFab from "@/components/WhatsAppFab";
import { site } from "@/lib/site";
import { look, lookClasses } from "@/lib/look";
import { introScript } from "@/lib/introScript";

// Alexandria (by Egyptian designer Mohamed Gaber): one variable family for
// everything, headlines heavy, text regular. Replaced Rubik in Dec 2026.
const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-main",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Dragon | وكالة تسويق للمطاعم",
    template: "%s | Dragon",
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: site.fullName,
    title: "Dragon | وكالة تسويق للمطاعم",
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "MarketingAgency",
  name: site.fullName,
  alternateName: "Dragon",
  url: site.url,
  logo: `${site.url}/brand/dragon-logo.svg`,
  description: site.description,
  areaServed: "EG",
  knowsAbout: ["تسويق المطاعم", "الإعلانات الممولة", "تصوير الأكل", "إدارة صفحات السوشيال ميديا"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning className={`${alexandria.variable} ${lookClasses}`}>
      <body>
        {/* first in the body, so the dark is up before anything else is painted */}
        {look.intro && <script dangerouslySetInnerHTML={{ __html: introScript }} />}
        <a href="#main" className="skip">انتقل للمحتوى</a>
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppFab />
        <Pixels />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
