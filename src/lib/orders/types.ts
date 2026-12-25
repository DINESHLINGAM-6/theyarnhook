export type OrderStatus =
  | "placed"
  | "payment_review"
  | "packed"
  | "shipped"
  | "delivered";

export type OrderPaymentMethod = "direct-upi";

export interface OrderDeliveryDetails {
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderLineItem {
  key: string;
  productId: string;
  colourId: string;
  name: string;
  slug: string;
  code: string;
  colourName: string;
  hex: string;
  image: string;
  weightLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderImageAttachment {
  id: string;
  name: string;
  dataUrl: string;
  caption?: string;
  uploadedAt: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp?: string;
}

export interface OrderRecord {
  orderId: string;
  paymentId: string;
  paymentMethod: OrderPaymentMethod;
  paymentMode: "direct-upi";
  paymentLabel: string;
  status: OrderStatus;
  statusNote: string;
  trackingNumber?: string;
  courierName?: string;
  createdAt: string;
  updatedAt: string;
  delivery: OrderDeliveryDetails;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  shipping: number;
  codFee: number;
  total: number;
  paymentScreenshot?: OrderImageAttachment;
  referenceImages?: OrderImageAttachment[];
}

export interface PublicTrackedOrder {
  orderId: string;
  paymentId: string;
  paymentMethod: OrderPaymentMethod;
  paymentLabel: string;
  status: OrderStatus;
  statusNote: string;
  trackingNumber?: string;
  courierName?: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  shipping: number;
  codFee: number;
  total: number;
  hasPaymentScreenshot: boolean;
  referenceImageCount: number;
  referenceCaptions: string[];
}

export const ORDER_STATUS_STEPS: Array<{
  status: OrderStatus;
  label: string;
  description: string;
}> = [
  {
    status: "placed",
    label: "Order placed",
    description: "We received your yarn order and locked your shade codes.",
  },
  {
    status: "payment_review",
    label: "Payment verification",
    description: "Verifying your UPI screenshot or payment confirmation.",
  },
  {
    status: "packed",
    label: "Packed",
    description: "Hand-packed and weighed at the studio for dispatch.",
  },
  {
    status: "shipped",
    label: "Shipped",
    description: "Handed over to Speed Post / courier with tracking.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Delivered to your shipping address.",
  },
];

export function getStatusIndex(status: OrderStatus): number {
  const index = ORDER_STATUS_STEPS.findIndex((step) => step.status === status);
  return index >= 0 ? index : 0;
}
