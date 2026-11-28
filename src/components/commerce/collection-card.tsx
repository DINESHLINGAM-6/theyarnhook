import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Collection } from "@/lib/commerce/types";
import { getCollectionCount } from "@/lib/commerce/provider";
import { CollectionMark } from "@/components/art/collection-mark";
import { cn } from "@/lib/utils";

interface CollectionCardProps {
  collection: Collection;
  variant?: "tall" | "wide" | "compact";
  className?: string;
}

const heights: Record<NonNullable<CollectionCardProps["variant"]>, string> = {
  tall: "min-h-[420px] sm:min-h-[500px] lg:min-h-[600px]",
  wide: "min-h-[260px] sm:min-h-[300px]",
  compact: "min-h-[260px] sm:min-h-[300px]",
};

export function CollectionCard({ collection, variant = "compact", className }: CollectionCardProps) {
  const count = getCollectionCount(collection.id);
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-xl border border-line/70 p-6 transition-all duration-500 ease-smooth hover:-translate-y-1 hover:shadow-card sm:p-8",
        heights[variant],
        className,
      )}
      style={{
        backgroundColor: collection.accent.tint,
        color: collection.accent.ink,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-55 transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
        style={{
          background: `radial-gradient(110% 85% at 85% 20%, ${collection.palette[1]}33 0%, transparent 62%)`,
        }}
      />

      {collection.image ? (
        <div className="pointer-events-none absolute -right-6 -bottom-6 h-[56%] w-[52%] overflow-hidden rounded-[28px] border border-white/40 shadow-soft transition-transform duration-700 ease-smooth group-hover:scale-[1.06] sm:h-[62%] sm:w-[46%]">
          <Image
            src={collection.image}
            alt=""
            fill
            sizes="(max-width: 768px) 55vw, 30vw"
            className="object-cover object-center"
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="relative z-10 flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-current/25 bg-paper/65 px-2.5 py-1 text-[10px] font-semibold tracking-wide backdrop-blur-sm">
          <CollectionMark symbol={collection.symbol} className="h-3.5 w-3.5" />
          {count} yarns
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full border border-current/25 bg-paper/65 backdrop-blur-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:shadow-lift">
          <ArrowUpRight size={16} aria-hidden />
        </span>
      </div>

      <div className="relative z-10 max-w-[66%] pt-10">
        <h3
          className={cn(
            "display",
            variant === "tall" ? "text-5xl sm:text-6xl lg:text-7xl" : "text-4xl sm:text-5xl",
          )}
        >
          {collection.name}
        </h3>
        <p className="mt-3 max-w-xs text-sm leading-relaxed opacity-85">{collection.tagline}</p>
        <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide underline decoration-current/40 underline-offset-4 group-hover:decoration-current">
          Explore collection
        </div>
      </div>
    </Link>
  );
}
