"use client";

import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { collections, products } from "@/lib/commerce/data";
import { BrandLockup } from "@/components/layout/logo";
import { Yarn3D } from "@/components/three/yarn-3d";
import { ShadeWallView } from "@/components/commerce/shade-wall-view";
import { ConceptBar } from "./concept-bar";
import { ConceptProductStage } from "./shared-product-stage";

export function ConceptDVelvet() {
  const plush = collections[3];
  const plushProducts = products.filter((p) => p.collectionId === "plush-luxe").slice(0, 3);

  return (
    <div className="min-h-screen bg-[#120B18] text-[#FAF3EB]">
      <ConceptBar activeId="d" dark />

      {/* Dark Luxury Header with Reversed Rose & Brass Lockup */}
      <header className="container-x flex flex-wrap items-center justify-between gap-4 border-b border-white/10 py-5">
        <BrandLockup variant="dark" />
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E7C766]/35 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-[#E7C766]">
          <Sparkles size={12} aria-hidden /> Concept D · Velvet Night
        </span>
      </header>

      {/* Dark Nocturnal Hero with Interactive Chenille Shader Plane */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 opacity-45">
          <Yarn3D
            variant="velvet-field"
            colorHex="#3A2350"
            secondaryHex="#D96977"
            finish="chenille"
            label="Interactive dark chenille velvet shader"
          />
        </div>

        <div className="container-x relative z-10 grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E7C766]">
              After-Hours Edition · Plush Luxe Spotlight
            </p>
            <h1 className="font-display mt-4 text-5xl leading-[0.94] tracking-[-0.02em] sm:text-7xl">
              Midnight, spun
              <br />
              in <em className="italic text-[#F6B8C0]">velvet plum</em>.
            </h1>
            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-white/75">
              Notice how the reversed circular logo lockup glows against deep obsidian plum with a thread
              of warm brass. Frosted glass panels and a reactive chenille shader give heirloom yarns theatrical depth.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#velvet-product"
                className="inline-flex items-center gap-2 rounded-full bg-[#E7C766] px-7 py-3.5 text-sm font-semibold text-[#120B18] transition hover:bg-[#F6B8C0]"
              >
                Explore Midnight Shades <ArrowRight size={15} aria-hidden />
              </a>
              <Link
                href="/collections/plush-luxe"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/10"
              >
                Full Plush Luxe Story
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[440px] rounded-3xl border border-white/15 bg-white/[0.04] p-5 shadow-2xl backdrop-blur-xl">
            <Yarn3D
              variant="skein"
              colorHex="#6B3F84"
              secondaryHex="#E7C766"
              finish="chenille"
              collectionName="Plush Luxe"
              shadeCode="PLX003"
              label="Nocturnal Plush Luxe 3D chenille skein"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-white/70">
              <span>Plush Luxe · {plush.signature}</span>
              <span className="font-mono text-[#E7C766]">CHENILLE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Glass Cards for Plush Luxe */}
      <section className="container-x py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {plushProducts.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group rounded-2xl border border-white/15 bg-white/[0.04] p-4 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-[#E7C766]/50"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white/[0.06]">
                {p.image ? <Image src={p.image} alt={p.name} fill sizes="320px" className="object-contain p-3" /> : null}
                {p.colours[0]?.code ? (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#E7C766] backdrop-blur-sm">
                    <span
                      className="h-2 w-2 rounded-full border border-white/40"
                      style={{ backgroundColor: p.colours[0].hex }}
                      aria-hidden
                    />
                    {p.colours[0].code}
                  </span>
                ) : null}
              </div>
              <p className="mt-4 font-display text-2xl text-white">{p.name}</p>
              <p className="mt-1 font-mono text-xs text-[#E7C766]">₹{p.price} · {p.colours.length} midnight shades</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Product + 3D Shade Code Purchasing */}
      <section id="velvet-product" className="container-x py-10">
        <ConceptProductStage concept="d" productSlug="plush-luxe-chenille" dark />
      </section>

      {/* Light-calibrated Shade Wall on warm paper transition */}
      <section className="mt-12 border-t border-white/15 bg-[#F7F1E8] text-[#1E1712]">
        <ShadeWallView initialCollection="plush-luxe" />
      </section>
    </div>
  );
}
