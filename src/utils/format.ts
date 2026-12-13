export const FREE_SHIPPING_THRESHOLD_INR = 2999;
export const STANDARD_SHIPPING_FEE_INR = 149;

export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

export function calculateTotalsInPaise(
  items: Array<{ unitPrice: number; quantity: number }>,
  discountRupees = 0
): {
  subtotalRupees: number;
  discountRupees: number;
  shippingFeeRupees: number;
  totalRupees: number;
} {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + toPaise(item.unitPrice) * Math.max(1, item.quantity),
    0
  );
  const discountPaise = Math.min(subtotalPaise, Math.max(0, toPaise(discountRupees)));
  const afterDiscountPaise = subtotalPaise - discountPaise;
  const thresholdPaise = toPaise(FREE_SHIPPING_THRESHOLD_INR);
  const shippingPaise =
    afterDiscountPaise === 0 || afterDiscountPaise >= thresholdPaise
      ? 0
      : toPaise(STANDARD_SHIPPING_FEE_INR);
  const totalPaise = afterDiscountPaise + shippingPaise;

  return {
    subtotalRupees: fromPaise(subtotalPaise),
    discountRupees: fromPaise(discountPaise),
    shippingFeeRupees: fromPaise(shippingPaise),
    totalRupees: fromPaise(totalPaise),
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateDiscountPercentage(originalPrice: number, sellingPrice: number): number {
  if (originalPrice <= 0 || sellingPrice >= originalPrice) {
    return 0;
  }
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildCartKey(productId: string, size: string, colour: string): string {
  return `${productId}__${size || 'ONE'}__${colour.toLowerCase()}`;
}

export function isValidIndianPhone(raw: string): boolean {
  const normalized = raw.replace(/[\s-]/g, '');
  return /^(?:\+91|91|0)?[6-9]\d{9}$/.test(normalized);
}

export function isValidIndianPincode(raw: string): boolean {
  return /^[1-9]\d{5}$/.test(raw.trim());
}
