import { API_BASE_URL } from '../../../services/authService';

export const RAW_MAIN_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
export const MAIN_API_ROOT = RAW_MAIN_BASE.endsWith('/api')
  ? RAW_MAIN_BASE
  : `${RAW_MAIN_BASE}/api`;
export const MAIN_PORTAL_API_BASE_URL = `${MAIN_API_ROOT}/main-portal`;
export const MAIN_PORTAL_MEDIA_ROOT = RAW_MAIN_BASE.replace(/\/api\/?$/, '');

export const MAIN_PORTAL_DOCUMENTS_API = {
  list: `${MAIN_PORTAL_API_BASE_URL}/documents`,
  upload: `${MAIN_PORTAL_API_BASE_URL}/documents/store`,
  deleteRecord: (id: string) => `${MAIN_PORTAL_API_BASE_URL}/documents/delete/${encodeURIComponent(id)}`,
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
    list: `${MAIN_API_ROOT}/settings/employees`,
    create: `${MAIN_API_ROOT}/settings/employees/store`,
    update: (id: string) => `${MAIN_API_ROOT}/settings/employees/update/${encodeURIComponent(id)}`,
    deleteRecord: (id: string) => `${MAIN_API_ROOT}/settings/employees/delete/${encodeURIComponent(id)}`,
    toggleStatus: (id: string) => `${MAIN_API_ROOT}/settings/employees/${encodeURIComponent(id)}/status`,
    updateAccess: (id: string) => `${MAIN_API_ROOT}/settings/employees/${encodeURIComponent(id)}/portal-access`,
  },
  departments: {
    list: `${MAIN_API_ROOT}/settings/departments`,
    create: `${MAIN_API_ROOT}/settings/departments/store`,
    deleteRecord: (id: string) => `${MAIN_API_ROOT}/settings/departments/delete/${encodeURIComponent(id)}`,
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
