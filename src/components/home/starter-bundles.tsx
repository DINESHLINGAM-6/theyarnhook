"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, PackageCheck, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

interface BundleSpec {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  total: number;
  compareAt: number;
  image: string;
  href: string;
  lines: { productId: string; colourId: string; quantity: number }[];
  includes: string[];
}

const BUNDLES: BundleSpec[] = [
  {
    id: "amigurumi-kit",
    tag: "Complete Plushie Kit",
    title: "Amigurumi 5-Ply Studio Kit",
    subtitle: "Everything needed to crochet clean plushies & botanical blooms in one click.",
    total: 918,
    compareAt: 1174,
    image: "/placeholders/milk-cotton-imc001.webp",
    href: "/collections/imported-milk-cotton",
    lines: [
      { productId: "mc00", colourId: "imc001", quantity: 1 },
      { productId: "mc00", colourId: "imc002", quantity: 1 },
      { productId: "mc00", colourId: "imc003", quantity: 1 },
      { productId: "ac01", colourId: "acc001", quantity: 1 },
      { productId: "ac02", colourId: "acc003", quantity: 1 },
    ],
    includes: [
      "3 × 50g Milk Cotton (Sage, Oat, Terracotta)",
      "9-Piece Soft-Grip Ergonomic Hook Set",
      "20 Stitch Markers + 2 Blunt Steel Needles",
    ],
  },
  {
    id: "desire-blanket",
    tag: "8 Skeins · Blanket Pack",
    title: "Desire Throw & Cardigan Pack",
    subtitle: "800 g of Aran-weight lustre across our highest-demand rose, crimson & cream shades.",
    total: 720,
    compareAt: 920,
    image: "/placeholders/desire-dsr067.webp",
    href: "/products/desire-knitting-yarn",
    lines: [
      { productId: "p00", colourId: "dsr067", quantity: 2 },
      { productId: "p00", colourId: "dsr037", quantity: 2 },
      { productId: "p00", colourId: "dsr006", quantity: 2 },
      { productId: "p00", colourId: "dsr044", quantity: 2 },
    ],
    includes: [
      "2 × DSR067 Orchid Bloom (100 g)",
      "2 × DSR037 Flamingo + 2 × DSR006 Bright Red",
      "2 × DSR044 Rice Cake Neutral (100 g)",
    ],
  },
  {
    id: "candy-tote-pack",
    tag: "Gift-Ready Maker Pack",
    title: "Cotton Candy & Tool Case Pack",
    subtitle: "Spun pastel skeins paired with 5-ply milk cotton inside our 22-piece tool box.",
    total: 755,
    compareAt: 949,
    image: "/placeholders/acc-kit.jpg",
    href: "/collections/cotton-candy",
    lines: [
      { productId: "cc00", colourId: "ccd001", quantity: 1 },
      { productId: "cc00", colourId: "ccd002", quantity: 1 },
      { productId: "mc00", colourId: "imc001", quantity: 1 },
      { productId: "mc00", colourId: "imc002", quantity: 1 },
      { productId: "ac04", colourId: "acc007", quantity: 1 },
    ],
    includes: [
      "2 × 100g Cotton Candy (Strawberry + Mint)",
      "2 × 50g Milk Cotton (Sage + Oat)",
      "22-Piece Crochet Accessories Organizer Case",
    ],
  },
];

export function StarterBundles() {
  const [addedId, setAddedId] = useState<string | null>(null);
  const addLine = useCartStore((s) => s.addLine);
  const openCart = useUIStore((s) => s.openCart);

  const handleAddBundle = (bundle: BundleSpec) => {
    for (const line of bundle.lines) {
      addLine(line.productId, line.colourId, line.quantity);
    }
    setAddedId(bundle.id);
    openCart();
    setTimeout(() => setAddedId(null), 900);
  };

  return (
    <section
      className="border-t border-line bg-ivory py-14 sm:py-20"
      aria-labelledby="bundles-heading"
    >
      <div className="container-x">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-crimson">
              Curated Packs · Free Shipping ₹999+
            </p>
            <h2 id="bundles-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
              Complete starter kits, ready in one tap.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
              Matched shades paired with hooks and notions so you start stitching the minute your parcel arrives — plus save another 10% with <span className="font-mono font-semibold text-crimson">WELCOME10</span>.
            </p>
          </div>
          <Link
            href="/collections/crochet-accessories"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink shadow-soft transition-all hover:border-espresso/40 hover:bg-oat"
          >
            Browse tools &amp; kits
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {BUNDLES.map((bundle) => {
            const isAdded = addedId === bundle.id;
            return (
              <div
                key={bundle.id}
                className="studio-card flex flex-col justify-between overflow-hidden rounded-3xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-ring-blush/40 bg-desire-tint/60 px-3 py-1 text-[11px] font-semibold text-crimson">
                      <PackageCheck size={13} aria-hidden />
                      {bundle.tag}
                    </span>
                    <div className="text-right font-mono">
                      <span className="text-base font-bold text-ink">₹{bundle.total.toLocaleString("en-IN")}</span>
                      <span className="ml-1.5 text-xs text-muted line-through">₹{bundle.compareAt.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-[92px_1fr] items-center gap-4">
                    <Link
                      href={bundle.href}
                      className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-[#FCF9F4]"
                    >
                      <Image
                        src={bundle.image}
                        alt={bundle.title}
                        fill
                        sizes="96px"
                        className="object-contain p-1.5 transition-transform duration-500 hover:scale-105"
                      />
                    </Link>
                    <div>
                      <h3 className="font-display text-2xl font-medium leading-tight text-ink">
                        <Link href={bundle.href} className="hover:text-crimson">
                          {bundle.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                        {bundle.subtitle}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-ink-soft">
                    {bundle.includes.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" aria-hidden />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddBundle(bundle)}
                  className={cn(
                    "mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-soft transition-all active:scale-[0.98]",
                    isAdded ? "bg-success text-ivory" : "bg-espresso text-ivory hover:bg-crimson hover:shadow-card",
                  )}
                >
                  {isAdded ? (
                    <>
                      <Check size={14} aria-hidden /> Bundle added to bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={14} aria-hidden /> Add kit to bag — ₹{bundle.total.toLocaleString("en-IN")}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
