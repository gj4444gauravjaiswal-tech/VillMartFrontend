export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  userProfile?: string | null;
  role: string;
  shopkeeperId?: number | null;
  shopkeeperPublicId?: string | null;
  shopkeeperApprovalStatus?: string | null;
}

/** What /api/Auth/login and /api/Auth/refresh-token return inside "data". */
export interface AuthResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  user: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
  roleName?: 'Customer' | 'Shopkeeper' | 'DeliveryPartner' | 'Service';
  deviceToken?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
