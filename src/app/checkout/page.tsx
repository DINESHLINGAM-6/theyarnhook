"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Lock, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useCartStore, cartSubtotal, freeShippingRemaining } from "@/lib/store/cart";
import { getProductById } from "@/lib/commerce/provider";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/commerce/data";
import { formatINR } from "@/lib/commerce/format";
import { useMounted } from "@/lib/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { getPlaceholderCollectionImage, getPlaceholderEmptyImage } from "@/lib/commerce/placeholders";

const SHIPPING_FLAT = 79;
const COD_FEE = 40;
const fieldClass = "w-full";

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
  payment: string;
  subtotal: number;
  shipping: number;
  codFee: number;
  total: number;
  items: ConfirmedLine[];
}

function CheckoutShadeBadge({ hex, code, name }: { hex: string; code: string; name: string }) {
  return (
    <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-oat/40 px-2 py-0.5 text-[10px]">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/15"
        style={{ backgroundColor: hex }}
        aria-hidden
      />
      <span className="font-mono font-semibold text-ink">{code}</span>
      <span className="text-ink-soft">· {name}</span>
    </span>
  );
}

export default function CheckoutPage() {
  const mounted = useMounted();
  const lines = useCartStore((state) => state.lines);
  const clear = useCartStore((state) => state.clear);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [payment, setPayment] = useState("upi");

  if (!mounted) {
    return (
      <div className="container-x py-16">
        <div className="h-8 w-48 animate-pulse rounded-full bg-oat/70" />
        <div className="mt-8 h-80 animate-pulse rounded-lg bg-oat/50" />
      </div>
    );
  }

  const subtotal = cartSubtotal(lines);
  const remaining = freeShippingRemaining(subtotal);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const codFee = payment === "cod" ? COD_FEE : 0;
  const total = subtotal + shipping + codFee;

  if (confirmed) {
    return (
      <section className="container-x flex min-h-[65svh] flex-col items-center justify-center py-16 text-center">
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="grid h-14 w-14 place-items-center rounded-full bg-success/10 text-success"
        >
          <Check size={26} aria-hidden />
        </motion.span>
        <p className="kicker mt-5">Order {confirmed.orderId}</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Thank you — it&apos;s on its way.</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          Every dye-lot shade code in your studio order has been locked in below. This is a preview
          checkout, so no real payment was charged.
        </p>

        <div className="mt-8 w-full max-w-xl rounded-2xl border border-line bg-paper p-5 text-left shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <span className="font-display text-lg text-ink">Confirmed dye-lot summary</span>
            <span className="rounded-full bg-oat px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink uppercase">
              Paid via {confirmed.payment}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-line">
            {confirmed.items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 py-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-line bg-[#FCF9F4]">
                  <Image src={item.image} alt="" fill sizes="48px" className="object-contain p-0.5" />
                  <span
                    className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: item.hex }}
                    aria-hidden
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="block truncate text-sm font-medium text-ink hover:underline">
                    {item.name}
                  </Link>
                  <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                  <span className="ml-2 text-[11px] text-muted">Qty {item.quantity}</span>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatINR(confirmed.subtotal)}</dd>
            </div>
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
            <div className="flex justify-between border-t border-line pt-2 text-sm font-semibold text-ink">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatINR(confirmed.total)}</dd>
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
        <div className="relative h-28 w-28 overflow-hidden rounded-full border border-line bg-[#FCF9F4] shadow-sm">
          <Image
            src={getPlaceholderEmptyImage()}
            alt="Soft cropped crochet yarn skein"
            fill
            sizes="112px"
            className="object-contain p-2.5"
            loading="lazy"
          />
        </div>
        <h1 className="display mt-5 text-4xl">There&apos;s nothing to check out.</h1>
        <p className="mt-3 max-w-sm text-sm text-ink-soft">Add a yarn to the bag first, then come back.</p>
        <ButtonLink href="/shop" className="mt-6">
          Shop all yarns
          <ArrowRight size={16} aria-hidden />
        </ButtonLink>
      </section>
    );
  }

  const resolvedLines = lines
    .map((line) => {
      const product = getProductById(line.productId);
      if (!product) return null;
      const colour = product.colours.find((item) => item.id === line.colourId) ?? product.colours[0];
      const code = colour.code ?? colour.id.toUpperCase();
      const fallbackImg =
        product.image ?? getPlaceholderCollectionImage(product.collectionId);
      return {
        key: `${line.productId}-${line.colourId}`,
        name: product.name,
        slug: product.slug,
        code,
        colourName: colour.name,
        hex: colour.hex,
        image: colour.image ?? fallbackImg,
        weightLabel: product.weightLabel,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    })
    .filter((item): item is ConfirmedLine => item !== null);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const orderId = `YH-${Date.now().toString().slice(-6)}`;
    setConfirmed({
      orderId,
      payment,
      subtotal,
      shipping,
      codFee,
      total,
      items: resolvedLines,
    });
    clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="container-x py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Checkout</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Almost yours.</h1>
        </div>
        <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft size={15} aria-hidden />
          Back to bag
        </Link>
      </div>

      <form onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <fieldset className="rounded-xl border border-line bg-paper p-5 sm:p-6">
            <legend className="px-1 font-display text-xl">Contact</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">Email</span>
                <Input type="email" name="email" required autoComplete="email" placeholder="you@example.com" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">Phone</span>
                <Input type="tel" name="phone" required autoComplete="tel" placeholder="+91 98xxx xxxxx" className={fieldClass} />
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-line bg-paper p-5 sm:p-6">
            <legend className="px-1 font-display text-xl">Shipping address</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">First name</span>
                <Input name="firstName" required autoComplete="given-name" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">Last name</span>
                <Input name="lastName" required autoComplete="family-name" className={fieldClass} />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block text-xs text-ink-soft">Address</span>
                <Input name="address" required autoComplete="street-address" placeholder="Flat, street, area" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">City</span>
                <Input name="city" required autoComplete="address-level2" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">State</span>
                <Input name="state" required autoComplete="address-level1" className={fieldClass} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-xs text-ink-soft">PIN code</span>
                <Input name="pincode" required inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" className={fieldClass} />
              </label>
            </div>
          </fieldset>

          <fieldset className="rounded-xl border border-line bg-paper p-5 sm:p-6">
            <legend className="px-1 font-display text-xl">Payment</legend>
            <div className="mt-4 space-y-2">
              {[
                { id: "upi", label: "UPI", note: "GPay, PhonePe, Paytm" },
                { id: "card", label: "Card", note: "Visa, Mastercard, RuPay" },
                { id: "cod", label: "Cash on delivery", note: "+ ₹40 handling fee" },
              ].map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-4 py-3 text-sm transition-colors has-[:checked]:border-ink has-[:checked]:bg-oat/40"
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value={option.id}
                      checked={payment === option.id}
                      onChange={() => setPayment(option.id)}
                      className="h-4 w-4 accent-ink"
                    />
                    <span>{option.label}</span>
                  </span>
                  <span className="text-xs text-muted">{option.note}</span>
                </label>
              ))}
            </div>

            {/* Mandatory pre-payment dye-lot & colour code verification */}
            <div className="mt-5 rounded-xl border border-ring-blush/50 bg-oat/35 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-crimson">
                <Sparkles size={12} aria-hidden />
                Dye-lot shade codes locked for payment ({resolvedLines.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resolvedLines.map((item) => (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px]"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-inset ring-black/15"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden
                    />
                    <span className="font-mono font-semibold text-ink">{item.code}</span>
                    <span className="text-ink-soft">({item.colourName} × {item.quantity})</span>
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted">
              <Lock size={12} aria-hidden />
              Preview checkout — no real payment is processed.
            </p>
          </fieldset>
        </div>

        <aside>
          <div className="rounded-xl border border-line bg-paper p-6 shadow-soft lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <h2 className="font-display text-2xl">Your order</h2>

            <ul className="mt-4 space-y-3.5">
              {resolvedLines.map((item) => (
                <li key={item.key} className="flex items-start gap-3">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-[#FCF9F4]">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-contain p-1"
                      loading="lazy"
                    />
                    <span
                      className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden
                    />
                  </span>
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block truncate font-medium text-ink">{item.name}</span>
                    <CheckoutShadeBadge hex={item.hex} code={item.code} name={item.colourName} />
                    <span className="mt-1 block text-[11px] text-muted">
                      {item.weightLabel} · Qty {item.quantity}
                    </span>
                  </span>
                  <span className="pt-0.5 text-xs font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="tabular-nums">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className="tabular-nums">{shipping === 0 ? "Free" : formatINR(shipping)}</dd>
              </div>
              {codFee > 0 ? (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">COD handling</dt>
                  <dd className="tabular-nums">{formatINR(codFee)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatINR(total)}</dd>
              </div>
            </dl>

            {remaining > 0 ? (
              <p className="mt-3 rounded-md bg-oat/50 p-3 text-[11px] text-ink-soft">
                Add {formatINR(remaining)} more for free shipping.
              </p>
            ) : null}

            <Button type="submit" size="lg" className="mt-5 w-full">
              Pay {formatINR(total)} &amp; place order
              <ArrowRight size={16} aria-hidden />
            </Button>
            <p className="mt-3 text-center text-[11px] text-muted">
              By placing an order you agree to our terms and returns policy.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
