"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { collections, fibres, projects, weights } from "@/lib/commerce/data";
import { getCollectionCount } from "@/lib/commerce/provider";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { useUIStore } from "@/lib/store/ui";
import { Drawer } from "@/components/ui/drawer";

export function MobileMenu() {
  const overlay = useUIStore((state) => state.overlay);
  const close = useUIStore((state) => state.close);
  const open = overlay === "menu";

  return (
    <Drawer open={open} onClose={close} title="Menu" side="left">
      <div className="space-y-8 p-5">
        <section>
          <p className="mb-3 font-pop text-xs font-bold tracking-wide text-ink">9 Studio Categories</p>
          <ul className="space-y-1">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  href={`/collections/${collection.slug}`}
                  onClick={close}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-oat/60"
                >
                  <span className="flex items-center gap-3">
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-espresso/20 bg-white">
                      <Image
                        src={collection.image ?? getPlaceholderCollectionImage(collection.id)}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-contain p-0.5"
                      />
                    </span>
                    <span>
                      <span className="block font-pop text-base font-bold leading-tight text-ink">{collection.name}</span>
                      <span className="block text-[11px] text-muted">{collection.tagline}</span>
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-muted">{getCollectionCount(collection.id)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink">Shop by weight</p>
          <div className="flex flex-wrap gap-1.5">
            {weights.map((weight) => (
              <Link
                key={weight.weight}
                href={`/shop?weight=${weight.weight}`}
                onClick={close}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink-soft"
              >
                {weight.weight} · {weight.label.split(" / ")[0]}
              </Link>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink">Shop by fibre</p>
          <div className="flex flex-wrap gap-1.5">
            {fibres.map((fibre) => (
              <Link
                key={fibre}
                href={`/shop?fibre=${encodeURIComponent(fibre)}`}
                onClick={close}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-ink-soft"
              >
                {fibre}
              </Link>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink">Shop by project</p>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/shop?project=${project.id}`} onClick={close} className="text-sm text-ink-soft hover:text-ink">
                  {project.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-line pt-5">
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/track-order" onClick={close} className="flex items-center justify-between font-semibold text-crimson">Track your order <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/concepts" onClick={close} className="flex items-center justify-between text-ink">4 UI Concepts <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/shade-wall" onClick={close} className="flex items-center justify-between text-ink">Shade Wall <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/shop" onClick={close} className="flex items-center justify-between text-ink">All yarns <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/shop?tags=sale" onClick={close} className="flex items-center justify-between text-sale">Sale <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/about" onClick={close} className="flex items-center justify-between text-ink-soft">Our story <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/faq" onClick={close} className="flex items-center justify-between text-ink-soft">FAQ <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/contact" onClick={close} className="flex items-center justify-between text-ink-soft">Contact <ArrowUpRight size={14} aria-hidden /></Link></li>
            <li><Link href="/wishlist" onClick={close} className="flex items-center justify-between text-ink-soft">Wishlist <ArrowUpRight size={14} aria-hidden /></Link></li>
          </ul>
        </section>
      </div>
    </Drawer>
  );
}
