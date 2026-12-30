import { http } from '../Http/http.client';
import type { ApiResponse } from '../Models/api.models';

export interface NearbyShopDto {
  shopkeeperId: number;
  shopName: string;
  ownerName: string;
  phone: string;
  latitude?: number | null;
  longitude?: number | null;
  deliveryMode: 1 | 2 | 3;
  deliveryModeLabel: string;
  deliveryRadiusKm: number;
  isOpen: boolean;
  rating: number;
  distanceKm: number;
  isDeliverable: boolean;
  estimatedMinutes: number;
}

export interface ServiceabilityResponseDto {
  shopkeeperId: number;
  shopName: string;
  distanceKm: number;
  deliveryRadiusKm: number;
  isDeliverable: boolean;
  estimatedMinutes: number;
  deliveryMode: string;
  message: string;
}

export interface SellerOfferDto {
  shopProductId: number;
  shopkeeperId: number;
  shopName: string;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  availableQuantity: number;
  deliveryMode: 1 | 2 | 3;
  deliveryModeLabel: string;
  shopRating: number;
  estimatedMinutes: number;
}

export interface ComparedProductDto {
  productId: number;
  productName: string;
  categoryName?: string | null;
  price: number;
  oldPrice?: number | null;
  rating: number;
  stockQuantity: number;
  etaMinutes: number;
  shopName?: string | null;
  productImage?: string | null;
  specifications: Record<string, string>;
  isBestValue: boolean;
}

export interface FaqDto {
  id: number;
  category: string;
  question: string;
  answer: string;
}

export interface CreateSupportTicketDto {
  orderId?: number | null;
  category: string;
  subject: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
}

export interface SupportTicketDto {
  publicId: string;
  ticketNumber: string;
  orderId?: number | null;
  category: string;
  subject: string;
  description: string;
  priority: string;
  ticketStatus: string;
  createdAt: string;
}

export const marketplaceService = {
  getNearbyShops: (lat?: number, lng?: number, onlyDeliverable = false) =>
    http.get<ApiResponse<NearbyShopDto[]>>('/api/v1/marketplace/shops/nearby', {
      params: { lat, lng, onlyDeliverable },
    }),

  checkServiceability: (customerLat: number, customerLng: number, shopkeeperId: number) =>
    http.get<ApiResponse<ServiceabilityResponseDto>>('/api/v1/marketplace/serviceability', {
      params: { customerLat, customerLng, shopkeeperId },
    }),

  getProductOffers: (productId: number) =>
    http.get<ApiResponse<SellerOfferDto[]>>(`/api/v1/marketplace/products/${productId}/offers`),

  compareProducts: (productIds: number[]) =>
    http.post<ApiResponse<ComparedProductDto[]>>('/api/v1/marketplace/products/compare', {
      productIds,
    }),

  getFaqs: () => http.get<ApiResponse<FaqDto[]>>('/api/v1/marketplace/faqs'),

  createSupportTicket: (payload: CreateSupportTicketDto) =>
    http.post<ApiResponse<SupportTicketDto>>('/api/v1/marketplace/support-tickets', payload),

  getMySupportTickets: () =>
    http.get<ApiResponse<SupportTicketDto[]>>('/api/v1/marketplace/support-tickets'),
};
