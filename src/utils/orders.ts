import { OrderRecord, OrderStatus, PaymentStatus, TrackingEvent } from '@/types';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

export const ORDER_SCHEMA_VERSION = 2;

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Delivery Failed',
  'Return Requested',
  'Return Approved',
  'Returned',
];

export const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  'COD Payable',
  'Pending Verification (Simulated)',
  'Verified',
  'Failed',
  'Cancelled',
];

export function normalizeLegacyOrder(raw: Partial<OrderRecord>): OrderRecord | null {
  if (!raw || !raw.id || !Array.isArray(raw.items)) return null;
  const createdAt = raw.createdAt || new Date().toISOString();
  const status: OrderStatus =
    raw.status && ALL_ORDER_STATUSES.includes(raw.status) ? raw.status : 'Confirmed';
  const isCod = (raw.paymentMethod || '').toLowerCase().includes('cash on delivery');
  const paymentStatus: PaymentStatus =
    raw.paymentStatus && ALL_PAYMENT_STATUSES.includes(raw.paymentStatus)
      ? raw.paymentStatus
      : isCod
      ? 'COD Payable'
      : 'Pending Verification (Simulated)';

  const trackingEvents: TrackingEvent[] =
    Array.isArray(raw.trackingEvents) && raw.trackingEvents.length > 0
      ? raw.trackingEvents
      : [
          {
            id: `evt-${createdAt}`,
            status,
            timestamp: createdAt,
            note: isCod
              ? 'Order placed under Cash on Delivery.'
              : 'Order recorded in local storefront preview.',
            actor: 'System',
          },
        ];

  return {
    id: raw.id,
    schemaVersion: ORDER_SCHEMA_VERSION,
    createdAt,
    status,
    paymentStatus,
    items: raw.items,
    subtotal: Number(raw.subtotal) || 0,
    couponCode: raw.couponCode,
    couponDiscount: Number(raw.couponDiscount) || 0,
    shippingFee: Number(raw.shippingFee) || 0,
    totalPayable: Number(raw.totalPayable) || 0,
    customerName: raw.customerName || 'GirlGlow Guest',
    customerEmail: raw.customerEmail || '',
    shippingAddress: raw.shippingAddress || {
      label: 'Delivery',
      fullName: raw.customerName || 'GirlGlow Guest',
      phone: '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
    },
    paymentMethod: raw.paymentMethod || 'Cash on Delivery (COD)',
    trackingEvents,
    cancellationReason: raw.cancellationReason,
    returnReason: raw.returnReason,
  };
}

export function loadOrdersWithMigration(): OrderRecord[] {
  const v2Raw = readStorage<Partial<OrderRecord>[]>(STORAGE_KEYS.ORDERS, []);
  if (Array.isArray(v2Raw) && v2Raw.length > 0) {
    return v2Raw
      .map(normalizeLegacyOrder)
      .filter((o): o is OrderRecord => Boolean(o));
  }
  const legacyRaw = readStorage<Partial<OrderRecord>[]>(STORAGE_KEYS.LEGACY_ORDERS, []);
  if (Array.isArray(legacyRaw) && legacyRaw.length > 0) {
    const migrated = legacyRaw
      .map(normalizeLegacyOrder)
      .filter((o): o is OrderRecord => Boolean(o));
    writeStorage(STORAGE_KEYS.ORDERS, migrated);
    return migrated;
  }
  return [];
}

export type NewOrderPayload = Omit<
  OrderRecord,
  'id' | 'createdAt' | 'status' | 'paymentStatus' | 'trackingEvents' | 'schemaVersion'
> & {
  initialStatus?: OrderStatus;
  initialPaymentStatus?: PaymentStatus;
};

export function createOrderRecord(payload: NewOrderPayload): OrderRecord {
  const now = new Date().toISOString();
  const isCod = payload.paymentMethod.toLowerCase().includes('cash on delivery');
  const status: OrderStatus =
    payload.initialStatus || (isCod ? 'Confirmed' : 'Placed');
  const paymentStatus: PaymentStatus =
    payload.initialPaymentStatus ||
    (isCod ? 'COD Payable' : 'Pending Verification (Simulated)');

  return {
    id: `GG-${Math.floor(100000 + Math.random() * 900000)}`,
    schemaVersion: ORDER_SCHEMA_VERSION,
    createdAt: now,
    status,
    paymentStatus,
    items: payload.items.map((item) => ({ ...item })),
    subtotal: payload.subtotal,
    couponCode: payload.couponCode,
    couponDiscount: payload.couponDiscount,
    shippingFee: payload.shippingFee,
    totalPayable: payload.totalPayable,
    customerName: payload.customerName,
    customerEmail: payload.customerEmail,
    shippingAddress: { ...payload.shippingAddress },
    paymentMethod: payload.paymentMethod,
    trackingEvents: [
      {
        id: `evt-${Date.now()}-1`,
        status: 'Placed',
        timestamp: now,
        note: isCod
          ? 'Order submitted with Cash on Delivery selected.'
          : 'Order submitted via frontend preview checkout (no payment charged).',
        actor: 'System',
      },
      ...(status !== 'Placed'
        ? [
            {
              id: `evt-${Date.now()}-2`,
              status,
              timestamp: now,
              note: 'Cash on Delivery order confirmed locally.',
              actor: 'System' as const,
            },
          ]
        : []),
    ],
  };
}

export function canCustomerCancel(status: OrderStatus): boolean {
  return (
    status === 'Placed' ||
    status === 'Confirmed' ||
    status === 'Processing' ||
    status === 'Packed'
  );
}

export function canCustomerReturn(status: OrderStatus): boolean {
  return status === 'Delivered';
}
