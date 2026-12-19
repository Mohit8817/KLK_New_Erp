import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const AR_BASE = `${MAIN_PORTAL_API_BASE_URL}/arunachal`;
const AR_SHL_BASE = `${MAIN_API_ROOT}/arunachal/shl`;

/**
 * Arunachal Pradesh Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Arunachal SHL endpoints mapped per API specification (/arunachal/shl/*).
 */
export const ARUNACHAL_MAIN_APIS = {

  DASHBOARDS: {
    SHL: {
      dashboard: `${AR_SHL_BASE}/dashboard`,
      list: `${AR_SHL_BASE}/view`,
      statusView: (status: string) => `${AR_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${AR_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${AR_SHL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${AR_SHL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      actions: {
        apedaBilling: `${AR_SHL_BASE}/apeda-billing`,
        vendorPayment: `${AR_SHL_BASE}/vendor-payment`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SHL (SHL Detail - Live /arunachal/shl APIs) ──
  SHL_DETAIL: {
    list: `${AR_SHL_BASE}/view`,
    create: `${AR_SHL_BASE}/store`,
    editFetch: (id: string) => `${AR_SHL_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${AR_SHL_BASE}/update`,
    updateMethod: 'POST',
    dashboard: `${AR_SHL_BASE}/dashboard`,
    statusView: (status: string) => `${AR_SHL_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${AR_SHL_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${AR_SHL_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${AR_SHL_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    actions: {
      installLight: (id: string) => `${AR_SHL_BASE}/install-light?id=${encodeURIComponent(id)}`,
      installStore: `${AR_SHL_BASE}/install-store`,
      apedaBilling: `${AR_SHL_BASE}/apeda-billing`,
      vendorPayment: `${AR_SHL_BASE}/vendor-payment`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('arunachal', 'other/task-assign', {
      formInit: `${AR_BASE}/other/task-assign/add`,
      create: `${AR_BASE}/other/task-assign/store`,
      list: `${AR_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('arunachal', 'other/task-assign/view', {
      list: `${AR_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('arunachal', 'other/task-assign/by-me', {
      list: `${AR_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

