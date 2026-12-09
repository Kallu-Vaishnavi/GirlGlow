export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export const STORAGE_KEYS = {
  CART: 'girlglow_cart_v1',
  WISHLIST: 'girlglow_wishlist_v1',
  USER: 'girlglow_user_v1',
  ADDRESSES: 'girlglow_addresses_v1',
  ORDERS: 'girlglow_orders_v1',
  INTRO_SEEN: 'girlglow_intro_seen_v1',
  NEWSLETTER: 'girlglow_newsletter_v1',
} as const;
