import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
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
  HO_DISPATCH: {
    SIM: buildStateModuleApi('assam', 'materials/ho-dispatch/sim', {
      formInit: `${AS_BASE}/materials/ho-dispatch/sim`,
      create: `${AS_BASE}/materials/ho-dispatch/sim/store`,
      list: `${AS_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('assam', 'materials/ho-dispatch/panel', {
      formInit: `${AS_BASE}/materials/ho-dispatch/panel`,
      create: `${AS_BASE}/materials/ho-dispatch/panel/store`,
      list: `${AS_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('assam', 'materials/ho-dispatch/battery', {
      formInit: `${AS_BASE}/materials/ho-dispatch/battery`,
      create: `${AS_BASE}/materials/ho-dispatch/battery/store`,
      list: `${AS_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('assam', 'materials/ho-dispatch/imei', {
      formInit: `${AS_BASE}/materials/ho-dispatch/imei`,
      create: `${AS_BASE}/materials/ho-dispatch/imei/store`,
      list: `${AS_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('assam', 'materials/products', {
    formInit: `${AS_BASE}/materials/products/add`,
    create: `${AS_BASE}/materials/products/store`,
    list: `${AS_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('assam', 'materials/request', {
    formInit: `${AS_BASE}/materials/request/add`,
    create: `${AS_BASE}/materials/request/store`,
    list: `${AS_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('assam', 'materials/dispatch/inhouse', {
      formInit: `${AS_BASE}/materials/dispatch/inhouse`,
      create: `${AS_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('assam', 'materials/dispatch/inhouse-view', {
      list: `${AS_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('assam', 'materials/dispatch/product', {
      formInit: `${AS_BASE}/materials/dispatch/product`,
      create: `${AS_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('assam', 'materials/dispatch/outer-view', {
      list: `${AS_BASE}/materials/dispatch/view-outer`,
    }),
  },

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
