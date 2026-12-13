import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminActivityEntry,
  CartItem,
  CategoryInfo,
  CategoryOverride,
  CategorySlug,
  Coupon,
  LocaleConfig,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductOverride,
  SavedAddress,
  UserProfile,
} from '@/types';
import { CATEGORIES } from '@/data/categories';
import { COUPONS } from '@/data/coupons';
import { PRODUCTS } from '@/data/products';
import {
  computeCredentialDigest,
  normalizeEmail,
  readAdminSession,
  readSessionAccounts,
  saveSessionAccount,
  verifyAdminCredentials,
  writeAdminSession,
} from '@/utils/auth';
import {
  buildCartKey,
  calculateDiscountPercentage,
  toPaise,
  fromPaise,
} from '@/utils/format';
import { DEFAULT_LOCALE_CONFIG } from '@/utils/i18n';
import {
  canCustomerCancel,
  canCustomerReturn,
  createOrderRecord,
  loadOrdersWithMigration,
  NewOrderPayload,
} from '@/utils/orders';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

const DEFAULT_USER: UserProfile = {
  id: 'gg-member-01',
  name: 'Ananya Rao',
  email: 'ananya.rao@girlglow.in',
  phone: '+91 98450 21490',
  memberSince: 'March 2025',
  loggedIn: false,
  rememberSession: true,
};

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    fullName: 'Ananya Rao',
    phone: '+91 98450 21490',
    line1: '14 Indiranagar 2nd Stage, 12th Main Road',
    line2: 'Near HAL 2nd Stage Park',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Studio',
    fullName: 'Ananya Rao',
    phone: '+91 98450 21490',
    line1: 'Suite 402, Jubilee Hills Road No. 36',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500033',
    isDefault: false,
  },
];

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryInfo[];
  coupons: Coupon[];
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  recentSearches: string[];
  compareIds: string[];
  user: UserProfile;
  addresses: SavedAddress[];
  orders: OrderRecord[];
  adminLogs: AdminActivityEntry[];
  adminAuthenticated: boolean;
  localeConfig: LocaleConfig;
  cartCount: number;
  cartSubtotal: number;
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  toast: ToastMessage | null;
  setCartDrawerOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProduct: (product: Product | null) => void;
  showToast: (text: string, tone?: 'default' | 'success' | 'error') => void;
  addToCart: (product: Product, size: string, colour: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  isInWishlist: (productId: string) => boolean;
  moveWishlistToCart: (product: Product) => void;
  recordRecentlyViewed: (productId: string) => void;
  recordSearch: (term: string) => void;
  clearSearches: () => void;
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;
  placeOrder: (orderInput: NewOrderPayload) => { ok: boolean; order?: OrderRecord; error?: string };
  requestOrderCancellation: (orderId: string, reason: string) => { ok: boolean; error?: string };
  requestOrderReturn: (orderId: string, reason: string) => { ok: boolean; error?: string };
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  signIn: (email: string, password: string, rememberMe?: boolean) => AuthActionResult;
  registerAccount: (fullName: string, email: string, password: string) => AuthActionResult;
  signOut: () => void;
  adminSignIn: (email: string, password: string) => AuthActionResult;
  adminSignOut: () => void;
  adminUpdateOrder: (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }
  ) => { ok: boolean; error?: string };
  adminUpdateProduct: (productId: string, patch: ProductOverride) => void;
  adminResetProductOverride: (productId: string) => void;
  adminUpdateCategory: (slug: CategorySlug, patch: CategoryOverride) => void;
  adminToggleCoupon: (code: string) => void;
  adminAddCoupon: (coupon: Coupon) => { ok: boolean; error?: string };
  setLocaleConfig: (next: Partial<LocaleConfig>) => void;
  resetLocalStoreData: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productOverrides, setProductOverrides] = useState<Record<string, ProductOverride>>(() =>
    readStorage<Record<string, ProductOverride>>(STORAGE_KEYS.PRODUCT_OVERRIDES, {})
  );
  const [categoryOverrides, setCategoryOverrides] = useState<Record<string, CategoryOverride>>(() =>
    readStorage<Record<string, CategoryOverride>>(STORAGE_KEYS.CATEGORY_OVERRIDES, {})
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    readStorage<Coupon[]>(STORAGE_KEYS.COUPONS_CUSTOM, COUPONS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.RECENTLY_VIEWED, [])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.RECENT_SEARCHES, [])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.COMPARE, [])
  );
  const [user, setUser] = useState<UserProfile>(() =>
    readStorage<UserProfile>(STORAGE_KEYS.USER, DEFAULT_USER, true)
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.ADDRESSES, DEFAULT_ADDRESSES)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrdersWithMigration());
  const [adminLogs, setAdminLogs] = useState<AdminActivityEntry[]>(() =>
    readStorage<AdminActivityEntry[]>(STORAGE_KEYS.ADMIN_LOGS, [])
  );
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() =>
    readAdminSession()
  );
  const [localeConfig, setLocaleConfigState] = useState<LocaleConfig>(() =>
    readStorage<LocaleConfig>(STORAGE_KEYS.LOCALE, DEFAULT_LOCALE_CONFIG)
  );

  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLIST, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USER, user, user.rememberSession === false);
  }, [user]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.RECENTLY_VIEWED, recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.RECENT_SEARCHES, recentSearches);
  }, [recentSearches]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COMPARE, compareIds);
  }, [compareIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PRODUCT_OVERRIDES, productOverrides);
  }, [productOverrides]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CATEGORY_OVERRIDES, categoryOverrides);
  }, [categoryOverrides]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COUPONS_CUSTOM, coupons);
  }, [coupons]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADMIN_LOGS, adminLogs);
  }, [adminLogs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LOCALE, localeConfig);
  }, [localeConfig]);

  const products = useMemo<Product[]>(() => {
    return PRODUCTS.map((base) => {
      const ov = productOverrides[base.id];
      if (!ov) return base;
      const sellingPrice = ov.sellingPrice ?? base.sellingPrice;
      const originalPrice = ov.originalPrice ?? base.originalPrice;
      const stockCount = ov.stockCount ?? base.stockCount;
      const inStock = ov.inStock ?? stockCount > 0;
      return {
        ...base,
        ...ov,
        sellingPrice,
        originalPrice,
        stockCount,
        inStock,
        discountPercentage: calculateDiscountPercentage(originalPrice, sellingPrice),
      };
    });
  }, [productOverrides]);

  const categories = useMemo<CategoryInfo[]>(() => {
    return CATEGORIES.map((cat) => {
      const ov = categoryOverrides[cat.slug];
      return ov ? { ...cat, ...ov } : cat;
    });
  }, [categoryOverrides]);

  const logAdminAction = (action: string, target: string, detail: string) => {
    const entry: AdminActivityEntry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      action,
      target,
      detail,
    };
    setAdminLogs((prev) => [entry, ...prev].slice(0, 60));
  };

  const showToast = (text: string, tone: 'default' | 'success' | 'error' = 'default') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const addToCart = (
    product: Product,
    size: string,
    colour: string,
    quantity = 1,
    openDrawer = true
  ) => {
    if (!product.inStock) {
      showToast('This piece is currently out of stock.', 'error');
      return;
    }

    const chosenColour = colour || product.colours[0]?.name || 'Signature';
    const chosenSize = size || (product.sizes.length > 0 ? product.sizes[0] : 'One Size');
    const key = buildCartKey(product.id, chosenSize, chosenColour);

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          category: product.category,
          image: product.image,
          unitPrice: product.sellingPrice,
          originalPrice: product.originalPrice,
          size: chosenSize,
          colour: chosenColour,
          quantity: Math.min(10, Math.max(1, quantity)),
        },
      ];
    });

    showToast(`Added "${product.name}" to your bag.`, 'success');
    if (openDrawer) {
      setCartDrawerOpen(true);
    }
  };

  const updateCartQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(10, quantity) } : item
      )
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    showToast('Removed item from your shopping bag.');
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string, productName?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      showToast(
        exists
          ? `${productName ? `"${productName}"` : 'Item'} removed from wishlist.`
          : `${productName ? `"${productName}"` : 'Item'} saved to wishlist.`,
        exists ? 'default' : 'success'
      );
      return next;
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const moveWishlistToCart = (product: Product) => {
    const liveProduct = products.find((p) => p.id === product.id) || product;
    const defaultSize = liveProduct.sizes.length > 0 ? liveProduct.sizes[0] : 'One Size';
    const defaultColour = liveProduct.colours[0]?.name || 'Signature';
    addToCart(liveProduct, defaultSize, defaultColour, 1, true);
    if (liveProduct.inStock) {
      setWishlist((prev) => prev.filter((id) => id !== product.id));
    }
  };

  const recordRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 12));
  };

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
    );
  };

  const clearSearches = () => {
    setRecentSearches([]);
  };

  const toggleCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        showToast(`Removed "${product.name}" from comparison.`);
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 4) {
        showToast('You can compare up to 4 pieces at once.', 'error');
        return prev;
      }
      showToast(`Added "${product.name}" to comparison.`, 'success');
      return [...prev, product.id];
    });
  };

  const clearCompare = () => {
    setCompareIds([]);
  };

  const placeOrder = (
    orderInput: NewOrderPayload
  ): { ok: boolean; order?: OrderRecord; error?: string } => {
    if (!orderInput.items || orderInput.items.length === 0) {
      return { ok: false, error: 'Cannot place an order with an empty shopping bag.' };
    }
    const newOrder = createOrderRecord(orderInput);
    const nextOrders = [newOrder, ...orders];
    const writeRes = writeStorage(STORAGE_KEYS.ORDERS, nextOrders);
    if (!writeRes.ok) {
      return {
        ok: false,
        error: writeRes.error || 'Could not save your order to browser storage.',
      };
    }
    setOrders(nextOrders);
    setCart([]);
    return { ok: true, order: newOrder };
  };

  const requestOrderCancellation = (
    orderId: string,
    reason: string
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { ok: false, error: 'Order not found.' };
    if (!canCustomerCancel(target.status)) {
      return { ok: false, error: 'This order stage can no longer be cancelled directly.' };
    }
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Cancelled',
              paymentStatus: o.paymentStatus === 'Verified' ? 'Cancelled' : 'Cancelled',
              cancellationReason: reason.trim() || 'Cancelled by customer',
              trackingEvents: [
                ...o.trackingEvents,
                {
                  id: `evt-${Date.now()}`,
                  status: 'Cancelled',
                  timestamp: now,
                  note: reason.trim() || 'Cancellation requested by customer.',
                  actor: 'Customer',
                },
              ],
            }
          : o
      )
    );
    showToast(`Order ${orderId} has been cancelled.`, 'success');
    return { ok: true };
  };

  const requestOrderReturn = (
    orderId: string,
    reason: string
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { ok: false, error: 'Order not found.' };
    if (!canCustomerReturn(target.status)) {
      return { ok: false, error: 'Returns are available only for delivered orders.' };
    }
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnReason: reason.trim() || 'Return requested by customer',
              trackingEvents: [
                ...o.trackingEvents,
                {
                  id: `evt-${Date.now()}`,
                  status: 'Return Requested',
                  timestamp: now,
                  note: reason.trim() || 'Return request submitted by customer.',
                  actor: 'Customer',
                },
              ],
            }
          : o
      )
    );
    showToast(`Return request submitted for order ${orderId}.`, 'success');
    return { ok: true };
  };

  const addAddress = (address: Omit<SavedAddress, 'id'>) => {
    const newAddr: SavedAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => {
      const normalized = address.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newAddr, ...normalized];
    });
    showToast('Saved new delivery address.', 'success');
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.');
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Updated default delivery address.', 'success');
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
    showToast('Profile details updated.', 'success');
  };

  const signIn = (email: string, password: string, rememberMe = true): AuthActionResult => {
    const cleanEmail = normalizeEmail(email);
    const accounts = readSessionAccounts();
    const matched = accounts.find((acc) => normalizeEmail(acc.email) === cleanEmail);
    if (!matched) {
      return { ok: false, error: 'Your email or password is incorrect.' };
    }
    const candidateDigest = computeCredentialDigest(cleanEmail, password);
    if (matched.digest !== candidateDigest) {
      return { ok: false, error: 'Your email or password is incorrect.' };
    }
    setUser((prev) => ({
      ...prev,
      name: matched.name,
      email: matched.email,
      memberSince: matched.memberSince,
      loggedIn: true,
      rememberSession: rememberMe,
    }));
    showToast(`Welcome back, ${matched.name}.`, 'success');
    return { ok: true };
  };

  const registerAccount = (
    fullName: string,
    email: string,
    password: string
  ): AuthActionResult => {
    const cleanName = fullName.trim();
    const cleanEmail = normalizeEmail(email);
    const existing = readSessionAccounts();
    if (existing.some((acc) => normalizeEmail(acc.email) === cleanEmail)) {
      return {
        ok: false,
        error: 'An account with this email already exists in this session. Please sign in.',
      };
    }
    const nowLabel = new Date().toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
    saveSessionAccount({
      name: cleanName,
      email: cleanEmail,
      digest: computeCredentialDigest(cleanEmail, password),
      memberSince: nowLabel,
    });
    setUser({
      id: `gg-member-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      phone: '',
      memberSince: nowLabel,
      loggedIn: true,
      rememberSession: true,
    });
    showToast(`Account created for ${cleanName}.`, 'success');
    return { ok: true };
  };

  const signOut = () => {
    setUser((prev) => ({
      ...prev,
      loggedIn: false,
    }));
    showToast('Signed out of your GirlGlow account.');
  };

  const adminSignIn = (email: string, password: string): AuthActionResult => {
    if (!verifyAdminCredentials(email, password)) {
      return { ok: false, error: 'Invalid merchandising administrator credentials.' };
    }
    writeAdminSession(true);
    setAdminAuthenticated(true);
    logAdminAction('Admin Sign In', email.trim(), 'Local session authenticated.');
    showToast('Signed in to GirlGlow Merchandising Suite.', 'success');
    return { ok: true };
  };

  const adminSignOut = () => {
    writeAdminSession(false);
    setAdminAuthenticated(false);
    showToast('Signed out of Admin workspace.');
  };

  const adminUpdateOrder = (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; note?: string }
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { ok: false, error: 'Order record not found.' };

    const nextStatus = patch.status ?? target.status;
    const nextPayment = patch.paymentStatus ?? target.paymentStatus;
    const now = new Date().toISOString();
    const shouldAppendEvent =
      nextStatus !== target.status || Boolean(patch.note?.trim());

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              paymentStatus: nextPayment,
              trackingEvents: shouldAppendEvent
                ? [
                    ...o.trackingEvents,
                    {
                      id: `evt-${Date.now()}`,
                      status: nextStatus,
                      timestamp: now,
                      note:
                        patch.note?.trim() ||
                        `Status updated to ${nextStatus} (${nextPayment}).`,
                      actor: 'Admin',
                    },
                  ]
                : o.trackingEvents,
            }
          : o
      )
    );
    logAdminAction(
      'Order Updated',
      orderId,
      `Status: ${nextStatus} · Payment: ${nextPayment}`
    );
    showToast(`Order ${orderId} updated.`, 'success');
    return { ok: true };
  };

  const adminUpdateProduct = (productId: string, patch: ProductOverride) => {
    setProductOverrides((prev) => ({
      ...prev,
      [productId]: { ...(prev[productId] || {}), ...patch },
    }));
    logAdminAction(
      'Product Updated',
      productId,
      `Edited catalogue fields (${Object.keys(patch).join(', ')})`
    );
    showToast(`Updated product ${productId}.`, 'success');
  };

  const adminResetProductOverride = (productId: string) => {
    setProductOverrides((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    logAdminAction('Product Restored', productId, 'Restored base catalogue values.');
    showToast(`Restored base data for ${productId}.`);
  };

  const adminUpdateCategory = (slug: CategorySlug, patch: CategoryOverride) => {
    setCategoryOverrides((prev) => ({
      ...prev,
      [slug]: { ...(prev[slug] || {}), ...patch },
    }));
    logAdminAction('Category Updated', slug, 'Updated category editorial metadata.');
    showToast(`Updated category "${slug}".`, 'success');
  };

  const adminToggleCoupon = (code: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: c.active === false } : c))
    );
    logAdminAction('Coupon Toggled', code, 'Updated active status.');
    showToast(`Updated status for ${code}.`);
  };

  const adminAddCoupon = (coupon: Coupon): { ok: boolean; error?: string } => {
    const cleanCode = coupon.code.trim().toUpperCase();
    if (!cleanCode) return { ok: false, error: 'Coupon code is required.' };
    if (coupons.some((c) => c.code === cleanCode)) {
      return { ok: false, error: `Coupon ${cleanCode} already exists.` };
    }
    setCoupons((prev) => [{ ...coupon, code: cleanCode, active: true }, ...prev]);
    logAdminAction('Coupon Created', cleanCode, coupon.description);
    showToast(`Created promo code ${cleanCode}.`, 'success');
    return { ok: true };
  };

  const setLocaleConfig = (next: Partial<LocaleConfig>) => {
    setLocaleConfigState((prev) => ({ ...prev, ...next }));
    showToast('Store preferences updated.', 'success');
  };

  const resetLocalStoreData = () => {
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setRecentlyViewed([]);
    setRecentSearches([]);
    setCompareIds([]);
    setProductOverrides({});
    setCategoryOverrides({});
    setCoupons(COUPONS);
    setAdminLogs([]);
    showToast('Local storefront data has been reset.', 'success');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    const paise = cart.reduce(
      (sum, item) => sum + toPaise(item.unitPrice) * item.quantity,
      0
    );
    return fromPaise(paise);
  }, [cart]);

  const value: StoreContextValue = {
    products,
    categories,
    coupons,
    cart,
    wishlist,
    recentlyViewed,
    recentSearches,
    compareIds,
    user,
    addresses,
    orders,
    adminLogs,
    adminAuthenticated,
    localeConfig,
    cartCount,
    cartSubtotal,
    isCartDrawerOpen,
    isSearchOpen,
    quickViewProduct,
    toast,
    setCartDrawerOpen,
    setSearchOpen,
    setQuickViewProduct,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
    moveWishlistToCart,
    recordRecentlyViewed,
    recordSearch,
    clearSearches,
    toggleCompare,
    clearCompare,
    placeOrder,
    requestOrderCancellation,
    requestOrderReturn,
    addAddress,
    removeAddress,
    setDefaultAddress,
    updateUserProfile,
    signIn,
    registerAccount,
    signOut,
    adminSignIn,
    adminSignOut,
    adminUpdateOrder,
    adminUpdateProduct,
    adminResetProductOverride,
    adminUpdateCategory,
    adminToggleCoupon,
    adminAddCoupon,
    setLocaleConfig,
    resetLocalStoreData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
