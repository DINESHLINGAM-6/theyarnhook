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
  "relative grid h-9 w-9 sm:h-10 sm:w-10 cursor-pointer place-items-center rounded-full border-2 border-transparent text-ink transition-all hover:border-espresso hover:bg-[#F2C879]/40";

const navLink =
  "whitespace-nowrap rounded-full px-2.5 py-1.5 font-pop text-[13px] font-semibold text-ink-soft transition-colors hover:bg-oat hover:text-ink";

function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full border border-espresso bg-ball-coral px-1 font-mono text-[9px] font-bold text-white">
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

  const yarnCategories = collections.filter((c) => c.kind === "yarn");
  const accessoryCategories = collections.filter((c) => c.kind === "accessory");

  return (
    <header className="sticky top-0 z-50 border-b-2 border-espresso bg-[#FFF7EC]/95 backdrop-blur-md">
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="inline-flex shrink-0 items-center" aria-label="TheYarnHook home">
          <BrandLockup showTagline={false} />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          <Link href="/shop" className={navLink}>
            Shop all
          </Link>
          <Link href="/collections/desire" className={navLink}>
            Desire
          </Link>
          <Link href="/collections/imported-milk-cotton" className={navLink}>
            Milk Cotton
          </Link>
          <Link href="/collections/cotton-candy" className={navLink}>
            Cotton Candy
          </Link>
          <Link href="/collections/crochet-accessories" className={navLink}>
            Accessories
          </Link>
          <Link href="/shade-wall" className={navLink}>
            Shade Wall
          </Link>

          <div className="group relative" onKeyDown={handleMegaKeyDown}>
            <button
              type="button"
              id="mega-menu-trigger"
              aria-haspopup="true"
              aria-expanded={megaOpen}
              aria-controls="mega-menu"
              onClick={() => setMegaOpen((v) => !v)}
              className={cn(navLink, "inline-flex cursor-pointer items-center gap-1")}
            >
              All 7 Categories
              <ChevronDown size={13} aria-hidden className={cn("transition-transform duration-300", megaOpen && "rotate-180")} />
            </button>

            <div
              id="mega-menu"
              ref={megaRef}
              className={cn(
                "invisible absolute left-1/2 top-full z-50 w-[min(94vw,940px)] -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 ease-smooth",
                "group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100",
                megaOpen && "!visible !opacity-100"
              )}
            >
              <div className="overflow-hidden rounded-2xl border-2 border-espresso bg-paper shadow-pop-lg">
                <div className="grid gap-6 p-5 lg:grid-cols-[1.45fr_1fr]">
                  <div>
                    <p className="mb-3 font-pop text-xs font-bold tracking-wide text-crimson">
                      6 Yarn Collections + Crochet Accessories
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[...yarnCategories, ...accessoryCategories].map((collection) => (
                        <Link
                          key={collection.id}
                          href={`/collections/${collection.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="group/item flex items-center gap-3 rounded-xl border border-line/80 bg-ivory/40 p-2 transition-all hover:border-espresso hover:bg-oat/60"
                        >
                          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-espresso/20 bg-white">
                            <Image
                              src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-contain p-0.5 transition-transform duration-300 group-hover/item:scale-105"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-pop text-sm font-bold leading-tight text-ink">
                              {collection.name}
                            </span>
                            <span className="block truncate text-[11px] text-muted">
                              {getCollectionCount(collection.id)} items · {collection.tagline}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                    <Link
                      href="/collections"
                      onClick={() => setMegaOpen(false)}
                      className="mt-3 inline-flex items-center gap-1.5 font-pop text-xs font-bold text-crimson underline decoration-line underline-offset-4 hover:decoration-crimson"
                    >
                      Explore all 7 categories
                      <ArrowRight size={13} aria-hidden />
                    </Link>
                  </div>

                  <div className="grid gap-5 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                    <div>
                      <p className="mb-2 text-[11px] font-bold tracking-wide text-muted">By yarn weight</p>
                      <div className="flex flex-wrap gap-1.5">
                        {weights.map((weight) => (
                          <Link
                            key={weight.weight}
                            href={`/shop?weight=${weight.weight}`}
                            onClick={() => setMegaOpen(false)}
                            className="rounded-full border border-espresso/30 bg-ivory px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:border-espresso hover:bg-[#F2C879]"
                          >
                            {weight.weight} · {weight.label.split(" / ")[0]}
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-[11px] font-bold tracking-wide text-muted">By project</p>
                      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {projects.map((project) => (
                          <li key={project.id}>
                            <Link
                              href={`/shop?project=${project.id}`}
                              onClick={() => setMegaOpen(false)}
                              className="text-xs font-medium text-ink-soft transition-colors hover:text-crimson"
                            >
                              {project.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-espresso/20 bg-desire-tint/40 p-3 text-xs">
                      <p className="font-pop font-bold text-ink">Heart &amp; Hook Club</p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        Use code <span className="font-mono font-bold text-crimson">WELCOME10</span> at UPI checkout for 10% off.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/about"
            className="hidden xl:inline-flex whitespace-nowrap items-center rounded-full border border-espresso/25 bg-paper px-3 py-1.5 font-pop text-[11px] font-semibold text-ink transition-colors hover:border-espresso hover:bg-[#F2C879]"
          >
            Our story
          </Link>
          <button type="button" onClick={openSearch} className={iconButton} aria-label="Search">
            <Search size={18} />
          </button>
          <Link href="/wishlist" className={iconButton} aria-label={`Wishlist, ${wishes} items`}>
            <Heart size={18} />
            <Count value={wishes} />
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-espresso bg-[#F2C879] px-3 text-xs font-bold text-espresso shadow-pop-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
            aria-label={`Bag, ${count} items`}
          >
            <ShoppingBag size={15} aria-hidden />
            <span className="hidden sm:inline font-pop">Bag</span>
            <span className="font-mono text-[11px]">({count})</span>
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
