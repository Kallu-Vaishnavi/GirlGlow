import { LocaleConfig } from '@/types';

export const DEFAULT_LOCALE_CONFIG: LocaleConfig = {
  language: 'en',
  region: 'IN',
  currency: 'INR',
  measurementUnit: 'inches',
};

const TRANSLATIONS: Record<'en' | 'hi', Record<string, string>> = {
  en: {
    brand: 'GIRLGLOW',
    tagline: 'Wear Your Own Story.',
    newArrivals: 'New Arrivals',
    shopAll: 'All Collections',
    trackOrder: 'Track Order',
    compare: 'Compare Pieces',
    wishlist: 'Wishlist',
    bag: 'Shopping Bag',
    account: 'My Account',
    signIn: 'Sign In',
  },
  hi: {
    brand: 'GIRLGLOW',
    tagline: 'Wear Your Own Story.',
    newArrivals: 'New Arrivals',
    shopAll: 'All Collections',
    trackOrder: 'Track Order',
    compare: 'Compare Pieces',
    wishlist: 'Wishlist',
    bag: 'Shopping Bag',
    account: 'My Account',
    signIn: 'Sign In',
  },
};

export function t(key: string, language: 'en' | 'hi' = 'en'): string {
  return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? key;
}

export function formatLengthMeasurement(inches: number, unit: 'inches' | 'cm'): string {
  if (unit === 'cm') {
    return `${Math.round(inches * 2.54)} cm`;
  }
  return `${inches}"`;
}
