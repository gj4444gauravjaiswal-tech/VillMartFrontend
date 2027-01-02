import { http } from '@/Core/Http/http.client';
import type { ApiResponse } from '@/Core/Models/api.models';

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}

export interface AdminDashboardSummary {
  totalCustomers?: number;
  totalUsers?: number;
  totalSellers?: number;
  totalShopkeepers?: number;
  totalShops?: number;
  totalDeliveryPartners?: number;
  totalProducts?: number;
  totalOrders?: number;
  pendingOrders?: number;
  activeOrders?: number;
  pendingApprovals?: number;
  pendingShopkeepers?: number;
  openTickets?: number;
  totalRevenue?: number;
  grossRevenue?: number;
  totalCommissions?: number;
  totalAdminCommission?: number;
}

export interface AdminShopRow {
  shopkeeperId: number;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  deliveryMode: number;
  deliveryRadiusKm: number;
  isOpen: boolean;
  isApproved: boolean;
  rating: number;
}

export interface AdminSellerRow {
  shopkeeperId: number;
  userId?: number;
  shopName: string;
  companyName?: string;
  ownerName: string;
  email: string;
  phone: string;
  approvalStatus?: string;
  isApproved?: boolean;
  commissionPercent?: number;
  gstNumber?: string;
  panNumber?: string;
  createdAt?: string;
}

export interface AdminProductRow {
  productId?: number;
  numericId?: number;
  id?: string | number;
  productName?: string;
  productTitle?: string;
  categoryName?: string;
  shopName?: string;
  price: number;
  oldPrice?: number;
  stockQuantity?: number;
  isApproved?: boolean;
  status?: string | boolean;
  productImage?: string;
}

export interface AdminDeliveryRow {
  assignmentId?: number;
  id?: number;
  sellerOrderId?: number;
  sellerOrderNumber?: string;
  orderNumber?: string;
  shopName?: string;
  partnerName?: string;
  deliveryPartnerId?: number;
  assignmentStatus?: string;
  status?: string;
  distanceKm?: number;
  deliveryFee?: number;
  assignedAt?: string;
}

export interface AdminPaymentRow {
  paymentId?: number;
  id?: number | string;
  orderId?: number;
  orderNumber?: string;
  customerName?: string;
  amount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  razorpayPaymentId?: string;
  createdAt?: string;
}

export interface AdminRefundRow {
  refundId?: number;
  id?: number;
  orderId?: number;
  orderNumber?: string;
  amount: number;
  reason?: string;
  refundStatus?: string;
  status?: string;
  createdAt?: string;
}

export interface ReturnRequestRow {
  id?: number;
  returnRequestId?: number;
  publicId?: string;
  orderId?: number;
  orderNumber?: string;
  customerName?: string;
  requestType?: string;
  reason?: string;
  refundAmount?: number;
  returnStatus?: string;
  status?: string;
  createdAt?: string;
}

export interface SellerOrderRow {
  sellerOrderId: number;
  parentOrderId: number;
  sellerOrderNumber: string;
  shopName: string;
  deliveryMode: number;
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

export interface SupportTicketRow {
  id: number;
  publicId: string;
  ticketNumber: string;
  userId: number;
  category: string;
  subject: string;
  priority: string;
  ticketStatus: string;
  assignedTo?: number | null;
  createdAt: string;
}

export interface SettlementRow {
  id: number;
  publicId: string;
  partyName: string;
  partyType: string;
  grossAmount: number;
  commissionDeducted: number;
  netPayable: number;
  settlementStatus: string;
  createdAt: string;
}

export interface ReportRow {
  label: string;
  orderCount: number;
  grossSales: number;
  netAmount: number;
}

export interface SellerInventoryRow {
  shopProductId: number;
  productId: number;
  productName: string;
  sellingPrice: number;
  mrp: number;
  availableQuantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
}

export interface InventoryMovementRow {
  id?: number;
  shopProductId?: number;
  productName?: string;
  transactionType: string;
  quantity: number;
  remarks?: string;
  createdAt: string;
}

export interface SellerDashboardSummary {
  shopkeeperId: number;
  shopName: string;
  approvalStatus: string;
  isOpen: boolean;
  rating: number;
  commissionPercent: number;
  todaySales: number;
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  readyForPickup: number;
  pickedUpOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  grossSales: number;
  commissionDeducted: number;
  netEarnings: number;
  pendingSettlements: number;
  monthlySales: Array<{ label: string; orderCount: number; sales: number }>;
}

export interface SellerEarningsSummary {
  grossSales: number;
  commissionDeducted: number;
  netEarnings: number;
  pendingSettlement: number;
  totalOrders: number;
}

export interface SellerReviewRow {
  id: number;
  productId?: number;
  userId?: number;
  productName?: string | null;
  customerName?: string | null;
  rating?: number | null;
  title?: string | null;
  comment?: string | null;
  sellerResponse?: string | null;
  createdAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeSellerReview(value: unknown): SellerReviewRow {
  if (!isRecord(value)) {
    throw new Error('The seller reviews API returned an invalid review.');
  }

  const firstValue = (...keys: string[]) =>
    keys.map((key) => value[key]).find((item) => item !== undefined && item !== null);
  const optionalNumber = (item: unknown) => (typeof item === 'number' ? item : undefined);
  const optionalString = (item: unknown) =>
    typeof item === 'string' || item === null ? item : undefined;

  const id = firstValue('id', 'Id');
  if (typeof id !== 'number') {
    throw new Error('The seller reviews API returned a review without a numeric id.');
  }

  return {
    id,
    productId: optionalNumber(firstValue('productId', 'ProductId')),
    userId: optionalNumber(firstValue('userId', 'UserId')),
    productName: optionalString(firstValue('productName', 'ProductName')),
    customerName: optionalString(firstValue('customerName', 'CustomerName')),
    rating: optionalNumber(firstValue('rating', 'Rating')),
    title: optionalString(firstValue('title', 'Title')),
    comment: optionalString(firstValue('comment', 'reviewText', 'ReviewText')),
    sellerResponse: optionalString(firstValue('sellerResponse', 'sellerReply', 'SellerReply')),
    createdAt: optionalString(firstValue('createdAt', 'CreatedAt')) ?? '',
  };
}

export interface DeliveryJobRow {
  assignmentId: number;
  sellerOrderId: number;
  sellerOrderNumber: string;
  shopName: string;
  assignmentStatus: string;
  distanceKm: number;
  deliveryFee: number;
  deliveryMode: number;
  assignedAt: string;
  pickupAddress?: string;
  dropAddress?: string;
}

export interface DeliveryDashboardSummary {
  partnerId: number;
  fullName: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  isAvailable: boolean;
  isVerified: boolean;
  rating: number;
  currentLat?: number | null;
  currentLng?: number | null;
  lastLocationAt?: string | null;
  totalAssigned: number;
  newAssignments: number;
  activeDeliveries: number;
  completedDeliveries: number;
  failedDeliveries: number;
  cancelledDeliveries: number;
  todayCompleted: number;
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  totalEarnings: number;
  successRate: number;
}

export interface DeliveryEarnings {
  completedDeliveries: number;
  activeDeliveries: number;
  totalEarnings: number;
  pendingSettlement: number;
}

export interface DeliveryProfile {
  id?: number;
  fullName?: string;
  phone?: string;
  email?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  hubName?: string;
  isAvailable?: boolean;
  isVerified?: boolean;
  rating?: number;
}

export interface PlatformFeeConfig {
  id?: number;
  freeDeliveryThreshold: number;
  defaultDeliveryFee: number;
  handlingFee: number;
  defaultCommissionPercent: number;
  taxPercent: number;
  codEnabled: boolean;
  codMaxOrderAmount?: number;
}

export interface DeliverySlab {
  id: number;
  minOrderAmount: number;
  maxOrderAmount: number;
  deliveryFee: number;
  isActive: boolean;
}

export interface BannerDto {
  id?: number;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  linkUrl?: string;
  badgeText?: string;
}

export interface CustomerHomeDto {
  categories?: unknown[];
  banners?: BannerDto[];
  featuredProducts?: unknown[];
  deals?: unknown[];
  nearbyShops?: unknown[];
}

export const deliveryModeLabel = (mode: number) =>
  mode === 2 ? 'Seller Delivery' : mode === 3 ? 'Platform & Seller' : 'Platform Delivery';

/**
 * Safely unwraps arrays from single- or double-wrapped API responses.
 */
export function unwrapItems<T>(input: unknown): T[] {
  let cur: unknown = input;
  for (let i = 0; i < 4; i++) {
    if (Array.isArray(cur)) return cur as T[];
    if (cur && typeof cur === 'object') {
      const obj = cur as Record<string, unknown>;
      if (Array.isArray(obj.items)) return obj.items as T[];
      if (Array.isArray(obj.data)) return obj.data as T[];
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

export function unwrapResponseData(input: unknown): unknown {
  let current = input;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!current || typeof current !== 'object' || !('data' in current)) return current;
    const next = (current as Record<string, unknown>).data;
    if (next === current) return current;
    current = next;
  }
  return current;
}

export function unwrapPage<T>(input: unknown): { items: T[]; totalRecords: number } {
  let current = input;
  let reportedTotal: number | undefined;

  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(current)) {
      return { items: current as T[], totalRecords: reportedTotal ?? current.length };
    }
    if (!current || typeof current !== 'object') break;

    const record = current as Record<string, unknown>;
    const parsedTotal = Number(record.totalRecords);
    if (Number.isFinite(parsedTotal) && parsedTotal >= 0) reportedTotal = parsedTotal;
    if (Array.isArray(record.items)) {
      return {
        items: record.items as T[],
        totalRecords: reportedTotal ?? record.items.length,
      };
    }
    if (Array.isArray(record.data)) {
      return {
        items: record.data as T[],
        totalRecords: reportedTotal ?? record.data.length,
      };
    }
    if (!('data' in record) || record.data === current) break;
    current = record.data;
  }

  return { items: [], totalRecords: reportedTotal ?? 0 };
}

export const portalService = {
  // ── Admin Portal APIs (/api/v1/admin/*) ──────────────────────────────────
  getAdminDashboard: () =>
    http.get<ApiResponse<AdminDashboardSummary>>('/api/v1/admin/dashboard'),
  getAdminShops: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminShopRow>>>('/api/v1/admin/shops', { params: { pageSize } }),
  approveAdminShop: (id: number) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/shops/${id}/approve`, {}),
  updateShopStatus: (
    id: number,
    payload: { isApproved: boolean; isOpen: boolean; deliveryMode?: number; reason?: string },
  ) => http.put<ApiResponse<boolean>>(`/api/v1/admin/shops/${id}/status`, payload),
  getAdminSellers: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminSellerRow>>>('/api/v1/admin/sellers', { params: { pageSize } }),
  approveSeller: (id: number) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/sellers/${id}/approve`, {}),
  rejectSeller: (id: number, reason: string) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/sellers/${id}/reject`, {
      isApproved: false,
      isOpen: false,
      reason,
    }),
  getAdminProducts: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminProductRow>>>('/api/v1/admin/products', { params: { pageSize } }),
  updateAdminProductStatus: (id: number, payload: { isActive?: boolean; isApproved?: boolean; reason?: string }) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/products/${id}/status`, payload),
  getAdminOrders: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SellerOrderRow>>>('/api/v1/admin/orders', { params: { pageSize } }),
  getAdminOrderById: (id: number) =>
    http.get<ApiResponse<Record<string, unknown>>>(`/api/v1/admin/orders/${id}`),
  createOrderIntervention: (id: number, payload: { action: string; remarks: string }) =>
    http.post<ApiResponse<boolean>>(`/api/v1/admin/orders/${id}/interventions`, payload),
  getAdminDeliveries: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminDeliveryRow>>>('/api/v1/admin/deliveries', { params: { pageSize } }),
  assignDelivery: (id: number, partnerId: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/admin/deliveries/${id}/assign`, { partnerId }),
  reassignDelivery: (id: number, partnerId: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/admin/deliveries/${id}/reassign`, { partnerId }),
  getAdminPayments: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminPaymentRow>>>('/api/v1/admin/payments', { params: { pageSize } }),
  getAdminRefunds: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<AdminRefundRow>>>('/api/v1/admin/refunds', { params: { pageSize } }),
  approveRefund: (id: number) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/refunds/${id}/approve`, {}),
  getAdminReturns: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<ReturnRequestRow>>>('/api/v1/admin/returns', { params: { pageSize } }),
  updateAdminReturnStatus: (id: number, status: string, remarks?: string) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/returns/${id}/status`, { status, remarks: remarks ?? '' }),
  getAdminTickets: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SupportTicketRow>>>('/api/v1/admin/support-tickets', { params: { pageSize } }),
  updateAdminTicket: (id: number, payload: { ticketStatus: string; assignedTo?: number | null }) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/support-tickets/${id}`, payload),
  getAdminSettlements: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SettlementRow>>>('/api/v1/admin/settlements', { params: { pageSize } }),
  releaseSettlement: (id: number, partyType: string, transactionReference: string) =>
    http.post<ApiResponse<boolean>>(
      `/api/v1/admin/settlements/${id}/release`,
      { transactionReference },
      { params: { partyType } },
    ),
  getAdminCommissions: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<Record<string, unknown>>>>('/api/v1/admin/commissions', { params: { pageSize } }),
  getSalesReport: () => http.get<ApiResponse<ReportRow[]>>('/api/v1/admin/reports/sales'),
  getRevenueReport: () => http.get<ApiResponse<ReportRow[]>>('/api/v1/admin/reports/revenue'),
  getSellersReport: () => http.get<ApiResponse<ReportRow[]>>('/api/v1/admin/reports/sellers'),
  getDeliveryReport: () => http.get<ApiResponse<ReportRow[]>>('/api/v1/admin/reports/delivery'),
  updateAdminUserStatus: (id: number, status: boolean) =>
    http.put<ApiResponse<boolean>>(`/api/v1/admin/users/${id}/status`, { status }),

  // ── Seller Portal APIs (/api/v1/seller/*) ────────────────────────────────
  getSellerDashboard: (shopkeeperId = 0) =>
    http.get<ApiResponse<SellerDashboardSummary>>('/api/v1/seller/dashboard', {
      params: { shopkeeperId },
    }),
  setSellerShopOpenStatus: (id: number, isOpen: boolean) =>
    http.put<ApiResponse<boolean>>(`/api/v1/seller/shops/${id}/open-status`, { isOpen }),
  createSellerSupportTicket: (body: { category: string; subject: string; description: string }) =>
    http.post<ApiResponse<{ ticketNumber: string }>>('/api/v1/seller/support-tickets', body),
  getSellerMyShops: () => http.get<ApiResponse<unknown[]>>('/api/v1/seller/shops/my-shops'),
  createSellerShop: (body: Record<string, unknown>) =>
    http.post<ApiResponse<unknown>>('/api/v1/seller/shops', body),
  updateSellerShop: (id: number, body: Record<string, unknown>) =>
    http.put<ApiResponse<unknown>>(`/api/v1/seller/shops/${id}`, body),
  getSellerShopDocuments: (id: number) =>
    http.get<ApiResponse<unknown[]>>('/api/v1/seller/kyc/documents', {
      params: { shopkeeperId: id },
    }),
  uploadSellerDocument: (id: number, documentType: string, document: File) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('document', document);
    return http.post<ApiResponse<unknown>>(
      `/api/v1/seller/shops/${id}/documents`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
  getSellerProducts: (shopkeeperId = 0) =>
    http.get<ApiResponse<unknown[]>>('/api/v1/seller/products', { params: { shopkeeperId } }),
  createSellerProductOffer: (body: Record<string, unknown>) =>
    http.post<ApiResponse<unknown>>('/api/v1/seller/offers', body),
  getSellerInventory: (shopkeeperId = 0, pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SellerInventoryRow>>>('/api/v1/seller/inventory', {
      params: { shopkeeperId, pageSize },
    }),
  adjustSellerInventory: (
    shopProductId: number,
    payload: { transactionType: string; quantity: number; remarks?: string },
  ) => http.put<ApiResponse<boolean>>(`/api/v1/seller/inventory/${shopProductId}`, payload),
  getInventoryMovements: (shopProductId?: number) =>
    http.get<ApiResponse<InventoryMovementRow[]>>('/api/v1/seller/inventory/movements', {
      params: shopProductId ? { shopProductId } : undefined,
    }),
  getSellerOrders: (shopkeeperId = 0, pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SellerOrderRow>>>('/api/v1/seller/orders', {
      params: { shopkeeperId, pageSize },
    }),
  getSellerOrderById: (id: number) =>
    http.get<ApiResponse<Record<string, unknown>>>(`/api/v1/seller/orders/${id}`),
  acceptSellerOrder: (id: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/seller/orders/${id}/accept`, {}),
  rejectSellerOrder: (id: number, reason: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/seller/orders/${id}/reject`, { reason }),
  markReadyForPickup: (id: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/seller/orders/${id}/ready-for-pickup`, {}),
  assignOwnDelivery: (id: number, staffName: string, staffPhone: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/seller/orders/${id}/assign-own-delivery`, {
      staffName,
      staffPhone,
    }),
  getSellerEarnings: (shopkeeperId = 0) =>
    http.get<ApiResponse<SellerEarningsSummary>>('/api/v1/seller/earnings', { params: { shopkeeperId } }),
  getSellerSettlements: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<SettlementRow>>>('/api/v1/seller/settlements', { params: { pageSize } }),
  getSellerReviews: async () => {
    const response = await http.get<ApiResponse<unknown>>('/api/v1/seller/reviews');
    const payload = response.data?.data;
    const items =
      Array.isArray(payload)
        ? payload
        : payload && typeof payload === 'object' && 'items' in payload && Array.isArray(payload.items)
          ? payload.items
          : null;
    if (!items) {
      throw new Error('The seller reviews API returned an invalid response.');
    }
    return items.map(normalizeSellerReview);
  },
  respondToReview: (reviewId: number, reply: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/seller/reviews/${reviewId}/response`, {
      reviewId,
      reply,
    }),

  // ── Delivery Portal APIs (/api/v1/delivery/*) ────────────────────────────
  getDeliveryDashboard: (partnerId?: number) =>
    http.get<ApiResponse<DeliveryDashboardSummary>>('/api/v1/delivery/dashboard', {
      params: partnerId ? { partnerId } : undefined,
    }),
  getDeliveryProfile: () =>
    http.get<ApiResponse<DeliveryProfile>>('/api/v1/delivery/profile'),
  updateDeliveryProfile: (body: Record<string, string | undefined>) =>
    http.put<ApiResponse<boolean>>('/api/v1/delivery/profile', body),
  setDeliveryAvailability: (isAvailable: boolean) =>
    http.put<ApiResponse<boolean>>('/api/v1/delivery/availability', { isAvailable }),
  updateDeliveryLocation: (latitude: number, longitude: number) =>
    http.post<ApiResponse<boolean>>('/api/v1/delivery/location', { latitude, longitude }),
  getAvailableDeliveryJobs: (pageSize = 100) =>
    http.get<ApiResponse<PagedResult<DeliveryJobRow>>>('/api/v1/delivery/available-jobs', { params: { pageSize } }),
  getDeliveryAssignments: (partnerId?: number, pageSize = 100) =>
    http.get<ApiResponse<PagedResult<DeliveryJobRow>>>('/api/v1/delivery/assignments', {
      params: { partnerId, pageSize },
    }),
  acceptDeliveryJob: (id: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/accept`, {}),
  rejectDeliveryJob: (id: number, failureReason: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/reject`, { failureReason }),
  pickupDelivery: (id: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/pickup`, {}),
  startDelivery: (id: number) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/out-for-delivery`, {}),
  verifyDeliveryOtp: (id: number, otpCode: string, receivedByName?: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/verify-otp`, {
      otpCode,
      receivedByName,
    }),
  failDelivery: (id: number, failureReason: string) =>
    http.post<ApiResponse<boolean>>(`/api/v1/delivery/assignments/${id}/failed`, { failureReason }),
  getDeliveryEarnings: (partnerId?: number) =>
    http.get<ApiResponse<DeliveryEarnings>>('/api/v1/delivery/earnings', { params: { partnerId } }),
  getDeliveryHistory: (partnerId?: number, pageSize = 100) =>
    http.get<ApiResponse<PagedResult<DeliveryJobRow>>>('/api/v1/delivery/history', {
      params: { partnerId, pageSize },
    }),
  createDeliverySupportTicket: (body: { category: string; subject: string; description: string }) =>
    http.post<ApiResponse<unknown>>('/api/v1/delivery/support-tickets', body),

  // ── Common Portal APIs (/api/v1/common/*) ────────────────────────────────
  getCommonSettings: () => http.get<ApiResponse<Record<string, unknown>>>('/api/v1/common/settings'),
  getCommonBanners: () => http.get<ApiResponse<BannerDto[]>>('/api/v1/common/banners'),
  getCommonFaqs: () => http.get<ApiResponse<unknown[]>>('/api/v1/common/faq'),
  contactSupport: (body: { name: string; email: string; subject: string; message: string }) =>
    http.post<ApiResponse<unknown>>('/api/v1/common/contact-support', body),

  // ── Customer Portal APIs (/api/v1/customer/*) ────────────────────────────
  getCustomerHome: (lat?: number, lng?: number) =>
    http.get<ApiResponse<CustomerHomeDto>>('/api/v1/customer/home', { params: { lat, lng } }),
  getCustomerReturns: () => http.get<ApiResponse<ReturnRequestRow[]>>('/api/v1/customer/returns'),
  getCustomerRefunds: () => http.get<ApiResponse<AdminRefundRow[]>>('/api/v1/customer/refunds'),
  getOrderTracking: (id: number) =>
    http.get<ApiResponse<Record<string, unknown>>>(`/api/v1/customer/orders/${id}/tracking`),

  // ── PlatformConfig APIs (/api/PlatformConfig/*) ──────────────────────────
  getPlatformConfig: () => http.get<ApiResponse<PlatformFeeConfig>>('/api/PlatformConfig/Get-Config'),
  savePlatformConfig: (dto: PlatformFeeConfig) =>
    http.post<ApiResponse<boolean>>('/api/PlatformConfig/Save-Config', dto),
  getDeliverySlabs: (onlyActive = false) =>
    http.get<ApiResponse<DeliverySlab[]>>('/api/PlatformConfig/Get-Delivery-Slabs', {
      params: { onlyActive },
    }),
  saveDeliverySlab: (dto: Partial<DeliverySlab>) =>
    http.post<ApiResponse<boolean>>('/api/PlatformConfig/Save-Delivery-Slab', dto),
  deleteDeliverySlab: (id: number) =>
    http.delete<ApiResponse<boolean>>('/api/PlatformConfig/Delete-Delivery-Slab', { params: { id } }),
  calculateQuote: (dto: { subtotal: number; distanceKm?: number }) =>
    http.post<ApiResponse<Record<string, unknown>>>('/api/PlatformConfig/Calculate-Quote', dto),

  // ── ReturnRefund APIs (/api/ReturnRefund/*) ──────────────────────────────
  getReturnRequests: (params?: { pageNumber?: number; pageSize?: number; status?: string }) =>
    http.get<ApiResponse<unknown>>('/api/ReturnRefund/Get-Requests', { params }),
  createReturnRequest: (dto: { orderId: number; reason: string; requestType?: string }) =>
    http.post<ApiResponse<unknown>>('/api/ReturnRefund/Create-Request', dto),
  updateReturnStatus: (dto: { returnRequestId: number; status: string; remarks?: string }) =>
    http.put<ApiResponse<unknown>>('/api/ReturnRefund/Update-Status', dto),

  // ── DeliveryPartner Verify API (/api/DeliveryPartner/*) ──────────────────
  verifyDeliveryPartner: (dto: { deliveryPartnerId: number; isVerified: boolean; remarks?: string }) =>
    http.put<ApiResponse<boolean>>('/api/DeliveryPartner/Verify-Partner', dto),
};
