import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const KA_BASE = `${MAIN_PORTAL_API_BASE_URL}/karnataka`;

/**
 * Karnataka Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Karnataka sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const KARNATAKA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SWP: {
      dashboard: `${KA_BASE}/dashboard/swp`,
      list: `${KA_BASE}/swp/view-data`,
      statusView: (status: string) => `${KA_BASE}/swp/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${KA_BASE}/swp/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KA_BASE}/swp/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SWP (SWP Detail) ──
  SWP_DETAIL: buildStateModuleApi('karnataka', 'swp', {
    formInit: `${KA_BASE}/swp/add-data`,
    create: `${KA_BASE}/swp/store-data`,
    list: `${KA_BASE}/swp/view-data`,
  }),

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
