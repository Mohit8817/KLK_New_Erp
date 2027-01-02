import { lazy, Suspense, type ReactElement } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { canAccessSlug } from '../services/stateAccess';
import { isVendorUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { DashboardSkeleton, TableSkeleton } from '../common/skeletons';

export type PageComponent = ReturnType<typeof lazy>;

export const wrap = (C: PageComponent): ReactElement => (
  <Suspense fallback={<DashboardSkeleton />}>
    <C />
  </Suspense>
);

export const wrapVerify = (C: PageComponent): ReactElement => (
  <Suspense fallback={<TableSkeleton columns={6} rows={6} />}>
    <C />
  </Suspense>
);

/**
 * Route group guard: Internal ERP Users ONLY (Main ERP, Main Portal, Complaints, Admin Vendor, DLE, Apps).
 * Unauthenticated users -> /login; Vendor sessions -> /v-dashboard.
 */
export function RequireUserPortal() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <DashboardSkeleton />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (isVendorUser(user)) {
    return <Navigate to="/v-dashboard" replace />;
  }
  return <Outlet />;
}

/**
 * Route group guard: Vendors ONLY (V-Portal routes, including legacy non-/v aliases).
 * Unauthenticated users -> /login; Internal ERP Users -> /.
 */
export function RequireVendorPortal() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <DashboardSkeleton />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (!isVendorUser(user)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export function RequireAccess({
  slug,
  children,
  portal,
}: {
  slug: string;
  children: ReactElement;
  portal?: 'user' | 'vendor';
}) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <DashboardSkeleton />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const isVendor = isVendorUser(user);
  const isVPortalSlug =
    portal === 'vendor' ||
    slug === 'v' ||
    slug === 'v-dashboard' ||
    slug === 'v-portal' ||
    slug === 'vendor/dashboard' ||
    slug.startsWith('v/') ||
    slug.startsWith('v-') ||
    slug.includes('v-portal');

  if (!isVendor && isVPortalSlug) {
    return <Navigate to="/" replace />;
  }

  if (isVendor && !isVPortalSlug) {
    return <Navigate to="/v-dashboard" replace />;
  }

  if (!canAccessSlug(slug)) {
    return <Navigate to={isVendor || isVPortalSlug ? '/v-dashboard' : '/dle/dashboard'} replace />;
  }
  return children;
}

export const guarded = (
  slug: string,
  C: PageComponent,
  portal?: 'user' | 'vendor'
): ReactElement => (
  <RequireAccess slug={slug} portal={portal}>
    {wrap(C)}
  </RequireAccess>
);
