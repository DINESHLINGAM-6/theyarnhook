"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { collections, projects, weights } from "@/lib/commerce/data";
import { getCollectionCount } from "@/lib/commerce/provider";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { cartCount, useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useUIStore } from "@/lib/store/ui";
import { useMounted } from "@/lib/hooks/use-mounted";
import { BrandLockup } from "./logo";
import { cn } from "@/lib/utils";

const iconButton =
  "relative grid h-9 w-9 sm:h-10 sm:w-10 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink";

const navLink =
  "whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] text-ink-soft transition-colors hover:bg-ink/[0.04] hover:text-ink";

function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brass px-1 text-[9px] font-semibold text-white">
      {value}
    </span>
  );
}

export function SiteHeader() {
  const mounted = useMounted();
  const openCart = useUIStore((state) => state.openCart);
  const openSearch = useUIStore((state) => state.openSearch);
  const openMenu = useUIStore((state) => state.openMenu);
  const lines = useCartStore((state) => state.lines);
  const wishlistIds = useWishlistStore((state) => state.ids);
  const count = mounted ? cartCount(lines) : 0;
  const wishes = mounted ? wishlistIds.length : 0;
  const [megaOpen, setMegaOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  const handleMegaKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setMegaOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="inline-flex shrink-0 items-center" aria-label="TheYarnHook home">
          <BrandLockup showTagline={false} />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          <Link href="/shop" className={navLink}>
            Shop
          </Link>
          <Link href="/collections/desire" className={navLink}>
            Desire
          </Link>
          <Link href="/collections/milka" className={navLink}>
            Milka
          </Link>
          <Link href="/collections/souffle" className={navLink}>
            Souffle
          </Link>
          <Link href="/collections/plush-luxe" className={navLink}>
            Plush Luxe
          </Link>
          <Link href="/shade-wall" className={navLink}>
            Shade Wall
          </Link>
          <Link href="/about" className={navLink}>
            Our story
          </Link>

          <div className="group relative" onKeyDown={handleMegaKeyDown}>
            <button
              type="button"
              id="mega-menu-trigger"
              aria-haspopup="true"
              aria-expanded={megaOpen}
              aria-controls="mega-menu"
              onClick={() => setMegaOpen((v) => !v)}
              className={cn(navLink, "inline-flex items-center gap-1 cursor-pointer")}
            >
              Browse
              <ChevronDown size={13} aria-hidden className={cn("transition-transform duration-300", megaOpen && "rotate-180")} />
            </button>

            <div
              id="mega-menu"
              ref={megaRef}
              className={cn(
                "invisible absolute left-1/2 top-full z-50 w-[min(92vw,880px)] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 ease-smooth",
                "group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100",
                megaOpen && "!visible !opacity-100"
              )}
            >
              <div className="overflow-hidden rounded-xl border border-line bg-paper shadow-lift">
                <div className="grid gap-6 p-5 lg:grid-cols-[1.35fr_1fr]">
                  <div>
                    <p className="mb-3 text-[11px] font-semibold tracking-wide text-muted">The four collections</p>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {collections.map((collection) => (
                        <Link
                          key={collection.id}
                          href={`/collections/${collection.slug}`}
                          className="group/item flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-oat/50"
                        >
                          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-line/60 bg-[#FCF9F4]">
                            <Image
                              src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                              alt=""
                              fill
                              sizes="40px"
                              className="object-contain p-0.5 transition-transform duration-300 group-hover/item:scale-105"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-lg leading-tight">{collection.name}</span>
                            <span className="block truncate text-[11px] text-muted">
                              {getCollectionCount(collection.id)} yarns · {collection.tagline}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                    <Link
                      href="/collections"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
                    >
                      All four collections
                      <ArrowRight size={13} aria-hidden />
                    </Link>
                  </div>

                  <div className="grid gap-5 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                    <div>
                      <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted">By weight</p>
                      <div className="flex flex-wrap gap-1.5">
                        {weights.map((weight) => (
                          <Link
                            key={weight.weight}
                            href={`/shop?weight=${weight.weight}`}
                            className="rounded-full border border-line px-2.5 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
                          >
                            {weight.weight} · {weight.label.split(" / ")[0]}
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted">By project</p>
                      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {projects.map((project) => (
                          <li key={project.id}>
                            <Link
                              href={`/shop?project=${project.id}`}
                              className="text-xs text-ink-soft transition-colors hover:text-ink"
                            >
                              {project.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5">
          <Link
            href="/concepts"
            className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-crimson/25 bg-desire-tint/60 px-3 py-1.5 text-[11px] font-semibold text-crimson transition-colors hover:bg-crimson hover:text-ivory mr-1"
          >
            4 Concepts
          </Link>
          <button type="button" onClick={openSearch} className={iconButton} aria-label="Search">
            <Search size={18} />
          </button>
          <Link href="/wishlist" className={iconButton} aria-label={`Wishlist, ${wishes} items`}>
            <Heart size={18} />
            <Count value={wishes} />
          </Link>
          <button type="button" onClick={openCart} className={iconButton} aria-label={`Bag, ${count} items`}>
            <ShoppingBag size={18} />
            <Count value={count} />
          </button>
          <button
            type="button"
            onClick={openMenu}
            className={cn(iconButton, "lg:hidden")}
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
