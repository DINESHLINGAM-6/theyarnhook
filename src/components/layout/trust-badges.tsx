import Link from "next/link";
import { RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";

const TRUSTS = [
  { label: "Free shipping", detail: "Over ₹999 across India", icon: Truck },
  { label: "Razorpay & UPI", detail: "GPay, PhonePe, Paytm & COD", icon: ShieldCheck },
  { label: "Easy returns", detail: "7-day unused skein policy", icon: RotateCcw },
  { label: "Exact dye lots", detail: "Verified shade codes", icon: Sparkles },
];

export function TrustBadges() {
  return (
    <div className="border-y-2 border-espresso bg-paper py-5 px-4">
      <div className="container-x grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TRUSTS.map((trust) => {
          const Icon = trust.icon;
          return (
            <Link
              key={trust.label}
              href="/faq"
              className="flex items-center gap-3 rounded-xl border-2 border-espresso/15 bg-[#FFF7EC] px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-espresso hover:shadow-pop-sm"
              aria-label={`${trust.label} — ${trust.detail}`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-espresso/20 bg-desire-tint text-crimson">
                <Icon size={16} aria-hidden />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block font-pop text-xs font-bold text-ink">{trust.label}</span>
                <span className="block truncate text-[11px] text-muted">{trust.detail}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
