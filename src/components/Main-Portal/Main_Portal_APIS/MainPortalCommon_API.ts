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
  phaseStatusView?: (status: string, phase: string) => string;
  vendorStatusView?: (status: string, vendor: string) => string;
  formInit?: string;
  create?: string;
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
