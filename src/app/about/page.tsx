import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { ButtonLink } from "@/components/ui/button-link";
import { CollectionMark } from "@/components/art/collection-mark";
import { HFLogoReveal } from "@/components/motion/hyperframes/hf-logo-reveal";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "TheYarnHook is a Chennai crochet & yarn studio across nine categories: Desire, Milka, Cotton Candy, Cotton Delight, Souffle, Plush Luxe, T-Shirt Yarn, Imported Milk Cotton, and Crochet Accessories.",
  alternates: { canonical: "/about" },
};

const steps = [
  { n: "01", title: "Source", body: "We buy small lots from mills we've worked with for years, and say no to anything that feels squeaky or splits." },
  { n: "02", title: "Dye", body: "Low-water dye baths, mixed by eye. We keep recipes loose so no two batches are exactly the same." },
  { n: "03", title: "Wind", body: "Every skein is packed, weighed and labelled by hand at our Palavakkam studio in Chennai." },
  { n: "04", title: "Send", body: "Orders leave within two working days, wrapped in paper you can recycle or keep." },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="kicker">Our story</p>
          <h1 className="display mt-3 max-w-2xl text-5xl sm:text-6xl lg:text-7xl">
            We started with one hook and a colour we couldn't find.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-soft">
            TheYarnHook is a small yarn studio in Chennai. We make yarn for people who care how a
            colour feels in the hand, not just how it looks on a screen.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/shop">
              Shop the yarns
              <ArrowRight size={16} aria-hidden />
            </ButtonLink>
            <ButtonLink href="/collections" variant="outline">
              All 9 categories
            </ButtonLink>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          {collections.map((col, idx) => {
            const tilts = ["-rotate-2", "rotate-2 mt-4", "rotate-1 -mt-2", "-rotate-2 mt-2"];
            return (
              <Link
                key={col.id}
                href={`/collections/${col.slug}`}
                className={`group rounded-2xl border border-line bg-paper p-2.5 shadow-card transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 ${tilts[idx % tilts.length]}`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#FCF9F4]">
                  <Image
                    src={col.image ?? getPlaceholderCollectionImage(col.id)}
                    alt={`${col.name} yarn skein`}
                    fill
                    sizes="(max-width: 1024px) 44vw, 220px"
                    className="object-contain p-2.5 transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between px-1">
                  <span className="font-display text-base leading-tight">{col.name}</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: col.accent.solid }}
                    aria-hidden
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line bg-oat/40">
        <div className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="display text-4xl sm:text-5xl">It began in a living room.</h2>
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-ink-soft">
            <p>
              Meera learned to crochet from her grandmother, on a steel hook and a cone of cotton
              that smelled faintly of the mill. Years later, back in Chennai, she went looking for
              that same softness in a colour that felt like the city at dusk. Nothing matched.
            </p>
            <p>
              So she started dyeing. First a few skeins for friends, then a stall at a makers' market,
              then a studio with a window that catches the afternoon light. TheYarnHook grew from
              there, slowly, one colour at a time.
            </p>
            <p>
              We still work in small batches. We still mix by eye. And we still keep a jar of that
              first cotton on the shelf, to remember what we were chasing.
            </p>
            <p className="text-xs text-muted">The Yarn Hook Studio, No 24, 4th Main Road, VGP Layout Part 1, Palavakkam, Chennai - 600 041.</p>
          </div>
        </div>
      </section>

      <section className="container-x py-14 sm:py-20">
        <div className="mb-8 max-w-xl">
          <p className="kicker">How we make it</p>
          <h2 className="display mt-2 text-4xl sm:text-5xl">Slow on purpose.</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Four steps, no shortcuts. The pace is the point: it's what gives each batch its small
            variations and its hand.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.n} className="rounded-lg border border-line bg-paper p-5">
              <p className="font-display text-3xl text-brass">{step.n}</p>
              <h3 className="mt-3 font-display text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-plush-solid text-plush-on">
        <div className="container-x py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <p className="text-[11px] font-medium tracking-wide text-brass-soft">Nine categories</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">One studio, nine craft moods.</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-plush-on/75">
                Desire, Milka, Souffle, Plush Luxe, Cotton Candy, Imported Milk Cotton, and
                Crochet Accessories — one tactile standard of softness from skein to hook.
              </p>
              <Link
                href="/collections"
                className="mt-6 inline-flex items-center gap-1.5 text-sm text-plush-on underline decoration-plush-on/30 underline-offset-4 hover:decoration-plush-on"
              >
                Explore all 9 categories
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {collections.map((collection, idx) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className={`group rounded-2xl border-2 border-espresso/20 bg-plush-tint p-3.5 text-plush-ink transition-transform hover:-translate-y-0.5 ${
                    idx === collections.length - 1 ? "col-span-2" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative h-12 w-12 overflow-hidden rounded-md border border-plush-ink/15 bg-[#FCF9F4]">
                      <Image
                        src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                        alt={collection.name}
                        fill
                        sizes="48px"
                        className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <CollectionMark symbol={collection.symbol} className="h-5 w-5 opacity-70" />
                  </div>
                  <p className="mt-4 font-display text-2xl leading-tight">{collection.name}</p>
                  <p className="mt-1 text-[11px] opacity-70">{collection.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="kicker">What we won't do</p>
            <h2 className="display mt-2 text-4xl sm:text-5xl">A few small promises.</h2>
          </div>
          <ul className="space-y-4 text-sm leading-relaxed text-ink-soft">
            <li className="border-t border-line pt-4">We won't sell a yarn we haven't worked with ourselves.</li>
            <li className="border-t border-line pt-4">We won't hide a fibre behind a pretty name. Every label lists the blend, weight and yardage.</li>
            <li className="border-t border-line pt-4">We won't overdye a bad batch to save it. If it isn't right, it doesn't go out.</li>
            <li className="border-t border-line pt-4">We won't pretend small-batch means identical. Slight variations between batches are part of the yarn.</li>
          </ul>
        </div>
      </section>

      <section className="container-x pb-16 sm:pb-24">
        <div className="mb-12 rounded-2xl border border-line/60 bg-oat/20 py-8 backdrop-blur-sm">
          <HFLogoReveal />
        </div>
        <div className="flex flex-col items-center rounded-lg border border-line bg-paper px-6 py-12 text-center">
          <p className="kicker">Come say hello</p>
          <h2 className="display mt-2 max-w-xl text-4xl sm:text-5xl">There's always room for one more project.</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            Questions about a colour, a weight or a pattern? We answer every message ourselves.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/contact">
              Contact the studio
              <ArrowRight size={16} aria-hidden />
            </ButtonLink>
            <ButtonLink href="/faq" variant="outline">
              Read the FAQ
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
