import {
  buildStateModuleApi,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const UP_BASE = `${MAIN_PORTAL_API_BASE_URL}/up`;

/**
 * Uttar Pradesh (UP) Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Organized according to UP sidebar structure.
 * Update or override any backend endpoint URL here without touching UI pages.
 */
export const UP_MAIN_APIS = {
  // ── 1. Dashboards (9) ──
  DASHBOARDS: {
    SSL: {
      dashboard: `${UP_BASE}/dashboard/ssl`,
      list: `${UP_BASE}/ssl/view-data`,
    } satisfies MainPortalApiEndpoints,
    KUSUM_B: {
      dashboard: `${UP_BASE}/dashboard/kusum-b`,
      list: `${UP_BASE}/swp/kusum-b/view-data`,
    } satisfies MainPortalApiEndpoints,
    KUSUM_C: {
      dashboard: `${UP_BASE}/dashboard/kusum-c`,
      list: `${UP_BASE}/swp/kusum-c/view-data`,
    } satisfies MainPortalApiEndpoints,
    SRLM_SRT: {
      dashboard: `${UP_BASE}/dashboard/srlm-srt`,
      list: `${UP_BASE}/srt/srlm-srt/view-data`,
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      dashboard: `${UP_BASE}/dashboard/resco`,
      list: `${UP_BASE}/srt/resco/view-data`,
    } satisfies MainPortalApiEndpoints,
    ONGRID: {
      dashboard: `${UP_BASE}/dashboard/ongrid`,
      list: `${UP_BASE}/srt/ongrid/view-data`,
    } satisfies MainPortalApiEndpoints,
    OFFGRID: {
      dashboard: `${UP_BASE}/dashboard/offgrid`,
      list: `${UP_BASE}/srt/offgrid/view-data`,
    } satisfies MainPortalApiEndpoints,
    POWERPACK: {
      dashboard: `${UP_BASE}/dashboard/powerpack`,
      list: `${UP_BASE}/srt/power-pack/view-data`,
    } satisfies MainPortalApiEndpoints,
    SSL_18W: {
      dashboard: `${UP_BASE}/dashboard/ssl-18w`,
      list: `${UP_BASE}/ssl-18w/view-data`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL ──
  SSL: buildStateModuleApi('up', 'ssl', {
    formInit: `${UP_BASE}/ssl/add-data`,
    create: `${UP_BASE}/ssl/store-data`,
    list: `${UP_BASE}/ssl/view-data`,
    upload: `${UP_BASE}/ssl/import-data`,
  }),
  SSL_18W: buildStateModuleApi('up', 'ssl-18w', {
    formInit: `${UP_BASE}/ssl-18w/add-data`,
    create: `${UP_BASE}/ssl-18w/store-data`,
    list: `${UP_BASE}/ssl-18w/view-data`,
  }),

  // ── 3. SWP ──
  SWP: {
    KUSUM_B: buildStateModuleApi('up', 'swp/kusum-b', {
      formInit: `${UP_BASE}/swp/kusum-b/add-data`,
      create: `${UP_BASE}/swp/kusum-b/store-data`,
      list: `${UP_BASE}/swp/kusum-b/view-data`,
      upload: `${UP_BASE}/swp/kusum-b/import-data`,
    }),
    KUSUM_C: buildStateModuleApi('up', 'swp/kusum-c', {
      formInit: `${UP_BASE}/swp/kusum-c/add-data`,
      create: `${UP_BASE}/swp/kusum-c/store-data`,
      list: `${UP_BASE}/swp/kusum-c/view-data`,
      upload: `${UP_BASE}/swp/kusum-c/import-data`,
    }),
    PHASE_3_DATA: buildStateModuleApi('up', 'swp/phase-3-data', {
      list: `${UP_BASE}/swp/phase-3-data`,
    }),
  },

  // ── 4. SRT ──
  SRT: {
    ONGRID: {
      ...buildStateModuleApi('up', 'srt/ongrid', {
        formInit: `${UP_BASE}/srt/ongrid/add-data`,
        create: `${UP_BASE}/srt/ongrid/store-data`,
        list: `${UP_BASE}/srt/ongrid/view-data`,
        upload: `${UP_BASE}/srt/ongrid/import-data`,
      }),
      REPORT: buildStateModuleApi('up', 'srt/ongrid/report', {
        list: `${UP_BASE}/srt/ongrid/data-report`,
      }),
    },
    OFFGRID: buildStateModuleApi('up', 'srt/offgrid', {
      formInit: `${UP_BASE}/srt/offgrid/add-data`,
      create: `${UP_BASE}/srt/offgrid/store-data`,
      list: `${UP_BASE}/srt/offgrid/view-data`,
      upload: `${UP_BASE}/srt/offgrid/import-data`,
    }),
    RESCO: {
      ...buildStateModuleApi('up', 'srt/resco', {
        formInit: `${UP_BASE}/srt/resco/add-data`,
        create: `${UP_BASE}/srt/resco/store-data`,
        list: `${UP_BASE}/srt/resco/view-data`,
      }),
      IMPORT_BILL: buildStateModuleApi('up', 'srt/resco/import-bill', {
        formInit: `${UP_BASE}/srt/resco/import-bill`,
        upload: `${UP_BASE}/srt/resco/import-bill/store`,
        create: `${UP_BASE}/srt/resco/import-bill/store`,
      }),
      IMPORT_SURVEY: buildStateModuleApi('up', 'srt/resco/import-survey', {
        formInit: `${UP_BASE}/srt/resco/import-survey`,
        upload: `${UP_BASE}/srt/resco/import-survey/store`,
        create: `${UP_BASE}/srt/resco/import-survey/store`,
      }),
    },
    SRLM_SRT: buildStateModuleApi('up', 'srt/srlm-srt', {
      formInit: `${UP_BASE}/srt/srlm-srt/add-data`,
      create: `${UP_BASE}/srt/srlm-srt/store-data`,
      list: `${UP_BASE}/srt/srlm-srt/view-data`,
    }),
    POWER_PACK: buildStateModuleApi('up', 'srt/power-pack', {
      formInit: `${UP_BASE}/srt/power-pack/add-data`,
      create: `${UP_BASE}/srt/power-pack/store-data`,
      list: `${UP_BASE}/srt/power-pack/view-data`,
    }),
  },

  // ── 5. Task ──
  TASK: {
    ADD: buildStateModuleApi('up', 'task', {
      formInit: `${UP_BASE}/task/add`,
      create: `${UP_BASE}/task/store`,
      list: `${UP_BASE}/task/view`,
    }),
    VIEW: buildStateModuleApi('up', 'task/view', {
      list: `${UP_BASE}/task/view`,
    }),
    BY_ME: buildStateModuleApi('up', 'task/by-me', {
      list: `${UP_BASE}/task/by-me`,
    }),
  },

  // ── 6. Stock ──
  STOCK: {
    PRODUCT: buildStateModuleApi('up', 'stock/product', {
      list: `${UP_BASE}/stock/product`,
      create: `${UP_BASE}/stock/product/store`,
    }),
    REQUEST: buildStateModuleApi('up', 'stock/request', {
      formInit: `${UP_BASE}/stock/request/add`,
      create: `${UP_BASE}/stock/request/store`,
      list: `${UP_BASE}/stock/request/view`,
    }),
    DISPATCH_INHOUSE: buildStateModuleApi('up', 'stock/dispatch/inhouse', {
      formInit: `${UP_BASE}/stock/dispatch/inhouse/add`,
      create: `${UP_BASE}/stock/dispatch/inhouse/store`,
      list: `${UP_BASE}/stock/dispatch/inhouse/view`,
    }),
    DISPATCH_OUTER: buildStateModuleApi('up', 'stock/dispatch/outer', {
      formInit: `${UP_BASE}/stock/dispatch/outer/add`,
      create: `${UP_BASE}/stock/dispatch/outer/store`,
      list: `${UP_BASE}/stock/dispatch/outer/view`,
    }),
  },

  // ── 7. Complaints ──
  COMPLAINTS: {
    SSL: buildStateModuleApi('up', 'complaints/ssl', {
      formInit: `${UP_BASE}/complaints/ssl/add`,
      create: `${UP_BASE}/complaints/ssl/store`,
      list: `${UP_BASE}/complaints/ssl/view`,
    }),
    SWP: buildStateModuleApi('up', 'complaints/swp', {
      formInit: `${UP_BASE}/complaints/swp/add`,
      create: `${UP_BASE}/complaints/swp/store`,
      list: `${UP_BASE}/complaints/swp/view`,
    }),
    KUSUM_B: buildStateModuleApi('up', 'complaints/kusum-b', {
      formInit: `${UP_BASE}/complaints/kusum-b/add`,
      create: `${UP_BASE}/complaints/kusum-b/store`,
      list: `${UP_BASE}/complaints/kusum-b/view`,
    }),
    OTHERS: buildStateModuleApi('up', 'complaints/others', {
      list: `${UP_BASE}/complaints/others`,
    }),
  },
} as const;
