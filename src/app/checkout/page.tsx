"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useCartStore, freeShippingRemaining } from "@/lib/store/cart";
import { useOrdersStore } from "@/lib/store/orders";
import { getProductById } from "@/lib/commerce/provider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/commerce/data";
import { formatINR } from "@/lib/commerce/format";
import { useMounted } from "@/lib/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import {
  getPlaceholderCollectionImage,
  getPlaceholderEmptyImage,
} from "@/lib/commerce/placeholders";
import { COUPONS, calculateOrderTotals } from "@/lib/payments/pricing";
import { INDIAN_STATES } from "@/lib/orders/states";
import {
  DirectUpiPanel,
  type SelectedUploadImage,
} from "@/components/checkout/direct-upi-panel";
import { TrackOrderSection } from "@/components/orders/track-order-section";
import type { PublicTrackedOrder } from "@/lib/orders/types";
import {
  UPI_ID,
  buildImageCaption,
  inferLocationFromPincodePrefix,
  isValidPincode,
  normalizeIndianMobile,
  normalizePincode,
  validateDeliveryDetails,
} from "@/lib/orders/validation";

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
  paymentLabel: string;
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  shipping: number;
  total: number;
  customerName: string;
  customerMobile: string;
  deliverySummary: string;
  items: ConfirmedLine[];
  referencePreviews?: Array<{ id: string; dataUrl: string; caption: string }>;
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
  const saveLocalOrder = useOrdersStore((state) => state.saveOrder);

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
  const [stateName, setStateName] = useState<string>("");
  const [pincode, setPincode] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [pinLookupHint, setPinLookupHint] = useState<string | null>(null);

  const [paymentScreenshot, setPaymentScreenshot] = useState<SelectedUploadImage | null>(null);
  const [referenceImages, setReferenceImages] = useState<SelectedUploadImage[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const lastLookedUpPin = useRef<string>("");

  // Auto-fill City & State from 6-digit Indian pincode (online India Post API with offline prefix fallback)
  useEffect(() => {
    if (!isValidPincode(pincode)) {
      setPinLookupHint(null);
      return;
    }
    if (lastLookedUpPin.current === pincode) return;
    lastLookedUpPin.current = pincode;

    const offlineGuess = inferLocationFromPincodePrefix(pincode);
    if (offlineGuess) {
      setStateName(offlineGuess.state);
      if (offlineGuess.city) {
        setCity((prev) => (prev.trim() ? prev : offlineGuess.city!));
      }
    }

    const controller = new AbortController();
    fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((payload: unknown) => {
        if (!Array.isArray(payload) || !payload[0]) return;
        const entry = payload[0] as {
          Status?: string;
          PostOffice?: Array<{ District?: string; Block?: string; State?: string }>;
        };
        const po = entry.PostOffice?.[0];
        if (entry.Status === "Success" && po) {
          const resolvedState = INDIAN_STATES.find(
            (st) => st.toLowerCase() === (po.State ?? "").toLowerCase(),
          );
          if (resolvedState) {
            setStateName(resolvedState);
          }
          const resolvedCity = po.District || po.Block || "";
          if (resolvedCity) {
            setCity((prev) => (prev.trim() ? prev : resolvedCity));
          }
          setPinLookupHint(
            `Detected ${resolvedCity ? `${resolvedCity}, ` : ""}${resolvedState ?? po.State ?? ""}`,
          );
        }
      })
      .catch(() => {
        if (offlineGuess) {
          setPinLookupHint(`Matched ${offlineGuess.state}`);
        }
      });

    return () => controller.abort();
  }, [pincode]);

  if (!mounted) {
    return (
      <div className="container-x py-16">
        <div className="h-8 w-48 animate-pulse rounded-full bg-oat/70" />
        <div className="mt-8 h-80 animate-pulse rounded-2xl bg-oat/50" />
      </div>
    );
  }

  const fullName = `${firstName} ${lastName}`.trim();
  const normalizedMobile = normalizeIndianMobile(phone);
  const totals = calculateOrderTotals(lines, "direct-upi", appliedCode);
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

  const copyConfirmedId = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 1800);
    } catch {
      // Ignore
    }
  };

  if (confirmed) {
    const trackHref = `/track-order?orderId=${encodeURIComponent(confirmed.orderId)}&mobile=${encodeURIComponent(confirmed.customerMobile)}`;

    return (
      <section className="container-x flex min-h-[65svh] flex-col items-center justify-center py-14 text-center">
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="grid h-16 w-16 place-items-center rounded-full bg-success text-ivory shadow-soft"
        >
          <Check size={28} strokeWidth={2.5} aria-hidden />
        </motion.span>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-ring-blush/50 bg-desire-tint px-4 py-1.5 font-mono text-xs font-bold text-crimson">
          <span>Order {confirmed.orderId}</span>
          <button
            type="button"
            onClick={() => void copyConfirmedId(confirmed.orderId)}
            aria-label="Copy Order ID"
            className="cursor-pointer hover:text-espresso"
          >
            {copiedOrderId ? <Check size={13} className="text-success" /> : <Copy size={13} />}
          </button>
        </div>
        <h1 className="display mt-3 text-4xl sm:text-5xl text-ink">
          Thank you — your order is received ♡
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          Dispatching to <span className="font-semibold text-ink">{confirmed.deliverySummary}</span>.
          Save your Order ID <span className="font-mono font-bold text-ink">{confirmed.orderId}</span>{" "}
          and mobile number{" "}
          <span className="font-mono font-bold text-ink">{confirmed.customerMobile}</span> to track
          your parcel anytime.
        </p>

        <div className="studio-card mt-8 w-full max-w-xl rounded-3xl p-5 text-left sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <span className="font-display text-lg font-medium text-ink">Confirmed order summary</span>
            <span className="rounded-full border border-ring-blush/40 bg-desire-tint px-3 py-0.5 font-mono text-[11px] font-semibold text-crimson">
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
                  <Link
                    href={`/products/${item.slug}`}
                    className="block truncate font-pop text-sm font-bold text-ink hover:underline"
                  >
                    {item.name}
                  </Link>
                  <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                  <span className="ml-2 text-[11px] text-muted">Qty {item.quantity}</span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          {confirmed.referencePreviews && confirmed.referencePreviews.length > 0 ? (
            <div className="mt-4 border-t border-line pt-4">
              <p className="mb-2 text-xs font-semibold text-ink-soft">
                Your yarn reference pictures
              </p>
              <div className="grid grid-cols-3 gap-2">
                {confirmed.referencePreviews.map((img) => (
                  <figure
                    key={img.id}
                    className="overflow-hidden rounded-xl border border-line bg-ivory"
                  >
                    <img src={img.dataUrl} alt={img.caption} className="h-24 w-full object-cover" />
                    <figcaption className="truncate px-1.5 py-1 text-[10px] text-ink-soft">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ) : null}

          <dl className="mt-4 space-y-1.5 border-t-2 border-espresso/15 pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Items total</dt>
              <dd className="tabular-nums">{formatINR(confirmed.subtotal)}</dd>
            </div>
            {confirmed.discount > 0 ? (
              <div className="flex justify-between font-semibold text-success">
                <dt>Discount ({confirmed.appliedCoupon})</dt>
                <dd className="tabular-nums">-{formatINR(confirmed.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink-soft">Delivery</dt>
              <dd className="tabular-nums">
                {confirmed.shipping === 0 ? "Free" : formatINR(confirmed.shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-pop text-base font-extrabold text-ink">
              <dt>Total paid (verifying)</dt>
              <dd className="tabular-nums">INR {formatINR(confirmed.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href={trackHref}>
            <Truck size={16} aria-hidden />
            Track this order
          </ButtonLink>
          <ButtonLink href="/shop" variant="outline">
            Keep shopping
            <ArrowRight size={16} aria-hidden />
          </ButtonLink>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="container-x py-14 sm:py-18">
        <div className="flex flex-col items-center justify-center py-10 text-center">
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
          <p className="mt-3 max-w-sm text-sm text-ink-soft">
            Add a yarn shade or crochet kit to your bag first, or track an existing order below.
          </p>
          <ButtonLink href="/shop" className="mt-6">
            Shop all 9 categories
            <ArrowRight size={16} aria-hidden />
          </ButtonLink>
        </div>

        <div className="mt-10">
          <TrackOrderSection id="checkout-track-order" />
        </div>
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

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutError(null);

    if (honeypot.trim().length > 0) {
      return;
    }

    const deliveryError = validateDeliveryDetails({
      fullName,
      mobile: phone,
      address,
      city,
      state: stateName,
      pincode,
    });
    if (deliveryError) {
      setCheckoutError(deliveryError);
      return;
    }

    if (!paymentScreenshot) {
      setCheckoutError("Please upload your payment screenshot before placing the order.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          paymentMethod: "direct-upi",
          paymentMode: "direct-upi",
          couponCode: appliedCode || undefined,
          honeypot,
          delivery: {
            fullName,
            firstName,
            lastName,
            email,
            mobile: normalizedMobile,
            address,
            apartment,
            city,
            state: stateName,
            pincode,
          },
          paymentScreenshot: {
            name: paymentScreenshot.name,
            dataUrl: paymentScreenshot.dataUrl,
          },
          referenceImages:
            referenceImages.length > 0
              ? referenceImages.map((img) => ({ name: img.name, dataUrl: img.dataUrl }))
              : undefined,
        }),
      });

      const data = (await res.json()) as { order?: PublicTrackedOrder; error?: string };
      if (!res.ok || !data.order) {
        setCheckoutError(data.error ?? "Unable to save order right now. Please try again.");
        return;
      }

      saveLocalOrder({
        orderId: data.order.orderId,
        mobile: normalizedMobile,
        order: data.order,
      });

      const caption = buildImageCaption(fullName, data.order.createdAt);
      setConfirmed({
        orderId: data.order.orderId,
        paymentId: data.order.paymentId,
        paymentLabel: data.order.paymentLabel,
        subtotal: totals.subtotal,
        discount: totals.discount,
        appliedCoupon: totals.appliedCoupon,
        shipping: totals.shipping,
        total: totals.total,
        customerName: fullName,
        customerMobile: normalizedMobile,
        deliverySummary: `${city}, ${stateName} ${pincode}`,
        items: resolvedLines,
        referencePreviews: referenceImages.map((img) => ({
          id: img.id,
          dataUrl: img.dataUrl,
          caption,
        })),
      });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setCheckoutError("Network error while placing your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-x py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-crimson">
            Pay by UPI · {UPI_ID} · Tracked Speed Post
          </p>
          <h1 className="display mt-1 text-3xl sm:text-5xl text-ink">Almost yours.</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="#checkout-track-order"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson hover:underline"
          >
            <Truck size={14} aria-hidden />
            Track an order
          </a>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-crimson"
          >
            <ArrowLeft size={14} aria-hidden />
            Back to bag
          </Link>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* Hidden bot honeypot */}
        <input
          type="text"
          id="hp"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 opacity-0"
        />

        {/* Left Column — Contact, Delivery, UPI Payment */}
        <div className="space-y-6">
          <fieldset className="rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-6">
            <legend className="px-2 font-display text-lg font-medium text-ink">1. Contact</legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Mobile number <span className="text-crimson">*</span> (for order tracking &amp; courier)
                </span>
                <Input
                  id="mobile"
                  type="tel"
                  name="phone"
                  inputMode="numeric"
                  maxLength={12}
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, "").slice(0, 12))}
                  placeholder="10-digit mobile number"
                  className="w-full font-mono"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Email <span className="font-normal text-muted">(optional)</span>
                </span>
                <Input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-6">
            <legend className="px-2 font-display text-lg font-medium text-ink">
              2. Delivery details
            </legend>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Your name <span className="text-crimson">*</span>
                </span>
                <Input
                  id="firstName"
                  name="firstName"
                  maxLength={60}
                  autoComplete="name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Last name <span className="font-normal text-muted">(optional)</span>
                </span>
                <Input
                  id="lastName"
                  name="lastName"
                  maxLength={40}
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Full address (house no, street, area, landmark) <span className="text-crimson">*</span>
                </span>
                <textarea
                  id="addr"
                  name="address"
                  rows={3}
                  maxLength={250}
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / flat no, street, area, nearby landmark"
                  className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-espresso focus:outline-none"
                />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Apartment / floor <span className="font-normal text-muted">(optional)</span>
                </span>
                <Input
                  name="apartment"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Near metro, cross road..."
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  City <span className="text-crimson">*</span>
                </span>
                <Input
                  id="city"
                  name="city"
                  maxLength={40}
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  State <span className="text-crimson">*</span>
                </span>
                <select
                  id="state"
                  name="state"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink focus:border-espresso focus:outline-none"
                >
                  <option value="">Choose</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-ink-soft">
                  Pincode <span className="text-crimson">*</span>
                </span>
                <Input
                  id="pin"
                  name="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(normalizePincode(e.target.value))}
                  placeholder="6-digit pincode (e.g. 600001)"
                  className="w-full font-mono"
                />
                {pinLookupHint ? (
                  <p className="mt-1 text-[11px] font-medium text-success">{pinLookupHint}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">
                    Enter your 6-digit pincode to auto-fill city &amp; state.
                  </p>
                )}
              </label>
            </div>
          </fieldset>

          {/* Direct UPI ID Payment Section (matches reference site directly) */}
          <fieldset
            id="s-pay"
            className="rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-6"
          >
            <legend className="px-2 font-display text-lg font-medium text-ink">
              3. Pay and place the order
            </legend>
            <p className="mt-1 text-xs text-muted">
              Scan the QR code, tap your UPI app, or pay directly to{" "}
              <span className="font-mono font-semibold text-ink">{UPI_ID}</span>. Upload your
              payment screenshot below to place the order.
            </p>

            <DirectUpiPanel
              amountInr={totals.total}
              pincode={pincode}
              customerName={fullName}
              paymentScreenshot={paymentScreenshot}
              referenceImages={referenceImages}
              onPaymentScreenshotChange={setPaymentScreenshot}
              onReferenceImagesChange={setReferenceImages}
              onFileError={setCheckoutError}
            />

            {/* Mandatory pre-payment dye-lot & colour code lock */}
            <div className="mt-5 rounded-2xl border border-line bg-desire-tint/35 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson">
                <Sparkles size={13} aria-hidden />
                Dye-lot shade codes locked for dispatch ({resolvedLines.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resolvedLines.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px]"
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
              <p
                role="alert"
                id="err"
                className="mt-4 rounded-xl border border-sale bg-sale/10 px-3.5 py-2.5 text-xs font-semibold text-sale"
              >
                {checkoutError}
              </p>
            ) : null}
          </fieldset>
        </div>

        {/* Right Column — Sticky Order Bill Summary + Discount Code */}
        <aside>
          <div className="studio-card rounded-3xl p-6 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <h2 className="font-display text-2xl font-medium text-ink">Your bill</h2>

            <ul className="mt-5 space-y-4">
              {resolvedLines.map((item) => (
                <li key={item.key} className="flex items-start gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-visible rounded-xl border border-line bg-white">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="56px"
                      className="rounded-xl object-contain p-1"
                      loading="lazy"
                    />
                    <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-espresso px-1 font-mono text-[10px] font-bold text-ivory">
                      {item.quantity}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block truncate font-semibold text-ink">{item.name}</span>
                    <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                    <span className="mt-1 block text-[11px] text-muted">{item.weightLabel}</span>
                  </span>
                  <span className="pt-0.5 font-mono text-xs font-bold tabular-nums text-ink">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Discount Code Box */}
            <div className="mt-5 border-t border-line pt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    size={13}
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Discount code (e.g. WELCOME10)"
                    aria-label="Discount code"
                    className="h-10 w-full rounded-xl border border-line bg-ivory pl-8 pr-3 font-mono text-xs font-semibold uppercase text-ink placeholder:normal-case placeholder:text-muted focus:border-espresso focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={!couponInput.trim()}
                  className="h-10 cursor-pointer rounded-xl border border-line bg-paper px-4 text-xs font-semibold text-ink transition hover:border-espresso/40 hover:bg-oat disabled:opacity-45"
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

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Items total</dt>
                <dd className="font-mono tabular-nums">{formatINR(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 ? (
                <div className="flex justify-between font-semibold text-success">
                  <dt>Discount ({totals.appliedCoupon})</dt>
                  <dd className="font-mono tabular-nums">-{formatINR(totals.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-ink-soft">Delivery</dt>
                <dd className="font-mono tabular-nums">
                  {totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}
                </dd>
              </div>
              <p className="text-[11px] leading-snug text-muted">
                Delivery is charged on the parcel weight or its size (volumetric weight), whichever
                is higher. Free standard shipping on orders over {formatINR(FREE_SHIPPING_THRESHOLD)}.
              </p>
              <div className="flex justify-between border-t-2 border-dashed border-ring-blush/60 pt-3 font-display text-lg font-medium text-ink">
                <dt>Total to pay</dt>
                <dd className="tabular-nums text-crimson">
                  <span className="mr-1 font-mono text-[11px] font-semibold text-muted">INR</span>
                  {formatINR(totals.total)}
                </dd>
              </div>
            </dl>

            {remaining > 0 ? (
              <p className="mt-3 rounded-xl border border-line bg-ivory p-3 text-xs font-medium text-ink-soft">
                Add <strong className="text-ink">{formatINR(remaining)}</strong> more for free
                shipping (orders over {formatINR(FREE_SHIPPING_THRESHOLD)}).
              </p>
            ) : null}

            <Button
              id="place"
              type="submit"
              size="lg"
              disabled={submitting}
              className="mt-5 w-full"
            >
              {submitting ? (
                "Placing order…"
              ) : (
                <>
                  Place order
                  <ArrowRight size={16} aria-hidden />
                </>
              )}
            </Button>

            <p className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck size={13} className="text-success" aria-hidden />
              Direct UPI ({UPI_ID}) · Tracked Speed Post
            </p>
          </div>
        </aside>
      </form>

      {/* Track your order section embedded below checkout */}
      <div className="mt-14 border-t border-line pt-12">
        <TrackOrderSection id="checkout-track-order" />
      </div>
    </section>
  );
}
