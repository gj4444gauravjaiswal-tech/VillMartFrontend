import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_DELIVERY_HUB,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  HANDLING_FEE,
  pickCategoryBg,
  toSlug,
  type CouponCode,
  type DeliveryHub,
  type Product,
  type StoreCategory,
} from '@/Core/Data/catalog.data';
import { villageMartApi, type ApiProductDto, type CategoryDto, type CouponDto } from '@/Core/Services/villagemart.service';
import { portalService } from '@/services/portal.service';
import { resolveApiAssetUrl } from '@/Core/Utils/asset.util';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { useNotifications } from './NotificationContext';
import {
  StoreContext,
  type CartItem,
  type OrderRecord,
  type OrderStatus,
  type PaymentRecord,
  type ReorderItem,
  type ReorderResult,
  type SavedAddress,
  type StoreContextValue,
} from './StoreContext';
import { useAuth } from './useAuth';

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

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mapApiProduct(dto: ApiProductDto, categorySlugs?: ReadonlyMap<number, string>): Product {
  let highlights: string[] = [];
  if (dto.highlightsJson) {
    try {
      const parsed = JSON.parse(dto.highlightsJson);
      if (Array.isArray(parsed)) highlights = parsed.map(String);
    } catch {
      highlights = dto.highlightsJson.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  const unit = dto.unit || '1 pack';
  return {
    id: dto.numericId,
    publicId: dto.id,
    slug: dto.slug || `prod-${dto.numericId}`,
    brand: dto.brand || dto.shopName || 'VillageMart',
    shopkeeperId: dto.shopkeeperId ?? null,
    shopName: dto.shopName || undefined,
    title: dto.productTitle || dto.productName,
    categorySlug:
      (dto.catId != null ? categorySlugs?.get(dto.catId) : undefined) ??
      toSlug(dto.categoryName, 'general'),
    categoryName: dto.categoryName || 'General',
    categorySectionSlug: toSlug(dto.catSectionName || dto.catSectionTitle, 'featured'),
    categorySectionName: dto.catSectionName || dto.catSectionTitle || 'Featured',
    unit,
    price: Number(dto.price ?? 0),
    oldPrice: dto.oldPrice != null ? Number(dto.oldPrice) : null,
    discountPercent: dto.discountPercent != null ? Number(dto.discountPercent) : null,
    rating: Number(dto.rating || 4.8),
    reviewCount: Number(dto.reviewCount || 0),
    etaMinutes: Number(dto.etaMinutes || 10),
    inStock: (dto.stockQuantity ?? 0) > 0,
    isBestSeller: Boolean(dto.isBestSeller),
    isTrending: Boolean(dto.isTrending),
    isOrganic: Boolean(dto.isOrganic),
    img: resolveApiAssetUrl(dto.productImage),
    description: dto.productDesc || dto.productName || '',
    highlights: highlights.length > 0 ? highlights : [`Delivery in ${dto.etaMinutes || 10} mins`],
    variants: [
      {
        id: `${dto.numericId}-default`,
        label: unit,
        price: Number(dto.price ?? 0),
        oldPrice: dto.oldPrice != null ? Number(dto.oldPrice) : undefined,
      },
    ],
  };
}

function mapApiCategory(dto: CategoryDto, index: number): StoreCategory {
  return {
    id: dto.id,
    slug: toSlug(dto.categoryName, `cat-${index}`),
    name: dto.categoryName,
    shortName: dto.categoryName.length > 14 ? dto.categoryName.slice(0, 14) : dto.categoryName,
    bgClass: pickCategoryBg(index),
    img: resolveApiAssetUrl(dto.categoryImage),
    subcategories: [],
    sections: [],
  };
}

function mapApiCoupon(dto: CouponDto): CouponCode {
  return {
    code: dto.code,
    title: dto.title,
    description: dto.description || '',
    discountType: dto.discountType === 'Flat' ? 'flat' : 'percent',
    value: Number(dto.discountValue ?? 0),
    minOrder: Number(dto.minOrderAmount ?? 0),
    maxDiscount: dto.maxDiscountAmount != null ? Number(dto.maxDiscountAmount) : undefined,
  };
}

function userStorageKey(key: string, userId: number | null): string {
  return `${key}_${userId === null ? 'guest' : `user_${userId}`}`;
}

const StoreProviderContent: React.FC<{
  children: React.ReactNode;
  userId: number | null;
}> = ({ children, userId }) => {
  // Live API-backed catalog state (no static mock products/categories/coupons)
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [coupons, setCoupons] = useState<CouponCode[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(FREE_DELIVERY_THRESHOLD);
  const [deliveryFeeRate, setDeliveryFeeRate] = useState(DELIVERY_FEE);
  const [handlingFeeRate, setHandlingFeeRate] = useState(HANDLING_FEE);

  const [cart, setCart] = useState<CartItem[]>(() =>
    readJson(userStorageKey(STORAGE_KEYS.cart, userId), []),
  );
  const cartRef = useRef(cart);
  const [cartHydrated, setCartHydrated] = useState(userId === null);
  const [wishlist, setWishlist] = useState<number[]>(() =>
    readJson(userStorageKey(STORAGE_KEYS.wishlist, userId), []),
  );
  const wishlistRef = useRef(wishlist);
  const [wishlistHydrated, setWishlistHydrated] = useState(userId === null);
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readJson(userStorageKey(STORAGE_KEYS.addresses, userId), []),
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() =>
    readJson(userStorageKey(STORAGE_KEYS.selectedAddressId, userId), ''),
  );
  const [selectedHub, setSelectedHub] = useState<DeliveryHub>(() =>
    readJson(STORAGE_KEYS.hub, DEFAULT_DELIVERY_HUB),
  );
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(() =>
    readJson(userStorageKey(STORAGE_KEYS.coupon, userId), null),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJson(userStorageKey(STORAGE_KEYS.orders, userId), []),
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    readJson(userStorageKey(STORAGE_KEYS.payments, userId), []),
  );

  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isLocationModalOpen, setLocationModalOpen] = useState(false);
  const { showToast } = useNotifications();

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [prodRes, catRes, coupRes, cfgRes] = await Promise.allSettled([
        villageMartApi.getProducts({ pageNumber: 1, pageSize: 100 }),
        villageMartApi.getCategories(),
        villageMartApi.getCoupons({ pageNumber: 1, pageSize: 50 }),
        portalService.getPlatformConfig(),
      ]);

      const categoryList =
        catRes.status === 'fulfilled' && Array.isArray(catRes.value) ? catRes.value : [];
      const categorySlugs = new Map<number, string>();
      categoryList.forEach((category) => {
        if (category.numericId != null) {
          categorySlugs.set(category.numericId, toSlug(category.categoryName, 'general'));
        }
      });

      if (prodRes.status === 'fulfilled') {
        const list = Array.isArray(prodRes.value?.data) ? prodRes.value.data : [];
        setProducts(list.map((product) => mapApiProduct(product, categorySlugs)));
      } else {
        setProducts([]);
      }

      if (catRes.status === 'fulfilled') {
        setCategories(categoryList.map((category, idx) => mapApiCategory(category, idx)));
      } else {
        setCategories([]);
      }

      if (coupRes.status === 'fulfilled') {
        const list = Array.isArray(coupRes.value?.data) ? coupRes.value.data : [];
        setCoupons(list.filter((c) => c.isActive).map(mapApiCoupon));
      } else {
        setCoupons([]);
      }

      if (cfgRes.status === 'fulfilled' && cfgRes.value?.data?.data) {
        const cfg = cfgRes.value.data.data;
        if (typeof cfg.freeDeliveryThreshold === 'number') {
          setFreeDeliveryThreshold(cfg.freeDeliveryThreshold);
        }
        if (typeof cfg.defaultDeliveryFee === 'number') {
          setDeliveryFeeRate(cfg.defaultDeliveryFee);
        }
        if (typeof cfg.handlingFee === 'number') {
          setHandlingFeeRate(cfg.handlingFee);
        }
      }

      if (prodRes.status === 'rejected' && catRes.status === 'rejected') {
        setCatalogError('Unable to reach backend catalog API. Please verify API server is running.');
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refreshCatalog();
    }, 0);
    return () => window.clearTimeout(id);
  }, [refreshCatalog]);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    wishlistRef.current = wishlist;
  }, [wishlist]);

  useEffect(() => {
    if (userId === null || catalogLoading || cartHydrated) return;

    let active = true;
    void villageMartApi
      .getCartSummary()
      .then(async (summary) => {
        if (!active) return;
        const merged = [...cartRef.current];

        for (const item of summary.items ?? []) {
          const product = products.find((candidate) => candidate.id === item.productId);
          if (!product) continue;
          const displayVariant = product.variants[0];
          const backendVariantId = item.variantId ?? null;
          const existingIndex = merged.findIndex(
            (candidate) =>
              candidate.productId === item.productId &&
              (candidate.backendVariantId ?? null) === backendVariantId,
          );
          const serverItem: CartItem = {
            productId: item.productId,
            variantId: displayVariant?.id ?? `${item.productId}-default`,
            variantLabel: item.variantLabel || displayVariant?.label || '1 pack',
            quantity: item.quantity,
            backendVariantId,
          };

          if (existingIndex < 0) {
            merged.push(serverItem);
          } else {
            merged[existingIndex] = {
              ...merged[existingIndex],
              ...serverItem,
              quantity: Math.max(merged[existingIndex].quantity, item.quantity),
            };
          }
        }

        setCart(merged);
        setCartHydrated(true);

        await Promise.all(
          merged.map(async (item) => {
            const response = await villageMartApi.saveCartItem({
              productId: item.productId,
              variantId: item.backendVariantId ?? null,
              quantity: item.quantity,
            });
            if (!response.success) {
              throw new Error(response.message || 'A cart item could not be synchronized.');
            }
          }),
        );
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCartHydrated(true);
        showToast({
          title: 'Cart sync failed',
          body: getErrorMessage(error),
          variant: 'warning',
        });
      });

    return () => {
      active = false;
    };
  }, [cartHydrated, catalogLoading, products, showToast, userId]);

  useEffect(() => {
    if (userId === null || wishlistHydrated) return;

    let active = true;
    void villageMartApi
      .getWishlist()
      .then(async (rows) => {
        if (!active) return;
        const serverIds = new Set(
          rows
            .map((row) => {
              if (!row || typeof row !== 'object') return NaN;
              const record = row as Record<string, unknown>;
              return Number(record.productId ?? record.ProductId);
            })
            .filter((id) => Number.isSafeInteger(id) && id > 0),
        );
        const mergedIds = new Set([...wishlistRef.current, ...serverIds]);
        setWishlist([...mergedIds]);
        setWishlistHydrated(true);

        await Promise.all(
          [...wishlistRef.current]
            .filter((id) => !serverIds.has(id))
            .map((productId) => villageMartApi.addWishlistItem(productId)),
        );
      })
      .catch((error: unknown) => {
        if (!active) return;
        setWishlistHydrated(true);
        showToast({
          title: 'Wishlist sync failed',
          body: getErrorMessage(error),
          variant: 'warning',
        });
      });

    return () => {
      active = false;
    };
  }, [showToast, userId, wishlistHydrated]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.cart, userId), JSON.stringify(cart));
  }, [cart, userId]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.wishlist, userId), JSON.stringify(wishlist));
  }, [userId, wishlist]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.addresses, userId), JSON.stringify(addresses));
  }, [addresses, userId]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.selectedAddressId, userId), JSON.stringify(selectedAddressId));
  }, [selectedAddressId, userId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.hub, JSON.stringify(selectedHub));
  }, [selectedHub]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.coupon, userId), JSON.stringify(appliedCoupon));
  }, [appliedCoupon, userId]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.orders, userId), JSON.stringify(orders));
  }, [orders, userId]);

  useEffect(() => {
    localStorage.setItem(userStorageKey(STORAGE_KEYS.payments, userId), JSON.stringify(payments));
  }, [payments, userId]);

  const persistCartQuantity = useCallback(
    async (item: CartItem, quantity: number) => {
      if (userId === null || !cartHydrated) return;
      try {
        const response = await villageMartApi.saveCartItem({
          productId: item.productId,
          variantId: item.backendVariantId ?? null,
          quantity,
        });
        if (!response.success) {
          throw new Error(response.message || 'The cart update was rejected.');
        }
      } catch (error) {
        showToast({
          title: 'Cart update failed',
          body: `${getErrorMessage(error)} Your changes remain on this device.`,
          variant: 'warning',
        });
      }
    },
    [cartHydrated, showToast, userId],
  );

  const resolveVariant = useCallback(
    (productId: number, variantId?: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return null;
      const variant =
        (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ??
        product.variants[0];
      return { product, variant };
    },
    [products],
  );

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
      const existing = cart.find(
        (item) => item.productId === productId && item.variantId === variant.id,
      );
      const quantity = Math.min(20, (existing?.quantity ?? 0) + 1);
      const item: CartItem = existing ?? {
        productId,
        variantId: variant.id,
        variantLabel: variant.label,
        quantity,
      };
      setCart((prev) =>
        existing
          ? prev.map((current) =>
              current.productId === productId && current.variantId === variant.id
                ? { ...current, quantity }
                : current,
            )
          : [...prev, item],
      );
      void persistCartQuantity(item, quantity);
    },
    [cart, persistCartQuantity, resolveVariant],
  );

  const incrementCartItem = useCallback(
    (productId: number, variantId?: string) => {
      const resolved = resolveVariant(productId, variantId);
      if (!resolved) return;
      const targetVariantId = variantId ?? resolved.variant.id;
      const existing = cart.find(
        (item) => item.productId === productId && item.variantId === targetVariantId,
      );
      if (!existing) return;
      const quantity = Math.min(20, existing.quantity + 1);
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === targetVariantId
            ? { ...item, quantity }
            : item,
        ),
      );
      void persistCartQuantity(existing, quantity);
    },
    [cart, persistCartQuantity, resolveVariant],
  );

  const decrementCartItem = useCallback(
    (productId: number, variantId?: string) => {
      const target =
        (variantId
          ? cart.find((item) => item.productId === productId && item.variantId === variantId)
          : cart.find((item) => item.productId === productId)) ?? null;
      if (!target) return;
      const quantity = target.quantity - 1;
      setCart((prev) =>
        quantity <= 0
          ? prev.filter(
              (item) =>
                !(item.productId === target.productId && item.variantId === target.variantId),
            )
          : prev.map((item) =>
              item.productId === target.productId && item.variantId === target.variantId
                ? { ...item, quantity }
                : item,
            ),
      );
      void persistCartQuantity(target, Math.max(0, quantity));
    },
    [cart, persistCartQuantity],
  );

  const removeFromCart = useCallback(
    (productId: number, variantId?: string) => {
      const removed = cart.filter(
        (item) =>
          item.productId === productId &&
          (!variantId || item.variantId === variantId),
      );
      setCart((prev) =>
        prev.filter(
          (item) =>
            item.productId !== productId ||
            (variantId !== undefined && item.variantId !== variantId),
        ),
      );
      removed.forEach((item) => void persistCartQuantity(item, 0));
    },
    [cart, persistCartQuantity],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    if (userId !== null && cartHydrated) {
      void villageMartApi.clearCart().then((response) => {
        if (!response.success) {
          throw new Error(response.message || 'The cart could not be cleared.');
        }
      }).catch((error: unknown) => {
        showToast({
          title: 'Cart could not be cleared on the server',
          body: getErrorMessage(error),
          variant: 'warning',
        });
      });
    }
  }, [cartHydrated, showToast, userId]);

  const toggleWishlist = useCallback(
    (productId: number) => {
      const adding = !wishlist.includes(productId);
      setWishlist((prev) =>
        adding
          ? prev.includes(productId) ? prev : [...prev, productId]
          : prev.filter((id) => id !== productId),
      );
      if (userId === null || !wishlistHydrated) return;

      const request = adding
        ? villageMartApi.addWishlistItem(productId)
        : villageMartApi.removeWishlistItem(productId);
      void request.catch((error: unknown) => {
        showToast({
          title: 'Wishlist sync failed',
          body: `${getErrorMessage(error)} Your change remains on this device.`,
          variant: 'warning',
        });
      });
    },
    [showToast, userId, wishlist, wishlistHydrated],
  );

  const isInWishlist = useCallback(
    (productId: number) => wishlist.includes(productId),
    [wishlist],
  );

  const selectHub = useCallback((hubId: string) => {
    if (hubId === DEFAULT_DELIVERY_HUB.id) {
      setSelectedHub(DEFAULT_DELIVERY_HUB);
    }
  }, []);

  const selectHubByPincode = useCallback((pincode: string, areaLabel?: string) => {
    const customHub: DeliveryHub = {
      id: `hub-${pincode}`,
      area: areaLabel || `PIN ${pincode}`,
      city: '',
      pincode,
      etaMinutes: 10,
      hubName: `VillageMart Zone (${pincode})`,
    };
    setSelectedHub(customHub);
    return customHub;
  }, []);

  const addAddress = useCallback((addr: Omit<SavedAddress, 'id'> & { id?: string }) => {
    const created: SavedAddress = {
      ...addr,
      id: addr.id ?? `addr-${Date.now()}`,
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
        if (selectedAddressId === id) {
          setSelectedAddressId(next[0]?.id ?? '');
        }
        return next;
      });
    },
    [selectedAddressId],
  );

  const cartSummary = useMemo(() => {
    const detailedItems = cart
      .map((cartItem) => {
        const product = products.find((p) => p.id === cartItem.productId);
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

    const deliveryFee =
      itemCount === 0 || subtotal > freeDeliveryThreshold ? 0 : deliveryFeeRate;
    const handlingFee = itemCount === 0 ? 0 : handlingFeeRate;
    const total = Number(
      Math.max(0, subtotal - discount + deliveryFee + handlingFee).toFixed(2),
    );

    const targetForFree = freeDeliveryThreshold + 1;
    const amountForFreeDelivery =
      subtotal > freeDeliveryThreshold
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
  }, [appliedCoupon, cart, deliveryFeeRate, freeDeliveryThreshold, handlingFeeRate, products]);

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a promo code to apply.' };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!found) {
        return { ok: false, message: `Promo code "${normalized}" is invalid or inactive.` };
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
    [cartSummary.subtotal, coupons],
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
      const orderId = params.orderNumber || `VM-${Date.now()}`;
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
        riderName: 'Pending assignment',
        riderPhone: '',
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
    [appliedCoupon?.code, cartSummary, clearCart, selectedHub.etaMinutes],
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
    (items: ReorderItem[]): ReorderResult => {
      let addedItems = 0;
      const unavailableItems: string[] = [];

      items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        const variant =
          product?.variants.find((v) => v.label === item.variantLabel) ??
          product?.variants[0];
        if (!product || !variant || !Number.isFinite(item.quantity) || item.quantity <= 0) {
          unavailableItems.push(item.title || `Product #${item.productId}`);
          return;
        }
        for (let q = 0; q < Math.min(20, Math.floor(item.quantity)); q += 1) {
          addToCart(product.id, variant.id);
        }
        addedItems += 1;
      });

      if (addedItems > 0) setCartDrawerOpen(true);
      return { addedItems, unavailableItems };
    },
    [addToCart, products],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      coupons,
      catalogLoading,
      catalogError,
      freeDeliveryThreshold,
      deliveryFeeRate,
      handlingFeeRate,
      refreshCatalog,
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
      catalogError,
      catalogLoading,
      categories,
      clearCart,
      coupons,
      decrementCartItem,
      deliveryFeeRate,
      freeDeliveryThreshold,
      getCartQuantity,
      handlingFeeRate,
      incrementCartItem,
      isCartDrawerOpen,
      isInWishlist,
      isLocationModalOpen,
      orders,
      payments,
      placeOrder,
      products,
      refreshCatalog,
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

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  return (
    <StoreProviderContent key={userId ?? 'guest'} userId={userId}>
      {children}
    </StoreProviderContent>
  );
};
