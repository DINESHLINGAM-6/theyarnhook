import Link from "next/link";
import { RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";

const TRUSTS = [
  { label: "Free shipping", detail: "Over ₹999 across India", icon: Truck },
  { label: "Pay by UPI", detail: "GPay, PhonePe, Paytm & QR", icon: ShieldCheck },
  { label: "Easy returns", detail: "7-day unused skein policy", icon: RotateCcw },
  { label: "Exact dye lots", detail: "Verified shade codes", icon: Sparkles },
];

export function TrustBadges() {
  return (
    <div className="border-y border-line bg-paper py-6 px-4">
      <div className="container-x grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TRUSTS.map((trust) => {
          const Icon = trust.icon;
          return (
            <Link
              key={trust.label}
              href="/faq"
              className="flex items-center gap-3 rounded-2xl border border-line bg-[#FAF7F2]/80 px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-espresso/30 hover:bg-[#FAF7F2] hover:shadow-soft"
              aria-label={`${trust.label} — ${trust.detail}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ring-blush/40 bg-desire-tint/60 text-crimson">
                <Icon size={16} aria-hidden />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-xs font-semibold text-ink">{trust.label}</span>
                <span className="block truncate text-[11px] text-muted">{trust.detail}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
