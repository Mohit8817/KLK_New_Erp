import { API_BASE_URL } from '../../../services/authService';

export const RAW_MAIN_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
export const MAIN_API_ROOT = RAW_MAIN_BASE.endsWith('/api')
  ? RAW_MAIN_BASE
  : `${RAW_MAIN_BASE}/api`;
export const MAIN_PORTAL_API_BASE_URL = MAIN_API_ROOT;
export const MAIN_PORTAL_MEDIA_ROOT = RAW_MAIN_BASE.replace(/\/api\/?$/, '');

export const MAIN_PORTAL_STATE_API = {
  stateContext: `${MAIN_API_ROOT}/state`,
  solartype: (stateKey: string) =>
    `${MAIN_API_ROOT}/main/${encodeURIComponent(stateKey)}/solartype`,
  solartypeFallback: (stateKey: string) =>
    `${MAIN_API_ROOT}/${encodeURIComponent(stateKey)}/solartype`,
} as const;

export const MAIN_PORTAL_DOCUMENTS_API = {
  list: `${MAIN_PORTAL_API_BASE_URL}/company/document/view`,
  filter: `${MAIN_PORTAL_API_BASE_URL}/company/documents/filter`,
  upload: `${MAIN_PORTAL_API_BASE_URL}/company/document/store`,
  update: `${MAIN_PORTAL_API_BASE_URL}/company/document/update`,
  deleteRecord: (id: string) =>
    `${MAIN_PORTAL_API_BASE_URL}/company/document/delete?id=${encodeURIComponent(id)}`,
};


export const MAIN_PORTAL_NOTIFICATION_API = {
  // 2. Task Notification APIs
  add: `${MAIN_API_ROOT}/notification/add`,
  getUsers: (id: string | number) =>
    `${MAIN_API_ROOT}/notification/get-users?id=${encodeURIComponent(String(id))}`,
  create: `${MAIN_API_ROOT}/notification/create`,
  view: `${MAIN_API_ROOT}/notification/view`,
  update: `${MAIN_API_ROOT}/notification/update`,
  viewApprove: `${MAIN_API_ROOT}/notification/view-approve`,
  approveUpdate: `${MAIN_API_ROOT}/notification/approve-update`,
  // 3. Task Claim APIs
  viewTaskClaim: `${MAIN_API_ROOT}/notification/view-task-claim`,
  taskClaimStore: `${MAIN_API_ROOT}/notification/task-claim-store`,
  viewTaskClaimApproval: `${MAIN_API_ROOT}/notification/view-task-claim-approval`,
  updateTaskClaimApproval: `${MAIN_API_ROOT}/notification/update-task-claim-approval`,
  paymentStatus: `${MAIN_API_ROOT}/notification/payment-status`,
  claimPdf: (id: string | number) =>
    `${MAIN_API_ROOT}/notification/claim-pdf?id=${encodeURIComponent(String(id))}`,
};

export const MAIN_ERP_SETTINGS_API = {
  employees: {
    addMeta: `${MAIN_API_ROOT}/setting/user/add`,
    create: `${MAIN_API_ROOT}/setting/user/create`,
    list: `${MAIN_API_ROOT}/setting/user/view`,
    edit: (id: string | number) =>
      `${MAIN_API_ROOT}/setting/user/edit?id=${encodeURIComponent(String(id))}`,
    update: `${MAIN_API_ROOT}/setting/user/update`,
    deleteRecord: (id: string | number) =>
      `${MAIN_API_ROOT}/setting/user/delete?id=${encodeURIComponent(String(id))}`,
    approveProfile: `${MAIN_API_ROOT}/setting/user/employee-profile-approval`,
    uploadDocument: `${MAIN_API_ROOT}/setting/user/upload-employee-document`,
    profile: (encryptedId: string | number) =>
      `${MAIN_API_ROOT}/setting/user/employee-profile?id=${encodeURIComponent(String(encryptedId))}`,
    viewProfile: (encryptedId: string | number) =>
      `${MAIN_API_ROOT}/setting/user/view-employee-profile?id=${encodeURIComponent(String(encryptedId))}`,
    profileUpdate: `${MAIN_API_ROOT}/setting/user/employee-profile-update`,
    changePassword: `${MAIN_API_ROOT}/setting/user/employee-change-password`,
    updateAccess: `${MAIN_API_ROOT}/setting/user/update-portal-access`,
  },
  departments: {
    list: `${MAIN_API_ROOT}/setting/departments`,
    create: `${MAIN_API_ROOT}/setting/departments/store`,
    update: `${MAIN_API_ROOT}/setting/departments/update`,
    deleteRecord: (id: string | number) =>
      `${MAIN_API_ROOT}/setting/departments/delete?id=${encodeURIComponent(String(id))}`,
  },
};

export interface MainPortalApiEndpoints {
  dashboard?: string;
  list?: string;
  statusView?: (status: string) => string;
  districtStatusView?: (status: string, district: string) => string;
  blockStatusView?: (status: string, block: string) => string;
  phaseStatusView?: (status: string, phase: string) => string;
  vendorStatusView?: (status: string, vendor: string) => string;
  formInit?: string;
  formInitMethod?: 'GET' | 'POST';
  create?: string;
  submitFormat?: 'formData' | 'json' | 'auto';
  upload?: string;
  editFetch?: (id: string) => string;
  update?: string;
  updateMethod?: 'POST' | 'PATCH';
  editIdKey?: string;
  viewFullData?: (id: string) => string;
  deleteRecord?: (id: string) => string;
  exportUrl?: string;
  sampleCsvUrl?: string;
  lookups?: Record<string, (params: Record<string, any>) => string>;
  actions?: Record<string, string | ((id: string) => string)>;
}





/**
 * Helper to scaffold consistent RESTful endpoints for any state + module slug.
 * Individual state API files can override any endpoint cleanly.
 */
export function buildStateModuleApi(
  stateSlug: string,
  moduleSlug: string,
  overrides: Partial<MainPortalApiEndpoints> = {}
): MainPortalApiEndpoints {
  const base = `${MAIN_PORTAL_API_BASE_URL}/${stateSlug}/${moduleSlug}`;
  return {
    dashboard: `${base}/dashboard`,
    list: `${base}/view`,
    statusView: (status: string) => `${base}/view-dashboard/${encodeURIComponent(status)}`,
    districtStatusView: (status: string, district: string) =>
      `${base}/districtwise-data/${encodeURIComponent(status)}/${encodeURIComponent(district)}`,
    vendorStatusView: (status: string, vendor: string) =>
      `${base}/vendorwise-data/${encodeURIComponent(status)}/${encodeURIComponent(vendor)}`,
    formInit: `${base}/create`,
    create: `${base}/store`,
    upload: `${base}/upload`,
    editFetch: (id: string) => `${base}/edit/${encodeURIComponent(id)}`,
    update: `${base}/update`,
    deleteRecord: (id: string) => `${base}/delete/${encodeURIComponent(id)}`,
    exportUrl: `${base}/export`,
    ...overrides,
  };
}

export function buildMaterialsModuleApi(
  moduleSlug: string,
  overrides: Partial<MainPortalApiEndpoints> = {}
): MainPortalApiEndpoints {
  const base = `${MAIN_PORTAL_API_BASE_URL}/${moduleSlug}`;
  return {
    list: `${base}/view`,
    formInit: `${base}/create`,
    create: `${base}/store`,
    upload: `${base}/upload`,
    editFetch: (id: string) => `${base}/edit/${encodeURIComponent(id)}`,
    update: `${base}/update`,
    deleteRecord: (id: string) => `${base}/delete/${encodeURIComponent(id)}`,
    exportUrl: `${base}/export`,
    ...overrides,
  };
}

/**
 * Shared State-Free Materials API Registry (/api/materials/*)
 * Used identically across Bihar, Goa, Kashmir, Jammu, Himachal, Assam,
 * Punjab, Karnataka, Arunachal, Tripura, Maharashtra & Jharkhand.
 */
export const COMMON_MATERIALS_API = {
  HO_DISPATCH: {
    SIM: buildMaterialsModuleApi('materials/ho-dispatch/sim', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/sim`,
      create: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/sim/store`,
      list: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/sim/view`,
    }),
    PANEL: buildMaterialsModuleApi('materials/ho-dispatch/panel', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/panel`,
      create: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/panel/store`,
      list: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/panel/view`,
    }),
    BATTERY: buildMaterialsModuleApi('materials/ho-dispatch/battery', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/battery`,
      create: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/battery/store`,
      list: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/battery/view`,
    }),
    IMEI: buildMaterialsModuleApi('materials/ho-dispatch/imei', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/imei`,
      create: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/imei/store`,
      list: `${MAIN_PORTAL_API_BASE_URL}/materials/ho-dispatch/imei/view`,
    }),
    // Bulk Import APIs (Excel/CSV upload)
    SIM_IMPORT: buildMaterialsModuleApi('ho/dispatch/sim-import', {
      upload: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/sim-import`,
      formInit: undefined,
      create: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/sim-import`,
    }),
    PANEL_IMPORT: buildMaterialsModuleApi('ho/dispatch/panel-import', {
      upload: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/panel-import`,
      formInit: undefined,
      create: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/panel-import`,
    }),
    BATTERY_IMPORT: buildMaterialsModuleApi('ho/dispatch/battery-import', {
      upload: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/battery-import`,
      formInit: undefined,
      create: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/battery-import`,
    }),
    IMEI_IMPORT: buildMaterialsModuleApi('ho/dispatch/imei-import', {
      upload: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/imei-import`,
      formInit: undefined,
      create: `${MAIN_PORTAL_API_BASE_URL}/ho/dispatch/imei-import`,
    }),
  },
  PRODUCTS_DETAIL: buildMaterialsModuleApi('product', {
    formInit: `${MAIN_PORTAL_API_BASE_URL}/product/add`,
    create: `${MAIN_PORTAL_API_BASE_URL}/product/store`,
    list: `${MAIN_PORTAL_API_BASE_URL}/product/list`,
    editFetch: (id: string) => `${MAIN_PORTAL_API_BASE_URL}/product/edit?id=${encodeURIComponent(id)}`,
    update: `${MAIN_PORTAL_API_BASE_URL}/product/update`,
    updateMethod: 'POST',
  }),
  REQUEST_DETAILS: buildMaterialsModuleApi('product/request', {
    formInit: `${MAIN_PORTAL_API_BASE_URL}/product/request/add`,
    create: `${MAIN_PORTAL_API_BASE_URL}/product/request/store`,
    list: `${MAIN_PORTAL_API_BASE_URL}/product/request/view`,
    actions: {
      accept: `${MAIN_PORTAL_API_BASE_URL}/product/request/accept`,
    },
  }),
  DISPATCH_DETAILS: {
    INHOUSE_DISPATCH: buildMaterialsModuleApi('dispatch/product', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/inhouse`,
      create: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/store`,
      list: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/view-inhouse`,
      actions: {
        getProducts: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/get-products`,
        acceptOrder: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/accept-order`,
      },
    }),
    VIEW_INHOUSE: buildMaterialsModuleApi('dispatch/product', {
      list: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/view-inhouse`,
      actions: {
        acceptOrder: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/accept-order`,
      },
    }),
    PRODUCT_DISPATCH: buildMaterialsModuleApi('dispatch/product', {
      formInit: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/add`,
      create: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/outer-dispatch`,
      list: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/view`,
      actions: {
        getProducts: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/get-products`,
        acceptOrder: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/accept-order`,
      },
    }),
    VIEW_OUTER: buildMaterialsModuleApi('dispatch/product', {
      list: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/view`,
      actions: {
        acceptOrder: `${MAIN_PORTAL_API_BASE_URL}/dispatch/product/accept-order`,
      },
    }),
  },
  MATERIALS_OTHER: buildMaterialsModuleApi('materials/other', {
    list: `${MAIN_PORTAL_API_BASE_URL}/materials/other`,
  }),
} as const;
