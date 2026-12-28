import axios from 'axios';
import { environment } from '../Enviornment/Enviornment';
import type { ApiResponse } from '../Models/api.models';
import type { AuthResponse } from '../Models/auth.models';
import { tokenService } from '../Services/token.service';

// While one refresh call is running, everybody who needs a refresh waits for THAT call.
let refreshPromise: Promise<string> | null = null;

/**
 * Exchanges the refresh token for a new token pair and returns the new access token.
 *
 * Why only one call at a time: the backend rotates refresh tokens. If two calls used the
 * same refresh token, the second one would look like a stolen token, and the backend
 * would sign the user out of every device.
 *
 * It uses plain axios (not our "http" instance) so the interceptor cannot call itself again.
 */
export function refreshSession(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = tokenService.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available.');
    }

    const response = await axios.post<ApiResponse<AuthResponse>>(
      `${environment.apiBaseUrl}/api/Auth/refresh-token`,
      { refreshToken },
    );

    const auth = response.data.data;
    tokenService.setTokens(auth.accessToken, auth.refreshToken);
    return auth.accessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}