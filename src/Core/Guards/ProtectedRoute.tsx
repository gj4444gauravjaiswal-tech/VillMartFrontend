import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { GuardLoader } from './GuardLoader';

/** Like Angular's AuthGuard (canActivate): only logged-in users may pass. */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <GuardLoader />;
  }

  if (!isAuthenticated) {
    // "from" remembers the page the user wanted, so we can come back after login.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}