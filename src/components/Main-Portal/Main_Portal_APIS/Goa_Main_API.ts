import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const GA_BASE = `${MAIN_PORTAL_API_BASE_URL}/goa`;

/**
 * Goa Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Goa sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const GOA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SRT: {
      dashboard: `${GA_BASE}/dashboard/srt`,
      list: `${GA_BASE}/srt/view-data`,
      statusView: (status: string) => `${GA_BASE}/srt/view-dashboard/${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${GA_BASE}/srt/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${GA_BASE}/srt/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT (SRT Detail, Task Assign, Reports) ──
  SRT_DETAIL: buildStateModuleApi('goa', 'srt', {
    formInit: `${GA_BASE}/srt/add-data`,
    create: `${GA_BASE}/srt/store-data`,
    list: `${GA_BASE}/srt/view-data`,
    upload: `${GA_BASE}/srt/upload-data`,
  }),
  SRT_TASK: {
    ADD: buildStateModuleApi('goa', 'srt/task-assign', {
      formInit: `${GA_BASE}/srt/task-assign/add`,
      create: `${GA_BASE}/srt/task-assign/store`,
      list: `${GA_BASE}/srt/task-assign/view-created`,
    }),
    VIEW_CREATED: buildStateModuleApi('goa', 'srt/task-assign/view-created', {
      list: `${GA_BASE}/srt/task-assign/view-created`,
    }),
    VIEW_ASSIGN: buildStateModuleApi('goa', 'srt/task-assign/view-assign', {
      list: `${GA_BASE}/srt/task-assign/view-assign`,
    }),
  },
  SRT_REPORTS: {
    PHASE_WISE: buildStateModuleApi('goa', 'srt/reports/phase-wise', {
      list: `${GA_BASE}/srt/reports/phase-wise`,
    }),
    DISTRICT_WISE: buildStateModuleApi('goa', 'srt/reports/district-wise', {
      list: `${GA_BASE}/srt/reports/district-wise`,
    }),
    VENDOR_WISE: buildStateModuleApi('goa', 'srt/reports/vendor-wise', {
      list: `${GA_BASE}/srt/reports/vendor-wise`,
    }),
  },

  // ── 3. Complaint Detail ──
  COMPLAINT_SRT: buildStateModuleApi('goa', 'complaints/srt', {
    formInit: `${GA_BASE}/complaints/srt/add`,
    create: `${GA_BASE}/complaints/srt/store`,
    list: `${GA_BASE}/complaints/srt/view`,
  }),

  // ── 4. Materials Detail (Products, Request, Dispatch) ──
  PRODUCTS_DETAIL: buildStateModuleApi('goa', 'materials/products', {
    formInit: `${GA_BASE}/materials/products/add`,
    create: `${GA_BASE}/materials/products/store`,
    list: `${GA_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('goa', 'materials/request', {
    formInit: `${GA_BASE}/materials/request/add`,
    create: `${GA_BASE}/materials/request/store`,
    list: `${GA_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('goa', 'materials/dispatch/inhouse', {
      formInit: `${GA_BASE}/materials/dispatch/inhouse`,
      create: `${GA_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('goa', 'materials/dispatch/inhouse-view', {
      list: `${GA_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('goa', 'materials/dispatch/product', {
      formInit: `${GA_BASE}/materials/dispatch/product`,
      create: `${GA_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('goa', 'materials/dispatch/outer-view', {
      list: `${GA_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 5. Other -> Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('goa', 'other/task-assign', {
      formInit: `${GA_BASE}/other/task-assign/add`,
      create: `${GA_BASE}/other/task-assign/store`,
      list: `${GA_BASE}/other/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('goa', 'other/task-assign/view', {
      list: `${GA_BASE}/other/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('goa', 'other/task-assign/by-me', {
      list: `${GA_BASE}/other/task-assign/by-me`,
    }),
  },
} as const;
