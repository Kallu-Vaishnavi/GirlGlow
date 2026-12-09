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

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberSince: string;
  loggedIn: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  size: string;
  colour: string;
  quantity: number;
  unitPrice: number;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  status: 'Confirmed (Demo)' | 'Packed (Demo)' | 'Shipped (Demo)' | 'Delivered (Demo)';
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
