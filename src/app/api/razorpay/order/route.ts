import { NextResponse } from "next/server";
import type { CartLine } from "@/lib/commerce/types";
import { getProductById } from "@/lib/commerce/provider";
import { calculateOrderTotals, type PaymentMethodId } from "@/lib/payments/pricing";

interface OrderRequestBody {
  lines?: CartLine[];
  paymentMethod?: PaymentMethodId;
  couponCode?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as OrderRequestBody;
    const lines = Array.isArray(body.lines) ? body.lines : [];
    const paymentMethod: PaymentMethodId =
      body.paymentMethod === "upi" || body.paymentMethod === "cod" ? body.paymentMethod : "razorpay";

    if (lines.length === 0) {
      return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
    }

    const sanitizedLines: CartLine[] = [];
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
      const colourExists = product.colours.some((c) => c.id === line.colourId);
      if (!colourExists) {
        return NextResponse.json(
          { error: `Invalid shade code selected for ${product.name}` },
          { status: 400 },
        );
      }
      sanitizedLines.push({
        productId: product.id,
        colourId: line.colourId,
        quantity: qty,
      });
    }

    const totals = calculateOrderTotals(sanitizedLines, paymentMethod, body.couponCode);
    if (totals.total <= 0) {
      return NextResponse.json({ error: "Order total must be positive." }, { status: 400 });
    }

    const receipt = `yh_${Date.now().toString(36)}`;
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    const hasLiveCredentials =
      keyId.startsWith("rzp_") &&
      keySecret.length > 8 &&
      !keyId.includes("placeholder") &&
      !keySecret.includes("placeholder");

    if (!hasLiveCredentials) {
      return NextResponse.json({
        mode: "preview" as const,
        keyId: "rzp_test_preview",
        razorpayOrderId: `order_preview_${Date.now().toString(36)}`,
        amount: totals.paise,
        currency: "INR",
        receipt,
        totals,
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: totals.paise,
        currency: "INR",
        receipt,
        notes: {
          email: body.customerEmail ?? "",
          phone: body.customerPhone ?? "",
          coupon: totals.appliedCoupon ?? "",
          itemCount: String(sanitizedLines.length),
        },
      }),
    });

    if (!rzpRes.ok) {
      const errBody = await rzpRes.text();
      return NextResponse.json(
        { error: "Unable to create Razorpay order", detail: errBody.slice(0, 200) },
        { status: 502 },
      );
    }

    const orderData = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    return NextResponse.json({
      mode: "live" as const,
      keyId,
      razorpayOrderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      receipt,
      totals,
    });
  } catch {
    return NextResponse.json({ error: "Invalid checkout request payload." }, { status: 400 });
  }
}
