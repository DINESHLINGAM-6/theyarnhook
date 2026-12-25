"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useState } from "react";
import { Heart, ArrowRight, Check } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { getCollectionById } from "@/lib/commerce/provider";
import { discountPercent } from "@/lib/commerce/format";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useUIStore } from "@/lib/store/ui";
import { cn } from "@/lib/utils";
import { productPlaceholders } from "@/lib/commerce/placeholder";
import { ColourSwatches } from "./colour-swatches";
import { RatingStars } from "./rating-stars";
import { Price } from "./price";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard = memo(function ProductCard({ product, className }: ProductCardProps) {
  const collection = getCollectionById(product.collectionId);
  const initial = product.colours.find((colour) => colour.inStock) ?? product.colours[0];
  const [selectedId, setSelectedId] = useState(initial.id);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const active = product.colours.find((colour) => colour.id === (previewId ?? selectedId)) ?? initial;
  const activeCode = active.code ?? active.id.toUpperCase();
  const shortCode = activeCode.replace(/\s*-\s*TYH$/i, "");
  const shadeQuery = encodeURIComponent(activeCode.replace(/\s+/g, ""));
  const productUrl = `/products/${product.slug}?shade=${shadeQuery}`;

  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const addLine = useCartStore((state) => state.addLine);
  const openCart = useUIStore((state) => state.openCart);
  const wished = useWishlistStore((state) => state.ids.includes(product.id));
  const discount = discountPercent(product.price, product.compareAtPrice);
  const low = product.stock > 0 && product.stock <= 8;

  const displayImage =
    active.image ??
    product.image ??
    productPlaceholders[product.collectionId as keyof typeof productPlaceholders] ??
    productPlaceholders.desire;

  const quickAdd = () => {
    addLine(product.id, active.id, 1);
    setJustAdded(true);
    openCart();
    setTimeout(() => setJustAdded(false), 800);
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="studio-card relative aspect-[4/4.3] overflow-hidden rounded-2xl bg-paper">
        {discount ? (
          <span className="absolute left-3 top-3 z-20 inline-flex items-center rounded-full bg-crimson px-2.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-soft">
            -{discount}%
          </span>
        ) : product.tags.includes("new") ? (
          <span className="absolute left-3 top-3 z-20 inline-flex items-center rounded-full border border-line bg-ivory px-2.5 py-0.5 text-[10px] font-semibold text-ink shadow-soft">
            New
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
          className="absolute right-3 top-3 z-20 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-line bg-white/95 text-ink shadow-soft backdrop-blur-sm transition-all duration-200 hover:border-espresso/40 hover:scale-105 active:scale-95 focus-ring-rich"
        >
          <Heart size={15} className={wished ? "fill-crimson text-crimson" : "text-ink-soft"} />
        </button>

        <Link href={productUrl} className="block h-full w-full bg-[#FCF9F4] focus-visible:outline-none">
          <Image
            src={displayImage}
            alt={`${product.name} in ${activeCode} ${active.name}`}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 280px"
            className="object-contain p-2.5 pb-11 transition-transform duration-500 ease-smooth group-hover:scale-[1.05]"
            loading="lazy"
          />
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1.5">
            <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-line bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-ink shadow-xs backdrop-blur-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15"
                style={{ backgroundColor: active.hex }}
                aria-hidden
              />
              <span className="shrink-0 font-mono">{shortCode}</span>
              <span className="hidden truncate font-normal text-ink-soft xl:inline">
                · {active.name}
              </span>
            </div>
            <span className="shrink-0 rounded-full border border-line bg-white/95 px-2 py-1 font-mono text-[10px] font-medium text-muted">
              {product.colours.length} {product.productKind === "accessory" ? "opts" : "shades"}
            </span>
          </div>
        </Link>
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: collection.accent.tint, color: collection.accent.ink }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: collection.accent.solid }}
              aria-hidden
            />
            {collection.name}
          </span>
          <span className="font-mono text-[10px] font-medium text-muted">
            {product.productKind === "accessory"
              ? product.unitLabel
              : `${product.weight} · ${product.fibre}`}
          </span>
        </div>

        <h3 className="font-sans text-[0.98rem] font-semibold leading-snug text-ink line-clamp-1">
          <Link href={productUrl} className="hover:text-crimson hover:underline underline-offset-4">
            {product.name}
          </Link>
        </h3>

        <RatingStars rating={product.rating} count={product.reviewCount} size={11} />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
          {low ? (
            <span className="text-[10px] font-bold text-sale">Only {product.stock} left</span>
          ) : (
            <span className="text-[10px] font-medium text-muted">
              {product.productKind === "accessory" ? "Ready to ship" : product.unitLabel}
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5" onMouseLeave={() => setPreviewId(null)}>
        <ColourSwatches
          colours={product.colours}
          selectedId={selectedId}
          onSelect={(colour) => {
            setSelectedId(colour.id);
            setPreviewId(null);
          }}
          onPreview={(colour) => setPreviewId(colour.id)}
          max={5}
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={quickAdd}
          disabled={!active.inStock}
          aria-label={`Add ${product.name} shade ${activeCode} ${active.name} to bag`}
          className={cn(
            "inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-soft transition-all duration-200 active:scale-[0.98]",
            justAdded
              ? "bg-success text-ivory"
              : "bg-espresso text-ivory hover:bg-crimson hover:shadow-card",
            !active.inStock && "cursor-not-allowed opacity-50",
          )}
        >
          {justAdded ? (
            <>
              <Check size={13} aria-hidden /> Added
            </>
          ) : (
            <>+ Add {shortCode}</>
          )}
        </button>
        <Link
          href={productUrl}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1 rounded-full border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-200 hover:border-espresso/40 hover:bg-oat focus-ring-rich"
        >
          {product.productKind === "accessory" ? "View" : "Shades"}
          <ArrowRight size={12} aria-hidden />
        </Link>
      </div>
    </article>
  );
});
