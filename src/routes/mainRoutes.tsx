import { lazy, type ReactElement } from 'react';
import { Route } from 'react-router-dom';
import { wrap, guarded, type PageComponent } from './routeHelpers';

// ═══════════════════════════════════════════════════════════════════════════
// AUTH & STANDALONE PAGES
// ═══════════════════════════════════════════════════════════════════════════
const SolarLogin = lazy(() => import('../pages/auth/Login'));
const Error401 = lazy(() => import('../pages/error/Error401'));
const Error403 = lazy(() => import('../pages/error/Error403'));
const Error404 = lazy(() => import('../pages/error/Error404'));
const Error500 = lazy(() => import('../pages/error/Error500'));
const Error503 = lazy(() => import('../pages/error/Error503'));
const PagesLogout = lazy(() => import('../pages/pages/Logout'));

export const standaloneRoutesMap: Record<string, PageComponent> = {
  'login': SolarLogin,
  'pages/login': SolarLogin,
  'auth/login': SolarLogin,
  'auth/solar-login': SolarLogin,
  'error/401': Error401,
  'error/403': Error403,
  'error/404': Error404,
  'error/500': Error500,
  'error/503': Error503,
  'pages/logout': PagesLogout,
};

export const standaloneRoutes: ReactElement[] = Object.entries(standaloneRoutesMap).map(([slug, C]) => (
  <Route key={slug} path={slug} element={wrap(C)} />
));

// ═══════════════════════════════════════════════════════════════════════════
// FULL-SCREEN APP SHELL (apps/*)
// ═══════════════════════════════════════════════════════════════════════════
const StateDocuments = lazy(() => import('../pages/apps/StateDocuments'));
const SettingsEmployeeAccess = lazy(() => import('../pages/apps/SettingsEmployeeAccess'));
const AppsGallery = lazy(() => import('../pages/apps/Gallery'));

export const appShellRoutesMap: Record<string, PageComponent> = {
  'apps/gallery': AppsGallery,
};

export const appShellRoutes: ReactElement[] = Object.entries(appShellRoutesMap).map(([slug, C]) => (
  <Route key={slug} path={slug} element={wrap(C)} />
));

// ═══════════════════════════════════════════════════════════════════════════
// MAIN ERP PORTAL & DLE PORTAL
// ═══════════════════════════════════════════════════════════════════════════
const ErpMainDashboard = lazy(() => import('../pages/dashboards/ErpMainDashboard'));
const StateOverview = lazy(() => import('../pages/dashboards/StateOverview'));

// DLE Portal Modules
const DLEDashboard = lazy(() => import('../components/DLE/DLEDashboard'));
const BiharAMCSSLAssignLight = lazy(() => import('../components/DLE/Bihar/AMC/SSL/BiharAMCSSLAssignLight'));
const BiharAMCSSLViewAssignLight = lazy(() => import('../components/DLE/Bihar/AMC/SSL/BiharAMCSSLViewAssignLight'));
const BiharAMCSSLViewSurveyLight = lazy(() => import('../components/DLE/Bihar/AMC/SSL/BiharAMCSSLViewSurveyLight'));
const BiharAMCSSLSurveyLightDetails = lazy(() => import('../components/DLE/Bihar/AMC/SSL/BiharAMCSSLSurveyLightDetails'));
const BiharULAInstallationDashboard = lazy(() => import('../components/DLE/Bihar/Installation/ULA/BiharULAInstallationDashboard'));
const BiharULAInstallationViewData = lazy(() => import('../components/DLE/Bihar/Installation/ULA/BiharULAInstallationViewData'));
const BiharULAInstallationViewDataDetails = lazy(() => import('../components/DLE/Bihar/Installation/ULA/BiharULAInstallationViewDataDetails'));
const BiharULAInspectionCreate = lazy(() => import('../components/DLE/Bihar/Inspection/ULA/BiharULAInspectionCreate'));
const BiharULAInspectionViewData = lazy(() => import('../components/DLE/Bihar/Inspection/ULA/BiharULAInspectionViewData'));
const BiharULAInspectionDetails = lazy(() => import('../components/DLE/Bihar/Inspection/ULA/BiharULAInspectionDetails'));
const UPAMCSSLAssignLights = lazy(() => import('../components/DLE/UP/AMC/SSL/UPAMCSSLAssignLights'));
const UPAMCSSLViewAssignLight = lazy(() => import('../components/DLE/UP/AMC/SSL/UPAMCSSLViewAssignLight'));
const UPAMCSSLViewSurveyLight = lazy(() => import('../components/DLE/UP/AMC/SSL/UPAMCSSLViewSurveyLight'));
const UPAMCSSLSurveyLightDetails = lazy(() => import('../components/DLE/UP/AMC/SSL/UPAMCSSLSurveyLightDetails'));
const JKSRTSiteAssignments = lazy(() => import('../components/DLE/JK/SRT/JKSRTSiteAssignments'));
const JKSRTViewAssignSites = lazy(() => import('../components/DLE/JK/SRT/JKSRTViewAssignSites'));
const JKSRTSurveyCreate = lazy(() => import('../components/DLE/JK/SRT/JKSRTSurveyCreate'));
const JKSRTSurveyViewData = lazy(() => import('../components/DLE/JK/SRT/JKSRTSurveyViewData'));
const JKSRTSurveyDetails = lazy(() => import('../components/DLE/JK/SRT/JKSRTSurveyDetails'));
const JKPreSurveyCreate = lazy(() => import('../components/DLE/JK/PreSurvey/JKPreSurveyCreate'));
const JKPreSurveyViewData = lazy(() => import('../components/DLE/JK/PreSurvey/JKPreSurveyViewData'));
const JKPreSurveyDetails = lazy(() => import('../components/DLE/JK/PreSurvey/JKPreSurveyDetails'));
const DLEManagementViewData = lazy(() => import('../components/DLE/Management/DLEManagementViewData'));
const DleUserDetail = lazy(() => import('../components/DLE/Management/DleUserDetail'));
const DLEAttendanceViewData = lazy(() => import('../components/DLE/Attendance/DLEAttendanceViewData'));
const DLEAttendanceDetail = lazy(() => import('../components/DLE/Attendance/DLEAttendanceDetail'));

const dleRoutesMap: Record<string, PageComponent> = {
  'dle/dashboard': DLEDashboard,
  'dle/bihar/ssl/amc/create-assign-light': BiharAMCSSLAssignLight,
  'dle/bihar/ssl/amc/view-assign-light': BiharAMCSSLViewAssignLight,
  'dle/bihar/ssl/amc/view-verify-light': BiharAMCSSLViewSurveyLight,
  'dle/bihar/ssl/amc/view-verify-light/:id': BiharAMCSSLSurveyLightDetails,
  'dle/bihar/ula/installation/dashboard': BiharULAInstallationDashboard,
  'dle/bihar/ula/installation/view': BiharULAInstallationViewData,
  'dle/bihar/ula/installation/view/:id': BiharULAInstallationViewDataDetails,
  'dle/bihar/ula/inspection/create': BiharULAInspectionCreate,
  'dle/bihar/ula/inspection/view': BiharULAInspectionViewData,
  'dle/bihar/ula/inspection/view/:id': BiharULAInspectionDetails,
  'dle/up/ssl/amc/create-assign-light': UPAMCSSLAssignLights,
  'dle/up/ssl/amc/view-assign-light': UPAMCSSLViewAssignLight,
  'dle/up/ssl/amc/view-verify-light': UPAMCSSLViewSurveyLight,
  'dle/up/ssl/amc/view-verify-light/:id': UPAMCSSLSurveyLightDetails,
  'dle/jk/srt/assignments': JKSRTSiteAssignments,
  'dle/jk/srt/view-assignments': JKSRTViewAssignSites,
  'dle/jk/srt/create-survey': JKSRTSurveyCreate,
  'dle/jk/srt/view-survey': JKSRTSurveyViewData,
  'dle/jk/srt/view-survey/:id': JKSRTSurveyDetails,
  'dle/jk/pre-survey/create': JKPreSurveyCreate,
  'dle/jk/pre-survey/view': JKPreSurveyViewData,
  'dle/jk/pre-survey/view/:id': JKPreSurveyDetails,
  'dle/users': DLEManagementViewData,
  'dle/users/:id': DleUserDetail,
  'dle/attendance': DLEAttendanceViewData,
  'dle/attendance/:id': DLEAttendanceDetail,
  'attendance': DLEAttendanceViewData,
  'attendance/:id': DLEAttendanceDetail,
};

export const mainPortalRoutes: ReactElement[] = [
  // ERP Main Dashboard
  <Route key="main.index" index element={wrap(ErpMainDashboard)} />,
  <Route key="main.dashboard" path="dashboard" element={wrap(ErpMainDashboard)} />,
  <Route key="main.erp-dashboard" path="erp-dashboard" element={wrap(ErpMainDashboard)} />,
  <Route key="main.state" path="state" element={wrap(StateOverview)} />,
  <Route key="main.state.detail" path="state/:stateId" element={wrap(StateOverview)} />,
  <Route key="main.state.documents" path="state/:stateId/documents" element={wrap(StateDocuments)} />,
  <Route key="main.documents" path="documents" element={wrap(StateDocuments)} />,

  // ERP General Modules
  <Route key="main.gallery" path="gallery" element={wrap(AppsGallery)} />,
  <Route key="main.settings" path="settings" element={wrap(SettingsEmployeeAccess)} />,
  <Route key="main.profile-settings" path="pages/profile-settings" element={wrap(SettingsEmployeeAccess)} />,

  // DLE Portal
  ...Object.entries(dleRoutesMap).map(([slug, C]) => (
    <Route key={`dle.${slug}`} path={slug} element={guarded(slug, C)} />
  )),
];

// Unknown → 404
export const notFoundRoute: ReactElement = (
  <Route key="not-found" path="*" element={wrap(Error404)} />
);
