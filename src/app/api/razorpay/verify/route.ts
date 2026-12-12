import crypto from "node:crypto";
import { NextResponse } from "next/server";

interface VerifyRequestBody {
  mode?: "live" | "preview";
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as VerifyRequestBody;
    const orderId = body.razorpay_order_id ?? "";
    const paymentId = body.razorpay_payment_id ?? "";
    const signature = body.razorpay_signature ?? "";

    if (!orderId || !paymentId) {
      return NextResponse.json(
        { verified: false, error: "Missing Razorpay order or payment reference." },
        { status: 400 },
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    const hasSecret = keySecret.length > 8 && !keySecret.includes("placeholder");

    if (!hasSecret && body.mode === "preview") {
      if (!orderId.startsWith("order_preview_") || !paymentId.startsWith("pay_preview_")) {
        return NextResponse.json(
          { verified: false, error: "Invalid preview payment reference." },
          { status: 400 },
        );
      }
      return NextResponse.json({
        verified: true,
        mode: "preview",
        orderId,
        paymentId,
      });
    }

    if (!hasSecret || !signature) {
      return NextResponse.json(
        { verified: false, error: "Missing signature or merchant key configuration." },
        { status: 400 },
      );
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");

    if (
      expectedBuf.length !== receivedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, receivedBuf)
    ) {
      return NextResponse.json(
        { verified: false, error: "Razorpay signature verification failed." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      verified: true,
      mode: "live",
      orderId,
      paymentId,
    });
  } catch {
    return NextResponse.json(
      { verified: false, error: "Invalid verification payload." },
      { status: 400 },
    );
  }
}
