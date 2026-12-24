/**
 * DLE (Digital Light & Energy) Service
 *
 * Central API Client for DLE endpoints hosted on
 * https://klkdle.klkventures.cloud
 */

import { authService } from '../../../services/authService';
import {
  cachedDleRequest,
  DLE_CACHE_KEYS,
  invalidateDleCache,
  peekDleCache,
  type CachedRequestOptions,
} from './dleCache';

export const DLE_BASE_URL = (
  import.meta.env.VITE_DLE_API_BASE_URL ?? ''
).replace(/\/+$/, '');


export const APPROVAL_APPROVED = 1;
 
/** Backend `status` values for POST /api/admin/approval/status */
export const APPROVAL_PENDING = 0;
export const APPROVAL_REJECTED = 2;

export const DLE_ENDPOINTS = {
  // Bihar ULA
  BIHAR_ULA_LIST: `${DLE_BASE_URL}/api/bihar/ula/list`,
  BIHAR_ULA_DETAIL: (id: string | number) =>
    `${DLE_BASE_URL}/api/bihar/ula/${id}`,
  BIHAR_ULA_DOWNLOAD_IMAGES: (id: string | number) =>
    `${DLE_BASE_URL}/api/bihar/ula/${id}/download-images`,

  // Bihar ULA Inspection
  BIHAR_ULA_INSPECTION_LIST: `${DLE_BASE_URL}/api/bihar/ula/inspection/list`,
  BIHAR_ULA_INSPECTION_SITE: `${DLE_BASE_URL}/api/bihar/ula/inspection/site`,
  BIHAR_ULA_INSPECTION_DETAIL: (id: string | number) =>
    `${DLE_BASE_URL}/api/bihar/ula/inspection/${id}`,
  BIHAR_ULA_INSPECTION_STORE: `${DLE_BASE_URL}/api/bihar/ula/inspection/store`,
  BIHAR_ULA_INSPECTION_APPROVAL_STATUS: `${DLE_BASE_URL}/api/bihar/ula/inspection/approval/status`,
  BIHAR_ULA_INSPECTION_APPROVAL_BY_ID: (id: string | number) =>
    `${DLE_BASE_URL}/api/bihar/ula/inspection/${id}/approval`,

  // Admin Management
  ADMIN_USERS: `${DLE_BASE_URL}/api/admin/users`,
  ADMIN_APPROVAL_STATUS: `${DLE_BASE_URL}/api/admin/approval/status`,
  ADMIN_APPROVE_BY_ID: (id: string | number) =>
    `${DLE_BASE_URL}/api/admin/approve/${id}`,

  // UP AMC
  UP_AMC_LIGHT_LIST: `${DLE_BASE_URL}/api/up/amc/light/list`,
  // GET /api/light-amc/get?region=up  (region zaroori hai)
  UP_AMC_LIGHT_GET: `${DLE_BASE_URL}/api/light-amc/get`,

  // Bihar AMC
  BIHAR_AMC_LIGHT_LIST: `${DLE_BASE_URL}/api/bihar/amc/light/list`,
  // GET /api/light-amc/get?region=bihar  (region zaroori hai)
  BIHAR_AMC_LIGHT_GET: `${DLE_BASE_URL}/api/light-amc/get`,

  // AMC approval (Bihar / UP) — SSL AMC documents
  BIHAR_AMC_APPROVAL_STATUS: `${DLE_BASE_URL}/api/bihar/ssl-amc/approval/status`,
  UP_AMC_APPROVAL_STATUS: `${DLE_BASE_URL}/api/up/ssl-amc/approval/status`,

  // AMC LIGHT approval (Bihar / UP) — survey light records
  UP_AMC_LIGHT_APPROVAL_STATUS: `${DLE_BASE_URL}/api/up/amc/light/approval/status`,
  BIHAR_AMC_LIGHT_APPROVAL_STATUS: `${DLE_BASE_URL}/api/bihar/amc/light/approval/status`,
  UP_AMC_LIGHT_APPROVAL_LIST: `${DLE_BASE_URL}/api/up/amc/light/approval/list`,
  BIHAR_AMC_LIGHT_APPROVAL_LIST: `${DLE_BASE_URL}/api/bihar/amc/light/approval/list`,
  UP_AMC_LIGHT_APPROVAL_PENDING: `${DLE_BASE_URL}/api/up/amc/light/approval/pending`,
  BIHAR_AMC_LIGHT_APPROVAL_PENDING: `${DLE_BASE_URL}/api/bihar/amc/light/approval/pending`,
  DLE_DASHBOARD_INTEGRATION: `${DLE_BASE_URL}/api/portal/integration/dle-dashboard`,
  ATTENDANCE_INTEGRATION_LIST: `${DLE_BASE_URL}/api/attendance/integration/list`,

  // J&K SRT Survey
  JK_SRT_LIST: `${DLE_BASE_URL}/api/jk/srt/list`,
  JK_SRT_REPORT: `${DLE_BASE_URL}/api/jk/srt/report`,
  JK_SRT_SITES: `${DLE_BASE_URL}/api/jk/srt/sites`,
  JK_SRT_ASSIGNMENTS: `${DLE_BASE_URL}/api/jk/srt/assignments`,
  JK_SRT_ASSIGNEES: `${DLE_BASE_URL}/api/jk/srt/assignees`,
  JK_SRT_DETAIL: (id: string | number) => `${DLE_BASE_URL}/api/jk/srt/${id}`,
  JK_SRT_IMAGES: (id: string | number) => `${DLE_BASE_URL}/api/jk/srt/${id}/images`,
  JK_SRT_STORE: `${DLE_BASE_URL}/api/jk/srt/store`,
  JK_SRT_APPROVAL_STATUS: `${DLE_BASE_URL}/api/jk/srt/approval/status`,
  JK_SRT_APPROVAL_BY_ID: (id: string | number) => `${DLE_BASE_URL}/api/jk/srt/${id}/approval`,

  // J&K SRT Pre Survey
  JK_PRE_LIST: `${DLE_BASE_URL}/api/jk/pre/list`,
  JK_PRE_REPORT: `${DLE_BASE_URL}/api/jk/pre/report`,
  JK_PRE_SIGNATURE: `${DLE_BASE_URL}/api/jk/pre/signature`,
  JK_PRE_DETAIL: (id: string | number) => `${DLE_BASE_URL}/api/jk/pre/${id}`,
  JK_PRE_IMAGES: (id: string | number) => `${DLE_BASE_URL}/api/jk/pre/${id}/images`,
  JK_PRE_STORE: `${DLE_BASE_URL}/api/jk/pre/store`,
  JK_PRE_APPROVAL_STATUS: `${DLE_BASE_URL}/api/jk/pre/approval/status`,
  JK_PRE_APPROVAL_BY_ID: (id: string | number) => `${DLE_BASE_URL}/api/jk/pre/${id}/approval`,
};

export const getDleToken = (): string | null => {
  return (
    authService.getToken() ||
    localStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('klk_auth_token') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('klk_auth_token') ||
    null
  );
};

/**
 * NOTE: Token yahan nahi bheja jaata. Portal key/secret
 * (X-Portal-Api-Key / X-Portal-Api-Secret) Vite proxy lagata hai.
 */
export const getDleAuthHeaders = (
  extraHeaders?: Record<string, string>
): Record<string, string> => {
  const env = (import.meta as any).env || {};
  const apiKey = env.VITE_DLE_API_KEY || env.DLE_API_KEY;
  const apiSecret = env.VITE_DLE_API_SECRET || env.DLE_API_SECRET;

  return {
    Accept: 'application/json',
    ...(apiKey ? { 'X-Portal-Api-Key': apiKey } : {}),
    ...(apiSecret ? { 'X-Portal-Api-Secret': apiSecret } : {}),
    ...(extraHeaders || {}),
  };
};

/**
 * Handles:
 * []
 * { data: [] }
 * { users: [] }
 * { data: { users: [] } }
 */
export const extractList = (res: any): any[] => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.inspections)) return res.inspections;
  if (Array.isArray(res?.users)) return res.users;
  if (Array.isArray(res?.rows)) return res.rows;
  if (Array.isArray(res?.records)) return res.records;
  if (Array.isArray(res?.list)) return res.list;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data?.inspections)) return res.data.inspections;
  if (Array.isArray(res?.data?.users)) return res.data.users;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.rows)) return res.data.rows;
  if (Array.isArray(res?.data?.list)) return res.data.list;
  if (Array.isArray(res?.data?.items)) return res.data.items;

  return [];
};

/* ─────────────────────────────────────────────────────────────
   Company filter
   Login user ki company_id (klkerp.com login se) ko
   admin/users ki company_id se match karta hai.
   ───────────────────────────────────────────────────────────── */

const normId = (v: any): string => String(v ?? '').trim().toLowerCase();

/**
 * admin/users record se company id nikalta hai.
 * Backend ke field name alag ho to yahin add kar do.
 */
export const getRecordCompanyId = (u: any): string =>
  normId(
    u?.company_id ??
      u?.companyId ??
      u?.company_code ??
      u?.company?.company_id ??
      u?.company?.id ??
      u?.site?.company_id ??
      u?.site?.companyId
  );

/**
 * Sirf wahi records jinki company_id login user ki company_id se match kare.
 * Login user ki company_id nahi hai (vendor / missing) → empty list.
 */
export const filterByCompany = <T = any>(list: T[]): T[] => {
  const mine = normId(authService.getCompanyId());

  return list.filter((u) => {
    const rec = getRecordCompanyId(u);

    // company_id null / "" / "null" → hamesha show
    if (!rec || rec === 'null' || rec === 'undefined') return true;

    // same company → show
    return !!mine && rec === mine;
  });
};

/** Logged-in user ki company_id (khaali ho to '') — original case me, approve/reject payload ke liye */
export const getLoginCompanyId = (): string =>
  String(authService.getCompanyId() ?? '').trim();

/**
 * STRICT: sirf wahi records jinki company_id login user ki company_id ke barabar ho.
 * Record ki company_id null/khaali ho → HIDE.
 * Login user ki company_id na ho → empty list.
 */
export const filterByCompanyStrict = <T = any>(list: T[]): T[] => {
  const mine = normId(authService.getCompanyId());

  if (!mine) return [];

  return list.filter((u) => {
    const rec = getRecordCompanyId(u);

    if (!rec || rec === 'null' || rec === 'undefined') return false;

    return rec === mine;
  });
};


export const isApprovedUser = (u: any): boolean =>
  Number(u?.approval_status) === APPROVAL_APPROVED;

/** Sirf approved users (approval_status === 1) */
export const filterApproved = <T = any>(list: T[]): T[] =>
  list.filter(isApprovedUser);

/** Payload for POST /api/admin/approval/status (matches approveUserController) */
export interface UpdateApprovalPayload {
  /** User id */
  id: string | number;
  /** 0 = Pending, 1 = Approved, 2 = Rejected */
  status: number;
  /** Remark — mandatory for rejection */
  approval_remarks: string;
  /** Optional: company_id to save on the user while approving / rejecting */
  company_id?: string | number;
}

/** Payload for POST /api/{bihar|up}/ssl-amc/approval/status  &  /api/{bihar|up}/amc/light/approval/status */
export interface AmcApprovalPayload {
  /** AMC record id */
  id: string | number;
  /** 0 = Pending, 1 = Approved, 2 = Rejected */
  approval_status: number;
  /** Rejection par mandatory */
  approval_remarks?: string;
  approval_by?: string | number;
}

/** Query params for GET /api/{bihar|up}/amc/light/approval/list */
export interface AmcLightApprovalListParams {
  /** 0 pending, 1 approved, 2 rejected; khaali / 'all' = sab */
  approval_status?: number | 'all';
  /** 'all' (default) ya 'mine' (tab user_id zaroori) */
  scope?: 'all' | 'mine';
  user_id?: string | number;
  district?: string;
  block?: string;
  panchayat?: string;
  page?: number;
  limit?: number;
  [key: string]: string | number | undefined;
}

/** undefined / null / '' values hata kar query string banata hai */
const buildQuery = (params?: Record<string, unknown>): string => {
  if (!params) return '';

  const sp = new URLSearchParams();

  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    sp.append(k, String(v));
  });

  const s = sp.toString();

  return s ? `?${s}` : '';
};

export class DleService {
  /**
   * Helper request function with auto header and error resolution
   */
  private async request<T = any>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers = getDleAuthHeaders(
      options.headers as Record<string, string>
    );

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        let errorMsg = `API Error ${response.status}`;

        if (response.status === 401) {
          errorMsg =
            'API error 401 — login token missing or expired. Please verify your login credentials.';
        } else if (response.status === 403) {
          errorMsg =
            'API error 403 — access forbidden. Insufficient permissions for this DLE endpoint.';
        } else if (response.status === 404) {
          errorMsg = 'API error 404 — resource not found.';
        }

        try {
          const errData = await response.json();

          // Validation errors (e.g. { errors: { field: ['msg'] } })
          const detail = errData?.errors
            ? Object.values(errData.errors).flat().join(', ')
            : '';

          if (errData?.message) {
            errorMsg = errData.message;
          } else if (detail) {
            errorMsg = detail;
          }
        } catch {
          // Ignore non-JSON error responses
        }

        const err = new Error(errorMsg) as any;
        err.status = response.status;

        throw err;
      }

      const json = await response.json();

      return json;
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw err;
      }

      if (
        err.name === 'TypeError' &&
        err.message.includes('fetch')
      ) {
        const netErr = new Error(
          'Network Error: Unable to connect to DLE server. Please check your network connection.'
        ) as any;

        netErr.status = 0;

        throw netErr;
      }

      throw err;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     1. Bihar ULA Endpoints
     ───────────────────────────────────────────────────────────── */

  async getBiharUlaList(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.BIHAR_ULA_LIST,
      () =>
        this.request(DLE_ENDPOINTS.BIHAR_ULA_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getBiharUlaDetail(
    id: string | number,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.biharUlaDetail(id),
      () =>
        this.request(DLE_ENDPOINTS.BIHAR_ULA_DETAIL(id), {
          method: 'GET',
        }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, persist: false, ...options, signal }
    );
  }

  async downloadUlaImagesZip(
    id: string | number
  ): Promise<void> {
    const token = getDleToken();

    const url =
      DLE_ENDPOINTS.BIHAR_ULA_DOWNLOAD_IMAGES(id);

    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });

      if (!res.ok) {
        throw new Error(
          `Download failed with status ${res.status}`
        );
      }

      const blob = await res.blob();

      const blobUrl =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement('a');

      link.href = blobUrl;
      link.download =
        `bihar_ula_${id}_images.zip`;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.open(url, '_blank');
      throw err;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     1b. Bihar ULA Inspection Endpoints
     ───────────────────────────────────────────────────────────── */

  async getBiharUlaInspectionList(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.BIHAR_ULA_INSPECTION_LIST,
      () =>
        this.request(DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async lookupBiharUlaInspectionSite(
    params: { ca_no: string; inspection_date?: string },
    signal?: AbortSignal
  ) {
    const qs = buildQuery({
      ca_no: params.ca_no.trim(),
      inspection_date: params.inspection_date?.trim() || undefined,
    });
    return this.request(`${DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_SITE}${qs}`, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });
  }

  async getBiharUlaInspectionDetail(
    id: string | number,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.biharUlaInspectionDetail(id),
      () =>
        this.request(DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_DETAIL(id), {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, persist: false, ...options, signal }
    );
  }

  async storeBiharUlaInspection(formData: FormData, signal?: AbortSignal) {
    const res = await this.request(DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_STORE, {
      method: 'POST',
      body: formData,
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.BIHAR_ULA_INSPECTION_LIST,
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  async updateBiharUlaInspectionApproval(
    payload: {
      id: string | number;
      approval_status: number;
      approval_remarks?: string;
    },
    options?: { method?: 'PATCH' | 'POST'; useIdPath?: boolean },
    signal?: AbortSignal
  ) {
    const useIdPath = options?.useIdPath ?? true;
    const method = options?.method ?? (useIdPath ? 'PATCH' : 'POST');
    const url = useIdPath
      ? DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_APPROVAL_BY_ID(payload.id)
      : DLE_ENDPOINTS.BIHAR_ULA_INSPECTION_APPROVAL_STATUS;

    const body = {
      ...(useIdPath ? {} : { id: payload.id }),
      approval_status: payload.approval_status,
      approval_remarks: payload.approval_remarks ?? '',
    };

    const res = await this.request(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.BIHAR_ULA_INSPECTION_LIST,
      DLE_CACHE_KEYS.biharUlaInspectionDetail(payload.id),
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  /* ─────────────────────────────────────────────────────────────
     2. Admin Users & Approval Endpoints
     ───────────────────────────────────────────────────────────── */

  /**
   * Get DLE admin users (RAW response, bina company filter ke).
   *
   * State filtering is handled by the page because the same
   * API is used by both Bihar and Uttar Pradesh pages.
   *
   * cache: 'no-store' → approve/reject ke baad hamesha fresh list aaye,
   * browser purani (stale) list na de.
   */
  async getAdminUsers(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.ADMIN_USERS,
      () =>
        this.request(DLE_ENDPOINTS.ADMIN_USERS, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  /**
   * Get DLE admin users sirf login user ki company_id ke hisaab se.
   * Returns: filtered ARRAY (response object nahi).
   */
  async getCompanyAdminUsers(signal?: AbortSignal, options?: CachedRequestOptions): Promise<any[]> {
    const res = await this.getAdminUsers(signal, options);

    return filterByCompany(extractList(res));
  }

  /**
   * Approve / Reject / Pending a user.
   * Backend: POST /api/admin/approval/status
   * Body: { id, status (0|1|2), approval_remarks, company_id? }
   */
  async updateApprovalStatus(
    payload: UpdateApprovalPayload,
    signal?: AbortSignal
  ) {
    const res = await this.request(
      DLE_ENDPOINTS.ADMIN_APPROVAL_STATUS,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal,
      }
    );
    invalidateDleCache([DLE_CACHE_KEYS.ADMIN_USERS, DLE_CACHE_KEYS.DASHBOARD_INTEGRATION]);
    return res;
  }

  /**
   * EDIT an already processed user (Approved <-> Rejected).
   * Backend: PATCH /api/admin/approve/:id
   * Body: { status (0|1|2), approval_remarks, company_id? }  (id comes from the URL)
   */
  async editApproval(
    id: string | number,
    payload: Omit<UpdateApprovalPayload, 'id'>,
    signal?: AbortSignal
  ) {
    const res = await this.request(
      DLE_ENDPOINTS.ADMIN_APPROVE_BY_ID(id),
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal,
      }
    );
    invalidateDleCache([DLE_CACHE_KEYS.ADMIN_USERS, DLE_CACHE_KEYS.DASHBOARD_INTEGRATION]);
    return res;
  }

  /* ─────────────────────────────────────────────────────────────
     3. UP Field AMC Endpoints
     ───────────────────────────────────────────────────────────── */

  async getUpAmcLightList(
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.UP_AMC_LIGHT_LIST,
      () =>
        this.request(DLE_ENDPOINTS.UP_AMC_LIGHT_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  /**
   * UP AMC light survey records.
   * Backend: GET /api/light-amc/get?region=up
   * region default 'up' lagta hai (params me override ho sakta hai).
   */
  async getUpAmcLight(
    params?: Record<string, string | number>,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    const qs = buildQuery({
      region: 'up',
      company_id: getLoginCompanyId(),
      ...params,
    });
    return cachedDleRequest(
      DLE_CACHE_KEYS.upAmcLight(qs),
      () =>
        this.request(`${DLE_ENDPOINTS.UP_AMC_LIGHT_GET}${qs}`, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  /* ─────────────────────────────────────────────────────────────
     4. Bihar Field AMC Endpoints
     ───────────────────────────────────────────────────────────── */

  async getBiharAmcLightList(
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.BIHAR_AMC_LIGHT_LIST,
      () =>
        this.request(DLE_ENDPOINTS.BIHAR_AMC_LIGHT_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  /**
   * Bihar AMC light survey records.
   * Backend: GET /api/light-amc/get?region=bihar
   * region default 'bihar' lagta hai (params me override ho sakta hai).
   */
  async getBiharAmcLight(
    params?: Record<string, string | number>,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    const qs = buildQuery({
      region: 'bihar',
      company_id: getLoginCompanyId(),
      ...params,
    });
    return cachedDleRequest(
      DLE_CACHE_KEYS.biharAmcLight(qs),
      () =>
        this.request(`${DLE_ENDPOINTS.BIHAR_AMC_LIGHT_GET}${qs}`, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  /* ─────────────────────────────────────────────────────────────
     5. AMC Approval (Bihar / UP) — SSL AMC documents
     ───────────────────────────────────────────────────────────── */

  /**
   * Approve / Reject an SSL AMC document record.
   * Backend: POST /api/{bihar|up}/ssl-amc/approval/status
   * company_id login user se automatically jaata hai.
   */
  async updateAmcApproval(
    region: 'bihar' | 'up',
    payload: AmcApprovalPayload,
    signal?: AbortSignal
  ) {
    const url =
      region === 'up'
        ? DLE_ENDPOINTS.UP_AMC_APPROVAL_STATUS
        : DLE_ENDPOINTS.BIHAR_AMC_APPROVAL_STATUS;

    const res = await this.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        company_id: getLoginCompanyId(),
      }),
      signal,
    });
    invalidateDleCache([
      region === 'up' ? 'up-amc-light' : 'bihar-amc-light',
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  /* ─────────────────────────────────────────────────────────────
     6. AMC LIGHT Approval (Bihar / UP) — survey light records
     ───────────────────────────────────────────────────────────── */

  /**
   * AMC Light records approval ke saath (approval fields + image_*_url).
   * Backend: GET /api/{bihar|up}/amc/light/approval/list
   * Response: { success, meta, data: [...] }
   */
  async getAmcLightApprovalList(
    region: 'bihar' | 'up',
    params?: AmcLightApprovalListParams,
    signal?: AbortSignal
  ) {
    const base =
      region === 'up'
        ? DLE_ENDPOINTS.UP_AMC_LIGHT_APPROVAL_LIST
        : DLE_ENDPOINTS.BIHAR_AMC_LIGHT_APPROVAL_LIST;

    return this.request(`${base}${buildQuery(params)}`, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });
  }

  /**
   * Sirf pending (approval_status = 0) AMC Light records.
   * Backend: GET /api/{bihar|up}/amc/light/approval/pending
   */
  async getAmcLightApprovalPending(
    region: 'bihar' | 'up',
    params?: Omit<AmcLightApprovalListParams, 'approval_status'>,
    signal?: AbortSignal
  ) {
    const base =
      region === 'up'
        ? DLE_ENDPOINTS.UP_AMC_LIGHT_APPROVAL_PENDING
        : DLE_ENDPOINTS.BIHAR_AMC_LIGHT_APPROVAL_PENDING;

    return this.request(`${base}${buildQuery(params)}`, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });
  }

  /**
   * Approve / Reject an AMC LIGHT survey record.
   * Backend: POST /api/{bihar|up}/amc/light/approval/status
   * Body: { id, approval_status (0|1|2), approval_remarks, approval_by?, company_id }
   * Reject par approval_remarks mandatory.
   */
  async updateAmcLightApproval(
    region: 'bihar' | 'up',
    payload: AmcApprovalPayload,
    signal?: AbortSignal
  ) {
    const url =
      region === 'up'
        ? DLE_ENDPOINTS.UP_AMC_LIGHT_APPROVAL_STATUS
        : DLE_ENDPOINTS.BIHAR_AMC_LIGHT_APPROVAL_STATUS;

    const res = await this.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        company_id: getLoginCompanyId(),
      }),
      signal,
    });
    invalidateDleCache([
      region === 'up' ? 'up-amc-light' : 'bihar-amc-light',
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  /**
   * Get DLE Portal Integration Dashboard Summary Data
   * Backend: GET /api/portal/integration/dle-dashboard
   */
  async getDleDashboardIntegration(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
      () =>
        this.request(DLE_ENDPOINTS.DLE_DASHBOARD_INTEGRATION, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 5 * 60_000, ...options, signal }
    );
  }

  /**
   * Get Attendance Integration List
   * Backend: GET /api/attendance/integration/list
   */
  async getAttendanceList(
    params?: {
      user_id?: string | number;
      date_from?: string;
      date_to?: string;
      year?: string | number;
      month?: string | number;
    },
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    const qs = params ? buildQuery(params) : '';
    return cachedDleRequest(
      DLE_CACHE_KEYS.attendanceList(qs),
      () =>
        this.request(`${DLE_ENDPOINTS.ATTENDANCE_INTEGRATION_LIST}${qs}`, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 30_000, ttlMs: 5 * 60_000, ...options, signal }
    );
  }

  /** Synchronous cache snapshot helpers for 0ms initial page hydration */
  peekAdminUsers() {
    return peekDleCache<any>(DLE_CACHE_KEYS.ADMIN_USERS, 10 * 60_000);
  }
  peekDashboardIntegration() {
    return peekDleCache<any>(DLE_CACHE_KEYS.DASHBOARD_INTEGRATION, 5 * 60_000);
  }
  peekBiharUlaList() {
    return peekDleCache<any>(DLE_CACHE_KEYS.BIHAR_ULA_LIST, 10 * 60_000);
  }
  peekBiharUlaDetail(id: string | number) {
    const direct = peekDleCache<any>(DLE_CACHE_KEYS.biharUlaDetail(id), 10 * 60_000);
    if (direct) return direct;
    const listSnap = peekDleCache<any>(DLE_CACHE_KEYS.BIHAR_ULA_LIST, 10 * 60_000);
    if (!listSnap) return null;
    const list = extractList(listSnap.data);
    const match = list.find((r: any) => String(r?.id ?? r?._id) === String(id));
    return match ? { ...listSnap, data: match } : null;
  }
  peekBiharUlaInspectionList() {
    return peekDleCache<any>(DLE_CACHE_KEYS.BIHAR_ULA_INSPECTION_LIST, 10 * 60_000);
  }
  peekBiharUlaInspectionDetail(id: string | number) {
    const direct = peekDleCache<any>(DLE_CACHE_KEYS.biharUlaInspectionDetail(id), 10 * 60_000);
    if (direct) return direct;
    const listSnap = peekDleCache<any>(DLE_CACHE_KEYS.BIHAR_ULA_INSPECTION_LIST, 10 * 60_000);
    if (!listSnap) return null;
    const list = extractList(listSnap.data);
    const match = list.find(
      (r: any) => String(r?.id ?? r?._id ?? r?.inspection_id) === String(id)
    );
    return match ? { ...listSnap, data: match } : null;
  }
  peekAmcLight(region: 'bihar' | 'up', params?: Record<string, string | number>) {
    const qs = buildQuery({
      region,
      company_id: getLoginCompanyId(),
      ...params,
    });
    const key = region === 'up' ? DLE_CACHE_KEYS.upAmcLight(qs) : DLE_CACHE_KEYS.biharAmcLight(qs);
    return peekDleCache<any>(key, 10 * 60_000);
  }
  peekAmcLightRecord(region: 'bihar' | 'up', id: string | number) {
    const qs = buildQuery({
      region,
      company_id: getLoginCompanyId(),
    });
    const listSnap = peekDleCache<any>(
      region === 'up' ? DLE_CACHE_KEYS.upAmcLight(qs) : DLE_CACHE_KEYS.biharAmcLight(qs),
      10 * 60_000
    );
    if (!listSnap) return null;
    const list = extractList(listSnap.data);
    return (
      list.find(
        (item: any) =>
          String(item?.id) === String(id) ||
          String(item?.ssl_id) === String(id) ||
          String(item?.unique_id) === String(id)
      ) ?? null
    );
  }
  peekAttendanceList(params?: {
    user_id?: string | number;
    date_from?: string;
    date_to?: string;
    year?: string | number;
    month?: string | number;
  }) {
    const qs = params ? buildQuery(params) : '';
    return peekDleCache<any>(DLE_CACHE_KEYS.attendanceList(qs), 5 * 60_000);
  }

  /* ─────────────────────────────────────────────────────────────
     6. J&K SRT Survey Endpoints (/api/jk/srt/*)
     ───────────────────────────────────────────────────────────── */

  private async downloadZipFile(url: string, filename: string): Promise<void> {
    const token = getDleToken();
    const headers = getDleAuthHeaders(
      token ? { Authorization: `Bearer ${token}` } : undefined
    );
    try {
      const res = await fetch(url, { method: 'GET', headers });
      if (!res.ok) {
        throw new Error(`Download failed with status ${res.status}`);
      }
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.open(url, '_blank');
      throw err;
    }
  }

  async getJkSrtList(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_SRT_LIST,
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkSrtReport(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_SRT_REPORT,
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_REPORT, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkSrtSites(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_SRT_SITES,
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_SITES, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkSrtAssignments(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_SRT_ASSIGNMENTS,
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_ASSIGNMENTS, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkSrtAssignees(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_SRT_ASSIGNEES,
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_ASSIGNEES, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkSrtDetail(
    id: string | number,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.jkSrtDetail(id),
      () =>
        this.request(DLE_ENDPOINTS.JK_SRT_DETAIL(id), {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, persist: false, ...options, signal }
    );
  }

  async downloadJkSrtImagesZip(id: string | number): Promise<void> {
    return this.downloadZipFile(
      DLE_ENDPOINTS.JK_SRT_IMAGES(id),
      `jk_srt_${id}_images.zip`
    );
  }

  async storeJkSrtSurvey(formData: FormData, signal?: AbortSignal) {
    const res = await this.request(DLE_ENDPOINTS.JK_SRT_STORE, {
      method: 'POST',
      body: formData,
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.JK_SRT_LIST,
      DLE_CACHE_KEYS.JK_SRT_REPORT,
      DLE_CACHE_KEYS.JK_SRT_SITES,
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  async updateJkSrtAssignments(
    payload: {
      user_id: string | number;
      sites: Array<string | number>;
    },
    signal?: AbortSignal
  ) {
    const cleanSites = payload.sites
      .map((s) => String(s).trim())
      .filter(Boolean)
      .map((s) => (/^\d+$/.test(s) ? Number(s) : s));

    const res = await this.request(DLE_ENDPOINTS.JK_SRT_ASSIGNMENTS, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: payload.user_id === '' ? '' : payload.user_id,
        sites: cleanSites,
      }),
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.JK_SRT_SITES,
      DLE_CACHE_KEYS.JK_SRT_ASSIGNMENTS,
    ]);
    return res;
  }

  async updateJkSrtApproval(
    payload: {
      id: string | number;
      approval_status: number;
      remarks?: string;
      approval_remarks?: string;
    },
    options?: { method?: 'PATCH' | 'POST'; useIdPath?: boolean },
    signal?: AbortSignal
  ) {
    const useIdPath = options?.useIdPath ?? true;
    const method = options?.method ?? (useIdPath ? 'PATCH' : 'POST');
    const url = useIdPath
      ? DLE_ENDPOINTS.JK_SRT_APPROVAL_BY_ID(payload.id)
      : DLE_ENDPOINTS.JK_SRT_APPROVAL_STATUS;

    const remarkText = payload.approval_remarks ?? payload.remarks ?? '';
    const body = {
      ...(useIdPath ? {} : { id: payload.id }),
      approval_status: payload.approval_status,
      remarks: remarkText,
      approval_remarks: remarkText,
    };

    const res = await this.request(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.JK_SRT_LIST,
      DLE_CACHE_KEYS.JK_SRT_REPORT,
      DLE_CACHE_KEYS.jkSrtDetail(payload.id),
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  peekJkSrtList() {
    return peekDleCache<any>(DLE_CACHE_KEYS.JK_SRT_LIST, 10 * 60_000);
  }
  peekJkSrtReport() {
    return peekDleCache<any>(DLE_CACHE_KEYS.JK_SRT_REPORT, 10 * 60_000);
  }
  peekJkSrtDetail(id: string | number) {
    const direct = peekDleCache<any>(DLE_CACHE_KEYS.jkSrtDetail(id), 10 * 60_000);
    if (direct) return direct;
    const listSnap = peekDleCache<any>(DLE_CACHE_KEYS.JK_SRT_LIST, 10 * 60_000);
    if (!listSnap) return null;
    const list = extractList(listSnap.data);
    const match = list.find(
      (r: any) => String(r?.id ?? r?._id ?? r?.survey_id) === String(id)
    );
    return match ? { ...listSnap, data: match } : null;
  }

  /* ─────────────────────────────────────────────────────────────
     7. J&K SRT Pre Survey Endpoints (/api/jk/pre/*)
     ───────────────────────────────────────────────────────────── */

  async getJkPreList(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_PRE_LIST,
      () =>
        this.request(DLE_ENDPOINTS.JK_PRE_LIST, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkPreReport(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_PRE_REPORT,
      () =>
        this.request(DLE_ENDPOINTS.JK_PRE_REPORT, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkPreSignature(signal?: AbortSignal, options?: CachedRequestOptions) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.JK_PRE_SIGNATURE,
      () =>
        this.request(DLE_ENDPOINTS.JK_PRE_SIGNATURE, {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    );
  }

  async getJkPreDetail(
    id: string | number,
    signal?: AbortSignal,
    options?: CachedRequestOptions
  ) {
    return cachedDleRequest(
      DLE_CACHE_KEYS.jkPreDetail(id),
      () =>
        this.request(DLE_ENDPOINTS.JK_PRE_DETAIL(id), {
          method: 'GET',
          cache: 'no-store',
        }),
      { staleTimeMs: 45_000, ttlMs: 10 * 60_000, persist: false, ...options, signal }
    );
  }

  async downloadJkPreImagesZip(id: string | number): Promise<void> {
    return this.downloadZipFile(
      DLE_ENDPOINTS.JK_PRE_IMAGES(id),
      `jk_pre_${id}_images.zip`
    );
  }

  async storeJkPreSurvey(formData: FormData, signal?: AbortSignal) {
    const res = await this.request(DLE_ENDPOINTS.JK_PRE_STORE, {
      method: 'POST',
      body: formData,
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.JK_PRE_LIST,
      DLE_CACHE_KEYS.JK_PRE_REPORT,
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  async uploadJkPreSignature(file: File, signal?: AbortSignal) {
    const fd = new FormData();
    fd.append('signature_image', file);
    const res = await this.request(DLE_ENDPOINTS.JK_PRE_SIGNATURE, {
      method: 'POST',
      body: fd,
      signal,
    });
    invalidateDleCache([DLE_CACHE_KEYS.JK_PRE_SIGNATURE]);
    return res;
  }

  async updateJkPreApproval(
    payload: {
      id: string | number;
      approval_status: number;
      remarks?: string;
      approval_remarks?: string;
    },
    options?: { method?: 'PATCH' | 'POST'; useIdPath?: boolean },
    signal?: AbortSignal
  ) {
    const useIdPath = options?.useIdPath ?? true;
    const method = options?.method ?? (useIdPath ? 'PATCH' : 'POST');
    const url = useIdPath
      ? DLE_ENDPOINTS.JK_PRE_APPROVAL_BY_ID(payload.id)
      : DLE_ENDPOINTS.JK_PRE_APPROVAL_STATUS;

    const remarkText = payload.approval_remarks ?? payload.remarks ?? '';
    const body = {
      ...(useIdPath ? {} : { id: payload.id }),
      approval_status: payload.approval_status,
      remarks: remarkText,
      approval_remarks: remarkText,
    };

    const res = await this.request(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });
    invalidateDleCache([
      DLE_CACHE_KEYS.JK_PRE_LIST,
      DLE_CACHE_KEYS.JK_PRE_REPORT,
      DLE_CACHE_KEYS.jkPreDetail(payload.id),
      DLE_CACHE_KEYS.DASHBOARD_INTEGRATION,
    ]);
    return res;
  }

  peekJkPreList() {
    return peekDleCache<any>(DLE_CACHE_KEYS.JK_PRE_LIST, 10 * 60_000);
  }
  peekJkPreReport() {
    return peekDleCache<any>(DLE_CACHE_KEYS.JK_PRE_REPORT, 10 * 60_000);
  }
  peekJkPreDetail(id: string | number) {
    const direct = peekDleCache<any>(DLE_CACHE_KEYS.jkPreDetail(id), 10 * 60_000);
    if (direct) return direct;
    const listSnap = peekDleCache<any>(DLE_CACHE_KEYS.JK_PRE_LIST, 10 * 60_000);
    if (!listSnap) return null;
    const list = extractList(listSnap.data);
    const match = list.find(
      (r: any) => String(r?.id ?? r?._id ?? r?.survey_id) === String(id)
    );
    return match ? { ...listSnap, data: match } : null;
  }
}

export const dleService = new DleService();

export default dleService;