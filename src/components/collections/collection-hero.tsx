"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Collection } from "@/lib/commerce/types";
import { Parallax } from "@/components/motion/parallax";
import { Magnetic } from "@/components/motion/magnetic";
import { CollectionMark } from "@/components/art/collection-mark";
import { ButtonLink } from "@/components/ui/button-link";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

interface CollectionHeroProps {
  collection: Collection;
  count: number;
}

const fadeUp = (delay: number, reduce: boolean | null) =>
  reduce
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
      };

export function CollectionHero({ collection, count }: CollectionHeroProps) {
  const reduce = useReducedMotion();
  const isYarn = collection.kind === "yarn";
  const heroImage = collection.image ?? getPlaceholderCollectionImage(collection.id);

  return (
    <section
      className="relative overflow-hidden"
      style={{ backgroundColor: collection.accent.tint, color: collection.accent.ink }}
    >
      <div className="container-x py-12 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="relative z-10">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 transition-opacity hover:opacity-100"
            >
              <ArrowLeft size={13} aria-hidden />
              All yarns
            </Link>

            <motion.p
              {...fadeUp(0.04, reduce)}
              className="mt-7 inline-flex items-center gap-2 text-[11px] font-semibold tracking-wide"
            >
              <CollectionMark symbol={collection.symbol} className="h-4 w-4" />
              {collection.mood}
            </motion.p>

            <motion.h1
              {...fadeUp(0.1, reduce)}
              className="display mt-3 max-w-[14ch] text-6xl leading-[0.9] sm:text-7xl lg:text-8xl"
            >
              {collection.name}
            </motion.h1>

            <motion.p {...fadeUp(0.16, reduce)} className="mt-4 font-display text-xl italic opacity-90">
              {collection.tagline}
            </motion.p>

            <motion.p
              {...fadeUp(0.22, reduce)}
              className="mt-4 max-w-lg text-sm leading-relaxed opacity-85"
            >
              {collection.description}
            </motion.p>

            <motion.div
              {...fadeUp(0.28, reduce)}
              className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 rounded-full bg-current" aria-hidden />
                {count} {isYarn ? "yarns" : "kits & tools"} in this category
              </span>
              <span className="opacity-75">Signature: {collection.signature}</span>
            </motion.div>

            <motion.div {...fadeUp(0.34, reduce)} className="mt-9 flex flex-wrap gap-3">
              <Magnetic>
                <ButtonLink
                  href={`/shop?collection=${collection.id}`}
                  size="lg"
                  style={{ backgroundColor: collection.accent.solid, color: collection.accent.on }}
                >
                  Shop {collection.name}
                  <ArrowRight size={16} aria-hidden />
                </ButtonLink>
              </Magnetic>
              {isYarn ? (
                <ButtonLink href="/shade-wall" variant="outline" size="lg">
                  Inspect Shades
                  <ArrowRight size={16} aria-hidden />
                </ButtonLink>
              ) : null}
            </motion.div>
          </div>

          <div className="relative z-10">
            <Parallax distance={24}>
              <div className="relative mx-auto aspect-square w-full max-w-[440px] sm:max-w-[500px]">
                <div className="absolute inset-0 rounded-[36px] border border-current/15" />
                <div className="absolute inset-[3%] overflow-hidden rounded-[30px] border border-line bg-white shadow-lift">
                  <div className="relative h-full w-full p-4 sm:p-6">
                    <Image
                      src={heroImage}
                      alt={`${collection.name} showcase`}
                      fill
                      sizes="(max-width: 1024px) 85vw, 440px"
                      className="object-contain p-3 sm:p-5"
                      priority
                    />
                  </div>
                </div>

                <div className="absolute -right-2 bottom-8 hidden rounded-full border border-current/15 bg-paper/90 px-4 py-2 text-[11px] font-semibold shadow-lift backdrop-blur-md sm:flex sm:items-center sm:gap-2">
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: collection.accent.solid }}
                    aria-hidden
                  />
                  <span>{collection.palette.length} signature tones</span>
                </div>
              </div>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}
