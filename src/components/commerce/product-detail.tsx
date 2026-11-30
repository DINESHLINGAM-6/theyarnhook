"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Heart, RotateCcw, ShieldCheck, Truck, Bell } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { getCollectionById } from "@/lib/commerce/provider";
import { formatINR } from "@/lib/commerce/format";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { useUIStore } from "@/lib/store/ui";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShadeCodeSelector } from "./shade-code-selector";
import { ProductGallery } from "./product-gallery";
import { QuantityStepper } from "./quantity-stepper";
import { RatingStars } from "./rating-stars";
import { Price } from "./price";
import { YarnCalculator } from "./yarn-calculator";
import { DeliveryAndHelpWidget } from "./mood-quiz";
import { CollectionMark } from "@/components/art/collection-mark";

export function ProductDetail({
  product,
  requireShadePick = true,
}: {
  product: Product;
  requireShadePick?: boolean;
}) {
  const collection = getCollectionById(product.collectionId);
  const firstAvailable = product.colours.find((c) => c.inStock) ?? product.colours[0];

  const [selectedId, setSelectedId] = useState<string | null>(requireShadePick ? null : firstAvailable.id);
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
          (c.code && c.code.replace(/\s+/g, "").toLowerCase() === shadeParam.replace(/\s+/g, "").toLowerCase()),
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

  const handleSelectShade = (id: string) => {
    setSelectedId(id);
    setValidationMsg(null);
    const picked = product.colours.find((c) => c.id === id);
    if (picked && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("shade", (picked.code ?? picked.id).replace(/\s+/g, ""));
      window.history.replaceState({}, "", url.toString());
    }
  };

  const add = () => {
    if (!selectedColour) {
      setValidationMsg(`Choose a shade code (e.g. ${firstAvailable.code ?? firstAvailable.id}) before adding to bag.`);
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      return;
    }
    if (!selectedColour.inStock) return;
    addLine(product.id, selectedColour.id, quantity);
    setAnnounce(
      `Added ${quantity} ${quantity === 1 ? "skein" : "skeins"} of ${product.name} (${selectedColour.code ?? selectedColour.name}) to your bag.`,
    );
    setFlyingToast(true);
    setTimeout(() => {
      setFlyingToast(false);
      openCart();
    }, 380);
  };

  const specs = (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
      {[
        ["Fibre", product.fibre],
        ["Weight", `${product.weightLabel} (${product.weight})`],
        ["Ply", String(product.ply)],
        ["Yardage", `${product.yardage} m`],
        ["Needle", product.needleSize],
        ["Hook", product.hookSize],
        ["Brand", product.brand],
        ["Stock", product.stock > 0 ? `${product.stock} in stock` : "Out of stock"],
      ].map(([label, value]) => (
        <div key={label}>
          <dt className="text-[11px] text-muted">{label}</dt>
          <dd className="text-sm text-ink">{value}</dd>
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
    <div className="container-x py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight size={12} aria-hidden />
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <ChevronRight size={12} aria-hidden />
        <Link href={`/collections/${collection.slug}`} className="hover:text-ink">{collection.name}</Link>
        <ChevronRight size={12} aria-hidden />
        <span className="text-ink-soft">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.02fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
          <ProductGallery product={product} colour={activeColour} />
        </div>

        <div className="pb-24 lg:pb-0">
          <Link
            href={`/collections/${collection.slug}`}
            className="inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: collection.accent.solid }}
          >
            <CollectionMark symbol={collection.symbol} className="h-4 w-4" />
            {collection.name} collection
          </Link>
          <h1 className="display mt-2 text-4xl sm:text-5xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RatingStars rating={product.rating} count={product.reviewCount} size={14} />
            <a href="#reviews" className="text-xs text-ink-soft underline decoration-line underline-offset-4 hover:text-ink">
              Read reviews
            </a>
            {product.tags.includes("bestseller") ? <Badge variant="bestseller">Bestseller</Badge> : null}
            {product.tags.includes("new") ? <Badge variant="new">New</Badge> : null}
          </div>

          <div className="mt-4">
            <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
            <p className="mt-1 text-xs text-muted">Inclusive of all taxes · ₹{product.price} per 100g skein</p>
          </div>

          <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-soft">{product.description}</p>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-ink">
                {selectedColour ? (
                  <>
                    Selected Shade:{" "}
                    <span className="font-mono font-semibold text-crimson">
                      {selectedColour.code ?? selectedColour.id.toUpperCase()}
                    </span>{" "}
                    <span className="font-normal text-ink-soft">· {selectedColour.name}</span>
                  </>
                ) : (
                  <span className="text-crimson">Select a shade code to preview skein &amp; add to bag</span>
                )}
              </p>
              <Link href="/shade-wall" className="text-[11px] font-medium text-ink-soft underline underline-offset-4 hover:text-ink">
                Compare on Shade Wall
              </Link>
            </div>

            <ShadeCodeSelector
              colours={product.colours}
              selectedId={selectedId ?? ""}
              onSelect={(item) => handleSelectShade(item.id)}
              onPreview={(item) => setPreviewId(item?.id ?? null)}
              accentTint={collection.accent.tint}
              accentSolid={collection.accent.solid}
              className="mt-3"
            />
          </div>

          {validationMsg ? (
            <p role="alert" className="mt-3 rounded-lg border border-sale/40 bg-sale/10 px-3 py-2 text-xs font-medium text-sale">
              {validationMsg}
            </p>
          ) : null}

          {selectedColour && !selectedColour.inStock ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotifySent(true);
              }}
              className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-oat/40 p-3"
            >
              <Bell size={14} className="text-crimson" aria-hidden />
              <span className="text-xs text-ink">
                {notifySent ? `We'll email you when ${selectedColour.code} restocks.` : `${selectedColour.code} is currently out of stock:`}
              </span>
              {!notifySent ? (
                <>
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 rounded-md border border-line bg-paper px-2.5 py-1 text-xs"
                  />
                  <Button type="submit" size="sm">Notify me</Button>
                </>
              ) : null}
            </form>
          ) : null}

          <motion.div
            animate={shakeError ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, product.stock)} />
            <Button
              size="lg"
              onClick={add}
              disabled={selectedColour ? !selectedColour.inStock : false}
              className="relative min-w-[200px] flex-1 overflow-hidden"
            >
              {flyingToast ? (
                <span className="inline-flex items-center gap-2">
                  <svg width="20" height="10" viewBox="0 0 24 12" fill="none" aria-hidden className="animate-pulse">
                    <path
                      d="M1 7C5 2 10 10 15 6"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M19 4.5C19 3.6 18.2 3 17.4 3.3C16.7 3.6 16.5 4.4 17 5.2L19 7.5L21 5.2C21.5 4.4 21.3 3.6 20.6 3.3C19.8 3 19 3.6 19 4.5Z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      fill="currentColor"
                    />
                  </svg>
                  Added {selectedColour?.code} to bag
                </span>
              ) : !selectedColour ? (
                "Select a shade code first"
              ) : selectedColour.inStock ? (
                `Add ${selectedColour.code} — ${formatINR(product.price * quantity)}`
              ) : (
                "Out of stock"
              )}
            </Button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={wished}
              className="grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-paper text-ink transition-all hover:-translate-y-0.5 hover:border-ink"
            >
              <Heart size={18} className={wished ? "fill-sale text-sale" : "text-ink-soft"} />
            </button>
          </motion.div>
          <p aria-live="polite" className="sr-only">{announce}</p>

          <ul className="mt-6 grid grid-cols-1 gap-2.5 text-xs text-ink-soft sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck size={15} aria-hidden className="text-brass" /> Free shipping over ₹999
            </li>
            <li className="flex items-center gap-2">
              <RotateCcw size={15} aria-hidden className="text-brass" /> 7-day easy returns
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={15} aria-hidden className="text-brass" /> Secure checkout
            </li>
          </ul>

          <DeliveryAndHelpWidget />

          <div className="mt-8">
            <Accordion
              defaultOpen={["specs"]}
              items={[
                { value: "specs", title: "Yarn specs", content: specs },
                { value: "care", title: "Care", content: care },
                {
                  value: "shipping",
                  title: "Shipping & returns",
                  content:
                    "Dispatched within 1–2 working days from Bengaluru. Free shipping on orders over ₹999. Unused skeins with the band intact can be returned within 7 days.",
                },
              ]}
            />
          </div>

          <div className="mt-6">
            <YarnCalculator product={product} />
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-ink">{product.name}</p>
            <p className="text-xs text-muted">
              {selectedColour ? `${selectedColour.code} · ` : "Pick shade · "}
              <Price price={product.price} size="sm" />
            </p>
          </div>
          <Button onClick={add} disabled={selectedColour ? !selectedColour.inStock : false} className="shrink-0">
            {!selectedColour ? "Pick shade" : selectedColour.inStock ? "Add to bag" : "Sold out"}
          </Button>
        </div>
      </div>
    </div>
  );
}
