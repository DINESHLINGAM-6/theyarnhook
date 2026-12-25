"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowRight } from "lucide-react";
import { HeroFiberShader } from "@/components/three/hero-fiber-shader";
import { HeroVisualStage } from "./hero-visual-stage";

export function Hero() {
  const [accentHex, setAccentHex] = useState("#BC436A");
  const [tintHex, setTintHex] = useState("#F4DCE2");

  const handleHighlight = useCallback((nextAccent: string, nextTint: string) => {
    setAccentHex((prev) => (prev === nextAccent ? prev : nextAccent));
    setTintHex((prev) => (prev === nextTint ? prev : nextTint));
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-line bg-ivory">
      <div className="pointer-events-none absolute inset-0 opacity-90">
        <HeroFiberShader accentHex={accentHex} tintHex={tintHex} />
      </div>

      <div className="container-x relative z-10 grid grid-cols-1 items-center gap-8 pb-8 pt-7 lg:grid-cols-[0.84fr_1.16fr] lg:gap-10 lg:py-10">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson">
            Bengaluru Craft Atelier · 9 Categories
          </p>

          <h1 className="display mt-3 text-[clamp(2.35rem,4.1vw,3.75rem)] font-medium leading-[0.98] tracking-[-0.03em] text-ink">
            Premium <span className="italic text-crimson">yarns</span>
            <br />
            and crochet products
          </h1>

          <p className="mt-4 max-w-md text-[0.97rem] leading-relaxed text-ink-soft">
            Explore all eight yarn lines — Desire, Milka, Cotton Candy, Cotton Delight, Souffle,
            Plush Luxe, T-Shirt Yarn, and Imported Milk Cotton — plus ergonomic Crochet Accessories,
            matched by dye-lot code with direct UPI checkout &amp; order tracking.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#shop-bestsellers"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-ivory shadow-soft transition-all hover:-translate-y-0.5 hover:bg-crimson hover:shadow-card active:scale-[0.98]"
            >
              Shop Bestsellers — from ₹80
              <ArrowRight size={16} aria-hidden />
            </a>
            <Link
              href="/shade-wall"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-line bg-white/95 px-5 py-3 text-sm font-semibold text-ink shadow-soft backdrop-blur-sm transition-all hover:border-espresso/40 hover:bg-white"
            >
              Compare Shade Wall
            </Link>
          </div>

          <p className="mt-5 text-xs text-muted">
            Free delivery over ₹999 · Pay by UPI (GPay, PhonePe, Paytm, QR) · Tracked Speed Post
          </p>
        </div>

        <HeroVisualStage onHighlight={handleHighlight} />
      </div>
    </section>
  );
}
