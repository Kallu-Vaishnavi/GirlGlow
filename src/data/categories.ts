import { CategoryInfo } from '@/types';
import heroPinkSaree from '@/assets/images/hero/hero-pink-saree.webp';
import editorialEthnic from '@/assets/images/hero/editorial-ethnic.webp';
import editorialWestern from '@/assets/images/hero/editorial-western.webp';
import westernCard from '@/assets/images/western/western-01-champagne-blazer.webp';
import ethnicCard from '@/assets/images/ethnic/ethnic-02-blush-kurta-set.webp';
import dressCard from '@/assets/images/dresses/dress-01-lavender-maxi.webp';
import topCard from '@/assets/images/tops/tops-px-04-36771461.webp';
import denimCard from '@/assets/images/denim/denim-01-straight-blue.webp';
import accCard from '@/assets/images/accessories/acc-01-walnut-shoulder-bag.webp';

export const EDITORIAL_MEDIA = {
  heroPinkSaree,
  ethnicBanner: editorialEthnic,
  westernBanner: editorialWestern,
  lookbookDresses: dressCard,
  lookbookDenim: denimCard,
  lookbookAccessories: accCard,
};

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'western-wear',
    name: 'Western Wear',
    tagline: 'Tailored Contemporary Separates',
    description: 'Crisp linen blazers, structured trousers, modest co-ord sets, and polished everyday tailoring.',
    bannerImage: editorialWestern,
    cardImage: westernCard,
    subcategories: ['Blazers', 'Co-ord Sets', 'Shirts', 'Trousers', 'Coats & Blazers'],
    accentTone: 'champagne',
  },
  {
    slug: 'ethnic-wear',
    name: 'Ethnic Wear',
    tagline: 'Heritage Weaves & Festive Grace',
    description: 'Handloom silk sarees, embroidered Anarkali suits, kurta palazzo sets, and airy organza dupattas.',
    bannerImage: editorialEthnic,
    cardImage: ethnicCard,
    subcategories: ['Sarees', 'Kurta Sets', 'Palazzo Sets', 'Salwar Suits', 'Anarkali & Festive Suits', 'Festive Outfits', 'Dupatta Sets'],
    accentTone: 'blush',
  },
  {
    slug: 'dresses',
    name: 'Dresses',
    tagline: 'Fluid Full-Length Silhouettes',
    description: 'Pleated chiffon maxis, A-line midi silhouettes, botanical day dresses, and modest evening gowns.',
    bannerImage: dressCard,
    cardImage: dressCard,
    subcategories: ['Maxi Dresses', 'Midi Dresses', 'A-Line Dresses', 'Tiered Dresses', 'Occasion Dresses', 'Modest Dresses'],
    accentTone: 'lavender',
  },
  {
    slug: 'tops',
    name: 'Tops',
    tagline: 'Elevated Blouses & Knitwear',
    description: 'Silk button-downs, crisp cotton shirts, soft cable knits, and versatile formal blouses.',
    bannerImage: topCard,
    cardImage: topCard,
    subcategories: ['Blouses', 'Shirts', 'Long-Sleeve Tops'],
    accentTone: 'sage',
  },
  {
    slug: 'denim',
    name: 'Denim',
    tagline: 'Structured Everyday Foundations',
    description: 'Classic straight-fit blue jeans, wide-leg silhouettes, denim jackets, and high-rise denim skirts.',
    bannerImage: denimCard,
    cardImage: denimCard,
    subcategories: ['Straight-Fit Jeans', 'Wide-Leg Jeans', 'Denim Jackets', 'Denim Skirts'],
    accentTone: 'champagne',
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    tagline: 'Leather Goods & Metallic Accents',
    description: 'Structured walnut shoulder bags, leather totes, silk scarves, fine gold jewellery, and wallets.',
    bannerImage: accCard,
    cardImage: accCard,
    subcategories: ['Shoulder Bags', 'Handbags', 'Tote Bags', 'Jewellery', 'Scarves', 'Wallets'],
    accentTone: 'walnut',
  },
];
