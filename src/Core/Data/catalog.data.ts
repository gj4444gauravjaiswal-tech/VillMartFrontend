export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
}

export interface Product {
  id: number;
  publicId?: string;
  slug: string;
  brand: string;
  shopkeeperId?: string | null;
  shopName?: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  categorySectionSlug: string;
  categorySectionName: string;
  unit: string;
  price: number;
  oldPrice: number | null;
  discountPercent: number | null;
  rating: number;
  reviewCount: number;
  etaMinutes: number;
  inStock: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isOrganic?: boolean;
  img: string;
  description: string;
  highlights: string[];
  variants: ProductVariant[];
}

export interface StoreCategorySection {
  slug: string;
  name: string;
}

export interface StoreCategory {
  id?: string;
  slug: string;
  name: string;
  shortName: string;
  bgClass: string;
  img: string;
  subcategories: string[];
  sections: StoreCategorySection[];
}

export interface CouponCode {
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface DeliveryHub {
  id: string;
  area: string;
  city: string;
  pincode: string;
  etaMinutes: number;
  hubName: string;
}

/**
 * NOTE: Static catalog data has been intentionally removed.
 * All products, categories, coupons, and delivery configs are fetched live
 * from the backend APIs inside StoreProvider.
 */
export const DELIVERY_HUBS: DeliveryHub[] = [];
export const COUPON_CODES: CouponCode[] = [];
export const STORE_CATEGORIES: StoreCategory[] = [];
export const CATALOG_PRODUCTS: Product[] = [];

// Fallback pricing defaults used only before /api/PlatformConfig/Get-Config resolves.
export const FREE_DELIVERY_THRESHOLD = 149;
export const DELIVERY_FEE = 20;
export const HANDLING_FEE = 0;

export const DEFAULT_DELIVERY_HUB: DeliveryHub = {
  id: 'default-loc',
  area: 'Select location',
  city: '',
  pincode: '',
  etaMinutes: 10,
  hubName: 'VillageMart Express',
};

export function toSlug(raw?: string | null, fallback = 'general'): string {
  const s = (raw ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || fallback;
}

const CATEGORY_BG_CLASSES = [
  'bg-lime-100',
  'bg-amber-100',
  'bg-teal-100',
  'bg-orange-100',
  'bg-rose-100',
  'bg-emerald-100',
  'bg-cyan-100',
  'bg-purple-100',
];

export function pickCategoryBg(index: number): string {
  return CATEGORY_BG_CLASSES[index % CATEGORY_BG_CLASSES.length];
}
