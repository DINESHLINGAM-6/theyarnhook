"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ImagePlus, QrCode, Smartphone, Trash2, Upload } from "lucide-react";
import QRCode from "qrcode";
import { formatINR } from "@/lib/commerce/format";
import {
  UPI_ID,
  UPI_PAYEE_NAME,
  buildImageCaption,
  buildUpiUrls,
  isValidPincode,
} from "@/lib/orders/validation";
import { cn } from "@/lib/utils";

export interface SelectedUploadImage {
  id: string;
  name: string;
  dataUrl: string;
}

interface DirectUpiPanelProps {
  amountInr: number;
  pincode: string;
  customerName: string;
  paymentScreenshot: SelectedUploadImage | null;
  referenceImages: SelectedUploadImage[];
  onPaymentScreenshotChange: (img: SelectedUploadImage | null) => void;
  onReferenceImagesChange: (imgs: SelectedUploadImage[]) => void;
  onFileError?: (msg: string | null) => void;
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_COMPRESSED_DIMENSION = 1024;

async function compressImageFile(file: File): Promise<SelectedUploadImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Each image must be under 10 MB.");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  // Resize/compress via canvas when possible so server payloads remain fast & lightweight
  const compressed = await new Promise<string>((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const scale = Math.min(
          1,
          MAX_COMPRESSED_DIMENSION / Math.max(img.width, img.height, 1),
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });

  return {
    id: `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: file.name,
    dataUrl: compressed,
  };
}

export function DirectUpiPanel({
  amountInr,
  pincode,
  customerName,
  paymentScreenshot,
  referenceImages,
  onPaymentScreenshotChange,
  onReferenceImagesChange,
  onFileError,
}: DirectUpiPanelProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedAmt, setCopiedAmt] = useState(false);
  const [readingPay, setReadingPay] = useState(false);
  const [readingRef, setReadingRef] = useState(false);

  const payInputRef = useRef<HTMLInputElement>(null);
  const refInputRef = useRef<HTMLInputElement>(null);

  const hasAmount = amountInr > 0;
  const pinValid = isValidPincode(pincode);
  const urls = useMemo(
    () => buildUpiUrls(amountInr, "Yarn Hook order"),
    [amountInr],
  );
  const captionPreview = useMemo(
    () => buildImageCaption(customerName || "Your name"),
    [customerName],
  );

  useEffect(() => {
    if (!hasAmount) {
      setQrDataUrl(null);
      return;
    }
    let active = true;
    QRCode.toDataURL(urls.upiUri, {
      width: 240,
      margin: 2,
      color: { dark: "#1e1712", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [hasAmount, urls.upiUri]);

  const copyText = async (value: string, target: "id" | "amt") => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    if (target === "id") {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else {
      setCopiedAmt(true);
      setTimeout(() => setCopiedAmt(false), 2000);
    }
  };

  const handlePayFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setReadingPay(true);
    onFileError?.(null);
    try {
      const processed = await compressImageFile(file);
      onPaymentScreenshotChange(processed);
    } catch (err) {
      onFileError?.(err instanceof Error ? err.message : "Could not load payment screenshot.");
    } finally {
      setReadingPay(false);
    }
  };

  const handleRefFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 3 - referenceImages.length);
    if (remainingSlots === 0) {
      onFileError?.("You can attach up to 3 yarn selection or reference pictures.");
      return;
    }
    setReadingRef(true);
    onFileError?.(null);
    try {
      const slice = files.slice(0, remainingSlots);
      const processed = await Promise.all(slice.map((file) => compressImageFile(file)));
      onReferenceImagesChange([...referenceImages, ...processed].slice(0, 3));
    } catch (err) {
      onFileError?.(err instanceof Error ? err.message : "Could not load reference picture.");
    } finally {
      setReadingRef(false);
    }
  };

  if (!hasAmount) {
    return (
      <div className="mt-4 rounded-2xl border border-dashed border-ring-blush/70 bg-desire-tint/25 p-4 text-center">
        <QrCode size={28} className="mx-auto text-crimson/70" aria-hidden />
        <p className="mt-2 text-xs font-medium text-ink-soft">
          Choose items to see your UPI payment QR and amount to pay.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4 rounded-2xl border border-line bg-ivory/70 p-4 sm:p-5">
      {!pinValid ? (
        <p className="rounded-xl border border-ring-blush/50 bg-desire-tint/40 px-3 py-2 text-center text-[11px] font-medium text-crimson">
          Enter your 6-digit pincode in Delivery details above before placing your order.
        </p>
      ) : null}

      {/* Amount heading */}
      <div className="text-center">
        <p className="text-sm text-ink-soft">
          Pay{" "}
          <strong className="font-mono text-base font-bold text-crimson">
            {formatINR(amountInr)}
          </strong>{" "}
          using any UPI app:
        </p>
        <p className="mt-0.5 text-[11px] text-muted">
          Payee: {UPI_PAYEE_NAME}
        </p>
      </div>

      {/* Dynamic scannable QR code */}
      <div className="mx-auto w-fit rounded-2xl border border-line bg-paper p-3 shadow-soft">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`UPI QR code to pay ${formatINR(amountInr)} to ${UPI_ID}`}
            title={urls.upiUri}
            width={220}
            height={220}
            className="h-[200px] w-[200px] rounded-xl sm:h-[220px] sm:w-[220px]"
          />
        ) : (
          <div className="grid h-[200px] w-[200px] place-items-center rounded-xl bg-oat/50 text-xs text-muted">
            Generating QR…
          </div>
        )}
      </div>
      <p className="text-center text-xs text-muted">
        Scan with any UPI app. The amount is filled in for you.
      </p>

      {/* Tap-to-copy UPI ID banner */}
      <button
        type="button"
        onClick={() => void copyText(UPI_ID, "id")}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-ring-blush/50 bg-desire-tint/60 px-3 py-2.5 text-center text-xs font-semibold text-crimson transition hover:bg-desire-tint"
      >
        {copiedId ? (
          <>
            <Check size={14} aria-hidden />
            <span>Copied: {UPI_ID}</span>
          </>
        ) : (
          <>
            <Copy size={14} aria-hidden />
            <span>
              UPI ID: <span className="font-mono">{UPI_ID}</span> (tap to copy)
            </span>
          </>
        )}
      </button>

      {/* Mobile UPI App Deep-Links */}
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
          <Smartphone size={13} aria-hidden />
          Paying from this phone? Tap your app:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Google Pay", href: urls.gpayUri },
            { label: "PhonePe", href: urls.phonepeUri },
            { label: "Paytm", href: urls.paytmUri },
            { label: "Other UPI app", href: urls.anyUri },
          ].map((app) => (
            <a
              key={app.label}
              href={app.href}
              className="flex h-11 items-center justify-center rounded-xl border border-ring-blush bg-paper px-3 text-xs font-bold text-crimson transition hover:border-crimson hover:bg-desire-tint/40"
            >
              {app.label}
            </a>
          ))}
        </div>
      </div>

      {/* Copy helper buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => void copyText(UPI_ID, "id")}
          className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-semibold text-ink transition hover:border-espresso/40 hover:bg-oat"
        >
          {copiedId ? <Check size={13} className="text-success" /> : <Copy size={13} />}
          {copiedId ? "Copied" : "Copy UPI ID"}
        </button>
        <button
          type="button"
          onClick={() => void copyText(String(Math.round(amountInr)), "amt")}
          className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-paper px-3 text-xs font-semibold text-ink transition hover:border-espresso/40 hover:bg-oat"
        >
          {copiedAmt ? <Check size={13} className="text-success" /> : <Copy size={13} />}
          {copiedAmt ? "Copied" : "Copy amount"}
        </button>
      </div>

      <p className="text-[11px] leading-relaxed text-muted">
        Apps not opening? Pay to the UPI ID shown above, or take a screenshot of the QR and
        choose &ldquo;Scan from gallery&rdquo; in your UPI app. Then upload the payment screenshot
        below.
      </p>

      {/* Payment Screenshot Upload (required) */}
      <div className="space-y-2 border-t border-line pt-4">
        <label className="block text-xs font-bold text-ink">
          Payment screenshot <span className="text-crimson">(required)</span>
        </label>
        <input
          ref={payInputRef}
          id="payfile"
          type="file"
          accept="image/*"
          onChange={(e) => void handlePayFile(e)}
          className="sr-only"
        />

        {paymentScreenshot ? (
          <div className="flex items-start gap-3 rounded-xl border border-line bg-paper p-2.5">
            <img
              src={paymentScreenshot.dataUrl}
              alt="Uploaded payment screenshot preview"
              className="h-24 w-auto max-w-[120px] rounded-lg border border-line object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">{paymentScreenshot.name}</p>
              <p className="mt-0.5 text-[11px] text-success">Screenshot attached</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => payInputRef.current?.click()}
                  className="cursor-pointer rounded-lg border border-line bg-ivory px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-oat"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onPaymentScreenshotChange(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold text-sale hover:bg-sale/10"
                >
                  <Trash2 size={11} aria-hidden />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => payInputRef.current?.click()}
            disabled={readingPay}
            className={cn(
              "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ring-blush bg-paper px-4 py-4 text-xs font-semibold text-crimson transition hover:bg-desire-tint/30 disabled:opacity-60",
            )}
          >
            <Upload size={15} aria-hidden />
            {readingPay ? "Loading screenshot…" : "Upload payment screenshot"}
          </button>
        )}
      </div>

      {/* Optional Reference Images Upload (up to 3) */}
      <div className="space-y-2 border-t border-line pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-1">
          <label className="text-xs font-bold text-ink">
            Pictures of your yarn selection or reference{" "}
            <span className="font-normal text-muted">(optional, up to 3)</span>
          </label>
          <span className="font-mono text-[10px] text-muted">{referenceImages.length}/3</span>
        </div>
        <input
          ref={refInputRef}
          id="reffile"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => void handleRefFiles(e)}
          className="sr-only"
        />

        {referenceImages.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {referenceImages.map((img) => (
              <div
                key={img.id}
                className="relative overflow-hidden rounded-xl border border-line bg-paper"
              >
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="h-28 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    onReferenceImagesChange(referenceImages.filter((item) => item.id !== img.id))
                  }
                  aria-label={`Remove ${img.name}`}
                  className="absolute right-1.5 top-1.5 grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-espresso/80 text-ivory hover:bg-sale"
                >
                  <Trash2 size={11} />
                </button>
                <p className="truncate border-t border-line bg-ivory px-2 py-1 text-[10px] font-medium text-ink-soft">
                  {captionPreview}
                </p>
              </div>
            ))}
          </div>
        ) : null}

        {referenceImages.length < 3 ? (
          <button
            type="button"
            onClick={() => refInputRef.current?.click()}
            disabled={readingRef}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-espresso/40 hover:text-ink disabled:opacity-60"
          >
            <ImagePlus size={14} aria-hidden />
            {readingRef ? "Adding picture…" : "Add reference pictures"}
          </button>
        ) : null}

        <p className="text-[11px] text-muted">
          Your name and today&apos;s date are added under each picture.
        </p>
      </div>
    </div>
  );
}
