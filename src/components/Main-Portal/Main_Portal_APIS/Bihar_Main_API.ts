import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const BR_BASE = `${MAIN_PORTAL_API_BASE_URL}/bihar`;

/**
 * Bihar Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Bihar sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const BIHAR_MAIN_APIS = {
  // ── 1. Dashboards (3) ──
  DASHBOARDS: {
    SRT: {
      dashboard: `${BR_BASE}/dashboard/srt`,
      list: `${BR_BASE}/srt/view-data`,
      statusView: (status: string) => `${BR_BASE}/srt/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${BR_BASE}/srt/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${BR_BASE}/srt/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${BR_BASE}/dashboard/ssl`,
      list: `${BR_BASE}/ssl/view-data`,
      statusView: (status: string) => `${BR_BASE}/ssl/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${BR_BASE}/ssl/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${BR_BASE}/ssl/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
    ULA: {
      dashboard: `${BR_BASE}/dashboard/ula`,
      list: `${BR_BASE}/ula/view-data`,
      statusView: (status: string) => `${BR_BASE}/ula/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${BR_BASE}/ula/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${BR_BASE}/ula/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT (SRT Detail & Task Assign) ──
  SRT_DETAIL: buildStateModuleApi('bihar', 'srt', {
    formInit: `${BR_BASE}/srt/add-data`,
    create: `${BR_BASE}/srt/store-data`,
    list: `${BR_BASE}/srt/view-data`,
    upload: `${BR_BASE}/srt/upload-data`,
  }),
  SRT_TASK: {
    ADD: buildStateModuleApi('bihar', 'srt/task-assign', {
      formInit: `${BR_BASE}/srt/task-assign/add`,
      create: `${BR_BASE}/srt/task-assign/store`,
      list: `${BR_BASE}/srt/task-assign/view-created`,
    }),
    VIEW_CREATED: buildStateModuleApi('bihar', 'srt/task-assign/view-created', {
      list: `${BR_BASE}/srt/task-assign/view-created`,
    }),
    VIEW_ASSIGN: buildStateModuleApi('bihar', 'srt/task-assign/view-assign', {
      list: `${BR_BASE}/srt/task-assign/view-assign`,
    }),
  },

  // ── 3. SSL (SSL Detail & SSL AMC) ──
  SSL_DETAIL: buildStateModuleApi('bihar', 'ssl', {
    formInit: `${BR_BASE}/ssl/add-data`,
    create: `${BR_BASE}/ssl/store-data`,
    list: `${BR_BASE}/ssl/view-data`,
    upload: `${BR_BASE}/ssl/upload-data`,
  }),
  SSL_AMC: buildStateModuleApi('bihar', 'ssl/amc', {
    formInit: `${BR_BASE}/ssl/amc/add-data`,
    create: `${BR_BASE}/ssl/amc/store-data`,
    list: `${BR_BASE}/ssl/amc/view-data`,
  }),

  // ── 4. ULA (ULA Detail) ──
  ULA_DETAIL: buildStateModuleApi('bihar', 'ula', {
    formInit: `${BR_BASE}/ula/add-data`,
    create: `${BR_BASE}/ula/store-data`,
    list: `${BR_BASE}/ula/view-data`,
  }),

  // ── 5. Complaint Detail ──
  COMPLAINT_GENERAL: buildStateModuleApi('bihar', 'complaints/general', {
    formInit: `${BR_BASE}/complaints/add`,
    create: `${BR_BASE}/complaints/store`,
    list: `${BR_BASE}/complaints/view`,
  }),
  COMPLAINT_SSL: buildStateModuleApi('bihar', 'complaints/ssl', {
    formInit: `${BR_BASE}/complaints/ssl/add`,
    create: `${BR_BASE}/complaints/ssl/store`,
    list: `${BR_BASE}/complaints/ssl/view`,
  }),
  COMPLAINT_SRT: buildStateModuleApi('bihar', 'complaints/srt', {
    formInit: `${BR_BASE}/complaints/srt/add`,
    create: `${BR_BASE}/complaints/srt/store`,
    list: `${BR_BASE}/complaints/srt/view`,
  }),

  // ── 6. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('bihar', 'materials/ho-dispatch/sim', {
      formInit: `${BR_BASE}/materials/ho-dispatch/sim`,
      create: `${BR_BASE}/materials/ho-dispatch/sim/store`,
      list: `${BR_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('bihar', 'materials/ho-dispatch/panel', {
      formInit: `${BR_BASE}/materials/ho-dispatch/panel`,
      create: `${BR_BASE}/materials/ho-dispatch/panel/store`,
      list: `${BR_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('bihar', 'materials/ho-dispatch/battery', {
      formInit: `${BR_BASE}/materials/ho-dispatch/battery`,
      create: `${BR_BASE}/materials/ho-dispatch/battery/store`,
      list: `${BR_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('bihar', 'materials/ho-dispatch/imei', {
      formInit: `${BR_BASE}/materials/ho-dispatch/imei`,
      create: `${BR_BASE}/materials/ho-dispatch/imei/store`,
      list: `${BR_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('bihar', 'materials/products', {
    formInit: `${BR_BASE}/materials/products/add`,
    create: `${BR_BASE}/materials/products/store`,
    list: `${BR_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('bihar', 'materials/request', {
    formInit: `${BR_BASE}/materials/request/add`,
    create: `${BR_BASE}/materials/request/store`,
    list: `${BR_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('bihar', 'materials/dispatch/inhouse', {
      formInit: `${BR_BASE}/materials/dispatch/inhouse`,
      create: `${BR_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('bihar', 'materials/dispatch/inhouse-view', {
      list: `${BR_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('bihar', 'materials/dispatch/product', {
      formInit: `${BR_BASE}/materials/dispatch/product`,
      create: `${BR_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('bihar', 'materials/dispatch/outer-view', {
      list: `${BR_BASE}/materials/dispatch/view-outer`,
    }),
  },
  MATERIALS_OTHER: buildStateModuleApi('bihar', 'materials/other', {
    list: `${BR_BASE}/materials/other`,
  }),

  // ── 7. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('bihar', 'other/task-assign', {
      formInit: `${BR_BASE}/other/task-assign/add`,
      create: `${BR_BASE}/other/task-assign/store`,
      list: `${BR_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('bihar', 'other/task-assign/view', {
      list: `${BR_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('bihar', 'other/task-assign/by-me', {
      list: `${BR_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
