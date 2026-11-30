import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { ButtonLink } from "@/components/ui/button-link";
import { Magnetic } from "@/components/motion/magnetic";
import { Tilt3D } from "@/components/motion/tilt-3d";
import { Yarn3D } from "@/components/three/yarn-3d";
import { StrandField } from "@/components/art/strand-field";

export function Hero() {
  const desire = collections[0];
  const milka = collections[1];

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="blob w-[560px] h-[560px] bg-desire-tint/65 rounded-full -top-[180px] -left-[180px]" />
        <div className="blob w-[480px] h-[480px] bg-plush-tint/45 rounded-full bottom-[-180px] -right-[140px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-65">
        <StrandField palette={["#BC9DA3", "#D96977", "#7A232E"]} uid="hero-strands" className="h-full w-full" opacity={0.32} />
      </div>

      <div className="container-x grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:pb-24 lg:pt-16">
        <div className="relative z-10">
          <Link
            href="/concepts"
            className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-ring-blush/50 bg-paper/90 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-crimson shadow-soft backdrop-blur transition-all hover:border-crimson hover:bg-crimson hover:text-ivory"
          >
            <Sparkles size={12} aria-hidden />
            4 Interactive UI Concepts · Open Client Showcase
          </Link>

          <p className="mt-4 animate-fade-up kicker inline-flex items-center gap-2 text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-ball-coral" aria-hidden />
            Bengaluru Studio · Premium Crochet Yarn
          </p>

          <h1 className="display mt-3 animate-fade-up text-[clamp(2.9rem,7.2vw,6.2rem)] leading-[0.94] tracking-[-0.03em]">
            Yarn, stitched
            <br />
            with <em className="italic text-crimson">feeling</em>.
          </h1>

          <p className="mt-5 max-w-md animate-fade-up text-[0.98rem] leading-relaxed text-ink-soft">
            Four small-batch yarn worlds for crochet and knitting — Desire, Milka, Souffle, and Plush Luxe.
            Pick by shade code, inspect the 3D skein live, and craft pieces you keep.
          </p>

          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3">
            <Magnetic>
              <ButtonLink href="/shop" size="lg" className="shadow-lift">
                Shop the collections
                <ArrowRight size={16} aria-hidden />
              </ButtonLink>
            </Magnetic>
            <ButtonLink href="/shade-wall" variant="outline" size="lg">
              Explore Shade Wall
            </ButtonLink>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group inline-flex items-center gap-2 rounded-full border border-line/70 bg-paper/90 p-1 pr-3 text-xs font-medium tracking-wide transition-all hover:-translate-y-0.5 hover:border-crimson/40 hover:text-ink hover:shadow-xs"
              >
                <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-black/10 bg-[#FCF9F4]">
                  <Image
                    src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-110"
                  />
                </span>
                <span className="truncate">{collection.name}</span>
              </Link>
            ))}
          </div>

          <p className="mt-6 text-[11px] text-muted">
            Free shipping over ₹999 · COD &amp; UPI · Exact dye-lot shade codes
          </p>
        </div>

        <div className="relative z-10">
          <Tilt3D intensity={6} className="group mx-auto aspect-square w-full max-w-[500px]">
            <div className="relative h-full w-full rounded-[32px] border border-ring-blush/50 bg-gradient-to-br from-paper via-desire-tint/35 to-oat/70 p-4 shadow-lift">
              {/* Live 3D Ball & Hook Echoing Logo */}
              <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-paper/75">
                <Yarn3D
                  variant="skein"
                  colorHex="#BC436A"
                  secondaryHex="#F4DCE2"
                  finish="merino-silk"
                  collectionName="Desire"
                  shadeCode="DSR067"
                  label="Interactive 3D Desire yarn skein"
                />
              </div>

              {/* Tight texture thumbnails with zero labels */}
              {desire.image ? (
                <div className="pointer-events-none absolute -left-4 bottom-8 hidden h-28 w-24 -rotate-6 overflow-hidden rounded-2xl border-2 border-paper bg-[#FCF9F4] shadow-card sm:block">
                  <Image src={desire.image} alt="" fill sizes="96px" className="object-contain p-1.5" />
                </div>
              ) : null}
              {milka.image ? (
                <div className="pointer-events-none absolute -right-4 top-8 hidden h-28 w-24 rotate-6 overflow-hidden rounded-2xl border-2 border-paper bg-[#FCF9F4] shadow-card sm:block">
                  <Image src={milka.image} alt="" fill sizes="96px" className="object-contain p-1.5" />
                </div>
              ) : null}

              <Link
                href="/concepts"
                className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full border border-ring-blush bg-paper/95 px-3.5 py-2 text-xs font-semibold text-espresso shadow-card backdrop-blur transition-transform hover:-translate-y-0.5"
              >
                <span className="h-2 w-2 rounded-full bg-ball-coral" aria-hidden />
                Drag / hover 3D skein · 4 Concepts
              </Link>
            </div>
          </Tilt3D>
        </div>
      </div>

      <div className="container-x flex items-center justify-between border-t border-line/70 py-5 text-[11px] text-muted">
        <span className="inline-flex items-center gap-2">
          <ArrowDown size={13} aria-hidden className="animate-float" />
          Scroll to unspool the four collections
        </span>
        <span className="hidden sm:block">Desire · Milka · Souffle · Plush Luxe</span>
      </div>
    </section>
  );
}
