import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const PB_BASE = `${MAIN_PORTAL_API_BASE_URL}/punjab`;
const PB_SSL_BASE = `${MAIN_API_ROOT}/punjab/ssl`;

/**
 * Punjab Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Punjab SSL endpoints mapped per API specification (/punjab/ssl/*).
 */
export const PUNJAB_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SSL: {
      dashboard: `${PB_SSL_BASE}/dashboard`,
      list: `${PB_SSL_BASE}/view`,
      statusView: (status: string) => `${PB_SSL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${PB_SSL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${PB_SSL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${PB_SSL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL (SSL Detail - Live /punjab/ssl APIs) ──
  SSL_DETAIL: {
    list: `${PB_SSL_BASE}/view`,
    create: `${PB_SSL_BASE}/store`,
    editFetch: (id: string) => `${PB_SSL_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${PB_SSL_BASE}/update`,
    updateMethod: 'PATCH',
    viewFullData: (id: string) => `${PB_SSL_BASE}/view-full-data?id=${encodeURIComponent(id)}`,
    dashboard: `${PB_SSL_BASE}/dashboard`,
    statusView: (status: string) => `${PB_SSL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${PB_SSL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${PB_SSL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${PB_SSL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('punjab', 'other/task-assign', {
      formInit: `${PB_BASE}/other/task-assign/add`,
      create: `${PB_BASE}/other/task-assign/store`,
      list: `${PB_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('punjab', 'other/task-assign/view', {
      list: `${PB_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('punjab', 'other/task-assign/by-me', {
      list: `${PB_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

