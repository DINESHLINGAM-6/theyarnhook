import type { Metadata } from "next";
import { collections } from "@/lib/commerce/data";
import { CollectionCard } from "@/components/commerce/collection-card";

export const metadata: Metadata = {
  title: "All 9 Categories — Yarns & Crochet Accessories",
  description:
    "Desire, Milka, Souffle, Plush Luxe, Cotton Candy, Imported Milk Cotton & Crochet Accessories.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <section className="container-x py-12 sm:py-16">
      <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
        9 Studio Categories
      </p>
      <h1 className="display mt-2 max-w-3xl text-5xl sm:text-6xl text-ink">
        Eight yarn moods &amp; maker tools.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
        Explore our 6 signature yarn collections plus Crochet Accessories. Pick a category to view
        every shade code and studio spec.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection, index) => (
          <CollectionCard
            key={collection.id}
            collection={collection}
            variant="compact"
            className={index === collections.length - 1 ? "md:col-span-2 lg:col-span-3" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
