"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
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

function MiniYarnOrb({ hex, image }: { hex: string; image?: string }) {
  if (image) {
    return (
      <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-black/15 shadow-sm">
        <Image src={image} alt="" fill sizes="28px" className="object-cover" />
      </span>
    );
  }
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="shrink-0 drop-shadow-sm"
    >
      <circle cx="12" cy="12" r="10.5" fill={hex} stroke="rgba(26,22,19,0.18)" strokeWidth="1" />
      <path
        d="M5.5 8.5C9 6.5 15 6.5 18.5 8.5M4.5 12C9 10 15 10 19.5 12M5.5 15.5C9.5 13.5 14.5 13.5 18.5 15.5"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M8.5 4.5C10.5 9 10.5 15 8.5 19.5M14.5 4.5C12.5 9 12.5 15 14.5 19.5"
        stroke="rgba(26,22,19,0.18)"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Tactile Shade Code Selector displaying miniature cropped yarn texture or
 * yarn-orb swatches, tabular dye-lot codes (e.g. DSR067), inline search for
 * large 60-shade dye runs, and keyboard radiogroup semantics.
 */
export function ShadeCodeSelector({
  colours,
  selectedId,
  onSelect,
  onPreview,
  accentTint = "#EFE4D3",
  accentSolid = "#1A1613",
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
    <div className={cn("space-y-2.5", className)}>
      {showFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Filter ${colours.length} shades by code or colour (e.g. DSR067, Orchid)`}
              aria-label="Filter shade codes"
              className="h-9 w-full rounded-lg border border-line bg-paper pl-8 pr-8 text-xs text-ink placeholder:text-muted focus:border-crimson focus:outline-none"
            />
            {filter ? (
              <button
                type="button"
                onClick={() => setFilter("")}
                aria-label="Clear shade filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted hover:text-ink"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>
          <span className="font-mono text-[11px] text-muted tabular-nums">
            {visible.length}/{colours.length} shades
          </span>
        </div>
      ) : null}

      <div
        role="radiogroup"
        aria-label="Select yarn shade code"
        onMouseLeave={() => onPreview?.(null)}
        className={cn(
          "grid grid-cols-2 gap-2 sm:grid-cols-3",
          showFilter && "max-h-[304px] overflow-y-auto pr-1",
        )}
      >
        {visible.map((colour) => {
          const selected = colour.id === selectedId;
          const shadeCode = colour.code ?? colour.id.toUpperCase();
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
                      borderColor: accentSolid,
                    }
                  : undefined
              }
              className={cn(
                "group/pill relative flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-all duration-200 active:scale-[0.98] focus-ring-rich",
                selected
                  ? "shadow-soft ring-1 ring-ink/15"
                  : "border-line bg-paper hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-soft",
                !colour.inStock && "opacity-55",
              )}
            >
              <MiniYarnOrb hex={colour.hex} image={colour.swatchImage ?? colour.image} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-[11.5px] font-semibold tabular-nums tracking-tight text-ink">
                  {shadeCode}
                </span>
                <span className="block truncate text-[11px] text-ink-soft">
                  {colour.name}
                  {!colour.inStock ? " · Out" : ""}
                </span>
              </span>
              {selected ? (
                <span
                  className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-ivory"
                  aria-hidden
                >
                  <Check size={10} strokeWidth={2.5} />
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
              className="cursor-pointer font-semibold text-crimson underline underline-offset-2"
            >
              Show all
            </button>
          </p>
        ) : null}
      </div>
    </div>
  );
}
