import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";
import { TrackOrderSection } from "@/components/orders/track-order-section";
import { ButtonLink } from "@/components/ui/button-link";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check the live status of your TheYarnHook order using your Order ID and 10-digit mobile number.",
  alternates: { canonical: "/track-order" },
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; mobile?: string }>;
}) {
  const params = await searchParams;
  const initialOrderId = typeof params.orderId === "string" ? params.orderId : "";
  const initialMobile = typeof params.mobile === "string" ? params.mobile : "";

  return (
    <section className="container-x py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-ring-blush/50 bg-desire-tint/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-crimson">
          <Truck size={13} aria-hidden />
          Tracked Speed Post
        </p>
        <h1 className="display mt-3 text-4xl sm:text-5xl text-ink">
          Follow your skeins home.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Enter the Order ID shown on your confirmation screen (like{" "}
          <span className="font-mono font-semibold text-ink">YH261225-001</span>) and the 10-digit
          mobile number used at checkout.
        </p>
      </div>

      <div className="mt-8">
        <TrackOrderSection
          initialOrderId={initialOrderId}
          initialMobile={initialMobile}
          autoSearch={Boolean(initialOrderId && initialMobile)}
          id="s-track"
        />
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-ivory p-5 text-xs text-ink-soft">
        <p className="inline-flex items-center gap-2">
          <ShieldCheck size={16} className="shrink-0 text-success" aria-hidden />
          Need help with payment verification or a parcel delay?{" "}
          <Link href="/contact" className="font-semibold text-crimson underline underline-offset-4">
            Contact the studio
          </Link>
          .
        </p>
        <ButtonLink href="/shop" variant="outline" size="sm">
          Browse yarns
          <ArrowRight size={14} aria-hidden />
        </ButtonLink>
      </div>
    </section>
  );
}
