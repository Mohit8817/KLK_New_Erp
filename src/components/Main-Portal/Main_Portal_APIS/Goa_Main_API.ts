import {
  buildStateModuleApi,
  MAIN_API_ROOT,
  MAIN_PORTAL_API_BASE_URL,
  type MainPortalApiEndpoints,
} from './MainPortalCommon_API';

const GA_BASE = `${MAIN_PORTAL_API_BASE_URL}/goa`;
const GA_SRT_BASE = `${MAIN_API_ROOT}/goa/srt`;

const GOA_SRT_STATUS_ENDPOINTS = {
  dashboard: `${GA_SRT_BASE}/dashboard`,
  list: `${GA_SRT_BASE}/view?volume=all`,
  statusView: (status: string) => `${GA_SRT_BASE}/main-data?status=${encodeURIComponent(status)}`,
  phaseStatusView: (status: string, phase: string) =>
    `${GA_SRT_BASE}/phasewise?status=${encodeURIComponent(status)}&phase=${encodeURIComponent(phase)}`,
  districtStatusView: (status: string, district: string) =>
    `${GA_SRT_BASE}/districtwise?status=${encodeURIComponent(status)}&district=${encodeURIComponent(district)}`,
  vendorStatusView: (status: string, vendor: string) =>
    `${GA_SRT_BASE}/vendorwise?status=${encodeURIComponent(status)}&vendor=${encodeURIComponent(vendor)}`,
  viewFullData: (id: string) => `${GA_SRT_BASE}/view-full-data?id=${encodeURIComponent(id)}`,
};

/**
 * Goa Main Portal API Registry
 * ---------------------------------------------------------------------------
 * Live Goa SRT, AMC, Task, Claim & Report endpoints (/api/goa/srt/*),
 * plus Complaint / Materials / Other task modules.
 */
export const GOA_MAIN_APIS = {
  // ── 1. Dashboards (1) ──
  DASHBOARDS: {
    SRT: {
      ...GOA_SRT_STATUS_ENDPOINTS,
    } satisfies MainPortalApiEndpoints,
  },

  // ── 2. SRT (SRT Detail, AMC, Task Assign, Claim, Reports) ──
  SRT_DETAIL: {
    ...GOA_SRT_STATUS_ENDPOINTS,
    formInit: `${GA_SRT_BASE}/create`,
    create: `${GA_SRT_BASE}/store`,
    editFetch: (id: string) => `${GA_SRT_BASE}/edit?id=${encodeURIComponent(id)}`,
    update: `${GA_SRT_BASE}/update`,
    updateMethod: 'POST',
    upload: `${GA_SRT_BASE}/import-upload-store`,
    lookups: {
      districtsByPhase: (params: Record<string, any>) =>
        `${GA_SRT_BASE}/get-districts?phase=${encodeURIComponent(String(params.phase || ''))}`,
      sitesByDistrict: (params: Record<string, any>) =>
        `${GA_SRT_BASE}/goa-site_names?district=${encodeURIComponent(String(params.district || ''))}${
          params.phase ? `&phase=${encodeURIComponent(String(params.phase))}` : ''
        }`,
    },
    actions: {
      importUploadStore: `${GA_SRT_BASE}/import-upload-store`,
      importSurveyStore: `${GA_SRT_BASE}/import-survey-store`,
      amcCreate: (id: string) => `${GA_SRT_BASE}/amc/create?id=${encodeURIComponent(id)}`,
      amcStore: `${GA_SRT_BASE}/amc/store`,
      amcEdit: (id: string) => `${GA_SRT_BASE}/amc/edit?id=${encodeURIComponent(id)}`,
      amcUpdate: `${GA_SRT_BASE}/amc/update`,
    },
  } satisfies MainPortalApiEndpoints,

  SRT_TASK: {
    ADD: {
      formInit: `${GA_SRT_BASE}/task/assign`,
      create: `${GA_SRT_BASE}/task/store`,
      submitFormat: 'json',
      list: `${GA_SRT_BASE}/task/view-assign`,
      lookups: {
        fetchDistrict: (params: Record<string, any>) =>
          `${GA_SRT_BASE}/task/fetch-district?volume=${encodeURIComponent(String(params.volume || ''))}`,
        fetchSiteName: (params: Record<string, any>) =>
          `${GA_SRT_BASE}/task/fetch-site-name?district=${encodeURIComponent(String(params.district || ''))}`,
      },
    } satisfies MainPortalApiEndpoints,
    VIEW_CREATED: {
      list: `${GA_SRT_BASE}/task/view-assign`,
      actions: {
        approvalStatus: `${GA_SRT_BASE}/task/approval-status`,
        viewClaimApproval: `${GA_SRT_BASE}/task/view-claim-approval`,
        claimApprovalStatus: `${GA_SRT_BASE}/task/claim-approval-status`,
        claimPaymentStatus: `${GA_SRT_BASE}/task/claim-payment-status`,
        downloadClaimPdf: (id: string) => `${GA_SRT_BASE}/task/download-claim-pdf?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
    VIEW_ASSIGN: {
      list: `${GA_SRT_BASE}/task/view-assign-task`,
      actions: {
        statusStore: `${GA_SRT_BASE}/task/status-store`,
        viewClaim: `${GA_SRT_BASE}/task/view-claim`,
        claimStore: `${GA_SRT_BASE}/task/claim-store`,
        downloadClaimPdf: (id: string) => `${GA_SRT_BASE}/task/download-claim-pdf?id=${encodeURIComponent(id)}`,
      },
    } satisfies MainPortalApiEndpoints,
  },

  SRT_REPORTS: {
    PHASE_WISE: {
      list: `${GA_SRT_BASE}/report/phasewise`,
    } satisfies MainPortalApiEndpoints,
    DISTRICT_WISE: {
      list: `${GA_SRT_BASE}/report/districtwise`,
    } satisfies MainPortalApiEndpoints,
    VENDOR_WISE: {
      list: `${GA_SRT_BASE}/report/vendorwise`,
    } satisfies MainPortalApiEndpoints,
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
