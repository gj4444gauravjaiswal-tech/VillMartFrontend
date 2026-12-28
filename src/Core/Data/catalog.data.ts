export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
}

export interface Product {
  id: number;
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

export const DELIVERY_HUBS: DeliveryHub[] = [
  {
    id: 'hub-1',
    area: 'Gomti Nagar, Sector 4',
    city: 'Lucknow',
    pincode: '226010',
    etaMinutes: 9,
    hubName: 'VillageMart Rapid Pod #01',
  },
  {
    id: 'hub-2',
    area: 'Indiranagar 100ft Road',
    city: 'Bengaluru',
    pincode: '560038',
    etaMinutes: 10,
    hubName: 'VillageMart Dark Store #04',
  },
  {
    id: 'hub-3',
    area: 'Connaught Place, Block B',
    city: 'New Delhi',
    pincode: '110001',
    etaMinutes: 11,
    hubName: 'VillageMart Express Hub #07',
  },
  {
    id: 'hub-4',
    area: 'Kothrud, Karve Road',
    city: 'Pune',
    pincode: '411038',
    etaMinutes: 10,
    hubName: 'VillageMart Fresh Pod #12',
  },
];

export const COUPON_CODES: CouponCode[] = [
  {
    code: 'VILLAGE20',
    title: '20% OFF on Fresh Groceries',
    description: 'Get 20% off up to ₹80 on orders above ₹149.',
    discountType: 'percent',
    value: 20,
    minOrder: 149,
    maxDiscount: 80,
  },
  {
    code: 'SAVE30',
    title: 'Flat ₹30 Instant Savings',
    description: 'Save ₹30 instantly on VillageMart baskets above ₹249.',
    discountType: 'flat',
    value: 30,
    minOrder: 249,
  },
  {
    code: 'FRESH15',
    title: '15% OFF Certified Organic',
    description: 'Valid on all organic fruits, dairy & pantry staples above ₹99.',
    discountType: 'percent',
    value: 15,
    minOrder: 99,
    maxDiscount: 60,
  },
];

export const STORE_CATEGORIES: StoreCategory[] = [
  {
    slug: 'fruits-vegetables',
    name: 'Fruits & Vegetables',
    shortName: 'Fruits & Veg',
    bgClass: 'bg-lime-100',
    img: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Fresh Fruits', 'Leafy Greens', 'Exotic Herbs', 'Root Veggies'],
    sections: [
      { slug: 'fresh-fruits', name: 'Fresh Fruits' },
      { slug: 'leafy-greens', name: 'Leafy Greens' },
      { slug: 'root-veggies', name: 'Root Veggies & Herbs' },
    ],
  },
  {
    slug: 'dairy-bakery',
    name: 'Dairy, Bread & Eggs',
    shortName: 'Dairy & Bread',
    bgClass: 'bg-amber-100',
    img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80',
    subcategories: ['A2 Milk & Curd', 'Artisan Cheese', 'Farm Eggs', 'Sourdough Breads'],
    sections: [
      { slug: 'a2-milk-curd', name: 'A2 Milk & Curd' },
      { slug: 'sourdough-breads', name: 'Breads & Bakery' },
    ],
  },
  {
    slug: 'juices-beverages',
    name: 'Cold Drinks & Juices',
    shortName: 'Cold Juices',
    bgClass: 'bg-teal-100',
    img: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Cold-Pressed', 'Coconut Water', 'Kombucha', 'Sparkling Citrus'],
    sections: [
      { slug: 'cold-pressed', name: 'Cold-Pressed Juices' },
      { slug: 'citrus-drinks', name: 'Citrus & Refreshers' },
    ],
  },
  {
    slug: 'dry-fruits-staples',
    name: 'Dry Fruits & Staples',
    shortName: 'Dry Fruits',
    bgClass: 'bg-orange-100',
    img: 'https://images.unsplash.com/photo-1596591606975-97ee5cef3a1e?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Raw Walnuts', 'Almonds & Raisins', 'Chia & Flax', 'Cold-Pressed Oils'],
    sections: [
      { slug: 'raw-walnuts', name: 'Walnuts & Nuts' },
      { slug: 'almonds-raisins', name: 'Almonds & Raisins' },
    ],
  },
  {
    slug: 'snacks-munchies',
    name: 'Snacks & Munchies',
    shortName: 'Munchies',
    bgClass: 'bg-rose-100',
    img: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Roasted Makhana', 'Trail Mixes', 'Baked Chips', 'Protein Bars'],
    sections: [
      { slug: 'roasted-makhana', name: 'Roasted Makhana' },
      { slug: 'trail-mixes', name: 'Healthy Trail Mixes' },
    ],
  },
  {
    slug: 'tea-coffee',
    name: 'Tea, Coffee & Health',
    shortName: 'Tea & Coffee',
    bgClass: 'bg-emerald-100',
    img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Matcha Green Tea', 'Single-Origin Coffee', 'Herbal Infusions', 'Raw Honey'],
    sections: [
      { slug: 'matcha-green-tea', name: 'Matcha & Green Tea' },
    ],
  },
  {
    slug: 'frozen-desserts',
    name: 'Frozen & Ice Creams',
    shortName: 'Frozen Treats',
    bgClass: 'bg-cyan-100',
    img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Organic Gelato', 'Frozen Berries', 'Sorbet Tubs', 'Veggie Bowls'],
    sections: [
      { slug: 'organic-gelato', name: 'Artisan Gelato & Ice Cream' },
    ],
  },
  {
    slug: 'meat-seafood',
    name: 'Meat & Seafood',
    shortName: 'Meat & Fish',
    bgClass: 'bg-purple-100',
    img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=500&q=80',
    subcategories: ['Atlantic Salmon', 'Free-Range Chicken', 'Cleaned Prawns', 'Cold Cuts'],
    sections: [
      { slug: 'atlantic-salmon', name: 'Fresh Fish & Fillets' },
    ],
  },
];

export const CATALOG_PRODUCTS: Product[] = [
  {
    id: 1,
    slug: 'organic-walnuts',
    brand: 'ORGANIC FARM',
    shopName: 'Himalayan Fresh Mart',
    title: 'Organic Kashmiri Walnuts',
    categorySlug: 'dry-fruits-staples',
    categoryName: 'Dry Fruits & Staples',
    categorySectionSlug: 'raw-walnuts',
    categorySectionName: 'Walnuts & Nuts',
    unit: '250 g',
    price: 299,
    oldPrice: 360,
    discountPercent: 17,
    rating: 4.9,
    reviewCount: 412,
    etaMinutes: 9,
    inStock: true,
    isBestSeller: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1596591606975-97ee5cef3a1e?auto=format&fit=crop&w=700&q=80',
    description:
      'Hand-cracked extra-light walnut halves sourced directly from certified organic orchards. Rich in Omega-3 fatty acids and antioxidants.',
    highlights: ['100% Unbleached & Raw', 'Vacuum-sealed for crunch', 'Zero preservatives'],
    variants: [
      { id: '1-250g', label: '250 g', price: 299, oldPrice: 360 },
      { id: '1-500g', label: '500 g', price: 569, oldPrice: 699 },
    ],
  },
  {
    id: 2,
    slug: 'natural-lemon-juice',
    brand: 'FRESH PRESS',
    shopName: 'GreenLeaf Organics',
    title: 'Cold-Pressed Natural Lemon Juice',
    categorySlug: 'juices-beverages',
    categoryName: 'Cold Drinks & Juices',
    categorySectionSlug: 'citrus-drinks',
    categorySectionName: 'Citrus & Refreshers',
    unit: '500 ml',
    price: 129,
    oldPrice: 149,
    discountPercent: 13,
    rating: 4.7,
    reviewCount: 198,
    etaMinutes: 8,
    inStock: true,
    isBestSeller: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=700&q=80',
    description:
      'Pure cold-pressed juice from sun-ripened organic lemons with zero added sugar or artificial concentrates.',
    highlights: ['Cold-chain delivered', 'Rich in Vitamin C', 'Glass bottle packaging'],
    variants: [
      { id: '2-500ml', label: '500 ml', price: 129, oldPrice: 149 },
      { id: '2-1l', label: '1 Litre', price: 239, oldPrice: 280 },
    ],
  },
  {
    id: 3,
    slug: 'pomegranate-juice',
    brand: 'NATURE VALLEY',
    shopName: 'GreenLeaf Organics',
    title: '100% Pure Pomegranate Juice',
    categorySlug: 'juices-beverages',
    categoryName: 'Cold Drinks & Juices',
    categorySectionSlug: 'cold-pressed',
    categorySectionName: 'Cold-Pressed Juices',
    unit: '750 ml',
    price: 179,
    oldPrice: 210,
    discountPercent: 15,
    rating: 4.8,
    reviewCount: 325,
    etaMinutes: 10,
    inStock: true,
    isBestSeller: true,
    isTrending: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1596387451750-f7bfb51461ef?auto=format&fit=crop&w=700&q=80',
    description:
      'Pressed from ruby-red pomegranates within 6 hours of harvest for crisp natural sweetness and peak antioxidant potency.',
    highlights: ['No added sugar', 'Cold-pressed daily', 'Recyclable bottle'],
    variants: [
      { id: '3-750ml', label: '750 ml', price: 179, oldPrice: 210 },
      { id: '3-2pack', label: '2 x 750 ml', price: 339, oldPrice: 420 },
    ],
  },
  {
    id: 4,
    slug: 'almond-raisin-mix',
    brand: 'SUN HARVEST',
    shopName: 'Himalayan Fresh Mart',
    title: 'California Almond & Raisin Mix',
    categorySlug: 'dry-fruits-staples',
    categoryName: 'Dry Fruits & Staples',
    categorySectionSlug: 'almonds-raisins',
    categorySectionName: 'Almonds & Raisins',
    unit: '400 g',
    price: 349,
    oldPrice: 399,
    discountPercent: 13,
    rating: 4.8,
    reviewCount: 276,
    etaMinutes: 10,
    inStock: true,
    isBestSeller: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=700&q=80',
    description:
      'Crunchy roasted almonds paired with naturally sun-dried golden raisins. Perfect smart snack for work or workouts.',
    highlights: ['High protein & fiber', 'Resealable freshness pouch', 'No added oil'],
    variants: [
      { id: '4-400g', label: '400 g', price: 349, oldPrice: 399 },
      { id: '4-800g', label: '800 g', price: 669, oldPrice: 780 },
    ],
  },
  {
    id: 5,
    slug: 'organic-red-apples',
    brand: 'ORCHARD GOLD',
    shopName: 'Kisan Mandi Direct',
    title: 'Crisp Organic Red Apples',
    categorySlug: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    categorySectionSlug: 'fresh-fruits',
    categorySectionName: 'Fresh Fruits',
    unit: '4 pcs (approx 600 g)',
    price: 159,
    oldPrice: 195,
    discountPercent: 18,
    rating: 4.9,
    reviewCount: 540,
    etaMinutes: 8,
    inStock: true,
    isBestSeller: true,
    isTrending: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80',
    description:
      'Sweet, juicy, wax-free organic red apples harvested fresh from mountain orchards and delivered chilled.',
    highlights: ['100% Wax-free skin', 'Hand-picked Grade A', 'Farm-to-door in 10 mins'],
    variants: [
      { id: '5-600g', label: '4 pcs (600 g)', price: 159, oldPrice: 195 },
      { id: '5-1.2kg', label: '8 pcs (1.2 kg)', price: 299, oldPrice: 380 },
    ],
  },
  {
    id: 6,
    slug: 'seedless-watermelon',
    brand: 'FARM FRESH',
    shopName: 'Kisan Mandi Direct',
    title: 'Sweet Seedless Watermelon',
    categorySlug: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    categorySectionSlug: 'fresh-fruits',
    categorySectionName: 'Fresh Fruits',
    unit: '1 pc (2 - 2.5 kg)',
    price: 89,
    oldPrice: 115,
    discountPercent: 23,
    rating: 4.7,
    reviewCount: 310,
    etaMinutes: 9,
    inStock: true,
    isTrending: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=700&q=80',
    description:
      'Hydrating, ruby-fleshed watermelon tested for natural Brix sweetness before dispatch.',
    highlights: ['Sweetness tested', 'Naturally hydrating', 'No ripening chemicals'],
    variants: [
      { id: '6-1pc', label: 'Whole (2.2 kg)', price: 89, oldPrice: 115 },
      { id: '6-cut', label: 'Fresh Cut Box (500 g)', price: 59, oldPrice: 75 },
    ],
  },
  {
    id: 7,
    slug: 'organic-garlic-bulbs',
    brand: 'GREEN ROOTS',
    shopName: 'Kisan Mandi Direct',
    title: 'Organic Heirloom Garlic',
    categorySlug: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    categorySectionSlug: 'root-veggies',
    categorySectionName: 'Root Veggies & Herbs',
    unit: '250 g',
    price: 65,
    oldPrice: 80,
    discountPercent: 19,
    rating: 4.6,
    reviewCount: 145,
    etaMinutes: 9,
    inStock: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=700&q=80',
    description:
      'Aromatic, plump heirloom garlic bulbs packed with bold flavor for everyday cooking.',
    highlights: ['Pesticide-free soil', 'Rich aroma', 'Mesh breathable pack'],
    variants: [
      { id: '7-250g', label: '250 g', price: 65, oldPrice: 80 },
      { id: '7-500g', label: '500 g', price: 120, oldPrice: 150 },
    ],
  },
  {
    id: 8,
    slug: 'crispy-green-cabbage',
    brand: 'FARM FRESH',
    shopName: 'Kisan Mandi Direct',
    title: 'Hydroponic Green Cabbage',
    categorySlug: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    categorySectionSlug: 'leafy-greens',
    categorySectionName: 'Leafy Greens',
    unit: '1 pc (500 g)',
    price: 45,
    oldPrice: 58,
    discountPercent: 22,
    rating: 4.5,
    reviewCount: 92,
    etaMinutes: 10,
    inStock: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=700&q=80',
    description:
      'Crisp, clean hydroponically grown green cabbage leaves ideal for salads, slaws, and stir-fries.',
    highlights: ['Hydroponic residue-free', 'Picked this morning', 'Zero soil grit'],
    variants: [
      { id: '8-500g', label: '1 pc (500 g)', price: 45, oldPrice: 58 },
    ],
  },
  {
    id: 9,
    slug: 'a2-grassfed-milk',
    brand: 'MEADOW PURE',
    shopName: 'Gaushala Dairy Hub',
    title: 'A2 Grass-Fed Organic Whole Milk',
    categorySlug: 'dairy-bakery',
    categoryName: 'Dairy, Bread & Eggs',
    categorySectionSlug: 'a2-milk-curd',
    categorySectionName: 'A2 Milk & Curd',
    unit: '1 Litre',
    price: 85,
    oldPrice: 95,
    discountPercent: 11,
    rating: 4.9,
    reviewCount: 680,
    etaMinutes: 8,
    inStock: true,
    isTrending: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=700&q=80',
    description:
      'Farm-chilled A2 milk from free-grazing cows. Bottled at 4°C and delivered straight to your doorstep in 10 minutes.',
    highlights: ['Antibiotic & hormone free', '4°C Cold-chain', 'Rich creamy layer'],
    variants: [
      { id: '9-500ml', label: '500 ml', price: 45, oldPrice: 52 },
      { id: '9-1l', label: '1 Litre', price: 85, oldPrice: 95 },
    ],
  },
  {
    id: 10,
    slug: 'artisan-sourdough-loaf',
    brand: 'HEARTH & CRUMB',
    shopName: 'Gaushala Dairy Hub',
    title: 'Artisan Multigrain Sourdough Loaf',
    categorySlug: 'dairy-bakery',
    categoryName: 'Dairy, Bread & Eggs',
    categorySectionSlug: 'sourdough-breads',
    categorySectionName: 'Breads & Bakery',
    unit: '450 g',
    price: 110,
    oldPrice: 130,
    discountPercent: 15,
    rating: 4.8,
    reviewCount: 231,
    etaMinutes: 10,
    inStock: true,
    isTrending: true,
    img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80',
    description:
      '24-hour naturally fermented sourdough baked fresh every morning with toasted flax, sunflower, and pumpkin seeds.',
    highlights: ['No commercial yeast', 'Baked fresh today', 'Zero refined flour'],
    variants: [
      { id: '10-450g', label: '450 g Loaf', price: 110, oldPrice: 130 },
    ],
  },
  {
    id: 11,
    slug: 'roasted-peri-makhana',
    brand: 'CRUNCH CO.',
    shopName: 'Mithila SuperFoods',
    title: 'Roasted Foxnuts (Peri-Peri Makhana)',
    categorySlug: 'snacks-munchies',
    categoryName: 'Snacks & Munchies',
    categorySectionSlug: 'roasted-makhana',
    categorySectionName: 'Roasted Makhana',
    unit: '90 g',
    price: 99,
    oldPrice: 125,
    discountPercent: 21,
    rating: 4.7,
    reviewCount: 184,
    etaMinutes: 9,
    inStock: true,
    isTrending: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=700&q=80',
    description:
      'Lightly olive-oil roasted foxnuts tossed in tangy peri-peri spices. Guilt-free crunch with 9g plant protein.',
    highlights: ['Never fried', 'Gluten-free', 'Low calorie crunch'],
    variants: [
      { id: '11-90g', label: '90 g Jar', price: 99, oldPrice: 125 },
      { id: '11-combo', label: 'Pack of 3', price: 279, oldPrice: 375 },
    ],
  },
  {
    id: 12,
    slug: 'ceremonial-matcha-green-tea',
    brand: 'ZEN LEAF',
    shopName: 'GreenLeaf Organics',
    title: 'Organic Ceremonial Matcha Green Tea',
    categorySlug: 'tea-coffee',
    categoryName: 'Tea, Coffee & Health',
    categorySectionSlug: 'matcha-green-tea',
    categorySectionName: 'Matcha & Green Tea',
    unit: '50 g Tin',
    price: 399,
    oldPrice: 499,
    discountPercent: 20,
    rating: 4.9,
    reviewCount: 215,
    etaMinutes: 10,
    inStock: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80',
    description:
      'First-harvest shade-grown stone-milled matcha powder for vibrant lattes and calm sustained energy.',
    highlights: ['Shade-grown 1st harvest', 'Rich in L-Theanine', 'Airtight tin'],
    variants: [
      { id: '12-50g', label: '50 g Tin', price: 399, oldPrice: 499 },
      { id: '12-100g', label: '100 g Tin', price: 749, oldPrice: 950 },
    ],
  },
  {
    id: 13,
    slug: 'belgian-dark-gelato',
    brand: 'VELVET SCOOP',
    shopName: 'Frosty Creamery',
    title: '70% Belgian Dark Chocolate Gelato',
    categorySlug: 'frozen-desserts',
    categoryName: 'Frozen & Ice Creams',
    categorySectionSlug: 'organic-gelato',
    categorySectionName: 'Artisan Gelato & Ice Cream',
    unit: '500 ml Tub',
    price: 249,
    oldPrice: 299,
    discountPercent: 17,
    rating: 4.9,
    reviewCount: 389,
    etaMinutes: 10,
    inStock: true,
    isTrending: true,
    img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80',
    description:
      'Slow-churned artisan gelato made with organic single-origin cacao and delivered in dry-ice insulated sleeves.',
    highlights: ['Dry-ice insulated delivery', 'Zero artificial stabilizers', 'Rich 70% cacao'],
    variants: [
      { id: '13-500ml', label: '500 ml Tub', price: 249, oldPrice: 299 },
    ],
  },
  {
    id: 14,
    slug: 'wild-atlantic-salmon',
    brand: 'COASTAL CATCH',
    shopName: 'Coastal Fresh Store',
    title: 'Fresh Atlantic Salmon Fillet (Boneless)',
    categorySlug: 'meat-seafood',
    categoryName: 'Meat & Seafood',
    categorySectionSlug: 'atlantic-salmon',
    categorySectionName: 'Fresh Fish & Fillets',
    unit: '300 g',
    price: 549,
    oldPrice: 649,
    discountPercent: 15,
    rating: 4.8,
    reviewCount: 164,
    etaMinutes: 11,
    inStock: true,
    img: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=80',
    description:
      'Sustainably sourced, vacuum-chilled boneless salmon fillet ready for pan-searing or grilling.',
    highlights: ['Never frozen', 'Rich in Omega-3', 'Hygienic vacuum pack'],
    variants: [
      { id: '14-300g', label: '300 g', price: 549, oldPrice: 649 },
      { id: '14-600g', label: '600 g', price: 1049, oldPrice: 1249 },
    ],
  },
  {
    id: 15,
    slug: 'cold-pressed-orange-juice',
    brand: 'SUNSHINE PRESS',
    shopName: 'GreenLeaf Organics',
    title: 'Valencia Cold-Pressed Orange Juice',
    categorySlug: 'juices-beverages',
    categoryName: 'Cold Drinks & Juices',
    categorySectionSlug: 'cold-pressed',
    categorySectionName: 'Cold-Pressed Juices',
    unit: '1 Litre',
    price: 165,
    oldPrice: 199,
    discountPercent: 17,
    rating: 4.8,
    reviewCount: 288,
    etaMinutes: 8,
    inStock: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=700&q=80',
    description:
      '100% Valencia oranges pressed cold to preserve natural enzymes, bright citrus aroma, and zero bitterness.',
    highlights: ['Zero added water', 'No preservatives', 'Vitamin C boost'],
    variants: [
      { id: '15-500ml', label: '500 ml', price: 95, oldPrice: 115 },
      { id: '15-1l', label: '1 Litre', price: 165, oldPrice: 199 },
    ],
  },
  {
    id: 16,
    slug: 'organic-yellow-lemons',
    brand: 'CITRUS GROVE',
    shopName: 'Kisan Mandi Direct',
    title: 'Juicy Organic Yellow Lemons',
    categorySlug: 'fruits-vegetables',
    categoryName: 'Fruits & Vegetables',
    categorySectionSlug: 'fresh-fruits',
    categorySectionName: 'Fresh Fruits',
    unit: '6 pcs (350 g)',
    price: 49,
    oldPrice: 60,
    discountPercent: 18,
    rating: 4.7,
    reviewCount: 152,
    etaMinutes: 9,
    inStock: true,
    isOrganic: true,
    img: 'https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=700&q=80',
    description:
      'Thin-skinned, extra-juicy organic yellow lemons great for detox mornings, dressings, and fresh lemonade.',
    highlights: ['Untreated peel', 'High juice yield', 'Fresh daily batch'],
    variants: [
      { id: '16-350g', label: '6 pcs (350 g)', price: 49, oldPrice: 60 },
    ],
  },
];

// VillageMart delivery rule: Free delivery above ₹149, otherwise ₹20 delivery charge applies
export const FREE_DELIVERY_THRESHOLD = 149;
export const DELIVERY_FEE = 20;
export const HANDLING_FEE = 0;
