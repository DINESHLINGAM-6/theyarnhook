import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { IS_PLACEHOLDER_MODE } from "@/lib/commerce/placeholders";
import { Providers } from "@/components/providers";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { Grain } from "@/components/art/grain";
import { HeartThreadScroll } from "@/components/motion/heart-thread-scroll";
import { ConceptChromeGuard } from "@/components/layout/chrome-shell";

const SITE_URL = "https://theyarnhook.example";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TheYarnHook — Premium Crochet Yarn & Shade Studio",
    template: "%s | TheYarnHook",
  },
  description:
    "Tactile yarn & crochet studio in India. Shop Desire, Milka, Souffle, Plush Luxe, Cotton Candy, Imported Milk Cotton, and Crochet Accessories with exact shade codes and UPI checkout.",
  keywords: [
    "yarn India",
    "crochet yarn",
    "knitting yarn",
    "milk cotton yarn",
    "cotton candy yarn",
    "crochet accessories",
    "TheYarnHook",
  ],
  applicationName: "TheYarnHook",
  authors: [{ name: "TheYarnHook" }],
  creator: "TheYarnHook",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "TheYarnHook",
    title: "TheYarnHook — Premium Crochet Yarn & Shade Studio",
    description:
      "Eight yarn collections plus crochet accessories — Desire, Milka, Cotton Candy, Cotton Delight, Souffle, Plush Luxe, T-Shirt Yarn, Imported Milk Cotton, and Crochet Accessories.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "The Yarn Hook — soft luxury yarn" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TheYarnHook — Premium Crochet Yarn & Shade Studio",
    description:
      "Nine tactile yarn & crochet categories with shade-code previews and instant UPI checkout.",
    images: ["/og.png"],
  },
  robots: IS_PLACEHOLDER_MODE ? { index: false, follow: false } : { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  other: { "page-type": "product", "site-kind": "other" },
};

export const viewport: Viewport = {
  themeColor: "#FFF7EC",
  width: "device-width",
  initialScale: 1,
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "TheYarnHook",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.png`,
  email: "hello@theyarnhook.example",
  telephone: "+919840548758",
  sameAs: ["https://instagram.com", "https://youtube.com"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "No 24, 4th Main Road, VGP Layout Part 1, Palavakkam",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600041",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
          >
            Skip to content
          </a>
          {IS_PLACEHOLDER_MODE ? (
            <div className="border-b border-ring-blush/40 bg-desire-tint/60 px-4 py-1 text-center text-[11px] font-medium text-crimson">
              Concept preview · placeholder imagery (replace before public launch)
            </div>
          ) : null}
          <ConceptChromeGuard>
            <AnnouncementBar />
            <HeartThreadScroll />
            <SiteHeader />
          </ConceptChromeGuard>
          <main id="main" className="min-h-[60svh]">
            {children}
          </main>
          <ConceptChromeGuard>
            <SiteFooter />
            <div aria-hidden className="h-16 md:hidden" />
            <MobileNav />
          </ConceptChromeGuard>
          <CartDrawer />
          <SearchOverlay />
          <MobileMenu />
          <Grain />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          />
        </Providers>
      </body>
    </html>
  );
}
