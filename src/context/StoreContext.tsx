import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  DemoOrder,
  DemoUser,
  Product,
  SavedAddress,
} from '@/types';
import { buildCartKey } from '@/utils/format';
import { readStorage, STORAGE_KEYS, writeStorage } from '@/utils/storage';

const DEFAULT_USER: DemoUser = {
  id: 'gg-demo-user-01',
  name: 'Ananya Rao (Demo)',
  email: 'ananya.demo@example.com',
  phone: '+91 90000 00001',
  memberSince: 'March 2025',
  loggedIn: true,
};

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home (Demo)',
    fullName: 'Ananya Rao (Demo)',
    phone: '+91 90000 00001',
    line1: 'Demo Residence 14, Sample Garden Lane',
    line2: 'Demo Area Placeholder',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Studio (Demo)',
    fullName: 'Ananya Rao (Demo)',
    phone: '+91 90000 00001',
    line1: 'Demo Studio 402, Sample Avenue',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500001',
    isDefault: false,
  },
];

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  user: DemoUser;
  addresses: SavedAddress[];
  orders: DemoOrder[];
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
  placeDemoOrder: (
    orderInput: Omit<DemoOrder, 'id' | 'createdAt' | 'status'>
  ) => DemoOrder;
  addAddress: (address: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateUserProfile: (patch: Partial<DemoUser>) => void;
  toggleLoginDemo: (loggedIn: boolean, name?: string, email?: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [user, setUser] = useState<DemoUser>(() =>
    readStorage<DemoUser>(STORAGE_KEYS.USER, DEFAULT_USER)
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readStorage<SavedAddress[]>(STORAGE_KEYS.ADDRESSES, DEFAULT_ADDRESSES)
  );
  const [orders, setOrders] = useState<DemoOrder[]>(() =>
    readStorage<DemoOrder[]>(STORAGE_KEYS.ORDERS, [])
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
    writeStorage(STORAGE_KEYS.USER, user);
  }, [user]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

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
    const defaultSize = product.sizes.length > 0 ? product.sizes[0] : 'One Size';
    const defaultColour = product.colours[0]?.name || 'Signature';
    addToCart(product, defaultSize, defaultColour, 1, true);
    setWishlist((prev) => prev.filter((id) => id !== product.id));
  };

  const placeDemoOrder = (
    orderInput: Omit<DemoOrder, 'id' | 'createdAt' | 'status'>
  ): DemoOrder => {
    const newOrder: DemoOrder = {
      ...orderInput,
      id: `GG-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed (Demo)',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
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

  const updateUserProfile = (patch: Partial<DemoUser>) => {
    setUser((prev) => ({ ...prev, ...patch }));
    showToast('Demo profile updated.', 'success');
  };

  const toggleLoginDemo = (loggedIn: boolean, name?: string, email?: string) => {
    setUser((prev) => ({
      ...prev,
      loggedIn,
      name: name ?? prev.name,
      email: email ?? prev.email,
    }));
    showToast(loggedIn ? 'Signed in to demo account.' : 'Signed out of demo account.');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    cart,
    wishlist,
    user,
    addresses,
    orders,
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
    placeDemoOrder,
    addAddress,
    removeAddress,
    setDefaultAddress,
    updateUserProfile,
    toggleLoginDemo,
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
