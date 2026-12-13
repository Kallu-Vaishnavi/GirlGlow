export interface StorageWriteResult {
  ok: boolean;
  error?: string;
}

export function readStorage<T>(key: string, fallback: T, preferSession = false): T {
  try {
    const primary = preferSession ? window.sessionStorage : window.localStorage;
    const secondary = preferSession ? window.localStorage : window.sessionStorage;
    const raw = primary.getItem(key) ?? secondary.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(
  key: string,
  value: T,
  sessionOnly = false
): StorageWriteResult {
  try {
    const serialized = JSON.stringify(value);
    if (sessionOnly) {
      window.sessionStorage.setItem(key, serialized);
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, serialized);
      window.sessionStorage.removeItem(key);
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Browser storage unavailable or full.',
    };
  }
}

export const STORAGE_KEYS = {
  CART: 'girlglow_cart_v1',
  WISHLIST: 'girlglow_wishlist_v1',
  USER: 'girlglow_user_v2',
  ADDRESSES: 'girlglow_addresses_v2',
  ORDERS: 'girlglow_orders_v2',
  LEGACY_ORDERS: 'girlglow_orders_v1',
  RECENTLY_VIEWED: 'girlglow_recent_products_v1',
  RECENT_SEARCHES: 'girlglow_recent_searches_v1',
  COMPARE: 'girlglow_compare_v1',
  PRODUCT_OVERRIDES: 'girlglow_product_overrides_v1',
  CATEGORY_OVERRIDES: 'girlglow_category_overrides_v1',
  COUPONS_CUSTOM: 'girlglow_coupons_v1',
  ADMIN_LOGS: 'girlglow_admin_logs_v1',
  LOCALE: 'girlglow_locale_v1',
  INTRO_SEEN: 'girlglow_intro_seen_v1',
  NEWSLETTER: 'girlglow_newsletter_v1',
} as const;
