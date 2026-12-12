"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { getAccessoryProducts, getBestsellers, getNewArrivals, getSaleProducts } from "@/lib/commerce/provider";
import { ProductGrid } from "@/components/commerce/product-grid";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "bestsellers", label: "Bestsellers", products: getBestsellers(8) },
  { id: "new", label: "New in", products: getNewArrivals(8) },
  { id: "accessories", label: "Accessories", products: getAccessoryProducts(4) },
  { id: "sale", label: "On sale", products: getSaleProducts(8) },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ProductTabs() {
  const [active, setActive] = useState<TabId>("bestsellers");
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeProducts = TABS.find((tab) => tab.id === active)?.products ?? [];

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((tab) => tab.id === active);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;
    event.preventDefault();
    setActive(TABS[next].id);
    refs.current[next]?.focus();
  };

  return (
    <section className="container-x py-16 sm:py-24" aria-labelledby="loved-heading">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="kicker">Most loved</p>
          <h2 id="loved-heading" className="display mt-2 text-4xl sm:text-5xl">
            The ones everyone
            <br className="hidden sm:block" /> reaches for.
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div
            role="tablist"
            aria-label="Product collections"
            onKeyDown={onKeyDown}
            className="inline-flex flex-wrap gap-1 rounded-full border-2 border-espresso bg-paper p-1 shadow-pop-sm"
          >
            {TABS.map((tab, index) => {
              const selected = active === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(element) => {
                    refs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(tab.id)}
                  className={cn(
                    "relative cursor-pointer rounded-full px-4 py-2 font-pop text-xs font-bold transition-colors",
                    selected ? "text-espresso" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId="home-tab-pill"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full border border-espresso bg-[#F2C879]"
                      aria-hidden
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink">
            View all yarns
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          role="tabpanel"
          id={`panel-${active}`}
          aria-labelledby={`tab-${active}`}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductGrid products={activeProducts} />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
