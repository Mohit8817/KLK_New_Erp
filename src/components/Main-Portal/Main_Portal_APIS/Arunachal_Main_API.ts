import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const AR_BASE = `${MAIN_PORTAL_API_BASE_URL}/arunachal`;

/**
 * Arunachal Pradesh Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Arunachal Pradesh sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const ARUNACHAL_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SHL: {
      dashboard: `${AR_BASE}/dashboard/shl`,
      list: `${AR_BASE}/shl/view-data`,
      statusView: (status: string) => `${AR_BASE}/shl/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${AR_BASE}/shl/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${AR_BASE}/shl/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SHL (SHL Detail) ──
  SHL_DETAIL: buildStateModuleApi('arunachal', 'shl', {
    formInit: `${AR_BASE}/shl/add-data`,
    create: `${AR_BASE}/shl/store-data`,
    list: `${AR_BASE}/shl/view-data`,
  }),

  // ── 3. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('arunachal', 'materials/ho-dispatch/sim', {
      formInit: `${AR_BASE}/materials/ho-dispatch/sim`,
      create: `${AR_BASE}/materials/ho-dispatch/sim/store`,
      list: `${AR_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('arunachal', 'materials/ho-dispatch/panel', {
      formInit: `${AR_BASE}/materials/ho-dispatch/panel`,
      create: `${AR_BASE}/materials/ho-dispatch/panel/store`,
      list: `${AR_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('arunachal', 'materials/ho-dispatch/battery', {
      formInit: `${AR_BASE}/materials/ho-dispatch/battery`,
      create: `${AR_BASE}/materials/ho-dispatch/battery/store`,
      list: `${AR_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('arunachal', 'materials/ho-dispatch/imei', {
      formInit: `${AR_BASE}/materials/ho-dispatch/imei`,
      create: `${AR_BASE}/materials/ho-dispatch/imei/store`,
      list: `${AR_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('arunachal', 'materials/products', {
    formInit: `${AR_BASE}/materials/products/add`,
    create: `${AR_BASE}/materials/products/store`,
    list: `${AR_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('arunachal', 'materials/request', {
    formInit: `${AR_BASE}/materials/request/add`,
    create: `${AR_BASE}/materials/request/store`,
    list: `${AR_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('arunachal', 'materials/dispatch/inhouse', {
      formInit: `${AR_BASE}/materials/dispatch/inhouse`,
      create: `${AR_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('arunachal', 'materials/dispatch/inhouse-view', {
      list: `${AR_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('arunachal', 'materials/dispatch/product', {
      formInit: `${AR_BASE}/materials/dispatch/product`,
      create: `${AR_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('arunachal', 'materials/dispatch/outer-view', {
      list: `${AR_BASE}/materials/dispatch/view-outer`,
    }),
  },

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
