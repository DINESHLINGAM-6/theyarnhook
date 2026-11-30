"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { Box, Check, ImageIcon, Sparkles } from "lucide-react";
import { collections, products } from "@/lib/commerce/data";
import { formatINR } from "@/lib/commerce/format";
import { useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { Yarn3D } from "@/components/three/yarn-3d";
import { ShadeCodeSelector } from "@/components/commerce/shade-code-selector";
import { QuantityStepper } from "@/components/commerce/quantity-stepper";
import { cn } from "@/lib/utils";
import type { ConceptId } from "./concepts-meta";

export function ConceptProductStage({
  concept,
  productSlug = "velvet-ember",
  dark = false,
}: {
  concept: ConceptId;
  productSlug?: string;
  dark?: boolean;
}) {
  const product = products.find((p) => p.slug === productSlug) ?? products[0];
  const collection = collections.find((c) => c.id === product.collectionId) ?? collections[0];
  const firstStock = product.colours.find((c) => c.inStock) ?? product.colours[0];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"texture" | "3d">("texture");
  const [quantity, setQuantity] = useState(1);
  const [shake, setShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedHeart, setAddedHeart] = useState(false);

  const addLine = useCartStore((s) => s.addLine);
  const openCart = useUIStore((s) => s.openCart);

  const activeColour =
    product.colours.find((c) => c.id === (previewId ?? selectedId)) ?? firstStock;
  const chosenColour = product.colours.find((c) => c.id === selectedId) ?? null;

  const handleAdd = () => {
    if (!chosenColour) {
      setErrorMsg(`Please pick a shade code (e.g. ${firstStock.code}) before adding to your bag.`);
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }
    if (!chosenColour.inStock) return;
    addLine(product.id, chosenColour.id, quantity);
    setAddedHeart(true);
    setTimeout(() => {
      setAddedHeart(false);
      openCart();
    }, 360);
  };

  const visualTexture = activeColour.image ?? product.image;

  return (
    <div
      className={cn(
        "grid gap-8 rounded-3xl border p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center",
        dark
          ? "border-white/15 bg-white/[0.04] text-[#FAF3EB] backdrop-blur-xl"
          : concept === "c"
            ? "border-2 border-espresso bg-paper shadow-[6px_6px_0px_#1E1712]"
            : "border-line bg-paper shadow-card",
      )}
    >
      <div className={cn("relative aspect-square w-full min-w-0 overflow-hidden rounded-2xl border border-current/10", dark ? "bg-white/[0.06]" : "bg-[#FCF9F4]")}>
        {viewMode === "texture" && visualTexture ? (
          <Image
            src={visualTexture}
            alt={`${product.name} shade ${activeColour.code} full skein`}
            fill
            sizes="(max-width: 1024px) 92vw, 480px"
            className="object-contain p-6"
          />
        ) : (
          <Yarn3D
            colorHex={activeColour.hex}
            secondaryHex={collection.palette[2] ?? "#F4DCE2"}
            variant={concept === "c" ? "squishy-roll" : "skein"}
            finish={
              product.collectionId === "plush-luxe"
                ? "chenille"
                : product.collectionId === "souffle"
                  ? "chunky-puff"
                  : product.collectionId === "milka"
                    ? "cotton"
                    : "merino-silk"
            }
            collectionName={collection.name}
            shadeCode={activeColour.code}
            label={`Live 3D ${product.name} in ${activeColour.code}`}
          />
        )}

        {visualTexture ? (
          <div className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-full border border-line bg-paper/90 p-1 text-ink shadow-soft backdrop-blur">
            <button
              type="button"
              onClick={() => setViewMode("texture")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                viewMode === "texture" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <ImageIcon size={11} aria-hidden /> Skein Photo
            </button>
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                viewMode === "3d" ? "bg-ink text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <Box size={11} aria-hidden /> 3D
            </button>
          </div>
        ) : null}

        <div
          className={cn(
            "absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold shadow-soft backdrop-blur",
            dark ? "border border-white/15 bg-[#120B18]/85 text-[#FAF3EB]" : "border border-line bg-paper/95 text-ink",
          )}
        >
          <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ backgroundColor: activeColour.hex }} />
          <span className="font-mono">{activeColour.code}</span>
          <span className="opacity-75">· {activeColour.name}</span>
        </div>
      </div>

      <div className="min-w-0">
        <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", dark ? "text-[#E7C766]" : "text-crimson")}>
          <Sparkles size={13} aria-hidden />
          Shade-Code-First Studio Preview
        </span>
        <h3 className={cn("mt-2 text-3xl sm:text-4xl", concept === "c" ? "font-pop font-bold" : "font-display")}>
          {product.name} — {formatINR(product.price)}
        </h3>
        <p className={cn("mt-2 text-sm leading-relaxed", dark ? "text-white/75" : "text-ink-soft")}>
          {product.description}
        </p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold">
              {chosenColour ? (
                <>
                  Chosen Shade: <span className="font-mono">{chosenColour.code}</span> ({chosenColour.name})
                </>
              ) : (
                "Select a shade code below (required before Add to bag)"
              )}
            </span>
          </div>

          <ShadeCodeSelector
            colours={product.colours}
            selectedId={selectedId ?? ""}
            onSelect={(c) => {
              setSelectedId(c.id);
              setErrorMsg(null);
            }}
            onPreview={(c) => setPreviewId(c?.id ?? null)}
            accentTint={dark ? "#2E1C3D" : collection.accent.tint}
            accentSolid={dark ? "#E7C766" : collection.accent.solid}
            className={dark ? "text-ink" : undefined}
          />
        </div>

        {errorMsg ? (
          <p role="alert" className="mt-3 rounded-lg border border-ball-coral/60 bg-ball-coral/15 px-3 py-2 text-xs font-semibold text-crimson">
            {errorMsg}
          </p>
        ) : null}

        <motion.div
          animate={shake ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6 flex flex-wrap items-center gap-3"
        >
          <QuantityStepper value={quantity} onChange={setQuantity} max={product.stock} />
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all active:scale-[0.98]",
              dark
                ? "bg-[#E7C766] text-[#120B18] hover:bg-[#F6B8C0]"
                : concept === "c"
                  ? "border-2 border-espresso bg-ball-coral text-ivory shadow-[3px_3px_0px_#1E1712] hover:-translate-y-0.5"
                  : "bg-espresso text-ivory hover:bg-crimson",
            )}
          >
            {addedHeart ? (
              <>
                <Check size={16} aria-hidden /> Added {chosenColour?.code} ♡
              </>
            ) : !chosenColour ? (
              "Pick a shade code first"
            ) : (
              `Add ${chosenColour.code} · ${formatINR(product.price * quantity)}`
            )}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
