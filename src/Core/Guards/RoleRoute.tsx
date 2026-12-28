import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';

interface RoleRouteProps {
  allowedRoles: string[];
}

/** Like an Angular RoleGuard. Always place it INSIDE <ProtectedRoute>. */
export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}