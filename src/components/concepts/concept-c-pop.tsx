"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Heart } from "lucide-react";
import { collections, products } from "@/lib/commerce/data";
import { BrandLockup, HeartThreadDivider } from "@/components/layout/logo";
import { Yarn3D } from "@/components/three/yarn-3d";
import { ShadeWallView } from "@/components/commerce/shade-wall-view";
import { ConceptBar } from "./concept-bar";
import { ConceptProductStage } from "./shared-product-stage";

export function ConceptCPop() {
  const popPicks = products
    .filter((p) => p.collectionId === "souffle" || p.projects.includes("amigurumi"))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-[#FFF7EC] text-[#1E1712]">
      <ConceptBar activeId="c" />

      <header className="container-x flex flex-wrap items-center justify-between gap-4 border-b-2 border-espresso py-4">
        <BrandLockup variant="light" />
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-espresso bg-[#F2C879] px-3 py-1 font-pop text-xs font-bold shadow-[2px_2px_0px_#1E1712]">
            <Heart size={12} className="fill-crimson text-crimson" aria-hidden /> Amigurumi Club
          </span>
        </div>
      </header>

      {/* Joyful Collage Hero with Squishy Rolling 3D Skein */}
      <section className="container-x py-12 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-desire-tint px-3.5 py-1 font-pop text-xs font-bold text-crimson shadow-[3px_3px_0px_#1E1712]">
              <Sparkles size={13} aria-hidden /> Concept C · Heart &amp; Hook Pop
            </span>

            <h1 className="font-pop mt-5 text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
              Squishy yarn,
              <br />
              big <span className="inline-block -rotate-2 rounded-xl bg-ball-coral px-3 py-0.5 text-ivory">joy ♡</span> stitches.
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft">
              Built straight from the logo&apos;s coral yarn ball and heart-curled thread. Chunky Bricolage Grotesque
              type meets tactile sticker borders and bouncy 3D skeins for Gen-Z crocheters &amp; plushie makers.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#pop-product"
                className="inline-flex items-center gap-2 rounded-full border-2 border-espresso bg-[#F2C879] px-6 py-3 font-pop text-sm font-bold text-espresso shadow-[4px_4px_0px_#1E1712] transition-transform hover:-translate-y-0.5"
              >
                Pick Your Shade Code →
              </a>
              <div className="flex items-center gap-2">
                {collections.map((c) => (
                  <Link
                    key={c.id}
                    href={`/collections/${c.slug}`}
                    className="rounded-full border-2 border-espresso px-3 py-2 font-pop text-xs font-bold transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: c.accent.tint, color: c.accent.ink }}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <motion.div
            whileHover={{ scale: 1.02, rotate: -1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative mx-auto aspect-square w-full max-w-[440px] rounded-[36px] border-2 border-espresso bg-[#FBE3CC] p-5 shadow-[8px_8px_0px_#1E1712]"
          >
            <span className="absolute -left-3 -top-3 z-20 -rotate-6 rounded-full border-2 border-espresso bg-paper px-3 py-1 font-pop text-xs font-bold text-crimson shadow-[3px_3px_0px_#1E1712]">
              Squish Test ♡
            </span>
            <div className="h-full w-full overflow-hidden rounded-[28px] border-2 border-espresso bg-paper">
              <Yarn3D
                variant="squishy-roll"
                colorHex="#F5B400"
                secondaryHex="#FBE3CC"
                finish="chunky-puff"
                collectionName="Souffle"
                shadeCode="SOU009"
                label="Squishy bouncy 3D Souffle yarn skein"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container-x">
        <HeartThreadDivider />
      </div>

      {/* Collage Cards */}
      <section className="container-x py-12">
        <h2 className="font-pop text-3xl font-bold sm:text-4xl">Maker Favourites</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popPicks.map((p, idx) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group rounded-2xl border-2 border-espresso bg-paper p-3 shadow-[4px_4px_0px_#1E1712] transition-transform hover:-translate-y-1"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl border border-espresso/20 bg-[#FCF9F4]">
                {p.image ? <Image src={p.image} alt={p.name} fill sizes="240px" className="object-contain p-2.5" /> : null}
                <span className="absolute left-2 top-2 rounded-full border border-espresso bg-[#F2C879] px-2 py-0.5 font-mono text-[10px] font-bold">
                  #{idx + 1} · {p.colours[0]?.code ?? "POP"}
                </span>
              </div>
              <p className="mt-3 font-pop text-lg font-bold">{p.name}</p>
              <p className="font-mono text-xs text-crimson">₹{p.price} · {p.colours.length} shades</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="pop-product" className="container-x py-10">
        <ConceptProductStage concept="c" productSlug="souffle-lowpill-yarn" />
      </section>

      <section className="border-t-2 border-espresso bg-paper">
        <ShadeWallView initialCollection="souffle" />
      </section>
    </div>
  );
}
