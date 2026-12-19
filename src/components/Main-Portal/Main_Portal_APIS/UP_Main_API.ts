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
      dashboard: `${UP_BASE}/ssl/dashboard?volume=all`,
      list: `${UP_BASE}/ssl/view?volume=all&per_page=100`,
      statusView: (status: string) =>
        `${UP_BASE}/ssl/main-data?status=${encodeURIComponent(status)}&volume=all&per_page=100`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/ssl/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}&volume=all&per_page=100`,
      lookups: {
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/ssl/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}&volume=all&per_page=100`,
      },
    } satisfies MainPortalApiEndpoints,
    KUSUM_B: {
      dashboard: `${UP_BASE}/kusumb/dashboard?volume=all`,
      list: `${UP_BASE}/kusumb/view`,
      statusView: (status: string) =>
        `${UP_BASE}/kusumb/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/kusumb/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: ({ status, phase }: { status: string; phase: string }) =>
          `${UP_BASE}/kusumb/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/kusumb/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      },
    } satisfies MainPortalApiEndpoints,
    KUSUM_C: {
      dashboard: `${UP_BASE}/kusumc/dashboard?volume=all`,
      list: `${UP_BASE}/kusumc/view`,
      statusView: (status: string) =>
        `${UP_BASE}/kusumc/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/kusumc/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: ({ status, phase }: { status: string; phase: string }) =>
          `${UP_BASE}/kusumc/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/kusumc/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
        kcwise: ({ status, kc }: { status: string; kc: string }) =>
          `${UP_BASE}/kusumc/kcwise?status=${encodeURIComponent(status)}&kc=${encodeURIComponent(kc)}`,
      },
    } satisfies MainPortalApiEndpoints,
    SRLM_SRT: {
      dashboard: `${UP_BASE}/srlmsrt/dashboard?volume=all`,
      list: `${UP_BASE}/srlmsrt/view?volume=all`,
      statusView: (status: string) =>
        `${UP_BASE}/srlmsrt/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/srlmsrt/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: ({ status, phase }: { status: string; phase: string }) =>
          `${UP_BASE}/srlmsrt/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/srlmsrt/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      },
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      dashboard: `${UP_BASE}/resco/dashboard?volume=all`,
      list: `${UP_BASE}/resco/view`,
      statusView: (status: string) =>
        `${UP_BASE}/resco/view-dashboard?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/resco/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        phasewise: ({ status, phase }: { status: string; phase: string }) =>
          `${UP_BASE}/resco/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/resco/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
        financewise: ({ status, finance }: { status: string; finance: string }) =>
          `${UP_BASE}/resco/financewise?status=${encodeURIComponent(status)}&finance=${encodeURIComponent(finance)}`,
      },
    } satisfies MainPortalApiEndpoints,
    ONGRID: {
      dashboard: `${UP_BASE}/ongrid/dashboard?volume=all`,
      list: `${UP_BASE}/ongrid/view?volume=all&per_page=100`,
      statusView: (status: string) =>
        `${UP_BASE}/ongrid/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/ongrid/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        volumewise: ({ status, volume }: { status: string; volume: string }) =>
          `${UP_BASE}/ongrid/volumewise?status=${encodeURIComponent(status)}&volume=${encodeURIComponent(volume)}`,
      },
    } satisfies MainPortalApiEndpoints,
    OFFGRID: {
      dashboard: `${UP_BASE}/offgrid/dashboard?volume=all`,
      list: `${UP_BASE}/offgrid/view?volume=all`,
      statusView: (status: string) =>
        `${UP_BASE}/offgrid/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/offgrid/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      lookups: {
        volumewise: ({ status, volume }: { status: string; volume: string }) =>
          `${UP_BASE}/offgrid/volumewise?status=${encodeURIComponent(status)}&volume=${encodeURIComponent(volume)}`,
      },
    } satisfies MainPortalApiEndpoints,
    POWERPACK: {
      dashboard: `${UP_BASE}/powerpack/dashboard?volume=all`,
      list: `${UP_BASE}/powerpack/view?volume=all`,
      statusView: (status: string) =>
        `${UP_BASE}/powerpack/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/powerpack/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}&volume=all`,
    } satisfies MainPortalApiEndpoints,
    SSL_18W: {
      dashboard: `${UP_BASE}/ssl18w/dashboard?volume=all`,
      list: `${UP_BASE}/ssl18w/view?volume=all`,
      statusView: (status: string) =>
        `${UP_BASE}/ssl18w/main-data?status=${encodeURIComponent(status)}`,
      districtStatusView: (status: string, district: string) =>
        `${UP_BASE}/ssl18w/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
      blockStatusView: (status: string, block: string) =>
        `${UP_BASE}/ssl18w/blockwise?status=${encodeURIComponent(status)}&block=${encodeURIComponent(block)}`,
      lookups: {
        phasewise: ({ status, phase }: { status: string; phase: string }) =>
          `${UP_BASE}/ssl18w/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
        vendorwise: ({ status, vendor }: { status: string; vendor: string }) =>
          `${UP_BASE}/ssl18w/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SSL ──
  SSL: {
    create: `${UP_BASE}/ssl/store`,
    list: `${UP_BASE}/ssl/view?volume=all&per_page=100`,
    editFetch: (id: string) => `${UP_BASE}/ssl/edit?id=${encodeURIComponent(id)}`,
    update: `${UP_BASE}/ssl/update`,
    updateMethod: 'POST',
    viewFullData: (id: string) => `${UP_BASE}/ssl/view-full-data?id=${encodeURIComponent(id)}`,
    upload: `${UP_BASE}/ssl/upload-import-store`,
    deleteRecord: (id: string) => `${UP_BASE}/ssl/import-delete?id=${encodeURIComponent(id)}`,
    actions: {
      filter: `${UP_BASE}/ssl/filter`,
      fetchDistricts: `${UP_BASE}/ssl/fetch-districts`,
      fetchBlocks: `${UP_BASE}/ssl/fetch-blocks`,
      exportCsv: `${UP_BASE}/ssl/export`,
      filterExportCsv: `${UP_BASE}/ssl/filter-export`,
      uploadExport: `${UP_BASE}/ssl/upload-export?volume=all&per_page=100`,
      uploadImport: `${UP_BASE}/ssl/upload-import`,
      importDelete: (id: string) => `${UP_BASE}/ssl/import-delete?id=${encodeURIComponent(id)}`,
      viewAmc: (id: string) => `${UP_BASE}/ssl/view-amc?id=${encodeURIComponent(id)}`,
    },
  } satisfies MainPortalApiEndpoints,
  SSL_18W: {
    formInit: `${UP_BASE}/ssl18w/create`,
    create: `${UP_BASE}/ssl18w/store`,
    list: `${UP_BASE}/ssl18w/view?volume=all`,
    editFetch: (id: string) => `${UP_BASE}/ssl18w/edit?id=${encodeURIComponent(id)}`,
    update: `${UP_BASE}/ssl18w/update`,
    updateMethod: 'POST',
  } satisfies MainPortalApiEndpoints,

  // ── 3. SWP ──
  SWP: {
    KUSUM_B: {
      create: `${UP_BASE}/kusumb/store`,
      list: `${UP_BASE}/kusumb/view`,
      editFetch: (id: string) => `${UP_BASE}/kusumb/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/kusumb/update`,
      updateMethod: 'POST' as const,
      upload: `${UP_BASE}/kusumb/upload`,
      deleteRecord: (id: string) => `${UP_BASE}/kusumb/import-delete?id=${encodeURIComponent(id)}`,
      actions: {
        viewFilter: `${UP_BASE}/kusumb/view-filter?volume=all&per_page=100`,
        filter: `${UP_BASE}/kusumb/filter`,
        exportCsv: `${UP_BASE}/kusumb/export`,
        fetchPhases: `${UP_BASE}/kusumb/fetch-phases`,
        fetchDistricts: `${UP_BASE}/kusumb/fetch-districts`,
        fetchVillages: `${UP_BASE}/kusumb/fetch-villages`,
        viewImport: `${UP_BASE}/kusumb/upload-data`,
        importDelete: (id: string) => `${UP_BASE}/kusumb/import-delete?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
    KUSUM_C: {
      create: `${UP_BASE}/kusumc/store`,
      list: `${UP_BASE}/kusumc/view`,
      editFetch: (id: string) => `${UP_BASE}/kusumc/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/kusumc/update`,
      updateMethod: 'POST' as const,
      editIdKey: 'kid',
      upload: `${UP_BASE}/kusumc/upload-kusumc`,
      deleteRecord: (id: string) => `${UP_BASE}/kusumc/up-kusumc-import-delete?id=${encodeURIComponent(id)}`,
      actions: {
        getModules: (id: string) => `${UP_BASE}/kusumc/get-ckusum-modules?ck_id=${encodeURIComponent(id)}`,
        viewFilter: `${UP_BASE}/kusumc/view-filter?volume=all&per_page=100`,
        filter: `${UP_BASE}/kusumc/filter`,
        exportCsv: `${UP_BASE}/kusumc/export`,
        fetchDistricts: `${UP_BASE}/kusumc/fetch-districts`,
        fetchPosts: `${UP_BASE}/kusumc/fetch-posts`,
        fetchVillages: `${UP_BASE}/kusumc/fetch-villages`,
        viewImport: `${UP_BASE}/kusumc/upload-kusumc-data`,
        importDelete: (id: string) => `${UP_BASE}/kusumc/up-kusumc-import-delete?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
    PHASE_3_DATA: {
      list: `${UP_BASE}/kusumc/kusum-C-data`,
      actions: {
        kcwiseData: (status: string, kc: string) =>
          `${UP_BASE}/kusumc/kcwise-data?status=${encodeURIComponent(status)}&kc=${encodeURIComponent(kc)}`,
        totalKcwiseData: (status: string) =>
          `${UP_BASE}/kusumc/total-kcwise-data?status=${encodeURIComponent(status)}`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  // ── 4. SRT ──
  SRT: {
    ONGRID: {
      create: `${UP_BASE}/ongrid/store`,
      list: `${UP_BASE}/ongrid/view?volume=all&per_page=100`,
      editFetch: (id: string) => `${UP_BASE}/ongrid/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/ongrid/update`,
      updateMethod: 'POST' as const,
      upload: `${UP_BASE}/ongrid/upload-store`,
      deleteRecord: (id: string) => `${UP_BASE}/ongrid/import-delete?id=${encodeURIComponent(id)}`,
      actions: {
        viewImport: `${UP_BASE}/ongrid/upload`,
        importDelete: (id: string) => `${UP_BASE}/ongrid/import-delete?id=${encodeURIComponent(id)}`,
        viewFilter: `${UP_BASE}/ongrid/view-filter?volume=all&per_page=100`,
        filter: `${UP_BASE}/ongrid/filter`,
        filterExportCsv: `${UP_BASE}/ongrid/filter-export`,
        fetchDistricts: `${UP_BASE}/ongrid/fetch-districts`,
      },
      REPORT: {
        list: `${UP_BASE}/ongrid/data-report`,
        actions: {
          volume12Data: (status: string) => `${UP_BASE}/ongrid/volume12-data?status=${encodeURIComponent(status)}`,
          volume3Data: (status: string) => `${UP_BASE}/ongrid/volume3-data?status=${encodeURIComponent(status)}`,
          totalVolumeData: (status: string) => `${UP_BASE}/ongrid/total-volume-data?status=${encodeURIComponent(status)}`,
        },
      } satisfies MainPortalApiEndpoints,
    },
    OFFGRID: {
      create: `${UP_BASE}/offgrid/store`,
      list: `${UP_BASE}/offgrid/view?volume=all`,
      editFetch: (id: string) => `${UP_BASE}/offgrid/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/offgrid/update`,
      updateMethod: 'POST' as const,
      upload: `${UP_BASE}/offgrid/upload-store`,
      deleteRecord: (id: string) => `${UP_BASE}/offgrid/import-delete?id=${encodeURIComponent(id)}`,
      actions: {
        viewImport: `${UP_BASE}/offgrid/view-import`,
        importDelete: (id: string) => `${UP_BASE}/offgrid/import-delete?id=${encodeURIComponent(id)}`,
        filterView: `${UP_BASE}/offgrid/filter-view?volume=all`,
        filter: `${UP_BASE}/offgrid/filter`,
        filterExportCsv: `${UP_BASE}/offgrid/filter-export`,
        fetchDistricts: `${UP_BASE}/offgrid/fetch-districts`,
      },
    } satisfies MainPortalApiEndpoints,
    RESCO: {
      formInit: `${UP_BASE}/resco/create`,
      create: `${UP_BASE}/resco/store`,
      list: `${UP_BASE}/resco/view`,
      editFetch: (id: string) => `${UP_BASE}/resco/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/resco/update`,
      updateMethod: 'POST' as const,
      viewFullData: (id: string) => `${UP_BASE}/resco/view-details?id=${encodeURIComponent(id)}`,
      actions: {
        surveySites: `${UP_BASE}/resco/survey-sites`,
        viewInstall: `${UP_BASE}/resco/view-install`,
        filterView: `${UP_BASE}/resco/filter-view?volume=all&per_page=100`,
        filter: `${UP_BASE}/resco/filter`,
        exportCsv: `${UP_BASE}/resco/export`,
        fetchPhases: `${UP_BASE}/resco/fetch-phases`,
        fetchDistricts: `${UP_BASE}/resco/fetch-districts`,
        billing: `${UP_BASE}/resco/billing`,
        createBill: (id: string) => `${UP_BASE}/resco/create-bill?id=${encodeURIComponent(id)}`,
        billStore: `${UP_BASE}/resco/bill-store`,
        viewBills: (id: string) => `${UP_BASE}/resco/view-bills?id=${encodeURIComponent(id)}`,
        billPayment: `${UP_BASE}/resco/bill-payment`,
        panelImportMeta: (id: string) => `${UP_BASE}/resco/excel-import-upload?id=${encodeURIComponent(id)}`,
        panelImportStore: `${UP_BASE}/resco/excel-import-store`,
      },
      IMPORT_BILL: {
        formInit: `${UP_BASE}/resco/bill-import-upload`,
        create: `${UP_BASE}/resco/bill-import-store`,
        upload: `${UP_BASE}/resco/bill-import-store`,
      } satisfies MainPortalApiEndpoints,
      IMPORT_SURVEY: {
        list: `${UP_BASE}/resco/upload-survey`,
        upload: `${UP_BASE}/resco/upload-survey-store`,
        create: `${UP_BASE}/resco/upload-survey-store`,
        deleteRecord: (id: string) => `${UP_BASE}/resco/import-delete?id=${encodeURIComponent(id)}`,
      } satisfies MainPortalApiEndpoints,
    },
    SRLM_SRT: {
      formInit: `${UP_BASE}/srlmsrt/create`,
      create: `${UP_BASE}/srlmsrt/store`,
      list: `${UP_BASE}/srlmsrt/view?volume=all`,
      editFetch: (id: string) => `${UP_BASE}/srlmsrt/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/srlmsrt/update`,
      updateMethod: 'POST' as const,
      actions: {
        filterView: `${UP_BASE}/srlmsrt/filter-view?volume=all&per_page=100`,
        filter: `${UP_BASE}/srlmsrt/filter`,
        exportCsv: `${UP_BASE}/srlmsrt/export`,
        fetchPhases: `${UP_BASE}/srlmsrt/fetch-phases`,
        fetchDistricts: `${UP_BASE}/srlmsrt/fetch-districts`,
        fetchBlocks: `${UP_BASE}/srlmsrt/fetch-blocks`,
      },
    } satisfies MainPortalApiEndpoints,
    POWER_PACK: {
      create: `${UP_BASE}/powerpack/store`,
      list: `${UP_BASE}/powerpack/view?volume=all`,
      editFetch: (id: string) => `${UP_BASE}/powerpack/edit?id=${encodeURIComponent(id)}`,
      update: `${UP_BASE}/powerpack/update`,
      updateMethod: 'POST' as const,
    } satisfies MainPortalApiEndpoints,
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
