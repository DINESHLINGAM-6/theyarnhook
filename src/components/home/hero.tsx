import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Heart, Sparkles } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { HeroVisualStage } from "./hero-visual-stage";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#FFF7EC]">
      <div className="container-x grid items-center gap-10 pb-12 pt-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12 lg:pb-18 lg:pt-12">
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="pop-pill inline-flex items-center gap-1.5 rounded-full bg-desire-tint px-3.5 py-1 font-pop text-xs font-bold text-crimson">
              <Heart size={12} className="fill-ball-coral text-ball-coral" aria-hidden />
              Heart &amp; Hook Pop Studio
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-espresso/20 bg-paper px-3 py-1 text-[11px] font-semibold text-ink-soft">
              <Sparkles size={11} className="text-crimson" aria-hidden />
              Bengaluru · 7 Categories
            </span>
          </div>

          <h1 className="display mt-4 text-[clamp(2.85rem,6.4vw,5.4rem)] leading-[0.95] tracking-[-0.03em] text-ink">
            Squishy yarn,
            <br />
            big{" "}
            <span className="inline-block -rotate-2 rounded-2xl border-2 border-espresso bg-ball-coral px-3 py-0.5 text-ivory shadow-[3px_3px_0px_#1E1712]">
              joy ♡
            </span>{" "}
            stitches.
          </h1>

          <p className="mt-5 max-w-lg text-[0.98rem] leading-relaxed text-ink-soft">
            Six tactile yarn worlds — Desire, Milka, Souffle, Plush Luxe, Cotton Candy, and Imported
            Milk Cotton — plus bench-ready Crochet Accessories. Pick exact shade codes and pay in
            seconds with UPI or Razorpay.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="pop-button inline-flex items-center gap-2 rounded-full bg-[#F2C879] px-7 py-3.5 font-pop text-sm font-bold text-espresso hover:bg-ball-coral hover:text-white"
            >
              Shop all 7 categories
              <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/shade-wall"
              className="inline-flex items-center gap-2 rounded-full border-2 border-espresso bg-paper px-6 py-3.5 font-pop text-sm font-bold text-espresso transition-all hover:-translate-y-0.5 hover:bg-oat"
            >
              Explore Shade Wall
            </Link>
          </div>

          <div className="mt-8">
            <p className="mb-2.5 font-pop text-xs font-bold tracking-wide text-muted">
              Jump straight to a category
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group inline-flex items-center gap-2 rounded-full border-2 border-espresso/25 bg-paper p-1 pr-3 font-pop text-xs font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-espresso hover:shadow-pop-sm"
                  style={{ backgroundColor: collection.accent.tint }}
                >
                  <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-espresso/20 bg-white">
                    <Image
                      src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                      alt=""
                      fill
                      sizes="28px"
                      className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-110"
                    />
                  </span>
                  <span className="whitespace-nowrap">{collection.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs font-medium text-muted">
            Free shipping over ₹999 · Razorpay Secure (UPI, GPay, PhonePe, Cards) &amp; COD
          </p>
        </div>

        <div className="relative z-10">
          <HeroVisualStage />
        </div>
      </div>

      <div className="container-x flex items-center justify-between border-t-2 border-espresso/15 py-4 text-xs font-medium text-muted">
        <span className="inline-flex items-center gap-2">
          <ArrowDown size={13} aria-hidden className="animate-float text-crimson" />
          Scroll to explore all 7 yarn &amp; crochet categories
        </span>
        <span className="hidden font-mono text-[11px] sm:block">
          150+ shade codes · 50g &amp; 100g skeins · Ergonomic tools
        </span>
      </div>
    </section>
  );
}
