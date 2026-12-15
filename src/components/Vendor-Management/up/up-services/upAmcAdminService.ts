import { authService } from '../../../../services/authService';
import {
  API_ROOT,
  UP_ADMIN_RESCO_AMC_API,
  UP_ADMIN_KUSUMB_AMC_API,
  UP_ADMIN_KUSUMC_AMC_API,
  UP_ADMIN_ONGRID_AMC_API,
  UP_ADMIN_OFFGRID_AMC_API,
  UP_ADMIN_POWERPACK_AMC_API,
  UP_ADMIN_SSL_AMC_API,
  UP_ADMIN_SSL18W_AMC_API,
} from '../../Vendor_Management_APIS/UP_Vendor_API';
import type { UpVendorItem, UpApiResponse } from './upAdminService';
import { BACKEND_BASE, R2_BASE } from './upAdminService';
import { encryptLaravelId } from '../../../V-Portal/common-services/vendorCommonService';

const encodeClaimPdfId = async (id: number | string): Promise<string> => {
  const rawId = String(id ?? '').trim();
  const targetId = /^\d+$/.test(rawId) ? await encryptLaravelId(rawId) : rawId;
  return encodeURIComponent(targetId);
};

export function getUpAmcMediaCandidates(
  path?: string | null,
  scheme?: 'resco' | 'kusumb' | 'kusumc' | 'ongrid' | 'offgrid' | 'powerpack' | 'ssl' | 'ssl18w'
): string[] {
  if (!path || typeof path !== 'string') return [];
  const clean = path.trim().replace(/\\/g, '/');
  if (!clean || clean === '—' || clean.toLowerCase() === 'null') return [];

  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return [clean];
  }

  const normalized = clean.replace(/^\/+/, '');
  const filename = normalized.split('/').pop() || normalized;
  const candidates: string[] = [];

  if (normalized.includes('/')) {
    candidates.push(`${BACKEND_BASE}/${normalized}`);
    if (!normalized.startsWith('public/')) {
      candidates.push(`${BACKEND_BASE}/public/${normalized}`);
    }
    if (!normalized.startsWith('storage/')) {
      candidates.push(`${BACKEND_BASE}/storage/${normalized}`);
    }
  }

  if (scheme === 'resco') {
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/before/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/after/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/jmr/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/signature/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/resco/payment/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/resco/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/resco/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/resco/${filename}`);
  } else if (scheme === 'kusumb') {
    candidates.push(`${BACKEND_BASE}/uploads/kusumbamc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/kusumb/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/kusumb/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/kusumb/${filename}`);
  } else if (scheme === 'kusumc') {
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/kusumc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/kusumc/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/kusumc/${filename}`);
  } else if (scheme === 'ongrid') {
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/ongrid/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ongrid/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ongrid/${filename}`);
  } else if (scheme === 'offgrid') {
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/offgrid/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/offgrid/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/offgrid/${filename}`);
  } else if (scheme === 'powerpack') {
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/powerpack/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/powerpack/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/powerpack/${filename}`);
  } else if (scheme === 'ssl') {
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/ssl/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/ssl/payment/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/ssl/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ssl/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ssl/${filename}`);
  } else if (scheme === 'ssl18w') {
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/ssl18w/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/amc/up/ssl18w/payment/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/ssl18w/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ssl18w/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${BACKEND_BASE}/uploads/up/ssl18w/${filename}`);
  }

  if (!normalized.includes('/')) {
    candidates.push(`${BACKEND_BASE}/${normalized}`);
  }
  candidates.push(`${BACKEND_BASE}/uploads/up/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/${filename}`);

  if (R2_BASE) {
    candidates.push(`${R2_BASE}/${normalized}`);
    candidates.push(`${R2_BASE}/uploads/up/amc/${filename}`);
    candidates.push(`${R2_BASE}/${filename}`);
  }

  return Array.from(new Set(candidates));
}

export function resolveUpAmcMediaUrl(
  path?: string | null,
  scheme?: 'resco' | 'kusumb' | 'kusumc' | 'ongrid' | 'offgrid' | 'powerpack' | 'ssl' | 'ssl18w'
): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const candidates = getUpAmcMediaCandidates(path, scheme);
  return candidates[0] || `${BACKEND_BASE}/${path.replace(/^\/+/, '')}`;
}

function buildHeaders(isMultipart = false): Record<string, string> {
  let token = '';
  try {
    token = authService.getToken?.() || '';
  } catch {
    // ignore
  }
  if (!token && typeof localStorage !== 'undefined') {
    token =
      localStorage.getItem('klk_auth_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('access_token') ||
      '';
  }
  const isSynthetic =
    token.startsWith('klk_user_session_token_') ||
    token.startsWith('klk_vendor_session_token_');

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (token && !isSynthetic) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function extractApiError(json: UpApiResponse | null, status: number, fallback: string): string {
  if (json?.errors && typeof json.errors === 'object') {
    const firstMsgs = Object.values(json.errors).flat().filter(Boolean);
    if (firstMsgs.length > 0) return firstMsgs.join(' ');
  }
  if (json?.message && typeof json.message === 'string') return json.message;
  if (json?.error && typeof json.error === 'string') return json.error;
  return `${fallback} (HTTP ${status})`;
}

async function requestJsonWithFallback<T = any>(
  candidates: string[],
  options: RequestInit = {},
  fallbackErrorMsg = 'Request failed'
): Promise<UpApiResponse<T>> {
  let lastError: Error | null = null;

  for (let i = 0; i < candidates.length; i++) {
    const url = candidates[i];
    try {
      const res = await fetch(url, {
        credentials: 'include',
        ...options,
      });
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      let json: UpApiResponse<T> | null = null;

      if (isJson) {
        try {
          json = await res.json();
        } catch {
          json = null;
        }
      } else {
        const text = await res.text();
        try {
          json = JSON.parse(text);
        } catch {
          json = null;
        }
      }

      const isRouteMissing =
        (res.status === 404 || res.status === 405) &&
        (!json ||
          (json.success === undefined &&
            json.status === undefined &&
            typeof json.message === 'string' &&
            /route.*could not be found|the .* method is not supported|method.*not supported|method.*not allowed/i.test(json.message)));

      if (isRouteMissing && i < candidates.length - 1) {
        lastError = new Error(extractApiError(json, res.status, fallbackErrorMsg));
        continue;
      }

      if (!res.ok) {
        throw new Error(extractApiError(json, res.status, fallbackErrorMsg));
      }

      if (json && typeof json === 'object') {
        const normStatus = json.status !== false && json.success !== false && !json.error;
        if (!normStatus) {
          throw new Error(extractApiError(json, res.status, fallbackErrorMsg));
        }
        return {
          ...json,
          status: normStatus,
          success: normStatus,
          data: (json.data !== undefined ? json.data : json) as T,
        };
      }

      return {
        status: true,
        success: true,
        data: json as unknown as T,
      };
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(err?.message || fallbackErrorMsg);
      // Only fall back to next candidate on network errors (TypeError), NEVER re-try 422/404/500 API errors
      if (err && err.name !== 'TypeError') {
        throw lastError;
      }
    }
  }

  throw lastError || new Error(fallbackErrorMsg);
}

/* ───────── Shared Flexible Response Extractors (handles singular/plural/nested Laravel payloads) ───────── */
function unwrapDataObject(json: any): any {
  if (!json || typeof json !== 'object') return json;
  if (json.data !== undefined && json.data !== null) return json.data;
  return json;
}

function pickArray<T = any>(json: any, ...keys: string[]): T[] {
  if (Array.isArray(json)) return json;
  const inner = unwrapDataObject(json);
  if (Array.isArray(inner)) return inner;
  for (const key of keys) {
    if (Array.isArray(inner?.[key])) return inner[key];
    if (Array.isArray(json?.[key])) return json[key];
  }
  for (const fallbackKey of [
    'data',
    'records',
    'list',
    'items',
    'rows',
    'results',
    'assigned',
    'assigned_sites',
    'assign_sites',
    'site_assign',
    'site_assigns',
    'reports',
    'report',
  ]) {
    if (Array.isArray(inner?.[fallbackKey])) return inner[fallbackKey];
    if (Array.isArray(json?.[fallbackKey])) return json[fallbackKey];
  }
  if (inner && typeof inner === 'object') {
    const ignored = new Set(['vendors', 'vendor', 'volumes', 'volume', 'districts', 'district', 'blocks', 'block']);
    for (const [k, v] of Object.entries(inner)) {
      if (!ignored.has(k) && Array.isArray(v)) {
        return v as T[];
      }
    }
  }
  return [];
}

function pickVendorArray(json: any): UpVendorItem[] {
  const inner = unwrapDataObject(json);
  for (const key of ['vendors', 'vendor', 'vendor_list', 'vendorList']) {
    if (Array.isArray(inner?.[key])) return inner[key];
    if (Array.isArray(json?.[key])) return json[key];
  }
  return [];
}

function extractNameList(json: any, arrayKeys: string[], itemFieldKeys: string[]): string[] {
  const inner = unwrapDataObject(json);
  let arr: any[] = [];
  if (Array.isArray(inner)) {
    arr = inner;
  } else {
    for (const key of arrayKeys) {
      if (Array.isArray(inner?.[key])) {
        arr = inner[key];
        break;
      }
      if (Array.isArray(json?.[key])) {
        arr = json[key];
        break;
      }
    }
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    let val = '';
    if (typeof item === 'string' || typeof item === 'number') {
      val = String(item).trim();
    } else if (item && typeof item === 'object') {
      for (const f of itemFieldKeys) {
        if (item[f] !== undefined && item[f] !== null && String(item[f]).trim() !== '') {
          val = String(item[f]).trim();
          break;
        }
      }
    }
    if (val && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

function extractVerificationPair<T = any>(json: any): { pending: T[]; verified: T[] } {
  const inner = unwrapDataObject(json);
  let pending: T[] = [];
  let verified: T[] = [];

  for (const key of ['pending', 'pending_reports', 'pending_sites', 'pendingReports', 'pending_data']) {
    if (Array.isArray(inner?.[key])) {
      pending = inner[key];
      break;
    }
    if (Array.isArray(json?.[key])) {
      pending = json[key];
      break;
    }
  }
  for (const key of ['verified', 'verify_reports', 'verify', 'verified_reports', 'verifyReports', 'approved_rejected', 'verified_data']) {
    if (Array.isArray(inner?.[key])) {
      verified = inner[key];
      break;
    }
    if (Array.isArray(json?.[key])) {
      verified = json[key];
      break;
    }
  }

  if (verified.length === 0) {
    const approvedArr: T[] =
      inner?.approved || inner?.approved_reports || inner?.approvedReports || inner?.approved_data ||
      json?.approved || json?.approved_reports || json?.approvedReports || json?.approved_data || [];
    const rejectedArr: T[] =
      inner?.rejected || inner?.rejected_reports || inner?.rejectedReports || inner?.rejected_data ||
      json?.rejected || json?.rejected_reports || json?.rejectedReports || json?.rejected_data || [];
    const combined = [
      ...(Array.isArray(approvedArr) ? approvedArr : []),
      ...(Array.isArray(rejectedArr) ? rejectedArr : []),
    ];
    if (combined.length > 0) {
      const seen = new Set<any>();
      verified = combined.filter((item: any) => {
        if (!item || typeof item !== 'object') return true;
        if (pending.some((p: any) => p?.id && item?.id && p.id === item.id)) return false;
        if (item.id && seen.has(item.id)) return false;
        if (item.id) seen.add(item.id);
        return true;
      });
    }
  }

  if (pending.length === 0 && verified.length === 0 && Array.isArray(inner)) {
    pending = inner.filter((r: any) => Number(r?.verify_status ?? 0) === 0);
    verified = inner.filter((r: any) => Number(r?.verify_status ?? 0) === 1 || Number(r?.verify_status ?? 0) === 2);
  }
  return { pending, verified };
}

function isIntegerVolume(volume: string | number | undefined | null): boolean {
  if (volume === undefined || volume === null) return false;
  return /^\d+$/.test(String(volume).trim());
}

export const normalizeAmcVolumeList = (raw: unknown, fallback: string[], includeAll = true): string[] => {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const list = raw
    .map((v: any) => {
      if (v === null || v === undefined) return '';
      if (typeof v === 'object') {
        const extracted = 'volume' in v ? v.volume : v.value ?? v.id ?? v.name ?? '';
        return extracted === null || extracted === undefined ? '' : String(extracted).trim();
      }
      return String(v).trim();
    })
    .filter((s) => {
      if (!s || s === 'undefined' || s === 'null') return false;
      return includeAll ? true : /^\d+$/.test(s);
    });
  if (list.length === 0) return fallback;
  const unique = Array.from(new Set(list));
  if (includeAll && !unique.some((x) => x.toLowerCase() === 'all')) {
    unique.unshift('All');
  }
  return unique;
};

/**
 * Format UP AMC `amc_status` / cycle values consistently across all UP AMC tables:
 * 1 -> Monthly, 3 -> Quarterly, 12 -> Yearly.
 */
export function formatUpAmcStatusLabel(val?: unknown, fallback = '—'): string {
  if (val === undefined || val === null || val === '') return fallback;
  const raw = String(val).trim();
  if (!raw || raw.toLowerCase() === 'null' || raw === '—') return fallback;
  if (raw === '1') return 'Monthly';
  if (raw === '3') return 'Quarterly';
  if (raw === '12') return 'Yearly';
  const lower = raw.toLowerCase();
  if (lower === 'm' || lower === 'monthly' || lower === 'month') return 'Monthly';
  if (lower === 'q' || lower === 'quarterly' || lower === 'quarter' || lower === 'quatraly') return 'Quarterly';
  if (lower === 'y' || lower === 'yearly' || lower === 'year' || lower === 'annual') return 'Yearly';
  if (lower === '0') return fallback;
  return raw;
}

export interface UpAmcLinkedSiteDetail {
  id?: number | string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  district?: string;
  block?: string;
  village?: string;
  panchayat?: string;
  month_year?: string;
  pole_no?: string;
  site_name?: string;
  [key: string]: any;
}

export function extractAmcLinkedSites(record: any): UpAmcLinkedSiteDetail[] {
  if (!record || typeof record !== 'object') return [];
  const rawList = [
    ...(Array.isArray(record.details) ? record.details : []),
    ...(Array.isArray(record.amc_reports) ? record.amc_reports : []),
    ...(Array.isArray(record.site_details) ? record.site_details : []),
  ];
  if (rawList.length > 0) return rawList;

  if (record.site_id) {
    let ids: any[] = [];
    if (Array.isArray(record.site_id)) {
      ids = record.site_id;
    } else if (typeof record.site_id === 'string') {
      const s = record.site_id.trim();
      if (s.startsWith('[')) {
        try {
          const parsed = JSON.parse(s);
          if (Array.isArray(parsed)) ids = parsed;
        } catch {
          ids = [];
        }
      } else if (s) {
        ids = s.split(',').map((x: string) => x.trim()).filter(Boolean);
      }
    }
    return ids.map((id) => (typeof id === 'object' && id !== null ? id : { id }));
  }

  return [];
}

export async function downloadUpAmcMediaFile(url: string, fallbackName = 'document'): Promise<void> {
  if (!url) return;
  const filename = url.split('?')[0].split('/').pop() || fallbackName;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (res.ok) {
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
      return;
    }
  } catch {
    // CORS/network fallback to direct anchor download
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function downloadAmcAdminClaimPdf(
  candidates: string[],
  defaultFilename: string
): Promise<{ success: boolean; message?: string }> {
  const baseHeaders = buildHeaders(true);
  const headers: Record<string, string> = {
    ...baseHeaders,
    Accept: 'application/pdf, application/json, */*',
  };

  let lastMsg = 'Failed to download claim PDF.';
  for (let i = 0; i < candidates.length; i++) {
    const url = candidates[i];
    try {
      const res = await fetch(url, { method: 'GET', credentials: 'include', headers });
      const contentType = res.headers.get('content-type') || '';

      if ((res.status === 404 || res.status === 405 || res.status === 401 || res.status === 403) && i < candidates.length - 1) {
        try {
          const j = await res.json();
          if (j?.message) lastMsg = String(j.message);
        } catch {}
        continue;
      }

      if (!res.ok) {
        let msg = `Download failed (HTTP ${res.status})`;
        try {
          const json = await res.json();
          msg = extractApiError(json, res.status, msg);
        } catch {}
        return { success: false, message: msg };
      }

      if (contentType.includes('application/json')) {
        const json = await res.json();
        if (json?.status === false || json?.success === false || json?.errors) {
          return {
            success: false,
            message: extractApiError(json, res.status, 'Failed to download claim PDF.'),
          };
        }
        const pdfUrl = json?.url || json?.pdf_url || json?.data?.url;
        if (pdfUrl) {
          const resolved = /^https?:/i.test(String(pdfUrl))
            ? String(pdfUrl)
            : `${BACKEND_BASE}/${String(pdfUrl).replace(/^\/+/, '')}`;
          window.open(resolved, '_blank', 'noopener,noreferrer');
          return { success: true };
        }
        return { success: false, message: json?.message || 'Unexpected JSON response instead of PDF.' };
      }

      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') || '';
      const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
      const filename = match?.[1] ? decodeURIComponent(match[1]) : defaultFilename;

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      return { success: true };
    } catch (err: any) {
      lastMsg = err?.message || lastMsg;
    }
  }
  return { success: false, message: lastMsg };
}

function buildVerifyPayload(id: number | string, status: number, remarks?: string): string {
  const numericId = Number(id);
  const numericStatus = Number(status);
  if (!numericId || Number.isNaN(numericId)) {
    throw new Error('Invalid AMC report ID.');
  }
  if (![0, 1, 2].includes(numericStatus)) {
    throw new Error('Invalid verification status (expected 0, 1, or 2).');
  }
  return JSON.stringify({
    id: numericId,
    status: numericStatus,
    verify_status: numericStatus,
    verify_remarks: remarks || '',
    remarks: remarks || '',
  });
}

/* ═════════════════════════════════════════════════════════════════
   UP RESCO AMC TYPES
═════════════════════════════════════════════════════════════════ */

export interface UpRescoAmcAssignDistrictItem {
  district: string;
}

export interface UpRescoAmcAssignFormData {
  district: UpRescoAmcAssignDistrictItem[];
  vendors: UpVendorItem[];
}

export interface UpRescoAmcSiteItem {
  id: number;
  site_name: string;
  [key: string]: any;
}

export interface UpRescoAmcStoreAssignPayload {
  site_name: number[];
  vendor: number;
  amc_type: string;
  amc_date: string;
}

export interface UpRescoAmcAssignedRecord {
  id: number;
  site_id?: number | string;
  site_name?: string;
  vendor_id?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  amc_type?: string;
  state?: string;
  district?: string;
  dept_name?: string;
  location?: string;
  firm_name?: string;
  ca_no?: string;
  sanction_load?: string | number;
  plant_sc?: string;
  wo_no?: string;
  phase?: string;
  assigned_date?: string;
  created_at?: string;
  resco?: {
    id?: number;
    district?: string;
    state?: string;
    dept_name?: string;
    site_name?: string;
    location?: string;
    firm_name?: string;
    ca_no?: string;
    sanction_load?: string | number;
    plant_sc?: string;
    wo_no?: string;
    phase?: string;
    amc_type?: string;
    created_at?: string;
    assigned_date?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface UpRescoAmcReportRecord {
  id: number;
  amc_type?: string;
  state?: string;
  district?: string;
  dept_name?: string;
  site_name?: string;
  location?: string;
  firm_name?: string;
  ca_no?: string;
  sanction_load?: string | number;
  plant_sc?: string;
  year?: number | string;
  month?: number | string;
  amc_date?: string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  gps_location?: string;
  latitude?: string | number;
  longitude?: string | number;
  before_cleaning_photos?: string | null;
  after_cleaning_photos?: string | null;
  jmr_report?: string | null;
  meter_reading?: string | number;
  inverter_status?: string;
  inverter_remarks?: string;
  la_status?: string;
  wiring_status?: string;
  earthing_status?: string;
  acdb_status?: string;
  dcdb_status?: string;
  rms_status?: string;
  next_due_date?: string;
  reminder_notes?: string;
  digital_signature?: string | null;
  remarks?: string;
  vendor_name?: string;
  vendor_id?: number;
  amc_status?: number | string;
  verify_status?: number; // 0=Pending, 1=Approved, 2=Rejected
  verify_by?: string | null;
  verify_remarks?: string | null;
  verify_date?: string | null;
  vendors?: { id: number; name: string; [key: string]: any };
  resco?: any;
  [key: string]: any;
}

export interface UpRescoAmcClaimRecord {
  id: number;
  date?: string;
  created_at?: string;
  sites?: string | number;
  site_id?: string | number[];
  invoice?: string | null;
  amount: string | number;
  remarks?: string | null;
  verify_remarks?: string | null;
  claim_status: number; // 1=Raised/Pending, 2=Approved, 3=Rejected
  amc_reports?: Array<{
    id: number;
    district?: string;
    site_name?: string;
    report_month?: number | string;
    report_year?: number | string;
    [key: string]: any;
  }>;
  vendors?: { id: number; name: string };
  vendor_name?: string;
  [key: string]: any;
}

export interface UpRescoAmcPaymentRecord {
  id: number;
  claim_id?: number;
  vendor_id?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string };
  date?: string;
  amount: string | number;
  claim_amount?: string | number;
  previous_paid?: string | number;
  remaining_amount?: string | number;
  pay_status: number; // 0=Pending, 1=Complete, 2=Partially
  remarks?: string | null;
  invoice?: string | null;
  sites?: string | number;
  allpayment?: Array<{
    id: number;
    claim_id: number;
    amount: string | number;
    balance?: string | number;
    date?: string;
    pay_remarks?: string | null;
    remarks?: string | null;
    [key: string]: any;
  }>;
  amc_reports?: any[];
  [key: string]: any;
}

export interface UpRescoAmcPaymentDetailSummary {
  total: number;
  complete: number;
  partially: number;
  pending: number;
}

/* ═════════════════════════════════════════════════════════════════
   UP KUSUM B AMC TYPES
═════════════════════════════════════════════════════════════════ */

export interface UpKusumBAmcAssignFormData {
  vendors: UpVendorItem[];
  volumes: Array<{ volume: string | number } | string | number>;
}

export interface UpKusumBAmcApplicantItem {
  id: number;
  beneficiary: string;
  father_name?: string;
  contact?: string;
  village?: string;
  district?: string;
  volume?: string | number;
  [key: string]: any;
}

export interface UpKusumBAmcAssignedRecord {
  id: number;
  site_id?: string | number[];
  vendor?: number | string;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  amc_type: string;
  state?: string;
  district?: string;
  project?: string;
  purpose?: string;
  amc_date?: string;
  applicant_name?: string;
  site_count?: number | string;
  document_file?: string | null;
  file?: string | null;
  image?: string | null;
  remarks?: string | null;
  assign_date?: string;
  assigned_date?: string;
  created_at?: string;
  site_details?: Array<{
    id: number;
    beneficiary?: string;
    father_name?: string;
    mobile?: string;
    pump_capacity?: string;
    installation_village?: string;
    location?: string;
    phase?: string;
    required_pump?: string;
    pump_make?: string;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface UpKusumBAmcReportRecord {
  id: number;
  assignment_id?: number;
  complaint_id?: number | null;
  company_id?: string;
  raised_complaint?: number;
  project?: string;
  amc_type?: string;
  state?: string;
  district?: string;
  site_id?: number;
  site_name?: string;
  vendor_id?: number;
  village?: string;
  location?: string;
  farmer_name?: string;
  father_name?: string;
  farmer_mobile?: string;
  pump_capacity?: string;
  phase?: string;
  year?: string | number;
  month?: string | number;
  report_year?: string | number;
  report_month?: string | number;
  amc_date?: string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  latitude?: string | number;
  longitude?: string | number;
  remark?: string | null;
  remarks?: string | null;
  image1?: string | null;
  image2?: string | null;
  image3?: string | null;
  image4?: string | null;
  amc_image_1?: string | null;
  amc_image_2?: string | null;
  amc_image_3?: string | null;
  amc_image_4?: string | null;
  vendor_name?: string;
  vendor?: number;
  vendors?: { id: number; name: string; [key: string]: any };
  site_details?: {
    id?: number;
    installation_village?: string | null;
    beneficiary?: string | null;
    mobile?: string | null;
    pump_capacity?: string | null;
    phase?: string | null;
    location?: string | null;
    father_name?: string | null;
    [key: string]: any;
  } | null;
  amc_status?: number | string;
  verify_status?: number; // 0=Pending, 1=Approved, 2=Rejected
  verify_by?: number | string | null;
  verify_date?: string | null;
  verify_remarks?: string | null;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

/* ═════════════════════════════════════════════════════════════════
   UP RESCO AMC ADMIN SERVICE (10 APIS)
═════════════════════════════════════════════════════════════════ */

class UpRescoAmcAdminService {
  // 1. GET /up/resco/amc/assign
  async getAssignData(): Promise<UpRescoAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to load Resco AMC assignment data'
    );
    const data = unwrapDataObject(json);
    const rawDist = Array.isArray(data?.district)
      ? data.district
      : Array.isArray(data?.districts)
      ? data.districts
      : Array.isArray(json?.district)
      ? json.district
      : Array.isArray(json?.districts)
      ? json.districts
      : [];
    return {
      district: rawDist.map((d: any) =>
        typeof d === 'string'
          ? { district: d }
          : { ...d, district: d?.district ?? d?.district_name ?? d?.name ?? '' }
      ),
      vendors: pickVendorArray(json),
    };
  }

  // 2. GET /up/resco/amc/get-site-name?district=...
  async getSiteNamesByDistrict(district: string): Promise<UpRescoAmcSiteItem[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.GET_SITE_NAME_CANDIDATES(district),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch sites for district'
    );
    return pickArray<UpRescoAmcSiteItem>(json, 'sites', 'site', 'site_name', 'site_names', 'resco', 'applicants');
  }

  // 3. POST /up/resco/amc/store-assign
  async storeAssign(payload: UpRescoAmcStoreAssignPayload): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_RESCO_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
      },
      'Failed to assign AMC sites'
    );
  }

  // 4. GET /up/resco/amc/view-assign
  async getViewAssign(): Promise<UpRescoAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch assigned Resco AMC sites'
    );
    return pickArray<UpRescoAmcAssignedRecord>(json, 'resco', 'assigns', 'assign', 'sites', 'site');
  }

  // 5. GET /up/resco/amc/view-installation
  async getViewInstallation(): Promise<{
    pending_reports: UpRescoAmcReportRecord[];
    verify_reports: UpRescoAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Resco AMC installation reports'
    );
    const { pending, verified } = extractVerificationPair<UpRescoAmcReportRecord>(json);
    return {
      pending_reports: pending,
      verify_reports: verified,
    };
  }

  // 6. POST /up/resco/amc/verify-status
  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_RESCO_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(id),
          status,
          verify_status: status,
          verify_remarks: remarks || '',
          remarks: remarks || '',
        }),
      },
      'Failed to update AMC report verification status'
    );
  }

  // 7. GET /up/resco/amc/view-claim
  async getViewClaim(): Promise<UpRescoAmcClaimRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.VIEW_CLAIM_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Resco AMC claims'
    );
    return pickArray<UpRescoAmcClaimRecord>(json, 'claims', 'claim', 'claim_requests');
  }

  // 8. POST /up/resco/amc/update-claim-status
  async updateClaimStatus(id: number | string, status: 2 | 3, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_RESCO_AMC_API.UPDATE_CLAIM_STATUS_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ id: Number(id), status, remarks: remarks || '' }),
      },
      'Failed to update claim status'
    );
  }

  // Download Claim PDF: GET up-resco-amc-claim-pdf?id={encryptedId}
  async downloadClaimPdf(id: number | string): Promise<{ success: boolean; message?: string }> {
    const cleanId = await encodeClaimPdfId(id);
    return downloadAmcAdminClaimPdf(
      [`${API_ROOT}/up-resco-amc-claim-pdf?id=${cleanId}`],
      `UP_Resco_AMC_Claim_${id}.pdf`
    );
  }

  // 9. GET /up/resco/amc/view-payment
  async getViewPayment(params?: {
    from_date?: string;
    to_date?: string;
    vendor?: string | number;
    status?: string | number;
  }): Promise<{
    payments: UpRescoAmcPaymentRecord[];
    payment_detail: UpRescoAmcPaymentDetailSummary;
    vendors: UpVendorItem[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_RESCO_AMC_API.VIEW_PAYMENT_CANDIDATES(params),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Resco AMC payment records'
    );
    const data = unwrapDataObject(json);
    const payments = pickArray<UpRescoAmcPaymentRecord>(json, 'payments', 'payment', 'payment_data');
    return {
      payments,
      payment_detail: data?.payment_detail || data?.paymentDetail || json?.payment_detail || {
        total: payments.length,
        complete: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 2).length,
        partially: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 1).length,
        pending: payments.filter((p) => Number(p.pay_status ?? p.payment_status ?? 0) === 0).length,
      },
      vendors: pickVendorArray(json),
    };
  }

  // 10. POST /up/resco/amc/update-payment-status
  async updatePaymentStatus(payload: {
    id: number | string;
    amount: number | string;
    date: string;
    remarks?: string;
  }): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_RESCO_AMC_API.UPDATE_PAYMENT_STATUS_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(payload.id),
          amount: Number(payload.amount),
          date: payload.date,
          remarks: payload.remarks || '',
        }),
      },
      'Failed to record payment'
    );
  }
}

export const upRescoAmcAdminService = new UpRescoAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP KUSUM B AMC ADMIN SERVICE (7 APIS)
═════════════════════════════════════════════════════════════════ */

class UpKusumBAmcAdminService {
  // 1. GET /up/kusumb/amc/assign
  async getAssignData(): Promise<UpKusumBAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMB_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum B AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), [], false),
    };
  }

  // 2. GET /up/kusumb/amc/get-district?volume=...
  async getDistrictsByVolume(volume: string | number): Promise<string[]> {
    if (!isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMB_AMC_API.GET_DISTRICT_CANDIDATES(volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts for volume'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'f_district', 'name']);
  }

  // 3. GET /up/kusumb/amc/fetch-applicant?district=...&volume=...
  async fetchApplicants(district: string, volume: string | number): Promise<UpKusumBAmcApplicantItem[]> {
    if (!district?.trim() || !isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMB_AMC_API.FETCH_APPLICANT_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch applicants'
    );
    return pickArray<UpKusumBAmcApplicantItem>(json, 'applicants', 'applicant', 'beneficiaries', 'sites', 'site', 'kusumb');
  }

  // 4. POST /up/kusumb/amc/store-assign (multipart/form-data)
  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_KUSUMB_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign Kusum B AMC sites'
    );
  }

  // 5. GET /up/kusumb/amc/view-assign
  async getViewAssign(): Promise<UpKusumBAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMB_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum B AMC assignments'
    );
    return pickArray<UpKusumBAmcAssignedRecord>(json, 'assigns', 'assign', 'kusumb', 'kusum_b', 'sites');
  }

  // 6. GET /up/kusumb/amc/view-installation
  async getViewInstallation(): Promise<{
    pending: UpKusumBAmcReportRecord[];
    verified: UpKusumBAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMB_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum B AMC installation reports'
    );
    return extractVerificationPair<UpKusumBAmcReportRecord>(json);
  }

  // 7. POST /up/kusumb/amc/verify-status
  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    const body = buildVerifyPayload(id, status, remarks);
    return requestJsonWithFallback(
      UP_ADMIN_KUSUMB_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body,
      },
      'Failed to update Kusum B AMC verification status'
    );
  }
}

export const upKusumBAmcAdminService = new UpKusumBAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP KUSUM C AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpKusumCAmcAssignFormData {
  vendors: UpVendorItem[];
  volumes: Array<{ volume: string | number } | string | number>;
}

export interface UpKusumCAmcApplicantItem {
  id: number;
  f_farmer_name?: string;
  f_father_name?: string;
  farmer_name?: string;
  father_name?: string;
  village?: string;
  district?: string;
  contact?: string;
  farmer_mobile?: string;
  pump_capacity?: string | number;
  [key: string]: any;
}

export interface UpKusumCAmcAssignedRecord {
  id: number;
  site_id?: string | number[];
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  amc_type: string;
  state?: string;
  project?: string;
  purpose?: string;
  amc_date?: string;
  applicant_name?: string;
  site_count?: number;
  document_file?: string | null;
  image?: string | null;
  file?: string | null;
  remarks?: string | null;
  assigned_date?: string;
  created_at?: string;
  site_details?: Array<{
    id: number;
    district?: string;
    village?: string;
    farmer_name?: string;
    f_farmer_name?: string;
    father_name?: string;
    f_father_name?: string;
    contact?: string;
    farmer_mobile?: string;
    pump_capacity?: string | number;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface UpKusumCAmcReportRecord {
  id: number;
  amc_type?: string;
  state?: string;
  district?: string;
  village?: string;
  post?: string;
  farmer_name?: string;
  father_name?: string;
  farmer_contact?: string;
  farmer_mobile?: string;
  contractor_name?: string;
  klk_firm?: string;
  pump_capacity?: string | number;
  phase?: string;
  year?: string | number;
  month?: string | number;
  amc_date?: string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  latitude?: string | number;
  longitude?: string | number;
  remarks?: string;
  amc_image_1?: string;
  amc_image_2?: string;
  amc_image_3?: string;
  amc_image_4?: string;
  vendor_name?: string;
  amc_status?: number | string;
  verify_status?: number | string;
<<<<<<< HEAD
  verify_by?: string | number | null;
  verify_date?: string | null;
=======
  verify_by?: string;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  verify_remarks?: string;
  [key: string]: any;
}

class UpKusumCAmcAdminService {
  async getAssignData(): Promise<UpKusumCAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMC_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum C AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), [], false),
    };
  }

  async getDistrictsByVolume(volume: string | number): Promise<string[]> {
    if (!isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMC_AMC_API.GET_DISTRICT_CANDIDATES(volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts for volume'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'f_district', 'name']);
  }

  async fetchApplicants(district: string, volume: string | number): Promise<UpKusumCAmcApplicantItem[]> {
    if (!district?.trim() || !isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMC_AMC_API.FETCH_APPLICANT_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch applicants'
    );
    return pickArray<UpKusumCAmcApplicantItem>(json, 'applicants', 'applicant', 'beneficiaries', 'sites', 'site', 'kusumc');
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_KUSUMC_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign Kusum C AMC sites'
    );
  }

  async getViewAssign(): Promise<UpKusumCAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMC_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum C AMC assignments'
    );
    return pickArray<UpKusumCAmcAssignedRecord>(json, 'assigns', 'assign', 'kusumc', 'kusum_c', 'sites');
  }

  async getViewInstallation(): Promise<{
    pending: UpKusumCAmcReportRecord[];
    verified: UpKusumCAmcReportRecord[];
<<<<<<< HEAD
    loginId?: number | string;
    loginName?: string;
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_KUSUMC_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Kusum C AMC installation reports'
    );
<<<<<<< HEAD
    const pair = extractVerificationPair<UpKusumCAmcReportRecord>(json);
    const obj = unwrapDataObject(json);
    return {
      ...pair,
      loginId: obj?.loginId ?? json?.loginId,
      loginName: obj?.loginName ?? json?.loginName,
    };
=======
    return extractVerificationPair<UpKusumCAmcReportRecord>(json);
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    const body = buildVerifyPayload(id, status, remarks);
    return requestJsonWithFallback(
      UP_ADMIN_KUSUMC_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body,
      },
      'Failed to update Kusum C AMC verification status'
    );
  }
}

export const upKusumCAmcAdminService = new UpKusumCAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP ONGRID AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpOngridAmcAssignFormData {
  vendors: UpVendorItem[];
  volumes: Array<{ volume: string | number } | string | number>;
}

export interface UpOngridAmcApplicantItem {
  id: number;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  work_order_no?: string;
  plant_capacity?: string | number;
  contractor_name?: string;
  meter_slip?: string;
  meter_type?: string;
  firm?: string;
  [key: string]: any;
}

export interface UpOngridAmcAssignedRecord {
  id: number;
  site_id?: string | number[];
  vendor?: number | string;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  amc_type: string;
  state?: string;
  district?: string;
  volume?: string | number;
  project?: string;
  purpose?: string;
  amc_date?: string;
  assign_date?: string;
  assigned_date?: string;
  applicant_name?: string;
  site_count?: number | string;
  document_file?: string | null;
  file?: string | null;
  image?: string | null;
  amc_file?: string | null;
  remarks?: string | null;
  status?: number | string;
  created_at?: string;
  site_details?: Array<{
    id: number;
    beneficiary_name?: string | null;
    beneficiary_contact?: string | null;
    work_order_no?: string | null;
    plant_capacity?: string | number | null;
    contractor_name?: string | null;
    meter_slip?: string | null;
    meter_type?: string | null;
    firm?: string | null;
    village?: string | null;
    block?: string | null;
    beneficiary_address?: string | null;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface UpOngridAmcReportRecord {
  id: number;
  site_id?: number;
  vendor_id?: number;
  amc_type?: string;
  state?: string;
  district?: string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  plant_capacity?: string | number;
  year?: string | number;
  month?: string | number;
  report_year?: string | number;
  report_month?: string | number;
  amc_date?: string;
  latitude?: string | number;
  longitude?: string | number;
  remark?: string | null;
  remarks?: string | null;
  image1?: string | null;
  image2?: string | null;
  image3?: string | null;
  image4?: string | null;
  amc_image_1?: string | null;
  amc_image_2?: string | null;
  amc_image_3?: string | null;
  amc_image_4?: string | null;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  ongrid?: {
    id?: number;
    work_order_no?: string | null;
    work_order_date?: string | null;
    invoice_no?: string | null;
    invoice_date?: string | null;
    contractor_name?: string | null;
    contractor_number?: string | null;
    firm?: string | null;
    plant_capacity?: string | number | null;
    [key: string]: any;
  } | null;
  amc_status?: number | string;
  verify_status?: number | string;
  verify_by?: number | string | null;
  verify_date?: string | null;
  verify_remarks?: string | null;
  [key: string]: any;
}

class UpOngridAmcAdminService {
  async getAssignData(): Promise<UpOngridAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_ONGRID_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Ongrid AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), [], false),
    };
  }

  async getDistrictsByVolume(volume: string | number): Promise<string[]> {
    if (!isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_ONGRID_AMC_API.GET_DISTRICT_CANDIDATES(volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts for volume'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'f_district', 'name']);
  }

  async fetchApplicants(district: string, volume: string | number): Promise<UpOngridAmcApplicantItem[]> {
    if (!district?.trim() || !isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_ONGRID_AMC_API.FETCH_APPLICANT_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch applicants'
    );
    return pickArray<UpOngridAmcApplicantItem>(json, 'applicants', 'applicant', 'beneficiaries', 'sites', 'site', 'ongrid');
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_ONGRID_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign Ongrid AMC sites'
    );
  }

  async getViewAssign(): Promise<UpOngridAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_ONGRID_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Ongrid AMC assignments'
    );
    return pickArray<UpOngridAmcAssignedRecord>(json, 'assigns', 'assign', 'ongrid', 'sites');
  }

  async getViewInstallation(): Promise<{
    pending: UpOngridAmcReportRecord[];
    verified: UpOngridAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_ONGRID_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Ongrid AMC installation reports'
    );
    return extractVerificationPair<UpOngridAmcReportRecord>(json);
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    const body = buildVerifyPayload(id, status, remarks);
    return requestJsonWithFallback(
      UP_ADMIN_ONGRID_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body,
      },
      'Failed to update Ongrid AMC verification status'
    );
  }
}

export const upOngridAmcAdminService = new UpOngridAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP OFFGRID AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpOffgridAmcAssignFormData {
  vendors: UpVendorItem[];
  volumes: Array<{ volume: string | number } | string | number>;
}

export interface UpOffgridAmcApplicantItem {
  id: number;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  work_order_no?: string;
  invoice_no?: string;
  plant_capacity?: string | number;
  phase?: string;
  contractor_name?: string;
  [key: string]: any;
}

export interface UpOffgridAmcAssignedRecord {
  id: number;
  site_id?: string | number[];
  vendor?: number | string;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  amc_type: string;
  state?: string;
  district?: string;
  volume?: string | number;
  project?: string;
  purpose?: string;
  amc_date?: string;
  assign_date?: string;
  assigned_date?: string;
  applicant_name?: string;
  site_count?: number | string;
  document_file?: string | null;
  file?: string | null;
  image?: string | null;
  remarks?: string | null;
  status?: number | string;
  created_at?: string;
  site_details?: Array<{
    id: number;
    beneficiary_name?: string | null;
    beneficiary_contact?: string | null;
    mobile_no?: string | null;
    work_order_no?: string | null;
    work_order_date?: string | null;
    invoice_no?: string | null;
    invoice_date?: string | null;
    plant_capacity?: string | number | null;
    phase?: string | null;
    contractor_name?: string | null;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface UpOffgridAmcReportRecord {
  id: number;
  site_id?: number;
  vendor_id?: number;
  amc_type?: string;
  state?: string;
  district?: string;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  work_order_no?: string;
  plant_capacity?: string | number;
  invoice_no?: string;
  phase?: string;
  contractor_name?: string;
  year?: string | number;
  month?: string | number;
  report_year?: string | number;
  report_month?: string | number;
  amc_date?: string;
  latitude?: string | number;
  longitude?: string | number;
  remark?: string | null;
  remarks?: string | null;
  image1?: string | null;
  image2?: string | null;
  image3?: string | null;
  image4?: string | null;
  amc_image_1?: string | null;
  amc_image_2?: string | null;
  amc_image_3?: string | null;
  amc_image_4?: string | null;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  offgrid?: {
    id?: number;
    work_order_no?: string | null;
    work_order_date?: string | null;
    invoice_no?: string | null;
    invoice_date?: string | null;
    plant_capacity?: string | number | null;
    phase?: string | null;
    contractor_name?: string | null;
    [key: string]: any;
  } | null;
  amc_status?: number | string;
  verify_status?: number | string;
  verify_by?: number | string | null;
  verify_date?: string | null;
  verify_remarks?: string | null;
  [key: string]: any;
}

class UpOffgridAmcAdminService {
  async getAssignData(): Promise<UpOffgridAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_OFFGRID_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Offgrid AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), [], false),
    };
  }

  async getDistrictsByVolume(volume: string | number): Promise<string[]> {
    if (!isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_OFFGRID_AMC_API.GET_DISTRICT_CANDIDATES(volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts for volume'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'f_district', 'name']);
  }

  async fetchApplicants(district: string, volume: string | number): Promise<UpOffgridAmcApplicantItem[]> {
    if (!district?.trim() || !isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_OFFGRID_AMC_API.FETCH_APPLICANT_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch applicants'
    );
    return pickArray<UpOffgridAmcApplicantItem>(json, 'applicants', 'applicant', 'beneficiaries', 'sites', 'site', 'offgrid');
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_OFFGRID_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign Offgrid AMC sites'
    );
  }

  async getViewAssign(): Promise<UpOffgridAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_OFFGRID_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Offgrid AMC assignments'
    );
    return pickArray<UpOffgridAmcAssignedRecord>(json, 'assigns', 'assign', 'offgrid', 'sites');
  }

  async getViewInstallation(): Promise<{
    pending: UpOffgridAmcReportRecord[];
    verified: UpOffgridAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_OFFGRID_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Offgrid AMC installation reports'
    );
    return extractVerificationPair<UpOffgridAmcReportRecord>(json);
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    const body = buildVerifyPayload(id, status, remarks);
    return requestJsonWithFallback(
      UP_ADMIN_OFFGRID_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body,
      },
      'Failed to update Offgrid AMC verification status'
    );
  }
}

export const upOffgridAmcAdminService = new UpOffgridAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP POWER PACK AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpPowerPackAmcAssignFormData {
  vendors: UpVendorItem[];
  volumes: Array<{ volume: string | number } | string | number>;
}

export interface UpPowerPackAmcSiteItem {
  id: number;
  site_name?: string;
  applicant_name?: string;
  beneficiary_name?: string;
  contact?: string;
  phone?: string;
  work_order_no?: string;
  plant_capacity?: string | number;
  capacity?: string | number;
  district?: string;
  [key: string]: any;
}

export interface UpPowerPackAmcAssignedRecord {
  id: number;
  volume?: string | number;
  district?: string;
  amc_type?: string;
  amc_date?: string;
  assign_date?: string;
  assigned_date?: string;
  purpose?: string;
  project?: string;
  vendor?: number | string;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  site_id?: string | number[];
  applicant_name?: string[] | string;
  site_count?: number | string;
  remarks?: string | null;
  status?: number | string;
  image?: string | null;
  file?: string | null;
  document_file?: string | null;
  state?: string;
  created_at?: string;
  site_details?: Array<{
    id: number;
    beneficiary_name?: string | null;
    beneficiary_contact?: string | null;
    village?: string | null;
    block?: string | null;
    beneficiary_address?: string | null;
    order_no?: string | null;
    latitude?: string | number | null;
    longitude?: string | number | null;
    contractor_name?: string | null;
    empanelled_agency?: string | null;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface UpPowerPackAmcReportRecord {
  id: number;
  uid?: string;
  state?: string;
  district?: string;
  site_name?: string;
  applicant_name?: string;
  beneficiary_name?: string;
  contact_person?: string;
  contact_number?: string;
  beneficiary_contact?: string;
  solar_meter_no?: string;
  inverter_no?: string;
  net_meter_no?: string;
  smart_meter_no?: string;
  logger_no?: string;
  panel_no?: string;
  battery_no?: string;
  system_image?: string;
  inverter_image?: string;
  panel_image?: string;
  battery_image?: string;
  net_meter_image?: string;
  logger_image?: string;
  latitude?: string | number;
  longitude?: string | number;
  inst_remarks?: string;
  remarks?: string;
  installation_status?: string | number;
  status?: string | number;
  amc_status?: string | number;
  verify_status?: number | string;
<<<<<<< HEAD
  verify_by?: string | number | null;
  verify_date?: string | null;
=======
  verify_by?: string;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  verify_remarks?: string;
  vendor_name?: string;
  amc_type?: string;
  amc_date?: string;
  year?: string | number;
  month?: string | number;
  [key: string]: any;
}

class UpPowerPackAmcAdminService {
  async getAssignData(): Promise<UpPowerPackAmcAssignFormData> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_POWERPACK_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Power Pack AMC assignment data'
    );
    const vols = normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), [], false);
    return {
      vendors: pickVendorArray(json),
      volumes: vols,
    };
  }

  async getDistrictsByVolume(volume: string | number): Promise<string[]> {
    if (!isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_POWERPACK_AMC_API.GET_DISTRICT_CANDIDATES(volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts for volume'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'f_district', 'name']);
  }

  async fetchSites(district: string, volume: string | number): Promise<UpPowerPackAmcSiteItem[]> {
    if (!district?.trim() || !isIntegerVolume(volume)) return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_POWERPACK_AMC_API.FETCH_APPLICANT_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Power Pack sites'
    );
    return pickArray<UpPowerPackAmcSiteItem>(json, 'sites', 'site', 'applicants', 'applicant', 'powerpack');
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_POWERPACK_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign Power Pack AMC sites'
    );
  }

  async getViewAssign(): Promise<UpPowerPackAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_POWERPACK_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Power Pack AMC assignments'
    );
    return pickArray<UpPowerPackAmcAssignedRecord>(json, 'assigns', 'assign', 'powerpack', 'power_pack', 'sites');
  }

  async getViewInstallation(): Promise<{
    pending: UpPowerPackAmcReportRecord[];
    verified: UpPowerPackAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_POWERPACK_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch Power Pack AMC installation reports'
    );
    return extractVerificationPair<UpPowerPackAmcReportRecord>(json);
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    const body = buildVerifyPayload(id, status, remarks);
    return requestJsonWithFallback(
      UP_ADMIN_POWERPACK_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body,
      },
      'Failed to update Power Pack AMC verification status'
    );
  }
}

export const upPowerPackAmcAdminService = new UpPowerPackAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP SSL AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpSslAmcAssignedRecord {
  id: number;
  volume?: string | number;
  district?: string;
  block?: string;
  village?: string[] | string;
  panchayat?: string[] | string;
  amc_type?: string | number;
  amc_status?: string | number;
  status?: string | number;
  amc_date?: string;
  start_date?: string;
  assign_date?: string;
  vendor?: number;
  vendor_id?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  site_count?: number;
  light_count?: number;
  remarks?: string;
  file?: string;
  state?: string;
  created_at?: string;
  assigned_date?: string;
  ssl?: any[];
  lights?: any[];
  site_details?: any[];
  [key: string]: any;
}

export interface UpSslAmcReportRecord {
  id: number;
  uid?: string;
  state?: string;
  district?: string;
  block?: string;
  village?: string;
  panchayat?: string;
  site_name?: string;
  pole_no?: string;
  luminary_no?: string;
  battery_no?: string;
  panel_no?: string;
  sim_no?: string;
  light_working_status?: string;
  clean_status?: string;
  latitude?: string | number;
  longitude?: string | number;
  light_image?: string;
  battery_image?: string;
  panel_image?: string;
  luminary_image?: string;
  remarks?: string;
  status?: string | number;
  verify_status?: number | string;
<<<<<<< HEAD
  verify_by?: string | number | null;
  verify_date?: string | null;
=======
  verify_by?: string;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  verify_remarks?: string;
  vendor_name?: string;
  amc_type?: string;
  amc_date?: string;
  [key: string]: any;
}

export interface UpSslAmcClaimRecord {
  id: number;
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  date?: string;
  amount?: number | string;
  bill_invoice?: string;
  remarks?: string;
  claim_status?: number | string; // 1: pending, 2: approved, 3: rejected
  verify_status?: number | string;
  verify_remarks?: string;
  approved_remarks?: string;
  sites?: any;
  amc_reports?: any[];
  site_details?: any[];
  created_at?: string;
  [key: string]: any;
}

export interface UpSslAmcPaymentRecord {
  id: number;
  claim_id?: number | string;
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  bank_name?: string;
  bank_branch?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  amount?: number | string;
  paid_amount?: number | string;
  remaining_amount?: number | string;
  balance_amount?: number | string;
  date?: string;
  payment_date?: string;
  payment_status?: number | string; // 0: pending, 1: partially, 2: complete
  remarks?: string;
  bill_invoice?: string;
  created_at?: string;
  [key: string]: any;
}

export interface UpSslAmcPaymentDetailSummary {
  total: number;
  complete: number;
  partially: number;
  pending: number;
}

class UpSslAmcAdminService {
  async getAssignData(): Promise<{ vendors: UpVendorItem[]; volumes: string[] }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), ['3', '2', '11', '14', '5'], false),
    };
  }

  async getDistricts(volume?: string | number): Promise<string[]> {
    const vol = volume === undefined || volume === null ? '' : String(volume).trim();
    if (!vol || vol.toLowerCase() === 'all') return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.GET_DISTRICT_CANDIDATES(vol),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'name']);
  }

  async getBlocks(district: string, volume?: string | number): Promise<string[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.GET_BLOCKS_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch blocks'
    );
    return extractNameList(json, ['blocks', 'block', 'block_list'], ['block_name', 'block', 'name']);
  }

  async getVillages(block: string, district?: string, volume?: string | number): Promise<string[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.GET_VILLAGES_CANDIDATES(block, district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch villages'
    );
    return extractNameList(
      json,
      ['villages', 'village', 'panchayats', 'panchayat', 'village_list'],
      ['village_name', 'panchayat_name', 'panchayat', 'village', 'name']
    );
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign SSL AMC lights'
    );
  }

  async getViewAssign(): Promise<UpSslAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC assignments'
    );
    return pickArray<UpSslAmcAssignedRecord>(json, 'assigns', 'assign', 'ssl', 'lights', 'sites');
  }

  async getViewAssignDetails(id: string | number): Promise<any> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.VIEW_ASSIGN_DETAILS_CANDIDATES(id),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC assignment details'
    );
    return unwrapDataObject(json);
  }

  async getViewInstallation(): Promise<{
    pending: UpSslAmcReportRecord[];
    verified: UpSslAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC installation reports'
    );
    return extractVerificationPair<UpSslAmcReportRecord>(json);
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(id),
          status,
          verify_status: status,
          verify_remarks: remarks || '',
          remarks: remarks || '',
        }),
      },
      'Failed to update SSL AMC verification status'
    );
  }

  async getViewClaim(): Promise<UpSslAmcClaimRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.VIEW_CLAIM_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC claims'
    );
    return pickArray<UpSslAmcClaimRecord>(json, 'claims', 'claim', 'claim_requests');
  }

  async updateClaimStatus(id: number | string, status: 2 | 3, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL_AMC_API.VERIFY_CLAIM_STATUS_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ id: Number(id), status, remarks: remarks || '' }),
      },
      'Failed to update SSL AMC claim status'
    );
  }

  // Download Claim PDF: GET up/ssl-amc-claim-pdf?id={encryptedId}
  async downloadClaimPdf(id: number | string): Promise<{ success: boolean; message?: string }> {
    const cleanId = await encodeClaimPdfId(id);
    return downloadAmcAdminClaimPdf(
      [`${API_ROOT}/up/ssl-amc-claim-pdf?id=${cleanId}`],
      `UP_SSL_AMC_Claim_${id}.pdf`
    );
  }

  async getViewPayment(params?: {
    from_date?: string;
    to_date?: string;
    vendor?: string | number;
    status?: string | number;
  }): Promise<{
    payments: UpSslAmcPaymentRecord[];
    payment_detail: UpSslAmcPaymentDetailSummary;
    vendors: UpVendorItem[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL_AMC_API.VIEW_PAYMENT_CANDIDATES(params),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL AMC payment records'
    );
    const data = unwrapDataObject(json);
    const payments = pickArray<UpSslAmcPaymentRecord>(json, 'payments', 'payment', 'payment_data');
    return {
      payments,
      payment_detail: data?.payment_detail || data?.paymentDetail || json?.payment_detail || {
        total: payments.length,
        complete: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 2).length,
        partially: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 1).length,
        pending: payments.filter((p) => Number(p.pay_status ?? p.payment_status ?? 0) === 0).length,
      },
      vendors: pickVendorArray(json),
    };
  }

  async updatePaymentStatus(payload: {
    id: number | string;
    amount: number | string;
    date: string;
    remarks?: string;
  }): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL_AMC_API.UPDATE_PAYMENT_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(payload.id),
          amount: Number(payload.amount),
          date: payload.date,
          remarks: payload.remarks || '',
        }),
      },
      'Failed to record SSL AMC payment'
    );
  }
}

export const upSslAmcAdminService = new UpSslAmcAdminService();

/* ═════════════════════════════════════════════════════════════════
   UP SSL 18W AMC TYPES & SERVICE
═════════════════════════════════════════════════════════════════ */

export interface UpSsl18wAmcAssignedRecord {
  id: number;
  volume?: string | number;
  district?: string;
  block?: string;
  village?: string[] | string;
  panchayat?: string[] | string;
  amc_type?: string | number;
  amc_date?: string;
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  site_count?: number;
  light_count?: number;
  remarks?: string;
  file?: string;
  state?: string;
  created_at?: string;
  assigned_date?: string;
  site_details?: any[];
  [key: string]: any;
}

export interface UpSsl18wAmcReportRecord {
  id: number;
  uid?: string;
  state?: string;
  district?: string;
  block?: string;
  village?: string;
  panchayat?: string;
  site_name?: string;
  pole_no?: string;
  luminary_no?: string;
  battery_no?: string;
  panel_no?: string;
  sim_no?: string;
  light_working_status?: string;
  clean_status?: string;
  latitude?: string | number;
  longitude?: string | number;
  light_image?: string;
  battery_image?: string;
  panel_image?: string;
  luminary_image?: string;
  remarks?: string;
  status?: string | number;
  verify_status?: number | string;
<<<<<<< HEAD
  verify_by?: string | number | null;
  verify_date?: string | null;
=======
  verify_by?: string;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  verify_remarks?: string;
  vendor_name?: string;
  amc_type?: string;
  amc_date?: string;
  [key: string]: any;
}

export interface UpSsl18wAmcClaimRecord {
  id: number;
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  date?: string;
  amount?: number | string;
  bill_invoice?: string;
  remarks?: string;
  claim_status?: number | string; // 1: pending, 2: approved, 3: rejected
  verify_status?: number | string;
  verify_remarks?: string;
  approved_remarks?: string;
  sites?: any;
  amc_reports?: any[];
  site_details?: any[];
  created_at?: string;
  [key: string]: any;
}

export interface UpSsl18wAmcPaymentRecord {
  id: number;
  claim_id?: number | string;
  vendor?: number;
  vendor_name?: string;
  vendors?: { id: number; name: string; [key: string]: any };
  bank_name?: string;
  bank_branch?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  amount?: number | string;
  paid_amount?: number | string;
  remaining_amount?: number | string;
  balance_amount?: number | string;
  date?: string;
  payment_date?: string;
  payment_status?: number | string; // 0: pending, 1: partially, 2: complete
  remarks?: string;
  bill_invoice?: string;
  created_at?: string;
  [key: string]: any;
}

export interface UpSsl18wAmcPaymentDetailSummary {
  total: number;
  complete: number;
  partially: number;
  pending: number;
}

class UpSsl18wAmcAdminService {
  async getAssignData(): Promise<{ vendors: UpVendorItem[]; volumes: string[] }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL 18W AMC assignment data'
    );
    return {
      vendors: pickVendorArray(json),
      volumes: normalizeAmcVolumeList(pickArray(json, 'volumes', 'volume', 'volume_list'), ['1', '10', '2', '3', '7'], false),
    };
  }

  async getDistricts(volume?: string | number): Promise<string[]> {
    const vol = volume === undefined || volume === null ? '' : String(volume).trim();
    if (!vol || vol.toLowerCase() === 'all') return [];
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.GET_DISTRICT_CANDIDATES(vol),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch districts'
    );
    return extractNameList(json, ['districts', 'district', 'district_list'], ['district_name', 'district', 'name']);
  }

  async getBlocks(district: string, volume?: string | number): Promise<string[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.GET_BLOCKS_CANDIDATES(district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch blocks'
    );
    return extractNameList(json, ['blocks', 'block', 'block_list'], ['block_name', 'block', 'name']);
  }

  async getVillages(block: string, district?: string, volume?: string | number): Promise<string[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.GET_VILLAGES_CANDIDATES(block, district, volume),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch villages'
    );
    return extractNameList(
      json,
      ['villages', 'village', 'panchayats', 'panchayat', 'village_list'],
      ['village_name', 'panchayat_name', 'panchayat', 'village', 'name']
    );
  }

  async storeAssign(formData: FormData): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL18W_AMC_API.STORE_ASSIGN_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(true),
        body: formData,
      },
      'Failed to assign SSL 18W AMC sites'
    );
  }

  async getViewAssign(): Promise<UpSsl18wAmcAssignedRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.VIEW_ASSIGN_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL 18W AMC assignments'
    );
    return pickArray<UpSsl18wAmcAssignedRecord>(json, 'assigns', 'assign', 'ssl18w', 'ssl_18w', 'lights', 'sites');
  }

  async getViewInstallation(): Promise<{
    pending: UpSsl18wAmcReportRecord[];
    verified: UpSsl18wAmcReportRecord[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.VIEW_INSTALLATION_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL 18W AMC installation reports'
    );
    return extractVerificationPair<UpSsl18wAmcReportRecord>(json);
  }

  async verifyStatus(id: number | string, status: number, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL18W_AMC_API.VERIFY_STATUS_CANDIDATES({ id, status }),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(id),
          status,
          verify_status: status,
          verify_remarks: remarks || '',
          remarks: remarks || '',
        }),
      },
      'Failed to update SSL 18W AMC verification status'
    );
  }

  async getViewClaim(): Promise<UpSsl18wAmcClaimRecord[]> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.VIEW_CLAIM_CANDIDATES(),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL 18W AMC claims'
    );
    return pickArray<UpSsl18wAmcClaimRecord>(json, 'claims', 'claim', 'claim_requests');
  }

  async updateClaimStatus(id: number | string, status: 2 | 3, remarks?: string): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL18W_AMC_API.VERIFY_CLAIM_STATUS_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ id: Number(id), status, remarks: remarks || '' }),
      },
      'Failed to update SSL 18W AMC claim status'
    );
  }

  // Download Claim PDF: GET up/ssl-18w-amc-claim-pdf?id={encryptedId}
  async downloadClaimPdf(id: number | string): Promise<{ success: boolean; message?: string }> {
    const cleanId = await encodeClaimPdfId(id);
    return downloadAmcAdminClaimPdf(
      [`${API_ROOT}/up/ssl-18w-amc-claim-pdf?id=${cleanId}`],
      `UP_SSL18W_AMC_Claim_${id}.pdf`
    );
  }

  async getViewPayment(params?: {
    from_date?: string;
    to_date?: string;
    vendor?: string | number;
    status?: string | number;
  }): Promise<{
    payments: UpSsl18wAmcPaymentRecord[];
    payment_detail: UpSsl18wAmcPaymentDetailSummary;
    vendors: UpVendorItem[];
  }> {
    const json = await requestJsonWithFallback<any>(
      UP_ADMIN_SSL18W_AMC_API.VIEW_PAYMENT_CANDIDATES(params),
      { method: 'GET', headers: buildHeaders() },
      'Failed to fetch SSL 18W AMC payment records'
    );
    const data = unwrapDataObject(json);
    const payments = pickArray<UpSsl18wAmcPaymentRecord>(json, 'payments', 'payment', 'payment_data');
    return {
      payments,
      payment_detail: data?.payment_detail || data?.paymentDetail || json?.payment_detail || {
        total: payments.length,
        complete: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 2).length,
        partially: payments.filter((p) => Number(p.pay_status ?? p.payment_status) === 1).length,
        pending: payments.filter((p) => Number(p.pay_status ?? p.payment_status ?? 0) === 0).length,
      },
      vendors: pickVendorArray(json),
    };
  }

  async updatePaymentStatus(payload: {
    id: number | string;
    amount: number | string;
    date: string;
    remarks?: string;
  }): Promise<UpApiResponse> {
    return requestJsonWithFallback(
      UP_ADMIN_SSL18W_AMC_API.UPDATE_PAYMENT_CANDIDATES(),
      {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          id: Number(payload.id),
          amount: Number(payload.amount),
          date: payload.date,
          remarks: payload.remarks || '',
        }),
      },
      'Failed to record SSL 18W AMC payment'
    );
  }
}

export const upSsl18wAmcAdminService = new UpSsl18wAmcAdminService();
