import { http } from '../Http/http.client';
import type { ApiResponse } from '@/Core/Models/api.models';
import type {
  AuthResponse,
  AuthUser,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '@/Core/Models/auth.models';
import { tokenService } from '../Services/token.service';

const AUTH = '/api/Auth';

/** One function per backend endpoint. No React in here, only API calls. */
export const authService = {
  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await http.post<ApiResponse<AuthResponse>>(`${AUTH}/login`, request);
    return response.data.data;
  },

  async register(request: RegisterRequest): Promise<string> {
    const formData = new FormData();
    formData.append('FullName', request.fullName);
    formData.append('Email', request.email);
    formData.append('Password', request.password);
    formData.append('ConfirmPassword', request.confirmPassword);
    if (request.phoneNumber) formData.append('PhoneNumber', request.phoneNumber);
    if (request.roleName) formData.append('RoleName', request.roleName);
    if (request.deviceToken) formData.append('DeviceToken', request.deviceToken);

    const response = await http.post<ApiResponse<unknown>>(`${AUTH}/register`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.message;
  },

  async updateProfile(fullName: string, phoneNumber?: string): Promise<AuthUser> {
    const formData = new FormData();
    formData.append('FullName', fullName);
    if (phoneNumber) formData.append('PhoneNumber', phoneNumber);
    const response = await http.put<ApiResponse<AuthUser>>(`${AUTH}/profile`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  async forgotPassword(request: ForgotPasswordRequest): Promise<string> {
    const response = await http.post<ApiResponse<unknown>>(`${AUTH}/forgot-password`, request);
    return response.data.message;
  },

  async resetPassword(request: ResetPasswordRequest): Promise<string> {
    const response = await http.post<ApiResponse<unknown>>(`${AUTH}/reset-password`, request);
    return response.data.message;
  },

  async sendEmailOtp(email: string): Promise<void> {
    await http.post(`${AUTH}/send-otp`, { email });
  },

  async verifyEmailOtp(email: string, otp: string): Promise<boolean> {
    const response = await http.post<ApiResponse<{ verified: boolean }>>(`${AUTH}/verify-otp`, {
      email,
      otp,
    });
    return response.data.data.verified;
  },

  async changePassword(request: ChangePasswordRequest): Promise<string> {
    const response = await http.post<ApiResponse<unknown>>(`${AUTH}/change-password`, request);
    return response.data.message;
  },

  async me(): Promise<AuthUser> {
    const response = await http.get<ApiResponse<AuthUser>>(`${AUTH}/profile`);
    return response.data.data;
  },

  async logout(): Promise<void> {
    const refreshToken = tokenService.getRefreshToken();
    if (!refreshToken) {
      return;
    }
    await http.post(`${AUTH}/logout`, { refreshToken });
  },
};
