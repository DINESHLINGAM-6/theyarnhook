import { cn } from "@/lib/utils";

/**
 * Watercolour ball-and-hook brand icon sampled from /public/brand/logo-source.png.
 * Supports light and dark/reversed surfaces cleanly.
 */
export function LogoMark({
  className,
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const dark = variant === "dark";
  const ring = dark ? "#E4BCC3" : "#BC9DA3";
  const hook = dark ? "#E7C766" : "#1E1712";
  const thread = dark ? "#F6B8C0" : "#7A232E";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <circle cx="32" cy="32" r="28" stroke={ring} strokeWidth="1.6" />
      <path
        d="M14 23L10 21M13 28L9 28M15 33L11 35"
        stroke={dark ? "#FAF3EB" : "#1E1712"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M34 26L47 12C48.5 10.5 50.5 11.5 49.5 13.5C49 14.5 47.5 14.5 46.5 13.5"
        stroke={hook}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="34" r="14.5" fill="#D96977" stroke={thread} strokeWidth="0.9" />
      <path
        d="M19 27C25 22 35 23 42 29M17 34C25 29 36 30 44 36M20 41C27 37 35 38 41 42"
        stroke="#7A232E"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M26 20C23 29 23 39 27 48M33 20C30 29 30 39 34 48"
        stroke="#FFF6F8"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M40 42C44 45 49 44 51 40C52 38 49.5 36.5 48 38C47 39 46.5 37 48 36C50 34.5 53 36.5 52 40C51 43.5 48 46 45 47C48.5 48 53 47 57 49"
        stroke={thread}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Full circular brand lockup respecting >= 4x ring thickness clearspace.
 */
export function BrandLockup({
  variant = "light",
  showTagline = true,
  className,
}: {
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}) {
  const dark = variant === "dark";
  return (
    <span className={cn("inline-flex items-center gap-2.5 p-1.5", className)}>
      <LogoMark variant={variant} className="h-9 w-9 sm:h-10 sm:w-10" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.28rem] sm:text-[1.42rem] tracking-tight",
            dark ? "text-ivory" : "text-[#1E1712]",
          )}
        >
          <span className="text-[0.72em] italic opacity-85 mr-1">The</span>
          Yarn Hook
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-0.5 text-[9px] font-semibold italic tracking-[0.06em]",
              dark ? "text-[#F6B8C0]" : "text-[#7A232E]",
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
