import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { BUSINESS } from "@/data/business";
import { Toaster } from "@/components/shop/Toaster";
import { AdminShortcut } from "@/components/admin/AdminShortcut";
import { BarkatBuddy } from "@/components/layout/BarkatBuddy";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pure-harvest-online-store.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Pure Harvest Organic — 100% Pure Stone-Ground Atta & Desi Ghee in Islamabad & Rawalpindi",
    template: "%s — Pure Harvest Organic",
  },
  description: BUSINESS.metaDescription,
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    title: "PURE HARVEST ORGANIC",
    description: "100% Organic & Natural Food and Products.",
    type: "website",
    images: [{ url: "/images/brand/farm-scene.webp", width: 1200, height: 800 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0d3a24",
  width: "device-width",
  initialScale: 1,
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BUSINESS.name,
  url: SITE,
  logo: `${SITE}/images/brand/logo.png`,
  email: BUSINESS.email,
  telephone: BUSINESS.phoneDisplay,
  address: { "@type": "PostalAddress", streetAddress: "Paris Tower Road, Umer Block H13", addressLocality: "Islamabad", addressCountry: "PK" },
  areaServed: ["Islamabad", "Rawalpindi"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-cream-50">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <AuthProvider>
          <StoreProvider>
            <SmoothScroll />
            <Navbar />
            <main id="main">{children}</main>
            <Footer />
            <Toaster />
            <BarkatBuddy />
            <AdminShortcut />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
