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
        "pop-card group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8",
        heights[variant],
        className,
      )}
      style={{
        backgroundColor: collection.accent.tint,
        color: collection.accent.ink,
      }}
    >
      {collection.image ? (
        <div className="pointer-events-none absolute -bottom-1 right-3 h-[62%] w-[48%] overflow-hidden rounded-2xl border-2 border-espresso/15 bg-white/95 transition-transform duration-500 ease-smooth group-hover:scale-[1.04] sm:h-[68%] sm:w-[42%]">
          <Image
            src={collection.image}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, 28vw"
            className="object-contain p-2"
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="relative z-10 flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-espresso bg-paper px-3 py-1 font-pop text-[11px] font-bold text-espresso shadow-pop-sm">
          <CollectionMark symbol={collection.symbol} className="h-3.5 w-3.5" />
          {count} {collection.kind === "accessory" ? "items" : count === 1 ? "line" : "yarns"}
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-espresso bg-paper text-espresso transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <ArrowUpRight size={16} aria-hidden />
        </span>
      </div>

      <div className="relative z-10 max-w-[54%] pt-10">
        <h3
          className={cn(
            "font-pop font-extrabold tracking-tight",
            variant === "tall" ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl",
          )}
        >
          {collection.name}
        </h3>
        <p className="mt-2.5 max-w-xs text-sm font-medium leading-relaxed opacity-90">{collection.tagline}</p>
        <div className="mt-4 inline-flex items-center gap-1.5 font-pop text-xs font-bold underline decoration-current/45 underline-offset-4 group-hover:decoration-current">
          Explore {collection.name}
        </div>
      </div>
    </Link>
  );
}
