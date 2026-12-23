/**
 * Shared in-memory + sessionStorage SWR cache and in-flight request deduplicator for DLE.
 * Scoped by logged-in company + token suffix so switching accounts never leaks cached data.
 */
import { authService } from '../../../services/authService';

interface CacheEntry<T = unknown> {
  data: T;
  updatedAt: number;
}

export interface CacheSnapshot<T = unknown> {
  data: T;
  updatedAt: number;
  ageMs: number;
}

export interface CachedRequestOptions {
  /** Time during which cached data is considered fresh (no network call). Default: 30s */
  staleTimeMs?: number;
  /** Maximum lifetime before cached data is evicted. Default: 10m */
  ttlMs?: number;
  /** Bypass cache and force a fresh network request. */
  force?: boolean;
  /** Persist response in sessionStorage (skipped automatically if payload > 1.5MB). Default: true */
  persist?: boolean;
  /** Caller AbortSignal; cancels waiting in caller without aborting shared cache fill. */
  signal?: AbortSignal;
}

const STORAGE_PREFIX = 'klk_dle_cache_v1:';
const MAX_SESSION_CHARS = 1_500_000;
const DEFAULT_STALE_MS = 30_000;
const DEFAULT_TTL_MS = 10 * 60_000;

const memoryCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<unknown>>();

const getScope = (): string => {
  const company = String(authService.getCompanyId() ?? '').trim() || 'default';
  const token = String(authService.getToken() ?? '');
  const tokenHint = token ? token.slice(-8) : 'anon';
  return `${company}:${tokenHint}`;
};

const scopedKey = (key: string): string => `${getScope()}::${key}`;

const createAbortError = (): Error => {
  const err = new Error('The operation was aborted.');
  err.name = 'AbortError';
  return err;
};

const withAbort = <T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> => {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(createAbortError());

  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(createAbortError());
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
};

const readSession = <T>(fullKey: string): CacheEntry<T> | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.updatedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeSession = <T>(fullKey: string, entry: CacheEntry<T>): void => {
  try {
    const raw = JSON.stringify(entry);
    if (raw.length > MAX_SESSION_CHARS) return;
    sessionStorage.setItem(STORAGE_PREFIX + fullKey, raw);
  } catch {
    // Ignore QuotaExceededError or private browsing restrictions
  }
};

const removeSession = (fullKey: string): void => {
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + fullKey);
  } catch {
    // Ignore storage errors
  }
};

/**
 * Synchronously returns cached data if available and within ttlMs.
 * Used by pages to render instantly (0ms) on mount while revalidating in background.
 */
export const peekDleCache = <T = unknown>(
  key: string,
  ttlMs = DEFAULT_TTL_MS,
): CacheSnapshot<T> | null => {
  const fullKey = scopedKey(key);
  let entry = memoryCache.get(fullKey) as CacheEntry<T> | undefined;

  if (!entry) {
    const fromSession = readSession<T>(fullKey);
    if (fromSession) {
      entry = fromSession;
      memoryCache.set(fullKey, entry);
    }
  }

  if (!entry) return null;

  const ageMs = Date.now() - entry.updatedAt;
  if (ageMs > ttlMs) {
    memoryCache.delete(fullKey);
    removeSession(fullKey);
    return null;
  }

  return { data: entry.data, updatedAt: entry.updatedAt, ageMs };
};

export const setDleCache = <T = unknown>(
  key: string,
  data: T,
  persist = true,
): void => {
  const fullKey = scopedKey(key);
  const entry: CacheEntry<T> = { data, updatedAt: Date.now() };
  memoryCache.set(fullKey, entry);
  if (persist) {
    writeSession(fullKey, entry);
  }
};

/**
 * Invalidates cached entries (and clears in-flight promises) matching any of the given key prefixes.
 */
export const invalidateDleCache = (keys: string | string[]): void => {
  const list = Array.isArray(keys) ? keys : [keys];
  const scopePrefix = `${getScope()}::`;

  for (const fullKey of [...memoryCache.keys()]) {
    if (!fullKey.startsWith(scopePrefix)) continue;
    const bare = fullKey.slice(scopePrefix.length);
    if (list.some((prefix) => bare === prefix || bare.startsWith(prefix))) {
      memoryCache.delete(fullKey);
      removeSession(fullKey);
    }
  }

  for (const fullKey of [...inflightRequests.keys()]) {
    if (!fullKey.startsWith(scopePrefix)) continue;
    const bare = fullKey.slice(scopePrefix.length);
    if (list.some((prefix) => bare === prefix || bare.startsWith(prefix))) {
      inflightRequests.delete(fullKey);
    }
  }

  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (!k || !k.startsWith(STORAGE_PREFIX + scopePrefix)) continue;
      const bare = k.slice((STORAGE_PREFIX + scopePrefix).length);
      if (list.some((prefix) => bare === prefix || bare.startsWith(prefix))) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore
  }
};

/**
 * Executes a fetcher with in-flight deduplication and SWR caching.
 */
export const cachedDleRequest = <T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CachedRequestOptions = {},
): Promise<T> => {
  const {
    staleTimeMs = DEFAULT_STALE_MS,
    ttlMs = DEFAULT_TTL_MS,
    force = false,
    persist = true,
    signal,
  } = options;

  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  const fullKey = scopedKey(key);

  if (!force) {
    const snap = peekDleCache<T>(key, ttlMs);
    if (snap && snap.ageMs < staleTimeMs) {
      return Promise.resolve(snap.data);
    }

    const existing = inflightRequests.get(fullKey) as Promise<T> | undefined;
    if (existing) {
      return withAbort(existing, signal);
    }
  }

  const promise = fetcher()
    .then((data) => {
      setDleCache(key, data, persist);
      return data;
    })
    .finally(() => {
      if (inflightRequests.get(fullKey) === promise) {
        inflightRequests.delete(fullKey);
      }
    });

  inflightRequests.set(fullKey, promise);
  return withAbort(promise, signal);
};

export const DLE_CACHE_KEYS = {
  ADMIN_USERS: 'admin-users',
  DASHBOARD_INTEGRATION: 'dle-dashboard-integration',
  BIHAR_ULA_LIST: 'bihar-ula-list',
  biharUlaDetail: (id: string | number) => `bihar-ula-detail:${id}`,
  BIHAR_ULA_INSPECTION_LIST: 'bihar-ula-inspection-list',
  biharUlaInspectionDetail: (id: string | number) => `bihar-ula-inspection-detail:${id}`,
  upAmcLight: (qs = '') => `up-amc-light:${qs}`,
  biharAmcLight: (qs = '') => `bihar-amc-light:${qs}`,
  UP_AMC_LIGHT_LIST: 'up-amc-light-list',
  BIHAR_AMC_LIGHT_LIST: 'bihar-amc-light-list',
  attendanceList: (qs = '') => `attendance-list:${qs}`,
  UP_SSL_VIEW_ASSIGN: 'up-ssl-view-assign',
  BIHAR_SSL_VIEW_ASSIGN: 'bihar-ssl-view-assign',
  UP_SSL_DISTRICTS: 'up-ssl-districts',
  upSslBlocks: (district: string) => `up-ssl-blocks:${district}`,
  upSslPanchayats: (district: string, block: string) => `up-ssl-panchayats:${district}:${block}`,
  BIHAR_SSL_VOLUMES: 'bihar-ssl-volumes',
  biharSslDistricts: (volume: string) => `bihar-ssl-districts:${volume}`,
  biharSslBlocks: (volume: string, district: string) => `bihar-ssl-blocks:${volume}:${district}`,
  biharSslPanchayats: (volume: string, district: string, block: string) =>
    `bihar-ssl-panchayats:${volume}:${district}:${block}`,
  JK_SRT_LIST: 'jk-srt-list',
  JK_SRT_REPORT: 'jk-srt-report',
  JK_SRT_SITES: 'jk-srt-sites',
  JK_SRT_ASSIGNMENTS: 'jk-srt-assignments',
  JK_SRT_ASSIGNEES: 'jk-srt-assignees',
  jkSrtDetail: (id: string | number) => `jk-srt-detail:${id}`,
  JK_PRE_LIST: 'jk-pre-list',
  JK_PRE_REPORT: 'jk-pre-report',
  JK_PRE_SIGNATURE: 'jk-pre-signature',
  jkPreDetail: (id: string | number) => `jk-pre-detail:${id}`,
} as const;
