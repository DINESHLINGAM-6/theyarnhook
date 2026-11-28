"use client";

import Image from "next/image";
import { useState } from "react";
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
  const [mode, setMode] = useState<"3d" | "photo">("3d");
  const mainImage =
    product.image ??
    productPlaceholders[product.collectionId as keyof typeof productPlaceholders] ??
    productPlaceholders.desire;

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
          className="relative aspect-square overflow-hidden rounded-2xl border border-line/80 bg-paper shadow-soft transition-all duration-300 group-hover:shadow-lift"
          style={{
            background: `radial-gradient(circle at 42% 35%, ${colour.hex}22 0%, #FFFDF8 62%, #EFE4D3 100%)`,
          }}
        >
          {mode === "3d" ? (
            <div className="h-full w-full p-2 sm:p-4">
              <Yarn3D
                colorHex={colour.hex}
                secondaryHex={product.colours[1]?.hex ?? "#F4DCE2"}
                variant="skein"
                finish={finish}
                label={`Interactive 3D skein of ${product.name} in shade ${colour.code ?? colour.name}`}
              />
            </div>
          ) : (
            <div className="absolute inset-0 p-6 transition-transform duration-700 ease-smooth group-hover:scale-[1.03] sm:p-10">
              <Image
                src={mainImage}
                alt={`${product.name} macro yarn texture`}
                fill
                sizes="(max-width: 1024px) 92vw, 480px"
                className="rounded-xl object-cover"
                loading="lazy"
              />
            </div>
          )}

          {/* Live Shade Readout Pill */}
          <div
            style={{ transform: "translateZ(20px)" }}
            className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 rounded-full border border-line bg-paper/95 px-3 py-1.5 text-xs font-medium text-ink shadow-card backdrop-blur"
          >
            <span
              className="h-3.5 w-3.5 rounded-full border border-black/20"
              style={{ backgroundColor: colour.hex }}
              aria-hidden
            />
            <span className="font-mono font-semibold">{colour.code ?? colour.id.toUpperCase()}</span>
            <span className="text-ink-soft">· {colour.name}</span>
          </div>

          {/* 3D / Texture Toggle */}
          <div className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-full border border-line bg-paper/90 p-1 shadow-soft backdrop-blur">
            <button
              type="button"
              onClick={() => setMode("3d")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                mode === "3d" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <Box size={12} aria-hidden /> 3D Skein
            </button>
            <button
              type="button"
              onClick={() => setMode("photo")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                mode === "photo" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <ImageIcon size={12} aria-hidden /> Texture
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
          onClick={() => setMode("3d")}
          className={cn(
            "flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-all",
            mode === "3d" ? "border-crimson bg-desire-tint/50 text-ink" : "border-line bg-paper text-ink-soft",
          )}
        >
          <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: colour.hex }} />
          Live 3D Shade
        </button>
        <button
          type="button"
          onClick={() => setMode("photo")}
          className={cn(
            "relative h-14 cursor-pointer overflow-hidden rounded-xl border transition-all",
            mode === "photo" ? "border-crimson ring-2 ring-crimson/20" : "border-line",
          )}
        >
          <Image src={mainImage} alt="Macro texture" fill sizes="120px" className="object-cover" />
        </button>
        <div
          className="flex h-14 items-center justify-center rounded-xl border border-line px-2 text-center font-mono text-[10px] font-semibold text-ink-soft"
          style={{ backgroundColor: `${colour.hex}18` }}
        >
          {colour.code ?? "SHADE"}
        </div>
      </div>
    </div>
  );
}
