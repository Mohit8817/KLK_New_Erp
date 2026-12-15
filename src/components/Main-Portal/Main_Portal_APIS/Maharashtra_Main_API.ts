import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const MH_BASE = `${MAIN_PORTAL_API_BASE_URL}/maharashtra`;
const MH_SWP_BASE = `${MAIN_API_ROOT}/maharashtra/swp`;

const MH_SWP_ENDPOINTS: MainPortalApiEndpoints = {
  dashboard: `${MH_SWP_BASE}/dashboard`,
  list: `${MH_SWP_BASE}/view`,
  create: `${MH_SWP_BASE}/store`,
  editFetch: (id: string) => `${MH_SWP_BASE}/edit?id=${encodeURIComponent(id)}`,
  update: `${MH_SWP_BASE}/update`,
  updateMethod: 'POST',
  submitFormat: 'json',
  statusView: (status: string) => `${MH_SWP_BASE}/view-dashboard?status=${encodeURIComponent(status)}`,
  districtStatusView: (status: string, division: string) =>
    `${MH_SWP_BASE}/divisionwise?status=${encodeURIComponent(status)}&division=${encodeURIComponent(division)}`,
  phaseStatusView: (status: string, phase: string) =>
    `${MH_SWP_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
  vendorStatusView: (status: string, firm: string) =>
    `${MH_SWP_BASE}/firmwise?status=${encodeURIComponent(status)}&firm=${encodeURIComponent(firm)}`,
  lookups: {
    volumewise: (params: Record<string, any>) =>
      `${MH_SWP_BASE}/volumewise?status=${encodeURIComponent(params.status ?? 'total')}&volume=${encodeURIComponent(params.volume ?? '')}`,
  },
};

/**
 * Maharashtra Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Maharashtra sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const MAHARASHTRA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SWP: MH_SWP_ENDPOINTS,
  },

  // ── 2. SWP (SWP Detail) ──
  SWP_DETAIL: MH_SWP_ENDPOINTS,

  // ── 3. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('maharashtra', 'materials/ho-dispatch/sim', {
      formInit: `${MH_BASE}/materials/ho-dispatch/sim`,
      create: `${MH_BASE}/materials/ho-dispatch/sim/store`,
      list: `${MH_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('maharashtra', 'materials/ho-dispatch/panel', {
      formInit: `${MH_BASE}/materials/ho-dispatch/panel`,
      create: `${MH_BASE}/materials/ho-dispatch/panel/store`,
      list: `${MH_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('maharashtra', 'materials/ho-dispatch/battery', {
      formInit: `${MH_BASE}/materials/ho-dispatch/battery`,
      create: `${MH_BASE}/materials/ho-dispatch/battery/store`,
      list: `${MH_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('maharashtra', 'materials/ho-dispatch/imei', {
      formInit: `${MH_BASE}/materials/ho-dispatch/imei`,
      create: `${MH_BASE}/materials/ho-dispatch/imei/store`,
      list: `${MH_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('maharashtra', 'materials/products', {
    formInit: `${MH_BASE}/materials/products/add`,
    create: `${MH_BASE}/materials/products/store`,
    list: `${MH_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('maharashtra', 'materials/request', {
    formInit: `${MH_BASE}/materials/request/add`,
    create: `${MH_BASE}/materials/request/store`,
    list: `${MH_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('maharashtra', 'materials/dispatch/inhouse', {
      formInit: `${MH_BASE}/materials/dispatch/inhouse`,
      create: `${MH_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('maharashtra', 'materials/dispatch/inhouse-view', {
      list: `${MH_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('maharashtra', 'materials/dispatch/product', {
      formInit: `${MH_BASE}/materials/dispatch/product`,
      create: `${MH_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('maharashtra', 'materials/dispatch/outer-view', {
      list: `${MH_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 4. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('maharashtra', 'other/task-assign', {
      formInit: `${MH_BASE}/other/task-assign/add`,
      create: `${MH_BASE}/other/task-assign/store`,
      list: `${MH_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('maharashtra', 'other/task-assign/view', {
      list: `${MH_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('maharashtra', 'other/task-assign/by-me', {
      list: `${MH_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
