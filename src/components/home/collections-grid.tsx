import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Wrench } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getCollectionCount } from "@/lib/commerce/provider";
import { CollectionMark } from "@/components/art/collection-mark";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { cn } from "@/lib/utils";

export function CollectionsGrid() {
  const desire = collections.find((c) => c.id === "desire")!;
  const importedMilk = collections.find((c) => c.id === "imported-milk-cotton")!;
  const cottonCandy = collections.find((c) => c.id === "cotton-candy")!;
  const milka = collections.find((c) => c.id === "milka")!;
  const souffle = collections.find((c) => c.id === "souffle")!;
  const plush = collections.find((c) => c.id === "plush-luxe")!;
  const accessories = collections.find((c) => c.id === "crochet-accessories")!;

  const primaryYarnCards = [desire, importedMilk, cottonCandy, milka, souffle, plush];

  return (
    <section className="container-x py-14 sm:py-20" aria-labelledby="collections-heading">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
            7 Studio Categories
          </p>
          <h2 id="collections-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
            Pick your yarn world.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            From 60-shade Desire and plump 5-ply Imported Milk Cotton to spun Cotton Candy pastels,
            Milka neutrals, Souffle puffs, Plush Luxe velvet, and essential Crochet Accessories.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-4 py-2 font-pop text-xs font-bold text-espresso transition-all hover:-translate-y-0.5 hover:bg-[#F2C879]"
        >
          Shop all items
          <ArrowRight size={14} aria-hidden />
        </Link>
      </div>

      {/* 6 Yarn Categories Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {primaryYarnCards.map((collection, idx) => {
          const count = getCollectionCount(collection.id);
          const isFeatured = idx === 0 || idx === 1;
          return (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              className={cn(
                "pop-card group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl p-6 sm:min-h-[330px] sm:p-7",
              )}
              style={{
                backgroundColor: collection.accent.tint,
                color: collection.accent.ink,
              }}
            >
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-3 py-1 font-pop text-[11px] font-bold text-espresso shadow-pop-sm">
                  <CollectionMark symbol={collection.symbol} className="h-3.5 w-3.5" />
                  {count} {count === 1 ? "line" : "yarns"}
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-espresso bg-paper text-espresso transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight size={16} aria-hidden />
                </span>
              </div>

              <div className="relative z-10 mt-6 grid grid-cols-[1.1fr_0.9fr] items-end gap-3">
                <div>
                  {isFeatured ? (
                    <span className="mb-2 inline-block rounded-md bg-espresso px-2 py-0.5 font-mono text-[10px] font-bold text-ivory">
                      {idx === 0 ? "60 SHADES" : "5-PLY AMIGURUMI"}
                    </span>
                  ) : null}
                  <h3 className="font-pop text-3xl font-extrabold leading-[1.02] tracking-tight sm:text-4xl">
                    {collection.name}
                  </h3>
                  <p className="mt-2 text-xs font-medium leading-relaxed opacity-90 sm:text-sm">
                    {collection.tagline}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1 font-pop text-xs font-bold underline decoration-current/45 underline-offset-4">
                    Explore shades <ArrowRight size={12} aria-hidden />
                  </p>
                </div>

                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-espresso/20 bg-white/95 shadow-sm">
                  <Image
                    src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                    alt={`${collection.name} yarn`}
                    fill
                    sizes="(max-width: 768px) 45vw, 200px"
                    className="object-contain p-1.5 transition-transform duration-500 ease-smooth group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 7th Category Highlight: Crochet Accessories */}
      <Link
        href={`/collections/${accessories.slug}`}
        className="pop-card group mt-5 grid items-center gap-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]"
        style={{ backgroundColor: accessories.accent.tint, color: accessories.accent.ink }}
      >
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-3 py-1 font-pop text-xs font-bold text-espresso shadow-pop-sm">
            <Wrench size={13} aria-hidden />
            Category 07 · Crochet Accessories ({getCollectionCount(accessories.id)} kits)
          </span>
          <h3 className="font-pop mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {accessories.name} — hooks, safety eyes, markers &amp; project totes.
          </h3>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed opacity-90">
            {accessories.description}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-espresso bg-[#F2C879] px-5 py-2.5 font-pop text-xs font-bold text-espresso shadow-pop-sm transition-transform group-hover:-translate-y-0.5">
            Shop hooks &amp; notions <ArrowRight size={14} aria-hidden />
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { src: "/placeholders/acc-hooks.webp", label: "Hooks" },
            { src: "/placeholders/acc-markers.jpg", label: "Markers" },
            { src: "/placeholders/acc-eyes.jpg", label: "Safety Eyes" },
          ].map((tool) => (
            <div
              key={tool.label}
              className="relative aspect-square overflow-hidden rounded-2xl border-2 border-espresso bg-white p-1.5"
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
    </section>
  );
}
