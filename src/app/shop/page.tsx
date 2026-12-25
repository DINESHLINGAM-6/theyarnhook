import type { Metadata } from "next";
import { ShopView } from "@/components/commerce/shop-view";
import type { CollectionId, ProductFilters, ProductTag, SortKey, WeightCategory } from "@/lib/commerce/types";
import { products } from "@/lib/commerce/data";

export const metadata: Metadata = {
  title: "Shop all yarn & crochet accessories",
  description:
    "Browse all 9 studio categories — Desire, Milka, Cotton Candy, Cotton Delight, Souffle, Plush Luxe, T-Shirt Yarn, Imported Milk Cotton, and Crochet Accessories.",
  alternates: { canonical: "/shop" },
};

const WEIGHTS = [2, 3, 4, 5, 6, 7];
const TAGS = ["new", "bestseller", "sale"];
const SORTS = ["featured", "price-asc", "price-desc", "rating", "newest"];

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function list(value: string | string[] | undefined): string[] | undefined {
  if (!value) return undefined;
  return Array.isArray(value) ? value : [value];
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const weights = list(params.weight)
    ?.map(Number)
    .filter((weight) => WEIGHTS.includes(weight)) as WeightCategory[] | undefined;

  const tags = list(params.tags)?.filter((tag) => TAGS.includes(tag)) as ProductTag[] | undefined;

  const min = Number(first(params.min));
  const max = Number(first(params.max));

  const initialFilters: ProductFilters = {
    collection: first(params.collection) as CollectionId | undefined,
    fibre: list(params.fibre) as ProductFilters["fibre"],
    weight: weights?.length ? weights : undefined,
    brand: list(params.brand),
    colour: list(params.colour),
    project: first(params.project) as ProductFilters["project"],
    inStockOnly: first(params.inStock) === "1",
    tags: tags?.length ? tags : undefined,
    price: Number.isFinite(min) && Number.isFinite(max) && max > 0 ? [min, max] : undefined,
  };

  const sortParam = first(params.sort);
  const initialSort = (SORTS.includes(sortParam ?? "") ? sortParam : "featured") as SortKey;

  return (
    <>
      <section className="border-b-2 border-espresso bg-[#FBEEDB]/70">
        <div className="container-x py-10 sm:py-14">
          <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
            The Yarn &amp; Hook Shop
          </p>
          <h1 className="display mt-2 max-w-2xl text-4xl sm:text-6xl text-ink">
            All 9 categories, in one place.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
            {products.length} curated yarns and crochet tools across Desire, Milka, Souffle, Plush
            Luxe, Cotton Candy, Imported Milk Cotton, and Crochet Accessories.
          </p>
        </div>
      </section>

      <section className="container-x py-10 sm:py-14">
        <ShopView
          initialQuery={first(params.q) ?? ""}
          initialFilters={initialFilters}
          initialSort={initialSort}
        />
      </section>
    </>
  );
}
