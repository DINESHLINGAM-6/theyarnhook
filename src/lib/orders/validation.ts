export const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || "ummeksaqqaf@okhdfcbank";
export const UPI_PAYEE_NAME = process.env.NEXT_PUBLIC_UPI_PAYEE_NAME || "The Yarn Hook";

export const ORDER_ID_REGEX = /^YH\d{6}-\d{3}$/;

export function normalizeOrderId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidOrderId(raw: string): boolean {
  return ORDER_ID_REGEX.test(normalizeOrderId(raw));
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  return /^\d{10}$/.test(normalizeIndianMobile(raw));
}

export function normalizePincode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 6);
}

export function isValidPincode(raw: string): boolean {
  return /^\d{6}$/.test(raw.trim());
}

export interface DeliveryValidationInput {
  fullName: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

/**
 * Sequential client & server validation matching the reference site's exact messages.
 */
export function validateDeliveryDetails(input: DeliveryValidationInput): string | null {
  if (!input.fullName.trim()) {
    return "Please enter your name.";
  }
  if (!isValidIndianMobile(input.mobile)) {
    return "Please enter a 10-digit mobile number.";
  }
  if (!input.address.trim()) {
    return "Please enter your full address.";
  }
  if (!input.city.trim()) {
    return "Please enter your city.";
  }
  if (!input.state.trim()) {
    return "Please choose your state.";
  }
  if (!isValidPincode(input.pincode)) {
    return "Please enter your 6-digit pincode.";
  }
  return null;
}

export function buildUpiUrls(amountInr: number, note = "Yarn Hook order") {
  const formattedAmount = Math.max(0, Math.round(amountInr)).toFixed(2);
  const encodedName = encodeURIComponent(UPI_PAYEE_NAME);
  const encodedNote = encodeURIComponent(note);
  const query = `pa=${encodeURIComponent(UPI_ID)}&pn=${encodedName}&am=${formattedAmount}&cu=INR&tn=${encodedNote}`;

  return {
    upiUri: `upi://pay?${query}`,
    gpayUri: `gpay://upi/pay?${query}`,
    phonepeUri: `phonepe://pay?${query}`,
    paytmUri: `paytmmp://pay?${query}`,
    anyUri: `upi://pay?${query}`,
  };
}

/**
 * Fast offline fallback mapping for Indian PIN code prefixes to State (and major metro city hints).
 */
export function inferLocationFromPincodePrefix(
  pin: string,
): { state: string; city?: string } | null {
  if (!isValidPincode(pin)) return null;

  const p3 = pin.slice(0, 3);
  const p2 = pin.slice(0, 2);

  // Common major city exact 3-digit prefixes
  const cityHints: Record<string, { state: string; city: string }> = {
    "110": { state: "Delhi", city: "New Delhi" },
    "400": { state: "Maharashtra", city: "Mumbai" },
    "411": { state: "Maharashtra", city: "Pune" },
    "500": { state: "Telangana", city: "Hyderabad" },
    "560": { state: "Karnataka", city: "Bengaluru" },
    "600": { state: "Tamil Nadu", city: "Chennai" },
    "641": { state: "Tamil Nadu", city: "Coimbatore" },
    "625": { state: "Tamil Nadu", city: "Madurai" },
    "682": { state: "Kerala", city: "Kochi" },
    "695": { state: "Kerala", city: "Thiruvananthapuram" },
    "700": { state: "West Bengal", city: "Kolkata" },
    "302": { state: "Rajasthan", city: "Jaipur" },
    "380": { state: "Gujarat", city: "Ahmedabad" },
    "395": { state: "Gujarat", city: "Surat" },
    "226": { state: "Uttar Pradesh", city: "Lucknow" },
    "160": { state: "Chandigarh", city: "Chandigarh" },
    "403": { state: "Goa", city: "Panaji" },
    "605": { state: "Puducherry", city: "Puducherry" },
  };
  if (cityHints[p3]) return cityHints[p3];

  const prefixNum = Number(p2);
  if (prefixNum === 11) return { state: "Delhi" };
  if (prefixNum >= 12 && prefixNum <= 13) return { state: "Haryana" };
  if (prefixNum >= 14 && prefixNum <= 15) return { state: "Punjab" };
  if (prefixNum === 16) return { state: "Chandigarh" };
  if (prefixNum === 17) return { state: "Himachal Pradesh" };
  if (prefixNum >= 18 && prefixNum <= 19) return { state: "Jammu and Kashmir" };
  if (prefixNum >= 20 && prefixNum <= 28) return { state: "Uttar Pradesh" };
  if (prefixNum >= 30 && prefixNum <= 34) return { state: "Rajasthan" };
  if (prefixNum >= 36 && prefixNum <= 39) return { state: "Gujarat" };
  if (prefixNum >= 40 && prefixNum <= 44) return { state: "Maharashtra" };
  if (prefixNum >= 45 && prefixNum <= 48) return { state: "Madhya Pradesh" };
  if (prefixNum === 49) return { state: "Chhattisgarh" };
  if (prefixNum === 50) return { state: "Telangana" };
  if (prefixNum >= 51 && prefixNum <= 53) return { state: "Andhra Pradesh" };
  if (prefixNum >= 56 && prefixNum <= 59) return { state: "Karnataka" };
  if (prefixNum >= 60 && prefixNum <= 66) return { state: "Tamil Nadu" };
  if (prefixNum >= 67 && prefixNum <= 69) return { state: "Kerala" };
  if (prefixNum >= 70 && prefixNum <= 74) return { state: "West Bengal" };
  if (prefixNum >= 75 && prefixNum <= 77) return { state: "Odisha" };
  if (prefixNum === 78) return { state: "Assam" };
  if (prefixNum >= 80 && prefixNum <= 85) return { state: "Bihar" };

  return null;
}

export function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatOrderDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildImageCaption(customerName: string, isoDate = new Date().toISOString()): string {
  const cleanName = customerName.trim() || "Customer";
  return `${cleanName} · ${formatOrderDate(isoDate)}`;
}
