"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { collections, products } from "@/lib/commerce/data";
import { BrandLockup, HeartThreadDivider } from "@/components/layout/logo";
import { Yarn3D } from "@/components/three/yarn-3d";
import { ShadeWallView } from "@/components/commerce/shade-wall-view";
import { ConceptBar } from "./concept-bar";
import { ConceptProductStage } from "./shared-product-stage";

export function ConceptAAtelier() {
  const desire = collections[0];
  const desireProducts = products.filter((p) => p.collectionId === "desire").slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F7F1E8] text-[#1E1712]">
      <ConceptBar activeId="a" />

      {/* Editorial Header */}
      <header className="container-x flex flex-wrap items-center justify-between gap-4 border-b border-ring-blush/40 py-5">
        <BrandLockup variant="light" />
        <p className="font-display text-sm italic text-crimson">
          Monograph 01 · Slow-spun Bengaluru Atelier
        </p>
      </header>

      {/* Hero: Museum-calm Editorial with 3D Ball & Hook */}
      <section className="container-x py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xs font-semibold tracking-wide text-crimson">
              Concept A · Soft Atelier
            </p>
            <h1 className="font-display mt-4 text-5xl leading-[0.94] tracking-[-0.03em] sm:text-7xl">
              Unhurried skeins,
              <br />
              stitched in <em className="italic text-ball-coral">rose &amp; ink</em>.
            </h1>
            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">
              Typography echoes the printed yarn card: optical Fraunces headings paired with crisp Manrope specs
              and tabular JetBrains Mono shade codes. Nothing rushes; every thread leads back to the heart.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#atelier-product"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-crimson"
              >
                Pick a Desire Shade <ArrowRight size={15} aria-hidden />
              </a>
              <a
                href="#atelier-shades"
                className="inline-flex items-center gap-2 rounded-full border border-ring-blush px-7 py-3.5 text-sm font-semibold text-espresso hover:bg-desire-tint/40"
              >
                Inspect Shade Wall
              </a>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[460px] rounded-full border-2 border-ring-blush/60 bg-paper p-6 shadow-lift">
            <Yarn3D
              variant="skein"
              colorHex="#BC436A"
              secondaryHex="#F4DCE2"
              finish="merino-silk"
              collectionName="Desire"
              shadeCode="DSR067"
              label="Atelier 3D Desire yarn skein"
            />
          </div>
        </div>
      </section>

      <div className="container-x">
        <HeartThreadDivider />
      </div>

      {/* Collection Story: Desire */}
      <section className="container-x py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-crimson">Featured Collection Mood</p>
            <h2 className="font-display mt-2 text-4xl sm:text-5xl">{desire.name} — {desire.tagline}</h2>
          </div>
          <Link href="/collections/desire" className="text-xs font-semibold underline underline-offset-4">
            Open full Desire page →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {desireProducts.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group rounded-2xl border border-ring-blush/40 bg-paper p-4 transition-all hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#FCF9F4]">
                {p.image ? <Image src={p.image} alt={p.name} fill sizes="320px" className="object-contain p-3" /> : null}
              </div>
              <p className="mt-4 font-display text-2xl">{p.name}</p>
              <p className="mt-1 text-xs text-ink-soft">{p.colours.length} dye-lot shades · ₹{p.price}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive Shade-Code-First Product Stage */}
      <section id="atelier-product" className="container-x py-10">
        <ConceptProductStage concept="a" productSlug="desire-knitting-yarn" />
      </section>

      {/* Shade Wall */}
      <section id="atelier-shades" className="border-t border-ring-blush/30 bg-paper/50">
        <ShadeWallView initialCollection="desire" />
      </section>
    </div>
  );
}
