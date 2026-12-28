import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  COUPON_CODES,
  DELIVERY_FEE,
  DELIVERY_HUBS,
  FREE_DELIVERY_THRESHOLD,
  HANDLING_FEE,
  type CouponCode,
  type DeliveryHub,
} from '@/Core/Data/catalog.data';
import {
  StoreContext,
  type CartItem,
  type OrderRecord,
  type OrderStatus,
  type PaymentRecord,
  type SavedAddress,
  type StoreContextValue,
} from './StoreContext';

const STORAGE_KEYS = {
  cart: 'villagemart_cart_v1',
  wishlist: 'villagemart_wishlist_v1',
  addresses: 'villagemart_addresses_v1',
  selectedAddressId: 'villagemart_selected_address_v1',
  hub: 'villagemart_delivery_hub_v1',
  orders: 'villagemart_orders_v1',
  payments: 'villagemart_payments_v1',
  coupon: 'villagemart_coupon_v1',
};

const DEFAULT_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    recipientName: 'Gaurav Jaiswal',
    phone: '+91 9876543210',
    street: '42 Gomti Nagar Enclave, Near Eldeco',
    landmark: 'Opposite VillageMart Pod',
    city: 'Lucknow',
    pincode: '226010',
    isDefault: true,
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => readJson(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<number[]>(() =>
    readJson(STORAGE_KEYS.wishlist, [1, 3]),
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readJson(STORAGE_KEYS.addresses, DEFAULT_ADDRESSES),
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() =>
    readJson(STORAGE_KEYS.selectedAddressId, DEFAULT_ADDRESSES[0].id),
  );
  const [selectedHub, setSelectedHub] = useState<DeliveryHub>(() =>
    readJson(STORAGE_KEYS.hub, DELIVERY_HUBS[0]),
  );
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(() =>
    readJson(STORAGE_KEYS.coupon, null),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJson(STORAGE_KEYS.orders, []),
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    readJson(STORAGE_KEYS.payments, []),
  );

  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isLocationModalOpen, setLocationModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.selectedAddressId, JSON.stringify(selectedAddressId));
  }, [selectedAddressId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.hub, JSON.stringify(selectedHub));
  }, [selectedHub]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.coupon, JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  }, [payments]);

  const resolveVariant = useCallback((productId: number, variantId?: string) => {
    const product = CATALOG_PRODUCTS.find((p) => p.id === productId);
    if (!product) return null;
    const variant =
      (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ??
      product.variants[0];
    return { product, variant };
  }, []);

  const getCartQuantity = useCallback(
    (productId: number, variantId?: string) => {
      if (variantId) {
        return (
          cart.find((item) => item.productId === productId && item.variantId === variantId)
            ?.quantity ?? 0
        );
      }
      return cart
        .filter((item) => item.productId === productId)
        .reduce((sum, item) => sum + item.quantity, 0);
    },
    [cart],
  );

  const addToCart = useCallback(
    (productId: number, variantId?: string) => {
      const resolved = resolveVariant(productId, variantId);
      if (!resolved) return;
      const { variant } = resolved;

      setCart((prev) => {
        const existing = prev.find(
          (i) => i.productId === productId && i.variantId === variant.id,
        );
        if (existing) {
          return prev.map((i) =>
            i.productId === productId && i.variantId === variant.id
              ? { ...i, quantity: Math.min(20, i.quantity + 1) }
              : i,
          );
        }
        return [
          ...prev,
          {
            productId,
            variantId: variant.id,
            variantLabel: variant.label,
            quantity: 1,
          },
        ];
      });
    },
    [resolveVariant],
  );

  const incrementCartItem = useCallback(
    (productId: number, variantId?: string) => {
      const resolved = resolveVariant(productId, variantId);
      if (!resolved) return;
      const targetVariantId = variantId ?? resolved.variant.id;

      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === targetVariantId
            ? { ...item, quantity: Math.min(20, item.quantity + 1) }
            : item,
        ),
      );
    },
    [resolveVariant],
  );

  const decrementCartItem = useCallback((productId: number, variantId?: string) => {
    setCart((prev) => {
      const target =
        (variantId
          ? prev.find((i) => i.productId === productId && i.variantId === variantId)
          : prev.find((i) => i.productId === productId)) ?? null;
      if (!target) return prev;
      if (target.quantity <= 1) {
        return prev.filter(
          (i) => !(i.productId === target.productId && i.variantId === target.variantId),
        );
      }
      return prev.map((i) =>
        i.productId === target.productId && i.variantId === target.variantId
          ? { ...i, quantity: i.quantity - 1 }
          : i,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: number, variantId?: string) => {
    setCart((prev) =>
      prev.filter((i) => {
        if (variantId) {
          return !(i.productId === productId && i.variantId === variantId);
        }
        return i.productId !== productId;
      }),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const isInWishlist = useCallback(
    (productId: number) => wishlist.includes(productId),
    [wishlist],
  );

  const selectHub = useCallback((hubId: string) => {
    const found = DELIVERY_HUBS.find((h) => h.id === hubId);
    if (found) setSelectedHub(found);
  }, []);

  const selectHubByPincode = useCallback((pincode: string, areaLabel?: string) => {
    const existing = DELIVERY_HUBS.find((h) => h.pincode === pincode);
    if (existing) {
      setSelectedHub(existing);
      return existing;
    }
    const customHub: DeliveryHub = {
      id: `hub-${pincode}`,
      area: areaLabel || `Delivery Zone ${pincode}`,
      city: 'Express Zone',
      pincode,
      etaMinutes: 10,
      hubName: `VillageMart Rapid Pod (${pincode})`,
    };
    setSelectedHub(customHub);
    return customHub;
  }, []);

  const addAddress = useCallback((addr: Omit<SavedAddress, 'id'>) => {
    const created: SavedAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => [created, ...prev]);
    setSelectedAddressId(created.id);
    return created;
  }, []);

  const updateAddress = useCallback(
    (id: string, addr: Partial<Omit<SavedAddress, 'id'>>) => {
      setAddresses((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...addr } : a)),
      );
    },
    [],
  );

  const selectAddress = useCallback((id: string) => {
    setSelectedAddressId(id);
  }, []);

  const removeAddress = useCallback(
    (id: string) => {
      setAddresses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        if (selectedAddressId === id && next[0]) {
          setSelectedAddressId(next[0].id);
        }
        return next;
      });
    },
    [selectedAddressId],
  );

  const cartSummary = useMemo(() => {
    const detailedItems = cart
      .map((cartItem) => {
        const product = CATALOG_PRODUCTS.find((p) => p.id === cartItem.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === cartItem.variantId) ?? product.variants[0];
        const unitPrice = variant.price;
        return {
          cartItem,
          product,
          unitPrice,
          lineTotal: Number((unitPrice * cartItem.quantity).toFixed(2)),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const itemCount = detailedItems.reduce((sum, item) => sum + item.cartItem.quantity, 0);
    const subtotal = Number(
      detailedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
    );

    let discount = 0;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      if (appliedCoupon.discountType === 'flat') {
        discount = appliedCoupon.value;
      } else {
        const raw = (subtotal * appliedCoupon.value) / 100;
        discount = appliedCoupon.maxDiscount
          ? Math.min(raw, appliedCoupon.maxDiscount)
          : raw;
      }
      discount = Number(Math.min(discount, subtotal).toFixed(2));
    }

    // Free delivery strictly above ₹149; otherwise ₹20 delivery charge applies
    const deliveryFee =
      itemCount === 0 || subtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const handlingFee = itemCount === 0 ? 0 : HANDLING_FEE;
    const total = Number(
      Math.max(0, subtotal - discount + deliveryFee + handlingFee).toFixed(2),
    );

    const targetForFree = FREE_DELIVERY_THRESHOLD + 1; // ₹150 is strictly above ₹149
    const amountForFreeDelivery =
      subtotal > FREE_DELIVERY_THRESHOLD
        ? 0
        : Number(Math.max(1, targetForFree - subtotal).toFixed(2));
    const freeDeliveryProgress = Math.min(
      100,
      Math.round((subtotal / targetForFree) * 100),
    );

    return {
      itemCount,
      subtotal,
      discount,
      deliveryFee,
      handlingFee,
      total,
      amountForFreeDelivery,
      freeDeliveryProgress,
      detailedItems,
    };
  }, [appliedCoupon, cart]);

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a promo code to apply.' };
      }
      const found = COUPON_CODES.find((c) => c.code === normalized);
      if (!found) {
        return { ok: false, message: `Promo code "${normalized}" is invalid.` };
      }
      if (cartSummary.subtotal < found.minOrder) {
        return {
          ok: false,
          message: `Add ₹${(found.minOrder - cartSummary.subtotal).toFixed(0)} more to unlock ${found.code}.`,
        };
      }
      setAppliedCoupon(found);
      return { ok: true, message: `${found.code} applied! ${found.title}` };
    },
    [cartSummary.subtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const placeOrder = useCallback(
    (params: {
      paymentMethod: 'razorpay' | 'upi' | 'card' | 'cod';
      deliverySlot: 'express' | 'scheduled';
      address: SavedAddress;
      paymentStatus?: 'Paid' | 'Pending';
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      backendOrderId?: number;
      orderNumber?: string;
    }): OrderRecord => {
      const riders = [
        { name: 'Arjun Verma', phone: '+91 98110 22345' },
        { name: 'Rohit Sharma', phone: '+91 98220 55412' },
        { name: 'Vikram Patel', phone: '+91 98450 88901' },
      ];
      const rider = riders[orders.length % riders.length];
      const orderId =
        params.orderNumber || `VM-${Math.floor(100000 + Math.random() * 900000)}`;
      const paymentStatus =
        params.paymentStatus ?? (params.paymentMethod === 'cod' ? 'Pending' : 'Paid');

      const record: OrderRecord = {
        id: orderId,
        backendOrderId: params.backendOrderId,
        createdAt: new Date().toISOString(),
        status: paymentStatus === 'Paid' ? 'confirmed' : 'placed',
        etaMinutes: params.deliverySlot === 'express' ? selectedHub.etaMinutes : 45,
        deliverySlot: params.deliverySlot,
        paymentMethod: params.paymentMethod,
        paymentStatus,
        razorpayOrderId: params.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        address: params.address,
        items: cartSummary.detailedItems.map((d) => ({
          productId: d.product.id,
          title: d.product.title,
          brand: d.product.brand,
          img: d.product.img,
          variantLabel: d.cartItem.variantLabel,
          unitPrice: d.unitPrice,
          quantity: d.cartItem.quantity,
        })),
        subtotal: cartSummary.subtotal,
        discount: cartSummary.discount,
        deliveryFee: cartSummary.deliveryFee,
        handlingFee: cartSummary.handlingFee,
        total: cartSummary.total,
        couponCode: appliedCoupon?.code,
        riderName: rider.name,
        riderPhone: rider.phone,
      };

      const paymentEntry: PaymentRecord = {
        id: `PAY-${Date.now()}`,
        orderId: record.id,
        amount: record.total,
        currency: 'INR',
        paymentMethod: params.paymentMethod,
        razorpayOrderId: params.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        status: paymentStatus,
        createdAt: record.createdAt,
      };

      setOrders((prev) => [record, ...prev]);
      setPayments((prev) => [paymentEntry, ...prev]);
      clearCart();
      return record;
    },
    [appliedCoupon?.code, cartSummary, clearCart, orders.length, selectedHub.etaMinutes],
  );

  const advanceOrderStatus = useCallback(
    (orderId: string, explicitStatus?: OrderStatus) => {
      const flow: OrderStatus[] = [
        'placed',
        'confirmed',
        'packed',
        'out_for_delivery',
        'delivered',
      ];
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const idx = flow.indexOf(order.status);
          const nextStatus =
            explicitStatus ?? flow[Math.min(flow.length - 1, idx + 1)];
          return {
            ...order,
            status: nextStatus,
            paymentStatus:
              nextStatus === 'delivered' && order.paymentMethod === 'cod'
                ? 'Paid'
                : order.paymentStatus,
            etaMinutes:
              nextStatus === 'delivered' ? 0 : Math.max(2, order.etaMinutes - 3),
          };
        }),
      );
    },
    [],
  );

  const reorder = useCallback(
    (order: OrderRecord) => {
      order.items.forEach((item) => {
        const product = CATALOG_PRODUCTS.find((p) => p.id === item.productId);
        const variant =
          product?.variants.find((v) => v.label === item.variantLabel) ??
          product?.variants[0];
        if (product && variant) {
          for (let q = 0; q < item.quantity; q++) {
            addToCart(product.id, variant.id);
          }
        }
      });
      setCartDrawerOpen(true);
    },
    [addToCart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      addresses,
      selectedAddressId,
      selectedHub,
      appliedCoupon,
      orders,
      payments,
      isCartDrawerOpen,
      isLocationModalOpen,
      setCartDrawerOpen,
      setLocationModalOpen,
      getCartQuantity,
      addToCart,
      incrementCartItem,
      decrementCartItem,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      selectHub,
      selectHubByPincode,
      addAddress,
      updateAddress,
      selectAddress,
      removeAddress,
      applyCoupon,
      removeCoupon,
      placeOrder,
      advanceOrderStatus,
      reorder,
      cartSummary,
    }),
    [
      addAddress,
      addToCart,
      advanceOrderStatus,
      appliedCoupon,
      applyCoupon,
      addresses,
      cart,
      cartSummary,
      clearCart,
      decrementCartItem,
      getCartQuantity,
      incrementCartItem,
      isCartDrawerOpen,
      isInWishlist,
      isLocationModalOpen,
      orders,
      payments,
      placeOrder,
      removeAddress,
      removeCoupon,
      removeFromCart,
      reorder,
      selectAddress,
      selectHub,
      selectHubByPincode,
      selectedAddressId,
      selectedHub,
      toggleWishlist,
      updateAddress,
      wishlist,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};
