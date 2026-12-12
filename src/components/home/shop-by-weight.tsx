import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { products, weights } from "@/lib/commerce/data";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

const weightTints: Record<number, string> = {
  2: "#F4DCE2",
  3: "#F3E7D6",
  4: "#FBE3CC",
  5: "#E7DEF0",
  6: "#F3E7D6",
  7: "#E7DEF0",
};

const weightAccents: Record<number, string> = {
  2: "#7A1F3D",
  3: "#6B4A2C",
  4: "#9A4A16",
  5: "#3A2350",
  6: "#A16207",
  7: "#4A423B",
};

export function ShopByWeight() {
  return (
    <section className="border-y-2 border-espresso bg-[#FBEEDB] py-14 sm:py-20" aria-labelledby="weight-heading">
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">From lace to jumbo</p>
            <h2 id="weight-heading" className="display mt-2 text-4xl sm:text-5xl text-ink">
              Shop by weight.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Every yarn carries a weight number — match it to your hook or pattern and you&apos;re set.
            </p>
          </div>
          <Link href="/faq" className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-paper px-4 py-2 font-pop text-xs font-bold text-espresso transition-all hover:-translate-y-0.5 hover:bg-[#F2C879]">
            Weight guide
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {weights.map((weight) => {
            const matching = products.filter((product) => product.weight === weight.weight);
            const count = matching.length;
            const sample = matching[0] ?? products[0];
            const tint = weightTints[weight.weight] ?? "#efe4d3";
            const accent = weightAccents[weight.weight] ?? "#A16207";
            return (
              <Link
                key={weight.weight}
                href={`/shop?weight=${weight.weight}`}
                className="pop-card group relative flex flex-col justify-between rounded-2xl p-5 sm:p-5"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div
                    className="inline-flex items-center justify-center rounded-full border-2 border-espresso"
                    style={{
                      width: 52,
                      height: 52,
                      backgroundColor: tint,
                      color: accent,
                    }}
                  >
                    <span className="font-pop text-2xl font-extrabold leading-none">{weight.weight}</span>
                  </div>
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-espresso/20 bg-white">
                    <Image
                      src={sample.image ?? getPlaceholderCollectionImage(sample.collectionId)}
                      alt={sample.name}
                      fill
                      sizes="48px"
                      className="object-contain p-0.5 transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="mt-2">
                  <p className="font-pop text-sm font-bold leading-snug text-ink">{weight.label}</p>
                  <p className="mt-1.5 hidden text-[11px] leading-relaxed text-muted sm:block">{weight.blurb}</p>
                  <p className="mt-3 flex items-center gap-1 font-mono text-[11px] font-bold text-crimson">
                    {count} yarns
                    <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
