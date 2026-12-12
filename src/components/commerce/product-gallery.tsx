"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Box, Check, ClipboardList, Expand, Heart, ImageIcon, Share2, X } from "lucide-react";
import type { Colour, Product } from "@/lib/commerce/types";
import { productPlaceholders } from "@/lib/commerce/placeholder";
import { Yarn3D } from "@/components/three/yarn-3d";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  product: Product;
  colour: Colour;
  wished?: boolean;
  onToggleWishlist?: () => void;
  className?: string;
}

type GalleryMode = "photo" | "specs" | "3d";

export function ProductGallery({
  product,
  colour,
  wished = false,
  onToggleWishlist,
  className,
}: ProductGalleryProps) {
  const [mode, setMode] = useState<GalleryMode>("photo");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const reduce = useReducedMotion();

  const mainImage =
    colour.image ??
    product.image ??
    productPlaceholders[product.collectionId] ??
    productPlaceholders.desire;

  const isYarn = product.productKind === "yarn";
  const finish =
    product.collectionId === "plush-luxe"
      ? "chenille"
      : product.collectionId === "souffle" || product.collectionId === "cotton-candy"
        ? "chunky-puff"
        : product.collectionId === "milka" || product.collectionId === "imported-milk-cotton"
          ? "cotton"
          : "merino-silk";

  const collectionTitleMap: Record<Product["collectionId"], string> = {
    desire: "Desire",
    milka: "Milka",
    souffle: "Souffle",
    "plush-luxe": "Plush Luxe",
    "cotton-candy": "Cotton Candy",
    "imported-milk-cotton": "Imported Milk Cotton",
    "crochet-accessories": "Crochet Accessories",
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const handleShare = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 1800);
      }
    } catch {
      // ignore user-cancelled share sheet
    }
  };

  const specTiles = isYarn
    ? [
        { label: "Composition", value: product.fibre },
        { label: "Yarn Weight", value: `${product.weight} · ${product.weightLabel}` },
        { label: "Ball Weight", value: product.unitLabel },
        { label: "Yarn Length", value: `${product.yardage} m` },
        { label: "Knitting Needle", value: product.needleSize },
        { label: "Crochet Hook", value: product.hookSize },
        { label: "Ply Count", value: `${product.ply}-ply` },
        { label: "Shade Code", value: colour.code ?? colour.id.toUpperCase() },
      ]
    : (product.accessorySpecs?.length
        ? product.accessorySpecs
        : [
            { label: "Pack / Unit", value: product.unitLabel },
            { label: "Hook / Size", value: product.hookSize },
            { label: "Finish", value: colour.name },
          ]);

  return (
    <div className={cn("grid gap-3 sm:grid-cols-[80px_1fr]", className)}>
      {/* Left Vertical Thumbnail Rail (Desktop) / Bottom Row (Mobile) */}
      <div className="order-2 flex flex-row gap-2.5 sm:order-1 sm:flex-col">
        <button
          type="button"
          onClick={() => setMode("photo")}
          aria-label={`View full photo of ${product.name}`}
          className={cn(
            "relative aspect-square h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition-all sm:h-20 sm:w-20",
            mode === "photo"
              ? "border-espresso shadow-pop-sm ring-2 ring-ball-coral/40"
              : "border-espresso/20 hover:border-espresso/60",
          )}
        >
          <Image src={mainImage} alt="" fill sizes="80px" className="object-contain p-1" />
        </button>

        <button
          type="button"
          onClick={() => setMode("specs")}
          aria-label="View visual specifications sheet"
          className={cn(
            "flex aspect-square h-16 w-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 bg-[#FFF7EC] px-1 text-center transition-all sm:h-20 sm:w-20",
            mode === "specs"
              ? "border-espresso shadow-pop-sm ring-2 ring-ball-coral/40"
              : "border-espresso/20 text-ink-soft hover:border-espresso/60",
          )}
        >
          <ClipboardList size={18} className="text-crimson" aria-hidden />
          <span className="font-pop text-[10px] font-bold leading-tight text-ink">
            {isYarn ? "Yarn Details" : "Tool Specs"}
          </span>
        </button>

        {isYarn ? (
          <button
            type="button"
            onClick={() => setMode("3d")}
            aria-label="Inspect live interactive 3D skein"
            className={cn(
              "flex aspect-square h-16 w-16 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 bg-[#FBE3CC]/70 px-1 text-center transition-all sm:h-20 sm:w-20",
              mode === "3d"
                ? "border-espresso shadow-pop-sm ring-2 ring-ball-coral/40"
                : "border-espresso/20 text-ink-soft hover:border-espresso/60",
            )}
          >
            <Box size={18} className="text-espresso" aria-hidden />
            <span className="font-pop text-[10px] font-bold leading-tight text-ink">3D Skein</span>
          </button>
        ) : null}
      </div>

      {/* Dominant Big Hero Stage */}
      <div className="order-1 sm:order-2">
        <div
          className="relative aspect-square w-full overflow-hidden rounded-[28px] border-2 border-espresso bg-white shadow-pop"
          style={{
            background:
              mode === "photo"
                ? `radial-gradient(circle at 50% 45%, ${colour.hex}12 0%, #FFFFFF 64%, #FFF9F1 100%)`
                : "#FFFDF9",
          }}
        >
          {mode === "photo" ? (
            <AnimatePresence mode="wait">
              <motion.button
                key={mainImage}
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={`Zoom ${product.name} in ${colour.code ?? colour.name}`}
                initial={reduce ? false : { opacity: 0.5, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0.5 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="group relative block h-full w-full cursor-zoom-in p-2 sm:p-4"
              >
                <Image
                  src={mainImage}
                  alt={`${product.name} in ${colour.code ?? colour.name} ${colour.name}`}
                  fill
                  sizes="(max-width: 1024px) 95vw, 620px"
                  className="object-contain p-2 transition-transform duration-500 ease-smooth group-hover:scale-[1.03] sm:p-4"
                  priority
                />
              </motion.button>
            </AnimatePresence>
          ) : mode === "specs" ? (
            <div className="flex h-full w-full flex-col justify-between overflow-y-auto p-6 sm:p-8">
              <div>
                <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
                  Studio Specification Card
                </p>
                <h3 className="font-pop mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
                  {product.name}
                </h3>
                <p className="mt-1 text-xs text-muted">{product.unitLabel} · Verified Studio Specs</p>
              </div>

              <div className="my-4 grid grid-cols-2 gap-3">
                {specTiles.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border-2 border-espresso/15 bg-[#FFF7EC] p-3.5"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {spec.label}
                    </p>
                    <p className="mt-1 font-pop text-sm font-bold text-ink sm:text-base">{spec.value}</p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] font-medium text-ink-soft">
                Care: {product.care.slice(0, 3).join(" · ")}
              </p>
            </div>
          ) : (
            <div className="h-full w-full p-2 sm:p-4">
              <Yarn3D
                colorHex={colour.hex}
                secondaryHex={product.colours[1]?.hex ?? "#F4DCE2"}
                variant="squishy-roll"
                finish={finish}
                collectionName={collectionTitleMap[product.collectionId]}
                shadeCode={colour.code}
                label={`Interactive 3D skein of ${product.name} in shade ${colour.code ?? colour.name}`}
              />
            </div>
          )}

          {/* Top-right Floating Actions (Wishlist, Share, Fullscreen) */}
          <div className="absolute right-3.5 top-3.5 z-20 flex flex-col gap-2">
            {onToggleWishlist ? (
              <button
                type="button"
                onClick={onToggleWishlist}
                aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={wished}
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-2 border-espresso bg-paper text-ink shadow-pop-sm transition-transform hover:-translate-y-0.5"
              >
                <Heart size={17} className={wished ? "fill-ball-coral text-ball-coral" : "text-ink"} />
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product link"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-2 border-espresso bg-paper text-ink shadow-pop-sm transition-transform hover:-translate-y-0.5"
            >
              {copiedShare ? <Check size={16} className="text-success" /> : <Share2 size={16} />}
            </button>

            {mode === "photo" ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="View photo full screen"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-2 border-espresso bg-paper text-ink shadow-pop-sm transition-transform hover:-translate-y-0.5"
              >
                <Expand size={15} />
              </button>
            ) : null}
          </div>

          {!colour.inStock ? (
            <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-3 py-1 text-xs font-bold text-sale shadow-pop-sm">
              <span className="h-2 w-2 rounded-full bg-sale" aria-hidden />
              Out of stock
            </span>
          ) : null}

          {/* Bottom-left Live Shade Pill */}
          <div className="absolute bottom-3.5 left-3.5 z-20 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border-2 border-espresso bg-paper/95 px-3.5 py-1.5 text-xs font-bold text-ink shadow-pop-sm backdrop-blur">
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full border border-espresso/30"
              style={{ backgroundColor: colour.hex }}
              aria-hidden
            />
            <span className="shrink-0 font-mono">{colour.code ?? colour.id.toUpperCase()}</span>
            <span className="truncate font-sans font-medium text-ink-soft">· {colour.name}</span>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} full-screen photo`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-espresso/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative aspect-square w-full max-w-[min(90vw,780px)] overflow-hidden rounded-3xl border-2 border-espresso bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen photo"
              className="absolute right-4 top-4 z-20 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-2 border-espresso bg-[#F2C879] text-espresso shadow-pop-sm hover:bg-ball-coral hover:text-white"
            >
              <X size={20} />
            </button>
            <Image
              src={mainImage}
              alt={`${product.name} in ${colour.code ?? colour.name}`}
              fill
              sizes="90vw"
              className="object-contain p-4"
            />
            <div className="absolute bottom-4 left-4 rounded-full border-2 border-espresso bg-paper px-4 py-1.5 font-pop text-xs font-bold text-ink shadow-pop-sm">
              {product.name} · <span className="font-mono">{colour.code ?? colour.name}</span> ({colour.name})
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
