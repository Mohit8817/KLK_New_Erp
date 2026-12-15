import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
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
  HO_DISPATCH: {
    SIM: buildStateModuleApi('karnataka', 'materials/ho-dispatch/sim', {
      formInit: `${KA_BASE}/materials/ho-dispatch/sim`,
      create: `${KA_BASE}/materials/ho-dispatch/sim/store`,
      list: `${KA_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('karnataka', 'materials/ho-dispatch/panel', {
      formInit: `${KA_BASE}/materials/ho-dispatch/panel`,
      create: `${KA_BASE}/materials/ho-dispatch/panel/store`,
      list: `${KA_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('karnataka', 'materials/ho-dispatch/battery', {
      formInit: `${KA_BASE}/materials/ho-dispatch/battery`,
      create: `${KA_BASE}/materials/ho-dispatch/battery/store`,
      list: `${KA_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('karnataka', 'materials/ho-dispatch/imei', {
      formInit: `${KA_BASE}/materials/ho-dispatch/imei`,
      create: `${KA_BASE}/materials/ho-dispatch/imei/store`,
      list: `${KA_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('karnataka', 'materials/products', {
    formInit: `${KA_BASE}/materials/products/add`,
    create: `${KA_BASE}/materials/products/store`,
    list: `${KA_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('karnataka', 'materials/request', {
    formInit: `${KA_BASE}/materials/request/add`,
    create: `${KA_BASE}/materials/request/store`,
    list: `${KA_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('karnataka', 'materials/dispatch/inhouse', {
      formInit: `${KA_BASE}/materials/dispatch/inhouse`,
      create: `${KA_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('karnataka', 'materials/dispatch/inhouse-view', {
      list: `${KA_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('karnataka', 'materials/dispatch/product', {
      formInit: `${KA_BASE}/materials/dispatch/product`,
      create: `${KA_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('karnataka', 'materials/dispatch/outer-view', {
      list: `${KA_BASE}/materials/dispatch/view-outer`,
    }),
  },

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
