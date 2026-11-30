import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, JetBrains_Mono, Manrope, Plus_Jakarta_Sans } from "next/font/google";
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

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-pop",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-lab",
  display: "swap",
});

const SITE_URL = "https://theyarnhook.example";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TheYarnHook — Soft luxury yarn, dyed in India",
    template: "%s | TheYarnHook",
  },
  description:
    "Small-batch yarn for crochet and knitting, dyed slowly in India. Explore Desire, Milka, Souffle and Plush Luxe — four collections, one soft obsession.",
  keywords: [
    "yarn India",
    "crochet yarn",
    "knitting yarn",
    "merino yarn",
    "cotton yarn",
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
    title: "TheYarnHook — Soft luxury yarn, dyed in India",
    description:
      "Four collections of small-batch yarn for crochet and knitting. Desire, Milka, Souffle and Plush Luxe.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "The Yarn Hook — soft luxury yarn" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TheYarnHook — Soft luxury yarn, dyed in India",
    description: "Four collections of small-batch yarn for crochet and knitting.",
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
  themeColor: "#F7F1E8",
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
  sameAs: ["https://instagram.com", "https://youtube.com"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} ${jetbrainsMono.variable} ${bricolage.variable} ${jakarta.variable}`}>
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
