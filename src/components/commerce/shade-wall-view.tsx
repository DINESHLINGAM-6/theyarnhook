"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Heart, Sparkles, Sun, Moon, Lamp, Search, Layers, Palette } from "lucide-react";
import { collections, products } from "@/lib/commerce/data";
import { getYarnCollections } from "@/lib/commerce/provider";
import { useWishlistStore } from "@/lib/store/wishlist";
import { Yarn3D } from "@/components/three/yarn-3d";
import { cn } from "@/lib/utils";
import type { CollectionId } from "@/lib/commerce/types";

type LightMode = "daylight" | "warm" | "cool";

const LIGHT_MODES: { id: LightMode; label: string; bg: string; filter: string; icon: typeof Sun }[] = [
  { id: "daylight", label: "Daylight (5500K)", bg: "#FBF8F3", filter: "brightness(1)", icon: Sun },
  { id: "warm", label: "Warm Lamp (2700K)", bg: "#F4E4CE", filter: "sepia(0.18) saturate(1.12)", icon: Lamp },
  { id: "cool", label: "Cool Studio (6500K)", bg: "#EEF3F8", filter: "hue-rotate(-4deg) saturate(0.95)", icon: Moon },
];

type ShadeEntry = {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  collectionId: CollectionId;
  collectionName: string;
  price: number;
  colourId: string;
  code: string;
  name: string;
  hex: string;
  image?: string;
  inStock: boolean;
};

const FAMILY_FILTERS = [
  "All",
  "Rose & Wine",
  "Pastel & Candy",
  "Cream & Caramel",
  "Sage & Milk",
  "Butter & Peach",
  "Plum & Midnight",
] as const;

function matchesFamily(entry: ShadeEntry, family: (typeof FAMILY_FILTERS)[number]): boolean {
  if (family === "All") return true;
  if (family === "Rose & Wine") {
    return (
      entry.collectionId === "desire" &&
      /(orchid|crimson|magenta|maroon|red|rouge|flamingo|peach|fuchsia|mauve|coral|pink|rose|wine)/i.test(
        entry.name,
      )
    );
  }
  if (family === "Pastel & Candy") {
    return (
      entry.collectionId === "cotton-candy" ||
      /(strawberry|mint|lavender|sugar|bubblegum|lilac|pistachio|sherbet)/i.test(entry.name)
    );
  }
  if (family === "Sage & Milk") {
    return (
      entry.collectionId === "imported-milk-cotton" ||
      /(matcha|eucalyptus|sage|milk|taro|denim|periwinkle|fern)/i.test(entry.name)
    );
  }
  if (family === "Cream & Caramel") return entry.collectionId === "milka" || entry.collectionId === "cotton-delight" || /(cream|beige|wheat|peanut|cappucino|brown|chocolate|white|oat|caramel)/i.test(entry.name);
  if (family === "Butter & Peach") return entry.collectionId === "souffle" || entry.collectionId === "t-shirt-yarn" || /(yellow|orange|peach|butter|dandelion|corn|coral|lemon|terracotta|ochre)/i.test(entry.name);
  return entry.collectionId === "plush-luxe" || /(purple|lilac|navy|midnight|black|charcoal|plum|teal|blue)/i.test(entry.name);
}

export function ShadeWallView({ initialCollection }: { initialCollection?: CollectionId }) {
  const [collectionFilter, setCollectionFilter] = useState<CollectionId | "all">(initialCollection ?? "all");
  const [family, setFamily] = useState<(typeof FAMILY_FILTERS)[number]>("All");
  const [light, setLight] = useState<LightMode>("daylight");
  const [viewMode, setViewMode] = useState<"texture" | "pigment">("texture");
  const [search, setSearch] = useState("");
  const [pinned, setPinned] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(48);

  const reduce = useReducedMotion();
  const trayRef = useRef<HTMLElement>(null);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const wishlistIds = useWishlistStore((s) => s.ids);

  const yarnCollections = useMemo(() => getYarnCollections(), []);

  const allShades: ShadeEntry[] = useMemo(() => {
    const list: ShadeEntry[] = [];
    for (const p of products) {
      if (p.productKind === "accessory") continue;
      const col = collections.find((c) => c.id === p.collectionId) ?? collections[0];
      for (const c of p.colours) {
        const code = c.code ?? c.id.toUpperCase();
        list.push({
          key: `${p.id}:${c.id}`,
          productId: p.id,
          productSlug: p.slug,
          productName: p.name,
          collectionId: p.collectionId,
          collectionName: col.name,
          price: p.price,
          colourId: c.id,
          code,
          name: c.name,
          hex: c.hex,
          image: c.image,
          inStock: c.inStock,
        });
      }
    }
    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allShades.filter(
      (s) =>
        (collectionFilter === "all" || s.collectionId === collectionFilter) &&
        matchesFamily(s, family) &&
        (!q ||
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.productName.toLowerCase().includes(q)),
    );
  }, [allShades, collectionFilter, family, search]);

  useEffect(() => {
    setVisibleLimit(48);
  }, [collectionFilter, family, search]);

  const visibleShades = filtered.slice(0, visibleLimit);
  const hasMoreShades = filtered.length > visibleShades.length;

  const pinnedShades = useMemo(
    () => allShades.filter((s) => pinned.includes(s.key)),
    [allShades, pinned],
  );

  const activeShade = pinnedShades[pinnedShades.length - 1] ?? filtered[0] ?? allShades[0];
  const currentLight = LIGHT_MODES.find((l) => l.id === light) ?? LIGHT_MODES[0];

  const togglePin = (key: string) => {
    setPinned((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      const next = prev.length >= 4 ? [...prev.slice(1), key] : [...prev, key];
      return next;
    });
  };

  const savePalette = () => {
    for (const item of pinnedShades) {
      if (!wishlistIds.includes(item.productId)) {
        toggleWishlist(item.productId);
      }
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="container-x py-10 sm:py-16">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <p className="kicker text-crimson">Interactive Shade Archive</p>
          <h1 className="display mt-2 text-4xl sm:text-6xl">The Shade Wall</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
            Compare dye-lot shade codes side-by-side under daylight, warm lamp, or cool studio light.
            Pin up to 4 shades to build a project palette, inspect the live 3D skein, or jump straight to purchase.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4 shadow-soft">
          <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-line/70 bg-white">
            {activeShade.image ? (
              <Image
                src={activeShade.image}
                alt={`${activeShade.productName} — ${activeShade.code} ${activeShade.name}`}
                fill
                sizes="96px"
                className="object-contain p-1.5"
              />
            ) : (
              <Yarn3D
                colorHex={activeShade.hex}
                variant="skein"
                finish={activeShade.collectionId === "plush-luxe" ? "chenille" : "merino-silk"}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-semibold text-crimson">{activeShade.code}</p>
            <p className="truncate font-display text-xl leading-tight text-ink">{activeShade.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted">
              {activeShade.productName} · {activeShade.collectionName}
            </p>
            <Link
              href={`/products/${activeShade.productSlug}?shade=${encodeURIComponent(activeShade.code.replace(/\s+/g, ""))}`}
              className="mt-2 inline-block text-xs font-semibold underline decoration-line underline-offset-4 hover:text-crimson"
            >
              Select this shade code →
            </Link>
          </div>
        </div>
      </div>

      {/* Filters & Lighting Controls */}
      <div className="pop-card mt-8 space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCollectionFilter("all")}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 font-pop text-xs font-bold transition-colors",
                collectionFilter === "all" ? "bg-espresso text-ivory" : "border border-espresso/30 text-ink-soft hover:border-espresso",
              )}
            >
              All 8 Yarn Lines ({allShades.length})
            </button>
            {yarnCollections.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCollectionFilter(c.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  collectionFilter === c.id ? "text-white" : "border border-line text-ink-soft hover:border-ink",
                )}
                style={collectionFilter === c.id ? { backgroundColor: c.accent.solid } : undefined}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {LIGHT_MODES.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLight(m.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                    light === m.id
                      ? "bg-crimson text-ivory shadow-soft"
                      : "border border-line bg-ivory text-ink-soft hover:border-ink",
                  )}
                >
                  <Icon size={13} aria-hidden />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FAMILY_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFamily(f)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  family === f ? "bg-oat font-semibold text-ink" : "text-muted hover:text-ink",
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={13} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find code (e.g. DSR067)"
                aria-label="Filter shade wall"
                className="h-8 w-44 rounded-lg border border-line bg-ivory/70 pl-8 pr-2.5 text-xs text-ink placeholder:text-muted focus:border-crimson focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-lg border border-line bg-ivory p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("texture")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                  viewMode === "texture" ? "bg-paper text-ink shadow-sm" : "text-muted hover:text-ink",
                )}
              >
                <Layers size={12} aria-hidden /> Fibre
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pigment")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                  viewMode === "pigment" ? "bg-paper text-ink shadow-sm" : "text-muted hover:text-ink",
                )}
              >
                <Palette size={12} aria-hidden /> Swatch
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Palette Comparator (2–4 Shades) */}
      <AnimatePresence>
        {pinnedShades.length > 0 ? (
          <motion.section
            ref={trayRef}
            aria-label="Pinned palette comparison"
            initial={reduce ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 rounded-2xl border border-ring-blush bg-paper p-5 shadow-card"
            style={{ backgroundColor: currentLight.bg, filter: currentLight.filter }}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson">
                <Sparkles size={13} aria-hidden />
                Palette Tray ({pinnedShades.length}/4 shades pinned · {currentLight.label})
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={savePalette}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-ivory transition hover:bg-crimson"
                >
                  <Heart size={13} aria-hidden />
                  {savedNotice ? "Saved to Wishlist!" : "Save palette to Wishlist"}
                </button>
                <button
                  type="button"
                  onClick={() => setPinned([])}
                  className="cursor-pointer text-xs text-muted underline underline-offset-4 hover:text-ink"
                >
                  Clear tray
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {pinnedShades.map((item) => (
                <motion.div
                  key={item.key}
                  layout
                  className="overflow-hidden rounded-xl border border-line bg-paper p-3 shadow-soft"
                >
                  <div className="relative h-24 w-full overflow-hidden rounded-lg border border-black/10" style={{ backgroundColor: viewMode === "texture" ? "#FCF9F4" : item.hex }}>
                    {viewMode === "texture" && item.image ? (
                      <Image src={item.image} alt="" fill sizes="200px" className="object-contain p-1.5" />
                    ) : null}
                  </div>
                  <p className="mt-2.5 font-mono text-xs font-semibold text-ink">{item.code}</p>
                  <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                  <p className="truncate text-[11px] text-muted">{item.productName}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Link
                      href={`/products/${item.productSlug}?shade=${encodeURIComponent(item.code.replace(/\s+/g, ""))}`}
                      className="text-[11px] font-semibold text-crimson underline underline-offset-2"
                    >
                      Select
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePin(item.key)}
                      className="cursor-pointer text-[11px] text-muted hover:text-ink"
                    >
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* Interactive Shade Wall Mosaic */}
      <div
        className="mt-8 grid grid-cols-2 gap-3 rounded-2xl p-4 transition-all duration-300 sm:grid-cols-4 md:grid-cols-6"
        style={{ backgroundColor: currentLight.bg, filter: currentLight.filter }}
      >
        {visibleShades.map((item) => {
          const isPinned = pinned.includes(item.key);
          const cleanCode = encodeURIComponent(item.code.replace(/\s+/g, ""));
          return (
            <div
              key={item.key}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-xl border bg-paper p-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-card",
                isPinned ? "border-crimson ring-2 ring-crimson/25" : "border-line/80",
              )}
            >
              <button
                type="button"
                onClick={() => togglePin(item.key)}
                className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg border border-black/10 text-left focus-ring-rich"
                style={{ backgroundColor: viewMode === "texture" ? "#FCF9F4" : item.hex }}
                aria-label={`Pin ${item.code} ${item.name} to compare`}
              >
                {viewMode === "texture" && item.image ? (
                  <Image
                    src={item.image}
                    alt={`${item.code} ${item.name} yarn skein`}
                    fill
                    sizes="180px"
                    className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : null}
                <span
                  className="absolute bottom-2 left-2 h-3.5 w-3.5 rounded-full border border-white/80 shadow-sm"
                  style={{ backgroundColor: item.hex }}
                  aria-hidden
                />
                <span
                  className={cn(
                    "absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold shadow-sm transition-transform",
                    isPinned ? "scale-100 bg-ink text-ivory" : "scale-90 bg-paper/90 text-ink opacity-0 group-hover:opacity-100",
                  )}
                >
                  {isPinned ? <Check size={12} /> : "+"}
                </span>
              </button>
              <div className="mt-2 flex-1">
                <p className="font-mono text-[11px] font-semibold text-ink">{item.code}</p>
                <p className="truncate text-xs font-medium text-ink">{item.name}</p>
                <p className="truncate text-[10px] text-muted">{item.productName}</p>
              </div>
              <Link
                href={`/products/${item.productSlug}?shade=${cleanCode}`}
                className="mt-2 inline-block text-[10px] font-semibold text-crimson hover:underline"
              >
                Shop shade →
              </Link>
            </div>
          );
        })}
        {filtered.length === 0 ? (
          <p className="col-span-full py-12 text-center text-sm text-muted">
            No shades match that filter.
          </p>
        ) : hasMoreShades ? (
          <div className="col-span-full mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 48)}
              className="cursor-pointer rounded-full border border-espresso bg-paper px-5 py-2 text-xs font-semibold text-ink shadow-soft transition hover:bg-oat"
            >
              Show more shades ({filtered.length - visibleShades.length} remaining)
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
