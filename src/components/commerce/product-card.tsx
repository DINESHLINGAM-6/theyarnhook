"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, ArrowRight, Check } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { getCollectionById } from "@/lib/commerce/provider";
import { discountPercent } from "@/lib/commerce/format";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useUIStore } from "@/lib/store/ui";
import { cn } from "@/lib/utils";
import { productPlaceholders } from "@/lib/commerce/placeholder";
import { Tilt3D } from "@/components/motion/tilt-3d";
import { ColourSwatches } from "./colour-swatches";
import { RatingStars } from "./rating-stars";
import { Price } from "./price";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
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

  const addLine = useCartStore((state) => state.addLine);
  const openCart = useUIStore((state) => state.openCart);
  const wishlistIds = useWishlistStore((state) => state.ids);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wished = wishlistIds.includes(product.id);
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
    setTimeout(() => {
      setJustAdded(false);
      openCart();
    }, 240);
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Tilt3D intensity={5} className="rounded-xl">
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-line bg-[#FCF9F4] transition-all duration-300 ease-smooth group-hover:shadow-card">
          {discount ? (
            <span className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-sale px-2 py-0.5 text-[10px] font-bold text-white shadow-soft">
              -{discount}%
            </span>
          ) : product.brand && product.brand !== "TheYarnHook" ? (
            <span className="absolute left-3 top-3 z-20 inline-flex items-center gap-1 rounded-full border border-line/60 bg-paper/95 px-2 py-0.5 text-[10px] font-semibold text-ink backdrop-blur">
              {product.brand.split(" ")[0]}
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
            className="absolute right-3 top-3 z-20 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-paper/90 text-ink shadow-soft backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-paper active:scale-95 focus-ring-rich"
          >
            <Heart size={16} className={wished ? "fill-sale text-sale" : "text-ink-soft"} />
          </button>

          <Link href={productUrl} className="block h-full w-full focus-visible:outline-none">
            <Image
              src={displayImage}
              alt={`${product.name} in ${activeCode} ${active.name}`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 280px"
              className="object-contain p-3 pb-12 transition-transform duration-500 ease-smooth group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-[10px] font-semibold text-ink shadow-soft ring-1 ring-current/10">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/15"
                  style={{ backgroundColor: active.hex }}
                  aria-hidden
                />
                <span className="shrink-0 font-mono">{shortCode}</span>
                <span className="hidden truncate font-sans font-normal text-ink-soft xl:inline">
                  · {active.name}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-paper px-2 py-1 text-[10px] font-medium text-ink-soft shadow-soft ring-1 ring-current/10">
                {product.colours.length} shades
              </span>
            </div>
          </Link>
        </div>
      </Tilt3D>

      <div className="mt-3 space-y-1">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brass">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: collection.accent.solid }}
            aria-hidden
          />
          {collection.name}
        </span>
        <h3 className="font-sans text-[0.95rem] font-semibold leading-snug text-ink line-clamp-1">
          <Link href={productUrl} className="hover:underline underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <RatingStars rating={product.rating} count={product.reviewCount} size={11} />
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
          {low ? (
            <span className="text-[10px] font-semibold text-sale">Only {product.stock} left</span>
          ) : (
            <span className="text-[10px] text-muted">{product.weightLabel.split(" / ")[0]}</span>
          )}
        </div>
      </div>

      {/* Swatches row cleanly above balanced CTA bar */}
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
            "inline-flex flex-1 min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold transition-all duration-200 active:scale-[0.97] focus-ring-rich",
            justAdded
              ? "bg-success text-ivory"
              : "bg-espresso text-ivory hover:bg-crimson hover:shadow-card",
            !active.inStock && "cursor-not-allowed opacity-50",
          )}
        >
          {justAdded ? (
            <>
              <Check size={13} aria-hidden /> Added ♡
            </>
          ) : (
            <>Add {shortCode}</>
          )}
        </button>
        <Link
          href={productUrl}
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1 rounded-lg border border-line bg-paper px-3 py-2 text-[11px] font-semibold text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-ivory focus-ring-rich"
        >
          Shades
          <ArrowRight size={12} aria-hidden />
        </Link>
      </div>
    </article>
  );
}
