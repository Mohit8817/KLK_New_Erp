import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
} from './MainPortalCommon_API';

const KA_BASE = `${MAIN_PORTAL_API_BASE_URL}/karnataka`;
const KA_SWP_BASE = `${MAIN_API_ROOT}/karnataka/swp`;

/**
 * Karnataka Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Karnataka SWP endpoints mapped per API specification (/karnataka/swp/*).
 */
export const KARNATAKA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SWP: {
      dashboard: `${KA_SWP_BASE}/dashboard`,
      list: `${KA_SWP_BASE}/view`,
      viewFullData: (id: string) => `${KA_SWP_BASE}/view-all-data?id=${encodeURIComponent(id)}`,
      statusView: (status: string) => `${KA_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${KA_SWP_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KA_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KA_SWP_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      lookups: {
        lotwise: (params: Record<string, any>) =>
          `${KA_SWP_BASE}/lotwise?status=${encodeURIComponent(params.status ?? 'total')}&lot=${encodeURIComponent(params.lot ?? '')}`,
      },
      actions: {
        billingDocument: (id: string) => `${KA_SWP_BASE}/billing-document?id=${encodeURIComponent(id)}`,
        downloadAllImages: `${KA_SWP_BASE}/download-all-images`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SWP (SWP Detail - Live /karnataka/swp APIs) ──
  SWP_DETAIL: {
    list: `${KA_SWP_BASE}/view`,
    create: `${KA_SWP_BASE}/store`,
    editFetch: (id: string) => `${KA_SWP_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${KA_SWP_BASE}/update`,
    updateMethod: 'POST',
    submitFormat: 'formData',
    viewFullData: (id: string) => `${KA_SWP_BASE}/view-all-data?id=${encodeURIComponent(id)}`,
    dashboard: `${KA_SWP_BASE}/dashboard`,
    statusView: (status: string) => `${KA_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${KA_SWP_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${KA_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${KA_SWP_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
    lookups: {
      lotwise: (params: Record<string, any>) =>
        `${KA_SWP_BASE}/lotwise?status=${encodeURIComponent(params.status ?? 'total')}&lot=${encodeURIComponent(params.lot ?? '')}`,
    },
    actions: {
      billingDocument: (id: string) => `${KA_SWP_BASE}/billing-document?id=${encodeURIComponent(id)}`,
      downloadAllImages: `${KA_SWP_BASE}/download-all-images`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 3. Materials Detail ──
  ...COMMON_MATERIALS_API,

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('karnataka', 'other/task-assign', {
      formInit: `${KA_BASE}/other/task-assign/add`,
      create: `${KA_BASE}/other/task-assign/store`,
      list: `${KA_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('karnataka', 'other/task-assign/view', {
      list: `${KA_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('karnataka', 'other/task-assign/by-me', {
      list: `${KA_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;

