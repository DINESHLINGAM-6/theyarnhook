"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getBestsellers, getProductsByCollection } from "@/lib/commerce/provider";
import { ProductGrid } from "@/components/commerce/product-grid";
import { cn } from "@/lib/utils";

const ALL_KEY = "all" as const;
type FilterKey = typeof ALL_KEY | (typeof collections)[number]["id"];

export function HomeBestsellers() {
  const [active, setActive] = useState<FilterKey>(ALL_KEY);

  const visibleProducts =
    active === ALL_KEY
      ? getBestsellers(8)
      : getProductsByCollection(active).slice(0, 8);

  const tabs: { id: FilterKey; label: string; dot?: string }[] = [
    { id: "all", label: "Bestsellers" },
    ...collections.map((c) => ({
      id: c.id as FilterKey,
      label: c.name,
      dot: c.accent.solid,
    })),
  ];

  return (
    <section
      id="shop-bestsellers"
      className="container-x py-14 sm:py-20"
      aria-labelledby="bestsellers-heading"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-crimson">
            Ready to Stitch · Instant Shade Pick
          </p>
          <h2 id="bestsellers-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
            Pick a shade. Add straight to bag.
          </h2>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
            Hover or tap any shade circle to preview the yarn colour live before adding to your bag.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink shadow-soft transition-all hover:border-espresso/40 hover:bg-oat"
        >
          View full catalog
          <ArrowRight size={14} aria-hidden />
        </Link>
      </div>

      <div
        className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar"
        role="tablist"
        aria-label="Filter bestsellers by category"
      >
        {tabs.map((tab) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(tab.id)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                selected
                  ? "border-espresso bg-espresso text-ivory shadow-soft"
                  : "border-line bg-paper text-ink-soft hover:border-espresso/35 hover:text-ink",
              )}
            >
              {tab.dot ? (
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: selected ? "#FFFFFF" : tab.dot }}
                  aria-hidden
                />
              ) : null}
              {tab.label}
            </button>
          );
        })}
      </div>

      <ProductGrid products={visibleProducts} />
    </section>
  );
}
