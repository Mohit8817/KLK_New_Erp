import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const HP_BASE = `${MAIN_PORTAL_API_BASE_URL}/himachal`;

/**
 * Himachal Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Himachal sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const HIMACHAL_MAIN_APIS = {
  // ── 1. Dashboards (2) ──
  DASHBOARDS: {
    SSL: {
      dashboard: `${HP_BASE}/dashboard/ssl`,
      list: `${HP_BASE}/ssl/view-data`,
      statusView: (status: string) => `${HP_BASE}/ssl/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${HP_BASE}/ssl/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${HP_BASE}/ssl/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
    SHL: {
      dashboard: `${HP_BASE}/dashboard/shl`,
      list: `${HP_BASE}/shl/view-data`,
      statusView: (status: string) => `${HP_BASE}/shl/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${HP_BASE}/shl/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${HP_BASE}/shl/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL (SSL Detail & Complaint) ──
  SSL_DETAIL: buildStateModuleApi('himachal', 'ssl', {
    formInit: `${HP_BASE}/ssl/add-data`,
    create: `${HP_BASE}/ssl/store-data`,
    list: `${HP_BASE}/ssl/view-data`,
    upload: `${HP_BASE}/ssl/upload-data`,
  }),
  SSL_COMPLAINT: buildStateModuleApi('himachal', 'ssl/complaint', {
    formInit: `${HP_BASE}/ssl/complaint/add`,
    create: `${HP_BASE}/ssl/complaint/store`,
    list: `${HP_BASE}/ssl/complaint/view`,
  }),

  // ── 3. SHL (SHL Detail) ──
  SHL_DETAIL: buildStateModuleApi('himachal', 'shl', {
    formInit: `${HP_BASE}/shl/add-data`,
    create: `${HP_BASE}/shl/store-data`,
    list: `${HP_BASE}/shl/view-data`,
    upload: `${HP_BASE}/shl/upload-data`,
  }),

  // ── 4. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('himachal', 'materials/ho-dispatch/sim', {
      formInit: `${HP_BASE}/materials/ho-dispatch/sim`,
      create: `${HP_BASE}/materials/ho-dispatch/sim/store`,
      list: `${HP_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('himachal', 'materials/ho-dispatch/panel', {
      formInit: `${HP_BASE}/materials/ho-dispatch/panel`,
      create: `${HP_BASE}/materials/ho-dispatch/panel/store`,
      list: `${HP_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('himachal', 'materials/ho-dispatch/battery', {
      formInit: `${HP_BASE}/materials/ho-dispatch/battery`,
      create: `${HP_BASE}/materials/ho-dispatch/battery/store`,
      list: `${HP_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('himachal', 'materials/ho-dispatch/imei', {
      formInit: `${HP_BASE}/materials/ho-dispatch/imei`,
      create: `${HP_BASE}/materials/ho-dispatch/imei/store`,
      list: `${HP_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('himachal', 'materials/products', {
    formInit: `${HP_BASE}/materials/products/add`,
    create: `${HP_BASE}/materials/products/store`,
    list: `${HP_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('himachal', 'materials/request', {
    formInit: `${HP_BASE}/materials/request/add`,
    create: `${HP_BASE}/materials/request/store`,
    list: `${HP_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('himachal', 'materials/dispatch/inhouse', {
      formInit: `${HP_BASE}/materials/dispatch/inhouse`,
      create: `${HP_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('himachal', 'materials/dispatch/inhouse-view', {
      list: `${HP_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('himachal', 'materials/dispatch/product', {
      formInit: `${HP_BASE}/materials/dispatch/product`,
      create: `${HP_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('himachal', 'materials/dispatch/outer-view', {
      list: `${HP_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 5. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('himachal', 'other/task-assign', {
      formInit: `${HP_BASE}/other/task-assign/add`,
      create: `${HP_BASE}/other/task-assign/store`,
      list: `${HP_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('himachal', 'other/task-assign/view', {
      list: `${HP_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('himachal', 'other/task-assign/by-me', {
      list: `${HP_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
