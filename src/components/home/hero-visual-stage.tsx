"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Box, ImageIcon } from "lucide-react";
import { Yarn3D } from "@/components/three/yarn-3d";
import { cn } from "@/lib/utils";

const HERO_SPOTLIGHTS = [
  {
    id: "desire",
    label: "Desire",
    code: "DSR067",
    shade: "Orchid Bloom",
    hex: "#BC436A",
    tint: "#F4DCE2",
    image: "/placeholders/desire-dsr067.webp",
    href: "/products/desire-knitting-yarn?shade=DSR067",
    finish: "merino-silk" as const,
  },
  {
    id: "milk-cotton",
    label: "Milk Cotton",
    code: "IMC001",
    shade: "Matcha Sage",
    hex: "#8FA573",
    tint: "#E3F2EB",
    image: "/placeholders/milk-cotton-imc001.jpg",
    href: "/products/imported-milk-cotton-5ply?shade=IMC001",
    finish: "cotton" as const,
  },
  {
    id: "cotton-candy",
    label: "Cotton Candy",
    code: "CCD001",
    shade: "Strawberry Cloud",
    hex: "#F7A1B8",
    tint: "#FCE4EE",
    image: "/placeholders/cotton-candy-ccd001.jpg",
    href: "/products/cotton-candy-spun-yarn?shade=CCD001",
    finish: "chunky-puff" as const,
  },
  {
    id: "accessories",
    label: "Hooks & Kits",
    code: "ACC001",
    shade: "Soft-Grip 9-Pc",
    hex: "#2F5249",
    tint: "#FFF0C7",
    image: "/placeholders/acc-hooks.webp",
    href: "/products/ergonomic-crochet-hook-set",
    finish: "cotton" as const,
  },
];

export function HeroVisualStage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [mode, setMode] = useState<"photo" | "3d">("photo");
  const reduce = useReducedMotion();
  const active = HERO_SPOTLIGHTS[activeIdx];

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="relative mx-auto w-full max-w-[520px]"
    >
      <div
        className="relative overflow-hidden rounded-[32px] border-2 border-espresso p-3.5 shadow-[8px_8px_0px_#1E1712] transition-colors duration-300 sm:p-4"
        style={{ backgroundColor: active.tint }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-3 py-1 font-pop text-xs font-bold text-espresso shadow-pop-sm">
            <span
              className="h-2.5 w-2.5 rounded-full border border-espresso/30"
              style={{ backgroundColor: active.hex }}
              aria-hidden
            />
            {active.label} · <span className="font-mono">{active.code}</span>
          </span>

          <div className="inline-flex items-center gap-1 rounded-full border-2 border-espresso bg-paper p-0.5 shadow-pop-sm">
            <button
              type="button"
              onClick={() => setMode("photo")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-pop text-[11px] font-bold transition-colors",
                mode === "photo" ? "bg-espresso text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <ImageIcon size={12} aria-hidden /> Big Photo
            </button>
            <button
              type="button"
              onClick={() => setMode("3d")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-pop text-[11px] font-bold transition-colors",
                mode === "3d" ? "bg-espresso text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              <Box size={12} aria-hidden /> 3D Squish
            </button>
          </div>
        </div>

        <div className="relative aspect-square w-full overflow-hidden rounded-[22px] border-2 border-espresso bg-white">
          {mode === "photo" ? (
            <Link href={active.href} className="group block h-full w-full" aria-label={`View ${active.label} ${active.shade}`}>
              <Image
                src={active.image}
                alt={`${active.label} — ${active.shade}`}
                fill
                sizes="(max-width: 1024px) 92vw, 480px"
                className="object-contain p-3 transition-transform duration-500 ease-smooth group-hover:scale-[1.04]"
                priority
              />
            </Link>
          ) : (
            <Yarn3D
              variant="squishy-roll"
              colorHex={active.hex}
              secondaryHex={active.tint}
              finish={active.finish}
              collectionName={active.label}
              shadeCode={active.code}
              label={`Interactive 3D ${active.label} skein`}
            />
          )}

          <Link
            href={active.href}
            className="pop-pill absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#F2C879] px-3.5 py-1.5 font-pop text-xs font-bold text-espresso transition-transform hover:-translate-y-0.5"
          >
            {active.shade}
            <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2" role="tablist" aria-label="Featured studio picks">
          {HERO_SPOTLIGHTS.map((item, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 p-1.5 text-center transition-all",
                  isSelected
                    ? "border-espresso bg-paper shadow-pop-sm"
                    : "border-espresso/20 bg-paper/70 hover:border-espresso/60 hover:bg-paper",
                )}
              >
                <span className="relative h-10 w-10 overflow-hidden rounded-lg bg-white">
                  <Image src={item.image} alt="" fill sizes="40px" className="object-contain p-0.5" />
                </span>
                <span className="w-full truncate font-pop text-[10px] font-bold text-ink">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
