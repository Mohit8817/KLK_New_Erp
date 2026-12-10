import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const JM_BASE = `${MAIN_PORTAL_API_BASE_URL}/jammu`;

/**
 * Jammu Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Jammu sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const JAMMU_MAIN_APIS = {
  // ── 1. Dashboards (6) ──
  DASHBOARDS: {
    SRT: {
      dashboard: `${JM_BASE}/dashboard/srt`,
      list: `${JM_BASE}/srt/view-data`,
    } satisfies MainPortalApiEndpoints,
    SRT_70MW: {
      dashboard: `${JM_BASE}/dashboard/srt-70mw`,
      list: `${JM_BASE}/srt-70mw/view-data`,
    } satisfies MainPortalApiEndpoints,
    SWP: {
      dashboard: `${JM_BASE}/dashboard/swp`,
      list: `${JM_BASE}/swp/view-data`,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${JM_BASE}/dashboard/ssl`,
      list: `${JM_BASE}/ssl/view-data`,
    } satisfies MainPortalApiEndpoints,
    SHL: {
      dashboard: `${JM_BASE}/dashboard/shl`,
      list: `${JM_BASE}/shl/view-data`,
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      dashboard: `${JM_BASE}/dashboard/resco`,
      list: `${JM_BASE}/resco/view-data`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT ──
  SRT: buildStateModuleApi('jammu', 'srt', {
    list: `${JM_BASE}/srt/view-srt-data`,
  }),

  // ── 3. Jammu SRT 70MW ──
  SRT_70MW: {
    ...buildStateModuleApi('jammu', 'srt-70mw', {
      formInit: `${JM_BASE}/srt-70mw/add-data`,
      create: `${JM_BASE}/srt-70mw/store-data`,
      list: `${JM_BASE}/srt-70mw/view-data`,
      upload: `${JM_BASE}/srt-70mw/upload-data`,
    }),
    HO_PANEL_IMPORT: buildStateModuleApi('jammu', 'srt-70mw/ho-panel-import', {
      formInit: `${JM_BASE}/srt-70mw/ho-panel-import`,
      upload: `${JM_BASE}/srt-70mw/ho-panel-import/store`,
      create: `${JM_BASE}/srt-70mw/ho-panel-import/store`,
    }),
    VIEW_DISPATCH: buildStateModuleApi('jammu', 'srt-70mw/dispatch', {
      list: `${JM_BASE}/srt-70mw/view-dispatch`,
    }),
  },

  // ── 4. Jammu Resco ──
  RESCO: buildStateModuleApi('jammu', 'resco', {
    formInit: `${JM_BASE}/resco/add-data`,
    create: `${JM_BASE}/resco/store-data`,
    list: `${JM_BASE}/resco/view-data`,
  }),

  // ── 5. SSL Detail ──
  SSL_DETAIL: buildStateModuleApi('jammu', 'ssl', {
    formInit: `${JM_BASE}/ssl/add-data`,
    create: `${JM_BASE}/ssl/store-data`,
    list: `${JM_BASE}/ssl/view-data`,
    upload: `${JM_BASE}/ssl/upload-data`,
  }),

  // ── 6. SHL Detail ──
  SHL_DETAIL: buildStateModuleApi('jammu', 'shl', {
    formInit: `${JM_BASE}/shl/add-data`,
    create: `${JM_BASE}/shl/store-data`,
    list: `${JM_BASE}/shl/view-data`,
    upload: `${JM_BASE}/shl/upload-data`,
  }),

  // ── 7. SWP Detail ──
  SWP_DETAIL: buildStateModuleApi('jammu', 'swp', {
    formInit: `${JM_BASE}/swp/add-data`,
    create: `${JM_BASE}/swp/store-data`,
    list: `${JM_BASE}/swp/view-data`,
  }),

  // ── 8. Complaint Detail ──
  SSL_COMPLAINT: buildStateModuleApi('jammu', 'complaint/ssl', {
    formInit: `${JM_BASE}/complaint/ssl/add`,
    create: `${JM_BASE}/complaint/ssl/store`,
    list: `${JM_BASE}/complaint/ssl/view`,
  }),
  SWP_COMPLAINT: buildStateModuleApi('jammu', 'complaint/swp', {
    formInit: `${JM_BASE}/complaint/swp/add`,
    create: `${JM_BASE}/complaint/swp/store`,
    list: `${JM_BASE}/complaint/swp/view`,
  }),

  // ── 9. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('jammu', 'materials/ho-dispatch/sim', {
      formInit: `${JM_BASE}/materials/ho-dispatch/sim`,
      create: `${JM_BASE}/materials/ho-dispatch/sim/store`,
      list: `${JM_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('jammu', 'materials/ho-dispatch/panel', {
      formInit: `${JM_BASE}/materials/ho-dispatch/panel`,
      create: `${JM_BASE}/materials/ho-dispatch/panel/store`,
      list: `${JM_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('jammu', 'materials/ho-dispatch/battery', {
      formInit: `${JM_BASE}/materials/ho-dispatch/battery`,
      create: `${JM_BASE}/materials/ho-dispatch/battery/store`,
      list: `${JM_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('jammu', 'materials/ho-dispatch/imei', {
      formInit: `${JM_BASE}/materials/ho-dispatch/imei`,
      create: `${JM_BASE}/materials/ho-dispatch/imei/store`,
      list: `${JM_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('jammu', 'materials/products', {
    formInit: `${JM_BASE}/materials/products/add`,
    create: `${JM_BASE}/materials/products/store`,
    list: `${JM_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('jammu', 'materials/request', {
    formInit: `${JM_BASE}/materials/request/add`,
    create: `${JM_BASE}/materials/request/store`,
    list: `${JM_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('jammu', 'materials/dispatch/inhouse', {
      formInit: `${JM_BASE}/materials/dispatch/inhouse`,
      create: `${JM_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('jammu', 'materials/dispatch/inhouse-view', {
      list: `${JM_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('jammu', 'materials/dispatch/product', {
      formInit: `${JM_BASE}/materials/dispatch/product`,
      create: `${JM_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('jammu', 'materials/dispatch/outer-view', {
      list: `${JM_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 10. Other ──
  OTHER: {
    KUSUM_B: buildStateModuleApi('jammu', 'other/kusum-b', {
      list: `${JM_BASE}/other/kusum-b`,
    }),
    KUSUM_C: buildStateModuleApi('jammu', 'other/kusum-c', {
      list: `${JM_BASE}/other/kusum-c`,
    }),
  },

  // ── 11. Task Assign ──
  TASK_ASSIGN: {
    ADD: buildStateModuleApi('jammu', 'task-assign', {
      formInit: `${JM_BASE}/task-assign/add`,
      create: `${JM_BASE}/task-assign/store`,
      list: `${JM_BASE}/task-assign/view`,
    }),
    VIEW: buildStateModuleApi('jammu', 'task-assign/view', {
      list: `${JM_BASE}/task-assign/view`,
    }),
    BY_ME: buildStateModuleApi('jammu', 'task-assign/by-me', {
      list: `${JM_BASE}/task-assign/by-me`,
    }),
  },
} as const;
