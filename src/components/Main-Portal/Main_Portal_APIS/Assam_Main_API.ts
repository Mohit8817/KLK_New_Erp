import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const AS_BASE = `${MAIN_PORTAL_API_BASE_URL}/assam`;
const AS_SWP_BASE = `${MAIN_API_ROOT}/assam/swp`;

/**
 * Assam Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Assam SWP endpoints mapped per API specification (/assam/swp/*).
 */
export const ASSAM_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SWP: {
      dashboard: `${AS_SWP_BASE}/dashboard`,
      list: `${AS_SWP_BASE}/view`,
      statusView: (status: string) => `${AS_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${AS_SWP_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${AS_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${AS_SWP_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SWP (SWP Detail - Live /assam/swp APIs) ──
  SWP_DETAIL: {
    formInit: `${AS_SWP_BASE}/create`,
    create: `${AS_SWP_BASE}/store`,
    list: `${AS_SWP_BASE}/view`,
    editFetch: (id: string) => `${AS_SWP_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${AS_SWP_BASE}/update`,
    updateMethod: 'POST',
    dashboard: `${AS_SWP_BASE}/dashboard`,
    statusView: (status: string) => `${AS_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${AS_SWP_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${AS_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${AS_SWP_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('assam', 'other/task-assign', {
      formInit: `${AS_BASE}/other/task-assign/add`,
      create: `${AS_BASE}/other/task-assign/store`,
      list: `${AS_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('assam', 'other/task-assign/view', {
      list: `${AS_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('assam', 'other/task-assign/by-me', {
      list: `${AS_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

