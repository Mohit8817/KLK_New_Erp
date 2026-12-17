import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const BR_BASE = `${MAIN_PORTAL_API_BASE_URL}/bihar`;
const BR_SRT_BASE = `${MAIN_API_ROOT}/bihar/srt`;
const BR_SRT_TASK_BASE = `${MAIN_API_ROOT}/bihar/srt-task`;
const BR_SSL_BASE = `${MAIN_API_ROOT}/bihar/ssl`;
const BR_SSL_AMC_BASE = `${MAIN_API_ROOT}/bihar/ssl/amcssl`;
const BR_ULA_BASE = `${MAIN_API_ROOT}/bihar/ula`;

const BIHAR_SRT_STATUS_ENDPOINTS = {
  dashboard: `${BR_SRT_BASE}/dashboard?volume=all`,
  list: `${BR_SRT_BASE}/view?volume=all`,
  statusView: (status: string) => `${BR_SRT_BASE}/main-data?status=${encodeURIComponent(status)}&volume=all`,
  phaseStatusView: (status: string, phase: string) =>
    `${BR_SRT_BASE}/phasewise?status=${encodeURIComponent(status)}&volume=all&phase=${encodeURIComponent(phase)}`,
  districtStatusView: (status: string, district: string) =>
    `${BR_SRT_BASE}/districtwise?status=${encodeURIComponent(status)}&volume=all&district=${encodeURIComponent(district)}`,
  vendorStatusView: (status: string, vendor: string) =>
    `${BR_SRT_BASE}/vendorwise?status=${encodeURIComponent(status)}&volume=all&vendor=${encodeURIComponent(vendor)}`,
  viewFullData: (id: string) => `${BR_SRT_BASE}/view-full-data?id=${encodeURIComponent(id)}`,
};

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
      ...BIHAR_SRT_STATUS_ENDPOINTS,
    } satisfies MainPortalApiEndpoints,
    SSL: {
      dashboard: `${BR_SSL_BASE}/dashboard?volume=all`,
      list: `${BR_SSL_BASE}/view?volume=all&per_page=100`,
      statusView: (status: string) => `${BR_SSL_BASE}/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${BR_SSL_BASE}/districtwise?status=${encodeURIComponent(status)}&volume=all&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${BR_SSL_BASE}/vendorwise?status=${encodeURIComponent(status)}&volume=all&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${BR_SSL_BASE}/phasewise?status=${encodeURIComponent(status)}&volume=all&phase=${encodeURIComponent(phase)}`,
      blockStatusView: (status: string, block: string) =>
        `${BR_SSL_BASE}/blockwise?status=${encodeURIComponent(status)}&volume=all&block=${encodeURIComponent(block)}`,
      viewFullData: (id: string) => `${BR_SSL_BASE}/view-full?id=${encodeURIComponent(id)}`,
    } satisfies MainPortalApiEndpoints,
    ULA: {
      dashboard: `${BR_ULA_BASE}/dashboard?volume=all`,
      list: `${BR_ULA_BASE}/view?volume=all`,
      statusView: (status: string) => `${BR_ULA_BASE}/main-data?status=${encodeURIComponent(status)}&volume=all`,
      districtStatusView: (status: string, district: string) =>
        `${BR_ULA_BASE}/districtwise?status=${encodeURIComponent(status)}&volume=all&district=${encodeURIComponent(district)}`,
      vendorStatusView: (status: string, vendor: string) =>
        `${BR_ULA_BASE}/vendorwise?status=${encodeURIComponent(status)}&volume=all&vendor=${encodeURIComponent(vendor)}`,
      phaseStatusView: (status: string, phase: string) =>
        `${BR_ULA_BASE}/phasewise?status=${encodeURIComponent(status)}&volume=all&phase=${encodeURIComponent(phase)}`,
      blockStatusView: (status: string, block: string) =>
        `${BR_ULA_BASE}/blockwise?status=${encodeURIComponent(status)}&volume=all&block=${encodeURIComponent(block)}`,
      viewFullData: (id: string) => `${BR_ULA_BASE}/view-all-data?id=${encodeURIComponent(id)}`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT (SRT Detail, AMC, Task Assign, Claim & Reports) ──
  SRT_DETAIL: {
    ...BIHAR_SRT_STATUS_ENDPOINTS,
    formInit: `${BR_SRT_BASE}/create`,
    create: `${BR_SRT_BASE}/store`,
    editFetch: (id: string) => `${BR_SRT_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${BR_SRT_BASE}/update`,
    updateMethod: 'POST',
    upload: `${BR_SRT_BASE}/upload-import-store`,
    lookups: {
      districtsByPhase: (params: Record<string, any>) =>
        `${BR_SRT_BASE}/districts?phase=${encodeURIComponent(String(params.phase || ''))}`,
      sitesByDistrict: (params: Record<string, any>) =>
        `${BR_SRT_BASE}/sites?district=${encodeURIComponent(String(params.district || ''))}${
          params.phase ? `&phase=${encodeURIComponent(String(params.phase))}` : ''
        }`,
    },
    actions: {
      importUploadStore: `${BR_SRT_BASE}/upload-import-store`,
      amcCreate: (id: string) => `${BR_SRT_BASE}/create-amc?id=${encodeURIComponent(id)}`,
      amcStore: `${BR_SRT_BASE}/amc/store-amc`,
      amcEdit: (id: string) => `${BR_SRT_BASE}/amc/edit-amc?id=${encodeURIComponent(id)}`,
      amcUpdate: `${BR_SRT_BASE}/amc/update-amc`,
      amcMarkDone: `${BR_SRT_BASE}/amc/mark-done`,
      amcDetails: (id: string) => `${BR_SRT_BASE}/amc/details?id=${encodeURIComponent(id)}`,
      amcInvoices: (id: string) => `${BR_SRT_BASE}/amc/invoices?id=${encodeURIComponent(id)}`,
    },
  } satisfies MainPortalApiEndpoints,
  SRT_TASK: {
    ADD: {
      formInit: `${BR_SRT_BASE}/task/create`,
      create: `${BR_SRT_BASE}/task/store`,
      submitFormat: 'json',
      list: `${BR_SRT_BASE}/task/view`,
      lookups: {
        fetchDistrict: (params: Record<string, any>) =>
          `${BR_SRT_BASE}/task/fetch-district?volume=${encodeURIComponent(String(params.volume || ''))}`,
        fetchSiteName: (params: Record<string, any>) =>
          `${BR_SRT_BASE}/task/fetch-site-name?district=${encodeURIComponent(String(params.district || ''))}`,
      },
    } satisfies MainPortalApiEndpoints,
    VIEW_CREATED: {
      list: `${BR_SRT_BASE}/task/view`,
      actions: {
        approvalStatus: `${BR_BASE}/srt-task/approval-status`,
        viewClaimApproval: `${BR_SRT_TASK_BASE}/claim-approvals`,
        claimApprovalStatus: `${BR_SRT_BASE}/task/claim-approval-status`,
        claimPaymentStatus: `${BR_SRT_BASE}/task/claim-payment-status`,
        downloadClaimPdf: (id: string) => `${BR_SRT_BASE}/task/download-claim-pdf?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
    VIEW_ASSIGN: {
      list: `${BR_SRT_BASE}/task/assigned`,
      actions: {
        statusStore: `${BR_SRT_TASK_BASE}/status-store`,
        viewClaim: `${BR_SRT_TASK_BASE}/claim`,
        claimStore: `${BR_SRT_TASK_BASE}/claim-store`,
        claimApprovals: `${BR_SRT_TASK_BASE}/claim-approvals`,
        downloadClaimPdf: (id: string) => `${BR_SRT_BASE}/task/download-claim-pdf?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
  },
  SRT_REPORTS: {
    PHASE_WISE: {
      list: `${BR_BASE}/srt-report/phasewise`,
    } satisfies MainPortalApiEndpoints,
    DISTRICT_WISE: {
      list: `${BR_BASE}/srt-report/districtwise`,
    } satisfies MainPortalApiEndpoints,
    VENDOR_WISE: {
      list: `${BR_BASE}/srt-report/vendorwise`,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 3. SSL (SSL Detail & SSL AMC) ──
  SSL_DETAIL: {
    dashboard: `${BR_SSL_BASE}/dashboard?volume=all`,
    list: `${BR_SSL_BASE}/view?volume=all&per_page=100`,
    create: `${BR_SSL_BASE}/store`,
    editFetch: (id: string) => `${BR_SSL_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${BR_SSL_BASE}/update`,
    updateMethod: 'POST',
    viewFullData: (id: string) => `${BR_SSL_BASE}/view-full?id=${encodeURIComponent(id)}`,
    upload: `${BR_SSL_BASE}/upload-store`,
    actions: {
      filter: `${BR_SSL_BASE}/filter`,
      exportCsv: `${BR_SSL_BASE}/export`,
      fetchDistricts: `${BR_SSL_BASE}/fetch-districts`,
      fetchBlocks: `${BR_SSL_BASE}/fetch-blocks`,
      fetchPanchyats: `${BR_SSL_BASE}/fetch-panchyats`,
      uploadData: `${BR_SSL_BASE}/upload-data`,
      importDelete: `${BR_SSL_BASE}/import-delete`,
    },
  } satisfies MainPortalApiEndpoints,
  SSL_AMC: {
    list: `${BR_SSL_AMC_BASE}/view?per_page=100`,
    update: `${BR_SSL_AMC_BASE}/update`,
    updateMethod: 'POST',
    actions: {
      serials: `${BR_SSL_AMC_BASE}/serials`,
      fetchRecords: (serialNo: string) => `${BR_SSL_AMC_BASE}/fetch-records?serial_no=${encodeURIComponent(serialNo)}`,
      downloadPdf: `${BR_SSL_AMC_BASE}/download-pdf`,
    },
  } satisfies MainPortalApiEndpoints,

  // ── 4. ULA (ULA Detail) ──
  ULA_DETAIL: {
    dashboard: `${BR_ULA_BASE}/dashboard?volume=all`,
    list: `${BR_ULA_BASE}/view?volume=all`,
    create: `${BR_ULA_BASE}/store`,
    editFetch: (id: string) => `${BR_ULA_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${BR_ULA_BASE}/update`,
    updateMethod: 'POST',
    viewFullData: (id: string) => `${BR_ULA_BASE}/view-all-data?id=${encodeURIComponent(id)}`,
  } satisfies MainPortalApiEndpoints,

  // ── 5. Materials Detail ──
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
