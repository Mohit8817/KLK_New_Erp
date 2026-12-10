import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/shell/Layout';
import { AppLayout } from './components/shell/AppLayout';
import { CustomizerProvider } from './context/CustomizerContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './pages/auth/ProtectedRoute';
import { RequireUserPortal, RequireVendorPortal } from './routes/routeHelpers';
import { DocumentTitle } from './hooks/useDocumentTitle';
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

export function App() {
  return (
    <AuthProvider>
      <CustomizerProvider>
        <BrowserRouter>
          <DocumentTitle />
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
