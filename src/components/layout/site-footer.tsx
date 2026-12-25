import Link from "next/link";
import { Instagram, MessageCircle, Phone, Youtube } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { Newsletter } from "./newsletter";
import { BrandLockup } from "./logo";

const shopLinks = [
  { label: "All yarns & supplies", href: "/shop" },
  { label: "Bestsellers", href: "/shop?tags=bestseller" },
  { label: "New arrivals", href: "/shop?tags=new" },
  { label: "On sale", href: "/shop?tags=sale" },
  { label: "Shade Wall", href: "/shade-wall" },
  { label: "Crochet Accessories", href: "/collections/crochet-accessories" },
];

const helpLinks = [
  { label: "Track your order", href: "/track-order" },
  { label: "FAQ", href: "/faq" },
  { label: "Shipping", href: "/policies/shipping" },
  { label: "Returns", href: "/policies/returns" },
  { label: "Contact", href: "/contact" },
  { label: "Our story", href: "/about" },
  { label: "Design Concepts", href: "/concepts" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-ivory">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center" aria-label="The Yarn Hook home">
              <BrandLockup layout="seal" showTagline />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              Chennai&apos;s small-batch crochet &amp; yarn studio — nine curated categories, exact
              dye-lot shade codes, direct UPI checkout, and tracked Speed Post orders.
            </p>
            <address className="mt-4 space-y-1.5 text-sm not-italic text-ink-soft">
              <p>
                No 24, 4th Main Road, VGP Layout Part 1,
                <br />
                Palavakkam, Chennai - 600 041
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <a
                  href="tel:+919840548758"
                  className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-crimson"
                >
                  <Phone size={14} className="text-crimson" aria-hidden />
                  +91 98405 48758
                </a>
                <a
                  href="https://wa.me/919840548758"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Chat on WhatsApp"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-crimson underline decoration-line underline-offset-4 hover:decoration-crimson"
                >
                  <MessageCircle size={13} aria-hidden />
                  WhatsApp
                </a>
              </div>
              <a
                href="mailto:hello@theyarnhook.example"
                className="block underline decoration-line underline-offset-4 hover:text-ink"
              >
                hello@theyarnhook.example
              </a>
              <p className="text-xs text-muted">Mon–Sat, 10am–6pm IST</p>
            </address>
            <div className="mt-4 flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="TheYarnHook on Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-ink transition-all hover:border-espresso/40 hover:bg-oat"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="TheYarnHook on YouTube"
                className="grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-ink transition-all hover:border-espresso/40 hover:bg-oat"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Shop</p>
            <ul className="space-y-2 text-sm">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-soft transition-colors hover:text-crimson">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">9 Categories</p>
            <ul className="space-y-2 text-sm">
              {collections.map((collection) => (
                <li key={collection.id}>
                  <Link
                    href={`/collections/${collection.slug}`}
                    className="inline-flex items-center gap-2 text-ink-soft transition-colors hover:text-crimson"
                  >
                    <span className="h-2.5 w-2.5 rounded-full border border-espresso/20" style={{ backgroundColor: collection.accent.solid }} aria-hidden />
                    {collection.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Help</p>
            <ul className="space-y-2 text-sm">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-ink-soft transition-colors hover:text-crimson">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-8">
          <Newsletter compact />
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>© {year} TheYarnHook. Made with care in India.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/policies/shipping" className="hover:text-ink">Shipping</Link>
            <Link href="/policies/returns" className="hover:text-ink">Returns</Link>
            <Link href="/policies/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/policies/terms" className="hover:text-ink">Terms</Link>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-semibold text-ink">
            {["UPI", "GPay", "PhonePe", "Paytm", "Speed Post"].map((badge) => (
              <span key={badge} className="rounded-md border border-espresso/25 bg-paper px-2 py-0.5">
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="overflow-hidden px-5 pb-6">
        <p className="display select-none text-center text-[15vw] leading-[0.8] text-espresso/[0.06]">
          TheYarnHook
        </p>
      </div>
    </footer>
  );
}
