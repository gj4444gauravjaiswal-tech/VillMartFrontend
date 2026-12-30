import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthUser, LoginRequest } from '../Models/auth.models';
import { AUTH_LOGOUT_EVENT } from '../Services/auth-events';
import { authService } from '../Services/auth.service';
import { tokenService } from '../Services/token.service';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  // If no token is saved there is nothing to check, so we are not "loading" at all.
  const [isLoading, setIsLoading] = useState<boolean>(() => tokenService.getRefreshToken() !== null);

  // 1) When the app opens: if a session is saved, ask the API who the user is.
  useEffect(() => {
    if (!tokenService.getRefreshToken()) {
      return;
    }

    let cancelled = false;

    authService
      .me()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setUser(null); // the interceptor already cleared the tokens if the session was dead
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 2) The interceptor shouts "session is over" -> forget the user, guards redirect to /login.
  useEffect(() => {
    const onForcedLogout = () => setUser(null);

    window.addEventListener(AUTH_LOGOUT_EVENT, onForcedLogout);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onForcedLogout);
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const auth = await authService.login(credentials);
    tokenService.setTokens(auth.accessToken, auth.refreshToken);
    setUser(auth.user);
    return auth.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      // Do not block logout indefinitely if the API server is unreachable
      await Promise.race([
        authService.logout(),
        new Promise<void>((resolve) => window.setTimeout(resolve, 2000)),
      ]);
    } catch {
      // Server not reachable: we still sign out on this device.
    } finally {
      tokenService.clear();
      setUser(null);
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, isLoading, login, logout }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}