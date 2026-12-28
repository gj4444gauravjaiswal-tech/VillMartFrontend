import { isAxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { AUTH_LOGOUT_EVENT } from '../Services/auth-events';
import { refreshSession } from '../Services/session.service';
import { tokenService } from '../Services/token.service';

// Endpoints that must work WITHOUT a token. A 401 from these means "wrong credentials",
// not "token expired", so they must never trigger a refresh.
const PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh-token',
  '/api/auth/logout',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
];

function isPublicEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  const lower = url.toLowerCase();
  return PUBLIC_ENDPOINTS.some((endpoint) => lower.includes(endpoint));
}

// "_retry" marks a request that was already repeated once, so we never loop forever.
type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };

export function setupAuthInterceptors(http: AxiosInstance): void {
  // ---- REQUEST: runs before every request leaves the browser ----
  http.interceptors.request.use((config) => {
    const accessToken = tokenService.getAccessToken();

    if (accessToken && !isPublicEndpoint(config.url)) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  });

  // ---- RESPONSE: runs for every answer that comes back ----
  http.interceptors.response.use(
    (response) => response, // success: pass it on untouched

    async (error: unknown) => {
      if (!isAxiosError(error) || !error.config) {
        throw error;
      }

      const original = error.config as RetriableRequest;
      const isUnauthorized = error.response?.status === 401;

      // Only an expired / invalid token on a protected endpoint is handled here.
      if (!isUnauthorized || original._retry || isPublicEndpoint(original.url)) {
        throw error;
      }

      original._retry = true;

      try {
        const newAccessToken = await refreshSession();
        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return await http(original); // repeat the failed request with the new token
      } catch {
        // Refresh failed too (refresh token expired / cancelled): the session is over.
        tokenService.clear();
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
        throw error;
      }
    },
  );
}