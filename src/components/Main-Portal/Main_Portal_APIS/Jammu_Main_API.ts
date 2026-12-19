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
      dashboard: `${JM_BASE}/srt/dashboard`,
      list: `${JM_BASE}/srt/view?status=all`,
      statusView: (status: string) =>
        `${JM_BASE}/srt/main-data?status=${encodeURIComponent(status)}`,
      lookups: {
        projectwise: (p: Record<string, string>) =>
          `${JM_BASE}/srt/projectwise?status=${encodeURIComponent(p.status ?? 'all')}&project_name=${encodeURIComponent(p.project_name ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SRT_70MW: {
      dashboard: `${JM_BASE}/srt70mw/dashboard?volume=all`,
      list: `${JM_BASE}/srt70mw/view`,
      statusView: (status: string) =>
        `${JM_BASE}/srt70mw/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${JM_BASE}/srt70mw/district-data?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: (p: Record<string, string>) =>
          `${JM_BASE}/srt70mw/phase-data?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        vendorwise: (p: Record<string, string>) =>
          `${JM_BASE}/srt70mw/vendor-data?status=${encodeURIComponent(p.status ?? 'all')}&vendor=${encodeURIComponent(p.vendor ?? '')}`,
        wonowise: (p: Record<string, string>) =>
          `${JM_BASE}/srt70mw/wono-data?status=${encodeURIComponent(p.status ?? 'all')}&wono=${encodeURIComponent(p.wono ?? '')}`,
        srt70mwData: (p: Record<string, string>) =>
          `${JM_BASE}/srt70mw/srt70mw-data?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SWP: {
      dashboard: `${JM_BASE}/swp/dashboard`,
      list: `${JM_BASE}/swp/view`,
      statusView: (status: string) =>
        `${JM_BASE}/swp/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${JM_BASE}/swp/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: (p: Record<string, string>) =>
          `${JM_BASE}/swp/phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        vendorwise: (p: Record<string, string>) =>
          `${JM_BASE}/swp/vendorwise?status=${encodeURIComponent(p.status ?? 'all')}&vendor=${encodeURIComponent(p.vendor ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${JM_BASE}/ssl/dashboard?volume=all`,
      list: `${JM_BASE}/ssl/view`,
      statusView: (status: string) =>
        `${JM_BASE}/ssl/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${JM_BASE}/ssl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: (p: Record<string, string>) =>
          `${JM_BASE}/ssl/phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SHL: {
      dashboard: `${JM_BASE}/shl/view`,
      list: `${JM_BASE}/shl/view`,
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      dashboard: `${JM_BASE}/resco/dashboard?volume=all`,
      list: `${JM_BASE}/resco/view`,
      statusView: (status: string) =>
        `${JM_BASE}/resco/view-dashboard?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${JM_BASE}/resco/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: (p: Record<string, string>) =>
          `${JM_BASE}/resco/phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        sbiPhasewise: (p: Record<string, string>) =>
          `${JM_BASE}/resco/sbi-phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        hdfcPhasewise: (p: Record<string, string>) =>
          `${JM_BASE}/resco/hdfc-phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        financewise: (p: Record<string, string>) =>
          `${JM_BASE}/resco/financewise?status=${encodeURIComponent(p.status ?? 'all')}&finance=${encodeURIComponent(p.finance ?? '')}`,
        vendorwise: (p: Record<string, string>) =>
          `${JM_BASE}/resco/vendorwise?status=${encodeURIComponent(p.status ?? 'all')}&vendor=${encodeURIComponent(p.vendor ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT ──
  SRT: {
    list: `${JM_BASE}/srt/view?status=all`,
    statusView: (status: string) =>
      `${JM_BASE}/srt/main-data?status=${encodeURIComponent(status)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 3. Jammu SRT 70MW ──
  SRT_70MW: {
    formInit: `${JM_BASE}/srt70mw/add`,
    create: `${JM_BASE}/srt70mw/store`,
    list: `${JM_BASE}/srt70mw/view`,
    editFetch: (id: string) => `${JM_BASE}/srt70mw/edit?id=${encodeURIComponent(id)}`,
    update: `${JM_BASE}/srt70mw/update`,
    updateMethod: 'POST' as const,
    upload: `${JM_BASE}/srt70mw/upload-import-store`,
    actions: {
      uploadMeta: `${JM_BASE}/srt70mw/upload-import`,
      materialDispatch: (id: string) => `${JM_BASE}/srt70mw/material-dispatch?id=${encodeURIComponent(id)}`,
      materialDispatchStore: `${JM_BASE}/srt70mw/material-dispatch-store`,
      viewDispatch: (id: string) => `${JM_BASE}/srt70mw/view-dispatch?id=${encodeURIComponent(id)}`,
      materialDispatchUpdate: (id: string) => `${JM_BASE}/srt70mw/material-dispatch-update?id=${encodeURIComponent(id)}`,
      materialDispatchUpdateStore: `${JM_BASE}/srt70mw/material-dispatch-update-store`,
      excelImportUpload: (id: string) => `${JM_BASE}/srt70mw/excel-import-upload?id=${encodeURIComponent(id)}`,
      excelImportStore: `${JM_BASE}/srt70mw/excel-import-store`,
    },
    HO_PANEL_IMPORT: {
      formInit: `${JM_BASE}/srt70mw/ho-panel-import`,
      upload: `${JM_BASE}/srt70mw/ho-panel-import-store`,
      create: `${JM_BASE}/srt70mw/ho-panel-import-store`,
    } satisfies MainPortalApiEndpoints,
    VIEW_DISPATCH: {
      list: `${JM_BASE}/srt70mw/view-material`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 4. Jammu Resco ──
  RESCO: {
    create: `${JM_BASE}/resco/store`,
    list: `${JM_BASE}/resco/view`,
    editFetch: (id: string) => `${JM_BASE}/resco/edit?id=${encodeURIComponent(id)}`,
    update: `${JM_BASE}/resco/update`,
    updateMethod: 'POST' as const,
    viewFullData: (id: string) => `${JM_BASE}/resco/view-details?id=${encodeURIComponent(id)}`,
    actions: {
      surveySites: `${JM_BASE}/resco/survey-sites`,
      billStore: `${JM_BASE}/resco/bill-store`,
      billUpdate: `${JM_BASE}/resco/bill-update`,
      billPayment: `${JM_BASE}/resco/bill-payment`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 5. SSL Detail ──
  SSL_DETAIL: {
    create: `${JM_BASE}/ssl/store`,
    list: `${JM_BASE}/ssl/view`,
    editFetch: (id: string) => `${JM_BASE}/ssl/edit?id=${encodeURIComponent(id)}`,
    update: `${JM_BASE}/ssl/update`,
    updateMethod: 'POST' as const,
    viewFullData: (id: string) => `${JM_BASE}/ssl/view-all?id=${encodeURIComponent(id)}`,
    upload: `${JM_BASE}/ssl/upload-store`,
    deleteRecord: (id: string) => `${JM_BASE}/ssl/import-delete?id=${encodeURIComponent(id)}`,
    actions: {
      uploadHistory: `${JM_BASE}/ssl/upload`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 6. SHL Detail ──
  SHL_DETAIL: {
    create: `${JM_BASE}/shl/store`,
    list: `${JM_BASE}/shl/view`,
    editFetch: (id: string) => `${JM_BASE}/shl/edit?id=${encodeURIComponent(id)}`,
    update: `${JM_BASE}/shl/update`,
    updateMethod: 'POST' as const,
    upload: `${JM_BASE}/shl/upload-store`,
  } satisfies MainPortalApiEndpoints,

  // ── 7. SWP Detail & Survey ──
  SWP_DETAIL: {
    formInit: `${JM_BASE}/swp/create`,
    create: `${JM_BASE}/swp/store`,
    list: `${JM_BASE}/swp/view`,
    editFetch: (id: string) => `${JM_BASE}/swp/edit?id=${encodeURIComponent(id)}`,
    update: `${JM_BASE}/swp/update`,
    updateMethod: 'POST' as const,
    actions: {
      print: (id: string) => `${JM_BASE}/swp/print?id=${encodeURIComponent(id)}`,
      modules: (jammuId: string) => `${JM_BASE}/swp/modules?jammu_id=${encodeURIComponent(jammuId)}`,
      vendorDetails: (vid: string) => `${JM_BASE}/swp/vendor-details?vid=${encodeURIComponent(vid)}`,
    },
    SURVEY: {
      create: `${JM_BASE}/swp/store-survey`,
      list: `${JM_BASE}/swp/view-survey`,
      editFetch: (id: string) => `${JM_BASE}/swp/edit-survey?id=${encodeURIComponent(id)}`,
      update: `${JM_BASE}/swp/update-survey`,
      updateMethod: 'POST' as const,
      deleteRecord: (id: string) => `${JM_BASE}/swp/delete?id=${encodeURIComponent(id)}`,
      upload: `${JM_BASE}/swp/import-survey`,
    } satisfies MainPortalApiEndpoints,
  },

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
