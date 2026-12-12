import { FREE_SHIPPING_THRESHOLD } from "@/lib/commerce/data";
import { getProductById } from "@/lib/commerce/provider";
import type { CartLine } from "@/lib/commerce/types";

export const SHIPPING_FLAT_INR = 79;
export const COD_FEE_INR = 40;

export type PaymentMethodId = "razorpay" | "upi" | "cod";

export interface CouponRule {
  code: string;
  label: string;
  percentOff?: number;
  maxDiscount?: number;
  freeShipping?: boolean;
}

export const COUPONS: Record<string, CouponRule> = {
  WELCOME10: {
    code: "WELCOME10",
    label: "10% off first order (up to ₹500)",
    percentOff: 10,
    maxDiscount: 500,
  },
  HOOK5: {
    code: "HOOK5",
    label: "5% maker club discount",
    percentOff: 5,
    maxDiscount: 350,
  },
  FREESHIP: {
    code: "FREESHIP",
    label: "Free India shipping",
    freeShipping: true,
  },
};

export interface OrderCalculation {
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  couponLabel: string | null;
  shipping: number;
  codFee: number;
  total: number;
  paise: number;
}

export function calculateOrderTotals(
  lines: CartLine[],
  paymentMethod: PaymentMethodId,
  rawCoupon?: string,
): OrderCalculation {
  let subtotal = 0;
  for (const line of lines) {
    const product = getProductById(line.productId);
    if (!product) continue;
    const qty = Math.max(1, Math.min(99, Math.floor(line.quantity || 1)));
    subtotal += product.price * qty;
  }

  const normalized = rawCoupon?.trim().toUpperCase() ?? "";
  const rule = normalized ? COUPONS[normalized] : undefined;

  let discount = 0;
  if (rule?.percentOff && subtotal > 0) {
    const rawOff = Math.round((subtotal * rule.percentOff) / 100);
    discount = rule.maxDiscount ? Math.min(rawOff, rule.maxDiscount) : rawOff;
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping =
    subtotal === 0
      ? 0
      : rule?.freeShipping || afterDiscount >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_FLAT_INR;
  const codFee = paymentMethod === "cod" && subtotal > 0 ? COD_FEE_INR : 0;
  const total = afterDiscount + shipping + codFee;

  return {
    subtotal,
    discount,
    appliedCoupon: rule ? rule.code : null,
    couponLabel: rule ? rule.label : null,
    shipping,
    codFee,
    total,
    paise: total * 100,
  };
}
