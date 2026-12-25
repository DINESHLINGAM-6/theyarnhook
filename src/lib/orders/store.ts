import fs from "node:fs/promises";
import path from "node:path";
import type { OrderRecord, PublicTrackedOrder } from "./types";
import { normalizeIndianMobile, normalizeOrderId } from "./validation";

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function readAllOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    console.error("[orders] Failed to read orders file:", err);
    return [];
  }
}

async function writeAllOrders(orders: OrderRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${ORDERS_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(orders, null, 2), "utf8");
  await fs.rename(tmpFile, ORDERS_FILE);
}

/**
 * Generates sequential daily Order ID matching the reference format: YHYYMMDD-XXX (e.g. YH261225-001).
 */
export function buildOrderIdForDate(existingOrders: OrderRecord[], date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const prefix = `YH${yy}${mm}${dd}-`;

  let maxSeq = 0;
  for (const order of existingOrders) {
    if (order.orderId.startsWith(prefix)) {
      const seq = Number(order.orderId.slice(prefix.length));
      if (Number.isInteger(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

export async function createOrderRecord(
  builder: (orderId: string) => OrderRecord,
): Promise<OrderRecord> {
  const existing = await readAllOrders();
  const orderId = buildOrderIdForDate(existing);
  const record = builder(orderId);
  existing.unshift(record);
  await writeAllOrders(existing);
  return record;
}

export function toPublicTrackedOrder(record: OrderRecord): PublicTrackedOrder {
  return {
    orderId: record.orderId,
    paymentId: record.paymentId,
    paymentMethod: record.paymentMethod,
    paymentLabel: record.paymentLabel,
    status: record.status,
    statusNote: record.statusNote,
    trackingNumber: record.trackingNumber,
    courierName: record.courierName,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    customerName: record.delivery.fullName,
    city: record.delivery.city,
    state: record.delivery.state,
    pincode: record.delivery.pincode,
    items: record.items,
    subtotal: record.subtotal,
    discount: record.discount,
    appliedCoupon: record.appliedCoupon,
    shipping: record.shipping,
    codFee: record.codFee,
    total: record.total,
    hasPaymentScreenshot: Boolean(record.paymentScreenshot),
    referenceImageCount: record.referenceImages?.length ?? 0,
    referenceCaptions: (record.referenceImages ?? []).map((img) => img.caption || img.name),
  };
}

export async function findOrderByIdAndMobile(
  rawOrderId: string,
  rawMobile: string,
): Promise<PublicTrackedOrder | null> {
  const orderId = normalizeOrderId(rawOrderId);
  const mobile = normalizeIndianMobile(rawMobile);
  const orders = await readAllOrders();
  const match = orders.find(
    (order) =>
      normalizeOrderId(order.orderId) === orderId &&
      normalizeIndianMobile(order.delivery.mobile) === mobile,
  );
  return match ? toPublicTrackedOrder(match) : null;
}
