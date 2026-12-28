import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/shell/Layout';
import { AppLayout } from './components/shell/AppLayout';
import { CustomizerProvider } from './context/CustomizerContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './pages/auth/ProtectedRoute';
import { RequireUserPortal, RequireVendorPortal } from './routes/routeHelpers';
import { DocumentTitle } from './hooks/useDocumentTitle';
import { NewYear2027Modal } from './components/new-year';
import {
  standaloneRoutes,
  appShellRoutes,
  mainPortalRoutes,
  mainPortalStateRoutes,
  vPortalRoutes,
  vendorManagementRoutes,
  complaintsRoutes,
  templateRoutes,
  notFoundRoute,
} from './routes';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const resetScroll = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.querySelectorAll('.ax-main, .ax-shell, .ax-layout, main').forEach((el) => {
        if (el instanceof HTMLElement && el.scrollTop > 0) {
          el.scrollTop = 0;
        }
      });
    };
    resetScroll();
    const raf = window.requestAnimationFrame(resetScroll);
    const timer = window.setTimeout(resetScroll, 80);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [pathname, search]);
  return null;
}

export function App() {
  return (
    <AuthProvider>
      <CustomizerProvider>
        <BrowserRouter>
          <ScrollToTop />
          <DocumentTitle />
          <NewYear2027Modal />
          <Routes>
            {/* Standalone pages outside shell (auth, errors, coming soon, etc.) */}
            {standaloneRoutes}

            {/* Full-screen app shell (/apps/*) — Internal ERP Users only */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route element={<RequireUserPortal />}>
                {appShellRoutes}
              </Route>
            </Route>

            {/* Main Shell (ERP Portal, DLE Portal, V-Portal, Super Admin Vendor Management, Templates) */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Internal ERP User Routes (Central Dashboard, Main Portal, Complaints, Admin Vendor, DLE) */}
              <Route element={<RequireUserPortal />}>
                {mainPortalRoutes}
                {mainPortalStateRoutes}
                {complaintsRoutes}
                {vendorManagementRoutes}
                {templateRoutes}
              </Route>

              {/* Vendor-Only Routes (V-Portal) */}
              <Route element={<RequireVendorPortal />}>
                {vPortalRoutes}
              </Route>
            </Route>

            {/* Catch-all 404 Route */}
            {notFoundRoute}
          </Routes>
        </BrowserRouter>
      </CustomizerProvider>
    </AuthProvider>
  );
}

export default App;
