import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { GuardLoader } from './GuardLoader';

/** Like a "guest guard": login page is only for people who are NOT logged in. */
export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <GuardLoader />;
  }

  if (isAuthenticated) {
    // Send the user to the page they originally wanted (set by ProtectedRoute), else home.
    const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}