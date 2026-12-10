import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const KM_BASE = `${MAIN_PORTAL_API_BASE_URL}/kashmir`;

/**
 * Kashmir Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to Kashmir sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const KASHMIR_MAIN_APIS = {
  // ── 1. Dashboards ──
  DASHBOARDS: {
    SRT: {
      dashboard: `${KM_BASE}/dashboard/srt`,
      list: `${KM_BASE}/srt/view-data`,
    } satisfies MainPortalApiEndpoints,
    SRT_70MW: {
      dashboard: `${KM_BASE}/dashboard/srt-70mw`,
      list: `${KM_BASE}/srt-70mw/view-data`,
    } satisfies MainPortalApiEndpoints,
    SWP: {
      dashboard: `${KM_BASE}/dashboard/swp`,
      list: `${KM_BASE}/swp/view-data`,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${KM_BASE}/dashboard/ssl`,
      list: `${KM_BASE}/ssl/view-data`,
    } satisfies MainPortalApiEndpoints,
    SHL: {
      dashboard: `${KM_BASE}/dashboard/shl`,
      list: `${KM_BASE}/shl/view-data`,
    } satisfies MainPortalApiEndpoints,
    DO: {
      dashboard: `${KM_BASE}/dashboard/do`,
      list: `${KM_BASE}/do/view-data`,
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      dashboard: `${KM_BASE}/dashboard/resco`,
      list: `${KM_BASE}/resco/view-data`,
    } satisfies MainPortalApiEndpoints,
    AMARNATH_SSL: {
      dashboard: `${KM_BASE}/dashboard/amarnath-ssl`,
      list: `${KM_BASE}/ssl/amarnath/view-data`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT ──
  SRT: buildStateModuleApi('kashmir', 'srt', {
    list: `${KM_BASE}/srt/view-srt-data`,
  }),

  // ── 3. Kashmir SRT 70MW ──
  SRT_70MW: {
    ...buildStateModuleApi('kashmir', 'srt-70mw', {
      formInit: `${KM_BASE}/srt-70mw/add-data`,
      create: `${KM_BASE}/srt-70mw/store-data`,
      list: `${KM_BASE}/srt-70mw/view-data`,
      upload: `${KM_BASE}/srt-70mw/upload-data`,
    }),
    HO_PANEL_IMPORT: buildStateModuleApi('kashmir', 'srt-70mw/ho-panel-import', {
      formInit: `${KM_BASE}/srt-70mw/ho-panel-import`,
      upload: `${KM_BASE}/srt-70mw/ho-panel-import/store`,
      create: `${KM_BASE}/srt-70mw/ho-panel-import/store`,
    }),
    VIEW_DISPATCH: buildStateModuleApi('kashmir', 'srt-70mw/dispatch', {
      list: `${KM_BASE}/srt-70mw/view-dispatch`,
    }),
  },

  // ── 4. Kashmir Resco & Survey ──
  RESCO: buildStateModuleApi('kashmir', 'resco', {
    formInit: `${KM_BASE}/resco/add-data`,
    create: `${KM_BASE}/resco/store-data`,
    list: `${KM_BASE}/resco/view-data`,
  }),
  RESCO_SURVEY: buildStateModuleApi('kashmir', 'resco/survey', {
    formInit: `${KM_BASE}/resco/survey/add-data`,
    create: `${KM_BASE}/resco/survey/store-data`,
    list: `${KM_BASE}/resco/survey/view-data`,
  }),

  // ── 5. SSL & Amarnath Details ──
  SSL_DETAIL: buildStateModuleApi('kashmir', 'ssl', {
    formInit: `${KM_BASE}/ssl/add-data`,
    create: `${KM_BASE}/ssl/store-data`,
    list: `${KM_BASE}/ssl/view-data`,
    upload: `${KM_BASE}/ssl/upload-data`,
  }),
  AMARNATH_DETAIL: buildStateModuleApi('kashmir', 'ssl/amarnath', {
    formInit: `${KM_BASE}/ssl/amarnath/add-data`,
    create: `${KM_BASE}/ssl/amarnath/store-data`,
    list: `${KM_BASE}/ssl/amarnath/view-data`,
  }),

  // ── 6. SHL Detail ──
  SHL_DETAIL: buildStateModuleApi('kashmir', 'shl', {
    formInit: `${KM_BASE}/shl/add-data`,
    create: `${KM_BASE}/shl/store-data`,
    list: `${KM_BASE}/shl/view-data`,
    upload: `${KM_BASE}/shl/upload-data`,
  }),

  // ── 7. SWP Detail ──
  SWP_DETAIL: buildStateModuleApi('kashmir', 'swp', {
    formInit: `${KM_BASE}/swp/add-data`,
    create: `${KM_BASE}/swp/store-data`,
    list: `${KM_BASE}/swp/view-data`,
  }),

  // ── 8. Complaint Detail ──
  SSL_COMPLAINT: buildStateModuleApi('kashmir', 'complaint/ssl', {
    formInit: `${KM_BASE}/complaint/ssl/add`,
    create: `${KM_BASE}/complaint/ssl/store`,
    list: `${KM_BASE}/complaint/ssl/view`,
  }),
  SWP_COMPLAINT: buildStateModuleApi('kashmir', 'complaint/swp', {
    formInit: `${KM_BASE}/complaint/swp/add`,
    create: `${KM_BASE}/complaint/swp/store`,
    list: `${KM_BASE}/complaint/swp/view`,
  }),

  // ── 9. Materials Detail ──
  HO_DISPATCH: {
    SIM: buildStateModuleApi('kashmir', 'materials/ho-dispatch/sim', {
      formInit: `${KM_BASE}/materials/ho-dispatch/sim`,
      create: `${KM_BASE}/materials/ho-dispatch/sim/store`,
      list: `${KM_BASE}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildStateModuleApi('kashmir', 'materials/ho-dispatch/panel', {
      formInit: `${KM_BASE}/materials/ho-dispatch/panel`,
      create: `${KM_BASE}/materials/ho-dispatch/panel/store`,
      list: `${KM_BASE}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildStateModuleApi('kashmir', 'materials/ho-dispatch/battery', {
      formInit: `${KM_BASE}/materials/ho-dispatch/battery`,
      create: `${KM_BASE}/materials/ho-dispatch/battery/store`,
      list: `${KM_BASE}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildStateModuleApi('kashmir', 'materials/ho-dispatch/imei', {
      formInit: `${KM_BASE}/materials/ho-dispatch/imei`,
      create: `${KM_BASE}/materials/ho-dispatch/imei/store`,
      list: `${KM_BASE}/materials/ho-dispatch/imei/view`,
    }),
  },
  PRODUCTS_DETAIL: buildStateModuleApi('kashmir', 'materials/products', {
    formInit: `${KM_BASE}/materials/products/add`,
    create: `${KM_BASE}/materials/products/store`,
    list: `${KM_BASE}/materials/products/view`,
  }),
  REQUEST_DETAILS: buildStateModuleApi('kashmir', 'materials/request', {
    formInit: `${KM_BASE}/materials/request/add`,
    create: `${KM_BASE}/materials/request/store`,
    list: `${KM_BASE}/materials/request/view`,
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildStateModuleApi('kashmir', 'materials/dispatch/inhouse', {
      formInit: `${KM_BASE}/materials/dispatch/inhouse`,
      create: `${KM_BASE}/materials/dispatch/inhouse/store`,
    }),
    VIEW_INHOUSE: buildStateModuleApi('kashmir', 'materials/dispatch/inhouse-view', {
      list: `${KM_BASE}/materials/dispatch/view-inhouse`,
    }),
    PRODUCT_DISPATCH: buildStateModuleApi('kashmir', 'materials/dispatch/product', {
      formInit: `${KM_BASE}/materials/dispatch/product`,
      create: `${KM_BASE}/materials/dispatch/product/store`,
    }),
    VIEW_OUTER: buildStateModuleApi('kashmir', 'materials/dispatch/outer-view', {
      list: `${KM_BASE}/materials/dispatch/view-outer`,
    }),
  },

  // ── 10. Other ──
  OTHER: {
    KUSUM_B: buildStateModuleApi('kashmir', 'other/kusum-b', {
      list: `${KM_BASE}/other/kusum-b`,
    }),
    KUSUM_C: buildStateModuleApi('kashmir', 'other/kusum-c', {
      list: `${KM_BASE}/other/kusum-c`,
    }),
    TASK_ASSIGN: buildStateModuleApi('kashmir', 'other/task-assign', {
      formInit: `${KM_BASE}/other/task-assign`,
      create: `${KM_BASE}/other/task-assign/store`,
      list: `${KM_BASE}/other/task-assign/view`,
    }),
  },
} as const;
