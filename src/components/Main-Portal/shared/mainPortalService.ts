import { authService } from '../../../services/authService';
import { MAIN_PORTAL_API_BASE_URL, MAIN_PORTAL_MEDIA_ROOT } from '../Main_Portal_APIS';
import type { MainPortalRecord, SelectOption } from './mainPortalTypes';

export function resolveMainPortalUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${MAIN_PORTAL_API_BASE_URL}${clean}`;
}

export function resolveMainPortalMediaUrl(path?: string | null): string {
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
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\/+/, '');
  return `${MAIN_PORTAL_MEDIA_ROOT}/${clean}`;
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
    throw new Error(extractApiError(payload, res.status));
  }

  if (payload && (payload.success === false || payload.status === false) && !payload.data) {
    throw new Error(extractApiError(payload, res.status));
  }

  return (payload ?? {}) as T;
}

export function extractArray(raw: any): MainPortalRecord[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  const candidates = [
    raw.data?.data,
    raw.data?.ssl,
    raw.data?.shl,
    raw.data?.swp,
    raw.data?.rows,
    raw.data?.records,
    raw.data?.items,
    raw.data?.list,
    raw.data?.sites,
    raw.data,
    raw.ssl,
    raw.shl,
    raw.swp,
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
  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (
        Array.isArray(v) &&
        ![
          'districtwise',
          'vendorswise',
          'vendorwise',
          'phasewise',
          'volumes',
          'vendors',
          'vendor_today_installation',
          'vendor_installation_month',
          'monthly_installations',
          'monthly_trend',
          'errors',
        ].includes(k)
      ) {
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

export function normalizeOptions(raw: any): SelectOption[] {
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
          item.value ?? item.id ?? item.code ?? item.slug ?? item.name ?? item.label ?? '';
        const label =
          item.label ?? item.name ?? item.title ?? item.district ?? item.block ?? String(value);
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
        notice: err?.message || 'Waiting for backend API response.',
      };
    }
  },

  async fetchList(endpoint?: string): Promise<{
    summary: Record<string, any>;
    rows: MainPortalRecord[];
    raw: any;
    apiConnected: boolean;
    notice?: string;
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
        notice: err?.message || 'Waiting for backend API response.',
      };
    }
  },

  async fetchFormInit(endpoint?: string): Promise<{
    data: Record<string, any>;
    apiConnected: boolean;
  }> {
    if (!endpoint) return { data: {}, apiConnected: false };
    try {
      const res = await apiRequest(endpoint, { method: 'GET' });
      return { data: res?.data ?? res ?? {}, apiConnected: true };
    } catch {
      return { data: {}, apiConnected: false };
    }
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
      phaseStatusView?: (status: string, phase: string) => string;
      vendorStatusView?: (status: string, vendor: string) => string;
    },
    params: { status: string; mode?: 'district' | 'vendor' | 'phase' | null; value?: string; volume?: string }
  ): Promise<{
    rows: MainPortalRecord[];
    summary?: Record<string, any>;
    apiConnected: boolean;
    notice?: string;
    usedFallbackList?: boolean;
  }> {
    const backendStatus = (params.status || 'total').replace(/_/g, '-');
    const derivedBase = apis.list
      ? apis.list.replace(/\/(view-data|view-srt-data|view)\/?$/i, '')
      : apis.dashboard
      ? apis.dashboard.replace(/\/dashboard\/?$/i, '')
      : '';

    let primaryEndpoint = '';
    if (params.mode === 'vendor' && params.value) {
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
    } else if (params.mode === 'district' && params.value) {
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

    if (primaryEndpoint && params.volume && params.volume !== 'all') {
      primaryEndpoint += `${primaryEndpoint.includes('?') ? '&' : '?'}volume=${encodeURIComponent(params.volume)}`;
    }

    if (primaryEndpoint) {
      try {
        const res = await apiRequest(primaryEndpoint, { method: 'GET' });
        return { rows: extractArray(res), summary: extractSummary(res), apiConnected: true };
      } catch {
        // Fallback cleanly to list endpoint with status/mode query params if dedicated drilldown endpoint is not exposed yet
      }
    }

    if (apis.list) {
      const qs = new URLSearchParams();
      if (backendStatus) qs.set('status', backendStatus);
      if (params.volume && params.volume !== 'all') qs.set('volume', params.volume);
      if (params.mode && params.value) {
        qs.set('mode', params.mode);
        qs.set('value', params.value);
      }
      const listUrl = `${apis.list}${apis.list.includes('?') ? '&' : '?'}${qs.toString()}`;
      try {
        const res = await apiRequest(listUrl, { method: 'GET' });
        return { rows: extractArray(res), summary: extractSummary(res), apiConnected: true, usedFallbackList: true };
      } catch (err: any) {
        return {
          rows: [],
          apiConnected: false,
          notice: err?.message || 'Waiting for backend API response.',
        };
      }
    }

    return { rows: [], apiConnected: false, notice: 'Status View API endpoint not configured yet.' };
  },
};
