import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  const heroBg = getPlaceholderCollectionImage("desire");
  return (
    <section className="container-x flex min-h-[70svh] flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-8 h-40 w-40 overflow-hidden rounded-full border border-line bg-[#FCF9F4] shadow-card">
        <Image
          src={heroBg}
          alt="Cropped pink crochet yarn skein"
          fill
          sizes="160px"
          className="object-contain p-3"
          priority
        />
      </div>
      <p className="kicker">404</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">This stitch came undone.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        The page you're looking for has wandered off the skein. Let's get you back to something soft.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/shop">
          Shop all yarns
          <ArrowRight size={16} aria-hidden />
        </ButtonLink>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft size={15} aria-hidden />
          Back home
        </Link>
      </div>
    </section>
  );
}
