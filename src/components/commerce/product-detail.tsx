"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, ChevronRight, MessageCircle, RotateCcw, ShieldCheck, Truck, Zap } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { discountPercent, formatINR } from "@/lib/commerce/format";
import { getCollectionById } from "@/lib/commerce/provider";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useUIStore } from "@/lib/store/ui";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CollectionMark } from "@/components/art/collection-mark";
import { ShadeCodeSelector } from "./shade-code-selector";
import { ProductGallery } from "./product-gallery";
import { QuantityStepper } from "./quantity-stepper";
import { RatingStars } from "./rating-stars";
import { Price } from "./price";
import { YarnCalculator } from "./yarn-calculator";
import { DeliveryAndHelpWidget } from "./mood-quiz";

export function ProductDetail({
  product,
  requireShadePick = false,
}: {
  product: Product;
  requireShadePick?: boolean;
}) {
  const router = useRouter();
  const collection = getCollectionById(product.collectionId);
  const firstAvailable = product.colours.find((c) => c.inStock) ?? product.colours[0];
  const isYarn = product.productKind === "yarn";
  const savings = discountPercent(product.price, product.compareAtPrice);

  const [selectedId, setSelectedId] = useState<string | null>(
    requireShadePick ? null : firstAvailable.id,
  );
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [shakeError, setShakeError] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [flyingToast, setFlyingToast] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifySent, setNotifySent] = useState(false);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shadeParam = params.get("shade");
    if (shadeParam) {
      const match = product.colours.find(
        (c) =>
          c.id.toLowerCase() === shadeParam.toLowerCase() ||
          (c.code &&
            c.code.replace(/\s+/g, "").toLowerCase() ===
              shadeParam.replace(/\s+/g, "").toLowerCase()),
      );
      if (match) setSelectedId(match.id);
    }
  }, [product.colours]);

  const activeColour =
    product.colours.find((item) => item.id === (previewId ?? selectedId)) ?? firstAvailable;
  const selectedColour = product.colours.find((item) => item.id === selectedId) ?? null;

  const addLine = useCartStore((state) => state.addLine);
  const openCart = useUIStore((state) => state.openCart);
  const wishlistIds = useWishlistStore((state) => state.ids);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wished = wishlistIds.includes(product.id);

  const handleSelectShade = useCallback(
    (id: string) => {
      setSelectedId(id);
      setValidationMsg(null);
      const picked = product.colours.find((c) => c.id === id);
      if (picked && typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("shade", (picked.code ?? picked.id).replace(/\s+/g, ""));
        window.history.replaceState({}, "", url.toString());
      }
    },
    [product.colours],
  );

  const handleSelectColour = useCallback(
    (item: { id: string }) => handleSelectShade(item.id),
    [handleSelectShade],
  );

  const handlePreviewColour = useCallback(
    (item: { id: string } | null) => setPreviewId(item?.id ?? null),
    [],
  );

  const add = () => {
    if (!selectedColour) {
      setValidationMsg(
        `Choose a shade code (e.g. ${firstAvailable.code ?? firstAvailable.id}) before adding to bag.`,
      );
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      return;
    }
    if (!selectedColour.inStock) return;
    addLine(product.id, selectedColour.id, quantity);
    setAnnounce(
      `Added ${quantity} of ${product.name} (${selectedColour.code ?? selectedColour.name}) to your bag.`,
    );
    setFlyingToast(true);
    openCart();
    setTimeout(() => setFlyingToast(false), 900);
  };

  const buyNow = () => {
    if (!selectedColour) {
      setValidationMsg(
        `Choose a shade code (e.g. ${firstAvailable.code ?? firstAvailable.id}) before checkout.`,
      );
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      return;
    }
    if (!selectedColour.inStock) return;
    addLine(product.id, selectedColour.id, quantity);
    router.push("/checkout");
  };

  const specs = isYarn ? (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
      {[
        ["Fibre", product.fibre],
        ["Weight", `${product.weightLabel} (${product.weight})`],
        ["Ply", String(product.ply)],
        ["Yardage", `${product.yardage} m`],
        ["Needle", product.needleSize],
        ["Hook", product.hookSize],
        ["Unit", product.unitLabel],
        ["Stock", product.stock > 0 ? `${product.stock} in stock` : "Out of stock"],
      ].map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
          <dd className="text-sm font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  ) : (
    <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {(product.accessorySpecs ?? []).map((item) => (
        <div key={item.label}>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{item.label}</dt>
          <dd className="text-sm font-medium text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );

  const care = (
    <ul className="space-y-1.5">
      {product.care.map((item) => (
        <li key={item} className="text-sm text-ink-soft">
          · {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="container-x py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight size={12} aria-hidden />
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <ChevronRight size={12} aria-hidden />
        <Link href={`/collections/${collection.slug}`} className="hover:text-ink">{collection.name}</Link>
        <ChevronRight size={12} aria-hidden />
        <span className="font-semibold text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
        {/* Big Yarn Hero Gallery with Vertical Rail */}
        <div className="lg:sticky lg:top-[calc(var(--header-h)+20px)] lg:self-start">
          <ProductGallery
            product={product}
            colour={activeColour}
            wished={wished}
            onToggleWishlist={() => toggleWishlist(product.id)}
          />
        </div>

        {/* Right Purchase & Visual Shade Grid Column */}
        <div className="pb-24 lg:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/collections/${collection.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 px-3 py-1 font-pop text-xs font-bold transition-colors hover:border-espresso"
              style={{ backgroundColor: collection.accent.tint, color: collection.accent.ink }}
            >
              <CollectionMark symbol={collection.symbol} className="h-3.5 w-3.5" />
              {collection.name}
            </Link>
            <div className="flex items-center gap-2">
              <RatingStars rating={product.rating} count={product.reviewCount} size={14} />
            </div>
          </div>

          <h1 className="display mt-3 text-3xl text-ink sm:text-5xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
            {savings ? (
              <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                {savings}% OFF
              </span>
            ) : null}
            {product.tags.includes("bestseller") ? <Badge variant="bestseller">Bestseller</Badge> : null}
            {product.tags.includes("new") ? <Badge variant="new">New</Badge> : null}
          </div>
          <p className="mt-1 text-xs font-medium text-muted">
            per {product.unitLabel} · inclusive of all taxes
          </p>

          <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-soft">{product.description}</p>

          {/* Shade / Variant Visual Ball Selector */}
          <div className="mt-6 rounded-2xl border border-line bg-paper p-4 shadow-soft">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-pop text-xs font-bold text-ink">
                {selectedColour ? (
                  <>
                    {isYarn ? "Shade:" : "Option:"}{" "}
                    <span className="text-crimson">{selectedColour.name}</span>{" "}
                    <span className="font-mono text-muted">
                      · {selectedColour.code ?? selectedColour.id.toUpperCase()}
                    </span>
                  </>
                ) : (
                  <span className="text-crimson">Select a shade code to continue</span>
                )}
              </p>
              {isYarn ? (
                <Link
                  href="/shade-wall"
                  className="text-[11px] font-bold text-crimson underline underline-offset-4 hover:text-ink"
                >
                  Compare on Shade Wall
                </Link>
              ) : null}
            </div>

            <ShadeCodeSelector
              colours={product.colours}
              selectedId={selectedId ?? ""}
              onSelect={handleSelectColour}
              onPreview={handlePreviewColour}
              accentTint={collection.accent.tint}
              accentSolid={collection.accent.solid}
            />
          </div>

          {validationMsg ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border-2 border-sale bg-sale/10 px-3.5 py-2.5 text-xs font-bold text-sale"
            >
              {validationMsg}
            </p>
          ) : null}

          {selectedColour && !selectedColour.inStock ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotifySent(true);
              }}
              className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border-2 border-espresso/20 bg-oat/40 p-3"
            >
              <Bell size={14} className="text-crimson" aria-hidden />
              <span className="text-xs font-medium text-ink">
                {notifySent
                  ? `We'll email you when ${selectedColour.code} restocks.`
                  : `${selectedColour.code} is currently out of stock:`}
              </span>
              {!notifySent ? (
                <>
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 rounded-lg border border-espresso/30 bg-paper px-2.5 py-1.5 text-xs"
                  />
                  <Button type="submit" size="sm">
                    Notify me
                  </Button>
                </>
              ) : null}
            </form>
          ) : null}

          {/* Quantity + Add to Bag + Buy It Now */}
          <motion.div
            animate={shakeError ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-6 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                max={Math.max(1, product.stock)}
              />
              <Button
                size="lg"
                onClick={add}
                disabled={selectedColour ? !selectedColour.inStock : false}
                className="min-w-[200px] flex-1"
              >
                {flyingToast ? (
                  <span>Added {selectedColour?.code} to bag ♡</span>
                ) : !selectedColour ? (
                  "Select a shade code first"
                ) : selectedColour.inStock ? (
                  `Add to bag — ${formatINR(product.price * quantity)}`
                ) : (
                  "Out of stock"
                )}
              </Button>
            </div>

            <button
              type="button"
              onClick={buyNow}
              disabled={selectedColour ? !selectedColour.inStock : false}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-espresso/25 bg-ivory px-6 text-sm font-semibold text-ink shadow-soft transition-all hover:border-espresso hover:bg-oat disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Zap size={16} className="text-crimson" aria-hidden />
              Buy it now · Pay by UPI ({formatINR(product.price * quantity)})
            </button>

            <a
              href={`https://wa.me/918000000000?text=${encodeURIComponent(
                `Hi TheYarnHook! Checking shade availability for ${product.name} (${selectedColour?.code ?? ""}).`,
              )}`}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-crimson hover:underline"
            >
              <MessageCircle size={13} aria-hidden />
              Need a shade we don&apos;t stock? Ask us on WhatsApp
            </a>
          </motion.div>

          <p aria-live="polite" className="sr-only">
            {announce}
          </p>

          <ul className="mt-6 grid grid-cols-1 gap-2.5 rounded-2xl border border-espresso/15 bg-paper p-3.5 text-xs font-medium text-ink-soft sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck size={15} aria-hidden className="shrink-0 text-crimson" /> Free shipping ₹999+
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw size={15} aria-hidden className="shrink-0 text-crimson" /> 7-day easy returns
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={15} aria-hidden className="shrink-0 text-crimson" /> Direct UPI &amp; Tracked
            </li>
          </ul>

          <DeliveryAndHelpWidget />

          <div className="mt-8">
            <Accordion
              defaultOpen={["specs"]}
              items={[
                { value: "specs", title: isYarn ? "Yarn details & specs" : "Tool details & specs", content: specs },
                { value: "care", title: "Care instructions", content: care },
                {
                  value: "shipping",
                  title: "Delivery & returns",
                  content:
                    "Dispatched within 1–2 working days from Bengaluru. Free shipping on orders over ₹999. Unused skeins or sealed tool packs can be returned within 7 days.",
                },
              ]}
            />
          </div>

          {isYarn ? (
            <div className="mt-6">
              <YarnCalculator product={product} />
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Sticky Add to Bag Bar */}
      <div className="fixed inset-x-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-pop text-xs font-bold text-ink">{product.name}</p>
            <p className="text-xs text-muted">
              {selectedColour ? `${selectedColour.code} · ` : "Pick shade · "}
              <Price price={product.price} size="sm" />
            </p>
          </div>
          <Button
            size="sm"
            onClick={add}
            disabled={selectedColour ? !selectedColour.inStock : false}
            className="shrink-0"
          >
            {!selectedColour ? "Pick shade" : selectedColour.inStock ? "Add to bag" : "Sold out"}
          </Button>
        </div>
      </div>
    </div>
  );
}
