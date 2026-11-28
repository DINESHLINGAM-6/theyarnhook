"use client";

import Link from "next/link";
import { ShoppingBag, ArrowLeft, Award } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";
import { cartCount, useCartStore } from "@/lib/store/cart";
import { useMounted } from "@/lib/hooks/use-mounted";
import { cn } from "@/lib/utils";

import { CONCEPTS_META, type ConceptId } from "./concepts-meta";
export { CONCEPTS_META, type ConceptId };

export function ConceptBar({
  activeId,
  dark = false,
}: {
  activeId: ConceptId;
  dark?: boolean;
}) {
  const mounted = useMounted();
  const lines = useCartStore((s) => s.lines);
  const openCart = useUIStore((s) => s.openCart);
  const count = mounted ? cartCount(lines) : 0;
  const meta = CONCEPTS_META.find((c) => c.id === activeId) ?? CONCEPTS_META[0];

  return (
    <div
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-md",
        dark
          ? "border-white/10 bg-[#120B18]/85 text-[#FAF3EB]"
          : "border-line/80 bg-paper/90 text-ink",
      )}
    >
      <div className="container-x flex flex-wrap items-center justify-between gap-3 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href="/concepts"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              dark ? "border-white/20 hover:bg-white/10" : "border-line hover:bg-oat/60",
            )}
          >
            <ArrowLeft size={13} aria-hidden />
            All Concepts
          </Link>
          <span className="hidden items-center gap-1.5 text-xs font-semibold sm:inline-flex">
            <Award size={13} className="text-ball-coral" aria-hidden />
            Art Director Score: {meta.avg}/10
          </span>
        </div>

        <nav aria-label="Concept switcher" className="flex flex-wrap items-center gap-1">
          {CONCEPTS_META.map((c) => (
            <Link
              key={c.id}
              href={`/concepts/${c.id}`}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition-all",
                c.id === activeId
                  ? dark
                    ? "bg-[#E7C766] text-[#120B18]"
                    : "bg-espresso text-ivory"
                  : dark
                    ? "text-white/75 hover:bg-white/10 hover:text-white"
                    : "text-ink-soft hover:bg-oat/60 hover:text-ink",
              )}
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={openCart}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
            dark
              ? "bg-white/10 text-white hover:bg-white/20"
              : "border border-line bg-ivory text-ink hover:border-ink",
          )}
        >
          <ShoppingBag size={14} aria-hidden />
          Bag ({count})
        </button>
      </div>
    </div>
  );
}
