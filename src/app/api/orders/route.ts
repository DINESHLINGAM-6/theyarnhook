import { NextResponse } from "next/server";
import type { CartLine } from "@/lib/commerce/types";
import { getProductById } from "@/lib/commerce/provider";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { calculateOrderTotals, type PaymentMethodId } from "@/lib/payments/pricing";
import {
  createOrderRecord,
  findOrderByIdAndMobile,
  toPublicTrackedOrder,
} from "@/lib/orders/store";
import type {
  OrderImageAttachment,
  OrderLineItem,
  OrderPaymentMethod,
  OrderStatus,
} from "@/lib/orders/types";
import {
  buildImageCaption,
  isValidIndianMobile,
  isValidOrderId,
  normalizeIndianMobile,
  normalizeOrderId,
  normalizePincode,
  validateDeliveryDetails,
} from "@/lib/orders/validation";

const MAX_DATA_URL_LENGTH = 2_500_000; // ~1.8 MB image after base64 overhead
const ALLOWED_IMAGE_PREFIX = /^data:image\/(png|jpe?g|webp|gif);base64,/i;

interface CreateOrderBody {
  lines?: CartLine[];
  paymentMethod?: OrderPaymentMethod;
  paymentMode?: "direct-upi";
  paymentId?: string;
  couponCode?: string;
  honeypot?: string;
  delivery?: {
    fullName?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
    address?: string;
    apartment?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  paymentScreenshot?: {
    name?: string;
    dataUrl?: string;
  };
  referenceImages?: Array<{
    name?: string;
    dataUrl?: string;
  }>;
}

function sanitizeAttachment(
  raw: { name?: string; dataUrl?: string } | undefined,
  caption: string,
  prefix: string,
  idx: number,
  nowIso: string,
): OrderImageAttachment | null {
  if (!raw?.dataUrl || typeof raw.dataUrl !== "string") return null;
  if (!ALLOWED_IMAGE_PREFIX.test(raw.dataUrl)) return null;
  if (raw.dataUrl.length > MAX_DATA_URL_LENGTH) return null;
  const safeName =
    typeof raw.name === "string" && raw.name.trim()
      ? raw.name.trim().slice(0, 80)
      : `${prefix}-${idx + 1}.jpg`;
  return {
    id: `${prefix}_${Date.now().toString(36)}_${idx}`,
    name: safeName,
    dataUrl: raw.dataUrl,
    caption,
    uploadedAt: nowIso,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawOrderId = searchParams.get("orderId") ?? "";
  const rawMobile = searchParams.get("mobile") ?? "";

  if (!isValidOrderId(rawOrderId)) {
    return NextResponse.json(
      { error: "Please enter your Order ID, like YH261225-001." },
      { status: 400 },
    );
  }
  if (!isValidIndianMobile(rawMobile)) {
    return NextResponse.json(
      { error: "Please enter the 10-digit mobile number." },
      { status: 400 },
    );
  }

  const order = await findOrderByIdAndMobile(
    normalizeOrderId(rawOrderId),
    normalizeIndianMobile(rawMobile),
  );

  if (!order) {
    return NextResponse.json(
      {
        error:
          "We could not find an order with these details. Please check the Order ID and the mobile number you used.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({ order });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderBody;

    // Bot protection honeypot field
    if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Unable to process order." }, { status: 400 });
    }

    const lines = Array.isArray(body.lines) ? body.lines : [];
    if (lines.length === 0) {
      return NextResponse.json({ error: "Choose at least one item." }, { status: 400 });
    }

    const rawDelivery = body.delivery ?? {};
    const firstName = (rawDelivery.firstName ?? "").trim();
    const lastName = (rawDelivery.lastName ?? "").trim();
    const fullName =
      (rawDelivery.fullName ?? "").trim() || `${firstName} ${lastName}`.trim();
    const mobile = normalizeIndianMobile(rawDelivery.mobile ?? "");
    const pincode = normalizePincode(rawDelivery.pincode ?? "");
    const address = (rawDelivery.address ?? "").trim();
    const apartment = (rawDelivery.apartment ?? "").trim();
    const city = (rawDelivery.city ?? "").trim();
    const state = (rawDelivery.state ?? "").trim();
    const email = (rawDelivery.email ?? "").trim();

    const validationError = validateDeliveryDetails({
      fullName,
      mobile,
      address,
      city,
      state,
      pincode,
    });
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const paymentMethod: OrderPaymentMethod = "direct-upi";

    const sanitizedCartLines: CartLine[] = [];
    const orderItems: OrderLineItem[] = [];

    for (const line of lines) {
      const product = getProductById(line.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Unknown product SKU: ${String(line.productId)}` },
          { status: 400 },
        );
      }
      const qty = Number(line.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        return NextResponse.json(
          { error: `Invalid quantity for ${product.name}` },
          { status: 400 },
        );
      }
      const colour = product.colours.find((c) => c.id === line.colourId) ?? product.colours[0];
      if (!colour) {
        return NextResponse.json(
          { error: `Invalid shade code selected for ${product.name}` },
          { status: 400 },
        );
      }
      const code = colour.code ?? colour.id.toUpperCase();
      const fallbackImg = product.image ?? getPlaceholderCollectionImage(product.collectionId);
      sanitizedCartLines.push({
        productId: product.id,
        colourId: colour.id,
        quantity: qty,
      });
      orderItems.push({
        key: `${product.id}-${colour.id}`,
        productId: product.id,
        colourId: colour.id,
        name: product.name,
        slug: product.slug,
        code,
        colourName: colour.name,
        hex: colour.hex,
        image: colour.image ?? fallbackImg,
        weightLabel: product.productKind === "accessory" ? product.unitLabel : product.weightLabel,
        quantity: qty,
        unitPrice: product.price,
        lineTotal: product.price * qty,
      });
    }

    const totals = calculateOrderTotals(
      sanitizedCartLines,
      paymentMethod as PaymentMethodId,
      body.couponCode,
    );
    if (totals.total <= 0) {
      return NextResponse.json({ error: "Order total must be positive." }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const caption = buildImageCaption(fullName, nowIso);

    const parsedShot = sanitizeAttachment(
      body.paymentScreenshot,
      `Payment screenshot · ${caption}`,
      "pay",
      0,
      nowIso,
    );
    if (!parsedShot) {
      return NextResponse.json(
        { error: "Please upload your payment screenshot before placing the order." },
        { status: 400 },
      );
    }
    const paymentScreenshot: OrderImageAttachment = parsedShot;

    const rawRefs = Array.isArray(body.referenceImages)
      ? body.referenceImages.slice(0, 3)
      : [];
    const referenceImages = rawRefs
      .map((item, idx) => sanitizeAttachment(item, caption, "ref", idx, nowIso))
      .filter((item): item is OrderImageAttachment => item !== null);

    const status: OrderStatus = "payment_review";
    const statusNote =
      "Payment screenshot received. We are verifying your UPI transfer before packing your parcel.";
    const paymentLabel = "Direct UPI (Screenshot submitted)";
    const paymentMode: "direct-upi" = "direct-upi";
    const paymentId = `UPI-${Date.now().toString().slice(-6)}`;

    const saved = await createOrderRecord((orderId) => ({
      orderId,
      paymentId,
      paymentMethod,
      paymentMode,
      paymentLabel,
      status,
      statusNote,
      courierName: "Speed Post (India Post)",
      createdAt: nowIso,
      updatedAt: nowIso,
      delivery: {
        fullName,
        firstName: firstName || fullName.split(/\s+/)[0] || fullName,
        lastName: lastName || fullName.split(/\s+/).slice(1).join(" "),
        email,
        mobile,
        address,
        apartment,
        city,
        state,
        pincode,
      },
      items: orderItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      appliedCoupon: totals.appliedCoupon,
      shipping: totals.shipping,
      codFee: totals.codFee,
      total: totals.total,
      paymentScreenshot,
      referenceImages: referenceImages.length > 0 ? referenceImages : undefined,
    }));

    return NextResponse.json(
      {
        order: toPublicTrackedOrder(saved),
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[orders] POST error:", err);
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 },
    );
  }
}
