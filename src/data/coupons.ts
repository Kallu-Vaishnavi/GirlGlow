import { Coupon } from '@/types';

export const COUPONS: Coupon[] = [
  {
    code: 'GLOW10',
    description: '10% off on orders above ₹1,499 (Welcome Offer)',
    discountType: 'percentage',
    value: 10,
    minOrder: 1499,
    maxDiscount: 2000,
    active: true,
  },
  {
    code: 'STORY15',
    description: '15% off on orders above ₹3,999 (Editorial Curated Offer)',
    discountType: 'percentage',
    value: 15,
    minOrder: 3999,
    maxDiscount: 3500,
    active: true,
  },
  {
    code: 'FIRST500',
    description: 'Flat ₹500 off on orders above ₹2,999',
    discountType: 'flat',
    value: 500,
    minOrder: 2999,
    active: true,
  },
];

export interface CouponResult {
  valid: boolean;
  coupon?: Coupon;
  discountAmount: number;
  message: string;
}

export function validateCoupon(
  rawCode: string,
  subtotal: number,
  couponsPool: Coupon[] = COUPONS
): CouponResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountAmount: 0, message: 'Please enter a coupon code.' };
  }

  const coupon = couponsPool.find((c) => c.code === code && c.active !== false);
  if (!coupon) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Coupon "${code}" is not valid or currently inactive. Try GLOW10.`,
    };
  }

  if (subtotal < coupon.minOrder) {
    return {
      valid: false,
      discountAmount: 0,
      message: `${coupon.code} requires a minimum bag total of ₹${coupon.minOrder.toLocaleString('en-IN')}.`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  } else {
    discountAmount = Math.min(coupon.value, subtotal);
  }

  return {
    valid: true,
    coupon,
    discountAmount,
    message: `${coupon.code} applied — you saved ₹${discountAmount.toLocaleString('en-IN')}!`,
  };
}
