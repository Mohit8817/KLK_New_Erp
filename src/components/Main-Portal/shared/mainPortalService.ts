import { authService } from '../../../services/authService';
import { MAIN_PORTAL_API_BASE_URL, MAIN_PORTAL_MEDIA_ROOT } from '../Main_Portal_APIS';
import type { MainPortalRecord, SelectOption } from './mainPortalTypes';

export function resolveMainPortalUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (clean === '/api' || clean.startsWith('/api/')) {
    return `${MAIN_PORTAL_MEDIA_ROOT}${clean}`;
  }
  return `${MAIN_PORTAL_API_BASE_URL}${clean}`;
}

const MAIN_PORTAL_R2_BASE = (
  (import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ||
  'https://pub-21d2019fecbe4a96a88c93b2f091317a.r2.dev'
).replace(/\/+$/, '');

export function resolveMainPortalMediaCandidates(path?: string | null): string[] {
  if (!path) return [];
  const trimmed = String(path).trim().replace(/\\/g, '/').replace(/^uploa\s+ds\//i, 'uploads/');
  if (
    !trimmed ||
    trimmed === '—' ||
    trimmed.toLowerCase() === 'null' ||
    trimmed.toLowerCase() === 'undefined'
  ) {
    return [];
  }
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return [trimmed];
  }
  if (trimmed.startsWith('r2:')) {
    const key = trimmed.slice(3).replace(/^\/+/, '');
    const list: string[] = [];
    if (MAIN_PORTAL_R2_BASE) list.push(`${MAIN_PORTAL_R2_BASE}/${key}`);
    list.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/${key}`);
    list.push(`${MAIN_PORTAL_MEDIA_ROOT}/${key}`);
    return Array.from(new Set(list));
  }
  const clean = trimmed.replace(/^\/+/, '');
  const filename = clean.split('/').pop() || clean;
  const candidates: string[] = [
    `${MAIN_PORTAL_MEDIA_ROOT}/${clean}`,
    `${MAIN_PORTAL_MEDIA_ROOT}/public/${clean}`,
  ];
  if (!clean.startsWith('uploads/') && !clean.startsWith('storage/') && !clean.startsWith('upload_images/')) {
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/${clean}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/upload_images/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/image/karnatakaswp/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/karnataka/swp/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/karnataka/swp/survey/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/karnataka/installation/swp/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/karnataka/swp/installation/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/karnatakaswp/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/uploads/jammussl/${filename}`);
    candidates.push(`${MAIN_PORTAL_MEDIA_ROOT}/upload_images/biharssl/${filename}`);
  }
  if (MAIN_PORTAL_R2_BASE) {
    candidates.push(`${MAIN_PORTAL_R2_BASE}/${clean}`);
    candidates.push(`${MAIN_PORTAL_R2_BASE}/${filename}`);
    candidates.push(`${MAIN_PORTAL_R2_BASE}/uploads/${clean}`);
  }
  return Array.from(new Set(candidates));
}

export function resolveMainPortalMediaUrl(path?: string | null): string {
  const list = resolveMainPortalMediaCandidates(path);
  return list[0] || '';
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
  const details: string[] = [];
  if (payload?.errors && typeof payload.errors === 'object') {
    const msgs = Object.values(payload.errors)
      .flat()
      .map((m) => String(m))
      .filter(Boolean);
    if (msgs.length > 0) details.push(...msgs);
  }
  if (statusCode === 401 && !payload?.message && !payload?.error) {
    return 'Session expired or unauthorized (401). Please log in again.';
  }
  if (details.length > 0) {
    return payload?.message && String(payload.message).toLowerCase() !== 'validation error'
      ? `${payload.message}: ${details.join(' | ')}`
      : details.join(' | ');
  }
  if (payload?.message) return String(payload.message);
  if (payload?.error) return String(payload.error);
  return `Request failed (${statusCode})`;
}

async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = resolveMainPortalUrl(endpoint);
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
    const err = new Error(extractApiError(payload, res.status)) as Error & {
      status?: number;
      errors?: Record<string, string[]>;
    };
    err.status = res.status;
    err.errors = payload?.errors;
    throw err;
  }

  if (payload && (payload.success === false || payload.status === false) && !payload.data) {
    const err = new Error(extractApiError(payload, res.status)) as Error & {
      status?: number;
      errors?: Record<string, string[]>;
    };
    err.status = res.status;
    err.errors = payload?.errors;
    throw err;
  }

  return (payload ?? {}) as T;
}

const SUMMARY_ARRAY_KEYS = [
  'districtwise',
  'divisionwise',
  'districts',
  'vendorswise',
  'vendorwise',
  'vendors',
  'phasewise',
  'phases',
  'phase',
  'lotwise',
  'volumewise',
  'volumes',
  'vol',
  'vendor_today_installation',
  'vendor_installation_month',
  'monthly_installations',
    'billing',
  'paymentTransactions',
  'vendorPayments',
  'monthly_trend',
  'matched_tasks',
  'errors',
];

export function extractArray(raw: any): MainPortalRecord[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  const candidates = [
    raw.data?.srts?.data,
    raw.srts?.data,
    raw.data?.srts,
    raw.srts,
    raw.data?.amcs,
    raw.amcs,
    raw.data?.event,
    raw.event,
    raw.data?.visits,
    raw.visits,
    raw.data?.invoices,
    raw.invoices,
    raw.data?.ulas,
    raw.ulas,
    raw.data?.surveys,
    raw.surveys,
    raw.data?.product,
    raw.product,
    raw.data?.orders,
    raw.orders,
    raw.data?.complaints,
    raw.complaints,
    raw.data?.query,
    raw.data?.report,
    raw.report,
    raw.data?.tasks,
    raw.tasks,
    raw.data?.payments,
    raw.payments,
    raw.data?.ssl?.data,
    raw.ssl?.data,
    raw.data?.shl?.data,
    raw.shl?.data,
    raw.data?.swp?.data,
    raw.swp?.data,
    raw.data?.treda?.data,
    raw.treda?.data,
    raw.data?.on?.data,
    raw.on?.data,
    raw.data?.off?.data,
    raw.off?.data,
    raw.data?.power?.data,
    raw.power?.data,
    raw.data?.power,
    raw.power,
    raw.data?.data,
    raw.data?.ssl,
    raw.data?.shl,
    raw.data?.swp,
    raw.data?.kashmirs,
    raw.data?.kashmir,
    raw.data?.treda,
    raw.data?.rows,
    raw.data?.records,
    raw.data?.items,
    raw.data?.list,
    raw.data?.sites,
    raw.data?.site,
    raw.data?.districts,
    raw.data,
    raw.ssl,
    raw.shl,
    raw.swp,
    raw.treda,
    raw.rows,
    raw.records,
    raw.items,
    raw.list,
    raw.results,
    raw.sites,
    raw.installations,
    raw.jammusrt70mw,
    raw.kashmirsrt70mw,
  ];
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
    for (const [k, v] of Object.entries(raw.data)) {
      if (Array.isArray(v) && !SUMMARY_ARRAY_KEYS.includes(k)) {
        return v as MainPortalRecord[];
      }
    }
  }
  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (Array.isArray(v) && !SUMMARY_ARRAY_KEYS.includes(k)) {
        return v as MainPortalRecord[];
      }
    }
  }
  return [];
}

export function extractSummary(raw: any): Record<string, any> {
  if (!raw || typeof raw !== 'object') return {};
  return (
    raw.summary ||
    raw.counts ||
    raw.stats ||
    raw.data?.summary ||
    raw.data?.counts ||
    raw.data?.stats ||
    (raw.data && !Array.isArray(raw.data) && typeof raw.data === 'object' ? raw.data : {}) ||
    raw
  );
}

export function normalizeOptions(
  raw: any,
  valueKey?: string,
  labelKey?: string
): SelectOption[] {
  const arr = Array.isArray(raw) ? raw : extractArray(raw);
  return arr
    .map((item: any) => {
      if (item === null || item === undefined) return null;
      if (typeof item === 'string' || typeof item === 'number') {
        const s = String(item);
        return { value: s, label: s };
      }
      if (typeof item === 'object') {
        const value =
          (valueKey ? item[valueKey] : undefined) ??
          item.value ??
          item.id ??
          item.code ??
          item.slug ??
          item.name ??
          item.label ??
          item.volume ??
          item.district ??
          item.warehouse ??
          item.site_name ??
          '';
        const label =
          (labelKey ? item[labelKey] : undefined) ??
          item.label ??
          item.name ??
          item.title ??
          item.warehouse ??
          item.site_name ??
          item.district ??
          item.block ??
          item.volume ??
          String(value);
        if (!value && !label) return null;
        return { value: String(value), label: String(label), meta: item };
      }
      return null;
    })
    .filter(Boolean) as SelectOption[];
}

export const mainPortalService = {
  async fetchDashboard(endpoint?: string): Promise<{
    summary: Record<string, any>;
    rows: MainPortalRecord[];
    apiConnected: boolean;
    notice?: string;
    errorStatus?: number;
  }> {
    if (!endpoint) {
      return { summary: {}, rows: [], apiConnected: false, notice: 'API endpoint not configured yet.' };
    }
    try {
      const res = await apiRequest(endpoint, { method: 'GET' });
      return {
        summary: extractSummary(res),
        rows: extractArray(res),
        apiConnected: true,
      };
    } catch (err: any) {
      return {
        summary: {},
        rows: [],
        apiConnected: false,
        notice: err?.message || 'Unable to fetch dashboard data from backend.',
        errorStatus: err?.status,
      };
    }
  },

  async fetchList(endpoint?: string): Promise<{
    summary: Record<string, any>;
    rows: MainPortalRecord[];
    raw: any;
    apiConnected: boolean;
    notice?: string;
    errorStatus?: number;
  }> {
    if (!endpoint) {
      return {
        summary: {},
        rows: [],
        raw: null,
        apiConnected: false,
        notice: 'API endpoint not configured yet.',
      };
    }
    try {
      const res = await apiRequest(endpoint, { method: 'GET' });
      return {
        summary: extractSummary(res),
        rows: extractArray(res),
        raw: res,
        apiConnected: true,
      };
    } catch (err: any) {
      return {
        summary: {},
        rows: [],
        raw: null,
        apiConnected: false,
        notice: err?.message || 'Unable to fetch records from backend.',
        errorStatus: err?.status,
      };
    }
  },

  async fetchFormInit(
    endpoint?: string,
    method: 'GET' | 'POST' = 'GET'
  ): Promise<{
    data: Record<string, any>;
    apiConnected: boolean;
    notice?: string;
    errorStatus?: number;
  }> {
    if (!endpoint) return { data: {}, apiConnected: false };
    try {
      const res = await apiRequest(endpoint, { method });
      return { data: res?.data ?? res ?? {}, apiConnected: true };
    } catch (err: any) {
      return {
        data: {},
        apiConnected: false,
        notice: err?.message || 'Failed to load form record.',
        errorStatus: err?.status,
      };
    }
  },

  async fetchRaw(endpoint: string, options: RequestInit = {}): Promise<any> {
    return apiRequest(endpoint, options);
  },

  async fetchBlob(endpoint: string): Promise<{ blob: Blob; filename?: string }> {
    const url = resolveMainPortalUrl(endpoint);
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: buildAuthHeaders(true),
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const err = new Error(extractApiError(errJson, res.status)) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^";\n]+)"?/i);
    return { blob, filename: match?.[1] };
  },

  async downloadFile(endpoint: string, fallbackFilename: string): Promise<void> {
    const { blob, filename } = await this.fetchBlob(endpoint);
    const objUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objUrl;
    link.download = filename || fallbackFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objUrl);
  },

  async openPdfInNewTab(endpoint: string): Promise<void> {
    const { blob } = await this.fetchBlob(endpoint);
    const pdfBlob = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
    const objUrl = URL.createObjectURL(pdfBlob);
    const win = window.open(objUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = 'billing-document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setTimeout(() => URL.revokeObjectURL(objUrl), 60000);
  },

  async fetchRecord(endpoint?: string): Promise<MainPortalRecord | null> {
    if (!endpoint) return null;
    const res = await apiRequest(endpoint, { method: 'GET' });
    return res?.data ?? res?.record ?? res ?? null;
  },

  async fetchOptions(endpoint: string): Promise<SelectOption[]> {
    const res = await apiRequest(endpoint, { method: 'GET' });
    return normalizeOptions(res);
  },

  async submitForm(
    endpoint: string,
    payload: FormData | Record<string, any>,
    method: 'POST' | 'PATCH' = 'POST'
  ): Promise<any> {
    const isFormData = payload instanceof FormData;
    if (isFormData && method === 'PATCH') {
      if (!payload.has('_method')) payload.append('_method', 'PATCH');
      return apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });
    }
    return apiRequest(endpoint, {
      method,
      body: isFormData ? payload : JSON.stringify(payload),
    });
  },

  async deleteRecord(endpoint: string): Promise<any> {
    return apiRequest(endpoint, { method: 'DELETE' });
  },

  async fetchStatusView(
    apis: {
      dashboard?: string;
      list?: string;
      statusView?: (status: string) => string;
      districtStatusView?: (status: string, district: string) => string;
      blockStatusView?: (status: string, block: string) => string;
      phaseStatusView?: (status: string, phase: string) => string;
      vendorStatusView?: (status: string, vendor: string) => string;
      lookups?: Record<string, (params: Record<string, any>) => string>;
    },
    params: { status: string; mode?: 'district' | 'block' | 'vendor' | 'phase' | 'lot' | 'division' | 'volume' | 'project' | 'wono' | null; value?: string; volume?: string }
  ): Promise<{
    rows: MainPortalRecord[];
    summary?: Record<string, any>;
    apiConnected: boolean;
    notice?: string;
    errorStatus?: number;
    usedFallbackList?: boolean;
  }> {
    const rawStatusStr = (params.status || 'total').trim();
    const backendStatus = rawStatusStr === 'ncheck_received_status' ? rawStatusStr : rawStatusStr.replace(/_/g, '-');
    const derivedBase = apis.list
      ? apis.list.replace(/\/(view-data|view-srt-data|view)\/?$/i, '')
      : apis.dashboard
      ? apis.dashboard.replace(/\/dashboard\/?$/i, '')
      : '';

    const isFlatListOnlyApi = derivedBase.endsWith('/tripura/treda');
    let primaryEndpoint = '';
    if (isFlatListOnlyApi) {
      primaryEndpoint = '';
    } else if (params.mode === 'vendor' && params.value) {
      primaryEndpoint = apis.vendorStatusView
        ? apis.vendorStatusView(backendStatus, params.value)
        : derivedBase
        ? `${derivedBase}/vendorwise-data/${encodeURIComponent(backendStatus)}/${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'phase' && params.value) {
      primaryEndpoint = apis.phaseStatusView
        ? apis.phaseStatusView(backendStatus, params.value)
        : derivedBase
        ? `${derivedBase}/phasewise?status=${encodeURIComponent(backendStatus)}&phase=${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'lot' && params.value) {
      primaryEndpoint = apis.lookups?.lotwise
        ? apis.lookups.lotwise({ status: backendStatus, lot: params.value })
        : derivedBase
        ? `${derivedBase}/lotwise?status=${encodeURIComponent(backendStatus)}&lot=${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'wono' && params.value) {
      primaryEndpoint = apis.lookups?.wonowise
        ? apis.lookups.wonowise({ status: backendStatus, wo_no: params.value, wono: params.value })
        : derivedBase
        ? `${derivedBase}/wonowise?status=${encodeURIComponent(backendStatus)}&wo_no=${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'project' && params.value) {
      primaryEndpoint = apis.lookups?.projectwise
        ? apis.lookups.projectwise({ status: backendStatus, project_name: params.value, project: params.value })
        : derivedBase
        ? `${derivedBase}/projectwise?status=${encodeURIComponent(backendStatus)}&project_name=${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'volume' && params.value) {
      primaryEndpoint = apis.lookups?.volumewise
        ? apis.lookups.volumewise({ status: backendStatus, volume: params.value })
        : derivedBase
        ? `${derivedBase}/volumewise?status=${encodeURIComponent(backendStatus)}&volume=${encodeURIComponent(params.value)}`
        : '';
    } else if (params.mode === 'block' && params.value) {
      primaryEndpoint = apis.blockStatusView
        ? apis.blockStatusView(backendStatus, params.value)
        : derivedBase
        ? `${derivedBase}/blockwise?status=${encodeURIComponent(backendStatus)}&block=${encodeURIComponent(params.value)}`
        : '';
    } else if ((params.mode === 'district' || params.mode === 'division') && params.value) {
      primaryEndpoint = apis.districtStatusView
        ? apis.districtStatusView(backendStatus, params.value)
        : derivedBase
        ? `${derivedBase}/districtwise-data/${encodeURIComponent(backendStatus)}/${encodeURIComponent(params.value)}`
        : '';
    } else {
      primaryEndpoint = apis.statusView
        ? apis.statusView(backendStatus)
        : derivedBase
        ? `${derivedBase}/view-dashboard/${encodeURIComponent(backendStatus)}`
        : '';
    }

    if (primaryEndpoint && params.mode !== 'volume' && params.volume && params.volume !== 'all') {
      primaryEndpoint += `${primaryEndpoint.includes('?') ? '&' : '?'}volume=${encodeURIComponent(params.volume)}`;
    }

    let primaryError: any = null;
    if (primaryEndpoint) {
      try {
        const res = await apiRequest(primaryEndpoint, { method: 'GET' });
        return { rows: extractArray(res), summary: extractSummary(res), apiConnected: true };
      } catch (err: any) {
        primaryError = err;
        // If authentication failed, do not mask with fallback
        if (err?.status === 401 || err?.status === 403) {
          return {
            rows: [],
            apiConnected: false,
            notice: err?.message || 'Unauthorized access.',
            errorStatus: err?.status,
          };
        }
      }
    }

    if (apis.list) {
      const [baseList, existingQuery = ''] = apis.list.split('?');
      const qs = new URLSearchParams(existingQuery);
      if (backendStatus) qs.set('status', backendStatus);
      if (params.volume && params.volume !== 'all') qs.set('volume', params.volume);
      if (params.mode && params.value) {
        qs.set('mode', params.mode);
        qs.set('value', params.value);
      }
      const listUrl = `${baseList}?${qs.toString()}`;
      try {
        const res = await apiRequest(listUrl, { method: 'GET' });
        return { rows: extractArray(res), summary: extractSummary(res), apiConnected: true, usedFallbackList: true };
      } catch (err: any) {
        return {
          rows: [],
          apiConnected: false,
          notice: err?.message || primaryError?.message || 'Unable to fetch status view data from backend.',
          errorStatus: err?.status ?? primaryError?.status,
        };
      }
    }

    return {
      rows: [],
      apiConnected: false,
      notice: primaryError?.message || 'Status View API endpoint not configured yet.',
      errorStatus: primaryError?.status,
    };
  },
};
