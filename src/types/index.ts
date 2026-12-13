export type CategorySlug =
  | 'western-wear'
  | 'ethnic-wear'
  | 'dresses'
  | 'tops'
  | 'denim'
  | 'accessories';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  bannerImage: string;
  cardImage: string;
  subcategories: string[];
  accentTone: 'champagne' | 'blush' | 'lavender' | 'sage' | 'walnut';
}

export interface CategoryOverride {
  tagline?: string;
  description?: string;
}

export interface ProductColour {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategorySlug;
  subcategory: string;
  style: string;
  description: string;
  fabricCare: string;
  fitNotes: string;
  sellingPrice: number;
  originalPrice: number;
  discountPercentage: number;
  sizes: string[];
  colours: ProductColour[];
  image: string;
  gallery: string[];
  imageIsRepresentative: boolean;
  imageNote?: string;
  inStock: boolean;
  stockCount: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  trending: boolean;
}

export interface ProductOverride {
  name?: string;
  sellingPrice?: number;
  originalPrice?: number;
  inStock?: boolean;
  stockCount?: number;
  description?: string;
}

export interface CartItem {
  key: string; // productId + size + colour
  productId: string;
  name: string;
  category: CategorySlug;
  image: string;
  unitPrice: number;
  originalPrice: number;
  size: string;
  colour: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  active?: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberSince: string;
  loggedIn: boolean;
  rememberSession?: boolean;
}

export type DemoUser = UserProfile;

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  size: string;
  colour: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Delivery Failed'
  | 'Return Requested'
  | 'Return Approved'
  | 'Returned';

export type PaymentStatus =
  | 'COD Payable'
  | 'Pending Verification (Simulated)'
  | 'Verified'
  | 'Failed'
  | 'Cancelled';

export interface TrackingEvent {
  id: string;
  status: OrderStatus;
  timestamp: string;
  note: string;
  actor: 'System' | 'Customer' | 'Admin';
}

export interface OrderRecord {
  id: string;
  schemaVersion: number;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  couponCode?: string;
  couponDiscount: number;
  shippingFee: number;
  totalPayable: number;
  customerName: string;
  customerEmail: string;
  shippingAddress: Omit<SavedAddress, 'id' | 'isDefault'>;
  paymentMethod: string;
  trackingEvents: TrackingEvent[];
  cancellationReason?: string;
  returnReason?: string;
}

export type DemoOrder = OrderRecord;

export interface AdminActivityEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  detail: string;
}

export interface LocaleConfig {
  language: 'en' | 'hi';
  region: 'IN';
  currency: 'INR';
  measurementUnit: 'inches' | 'cm';
}

export type SortOption =
  | 'recommended'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'discount-desc'
  | 'rating-desc';

export interface FilterState {
  search: string;
  subcategory: string;
  sizes: string[];
  colours: string[];
  styles: string[];
  priceRange: [number, number];
  inStockOnly: boolean;
  minDiscount: number;
  sortBy: SortOption;
}
