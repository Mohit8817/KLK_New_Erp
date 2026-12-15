import { API_BASE_URL, authService } from '../../../services/authService';
import { COMPLAINT_MAIN_DASHBOARD_API } from '../Complaint_APIS';
import type {
  ComplaintColumnConfig,
  ComplaintFormSectionConfig,
  ComplaintRecord,
  SelectOption,
} from './complaintTypes';

const BASE_URL = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
const MEDIA_ROOT = BASE_URL.replace(/\/api\/?$/, '');

export function resolveComplaintUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${BASE_URL}${clean}`;
}

export function resolveComplaintMediaUrl(path?: string | null): string {
  if (!path) return '';
  const trimmed = String(path).trim();
  if (
    !trimmed ||
    trimmed === '—' ||
    trimmed.toLowerCase() === 'null' ||
    trimmed.toLowerCase() === 'undefined'
  ) {
    return '';
  }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/uploads\/image\/uploads\//i, '/uploads/');
  }
  const clean = trimmed.replace(/^\/+/, '').replace(/^uploads\/image\/uploads\//i, 'uploads/');
<<<<<<< HEAD
=======
=======
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\/+/, '');
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  return `${MEDIA_ROOT}/${clean}`;
}

function buildAuthHeaders(isFormData = false): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  const token = authService.getToken();
  if (token) {
    const isSynthetic =
      token.startsWith('klk_user_session_token_') ||
      token.startsWith('klk_vendor_session_token_');
    if (!isSynthetic) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

function extractApiError(payload: any, statusCode: number): string {
  if (payload?.errors && typeof payload.errors === 'object') {
    const msgs = Object.values(payload.errors)
      .flat()
      .map((m) => String(m))
      .filter(Boolean);
    if (msgs.length > 0) return msgs.join(' | ');
  }
  if (payload?.message) return String(payload.message);
  if (payload?.error) return String(payload.error);
  return `Request failed (${statusCode})`;
}

async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = resolveComplaintUrl(endpoint);
  const isFormData = options.body instanceof FormData;
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...buildAuthHeaders(isFormData),
      ...((options.headers as Record<string, string>) || {}),
    },
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(extractApiError(payload, res.status));
  }
  if (payload && (payload.success === false || payload.status === false) && !payload.data) {
    throw new Error(extractApiError(payload, res.status));
  }
  return payload as T;
}

export interface NormalizedListResponse {
  rows: ComplaintRecord[];
  tabLists: Record<string, ComplaintRecord[]>;
  vendors: SelectOption[];
  summary: Record<string, any>;
  breakdowns: Record<string, ComplaintRecord[]>;
  dynamicColumns?: ComplaintColumnConfig[];
  isApiConfigured: boolean;
}

export interface NormalizedFormInitResponse {
  optionsByKey: Record<string, SelectOption[]>;
  dynamicSections?: ComplaintFormSectionConfig[];
  initialValues?: Record<string, any>;
  isApiConfigured: boolean;
}

/** Unwrap ComplaintApiTrait envelope (`{ message, data }` or `{ status, data }` or raw) */
export function unwrapApiData(res: any): any {
  if (res && typeof res === 'object' && 'data' in res && res.data !== undefined) {
    return res.data;
  }
  return res;
}

/** Normalize arbitrary dropdown option array from backend into SelectOption[] */
export function normalizeOptions(raw: unknown): SelectOption[] {
  if (!raw) return [];
  const arr = Array.isArray(raw)
    ? raw
    : typeof raw === 'object'
    ? Object.values(raw as Record<string, any>).find(Array.isArray) || []
    : [];
  if (!Array.isArray(arr)) return [];

  return arr
    .map((item) => {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string' || typeof item === 'number') {
        const s = String(item).trim();
        return s ? { value: s, label: s } : null;
      }
      if (typeof item === 'object') {
        const obj = item as Record<string, any>;
        const val =
          obj.value ??
          obj.id ??
          obj.code ??
          obj.district ??
          obj.post ??
          obj.village ??
          obj.block ??
          obj.beneficiary_name ??
          obj.farmer_name ??
          obj.name ??
          '';
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        const farmerDisplay = obj.f_farmer_name
          ? obj.application_no
            ? `${String(obj.application_no).trim()} - ${String(obj.f_farmer_name).trim()}`
            : String(obj.f_farmer_name).trim()
          : undefined;
        const lbl =
          obj.label ??
          farmerDisplay ??
          obj.f_customer_no ??
<<<<<<< HEAD
=======
=======
        const lbl =
          obj.label ??
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          obj.name ??
          obj.beneficiary_name ??
          obj.farmer_name ??
          obj.f_name ??
          obj.title ??
          obj.site_name ??
<<<<<<< HEAD
          obj.location ??
=======
<<<<<<< HEAD
          obj.location ??
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          obj.district ??
          obj.post ??
          obj.village ??
          obj.block ??
          val;
        const sVal = String(val).trim();
        const sLbl = String(lbl).trim();
        if (!sVal && !sLbl) return null;
        return { value: sVal || sLbl, label: sLbl || sVal, meta: obj };
      }
      return null;
    })
    .filter(Boolean) as SelectOption[];
}

/** Auto-generate table columns when backend returns rows without static/schema columns */
export function inferColumnsFromRows(rows: ComplaintRecord[]): ComplaintColumnConfig[] {
  if (!rows.length) return [];
  const sample = rows[0];
  const skip = new Set(['created_at', 'updated_at', 'deleted_at', 'password']);
  return Object.keys(sample)
    .filter((k) => !skip.has(k) && typeof sample[k] !== 'object')
    .slice(0, 14)
    .map((k) => ({
      key: k,
      header: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      kind: /image|photo|file|doc/i.test(k)
        ? 'image'
        : /status/i.test(k)
        ? 'badge'
        : /date/i.test(k)
        ? 'date'
        : /id|code|no|number|phone|contact/i.test(k)
        ? 'monospace'
        : 'text',
    }));
}

/** Format YYYY-MM-DD -> DD-MM-YYYY */
export function toDdMmYyyy(isoDate: string): string {
  const s = String(isoDate || '').trim();
  if (!s) return '';
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return s;
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return s;
}

/** Normalize DD-MM-YYYY or ISO timestamp -> YYYY-MM-DD for <input type="date"> */
export function toInputDate(raw: unknown): string {
  if (!raw) return '';
  const s = String(raw).trim();
  if (!s || s === 'null' || s === '0000-00-00') return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return '';
}

export const complaintPortalService = {
  async fetchFormInit(endpoint?: string): Promise<NormalizedFormInitResponse> {
    if (!endpoint) {
      return { optionsByKey: {}, isApiConfigured: false };
    }
    const res = await apiRequest<any>(endpoint, { method: 'GET' });
    const root = unwrapApiData(res);
    const optionsByKey: Record<string, SelectOption[]> = {};
    if (root && typeof root === 'object') {
      Object.entries(root).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          optionsByKey[k] = normalizeOptions(v);
        }
      });
    }
    return {
      optionsByKey,
      dynamicSections: Array.isArray(root?.sections) ? root.sections : undefined,
      initialValues: root?.initialValues || root?.defaults || undefined,
      isApiConfigured: true,
    };
  },

  async fetchEditRecord(
    editEndpoint: string | ((id: string) => string) | undefined,
    id: string
  ): Promise<{ record: ComplaintRecord; optionsByKey: Record<string, SelectOption[]> } | null> {
    if (!editEndpoint) return null;
    const url =
      typeof editEndpoint === 'function'
        ? editEndpoint(id)
        : `${editEndpoint}${editEndpoint.includes('?') ? '&' : '?'}id=${encodeURIComponent(id)}`;
    const res = await apiRequest<any>(url, { method: 'GET' });
    const root = unwrapApiData(res);
    const record = root?.complaint || root?.record || root?.assignSrt || root || {};
    const optionsByKey: Record<string, SelectOption[]> = {};
    if (root && typeof root === 'object') {
      Object.entries(root).forEach(([k, v]) => {
        if (Array.isArray(v)) optionsByKey[k] = normalizeOptions(v);
      });
    }
    return { record, optionsByKey };
  },

  async fetchLookup(endpoint: string): Promise<any> {
    const res = await apiRequest<any>(endpoint, { method: 'GET' });
    return unwrapApiData(res);
  },

  async submitForm(
    endpoint: string | undefined,
    formData: FormData
  ): Promise<{ success: boolean; message: string; data?: any }> {
    if (!endpoint) {
      return {
        success: false,
        message: 'Submit API endpoint is not configured for this complaint module yet.',
      };
    }
    const res = await apiRequest<any>(endpoint, {
      method: 'POST',
      body: formData,
    });
    const ok = res?.success !== false && res?.status !== false;
    return {
      success: ok,
      message: res?.message || (ok ? 'Complaint saved successfully.' : 'Failed to save complaint.'),
      data: unwrapApiData(res),
    };
  },

  async fetchComplaintList(endpoint?: string): Promise<NormalizedListResponse> {
    if (!endpoint) {
      return {
        rows: [],
        tabLists: {},
        vendors: [],
        summary: {},
        breakdowns: {},
        isApiConfigured: false,
      };
    }
    const res = await apiRequest<any>(endpoint, { method: 'GET' });
    const root = unwrapApiData(res);

    const tabLists: Record<string, ComplaintRecord[]> = {};
    const breakdowns: Record<string, ComplaintRecord[]> = {};
    let vendors: SelectOption[] = [];

    if (root && typeof root === 'object' && !Array.isArray(root)) {
      Object.entries(root).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          if (k === 'vendors' || k === 'vendor') {
            vendors = normalizeOptions(v);
<<<<<<< HEAD
          } else if (
            k.startsWith('district_') ||
            k.startsWith('village_') ||
            k.startsWith('block_') ||
            k.startsWith('panchyat_') ||
            k.startsWith('panchayat_') ||
            k.startsWith('taluka_') ||
            k.startsWith('tehsil_') ||
            k === 'districts' ||
            k === 'blocks'
          ) {
=======
          } else if (k.startsWith('district_') || k.startsWith('village_')) {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            breakdowns[k] = v;
          } else {
            tabLists[k] = v;
          }
        }
      });
    }

    let rows: ComplaintRecord[] = [];
    if (Array.isArray(root)) {
      rows = root;
    } else if (Array.isArray(root?.complaints)) {
      rows = root.complaints;
    } else if (Array.isArray(root?.rows)) {
      rows = root.rows;
    } else if (Array.isArray(root?.list)) {
      rows = root.list;
    } else if (Array.isArray(tabLists.open) || Array.isArray(tabLists.closed)) {
      const openArr = Array.isArray(tabLists.open) ? tabLists.open : [];
      const closedArr = Array.isArray(tabLists.closed) ? tabLists.closed : [];
      rows = [...openArr, ...closedArr];
    } else {
      rows = Object.values(tabLists).flat();
    }

    const summary: Record<string, any> =
      root?.detail || root?.summary || root?.counts || {};

<<<<<<< HEAD
    // Normalize common Kusum / OnGrid / SWP / SHL root count keys into summary
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      if (root.total_complaint !== undefined) summary.total_complaint = root.total_complaint;
      else if (root.total_swp_com !== undefined) summary.total_complaint = root.total_swp_com;
      else if (root.total_shl_com !== undefined) summary.total_complaint = root.total_shl_com;

      if (root.open_complaint !== undefined) summary.open_complaint = root.open_complaint;
      else if (root.swp_com_open !== undefined) summary.open_complaint = root.swp_com_open;
      else if (root.shl_com_open !== undefined) summary.open_complaint = root.shl_com_open;

      if (root.close_complaint !== undefined) summary.close_complaint = root.close_complaint;
      else if (root.swp_com_close !== undefined) summary.close_complaint = root.swp_com_close;
      else if (root.shl_com_close !== undefined) summary.close_complaint = root.shl_com_close;

      if (root.state !== undefined) summary.state = root.state;
=======
<<<<<<< HEAD
    // Normalize common Kusum / OnGrid / SWP / SHL root count keys into summary
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      if (root.total_complaint !== undefined) summary.total_complaint = root.total_complaint;
      else if (root.total_swp_com !== undefined) summary.total_complaint = root.total_swp_com;
      else if (root.total_shl_com !== undefined) summary.total_complaint = root.total_shl_com;

      if (root.open_complaint !== undefined) summary.open_complaint = root.open_complaint;
      else if (root.swp_com_open !== undefined) summary.open_complaint = root.swp_com_open;
      else if (root.shl_com_open !== undefined) summary.open_complaint = root.shl_com_open;

      if (root.close_complaint !== undefined) summary.close_complaint = root.close_complaint;
      else if (root.swp_com_close !== undefined) summary.close_complaint = root.swp_com_close;
      else if (root.shl_com_close !== undefined) summary.close_complaint = root.shl_com_close;

      if (root.state !== undefined) summary.state = root.state;
=======
    // Normalize common Kusum / OnGrid root count keys into summary
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      ['total_complaint', 'open_complaint', 'close_complaint', 'state'].forEach((k) => {
        if (root[k] !== undefined) summary[k] = root[k];
      });
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    }

    const dynamicColumns = Array.isArray(root?.columns) ? root.columns : undefined;

    return {
      rows,
      tabLists,
      vendors,
      summary,
      breakdowns,
      dynamicColumns,
      isApiConfigured: true,
    };
  },

  async fetchCloseComplaint(
    endpoint: string | ((id: string) => string) | undefined,
    id: string | number
  ): Promise<{ complaint: ComplaintRecord; vendors: SelectOption[] } | null> {
    if (!endpoint) return null;
    const url =
      typeof endpoint === 'function'
        ? endpoint(String(id))
        : `${endpoint}${endpoint.includes('?') ? '&' : '?'}id=${encodeURIComponent(id)}`;
    const res = await apiRequest<any>(url, { method: 'GET' });
    const root = unwrapApiData(res);
    return {
<<<<<<< HEAD
      complaint: root?.complaint || root?.$complaint || root?.record || root?.details || root || {},
      vendors: normalizeOptions(root?.vendors || root?.vendor || root?.vendor_list || root?.vendors_list || []),
=======
<<<<<<< HEAD
      complaint: root?.complaint || root?.$complaint || root?.record || root?.details || root || {},
      vendors: normalizeOptions(root?.vendors || root?.vendor || root?.vendor_list || root?.vendors_list || []),
=======
<<<<<<< HEAD
      complaint: root?.complaint || root?.$complaint || root?.record || root?.details || root || {},
      vendors: normalizeOptions(root?.vendors || root?.vendor || root?.vendor_list || root?.vendors_list || []),
=======
      complaint: root?.complaint || root || {},
      vendors: normalizeOptions(root?.vendors || root?.vendor || []),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    };
  },

  async submitAction(
    endpoint: string | undefined,
    payload: FormData | Record<string, any>
  ): Promise<{ success: boolean; message: string; data?: any }> {
    if (!endpoint) {
      return {
        success: false,
        message: 'Action API endpoint is not configured for this complaint module yet.',
      };
    }
    const isFd = payload instanceof FormData;
    const res = await apiRequest<any>(endpoint, {
      method: 'POST',
      body: isFd ? payload : JSON.stringify(payload),
    });
    const ok = res?.success !== false && res?.status !== false;
    return {
      success: ok,
<<<<<<< HEAD
      message: ok ? res?.message || 'Updated successfully.' : extractApiError(res, 400),
=======
<<<<<<< HEAD
      message: ok ? res?.message || 'Updated successfully.' : extractApiError(res, 400),
=======
<<<<<<< HEAD
      message: ok ? res?.message || 'Updated successfully.' : extractApiError(res, 400),
=======
      message: res?.message || (ok ? 'Updated successfully.' : 'Action failed.'),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
      data: unwrapApiData(res),
    };
  },

  async deleteRecord(
    endpoint: string | ((id: string) => string) | undefined,
    id: string | number
  ): Promise<{ success: boolean; message: string }> {
    if (!endpoint) {
      return { success: false, message: 'Delete API endpoint is not configured yet.' };
    }
    const url =
      typeof endpoint === 'function'
        ? endpoint(String(id))
        : `${endpoint}${endpoint.includes('?') ? '&' : '?'}id=${encodeURIComponent(id)}`;
    const res = await apiRequest<any>(url, { method: 'DELETE' });
    const ok = res?.success !== false && res?.status !== false;
    return {
      success: ok,
      message: res?.message || (ok ? 'Record deleted successfully.' : 'Failed to delete record.'),
    };
  },

  async fetchMainDashboard(): Promise<{ counts: Record<string, number>; message?: string }> {
    const res = await apiRequest<any>(COMPLAINT_MAIN_DASHBOARD_API, { method: 'GET' });
    const raw = unwrapApiData(res);
    const counts: Record<string, number> = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        const n = Number(v);
        counts[k] = Number.isFinite(n) ? n : 0;
      }
    }
    return {
      counts,
      message: res?.message ? String(res.message) : undefined,
    };
  },
};
