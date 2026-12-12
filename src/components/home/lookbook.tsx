import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getPlaceholderLookbookImage } from "@/lib/commerce/placeholders";

const LOOKBOOK = [
  {
    id: "amigurumi" as const,
    title: "Amigurumi & Bouquets",
    blurb: "5-ply Imported Milk Cotton & safety eyes.",
    href: "/collections/imported-milk-cotton",
    image: "/placeholders/milk-cotton-imc001.jpg",
    colour: "#E3F2EB",
  },
  {
    id: "cotton-candy" as const,
    title: "Pastel Cardigans",
    blurb: "Spun-sugar Cotton Candy skeins.",
    href: "/collections/cotton-candy",
    image: "/placeholders/cotton-candy-ccd001.jpg",
    colour: "#FCE4EE",
  },
  {
    id: "throws" as const,
    title: "Velvet Throws",
    blurb: "Plush Luxe chenille made for weekends.",
    href: "/collections/plush-luxe",
    image: getPlaceholderLookbookImage("throws"),
    colour: "#E7DEF0",
  },
  {
    id: "accessories" as const,
    title: "Bench Ready Kits",
    blurb: "Soft-grip hooks, markers & project totes.",
    href: "/collections/crochet-accessories",
    image: "/placeholders/acc-tote.jpg",
    colour: "#FFF0C7",
  },
];

export function Lookbook() {
  return (
    <section className="border-t-2 border-espresso bg-[#FBEEDB]/60 py-16 sm:py-20" aria-labelledby="lookbook-heading">
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">Maker Lookbook</p>
            <h2 id="lookbook-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
              Make something you&apos;ll keep.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Projects paired with the exact yarn family and hooks that make them effortless.
            </p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-4 py-2 font-pop text-xs font-bold text-espresso transition-all hover:-translate-y-0.5 hover:bg-[#F2C879]">
            Browse everything
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LOOKBOOK.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="pop-card group flex flex-col justify-between overflow-hidden rounded-3xl p-4"
              style={{ backgroundColor: item.colour }}
            >
              <div className="relative aspect-[4/4] w-full overflow-hidden rounded-2xl border-2 border-espresso bg-white">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-contain p-2 transition-transform duration-500 ease-smooth group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="mt-4">
                <h3 className="font-pop text-xl font-bold text-ink">{item.title}</h3>
                <p className="mt-1 text-xs font-medium text-ink-soft">{item.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
