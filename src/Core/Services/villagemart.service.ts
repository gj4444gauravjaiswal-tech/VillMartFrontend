import { http } from '../Http/http.client';
import type { ApiResponse } from '../Models/api.models';

export interface PaginationResult<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}

export interface CategoryDto {
  id: string;
  numericId?: number | null;
  categoryName: string;
  categoryImage?: string | null;
}

export interface AdminCategoryCommissionDto {
  categoryId: number;
  categoryName: string;
  commissionRate: number;
  isActive: boolean;
}

export interface CategorySectionDto {
  idNumeric: number;
  id: string;
  catSectionTitle: string;
  catSectionName?: string | null;
  catId?: number | null;
  categoryPublicId?: string | null;
  categoryName?: string | null;
  catSectionImage?: string | null;
  slug?: string | null;
  displayOrder: number;
  productCount: number;
}

export interface ApiProductDto {
  numericId: number;
  id: string;
  shopkeeperId?: string | null;
  shopkeeperPublicId?: string | null;
  shopName?: string | null;
  productTitle: string;
  productName: string;
  slug?: string | null;
  brand?: string | null;
  unit?: string | null;
  price: number;
  oldPrice?: number | null;
  discountPercent?: number | null;
  stockQuantity: number;
  etaMinutes: number;
  isOrganic: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  rating: number;
  reviewCount: number;
  productCatSec?: number | null;
  categorySectionPublicId?: string | null;
  catSectionTitle?: string | null;
  catSectionName?: string | null;
  catId?: number | null;
  categoryPublicId?: string | null;
  categoryName?: string | null;
  productDesc?: string | null;
  productImage?: string | null;
  highlightsJson?: string | null;
}

export interface ShopkeeperDto {
  numericId: number;
  id: string;
  userId: number;
  companyName: string;
  shopName: string;
  slug?: string | null;
  ownerName: string;
  email: string;
  phone: string;
  gstNumber?: string | null;
  panNumber?: string | null;
  fssaiLicense?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  ifscCode?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  address: string;
  cityId?: number | null;
  cityName?: string | null;
  stateId?: number | null;
  stateName?: string | null;
  countryId?: number | null;
  countryName?: string | null;
  pincode: string;
  approvalStatus: 'Pending' | 'Approved' | 'Rejected' | 'Suspended' | string;
  approvedAt?: string | null;
  rejectionReason?: string | null;
  commissionPercent: number;
  rating: number;
  deliveryEtaMinutes: number;
  totalProducts: number;
  totalOrders: number;
  createdAt: string;
}

export interface ShopkeeperDashboardDto {
  totalProducts: number;
  lowStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  grossSales?: number;
  adminCommissionDeducted?: number;
  totalRevenue: number;
  activeCoupons: number;
}

export interface ShopkeeperCustomerDto {
  userId: number;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface CouponDto {
  numericId: number;
  id: string;
  shopkeeperId?: number | null;
  shopName?: string | null;
  code: string;
  title: string;
  description?: string | null;
  discountType: 'Percent' | 'Flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  validFrom?: string | null;
  validTo?: string | null;
  isActive: boolean;
}

export interface ApiUserAddressDto {
  numericId: number;
  id: string;
  userId: number;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  landmark?: string | null;
  city: string;
  state?: string | null;
  pincode: string;
  isDefault: boolean;
}

export interface ApiOrderItemDto {
  id: number;
  orderId: number;
  productId?: number | null;
  shopkeeperId?: number | null;
  productTitle: string;
  variantLabel?: string | null;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  commissionPercent?: number;
  adminCommissionAmount?: number;
  shopkeeperNetAmount?: number;
  itemStatus: string;
}

export interface ApiOrderStatusHistoryDto {
  id: number;
  orderId: number;
  orderStatus: string;
  remarks?: string | null;
  updatedByRole?: string | null;
  createdAt: string;
}

export interface ApiOrderDto {
  id: number;
  publicId: string;
  orderNumber: string;
  userId: number;
  customerName?: string | null;
  customerEmail?: string | null;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPincode: string;
  deliverySlot: string;
  etaMinutes: number;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  handlingFee: number;
  totalAmount: number;
  adminCommissionTotal?: number;
  shopkeeperNetTotal?: number;
  couponCode?: string | null;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryPartnerId?: number | null;
  deliveryPartnerName?: string | null;
  deliveryPartnerPhone?: string | null;
  hubName?: string | null;
  itemCount: number;
  createdAt: string;
  deliveredAt?: string | null;
  items: ApiOrderItemDto[];
  statusHistory: ApiOrderStatusHistoryDto[];
}

export interface ApiPaymentDto {
  numericId: number;
  id: string;
  orderId: number;
  orderNumber: string;
  userId: number;
  customerName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  paymentStatus: string;
  failureReason?: string | null;
  createdAt: string;
}

export interface ApiCartItemDto {
  id: number;
  productId: number;
  variantId?: number | null;
  productTitle: string;
  variantLabel?: string | null;
  quantity: number;
}

export interface ApiCartSummaryDto {
  items: ApiCartItemDto[];
  totalItems: number;
  subtotal: number;
  discountAmount: number;
  appliedCouponCode?: string | null;
  deliveryFee: number;
  handlingFee: number;
  grandTotal: number;
}

export interface AdminDashboardDto {
  totalUsers: number;
  totalShopkeepers: number;
  pendingShopkeepers: number;
  totalProducts: number;
  totalOrders: number;
  activeOrders: number;
  grossRevenue: number;
  totalAdminCommission?: number;
  totalShopkeeperEarnings?: number;
  totalDeliveryPartners: number;
}

export interface AdminCommissionLedgerDto {
  orderItemId: number;
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  orderCreatedAt: string;
  productId?: number | null;
  productTitle: string;
  variantLabel?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  commissionPercent: number;
  adminCommissionAmount: number;
  shopkeeperNetAmount: number;
  shopkeeperId?: number | null;
  shopName: string;
  companyName: string;
}

export interface AdminUserDto {
  id: number;
  publicId: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  roleName: string;
  status: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  shopName?: string | null;
  shopApprovalStatus?: string | null;
  totalOrders: number;
}

export interface DeliveryPartnerDto {
  id: number;
  publicId: string;
  fullName: string;
  phone: string;
  email?: string | null;
  vehicleType: string;
  vehicleNumber?: string | null;
  hubName?: string | null;
  isAvailable: boolean;
  isVerified: boolean;
  rating: number;
  activeDeliveries: number;
}

/**
 * Safely extracts an array from single- or double-wrapped ApiResponse payloads
 * (e.g. AdminPortalController double-wraps _adminService results in ApiResponse.Ok).
 */
function unwrapArray<T>(input: unknown): T[] {
  let cur: unknown = input;
  for (let i = 0; i < 4; i++) {
    if (Array.isArray(cur)) return cur as T[];
    if (cur && typeof cur === 'object') {
      const obj = cur as Record<string, unknown>;
      if (Array.isArray(obj.data)) return obj.data as T[];
      if (Array.isArray(obj.items)) return obj.items as T[];
      if ('data' in obj && obj.data !== cur) {
        cur = obj.data;
        continue;
      }
      if ('items' in obj && obj.items !== cur) {
        cur = obj.items;
        continue;
      }
    }
    break;
  }
  return [];
}

function unwrapPaginationMeta(input: unknown): {
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
} {
  let cur: unknown = input;
  for (let i = 0; i < 3; i++) {
    if (cur && typeof cur === 'object') {
      const obj = cur as Record<string, unknown>;
      if (typeof obj.totalRecords === 'number' || typeof obj.pageNumber === 'number') {
        return {
          pageNumber: Number(obj.pageNumber ?? 1),
          pageSize: Number(obj.pageSize ?? 20),
          totalRecords: Number(obj.totalRecords ?? 0),
          totalPages: Number(obj.totalPages ?? 1),
        };
      }
      if ('data' in obj && obj.data !== cur) {
        cur = obj.data;
        continue;
      }
    }
    break;
  }
  return { pageNumber: 1, pageSize: 20, totalRecords: 0, totalPages: 1 };
}

export const villageMartApi = {
  // Categories (uses public/GUID CategorySectionController endpoints matching tbl_Category & sp_manageCategory)
  async getCategories(id?: string): Promise<CategoryDto[]> {
    const res = await http.get<ApiResponse<CategoryDto[]>>('/api/CategorySection/Get-Category', {
      params: id ? { Id: id } : undefined,
    });
    return res.data.data ?? [];
  },

  async saveCategory(formData: FormData): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>(
      '/api/CategorySection/Save-Category',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data;
  },

  async deleteCategory(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>(
      '/api/CategorySection/Delete-Category',
      { params: { id } },
    );
    return res.data;
  },

  // Category Sections
  async getCategorySections(params?: {
    id?: string;
    catId?: number;
    categoryPublicId?: string;
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
  }): Promise<PaginationResult<CategorySectionDto>> {
    const res = await http.get<ApiResponse<PaginationResult<CategorySectionDto>>>(
      '/api/CategorySection/Get-CategorySection',
      { params },
    );
    return res.data.data;
  },

  async saveCategorySection(formData: FormData): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>(
      '/api/CategorySection/Save-CategorySection',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data;
  },

  async deleteCategorySection(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>(
      '/api/CategorySection/Delete-CategorySection',
      { params: { id } },
    );
    return res.data;
  },

  // Products
  async getProducts(params?: {
    id?: string;
    categoryId?: number;
    categoryPublicId?: string;
    productCatSec?: number;
    catSectionPublicId?: string;
    shopkeeperId?: number;
    isOrganic?: boolean;
    onlyDeals?: boolean;
    searchTerm?: string;
    sortBy?: string;
    sortOrder?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<ApiProductDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ApiProductDto>>>(
      '/api/Product/Get-Product',
      { params },
    );
    return res.data.data;
  },

  async saveProduct(formData: FormData): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>('/api/Product/Save-Product', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async deleteProduct(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/Product/Delete-Product', {
      params: { id },
    });
    return res.data;
  },

  // Shopkeepers
  async saveShopkeeper(formData: FormData): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>(
      '/api/Shopkeeper/Save-Shopkeeper',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data;
  },

  async getShopkeepers(params?: {
    id?: string;
    approvalStatus?: string;
    searchTerm?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<ShopkeeperDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ShopkeeperDto>>>(
      '/api/Shopkeeper/Get-Shopkeeper',
      { params },
    );
    return res.data.data;
  },

  async getMyShop(): Promise<ShopkeeperDto> {
    const res = await http.get<ApiResponse<ShopkeeperDto>>('/api/Shopkeeper/My-Shop');
    return res.data.data;
  },

  async getShopkeeperDashboard(): Promise<ShopkeeperDashboardDto> {
    const res = await http.get<ApiResponse<ShopkeeperDashboardDto>>('/api/Shopkeeper/Dashboard');
    return res.data.data;
  },

  async getShopkeeperCustomers(params?: {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
  }): Promise<PaginationResult<ShopkeeperCustomerDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ShopkeeperCustomerDto>>>(
      '/api/Shopkeeper/Customers',
      { params },
    );
    return res.data.data;
  },

  async approveShopkeeper(payload: {
    id: string;
    approvalStatus: string;
    rejectionReason?: string;
    commissionPercent?: number;
  }): Promise<ApiResponse<unknown>> {
    const res = await http.put<ApiResponse<unknown>>(
      '/api/Shopkeeper/Approve-Shopkeeper',
      payload,
    );
    return res.data;
  },

  async deleteShopkeeper(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/Shopkeeper/Delete-Shopkeeper', {
      params: { id },
    });
    return res.data;
  },

  // Coupons
  async saveCoupon(payload: Partial<CouponDto>): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>('/api/Coupon/Save-Coupon', payload);
    return res.data;
  },

  async getCoupons(params?: {
    shopkeeperId?: number;
    searchTerm?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<CouponDto>> {
    const res = await http.get<ApiResponse<PaginationResult<CouponDto>>>(
      '/api/Coupon/Get-Coupon',
      { params },
    );
    return res.data.data;
  },

  async validateCoupon(code: string, subtotal: number): Promise<ApiResponse<Record<string, unknown>>> {
    const res = await http.get<ApiResponse<Record<string, unknown>>>(
      '/api/Coupon/Validate-Coupon',
      { params: { code, subtotal } },
    );
    return res.data;
  },

  async deleteCoupon(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/Coupon/Delete-Coupon', {
      params: { id },
    });
    return res.data;
  },

  // Cart
  async getCartSummary(params?: {
    couponCode?: string;
    distanceKm?: number;
    customerLat?: number;
    customerLng?: number;
    shopLat?: number;
    shopLng?: number;
  }): Promise<ApiCartSummaryDto> {
    const res = await http.get<ApiResponse<ApiCartSummaryDto>>('/api/Cart/Get-Cart', { params });
    return res.data.data;
  },

  async saveCartItem(payload: {
    productId: number;
    variantId?: number | null;
    quantity: number;
  }): Promise<ApiResponse<{ id: number; publicId: string }>> {
    const res = await http.post<ApiResponse<{ id: number; publicId: string }>>(
      '/api/Cart/Save-Item',
      payload,
    );
    return res.data;
  },

  async clearCart(): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/Cart/Clear-Cart');
    return res.data;
  },

  // Customer wishlist
  async getWishlist(): Promise<unknown[]> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/customer/wishlist');
    const payload = res.data.data;
    return Array.isArray(payload) ? payload : [];
  },

  async addWishlistItem(productId: number): Promise<ApiResponse<boolean>> {
    const res = await http.post<ApiResponse<boolean>>('/api/v1/customer/wishlist', { productId });
    return res.data;
  },

  async removeWishlistItem(productId: number): Promise<ApiResponse<boolean>> {
    const res = await http.delete<ApiResponse<boolean>>(
      `/api/v1/customer/wishlist/items/${productId}`,
    );
    return res.data;
  },

  // User Addresses
  async saveAddress(payload: Partial<ApiUserAddressDto>): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>('/api/UserAddress/Save-Address', payload);
    return res.data;
  },

  async getAddresses(): Promise<PaginationResult<ApiUserAddressDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ApiUserAddressDto>>>(
      '/api/UserAddress/Get-Address',
    );
    return res.data.data;
  },

  async deleteAddress(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/UserAddress/Delete-Address', {
      params: { id },
    });
    return res.data;
  },

  // Orders
  async saveOrder(payload: Record<string, unknown>): Promise<ApiResponse<Record<string, unknown>>> {
    const res = await http.post<ApiResponse<Record<string, unknown>>>(
      '/api/Order/Save-Order',
      payload,
    );
    return res.data;
  },

  async getOrders(params?: {
    id?: string;
    orderStatus?: string;
    searchTerm?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<ApiOrderDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ApiOrderDto>>>(
      '/api/Order/Get-Order',
      { params },
    );
    return res.data.data;
  },

  async cancelOrder(id: string): Promise<ApiResponse<unknown>> {
    const res = await http.delete<ApiResponse<unknown>>('/api/Order/Delete-Order', {
      params: { id },
    });
    return res.data;
  },

  // Razorpay Payments
  async createRazorpayOrder(orderId: number): Promise<{
    razorpayOrderId: string;
    amountInPaise: number;
    currency: string;
    keyId: string;
    isSimulated: boolean;
    orderId: number;
    orderNumber: string;
  }> {
    const res = await http.post<
      ApiResponse<{
        razorpayOrderId: string;
        amountInPaise: number;
        currency: string;
        keyId: string;
        isSimulated: boolean;
        orderId: number;
        orderNumber: string;
      }>
    >('/api/Payment/Create-Razorpay-Order', { orderId });
    return res.data.data;
  },

  async verifyRazorpayPayment(payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>(
      '/api/Payment/Verify-Razorpay-Payment',
      payload,
    );
    return res.data;
  },

  async getPayments(params?: {
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<ApiPaymentDto>> {
    const res = await http.get<ApiResponse<PaginationResult<ApiPaymentDto>>>(
      '/api/Payment/Get-Payment',
      { params },
    );
    return res.data.data;
  },

  // Admin (/api/v1/admin/*)
  async getAdminDashboard(): Promise<AdminDashboardDto> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/admin/dashboard');
    let payload: unknown = res.data.data;
    for (let depth = 0; depth < 3; depth += 1) {
      if (!payload || typeof payload !== 'object' || !('data' in payload)) break;
      const nested = payload.data;
      if (!nested || typeof nested !== 'object') break;
      payload = nested;
    }
    const d = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
    const readNumber = (...keys: string[]) => {
      for (const key of keys) {
        const value = d[key];
        if (value !== null && value !== undefined && value !== '') {
          const parsed = Number(value);
          if (Number.isFinite(parsed)) return parsed;
        }
      }
      return 0;
    };
    return {
      totalUsers: readNumber('totalUsers', 'totalCustomers'),
      totalShopkeepers: readNumber('totalShopkeepers', 'totalShops'),
      pendingShopkeepers: readNumber('pendingShopkeepers', 'pendingApprovals'),
      totalProducts: readNumber('totalProducts'),
      totalOrders: readNumber('totalOrders'),
      activeOrders: readNumber('activeOrders', 'pendingOrders'),
      grossRevenue: readNumber('grossRevenue', 'totalRevenue'),
      totalAdminCommission: readNumber('totalAdminCommission', 'totalCommissions'),
      totalShopkeeperEarnings: readNumber('totalShopkeeperEarnings'),
      totalDeliveryPartners: readNumber('totalDeliveryPartners'),
    };
  },

  async getAdminUsers(params?: {
    roleName?: string;
    status?: boolean;
    searchTerm?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<AdminUserDto>> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/admin/users', { params });
    const raw = res.data.data;
    const rows = unwrapArray<AdminUserDto>(raw);
    const meta = unwrapPaginationMeta(raw);
    return {
      data: rows,
      pageNumber: meta.pageNumber,
      pageSize: meta.pageSize,
      totalRecords: meta.totalRecords || rows.length,
      totalPages: meta.totalPages,
    };
  },

  async saveAdminUser(payload: {
    userId: number;
    roleName?: string;
    status?: boolean;
  }): Promise<ApiResponse<unknown>> {
    const res = await http.post<ApiResponse<unknown>>('/api/v1/admin/users/save', payload);
    return res.data;
  },

  async getDeliveryPartners(): Promise<DeliveryPartnerDto[]> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/admin/delivery-partners');
    return unwrapArray<DeliveryPartnerDto>(res.data.data);
  },

  async getAdminCommissionLedger(params?: {
    shopkeeperId?: number;
    searchTerm?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginationResult<AdminCommissionLedgerDto>> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/admin/commission-ledger', { params });
    const raw = res.data.data;
    const rows = unwrapArray<AdminCommissionLedgerDto>(raw);
    const meta = unwrapPaginationMeta(raw);
    return {
      data: rows,
      pageNumber: meta.pageNumber,
      pageSize: meta.pageSize,
      totalRecords: meta.totalRecords || rows.length,
      totalPages: meta.totalPages,
    };
  },

  async getCategoryCommissions(): Promise<AdminCategoryCommissionDto[]> {
    const res = await http.get<ApiResponse<unknown>>('/api/v1/admin/category-commissions');
    return unwrapArray<AdminCategoryCommissionDto>(res.data.data);
  },

  async saveCategoryCommission(payload: { categoryId: number; commissionRate: number }): Promise<ApiResponse<boolean>> {
    const res = await http.post<ApiResponse<boolean>>('/api/v1/admin/category-commissions', payload);
    return res.data;
  },
};
