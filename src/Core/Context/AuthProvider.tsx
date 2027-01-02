import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AuthUser, LoginRequest } from '../Models/auth.models';
import { AUTH_LOGOUT_EVENT } from '../Services/auth-events';
import { authService } from '../Services/auth.service';
import { tokenService } from '../Services/token.service';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const sessionVersion = useRef(0);

  // If no token is saved there is nothing to check, so we are not "loading" at all.
  const [isLoading, setIsLoading] = useState<boolean>(() => tokenService.getRefreshToken() !== null);

  // 1) When the app opens: if a session is saved, ask the API who the user is.
  useEffect(() => {
    if (!tokenService.getRefreshToken()) {
      return;
    }

    let cancelled = false;
    const requestVersion = ++sessionVersion.current;

    authService
      .me()
      .then((me) => {
        if (!cancelled && requestVersion === sessionVersion.current) setUser(me);
      })
      .catch(() => {
        if (!cancelled && requestVersion === sessionVersion.current) setUser(null);
      })
      .finally(() => {
        if (!cancelled && requestVersion === sessionVersion.current) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 2) The interceptor shouts "session is over" -> forget the user, guards redirect to /login.
  useEffect(() => {
    const onForcedLogout = () => {
      sessionVersion.current += 1;
      setUser(null);
      setIsLoading(false);
    };

    window.addEventListener(AUTH_LOGOUT_EVENT, onForcedLogout);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onForcedLogout);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (!tokenService.isAccessTokenStorageKey(event.key)) return;

      const requestVersion = ++sessionVersion.current;
      if (!event.newValue) {
        setUser(null);
        setIsLoading(false);
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
        return;
      }

      setUser(null);
      setIsLoading(true);
      authService
        .me()
        .then((nextUser) => {
          if (
            requestVersion === sessionVersion.current &&
            tokenService.getAccessToken() === event.newValue
          ) {
            setUser(nextUser);
          }
        })
        .catch(() => {
          if (requestVersion === sessionVersion.current) setUser(null);
        })
        .finally(() => {
          if (requestVersion === sessionVersion.current) setIsLoading(false);
        });
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const auth = await authService.login(credentials);
    sessionVersion.current += 1;
    tokenService.setTokens(auth.accessToken, auth.refreshToken);
    setUser(auth.user);
    setIsLoading(false);
    return auth.user;
  }, []);

  const logout = useCallback(async () => {
    const logoutRequest = authService.logout();
    sessionVersion.current += 1;
    tokenService.clear();
    setUser(null);
    setIsLoading(false);
    window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));

    try {
      await Promise.race([logoutRequest, new Promise<void>((resolve) => window.setTimeout(resolve, 2000))]);
    } catch {
      // Server not reachable: we still sign out on this device.
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, isLoading, login, logout }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}