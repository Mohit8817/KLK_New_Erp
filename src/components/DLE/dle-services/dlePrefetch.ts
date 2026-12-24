/**
 * Route chunk + API data prefetcher for DLE sidebar links.
 * Triggered on hover/focus so both the JS bundle and API data start loading before click.
 */
import { dleService } from './dleServices';
import { biharSslAmc, upSslAmc } from './Sslamcservice';

const prefetchedChunks = new Set<string>();

const prefetchChunk = (route: string, loader: () => Promise<unknown>) => {
  if (prefetchedChunks.has(route)) return;
  prefetchedChunks.add(route);
  loader().catch(() => {
    prefetchedChunks.delete(route);
  });
};

const ROUTE_CHUNKS: Record<string, () => Promise<unknown>> = {
  '/dle/dashboard': () => import('../DLEDashboard'),
  '/dle/bihar/ssl/amc/create-assign-light': () => import('../Bihar/AMC/SSL/BiharAMCSSLAssignLight'),
  '/dle/bihar/ssl/amc/view-assign-light': () => import('../Bihar/AMC/SSL/BiharAMCSSLViewAssignLight'),
  '/dle/bihar/ssl/amc/view-verify-light': () => import('../Bihar/AMC/SSL/BiharAMCSSLViewSurveyLight'),
  '/dle/bihar/ula/installation/dashboard': () => import('../Bihar/Installation/ULA/BiharULAInstallationDashboard'),
  '/dle/bihar/ula/installation/view': () => import('../Bihar/Installation/ULA/BiharULAInstallationViewData'),
  '/dle/bihar/ula/inspection/create': () => import('../Bihar/Inspection/ULA/BiharULAInspectionCreate'),
  '/dle/bihar/ula/inspection/view': () => import('../Bihar/Inspection/ULA/BiharULAInspectionViewData'),
  '/dle/up/ssl/amc/create-assign-light': () => import('../UP/AMC/SSL/UPAMCSSLAssignLights'),
  '/dle/up/ssl/amc/view-assign-light': () => import('../UP/AMC/SSL/UPAMCSSLViewAssignLight'),
  '/dle/up/ssl/amc/view-verify-light': () => import('../UP/AMC/SSL/UPAMCSSLViewSurveyLight'),
  '/dle/jk/srt/assignments': () => import('../JK/SRT/JKSRTSiteAssignments'),
  '/dle/jk/srt/view-assignments': () => import('../JK/SRT/JKSRTViewAssignSites'),
  '/dle/jk/srt/create-survey': () => import('../JK/SRT/JKSRTSurveyCreate'),
  '/dle/jk/srt/view-survey': () => import('../JK/SRT/JKSRTSurveyViewData'),
  '/dle/jk/pre-survey/create': () => import('../JK/PreSurvey/JKPreSurveyCreate'),
  '/dle/jk/pre-survey/view': () => import('../JK/PreSurvey/JKPreSurveyViewData'),
  '/dle/users': () => import('../Management/DLEManagementViewData'),
  '/dle/attendance': () => import('../Attendance/DLEAttendanceViewData'),
};

export const prefetchDleRoute = (to: string): void => {
  const path = to.split('?')[0];
  const chunkLoader = ROUTE_CHUNKS[path];
  if (chunkLoader) {
    prefetchChunk(path, chunkLoader);
  }

  // Warm API cache quietly (deduplicated & respects staleTimeMs)
  switch (path) {
    case '/dle/dashboard':
      dleService.getAdminUsers().catch(() => undefined);
      dleService.getDleDashboardIntegration().catch(() => undefined);
      break;
    case '/dle/users':
      dleService.getAdminUsers().catch(() => undefined);
      break;
    case '/dle/attendance':
      dleService.getAttendanceList().catch(() => undefined);
      break;
    case '/dle/bihar/ula/installation/dashboard':
    case '/dle/bihar/ula/installation/view':
      dleService.getBiharUlaList().catch(() => undefined);
      break;
    case '/dle/bihar/ula/inspection/view':
      dleService.getBiharUlaInspectionList().catch(() => undefined);
      break;
    case '/dle/bihar/ssl/amc/create-assign-light':
      dleService.getAdminUsers().catch(() => undefined);
      biharSslAmc.getVolumes().catch(() => undefined);
      break;
    case '/dle/bihar/ssl/amc/view-assign-light':
      biharSslAmc.viewAssignLight().catch(() => undefined);
      dleService.getAdminUsers().catch(() => undefined);
      break;
    case '/dle/bihar/ssl/amc/view-verify-light':
      dleService.getBiharAmcLight().catch(() => undefined);
      break;
    case '/dle/up/ssl/amc/create-assign-light':
      dleService.getAdminUsers().catch(() => undefined);
      upSslAmc.getDistricts().catch(() => undefined);
      break;
    case '/dle/up/ssl/amc/view-assign-light':
      upSslAmc.viewAssignLight().catch(() => undefined);
      dleService.getAdminUsers().catch(() => undefined);
      break;
    case '/dle/up/ssl/amc/view-verify-light':
      dleService.getUpAmcLight().catch(() => undefined);
      break;
    case '/dle/jk/srt/assignments':
      dleService.getJkSrtSites().catch(() => undefined);
      dleService.getJkSrtAssignees().catch(() => undefined);
      break;
    case '/dle/jk/srt/view-assignments':
      dleService.getJkSrtAssignments().catch(() => undefined);
      dleService.getJkSrtSites().catch(() => undefined);
      break;
    case '/dle/jk/srt/create-survey':
      dleService.getJkSrtSites().catch(() => undefined);
      dleService.getJkSrtAssignees().catch(() => undefined);
      break;
    case '/dle/jk/srt/view-survey':
      dleService.getJkSrtList().catch(() => undefined);
      dleService.getJkSrtReport().catch(() => undefined);
      break;
    case '/dle/jk/pre-survey/create':
      dleService.getJkSrtAssignees().catch(() => undefined);
      break;
    case '/dle/jk/pre-survey/view':
      dleService.getJkPreList().catch(() => undefined);
      dleService.getJkPreReport().catch(() => undefined);
      dleService.getJkPreSignature().catch(() => undefined);
      break;
    default:
      break;
  }
};
