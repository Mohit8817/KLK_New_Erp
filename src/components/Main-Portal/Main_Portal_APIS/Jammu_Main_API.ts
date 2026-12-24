import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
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
    AMC: {
      ...buildStateModuleApi('jammu', 'srt70mw/amc', {
        list: `${JM_BASE}/srt70mw/amc/view`,
        formInit: `${JM_BASE}/srt70mw/amc/create`,
        create: `${JM_BASE}/srt70mw/amc/store`,
        editFetch: (id: string) => `${JM_BASE}/srt70mw/amc/edit?id=${encodeURIComponent(id)}`,
        update: `${JM_BASE}/srt70mw/amc/update`,
      }),
      actions: {
        amcCreate: (id: string) => `${JM_BASE}/srt70mw/amc/create?id=${encodeURIComponent(id)}`,
        amcEdit: (id: string) => `${JM_BASE}/srt70mw/amc/edit?id=${encodeURIComponent(id)}`,
        amcDetails: (id: string) => `${JM_BASE}/srt70mw/amc/view?id=${encodeURIComponent(id)}`,
      },
    },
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
  ...COMMON_MATERIALS_API,

  // ── 10. Other ──
  OTHER: {
    KUSUM_B: buildStateModuleApi('jammu', 'other/kusum-b', {
      list: `${MAIN_PORTAL_API_BASE_URL}/swp-view-event-registration`,
      actions: {
        downloadPdf: (id: string) =>
          `${MAIN_PORTAL_API_BASE_URL}/swp-download-pdf?id=${encodeURIComponent(id)}`,
      },
    }),
    KUSUM_C: buildStateModuleApi('jammu', 'other/kusum-c', {
      list: `${MAIN_PORTAL_API_BASE_URL}/view-kcswp-event-registration`,
      actions: {
        downloadPdf: (id: string) =>
          `${MAIN_PORTAL_API_BASE_URL}/kusum-c-download-pdf?id=${encodeURIComponent(id)}`,
      },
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
