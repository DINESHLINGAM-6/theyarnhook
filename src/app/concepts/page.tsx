import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2 } from "lucide-react";
import { CONCEPTS_META } from "@/components/concepts/concepts-meta";
import { BrandLockup, HeartThreadDivider } from "@/components/layout/logo";

export const metadata: Metadata = {
  title: "4 UI Concept Templates — Client Showcase",
  description:
    "Compare four distinct UI directions for TheYarnHook sharing one commerce and 3D shade-code data layer.",
  alternates: { canonical: "/concepts" },
};

export default function ConceptsHubPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="kicker text-crimson">Private Client Showcase</p>
          <h1 className="display mt-2 text-4xl sm:text-6xl">
            Four distinct worlds,
            <br />
            one loved yarn studio.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Every concept shares the exact 4 collections (Desire, Milka, Souffle, Plush Luxe), 28 products,
            shade-code validation rules, procedural 3D skein, and persistent bag — so you can judge architecture,
            typography, motion, and brand fit cleanly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-2xl border border-ring-blush/50 bg-paper p-3 shadow-soft">
            <BrandLockup variant="light" />
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#120B18] p-3 shadow-soft">
            <BrandLockup variant="dark" />
          </div>
        </div>
      </div>

      <HeartThreadDivider className="my-10" />

      <div className="grid gap-6 lg:grid-cols-2">
        {CONCEPTS_META.map((c) => (
          <article
            key={c.id}
            className="flex flex-col justify-between rounded-3xl border border-line bg-paper p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card sm:p-8"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-oat/70 px-3 py-1 text-xs font-semibold text-espresso">
                  <Award size={13} className="text-crimson" aria-hidden />
                  Art Director Score: {c.avg} / 10
                </span>
                <div className="flex items-center gap-1.5" aria-label="Concept palette">
                  {c.palette.map((hex) => (
                    <span
                      key={hex}
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <h2 className="display mt-5 text-3xl sm:text-4xl">{c.name}</h2>
              <p className="mt-1 text-xs font-semibold text-crimson">{c.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{c.story}</p>

              <div className="mt-4 rounded-xl bg-ivory/80 p-3.5 text-xs">
                <p><strong className="text-espresso">Typography:</strong> {c.fonts}</p>
                <p className="mt-1.5"><strong className="text-espresso">Competitor Edge:</strong> {c.gap}</p>
              </div>

              {/* Art Director Scorecard Breakdown */}
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line/70 pt-4 text-[11px] sm:grid-cols-4">
                {Object.entries(c.scores).map(([axis, score]) => (
                  <div key={axis} className="flex items-center justify-between gap-1">
                    <span className="text-muted">{axis}</span>
                    <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-ink">
                      <CheckCircle2 size={10} className="text-success" aria-hidden />
                      {score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line/70 pt-5">
              <Link
                href={`/concepts/${c.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-2.5 text-xs font-semibold text-ivory transition hover:bg-crimson"
              >
                Launch {c.name} <ArrowRight size={14} aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
