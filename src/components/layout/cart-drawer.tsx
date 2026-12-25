"use client";

import Link from "next/link";
import Image from "next/image";
import { Check, ShoppingBag, Trash2, Truck, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getPlaceholderCollectionImage, getPlaceholderEmptyImage } from "@/lib/commerce/placeholders";
import { getAccessoryProducts, getProductById } from "@/lib/commerce/provider";
import { formatINR } from "@/lib/commerce/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/commerce/data";
import { cartCount, cartSubtotal, freeShippingRemaining, useCartStore } from "@/lib/store/cart";
import { useUIStore } from "@/lib/store/ui";
import { Drawer } from "@/components/ui/drawer";
import { ButtonLink } from "@/components/ui/button-link";
import { QuantityStepper } from "@/components/commerce/quantity-stepper";

function ShadeChip({ hex, code, name }: { hex: string; code?: string; name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line/60 bg-oat/40 px-2 py-0.5">
      <span
        className="h-3 w-3 shrink-0 rounded-full ring-1 ring-inset ring-black/10"
        style={{ backgroundColor: hex }}
        aria-hidden
      />
      <span className="text-[10px] font-semibold tabular-nums text-ink">
        {code ?? name}
      </span>
    </span>
  );
}

export function CartDrawer() {
  const overlay = useUIStore((state) => state.overlay);
  const close = useUIStore((state) => state.close);
  const lines = useCartStore((state) => state.lines);
  const addLine = useCartStore((state) => state.addLine);
  const removeLine = useCartStore((state) => state.removeLine);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clear = useCartStore((state) => state.clear);
  const open = overlay === "cart";

  const count = cartCount(lines);
  const subtotal = cartSubtotal(lines);
  const remaining = freeShippingRemaining(subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const quickAccessory = getAccessoryProducts(2).find(
    (acc) => !lines.some((line) => line.productId === acc.id),
  );

  return (
    <Drawer
      open={open}
      onClose={close}
      title={`Your bag${count > 0 ? ` (${count})` : ""}`}
      footer={
        lines.length > 0 ? (
          <div className="space-y-3 p-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-ink-soft">
                  {remaining > 0 ? <Truck size={14} aria-hidden /> : <Check size={14} aria-hidden className="text-success" />}
                  {remaining > 0 ? `${formatINR(remaining)} away from free shipping` : "Free shipping unlocked"}
                </span>
                <span className="tabular-nums text-muted">{progress}%</span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-oat"
                role="progressbar"
                aria-label="Free shipping progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <motion.div
                  className="h-full rounded-full bg-crimson"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
            {quickAccessory ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-ivory p-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                    <Image
                      src={quickAccessory.image ?? getPlaceholderCollectionImage(quickAccessory.collectionId)}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-contain p-0.5"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">{quickAccessory.name}</p>
                    <p className="font-mono text-[10px] text-crimson">{formatINR(quickAccessory.price)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addLine(quickAccessory.id, quickAccessory.colours[0].id, 1)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-espresso px-3 py-1.5 text-[11px] font-semibold text-ivory transition hover:bg-crimson"
                >
                  <Plus size={11} aria-hidden /> Add
                </button>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-soft">Subtotal</span>
              <span className="font-mono font-semibold tabular-nums text-ink">{formatINR(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={close}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-ivory shadow-soft transition-all hover:bg-crimson hover:shadow-card"
            >
              Checkout with UPI
            </Link>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <Link href="/cart" onClick={close} className="text-ink-soft underline decoration-line underline-offset-4 hover:text-ink">
                  View bag
                </Link>
                <button
                  type="button"
                  onClick={clear}
                  className="inline-flex cursor-pointer items-center gap-1 text-muted transition-colors hover:text-sale"
                >
                  <Trash2 size={12} aria-hidden />
                  Clear all
                </button>
              </div>
              <span className="text-muted">Taxes included · Tracked Speed Post</span>
            </div>
          </div>
        ) : undefined
      }
    >
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-6 py-16 text-center">
          <div className="relative h-32 w-32 overflow-hidden rounded-full border border-line bg-[#FCF9F4] shadow-sm">
            <Image
              src={getPlaceholderEmptyImage()}
              alt="Soft cropped crochet yarn skein"
              fill
              sizes="128px"
              className="object-contain p-2.5"
              loading="lazy"
            />
          </div>
          <h3 className="mt-4 font-display text-2xl">Your bag is still soft and empty.</h3>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Add a skein or two and they'll wait here for you.
          </p>
          <ButtonLink href="/shop" onClick={close} className="mt-5">
            <ShoppingBag size={15} aria-hidden />
            Shop the collections
          </ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-line px-5">
          <AnimatePresence initial={false}>
            {lines.map((line) => {
              const product = getProductById(line.productId);
              if (!product) return null;
              const colour = product.colours.find((item) => item.id === line.colourId) ?? product.colours[0];
              const shadeQuery = encodeURIComponent((colour.code ?? colour.id).replace(/\s+/g, ""));
              const thumb =
                colour.image ??
                product.image ??
                getPlaceholderCollectionImage(product.collectionId);
              return (
                <motion.li
                  key={`${line.productId}-${line.colourId}`}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="flex gap-3 py-4"
                >
                  <Link
                    href={`/products/${product.slug}?shade=${shadeQuery}`}
                    onClick={close}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-line bg-[#FCF9F4] group/img"
                  >
                    <Image
                      src={thumb}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-contain p-1 transition-transform duration-300 group-hover/img:scale-105"
                      loading="lazy"
                    />
                    <span
                      className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: colour.hex }}
                      aria-hidden
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/products/${product.slug}?shade=${shadeQuery}`} onClick={close} className="text-sm font-medium leading-snug text-ink hover:underline">
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeLine(line.productId, line.colourId)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-sale"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {/* Prominent shade code chip */}
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <ShadeChip hex={colour.hex} code={colour.code ?? colour.id.toUpperCase()} name={colour.name} />
                      <span className="text-[10px] text-muted">· {colour.name}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QuantityStepper
                        size="sm"
                        value={line.quantity}
                        onChange={(value) => setQuantity(line.productId, line.colourId, value)}
                        max={Math.max(1, product.stock)}
                      />
                      <span className="text-sm font-medium tabular-nums">{formatINR(product.price * line.quantity)}</span>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </Drawer>
  );
}
