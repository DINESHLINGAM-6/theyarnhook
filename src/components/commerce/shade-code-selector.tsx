"use client";

import Image from "next/image";
import { memo, useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import type { Colour } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

interface ShadeCodeSelectorProps {
  colours: Colour[];
  selectedId: string;
  onSelect: (colour: Colour) => void;
  onPreview?: (colour: Colour | null) => void;
  accentTint?: string;
  accentSolid?: string;
  className?: string;
}

function MiniBallVisual({
  hex,
  image,
  name,
  compact = false,
}: {
  hex: string;
  image?: string;
  name: string;
  compact?: boolean;
}) {
  if (image) {
    return (
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl bg-white",
          compact ? "h-10 w-10 sm:h-11 sm:w-11" : "h-12 w-12 sm:h-14 sm:w-14",
        )}
      >
        <Image src={image} alt={name} fill sizes="56px" loading="lazy" className="object-contain p-0.5" />
      </span>
    );
  }
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="h-12 w-12 shrink-0"
    >
      <circle cx="12" cy="12" r="10.5" fill={hex} stroke="rgba(30,23,18,0.22)" strokeWidth="1" />
      <path
        d="M5.5 8.5C9 6.5 15 6.5 18.5 8.5M4.5 12C9 10 15 10 19.5 12M5.5 15.5C9.5 13.5 14.5 13.5 18.5 15.5"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * YarnBasket-inspired visual yarn-ball shade selector grid with monospace
 * shade codes, instant 60-shade search filter, and tactile selection states.
 */
export const ShadeCodeSelector = memo(function ShadeCodeSelector({
  colours,
  selectedId,
  onSelect,
  onPreview,
  accentTint = "#F4DCE2",
  accentSolid = "#1E1712",
  className,
}: ShadeCodeSelectorProps) {
  const [filter, setFilter] = useState("");
  const showFilter = colours.length > 12;

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return colours;
    return colours.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.code && c.code.toLowerCase().includes(q)) ||
        c.id.toLowerCase().includes(q),
    );
  }, [colours, filter]);

  return (
    <div className={cn("space-y-3", className)}>
      {showFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={14}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Search ${colours.length} shades by name or code (e.g. DSR006, Orchid)`}
              aria-label="Filter shade codes"
              className="h-10 w-full rounded-xl border border-line bg-paper pl-8 pr-8 text-xs font-medium text-ink placeholder:text-muted focus:border-espresso focus:outline-none"
            />
            {filter ? (
              <button
                type="button"
                onClick={() => setFilter("")}
                aria-label="Clear shade filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-ink"
              >
                <X size={14} />
              </button>
            ) : null}
          </div>
          <span className="font-mono text-[11px] font-bold text-ink-soft tabular-nums">
            {visible.length}/{colours.length} shades
          </span>
        </div>
      ) : null}

      <div
        role="radiogroup"
        aria-label="Select yarn shade or variant"
        onMouseLeave={() => onPreview?.(null)}
        className={cn(
          "grid pt-0.5",
          colours.length > 20
            ? "grid-cols-3 gap-1.5 sm:grid-cols-5 xl:grid-cols-6"
            : "grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6",
        )}
      >
        {visible.map((colour) => {
          const selected = colour.id === selectedId;
          const shadeCode = colour.code ?? colour.id.toUpperCase();
          const compact = colours.length > 20;
          return (
            <button
              key={colour.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${shadeCode} ${colour.name}${colour.inStock ? "" : " (out of stock)"}`}
              onClick={() => onSelect(colour)}
              onMouseEnter={() => onPreview?.(colour)}
              onFocus={() => onPreview?.(colour)}
              style={
                selected
                  ? {
                      backgroundColor: accentTint,
                      borderColor: "#1E1712",
                    }
                  : undefined
              }
              className={cn(
                "group/tile relative flex cursor-pointer flex-col items-center rounded-2xl border text-center transition-all duration-150 active:scale-[0.97] focus-ring-rich",
                compact ? "p-1.5" : "p-2",
                selected
                  ? "shadow-soft ring-2 ring-crimson/25"
                  : "border-line bg-paper hover:-translate-y-0.5 hover:border-espresso/45",
                !colour.inStock && "opacity-50",
              )}
            >
              <MiniBallVisual
                hex={colour.hex}
                image={colour.image ?? colour.swatchImage}
                name={colour.name}
                compact={compact}
              />

              <span
                className={cn(
                  "mt-1.5 flex min-h-[24px] w-full items-center justify-center rounded-lg px-1 py-0.5 text-[10px] font-semibold leading-[1.15] line-clamp-2",
                  selected ? "bg-espresso text-ivory" : "text-ink",
                )}
              >
                {colour.name}
              </span>
              <span className="mt-0.5 font-mono text-[10px] font-semibold tracking-tight text-muted">
                {shadeCode}
              </span>

              {selected ? (
                <span
                  className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-espresso text-ivory"
                  style={{ backgroundColor: accentSolid }}
                  aria-hidden
                >
                  <Check size={9} strokeWidth={3} />
                </span>
              ) : null}
            </button>
          );
        })}

        {visible.length === 0 ? (
          <p className="col-span-full py-6 text-center text-xs text-muted">
            No shade matched &ldquo;{filter}&rdquo;.{" "}
            <button
              type="button"
              onClick={() => setFilter("")}
              className="cursor-pointer font-bold text-crimson underline underline-offset-2"
            >
              Show all
            </button>
          </p>
        ) : null}
      </div>
    </div>
  );
});
