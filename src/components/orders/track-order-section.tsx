"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Package, Search, Truck } from "lucide-react";
import { formatINR } from "@/lib/commerce/format";
import {
  ORDER_STATUS_STEPS,
  getStatusIndex,
  type PublicTrackedOrder,
} from "@/lib/orders/types";
import {
  formatOrderDateTime,
  isValidIndianMobile,
  isValidOrderId,
  normalizeIndianMobile,
  normalizeOrderId,
} from "@/lib/orders/validation";
import { useOrdersStore } from "@/lib/store/orders";
import { useMounted } from "@/lib/hooks/use-mounted";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TrackOrderSectionProps {
  initialOrderId?: string;
  initialMobile?: string;
  autoSearch?: boolean;
  compact?: boolean;
  id?: string;
}

export function TrackOrderSection({
  initialOrderId = "",
  initialMobile = "",
  autoSearch = false,
  compact = false,
  id = "track-order",
}: TrackOrderSectionProps) {
  const mounted = useMounted();
  const recentOrders = useOrdersStore((state) => state.recent);
  const findLocal = useOrdersStore((state) => state.findLocal);

  const [orderIdInput, setOrderIdInput] = useState(initialOrderId);
  const [mobileInput, setMobileInput] = useState(initialMobile);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PublicTrackedOrder | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  const runLookup = useCallback(
    async (rawId: string, rawMob: string) => {
      const cleanId = normalizeOrderId(rawId);
      const cleanMob = normalizeIndianMobile(rawMob);
      setResult(null);

      if (!isValidOrderId(cleanId)) {
        setErrorMsg("Please enter your Order ID, like YH261225-001.");
        return;
      }
      if (!isValidIndianMobile(cleanMob)) {
        setErrorMsg("Please enter the 10-digit mobile number.");
        return;
      }

      setErrorMsg(null);
      setLoading(true);
      try {
        const params = new URLSearchParams({ orderId: cleanId, mobile: cleanMob });
        const res = await fetch(`/api/orders?${params.toString()}`);
        if (res.ok) {
          const data = (await res.json()) as { order?: PublicTrackedOrder };
          if (data.order) {
            setResult(data.order);
            return;
          }
        }

        // Fall back to orders persisted locally on this device if server store is empty/ephemeral
        const localHit = findLocal(cleanId, cleanMob);
        if (localHit) {
          setResult(localHit);
          return;
        }

        setErrorMsg(
          "We could not find an order with these details. Please check the Order ID and the mobile number you used.",
        );
      } catch {
        const localHit = findLocal(cleanId, cleanMob);
        if (localHit) {
          setResult(localHit);
          return;
        }
        setErrorMsg(
          "We could not find an order with these details. Please check the Order ID and the mobile number you used.",
        );
      } finally {
        setLoading(false);
      }
    },
    [findLocal],
  );

  useEffect(() => {
    if (autoSearch && initialOrderId && initialMobile) {
      void runLookup(initialOrderId, initialMobile);
    }
  }, [autoSearch, initialOrderId, initialMobile, runLookup]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runLookup(orderIdInput, mobileInput);
  };

  const copyId = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activeStepIndex = result ? getStatusIndex(result.status) : 0;

  return (
    <section
      id={id}
      className={cn(
        "rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-6",
        compact ? "" : "mx-auto max-w-2xl sm:p-8",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-crimson">
            <Truck size={13} aria-hidden />
            Tracked Speed Post
          </p>
          <h2 className={cn("font-display font-medium text-ink", compact ? "mt-1 text-2xl" : "mt-1 text-3xl sm:text-4xl")}>
            Track your order
          </h2>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Enter your Order ID and the mobile number you used.
          </p>
        </div>
      </div>

      {/* Quick-fill recent orders on this device */}
      {mounted && recentOrders.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-ivory/70 px-3 py-2.5 text-xs">
          <span className="font-semibold text-ink-soft">Recent on this device:</span>
          {recentOrders.slice(0, 3).map((entry) => (
            <button
              key={entry.orderId}
              type="button"
              onClick={() => {
                setOrderIdInput(entry.orderId);
                setMobileInput(entry.mobile);
                void runLookup(entry.orderId, entry.mobile);
              }}
              className="cursor-pointer rounded-full border border-ring-blush/60 bg-paper px-2.5 py-0.5 font-mono text-[11px] font-bold text-crimson transition hover:bg-desire-tint/60"
            >
              {entry.orderId}
            </button>
          ))}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-bold text-ink-soft">Order ID</span>
            <Input
              id="trkid"
              type="text"
              maxLength={14}
              autoCapitalize="characters"
              placeholder="YH261225-001"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value.toUpperCase())}
              className="w-full font-mono uppercase placeholder:text-muted"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-bold text-ink-soft">Mobile number</span>
            <Input
              id="trkmob"
              type="tel"
              inputMode="numeric"
              maxLength={12}
              placeholder="10-digit mobile number"
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value.replace(/[^\d+]/g, "").slice(0, 12))}
              className="w-full font-mono"
            />
          </label>
        </div>

        <button
          id="trkbtn"
          type="submit"
          disabled={loading}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ring-blush bg-paper px-5 font-pop text-sm font-bold text-crimson transition hover:border-crimson hover:bg-desire-tint/35 disabled:opacity-60 sm:w-auto sm:min-w-[180px]"
        >
          <Search size={15} aria-hidden />
          {loading ? "Checking status…" : "Check status"}
        </button>
      </form>

      {/* Output area */}
      <div id="trkout" className="mt-5">
        {errorMsg ? (
          <p
            role="alert"
            className="rounded-xl border border-sale/40 bg-sale/10 px-4 py-3 text-xs font-semibold text-sale sm:text-sm"
          >
            {errorMsg}
          </p>
        ) : null}

        {result ? (
          <div className="mt-2 space-y-5 rounded-2xl border border-line bg-ivory/75 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-ink">{result.orderId}</span>
                  <button
                    type="button"
                    onClick={() => void copyId(result.orderId)}
                    aria-label="Copy Order ID"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-line bg-paper text-ink-soft hover:text-ink"
                  >
                    {copiedOrderId ? <Check size={13} className="text-success" /> : <Copy size={13} />}
                  </button>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Placed {formatOrderDateTime(result.createdAt)} · {result.paymentLabel}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ring-blush/50 bg-desire-tint px-3 py-1 text-xs font-bold text-crimson">
                <Package size={13} aria-hidden />
                {ORDER_STATUS_STEPS[activeStepIndex]?.label ?? "Order placed"}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">{result.statusNote}</p>

            {/* 5-step Status Timeline */}
            <ol className="relative space-y-3 border-l-2 border-line pl-5">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const done = idx < activeStepIndex;
                const current = idx === activeStepIndex;
                return (
                  <li key={step.status} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[27px] top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 text-[10px] font-bold",
                        done
                          ? "border-success bg-success text-ivory"
                          : current
                            ? "border-crimson bg-crimson text-ivory"
                            : "border-line bg-paper text-muted",
                      )}
                      aria-hidden
                    >
                      {done ? <Check size={11} strokeWidth={3} /> : idx + 1}
                    </span>
                    <p
                      className={cn(
                        "text-xs font-bold sm:text-sm",
                        current ? "text-crimson" : done ? "text-ink" : "text-muted",
                      )}
                    >
                      {step.label}
                    </p>
                    <p className="text-[11px] text-muted">{step.description}</p>
                  </li>
                );
              })}
            </ol>

            {/* Delivery & Courier */}
            <div className="grid gap-3 rounded-xl border border-line bg-paper p-3.5 text-xs sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Delivering to
                </p>
                <p className="mt-1 font-semibold text-ink">{result.customerName}</p>
                <p className="text-ink-soft">
                  {result.city}, {result.state} {result.pincode}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Courier &amp; attachments
                </p>
                <p className="mt-1 font-semibold text-ink">
                  {result.courierName || "Speed Post (India Post)"}
                </p>
                <p className="text-ink-soft">
                  {result.trackingNumber
                    ? `Tracking ID: ${result.trackingNumber}`
                    : "Tracking number will appear once dispatched."}
                </p>
                {result.hasPaymentScreenshot ? (
                  <p className="mt-1 text-[11px] text-success">✓ Payment screenshot on file</p>
                ) : null}
                {result.referenceImageCount > 0 ? (
                  <p className="text-[11px] text-ink-soft">
                    {result.referenceImageCount} yarn reference{" "}
                    {result.referenceImageCount === 1 ? "picture" : "pictures"} attached
                  </p>
                ) : null}
              </div>
            </div>

            {/* Items */}
            <ul className="divide-y divide-line rounded-xl border border-line bg-paper px-3.5">
              {result.items.map((item) => (
                <li key={item.key} className="flex items-center gap-3 py-2.5">
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                    <Image src={item.image} alt="" fill sizes="40px" className="object-contain p-0.5" />
                    <span
                      className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border border-white"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden
                    />
                  </span>
                  <div className="min-w-0 flex-1 text-xs">
                    <Link
                      href={`/products/${item.slug}`}
                      className="block truncate font-semibold text-ink hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-muted">
                      <span className="font-mono font-semibold text-ink">{item.code}</span> ·{" "}
                      {item.colourName} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-ink">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Total */}
            <div className="flex items-center justify-between border-t border-line pt-3 text-sm font-bold text-ink">
              <span>Order total</span>
              <span className="font-mono tabular-nums">{formatINR(result.total)}</span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
