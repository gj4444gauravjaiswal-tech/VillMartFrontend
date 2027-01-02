const ACCESS_KEY = 'myapp.accessToken';
const REFRESH_KEY = 'myapp.refreshToken';

/**
 * The ONLY file that knows where tokens are stored.
 * (localStorage can be read by any script running on the page, so it is simple but not the
 *  safest place. Later it can be replaced by an httpOnly cookie without touching other files.)
 */
export const tokenService = {
  isAccessTokenStorageKey(key: string | null): boolean {
    return key === ACCESS_KEY;
  },

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },

  setAccessToken(accessToken: string): void {
    localStorage.setItem(ACCESS_KEY, accessToken);
  },

  clear(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};