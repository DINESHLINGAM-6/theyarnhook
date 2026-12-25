"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Wrench } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getProductsByCollection } from "@/lib/commerce/provider";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

interface HeroVisualStageProps {
  onHighlight?: (accentHex: string, tintHex: string) => void;
}

const YARN_IDS = [
  "desire",
  "milka",
  "cotton-candy",
  "cotton-delight",
  "souffle",
  "plush-luxe",
  "t-shirt-yarn",
  "imported-milk-cotton",
] as const;

export function HeroVisualStage({ onHighlight }: HeroVisualStageProps) {
  const yarnCards = YARN_IDS.map((id) => collections.find((c) => c.id === id)!).filter(Boolean);
  const accessories = collections.find((c) => c.id === "crochet-accessories")!;
  const accessoryItems = getProductsByCollection(accessories.id);
  const accMinPrice = accessoryItems.length
    ? Math.min(...accessoryItems.map((i) => i.price))
    : 129;

  return (
    <div className="min-w-0 w-full" aria-label="Featured studio yarn categories">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {yarnCards.map((collection) => {
          const items = getProductsByCollection(collection.id);
          const minPrice = items.length ? Math.min(...items.map((i) => i.price)) : 80;
          const unitWeight = items[0]?.unitLabel.match(/(\d+\s*g)/i)?.[1]?.replace(/\s+/g, "") ?? "";
          const shadeCount = items[0]?.colours.length ?? 0;
          const image = collection.image ?? getPlaceholderCollectionImage(collection.id);

          return (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              onMouseEnter={() => onHighlight?.(collection.accent.solid, collection.accent.tint)}
              onFocus={() => onHighlight?.(collection.accent.solid, collection.accent.tint)}
              className="studio-card group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl p-2.5 sm:p-3"
              style={{
                background: `linear-gradient(155deg, #FFFFFF 45%, ${collection.accent.tint} 100%)`,
              }}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-white/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: collection.accent.solid }}
                    aria-hidden
                  />
                  {shadeCount ? `${shadeCount} shades` : `${items.length} lines`}
                </span>
                <span className="grid h-6 w-6 place-items-center rounded-full border border-line bg-white/95 text-ink transition-colors group-hover:border-espresso/40 group-hover:bg-espresso group-hover:text-ivory">
                  <ArrowUpRight size={12} aria-hidden />
                </span>
              </div>

              <div className="relative mt-2 aspect-[4/3.4] w-full overflow-hidden rounded-xl bg-white p-1.5">
                <Image
                  src={image}
                  alt={`${collection.name} yarn`}
                  fill
                  sizes="(max-width: 640px) 44vw, (max-width: 1024px) 28vw, 220px"
                  className="object-contain p-1 transition-transform duration-500 ease-smooth group-hover:scale-[1.07]"
                  priority
                />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-1.5 px-0.5">
                <span
                  className="font-display text-[15px] font-medium leading-[1.15] tracking-tight sm:text-[16px]"
                  style={{ color: collection.accent.ink }}
                >
                  {collection.name}
                </span>
                <span className="shrink-0 font-mono text-[11px] font-bold text-ink">
                  ₹{minPrice}{unitWeight ? `/${unitWeight}` : "+"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 9th Category: Crochet Accessories Compact Banner */}
      <Link
        href={`/collections/${accessories.slug}`}
        onMouseEnter={() => onHighlight?.(accessories.accent.solid, accessories.accent.tint)}
        onFocus={() => onHighlight?.(accessories.accent.solid, accessories.accent.tint)}
        className="studio-card group mt-3 flex items-center justify-between gap-3 overflow-hidden rounded-2xl px-4 py-2.5"
        style={{
          background: `linear-gradient(125deg, #FFFFFF 45%, ${accessories.accent.tint} 100%)`,
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-white p-1">
            <Image
              src={accessories.image ?? getPlaceholderCollectionImage(accessories.id)}
              alt="Crochet Accessories"
              fill
              sizes="48px"
              className="object-contain p-0.5 transition-transform duration-500 group-hover:scale-105"
              priority
            />
          </span>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Wrench size={13} className="shrink-0 text-crimson" aria-hidden />
              <span className="truncate">{accessories.name}</span>
              <span className="font-mono text-[11px] font-bold text-crimson">· From ₹{accMinPrice}</span>
            </p>
            <p className="truncate text-xs text-ink-soft">
              Soft-grip hook sets, stitch markers, safety eyes &amp; canvas totes
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-espresso px-3.5 py-1.5 text-xs font-semibold text-ivory transition-colors group-hover:bg-crimson">
          <span className="hidden sm:inline">Shop tools</span>
          <ArrowRight size={13} aria-hidden />
        </span>
      </Link>
    </div>
  );
}
