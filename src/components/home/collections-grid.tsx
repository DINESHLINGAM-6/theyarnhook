import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Wrench } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getCollectionCount, getProductsByCollection } from "@/lib/commerce/provider";
import { CollectionMark } from "@/components/art/collection-mark";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

export function CollectionsGrid() {
  const desire = collections.find((c) => c.id === "desire")!;
  const milka = collections.find((c) => c.id === "milka")!;
  const cottonCandy = collections.find((c) => c.id === "cotton-candy")!;
  const cottonDelight = collections.find((c) => c.id === "cotton-delight")!;
  const souffle = collections.find((c) => c.id === "souffle")!;
  const plush = collections.find((c) => c.id === "plush-luxe")!;
  const tShirtYarn = collections.find((c) => c.id === "t-shirt-yarn")!;
  const importedMilk = collections.find((c) => c.id === "imported-milk-cotton")!;
  const accessories = collections.find((c) => c.id === "crochet-accessories")!;

  const primaryYarnCards = [
    desire,
    milka,
    cottonCandy,
    cottonDelight,
    souffle,
    plush,
    tShirtYarn,
    importedMilk,
  ];

  return (
    <section
      className="border-t border-line bg-paper py-14 sm:py-20"
      aria-labelledby="collections-heading"
    >
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-crimson">
              9 Curated Worlds
            </p>
            <h2 id="collections-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
              Shop by yarn line.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
              Every line brings its own ply, pack weight, and signature dye-lot palette — from
              60-shade Desire and 50g Milka &amp; Imported Milk Cotton to Cotton Candy, Cotton
              Delight, Souffle, Plush Luxe, T-Shirt Yarn, and tools.
            </p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-semibold text-ink transition-all hover:border-espresso/40 hover:bg-oat"
          >
            All 9 categories
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {primaryYarnCards.map((collection) => {
            const items = getProductsByCollection(collection.id);
            const minPrice = items.length ? Math.min(...items.map((i) => i.price)) : 80;
            const unitLabel = items[0]?.unitLabel;
            const shadeCount = items[0]?.colours.length ?? 0;

            return (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="studio-card group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-3xl p-6 sm:min-h-[310px]"
                style={{
                  background: `linear-gradient(145deg, #FFFFFF 36%, ${collection.accent.tint} 100%)`,
                }}
              >
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/95 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur-sm">
                    <CollectionMark symbol={collection.symbol} className="h-3.5 w-3.5" />
                    {shadeCount ? `${shadeCount}+ shades` : `${getCollectionCount(collection.id)} yarns`}
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white/95 text-ink transition-all duration-300 group-hover:border-espresso/40 group-hover:bg-espresso group-hover:text-ivory">
                    <ArrowUpRight size={15} aria-hidden />
                  </span>
                </div>

                <div className="relative z-10 mt-4 grid grid-cols-[1.05fr_0.95fr] items-end gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-muted">
                      From ₹{minPrice}{unitLabel ? ` / ${unitLabel}` : ""}
                    </p>
                    <h3
                      className="font-display mt-1 text-3xl font-medium leading-[1.02] tracking-tight sm:text-[2.1rem]"
                      style={{ color: collection.accent.ink }}
                    >
                      {collection.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                      {collection.tagline}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-crimson">
                      Shop shades <ArrowRight size={12} aria-hidden />
                    </span>
                  </div>

                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white p-1.5 shadow-soft">
                    <Image
                      src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                      alt={`${collection.name} yarn`}
                      fill
                      sizes="(max-width: 768px) 45vw, 220px"
                      className="object-contain p-1 transition-transform duration-500 ease-smooth group-hover:scale-[1.06]"
                      loading="lazy"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Category 07: Crochet Accessories */}
        <Link
          href={`/collections/${accessories.slug}`}
          className="studio-card group mt-5 grid items-center gap-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr]"
          style={{
            background: `linear-gradient(135deg, #FFFFFF 35%, ${accessories.accent.tint} 100%)`,
          }}
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink">
              <Wrench size={13} className="text-crimson" aria-hidden />
              Crochet Accessories · {getCollectionCount(accessories.id)} studio kits
            </span>
            <h3 className="font-display mt-4 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {accessories.name} — hooks, organizer kits, winders &amp; bag hardware.
            </h3>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
              {accessories.description}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory shadow-soft transition-colors group-hover:bg-crimson">
              Shop hooks &amp; notions <ArrowRight size={14} aria-hidden />
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { src: "/placeholders/acc-hooks-soft.png", label: "Soft-Grip Hooks" },
              { src: "/placeholders/acc-kit.jpg", label: "22-Pc Studio Kit" },
              { src: "/placeholders/acc-bag-hardware.jpg", label: "Bag Hardware" },
            ].map((tool) => (
              <div
                key={tool.label}
                className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-paper p-2 shadow-xs"
              >
                <Image
                  src={tool.src}
                  alt={tool.label}
                  fill
                  sizes="160px"
                  className="object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </Link>
      </div>
    </section>
  );
}
