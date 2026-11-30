import Link from "next/link";
import { RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";

const TRUSTS = [
  { label: "Free shipping", detail: "Over ₹999 across India", icon: Truck },
  { label: "Easy returns", detail: "7-day unused skein policy", icon: RotateCcw },
  { label: "Secure checkout", detail: "UPI, cards & COD", icon: ShieldCheck },
  { label: "Exact dye lots", detail: "Verified shade codes", icon: Sparkles },
];

export function TrustBadges() {
  return (
    <div className="trust-row px-4">
      {TRUSTS.map((trust) => {
        const Icon = trust.icon;
        return (
          <Link
            key={trust.label}
            href="/faq"
            className="trust-item hover:no-underline"
            aria-label={`${trust.label} — ${trust.detail}`}
          >
            <Icon size={16} className="shrink-0 text-crimson" aria-hidden />
            <span className="leading-tight">
              <span className="block font-medium text-ink">{trust.label}</span>
              <span className="block text-[10px] font-normal text-muted">{trust.detail}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
