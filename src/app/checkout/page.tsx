"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Lock, ShieldCheck, Sparkles, Tag, X } from "lucide-react";
import { useCartStore, freeShippingRemaining } from "@/lib/store/cart";
import { getProductById } from "@/lib/commerce/provider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/commerce/data";
import { formatINR } from "@/lib/commerce/format";
import { useMounted } from "@/lib/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { getPlaceholderCollectionImage, getPlaceholderEmptyImage } from "@/lib/commerce/placeholders";
import { COUPONS, calculateOrderTotals, type PaymentMethodId } from "@/lib/payments/pricing";
import {
  INDIAN_STATES,
  loadRazorpayScript,
  type RazorpaySuccessResponse,
} from "@/lib/payments/razorpay";
import { PreviewRazorpayModal } from "@/components/checkout/preview-upi-modal";
import { cn } from "@/lib/utils";

interface ConfirmedLine {
  key: string;
  name: string;
  slug: string;
  code: string;
  colourName: string;
  hex: string;
  image: string;
  weightLabel: string;
  quantity: number;
  lineTotal: number;
}

interface ConfirmedOrder {
  orderId: string;
  paymentId: string;
  paymentMode: "live" | "preview" | "cod";
  paymentLabel: string;
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  shipping: number;
  codFee: number;
  total: number;
  customerEmail: string;
  deliverySummary: string;
  items: ConfirmedLine[];
}

function CheckoutShadeBadge({ hex, code, name }: { hex: string; code: string; name: string }) {
  return (
    <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-espresso/20 bg-oat/50 px-2 py-0.5 text-[10px]">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/20"
        style={{ backgroundColor: hex }}
        aria-hidden
      />
      <span className="font-mono font-bold text-ink">{code}</span>
      <span className="text-ink-soft">· {name}</span>
    </span>
  );
}

export default function CheckoutPage() {
  const mounted = useMounted();
  const lines = useCartStore((state) => state.lines);
  const clear = useCartStore((state) => state.clear);

  const [payment, setPayment] = useState<PaymentMethodId>("razorpay");
  const [billingSame, setBillingSame] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState<string>("Karnataka");
  const [pincode, setPincode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  const [previewOrder, setPreviewOrder] = useState<{
    orderId: string;
    amountInr: number;
    preferredTab: "upi" | "card" | "netbanking";
    resolvedLines: ConfirmedLine[];
    totals: ReturnType<typeof calculateOrderTotals>;
  } | null>(null);

  if (!mounted) {
    return (
      <div className="container-x py-16">
        <div className="h-8 w-48 animate-pulse rounded-full bg-oat/70" />
        <div className="mt-8 h-80 animate-pulse rounded-2xl bg-oat/50" />
      </div>
    );
  }

  const totals = calculateOrderTotals(lines, payment, appliedCode);
  const remaining = freeShippingRemaining(Math.max(0, totals.subtotal - totals.discount));

  const applyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    if (COUPONS[clean]) {
      setAppliedCode(clean);
      setCouponFeedback({ text: `Applied ${clean}: ${COUPONS[clean].label}`, ok: true });
    } else {
      setCouponFeedback({ text: "Invalid code. Try WELCOME10, HOOK5, or FREESHIP.", ok: false });
    }
  };

  if (confirmed) {
    return (
      <section className="container-x flex min-h-[65svh] flex-col items-center justify-center py-14 text-center">
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="grid h-16 w-16 place-items-center rounded-full border-2 border-espresso bg-[#F2C879] text-espresso shadow-pop-sm"
        >
          <Check size={28} strokeWidth={2.5} aria-hidden />
        </motion.span>
        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-wider text-crimson">
          Order {confirmed.orderId} · Payment {confirmed.paymentId}
        </p>
        <h1 className="display mt-2 text-4xl sm:text-5xl text-ink">
          Thank you — your skeins are packed ♡
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          Dispatching to <span className="font-semibold text-ink">{confirmed.deliverySummary}</span>.
          {confirmed.paymentMode === "preview"
            ? " (Completed via Razorpay / UPI Preview Mode — add merchant keys in .env.local for live charges.)"
            : ""}
        </p>

        <div className="pop-card mt-8 w-full max-w-xl rounded-3xl p-5 text-left sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-espresso/15 pb-3">
            <span className="font-pop text-lg font-bold text-ink">Confirmed dye-lot summary</span>
            <span className="rounded-full border border-espresso bg-desire-tint px-3 py-0.5 font-mono text-[11px] font-bold text-crimson">
              {confirmed.paymentLabel}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-line">
            {confirmed.items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 py-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-espresso/20 bg-white">
                  <Image src={item.image} alt="" fill sizes="48px" className="object-contain p-0.5" />
                  <span
                    className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: item.hex }}
                    aria-hidden
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="block truncate font-pop text-sm font-bold text-ink hover:underline">
                    {item.name}
                  </Link>
                  <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                  <span className="ml-2 text-[11px] text-muted">Qty {item.quantity}</span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">{formatINR(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-1.5 border-t-2 border-espresso/15 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatINR(confirmed.subtotal)}</dd>
            </div>
            {confirmed.discount > 0 ? (
              <div className="flex justify-between font-semibold text-success">
                <dt>Discount ({confirmed.appliedCoupon})</dt>
                <dd className="tabular-nums">-{formatINR(confirmed.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink-soft">Shipping</dt>
              <dd className="tabular-nums">{confirmed.shipping === 0 ? "Free" : formatINR(confirmed.shipping)}</dd>
            </div>
            {confirmed.codFee > 0 ? (
              <div className="flex justify-between">
                <dt className="text-ink-soft">COD handling</dt>
                <dd className="tabular-nums">{formatINR(confirmed.codFee)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-line pt-2 font-pop text-base font-extrabold text-ink">
              <dt>Total paid</dt>
              <dd className="tabular-nums">INR {formatINR(confirmed.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/shop">
            Keep shopping
            <ArrowRight size={16} aria-hidden />
          </ButtonLink>
          <ButtonLink href="/" variant="outline">
            Back home
          </ButtonLink>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="container-x flex min-h-[60svh] flex-col items-center justify-center py-20 text-center">
        <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-espresso bg-white shadow-pop-sm">
          <Image
            src={getPlaceholderEmptyImage()}
            alt="Crochet yarn skein"
            fill
            sizes="112px"
            className="object-contain p-2.5"
            loading="lazy"
          />
        </div>
        <h1 className="display mt-5 text-4xl text-ink">There&apos;s nothing to check out.</h1>
        <p className="mt-3 max-w-sm text-sm text-ink-soft">Add a yarn shade or crochet kit to your bag first.</p>
        <ButtonLink href="/shop" className="mt-6">
          Shop all 7 categories
          <ArrowRight size={16} aria-hidden />
        </ButtonLink>
      </section>
    );
  }

  const resolvedLines: ConfirmedLine[] = lines
    .map((line) => {
      const product = getProductById(line.productId);
      if (!product) return null;
      const colour = product.colours.find((item) => item.id === line.colourId) ?? product.colours[0];
      const code = colour.code ?? colour.id.toUpperCase();
      const fallbackImg = product.image ?? getPlaceholderCollectionImage(product.collectionId);
      return {
        key: `${line.productId}-${line.colourId}`,
        name: product.name,
        slug: product.slug,
        code,
        colourName: colour.name,
        hex: colour.hex,
        image: colour.image ?? fallbackImg,
        weightLabel: product.productKind === "accessory" ? product.unitLabel : product.weightLabel,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    })
    .filter((item): item is ConfirmedLine => item !== null);

  const finalizeVerification = async (
    mode: "live" | "preview",
    payload: RazorpaySuccessResponse,
    usedTotals: ReturnType<typeof calculateOrderTotals>,
    snapshotLines: ConfirmedLine[],
  ) => {
    const verifyRes = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, ...payload }),
    });
    const verifyJson = (await verifyRes.json()) as { verified?: boolean; error?: string; paymentId?: string };
    if (!verifyRes.ok || !verifyJson.verified) {
      setCheckoutError(verifyJson.error ?? "Could not verify payment signature. Please try again.");
      return;
    }

    setConfirmed({
      orderId: `YH-${Date.now().toString().slice(-6)}`,
      paymentId: verifyJson.paymentId ?? payload.razorpay_payment_id,
      paymentMode: mode,
      paymentLabel: payment === "upi" ? "Razorpay UPI" : "Razorpay Secure",
      subtotal: usedTotals.subtotal,
      discount: usedTotals.discount,
      appliedCoupon: usedTotals.appliedCoupon,
      shipping: usedTotals.shipping,
      codFee: usedTotals.codFee,
      total: usedTotals.total,
      customerEmail: email,
      deliverySummary: `${city}, ${stateName} ${pincode}`,
      items: snapshotLines,
    });
    clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutError(null);

    if (payment === "cod") {
      setConfirmed({
        orderId: `YH-${Date.now().toString().slice(-6)}`,
        paymentId: `COD-${Date.now().toString().slice(-5)}`,
        paymentMode: "cod",
        paymentLabel: "Cash on Delivery",
        subtotal: totals.subtotal,
        discount: totals.discount,
        appliedCoupon: totals.appliedCoupon,
        shipping: totals.shipping,
        codFee: totals.codFee,
        total: totals.total,
        customerEmail: email,
        deliverySummary: `${city}, ${stateName} ${pincode}`,
        items: resolvedLines,
      });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          paymentMethod: payment,
          couponCode: appliedCode || undefined,
          customerEmail: email,
          customerPhone: phone,
        }),
      });
      const data = (await res.json()) as {
        mode?: "live" | "preview";
        keyId?: string;
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        totals?: ReturnType<typeof calculateOrderTotals>;
        error?: string;
      };

      if (!res.ok || !data.razorpayOrderId || !data.totals) {
        setCheckoutError(data.error ?? "Unable to initialize Razorpay checkout.");
        return;
      }

      if (data.mode === "preview") {
        setPreviewOrder({
          orderId: data.razorpayOrderId,
          amountInr: data.totals.total,
          preferredTab: "upi",
          resolvedLines,
          totals: data.totals,
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setCheckoutError("Could not load Razorpay checkout script. Check your network and retry.");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId ?? "",
        amount: data.amount ?? data.totals.paise,
        currency: data.currency ?? "INR",
        name: "TheYarnHook Studio",
        description: `Yarn & Craft Order (${resolvedLines.length} items)`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: `${firstName} ${lastName}`.trim(),
          email,
          contact: phone,
        },
        theme: { color: "#D96977" },
        config:
          payment === "upi"
            ? {
                display: {
                  sequence: ["block.upi"],
                  preferences: { show_default_blocks: true },
                },
              }
            : undefined,
        handler: (response) => {
          void finalizeVerification("live", response, data.totals!, resolvedLines);
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.on("payment.failed", (evt) => {
        setCheckoutError(evt.error?.description ?? "Payment failed. Please retry via UPI or Card.");
      });
      rzp.open();
    } catch {
      setCheckoutError("Network error while reaching checkout server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-x py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-espresso/15 pb-5">
        <div>
          <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
            Express Checkout · Razorpay &amp; UPI
          </p>
          <h1 className="display mt-1 text-3xl sm:text-5xl text-ink">Almost yours.</h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 font-pop text-xs font-bold text-ink-soft hover:text-crimson"
        >
          <ArrowLeft size={14} aria-hidden />
          Back to bag
        </Link>
      </div>

      <form onSubmit={onSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* Left Column — Contact, Delivery, Shipping, Payment */}
        <div className="space-y-6">
          <fieldset className="rounded-3xl border-2 border-espresso bg-paper p-5 shadow-pop-sm sm:p-6">
            <legend className="px-2 font-pop text-lg font-extrabold text-ink">Contact</legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">Email</span>
                <Input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">Phone (for courier &amp; UPI)</span>
                <Input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98xxx xxxxx"
                  className="w-full"
                />
              </label>
            </div>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-ink-soft">
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-espresso" />
              Email me restock alerts &amp; shade drops
            </label>
          </fieldset>

          <fieldset className="rounded-3xl border-2 border-espresso bg-paper p-5 shadow-pop-sm sm:p-6">
            <legend className="px-2 font-pop text-lg font-extrabold text-ink">Delivery</legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">First name</span>
                <Input
                  name="firstName"
                  required
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">Last name</span>
                <Input
                  name="lastName"
                  required
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">Address</span>
                <Input
                  name="address"
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / flat, building, street"
                  className="w-full"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">Apartment, landmark (optional)</span>
                <Input
                  name="apartment"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Near metro, cross road..."
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">City</span>
                <Input
                  name="city"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">State</span>
                <select
                  name="state"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink focus:border-espresso focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">PIN code</span>
                <Input
                  name="pincode"
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="560038"
                  className="w-full font-mono"
                />
              </label>
            </div>
          </fieldset>

          {/* Payment — Modeled directly on KaysonIndia's Razorpay + UPI experience */}
          <fieldset className="rounded-3xl border-2 border-espresso bg-paper p-5 shadow-pop-sm sm:p-6">
            <legend className="px-2 font-pop text-lg font-extrabold text-ink">Payment</legend>
            <p className="mt-1 text-xs text-muted">
              All transactions are encrypted. Pay instantly via UPI QR, GPay, PhonePe, Paytm, or Cards.
            </p>

            <div className="mt-4 space-y-2.5">
              <label
                className={cn(
                  "block cursor-pointer rounded-2xl border-2 p-4 transition-all",
                  payment === "razorpay"
                    ? "border-espresso bg-[#FBEEDB]/75 shadow-pop-sm"
                    : "border-espresso/20 bg-paper hover:border-espresso/50",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2.5 font-pop text-sm font-bold text-ink">
                    <input
                      type="radio"
                      name="payment"
                      value="razorpay"
                      checked={payment === "razorpay"}
                      onChange={() => setPayment("razorpay")}
                      className="h-4 w-4 accent-espresso"
                    />
                    Razorpay Secure (UPI, Card, Wallets, Netbanking)
                  </span>
                  <div className="flex flex-wrap items-center gap-1 font-mono text-[10px] font-bold">
                    {["UPI", "VISA", "Mastercard", "RuPay"].map((badge) => (
                      <span key={badge} className="rounded border border-espresso/25 bg-white px-1.5 py-0.5 text-ink">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 pl-6 text-xs text-ink-soft">
                  Recommended — instant UPI scan, GPay/PhonePe intent, debit/credit cards &amp; netbanking.
                </p>
              </label>

              <label
                className={cn(
                  "block cursor-pointer rounded-2xl border-2 p-4 transition-all",
                  payment === "upi"
                    ? "border-espresso bg-[#FBEEDB]/75 shadow-pop-sm"
                    : "border-espresso/20 bg-paper hover:border-espresso/50",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2.5 font-pop text-sm font-bold text-ink">
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={payment === "upi"}
                      onChange={() => setPayment("upi")}
                      className="h-4 w-4 accent-espresso"
                    />
                    Instant UPI (GPay / PhonePe / Paytm / QR)
                  </span>
                  <span className="rounded border border-espresso/25 bg-desire-tint px-2 py-0.5 font-mono text-[10px] font-bold text-crimson">
                    Zero extra fee
                  </span>
                </div>
              </label>

              <label
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-all",
                  payment === "cod"
                    ? "border-espresso bg-[#FBEEDB]/75 shadow-pop-sm"
                    : "border-espresso/20 bg-paper hover:border-espresso/50",
                )}
              >
                <span className="flex items-center gap-2.5 font-pop text-sm font-bold text-ink">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={payment === "cod"}
                    onChange={() => setPayment("cod")}
                    className="h-4 w-4 accent-espresso"
                  />
                  Cash on Delivery (COD)
                </span>
                <span className="font-mono text-xs font-semibold text-muted">+ ₹40 handling</span>
              </label>
            </div>

            {/* Billing address */}
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 font-pop text-xs font-bold uppercase tracking-wide text-muted">
                Billing address
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-espresso/20 bg-[#FFF7EC] px-3 py-2 text-xs font-medium text-ink">
                  <input
                    type="radio"
                    name="billingSame"
                    checked={billingSame}
                    onChange={() => setBillingSame(true)}
                    className="accent-espresso"
                  />
                  Same as shipping address
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-espresso/20 bg-[#FFF7EC] px-3 py-2 text-xs font-medium text-ink">
                  <input
                    type="radio"
                    name="billingSame"
                    checked={!billingSame}
                    onChange={() => setBillingSame(false)}
                    className="accent-espresso"
                  />
                  Use a different billing address
                </label>
              </div>
            </div>

            {/* Mandatory pre-payment dye-lot & colour code lock */}
            <div className="mt-5 rounded-2xl border-2 border-espresso/15 bg-desire-tint/40 p-3.5">
              <p className="inline-flex items-center gap-1.5 font-pop text-xs font-bold text-crimson">
                <Sparkles size={13} aria-hidden />
                Dye-lot shade codes locked for dispatch ({resolvedLines.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resolvedLines.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 bg-paper px-2.5 py-1 text-[11px]"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/20"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden
                    />
                    <span className="font-mono font-bold text-ink">{item.code}</span>
                    <span className="text-ink-soft">
                      ({item.colourName} × {item.quantity})
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {checkoutError ? (
              <p role="alert" className="mt-4 rounded-xl border-2 border-sale bg-sale/10 px-3.5 py-2.5 text-xs font-bold text-sale">
                {checkoutError}
              </p>
            ) : null}
          </fieldset>
        </div>

        {/* Right Column — Sticky Order Summary + Discount Code */}
        <aside>
          <div className="pop-card rounded-3xl p-6 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <h2 className="font-pop text-2xl font-extrabold text-ink">Order summary</h2>

            <ul className="mt-5 space-y-4">
              {resolvedLines.map((item) => (
                <li key={item.key} className="flex items-start gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-visible rounded-xl border-2 border-espresso/20 bg-white">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="56px"
                      className="rounded-xl object-contain p-1"
                      loading="lazy"
                    />
                    <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full border border-espresso bg-[#F2C879] px-1 font-mono text-[10px] font-bold text-espresso">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block truncate font-pop text-sm font-bold text-ink">{item.name}</span>
                    <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                    <span className="mt-1 block text-[11px] text-muted">{item.weightLabel}</span>
                  </span>
                  <span className="pt-0.5 font-mono text-xs font-bold tabular-nums text-ink">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Kayson-style Discount Code Box */}
            <div className="mt-5 border-t-2 border-espresso/15 pt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={13} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Discount code (e.g. WELCOME10)"
                    aria-label="Discount code"
                    className="h-10 w-full rounded-xl border-2 border-espresso/25 bg-[#FFF7EC] pl-8 pr-3 font-mono text-xs font-semibold uppercase text-ink placeholder:normal-case placeholder:text-muted focus:border-espresso focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={!couponInput.trim()}
                  className="h-10 cursor-pointer rounded-xl border-2 border-espresso bg-paper px-4 font-pop text-xs font-bold text-espresso transition hover:bg-[#F2C879] disabled:opacity-45"
                >
                  Apply
                </button>
              </div>
              {appliedCode ? (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-[11px] font-bold text-success">
                  <span>{appliedCode} applied</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCode("");
                      setCouponInput("");
                      setCouponFeedback(null);
                    }}
                    aria-label="Remove discount code"
                    className="cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : null}
              {couponFeedback && !couponFeedback.ok ? (
                <p className="mt-1.5 text-[11px] font-semibold text-sale">{couponFeedback.text}</p>
              ) : null}
            </div>

            <dl className="mt-4 space-y-2 border-t-2 border-espresso/15 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatINR(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 ? (
                <div className="flex justify-between font-semibold text-success">
                  <dt>Discount ({totals.appliedCoupon})</dt>
                  <dd className="font-mono tabular-nums">-{formatINR(totals.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className="font-mono tabular-nums">
                  {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
                </dd>
              </div>
              {totals.codFee > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">COD handling</dt>
                  <dd className="font-mono tabular-nums">{formatINR(totals.codFee)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t-2 border-espresso/20 pt-2.5 font-pop text-lg font-extrabold text-ink">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  <span className="mr-1 font-mono text-[11px] font-semibold text-muted">INR</span>
                  {formatINR(totals.total)}
                </dd>
              </div>
            </dl>

            {remaining > 0 ? (
              <p className="mt-3 rounded-xl border border-espresso/15 bg-[#FBEEDB] p-3 text-xs font-medium text-ink-soft">
                Add <strong className="text-ink">{formatINR(remaining)}</strong> more for free shipping
                (orders over {formatINR(FREE_SHIPPING_THRESHOLD)}).
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={submitting} className="mt-5 w-full">
              {submitting ? (
                "Preparing Razorpay…"
              ) : payment === "cod" ? (
                <>
                  Place COD order · {formatINR(totals.total)}
                  <ArrowRight size={16} aria-hidden />
                </>
              ) : (
                <>
                  <Lock size={15} aria-hidden />
                  Pay now {formatINR(totals.total)}
                </>
              )}
            </Button>

            <p className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck size={13} className="text-success" aria-hidden />
              Razorpay 256-bit encrypted UPI &amp; Card checkout
            </p>
          </div>
        </aside>
      </form>

      <PreviewRazorpayModal
        open={Boolean(previewOrder)}
        orderId={previewOrder?.orderId ?? ""}
        amountInr={previewOrder?.amountInr ?? totals.total}
        customerName={`${firstName} ${lastName}`.trim()}
        customerEmail={email}
        customerPhone={phone}
        preferredTab={previewOrder?.preferredTab ?? "upi"}
        onClose={() => setPreviewOrder(null)}
        onSuccess={(response) => {
          if (!previewOrder) return;
          const snapshot = previewOrder;
          setPreviewOrder(null);
          void finalizeVerification("preview", response, snapshot.totals, snapshot.resolvedLines);
        }}
      />
    </section>
  );
}
