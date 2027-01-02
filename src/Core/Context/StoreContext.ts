import { createContext, useContext } from 'react';
import type { CouponCode, DeliveryHub, Product, StoreCategory } from '@/Core/Data/catalog.data';

export interface CartItem {
  productId: number;
  variantId: string;
  variantLabel: string;
  quantity: number;
  backendVariantId?: number | null;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other' | string;
  recipientName: string;
  phone: string;
  street: string;
  landmark?: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
}

export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: 'razorpay' | 'upi' | 'card' | 'cod';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: 'Paid' | 'Pending' | 'Failed';
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  backendOrderId?: number;
  createdAt: string;
  status: OrderStatus;
  etaMinutes: number;
  deliverySlot: 'express' | 'scheduled';
  paymentMethod: 'razorpay' | 'upi' | 'card' | 'cod';
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  address: SavedAddress;
  items: Array<{
    productId: number;
    title: string;
    brand: string;
    img: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
  }>;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  handlingFee: number;
  total: number;
  couponCode?: string;
  riderName: string;
  riderPhone: string;
}

export type ReorderItem = Pick<OrderRecord['items'][number], 'productId' | 'title' | 'variantLabel' | 'quantity'>;

export interface ReorderResult {
  addedItems: number;
  unavailableItems: string[];
}

export interface StoreContextValue {
  // Live API-backed catalog state
  products: Product[];
  categories: StoreCategory[];
  coupons: CouponCode[];
  catalogLoading: boolean;
  catalogError: string | null;
  freeDeliveryThreshold: number;
  deliveryFeeRate: number;
  handlingFeeRate: number;
  refreshCatalog: () => Promise<void>;

  cart: CartItem[];
  wishlist: number[];
  addresses: SavedAddress[];
  selectedAddressId: string;
  selectedHub: DeliveryHub;
  appliedCoupon: CouponCode | null;
  orders: OrderRecord[];
  payments: PaymentRecord[];
  isCartDrawerOpen: boolean;
  isLocationModalOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  setLocationModalOpen: (open: boolean) => void;
  getCartQuantity: (productId: number, variantId?: string) => number;
  addToCart: (productId: number, variantId?: string) => void;
  incrementCartItem: (productId: number, variantId?: string) => void;
  decrementCartItem: (productId: number, variantId?: string) => void;
  removeFromCart: (productId: number, variantId?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  selectHub: (hubId: string) => void;
  selectHubByPincode: (pincode: string, areaLabel?: string) => DeliveryHub;
  addAddress: (addr: Omit<SavedAddress, 'id'> & { id?: string }) => SavedAddress;
  updateAddress: (id: string, addr: Partial<Omit<SavedAddress, 'id'>>) => void;
  selectAddress: (id: string) => void;
  removeAddress: (id: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  placeOrder: (params: {
    paymentMethod: 'razorpay' | 'upi' | 'card' | 'cod';
    deliverySlot: 'express' | 'scheduled';
    address: SavedAddress;
    paymentStatus?: 'Paid' | 'Pending';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    backendOrderId?: number;
    orderNumber?: string;
  }) => OrderRecord;
  advanceOrderStatus: (orderId: string, explicitStatus?: OrderStatus) => void;
  reorder: (items: ReorderItem[]) => ReorderResult;
  cartSummary: {
    itemCount: number;
    subtotal: number;
    discount: number;
    deliveryFee: number;
    handlingFee: number;
    total: number;
    amountForFreeDelivery: number;
    freeDeliveryProgress: number;
    detailedItems: Array<{
      cartItem: CartItem;
      product: Product;
      unitPrice: number;
      lineTotal: number;
    }>;
  };
}

export const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside <StoreProvider>');
  }
  return ctx;
}
