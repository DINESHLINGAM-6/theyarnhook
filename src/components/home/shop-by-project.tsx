import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Footprints, Heart, Home, Shirt, ShoppingBag, Sofa } from "lucide-react";
import { projects } from "@/lib/commerce/data";
import { getPlaceholderProjectImage } from "@/lib/commerce/placeholders";
import type { ProjectId } from "@/lib/commerce/types";

const PROJECT_TINTS: Record<ProjectId, string> = {
  amigurumi: "#F4DCE2",
  garments: "#F3E7D6",
  blankets: "#FBE3CC",
  socks: "#E7DEF0",
  bags: "#F3E7D6",
  home: "#E7DEF0",
};

const PROJECT_IMAGES: Record<ProjectId, string> = {
  amigurumi: getPlaceholderProjectImage("amigurumi"),
  garments: getPlaceholderProjectImage("garments"),
  blankets: getPlaceholderProjectImage("blankets"),
  socks: getPlaceholderProjectImage("socks"),
  bags: getPlaceholderProjectImage("bags"),
  home: getPlaceholderProjectImage("home"),
};

const PROJECT_ICONS: Record<ProjectId, typeof Heart> = {
  amigurumi: Heart,
  garments: Shirt,
  blankets: Sofa,
  socks: Footprints,
  bags: ShoppingBag,
  home: Home,
};

export function ShopByProject() {
  return (
    <section className="container-x py-16 sm:py-24" aria-labelledby="project-heading">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Start with the thing you&apos;re making</p>
          <h2 id="project-heading" className="display mt-2 text-4xl sm:text-5xl">
            Shop by project.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            Choose what you want to make — we&apos;ll show you the yarns that suit it best.
          </p>
        </div>
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-all duration-300 hover:-translate-x-0.5 hover:text-ink">
          Browse everything
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const tint = PROJECT_TINTS[project.id] ?? "#efe4d3";
          const image = PROJECT_IMAGES[project.id];
          const Icon = PROJECT_ICONS[project.id];
          return (
            <Link
              key={project.id}
              href={`/shop?project=${project.id}`}
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-paper p-5 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-ink/30 hover:shadow-card sm:p-6"
            >
              <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl border border-line/60 bg-[#FCF9F4]">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-contain p-3 transition-transform duration-500 ease-smooth group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/10 via-transparent to-transparent" />
                <span
                  className="absolute left-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/60 shadow-soft backdrop-blur"
                  style={{ backgroundColor: tint, color: "#1E1712" }}
                  aria-hidden
                >
                  <Icon size={15} strokeWidth={2} />
                </span>
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="block font-display text-xl leading-tight text-ink">{project.name}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">{project.blurb}</span>
                </div>
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-crimson"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
