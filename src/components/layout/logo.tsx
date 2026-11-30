/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

/**
 * Official The Yarn Hook ball-and-hook badge mark extracted from /public/brand/logo-source.jpg.
 * Uses native <img> inside shared Server/Client headers so brand lockups never depend on client chunk loading.
 */
export function LogoMark({
  className,
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const src = variant === "dark" ? "/brand/logo-mark-dark.png" : "/brand/logo-mark.png";
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={64}
      height={64}
      decoding="async"
      className={cn("h-9 w-9 shrink-0 select-none object-contain", className)}
    />
  );
}

/**
 * Brand lockup rendered from the official circular studio illustration.
 * - "inline" pairs the circular badge mark with the authentic hand-lettered wordmark (ideal for navbars).
 * - "seal" renders the full circular emblem (ideal for footers, showcases, and story plaques).
 */
export function BrandLockup({
  variant = "light",
  layout = "inline",
  showTagline = true,
  className,
}: {
  variant?: "light" | "dark";
  layout?: "inline" | "seal";
  showTagline?: boolean;
  className?: string;
}) {
  const dark = variant === "dark";

  if (layout === "seal") {
    return (
      <span className={cn("inline-flex flex-col items-center p-1 text-center", className)}>
        <img
          src={dark ? "/brand/logo-full-dark.png" : "/brand/logo-full.png"}
          alt="The Yarn Hook"
          width={240}
          height={240}
          decoding="async"
          className="h-28 w-28 select-none object-contain sm:h-32 sm:w-32"
        />
        {showTagline ? (
          <span
            className={cn(
              "mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]",
              dark ? "text-[#F6B8C0]" : "text-[#9A2538]",
            )}
          >
            Premium Crochet Yarn
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2 sm:gap-2.5 py-0.5 pr-1", className)}>
      <LogoMark variant={variant} className="h-9 w-9 sm:h-11 sm:w-11" />
      <span className="flex flex-col justify-center leading-none">
        <img
          src={dark ? "/brand/logo-wordmark-dark.png" : "/brand/logo-wordmark.png"}
          alt="The Yarn Hook"
          width={140}
          height={64}
          decoding="async"
          className="h-9 w-auto max-w-[104px] select-none object-contain object-left sm:h-12 sm:max-w-[128px]"
        />
        {showTagline ? (
          <span
            className={cn(
              "mt-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]",
              dark ? "text-[#F6B8C0]" : "text-[#9A2538]",
            )}
          >
            Premium Crochet Yarn
          </span>
        ) : null}
      </span>
    </span>
  );
}

/**
 * Signature Brand Motif: unspooling thread ending in a subtle hand-drawn heart.
 */
export function HeartThreadDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 py-2", className)} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-ring-blush to-ring-blush/40" />
      <svg width="78" height="24" viewBox="0 0 78 24" fill="none" className="shrink-0 text-crimson">
        <path
          d="M2 15C16 15 24 9 34 14C40 17 44 10 42 7C40 4 36 7 38 11C40 15 47 12 45 7C43 3 38 6 40 11C42 16 54 16 76 13"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-ring-blush to-ring-blush/40" />
    </div>
  );
}
