"use client";

import Image from "next/image";
import { useState } from "react";
import { collections, products } from "@/lib/commerce/data";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { BrandLockup } from "@/components/layout/logo";
import { Yarn3D } from "@/components/three/yarn-3d";
import { ShadeWallView } from "@/components/commerce/shade-wall-view";
import { ConceptBar } from "./concept-bar";
import { ConceptProductStage } from "./shared-product-stage";

export function ConceptBColourLab() {
  const curatedProducts = [
    products.find((p) => p.slug === "desire-knitting-yarn"),
    products.find((p) => p.slug === "milka-soft-yarn"),
    products.find((p) => p.slug === "souffle-lowpill-yarn"),
    products.find((p) => p.slug === "plush-luxe-chenille"),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  const paletteSwatches = (curatedProducts.length > 0 ? curatedProducts : products).flatMap((p) =>
    p.colours.slice(0, 3).map((c) => ({
      key: `${p.id}-${c.id}`,
      code: c.code ?? c.id.toUpperCase(),
      name: c.name,
      hex: c.hex,
      image: c.image ?? p.image ?? getPlaceholderCollectionImage(p.collectionId),
      product: p.name,
      collection: collections.find((col) => col.id === p.collectionId)?.name ?? "Desire",
    })),
  );

  const [hovered, setHovered] = useState(paletteSwatches[0]);

  return (
    <div
      className="min-h-screen font-lab text-[#1E1712] transition-colors duration-500"
      style={{
        background: `linear-gradient(155deg, ${hovered.hex}24 0%, #FAFAFA 48%, ${hovered.hex}18 100%)`,
      }}
    >
      <ConceptBar activeId="b" />

      <header className="container-x flex flex-wrap items-center justify-between gap-4 border-b border-black/10 py-5">
        <BrandLockup variant="light" />
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded-md bg-espresso px-2.5 py-1 text-ivory">LAB // {hovered.code}</span>
          <span className="text-ink-soft">{hovered.name}</span>
        </div>
      </header>

      {/* Hero: The Shade Wall IS the Homepage — Colour Flooding & Live 3D Skein */}
      <section className="container-x py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-crimson">
              Concept B · Colour Lab
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[0.98] tracking-tight sm:text-6xl">
              Hover any shade code.
              <br />
              Watch the studio flood.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft">
              Designed for crochet perfectionists obsessed with exact dye lots. Geometric Plus Jakarta Sans
              pairs with strict JetBrains Mono shade codes — turning yarn colour picking into tactile art.
            </p>

            {/* Interactive Mosaic Flooding Strip */}
            <div className="mt-7 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {paletteSwatches.slice(0, 12).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setHovered(item)}
                  onClick={() => setHovered(item)}
                  className="group flex min-w-0 w-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white p-1.5 text-left shadow-sm transition-transform hover:-translate-y-1 hover:shadow-card"
                >
                  <span className="relative block h-14 w-full overflow-hidden rounded-lg bg-[#FCF9F4]">
                    <Image
                      src={item.image}
                      alt={`${item.code} ${item.name}`}
                      fill
                      sizes="112px"
                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className="absolute bottom-1 right-1 h-3 w-3 rounded-full border border-white shadow-xs"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden
                    />
                  </span>
                  <span className="mt-1.5 w-full truncate font-mono text-[10px] font-bold text-ink">{item.code}</span>
                  <span className="w-full truncate text-[10px] text-muted">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full min-w-0 max-w-[460px] rounded-3xl border border-black/10 bg-white/85 p-5 shadow-lift backdrop-blur-xl sm:p-6">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
              <Yarn3D
                colorHex={hovered.hex}
                secondaryHex="#FFFFFF"
                variant="skein"
                finish={hovered.collection === "Plush Luxe" ? "chenille" : hovered.collection === "Souffle" ? "chunky-puff" : hovered.collection === "Milka" ? "cotton" : "merino-silk"}
                collectionName={hovered.collection}
                shadeCode={hovered.code}
                label={`Live Colour Lab 3D skein in ${hovered.code}`}
              />
            </div>
            <div className="mt-3 flex w-full items-center justify-between gap-3 border-t border-black/10 pt-3 font-mono text-xs">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-[#FCF9F4]">
                  <Image src={hovered.image} alt={hovered.name} fill sizes="36px" className="object-contain p-0.5" />
                </span>
                <span className="truncate">{hovered.code} · {hovered.name}</span>
              </div>
              <span className="shrink-0 text-muted">{hovered.collection}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <ConceptProductStage concept="b" productSlug="milka-soft-yarn" />
      </section>

      <section className="border-t border-black/10 bg-white/75">
        <ShadeWallView />
      </section>
    </div>
  );
}
