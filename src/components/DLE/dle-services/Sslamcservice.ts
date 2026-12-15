/**
 * SSL AMC Assign Light service (UP + Bihar)
 * UP     : https://klkerp.com/api/user/dle/up/ssl/amc
 * Bihar  : https://klkerp.com/api/user/dle/bihar/ssl/amc
 */
import { getDleToken } from './dleServices';
import {
  cachedDleRequest,
  DLE_CACHE_KEYS,
  invalidateDleCache,
  peekDleCache,
  type CachedRequestOptions,
} from './dleCache';
import { BIHAR_API } from '../../V-Portal/V_Portal_APIS/Bihar_API';

const ROOT = (import.meta.env.VITE_KLKERP_API_BASE_URL ?? 'https://klkerp.com').replace(/\/+$/, '');
export const UP_SSL_AMC_BASE = `${ROOT}/api/user/dle/up/ssl/amc`;
export const BIHAR_SSL_AMC_BASE = BIHAR_API.AMC.SSL.BASE;

export interface Option { value: string; label: string }

/** Backend response kuch bhi ho (array / {data: []}) -> hamesha array */
export const toArray = (json: any): any[] => {
  if (Array.isArray(json)) return json;
  if (!json || typeof json !== 'object') return [];
  const KEYS = [
    'districts', 'f_districts', 'district', 'f_district',
    'blocks', 'f_blocks', 'block', 'f_block',
    'panchayats', 'f_panchayats', 'panchayat', 'f_panchayat',
    'assign', 'assigns', 'users', 'volumes', 'list', 'rows', 'records', 'items', 'data'
  ];
  const walk = (d: any, depth: number): any[] => {
    if (Array.isArray(d)) return d;
    if (!d || typeof d !== 'object' || depth > 3) return [];
    for (const k of KEYS) {
      if (d[k] !== undefined) {
        const r = walk(d[k], depth + 1);
        if (r.length || Array.isArray(d[k])) return r;
      }
    }
    // koi bhi pehli array-valued key (naya key name aaye tab bhi chale)
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
    return [];
  };
  return walk(json, 0);
};

/** {f_district:"Velit non architecto"} / {district:"Patna"} / {id,name} / "text" -> {value,label} */
export const toOptions = (json: any): Option[] => {
  const seen = new Set<string>();
  const out: Option[] = [];
  toArray(json).forEach((o: any) => {
    let value: any; let label: any;
    if (o === null || o === undefined) return;
    if (typeof o === 'string' || typeof o === 'number') { value = o; label = o; }
    else {
      const geo =
        o.f_district ??
        o.f_block ??
        o.f_panchayat ??
        o.district ??
        o.district_name ??
        o.block ??
        o.block_name ??
        o.panchayat ??
        o.panchayat_name ??
        o.volume ??
        o.volume_name;

      value =
        geo ??
        o.id ??
        o.value ??
        o.user_id ??
        o.district_id ??
        o.block_id ??
        o.panchayat_id ??
        o.name;

      label =
        o.name ??
        o.label ??
        o.user_name ??
        o.f_district ??
        o.district_name ??
        o.district ??
        o.f_block ??
        o.block_name ??
        o.block ??
        o.f_panchayat ??
        o.panchayat_name ??
        o.panchayat ??
        o.volume_name ??
        o.volume ??
        value;
    }
    if (value === null || value === undefined || String(value).trim() === '') return;
    const v = String(value);
    if (seen.has(v)) return;
    seen.add(v);
    out.push({ value: v, label: String(label) });
  });
  return out;
};

async function request<T = any>(url: string, options: RequestInit = {}, params?: Record<string, string | number>): Promise<T> {
  const token = getDleToken();
  const qs = params ? '?' + new URLSearchParams(params as any).toString() : '';
  const method = (options.method || 'GET').toUpperCase();
  const isWrite = method !== 'GET';

  const res = await fetch(url + qs, {
    ...options,
    // Write (POST) requests par redirect follow mat karo.
    // Backend save karke redirect()->back() karta hai (Referer = localhost:5173),
    // jise browser follow karke CORS error deta hai.
    ...(isWrite ? { redirect: 'manual' as RequestRedirect } : {}),
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // POST ke baad backend ne redirect kiya => data save ho chuka hai
  if (isWrite && (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400))) {
    return { success: true, message: 'Assigned successfully.' } as any;
  }

  let json: any = null;
  try { json = await res.json(); } catch { /* non-json */ }

  if (!res.ok) {
    const err = new Error(json?.message || `API Error ${res.status}`) as any;
    err.status = res.status;
    err.errors = json?.errors; // Laravel validation errors (field -> [messages])
    throw err;
  }
  return json;
}

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
const GEO_STALE_MS = 30 * 60_000;
const GEO_TTL_MS = 60 * 60_000;

/* ───────────── Uttar Pradesh ───────────── */
=======
/* ───────────── Uttar Pradesh: SSL AMC ───────────── */
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
export const upSslAmc = {
  getDistricts: (signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.UP_SSL_DISTRICTS,
      () => request(`${UP_SSL_AMC_BASE}/district`, { method: 'GET' }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  getBlocks: (district: string, signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.upSslBlocks(district),
      () => request(`${UP_SSL_AMC_BASE}/fetch-block`, { method: 'GET' }, { district, district_id: district }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  getPanchayats: (block: string, district: string, signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.upSslPanchayats(district, block),
      () => request(`${UP_SSL_AMC_BASE}/fetch-panchayat`, { method: 'GET' }, { block, block_id: block, district }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  storeAssignLight: async (payload: Record<string, any>) => {
    const res = await request(`${UP_SSL_AMC_BASE}/store-assign-light`, { method: 'POST', body: JSON.stringify(payload) });
    invalidateDleCache(DLE_CACHE_KEYS.UP_SSL_VIEW_ASSIGN);
    return res;
  },
  viewAssignLight: (signal?: AbortSignal, options?: CachedRequestOptions) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.UP_SSL_VIEW_ASSIGN,
      () => request(`${UP_SSL_AMC_BASE}/view-assign-light`, { method: 'GET', cache: 'no-store' }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    ),
  peekViewAssignLight: () => peekDleCache<any>(DLE_CACHE_KEYS.UP_SSL_VIEW_ASSIGN, 10 * 60_000),
};

/* ───────────── Bihar: SSL AMC ───────────── */
export const biharSslAmc = {
  getVolumes: (signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.BIHAR_SSL_VOLUMES,
      () => request(BIHAR_API.AMC.SSL.VOLUMES, { method: 'GET' }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  getDistricts: (volume: string, signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.biharSslDistricts(volume),
      () => request(`${BIHAR_SSL_AMC_BASE}/fetch-district`, { method: 'GET' }, { volume }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  getBlocks: (district: string, volume: string, signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.biharSslBlocks(volume, district),
      () => request(`${BIHAR_SSL_AMC_BASE}/fetch-block`, { method: 'GET' }, { district, district_id: district, volume }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  getPanchayats: (block: string, district: string, volume: string, signal?: AbortSignal) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.biharSslPanchayats(volume, district, block),
      () => request(`${BIHAR_SSL_AMC_BASE}/fetch-panchayat`, { method: 'GET' }, { block, block_id: block, district, volume }),
      { staleTimeMs: GEO_STALE_MS, ttlMs: GEO_TTL_MS, signal }
    ),
  storeAssignLight: async (payload: Record<string, any>) => {
    const res = await request(BIHAR_API.AMC.SSL.STORE_ASSIGN_LIGHT, { method: 'POST', body: JSON.stringify(payload) });
    invalidateDleCache(DLE_CACHE_KEYS.BIHAR_SSL_VIEW_ASSIGN);
    return res;
  },
  viewAssignLight: (signal?: AbortSignal, options?: CachedRequestOptions) =>
    cachedDleRequest(
      DLE_CACHE_KEYS.BIHAR_SSL_VIEW_ASSIGN,
      () => request(BIHAR_API.AMC.SSL.VIEW_ASSIGN_LIGHT, { method: 'GET', cache: 'no-store' }),
      { staleTimeMs: 60_000, ttlMs: 10 * 60_000, ...options, signal }
    ),
  peekViewAssignLight: () => peekDleCache<any>(DLE_CACHE_KEYS.BIHAR_SSL_VIEW_ASSIGN, 10 * 60_000),
};
