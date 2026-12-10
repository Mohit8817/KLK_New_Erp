import type { ReactNode } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DashboardSkeleton } from '../../common/skeletons/DashboardSkeleton';
import { isVendorUser, isVPortalPath } from '../../services/authService';

interface ProtectedRouteProps {
  children?: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show full dashboard skeleton instead of any spinner while verifying session
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Strict Role Separation:
  const isVendor = isVendorUser(user);
  const isLegacyVendorAlias =
    location.pathname === '/vendor' || location.pathname === '/vendor/dashboard';

  // 1. External Vendor: Restricted strictly to V-Portal (/v, /v/*, /v-*)
  if (isVendor) {
    if (!isVPortalPath(location.pathname)) {
      return <Navigate to="/v-dashboard" replace />;
    }
  }

  // 2. Internal ERP User: Block all V-Portal & legacy vendor portal paths -> KLK ERP Central Dashboard
  if (!isVendor) {
    if (isVPortalPath(location.pathname) || isLegacyVendorAlias) {
      return <Navigate to="/" replace />;
    }
  }

  return children ? <>{children}</> : <Outlet />;
}

export default ProtectedRoute;
