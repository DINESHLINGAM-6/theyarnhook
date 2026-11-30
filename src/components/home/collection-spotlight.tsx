import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getFeaturedCollection, getProductsByCollection } from "@/lib/commerce/provider";
import { formatINR } from "@/lib/commerce/format";
import { ButtonLink } from "@/components/ui/button-link";
import { CollectionMark } from "@/components/art/collection-mark";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

export function CollectionSpotlight() {
  const collection = getFeaturedCollection();
  const items = getProductsByCollection(collection.id).slice(0, 3);

  return (
    <section className="bg-plush-solid text-plush-on" aria-labelledby="spotlight-heading">
      <div className="container-x grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-brass-soft">
            <CollectionMark symbol={collection.symbol} className="h-4 w-4" />
            Collection spotlight
          </p>
          <h2 id="spotlight-heading" className="display mt-3 text-5xl sm:text-6xl lg:text-7xl">
            Plush Luxe
          </h2>
          <p className="mt-3 font-display text-xl italic text-plush-on/90">{collection.tagline}</p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-plush-on/75">{collection.description}</p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-plush-on/70">
            <li>Midnight merino</li>
            <li>Brass thread</li>
            <li>Velvet textures</li>
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href={`/collections/${collection.slug}`} variant="light" size="lg">
              Enter Plush Luxe
              <ArrowRight size={16} aria-hidden />
            </ButtonLink>
            <ButtonLink
              href="/shop?colour=Plum"
              variant="outline"
              size="lg"
              className="border-plush-on/30 text-plush-on hover:border-plush-on hover:bg-plush-on hover:text-plush-solid"
            >
              Shop the plum tones
            </ButtonLink>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {items.map((product) => {
            const colour = product.colours[0];
            const shadeCode = (colour.code ?? colour.id).replace(/\s+/g, "");
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}?shade=${encodeURIComponent(shadeCode)}`}
                className="group rounded-lg bg-plush-tint p-2 text-plush-ink transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="relative aspect-square overflow-hidden rounded-md bg-[#FCF9F4]">
                  <Image
                    src={colour.image ?? product.image ?? getPlaceholderCollectionImage(product.collectionId)}
                    alt={`${product.name} — ${colour.name}`}
                    fill
                    sizes="(max-width: 1024px) 30vw, 180px"
                    className="object-contain p-2 pb-6 transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {colour.code ? (
                    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-paper/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-ink shadow-xs backdrop-blur-sm">
                      <span
                        className="h-2 w-2 rounded-full border border-black/15"
                        style={{ backgroundColor: colour.hex }}
                        aria-hidden
                      />
                      {colour.code}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 truncate text-[11px] font-medium leading-tight">{product.name}</p>
                <p className="text-[11px] opacity-70">{formatINR(product.price)}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
