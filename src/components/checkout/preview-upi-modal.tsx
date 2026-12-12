"use client";

import { useEffect, useState } from "react";
import { Building2, CheckCircle2, CreditCard, Lock, QrCode, Smartphone, X } from "lucide-react";
import { formatINR } from "@/lib/commerce/format";
import type { RazorpaySuccessResponse } from "@/lib/payments/razorpay";
import { cn } from "@/lib/utils";

interface PreviewRazorpayModalProps {
  open: boolean;
  orderId: string;
  amountInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  preferredTab?: "upi" | "card" | "netbanking";
  onClose: () => void;
  onSuccess: (response: RazorpaySuccessResponse) => void;
}

const UPI_APPS = [
  { id: "gpay", label: "Google Pay", badge: "GPay" },
  { id: "phonepe", label: "PhonePe", badge: "PhonePe" },
  { id: "paytm", label: "Paytm UPI", badge: "Paytm" },
  { id: "bhim", label: "BHIM / Any UPI", badge: "UPI" },
];

export function PreviewRazorpayModal({
  open,
  orderId,
  amountInr,
  customerName,
  customerEmail,
  customerPhone,
  preferredTab = "upi",
  onClose,
  onSuccess,
}: PreviewRazorpayModalProps) {
  const [tab, setTab] = useState<"upi" | "card" | "netbanking">(preferredTab);
  const [selectedApp, setSelectedApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [processing, setProcessing] = useState(false);
  const [upiError, setUpiError] = useState<string | null>(null);

  useEffect(() => {
    setTab(preferredTab);
  }, [preferredTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !processing) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, processing, onClose]);

  if (!open) return null;

  const authorize = () => {
    if (tab === "upi" && upiId.trim() && !/^[\w.\-]{2,}@[\w]{2,}$/i.test(upiId.trim())) {
      setUpiError("Enter a valid UPI ID (e.g. maker@okaxis or 98xxx@ybl), or choose a quick app above.");
      return;
    }
    setUpiError(null);
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess({
        razorpay_order_id: orderId,
        razorpay_payment_id: `pay_preview_${Date.now().toString(36)}`,
        razorpay_signature: "preview_sig_verified",
      });
    }, 450);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Razorpay Secure UPI and Card Checkout"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-espresso/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-[440px] overflow-hidden rounded-3xl border-2 border-espresso bg-paper shadow-pop-lg">
        {/* Header Bar mimicking Razorpay checkout */}
        <div className="flex items-start justify-between gap-3 bg-espresso p-5 text-ivory">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C879] px-2.5 py-0.5 font-mono text-[10px] font-bold text-espresso">
              <Lock size={10} aria-hidden /> Razorpay Test / Preview Mode
            </p>
            <h2 className="mt-2 font-pop text-lg font-bold">TheYarnHook Studio</h2>
            <p className="text-xs text-ivory/75">
              {customerName || "Maker"} · {customerPhone || customerEmail}
            </p>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              aria-label="Close payment window"
              className="ml-auto grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/10 text-ivory hover:bg-white/20"
            >
              <X size={16} />
            </button>
            <p className="mt-2 font-pop text-2xl font-extrabold tabular-nums text-[#F2C879]">
              {formatINR(amountInr)}
            </p>
          </div>
        </div>

        {/* Method Tabs */}
        <div className="grid grid-cols-3 border-b-2 border-espresso/15 bg-[#FFF7EC] text-xs font-bold">
          {[
            { id: "upi" as const, label: "UPI / QR", icon: Smartphone },
            { id: "card" as const, label: "Cards", icon: CreditCard },
            { id: "netbanking" as const, label: "Netbanking", icon: Building2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setUpiError(null);
                }}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-1.5 border-b-2 py-3 font-pop transition-colors",
                  active
                    ? "border-crimson bg-paper text-crimson"
                    : "border-transparent text-ink-soft hover:text-ink",
                )}
              >
                <Icon size={14} aria-hidden />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 p-5">
          {tab === "upi" ? (
            <>
              <div className="flex items-center gap-4 rounded-2xl border-2 border-espresso/15 bg-[#FFF7EC] p-3.5">
                <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border-2 border-espresso bg-white p-1.5">
                  <QrCode size={56} className="text-espresso" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-pop text-xs font-bold text-ink">Scan QR with any UPI app</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">
                    GPay, PhonePe, Paytm, BHIM or Amazon Pay. Zero extra UPI fee.
                  </p>
                  <p className="mt-1 font-mono text-[10px] font-bold text-crimson">
                    UPI: theyarnhook@razorpay
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted">
                  Or pick a UPI app
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {UPI_APPS.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedApp(app.id)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-bold transition-all",
                        selectedApp === app.id
                          ? "border-espresso bg-desire-tint/60 text-espresso shadow-pop-sm"
                          : "border-espresso/15 bg-paper text-ink-soft hover:border-espresso/50",
                      )}
                    >
                      <span>{app.label}</span>
                      <span className="rounded bg-espresso px-1.5 py-0.5 font-mono text-[9px] text-ivory">
                        {app.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink">
                  <span className="mb-1 block text-[11px] text-muted">
                    Or enter UPI ID / Mobile Number (optional)
                  </span>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      setUpiError(null);
                    }}
                    placeholder="yourname@okaxis"
                    className="h-10 w-full rounded-xl border-2 border-espresso/25 bg-paper px-3 font-mono text-xs text-ink placeholder:text-muted focus:border-espresso focus:outline-none"
                  />
                </label>
                {upiError ? (
                  <p className="mt-1.5 text-[11px] font-bold text-sale">{upiError}</p>
                ) : null}
              </div>
            </>
          ) : tab === "card" ? (
            <div className="space-y-3 rounded-2xl border-2 border-espresso/15 bg-[#FFF7EC] p-4 text-xs">
              <p className="font-pop font-bold text-ink">Visa, Mastercard, RuPay &amp; Amex</p>
              <p className="text-ink-soft">
                Preview simulation — no real card number required. Add your live Razorpay keys in{" "}
                <code className="font-mono">.env.local</code> to render Razorpay&apos;s tokenized card input.
              </p>
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px] font-bold">
                {["VISA", "MASTERCARD", "RUPAY", "DINERS"].map((net) => (
                  <span key={net} className="rounded border border-espresso/20 bg-white px-2 py-1">
                    {net}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold text-ink">Select popular Indian bank</p>
              <div className="grid grid-cols-2 gap-2">
                {["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank"].map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={cn(
                      "cursor-pointer rounded-xl border-2 px-3 py-2.5 text-left text-xs font-bold transition-all",
                      selectedBank === bank
                        ? "border-espresso bg-[#F2C879] text-espresso"
                        : "border-espresso/15 bg-paper text-ink-soft hover:border-espresso/50",
                    )}
                  >
                    {bank}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={authorize}
            disabled={processing}
            className="pop-button flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2C879] font-pop text-sm font-bold text-espresso hover:bg-ball-coral hover:text-white disabled:opacity-60"
          >
            {processing ? (
              "Authorizing payment…"
            ) : (
              <>
                <CheckCircle2 size={16} aria-hidden />
                Pay {formatINR(amountInr)} via{" "}
                {tab === "upi" ? UPI_APPS.find((a) => a.id === selectedApp)?.badge : tab === "card" ? "Card" : selectedBank}
              </>
            )}
          </button>

          <p className="text-center text-[10px] text-muted">
            Secured by Razorpay Checkout flow · Switch to live merchant mode anytime via{" "}
            <code className="font-mono">RAZORPAY_KEY_ID</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
