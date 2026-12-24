import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
  COMMON_MATERIALS_API,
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
      dashboard: `${KM_BASE}/srt/dashboard`,
      list: `${KM_BASE}/srt/view?status=all`,
      statusView: (status: string) =>
        `${KM_BASE}/srt/main-data?status=${encodeURIComponent(status || 'total')}`,
      lookups: {
        projectwise: ({ status, project_name, project }) =>
          `${KM_BASE}/srt/projectwise?status=${encodeURIComponent(status || 'total')}&project_name=${encodeURIComponent(project_name || project || '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SRT_70MW: {
      dashboard: `${KM_BASE}/srt70mw/dashboard`,
      list: `${KM_BASE}/srt-70mw/view-data`,
      statusView: (status: string) =>
        `${KM_BASE}/srt70mw/main-data?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/srt70mw/district-data?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KM_BASE}/srt70mw/vendor-data?status=${encodeURIComponent(status || 'total')}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/srt70mw/phase-data?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
      lookups: {
        wonowise: ({ status, wo_no, wono }) =>
          `${KM_BASE}/srt70mw/wono-data?status=${encodeURIComponent(status || 'total')}&wo_no=${encodeURIComponent(wo_no || wono || '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    SWP: {
      dashboard: `${KM_BASE}/swp/dashboard`,
      list: `${KM_BASE}/swp/view`,
      statusView: (status: string) =>
        `${KM_BASE}/swp/view-dashboard?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/swp/districtwise?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KM_BASE}/swp/vendorwise?status=${encodeURIComponent(status || 'total')}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/swp/phasewise?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${KM_BASE}/ssl/dashboard?status=total`,
      list: `${KM_BASE}/ssl/view-data`,
      statusView: (status: string) =>
        `${KM_BASE}/ssl/main-data?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/ssl/districtwise?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/ssl/phasewise?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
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
      dashboard: `${KM_BASE}/resco/dashboard?volume=all`,
      list: `${KM_BASE}/resco/view`,
      statusView: (status: string) =>
        `${KM_BASE}/resco/view-dashboard?status=${encodeURIComponent(status || 'all')}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/resco/districtwise?status=${encodeURIComponent(status || 'all')}&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KM_BASE}/resco/vendorwise?status=${encodeURIComponent(status || 'all')}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/resco/phasewise?status=${encodeURIComponent(status || 'all')}&phase=${encodeURIComponent(phase)}`,
      lookups: {
        phasewise: (p: Record<string, string>) =>
          `${KM_BASE}/resco/phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        sbiPhasewise: (p: Record<string, string>) =>
          `${KM_BASE}/resco/sbi-phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        hdfcPhasewise: (p: Record<string, string>) =>
          `${KM_BASE}/resco/hdfc-phasewise?status=${encodeURIComponent(p.status ?? 'all')}&phase=${encodeURIComponent(p.phase ?? '')}`,
        financewise: (p: Record<string, string>) =>
          `${KM_BASE}/resco/financewise?status=${encodeURIComponent(p.status ?? 'all')}&finance=${encodeURIComponent(p.finance ?? '')}`,
        vendorwise: (p: Record<string, string>) =>
          `${KM_BASE}/resco/vendorwise?status=${encodeURIComponent(p.status ?? 'all')}&vendor=${encodeURIComponent(p.vendor ?? '')}`,
      },
    } satisfies MainPortalApiEndpoints,
    AMARNATH_SSL: {
      dashboard: `${KM_BASE}/amarnath/ssl/dashboard`,
      list: `${KM_BASE}/amarnath/ssl/view`,
      statusView: (status: string) =>
        `${KM_BASE}/amarnath/ssl/main-data?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/amarnath/ssl/districtwise?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/amarnath/ssl/phasewise?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT ──
  SRT: buildStateModuleApi('kashmir', 'srt', {
    dashboard: `${KM_BASE}/srt/dashboard`,
    list: `${KM_BASE}/srt/view?status=all`,
    statusView: (status: string) =>
      `${KM_BASE}/srt/main-data?status=${encodeURIComponent(status || 'total')}`,
    lookups: {
      projectwise: ({ status, project_name, project }) =>
        `${KM_BASE}/srt/projectwise?status=${encodeURIComponent(status || 'total')}&project_name=${encodeURIComponent(project_name || project || '')}`,
    },
  }),

  // ── 3. Kashmir SRT 70MW ──
  SRT_70MW: {
    ...buildStateModuleApi('kashmir', 'srt70mw', {
      dashboard: `${KM_BASE}/srt70mw/dashboard`,
      formInit: `${KM_BASE}/srt70mw/add`,
      create: `${KM_BASE}/srt70mw/store`,
      list: `${KM_BASE}/srt70mw/view`,
      editFetch: (id: string) => `${KM_BASE}/srt70mw/edit?id=${encodeURIComponent(id)}`,
      update: `${KM_BASE}/srt70mw/update`,
      upload: `${KM_BASE}/srt70mw/upload-import-store`,
      statusView: (status: string) =>
        `${KM_BASE}/srt70mw/main-data?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/srt70mw/district-data?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KM_BASE}/srt70mw/vendor-data?status=${encodeURIComponent(status || 'total')}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/srt70mw/phase-data?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
      lookups: {
        wonowise: ({ status, wo_no, wono }) =>
          `${KM_BASE}/srt70mw/wono-data?status=${encodeURIComponent(status || 'total')}&wono=${encodeURIComponent(wono || wo_no || '')}`,
      },
    }),
    UPLOAD_IMPORT_INIT: `${KM_BASE}/srt70mw/upload-import`,
    HO_PANEL_IMPORT: buildStateModuleApi('kashmir', 'srt70mw/ho-panel-import', {
      formInit: `${KM_BASE}/srt70mw/ho-panel-import`,
      upload: `${KM_BASE}/srt70mw/ho-panel-import-store`,
      create: `${KM_BASE}/srt70mw/ho-panel-import-store`,
    }),
    VIEW_DISPATCH: buildStateModuleApi('kashmir', 'srt70mw/dispatch', {
      list: `${KM_BASE}/srt70mw/view-material`,
    }),
    MATERIAL_DISPATCH: buildStateModuleApi('kashmir', 'srt70mw/material-dispatch', {
      formInit: `${KM_BASE}/srt70mw/material-dispatch`,
      editFetch: (id: string) => `${KM_BASE}/srt70mw/material-dispatch?id=${encodeURIComponent(id)}`,
      create: `${KM_BASE}/srt70mw/material-dispatch-store`,
      update: `${KM_BASE}/srt70mw/material-dispatch-update-store`,
      actions: {
        updateFetch: (id: string) => `${KM_BASE}/srt70mw/material-dispatch-update?id=${encodeURIComponent(id)}`,
        viewDispatch: (id: string) => `${KM_BASE}/srt70mw/view-dispatch?id=${encodeURIComponent(id)}`,
      },
    }),
    AMC: {
      ...buildStateModuleApi('kashmir', 'srt70mw/amc', {
        list: `${KM_BASE}/srt70mw/view-amc`,
        formInit: `${KM_BASE}/srt70mw/add-amc`,
        create: `${KM_BASE}/srt70mw/store-amc`,
        update: `${KM_BASE}/srt70mw/update-amc`,
        deleteRecord: (id: string) => `${KM_BASE}/srt70mw/delete-amc/${encodeURIComponent(id)}`,
      }),
      actions: {
        amcCreate: (id: string) => `${KM_BASE}/srt70mw/add-amc?id=${encodeURIComponent(id)}`,
        amcEdit: (id: string) => `${KM_BASE}/srt70mw/edit-amc?id=${encodeURIComponent(id)}`,
        amcDetails: (id: string) => `${KM_BASE}/srt70mw/view-amc?id=${encodeURIComponent(id)}`,
      },
    },
  },

  // ── 4. Kashmir Resco & Survey ──
  RESCO: buildStateModuleApi('kashmir', 'resco', {
    dashboard: `${KM_BASE}/resco/dashboard?volume=all`,
    formInit: undefined,
    create: `${KM_BASE}/resco/store`,
    list: `${KM_BASE}/resco/view`,
    editFetch: (id: string) => `${KM_BASE}/resco/edit?id=${encodeURIComponent(id)}`,
    update: `${KM_BASE}/resco/update`,
    updateMethod: 'POST' as const,
    viewFullData: (id: string) => `${KM_BASE}/resco/view-details?id=${encodeURIComponent(id)}`,
    statusView: (status: string) =>
      `${KM_BASE}/resco/view-dashboard?status=${encodeURIComponent(status || 'all')}&volume=all`,
    districtStatusView: (status: string, district: string) =>
      `${KM_BASE}/resco/districtwise?status=${encodeURIComponent(status || 'all')}&district=${encodeURIComponent(district)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${KM_BASE}/resco/vendorwise?status=${encodeURIComponent(status || 'all')}&vendor=${encodeURIComponent(vendor)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${KM_BASE}/resco/phasewise?status=${encodeURIComponent(status || 'all')}&phase=${encodeURIComponent(phase)}`,
    actions: {
      surveySites: `${KM_BASE}/resco/survey-sites`,
      billStore: `${KM_BASE}/resco/bill-store`,
      billUpdate: `${KM_BASE}/resco/bill-update`,
      billPayment: `${KM_BASE}/resco/bill-payment`,
    },
  }),
  RESCO_SURVEY: buildStateModuleApi('kashmir', 'resco/survey', {
    formInit: `${KM_BASE}/resco/survey/add-data`,
    create: `${KM_BASE}/resco/survey/store-data`,
    list: `${KM_BASE}/resco/survey/view-data`,
  }),

  // ── 5. SSL & Amarnath Details ──
  SSL_DETAIL: buildStateModuleApi('kashmir', 'ssl', {
    dashboard: `${KM_BASE}/ssl/dashboard`,
    formInit: undefined,
    create: `${KM_BASE}/ssl/store`,
    list: `${KM_BASE}/ssl/view`,
    editFetch: (id: string) => `${KM_BASE}/ssl/edit?id=${encodeURIComponent(id)}`,
    update: `${KM_BASE}/ssl/update`,
    updateMethod: 'POST' as const,
    upload: `${KM_BASE}/ssl/upload-store`,
    deleteRecord: (id: string) => `${KM_BASE}/ssl/import-delete?id=${encodeURIComponent(id)}`,
    actions: {
      uploadHistory: `${KM_BASE}/ssl/upload`,
      importDelete: (id: string) => `${KM_BASE}/ssl/import-delete?id=${encodeURIComponent(id)}`,
    },
  }),
  AMARNATH_DETAIL: buildStateModuleApi('kashmir', 'amarnath/ssl', {
    dashboard: `${KM_BASE}/amarnath/ssl/dashboard`,
    formInit: undefined,
    create: `${KM_BASE}/amarnath/ssl/store`,
    list: `${KM_BASE}/amarnath/ssl/view`,
    editFetch: (id: string) => `${KM_BASE}/amarnath/ssl/edit?id=${encodeURIComponent(id)}`,
    update: `${KM_BASE}/amarnath/ssl/update`,
    updateMethod: 'POST' as const,
    statusView: (status: string) =>
      `${KM_BASE}/amarnath/ssl/main-data?status=${encodeURIComponent(status || 'total')}`,
    districtStatusView: (status: string, district: string) =>
      `${KM_BASE}/amarnath/ssl/districtwise?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
    phaseStatusView: (status: string, phase: string) =>
      `${KM_BASE}/amarnath/ssl/phasewise?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
  }),

  // ── 6. SHL Detail ──
  SHL_DETAIL: buildStateModuleApi('kashmir', 'shl', {
    formInit: undefined,
    create: `${KM_BASE}/shl/store`,
    list: `${KM_BASE}/shl/view`,
    editFetch: (id: string) => `${KM_BASE}/shl/edit?id=${encodeURIComponent(id)}`,
    update: `${KM_BASE}/shl/update`,
    updateMethod: 'POST' as const,
    upload: `${KM_BASE}/shl/upload-store`,
  }),

  // ── 7. SWP Detail ──
  SWP_DETAIL: {
    ...buildStateModuleApi('kashmir', 'swp', {
      dashboard: `${KM_BASE}/swp/dashboard`,
      formInit: `${KM_BASE}/swp/create`,
      create: `${KM_BASE}/swp/store`,
      list: `${KM_BASE}/swp/view`,
      editFetch: (id: string) => `${KM_BASE}/swp/edit?id=${encodeURIComponent(id)}`,
      update: `${KM_BASE}/swp/update`,
      updateMethod: 'POST' as const,
      statusView: (status: string) =>
        `${KM_BASE}/swp/view-dashboard?status=${encodeURIComponent(status || 'total')}`,
      districtStatusView: (status: string, district: string) =>
        `${KM_BASE}/swp/districtwise?status=${encodeURIComponent(status || 'total')}&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${KM_BASE}/swp/vendorwise?status=${encodeURIComponent(status || 'total')}&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${KM_BASE}/swp/phasewise?status=${encodeURIComponent(status || 'total')}&phase=${encodeURIComponent(phase)}`,
    }),
    actions: {
      print: (id: string) => `${KM_BASE}/swp/print?id=${encodeURIComponent(id)}`,
      modules: (id: string) => `${KM_BASE}/swp/modules?id=${encodeURIComponent(id)}`,
      vendorDetails: (vid: string) => `${KM_BASE}/swp/vendor-details?vid=${encodeURIComponent(vid)}`,
    },
  },
  SWP_SURVEY: buildStateModuleApi('kashmir', 'swp', {
    formInit: undefined,
    list: `${KM_BASE}/swp/view-survey`,
    create: `${KM_BASE}/swp/store-survey`,
    editFetch: (id: string) => `${KM_BASE}/swp/edit-survey?id=${encodeURIComponent(id)}`,
    update: `${KM_BASE}/swp/update-survey`,
    updateMethod: 'POST' as const,
    upload: `${KM_BASE}/swp/import-survey`,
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
  ...COMMON_MATERIALS_API,

  // ── 10. Other ──
  OTHER: {
    KUSUM_B: buildStateModuleApi('kashmir', 'other/kusum-b', {
      list: `${MAIN_PORTAL_API_BASE_URL}/swp-view-event-registration`,
      actions: {
        downloadPdf: (id: string) =>
          `${MAIN_PORTAL_API_BASE_URL}/swp-download-pdf?id=${encodeURIComponent(id)}`,
      },
    }),
    KUSUM_C: buildStateModuleApi('kashmir', 'other/kusum-c', {
      list: `${MAIN_PORTAL_API_BASE_URL}/view-kcswp-event-registration`,
      actions: {
        downloadPdf: (id: string) =>
          `${MAIN_PORTAL_API_BASE_URL}/kusum-c-download-pdf?id=${encodeURIComponent(id)}`,
      },
    }),
    TASK_ASSIGN: buildStateModuleApi('kashmir', 'other/task-assign', {
      formInit: `${KM_BASE}/other/task-assign`,
      create: `${KM_BASE}/other/task-assign/store`,
      list: `${KM_BASE}/other/task-assign/view`,
    }),
  },
} as const;

