import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Pixels from "@/components/Pixels";
import { site } from "@/lib/site";

// Rubik: one variable family for everything (headlines heavy, text regular).
// Chosen by the client from a side-by-side comparison.
const rubik = Rubik({
  subsets: ["arabic", "latin"],
  variable: "--font-rubik",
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
    <html lang="ar" dir="rtl" className={rubik.variable}>
      <body>
        <a href="#main" className="skip">انتقل للمحتوى</a>
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Pixels />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
