"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Box, ImageIcon } from "lucide-react";
import type { Colour, Product } from "@/lib/commerce/types";
import { productPlaceholders } from "@/lib/commerce/placeholder";
import { Tilt3D } from "@/components/motion/tilt-3d";
import { Yarn3D } from "@/components/three/yarn-3d";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  product: Product;
  colour: Colour;
  className?: string;
}

export function ProductGallery({ product, colour, className }: ProductGalleryProps) {
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const reduce = useReducedMotion();
  const mainImage =
    colour.image ??
    product.image ??
    productPlaceholders[product.collectionId as keyof typeof productPlaceholders] ??
    productPlaceholders.desire;
  const swatchThumb = colour.swatchImage ?? mainImage;

  const finish =
    product.collectionId === "plush-luxe"
      ? "chenille"
      : product.collectionId === "souffle"
        ? "chunky-puff"
        : product.collectionId === "milka"
          ? "cotton"
          : "merino-silk";

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Tilt3D intensity={7} className="group rounded-2xl">
        <div
          className="relative aspect-square overflow-hidden rounded-2xl border border-line/80 bg-white shadow-soft transition-all duration-300 group-hover:shadow-lift"
          style={{
            background: `radial-gradient(circle at 42% 35%, ${colour.hex}18 0%, #FFFFFF 58%, #F8F3EC 100%)`,
          }}
        >
          {mode === "photo" ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={mainImage}
                initial={reduce ? false : { opacity: 0.45, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0.45 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 p-4 pb-12 sm:p-7 sm:pb-12"
              >
                <div className="relative h-full w-full overflow-hidden rounded-xl transition-transform duration-700 ease-smooth group-hover:scale-[1.03]">
                  <Image
                    src={mainImage}
                    alt={`${product.name} full skein in ${colour.code ?? colour.name}`}
                    fill
                    sizes="(max-width: 1024px) 92vw, 500px"
                    className="object-contain"
                    priority
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="h-full w-full p-2 sm:p-4">
              <Yarn3D
                colorHex={colour.hex}
                secondaryHex={product.colours[1]?.hex ?? "#F4DCE2"}
                variant="skein"
                finish={finish}
                collectionName={
                  product.collectionId === "plush-luxe"
                    ? "Plush Luxe"
                    : product.collectionId === "souffle"
                      ? "Souffle"
                      : product.collectionId === "milka"
                        ? "Milka"
                        : "Desire"
                }
                shadeCode={colour.code}
                label={`Interactive 3D skein of ${product.name} in shade ${colour.code ?? colour.name}`}
              />
            </div>
          )}

          {/* Live Shade Readout Pill */}
          <div
            style={{ transform: "translateZ(20px)" }}
            className="absolute bottom-4 left-4 z-20 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink shadow-card"
          >
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20 transition-colors duration-300"
              style={{ backgroundColor: colour.hex }}
              aria-hidden
            />
            <span className="shrink-0 font-mono font-semibold">{colour.code ?? colour.id.toUpperCase()}</span>
            <span className="truncate text-ink-soft">· {colour.name}</span>
          </div>

          {/* Skein Photo / 3D Skein Toggle */}
          <div className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-full border border-line bg-paper/90 p-1 shadow-soft backdrop-blur">
            <button
              type="button"
              onClick={() => setMode("photo")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                mode === "photo" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <ImageIcon size={12} aria-hidden /> Skein Photo
            </button>
            <button
              type="button"
              onClick={() => setMode("3d")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                mode === "3d" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <Box size={12} aria-hidden /> 3D Skein
            </button>
          </div>

          {!colour.inStock ? (
            <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-medium text-sale shadow-card backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-sale" aria-hidden />
              Out of stock
            </span>
          ) : null}
        </div>
      </Tilt3D>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setMode("photo")}
          className={cn(
            "relative flex h-14 cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-white px-2 transition-all",
            mode === "photo" ? "border-crimson ring-2 ring-crimson/20" : "border-line hover:border-ink/40",
          )}
          aria-label={`View full skein photo for ${colour.code ?? colour.name}`}
        >
          <Image src={mainImage} alt="Full yarn skein photo" fill sizes="120px" className="object-contain p-1" />
        </button>
        <button
          type="button"
          onClick={() => setMode("3d")}
          className={cn(
            "flex h-14 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-medium transition-all",
            mode === "3d" ? "border-crimson bg-desire-tint/50 text-ink" : "border-line bg-paper text-ink-soft hover:border-ink/40",
          )}
        >
          <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: colour.hex }} />
          <span className="truncate"><span className="hidden sm:inline">Live </span>3D Skein</span>
        </button>
        <div
          className="flex h-14 items-center justify-center gap-2 rounded-xl border border-line px-2 text-center font-mono text-[11px] font-semibold text-ink-soft transition-colors duration-300"
          style={{ backgroundColor: `${colour.hex}18` }}
        >
          <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-black/15">
            <Image src={swatchThumb} alt="" fill sizes="28px" className="object-cover" />
          </span>
          <span className="truncate">{colour.code ?? "SHADE"}</span>
        </div>
      </div>
    </div>
  );
}
