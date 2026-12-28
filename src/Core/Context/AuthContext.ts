import { createContext } from 'react';
import type { AuthUser, LoginRequest } from '../Models/auth.models';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** true while the saved session is being checked right after the page opens */
  isLoading: boolean;
  /** Returns the logged-in user, so the caller can redirect by role. */
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);