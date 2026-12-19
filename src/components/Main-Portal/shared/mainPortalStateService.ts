import { authService } from '../../../services/authService';
import { canAccessState, normState } from '../../../services/stateAccess';
import { MAIN_PORTAL_STATE_API } from '../Main_Portal_APIS/MainPortalCommon_API';
import { mainPortalService } from './mainPortalService';

export interface StateAccessItem {
  key: string;
  label: string;
  has_access: boolean;
  endpoint: string | null;
}

export interface StateContextData {
  loginName: string;
  loginId: number | string | null;
  role: string;
  is_admin: boolean;
  state_access: string[];
  accessible_states: StateAccessItem[];
  states: StateAccessItem[];
}

interface CachedStateContext {
  tokenKey: string;
  data: StateContextData;
}

let cachedContext: CachedStateContext | null = null;
let inflightPromise: Promise<StateContextData | null> | null = null;
let inflightTokenKey = '';

function currentTokenKey(): string {
  const s = authService.getSession();
  return `${s?.token || ''}:${s?.id || ''}:${s?.email || ''}`;
}

function normalizeStateAccessItem(raw: any): StateAccessItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const key = normState(raw.key ?? raw.state ?? raw.id ?? '');
  if (!key) return null;
  return {
    key,
    label: String(raw.label ?? raw.name ?? key),
    has_access: Boolean(raw.has_access),
    endpoint: raw.endpoint ? String(raw.endpoint) : null,
  };
}

function normalizeStateContext(raw: any): StateContextData | null {
  const d = raw?.data ?? raw;
  if (!d || typeof d !== 'object') return null;

  const statesRaw = Array.isArray(d.states) ? d.states : [];
  const accessibleRaw = Array.isArray(d.accessible_states) ? d.accessible_states : [];
  const states = statesRaw.map(normalizeStateAccessItem).filter((x): x is StateAccessItem => Boolean(x));
  const accessible_states = accessibleRaw
    .map(normalizeStateAccessItem)
    .filter((x): x is StateAccessItem => Boolean(x));

  const stateAccessList = Array.isArray(d.state_access)
    ? d.state_access.map((s: any) => normState(s)).filter(Boolean)
    : [];

  return {
    loginName: String(d.loginName ?? d.username ?? ''),
    loginId: d.loginId ?? d.id ?? null,
    role: String(d.role ?? ''),
    is_admin: Boolean(d.is_admin) || String(d.role ?? '') === '0',
    state_access: stateAccessList,
    accessible_states,
    states,
  };
}

export function clearStateContextCache(): void {
  cachedContext = null;
  inflightPromise = null;
  inflightTokenKey = '';
}

export function hasStateContextAccess(ctx: StateContextData | null, stateKey: string): boolean {
  const normKey = normState(stateKey);
  if (!ctx) return canAccessState(normKey);
  if (ctx.is_admin || ctx.role === '0') return true;
  const entry = ctx.states.find((s) => s.key === normKey) ?? ctx.accessible_states.find((s) => s.key === normKey);
  if (entry) return entry.has_access;
  if (ctx.state_access.length > 0) return ctx.state_access.includes(normKey);
  return canAccessState(normKey);
}

export function getStateContextEndpoint(ctx: StateContextData | null, stateKey: string): string | null {
  const normKey = normState(stateKey);
  if (!ctx) return null;
  const entry =
    ctx.accessible_states.find((s) => s.key === normKey) ??
    ctx.states.find((s) => s.key === normKey);
  return entry?.endpoint ?? null;
}

export async function fetchStateContext(forceRefresh = false): Promise<StateContextData | null> {
  const tokenKey = currentTokenKey();
  if (!forceRefresh && cachedContext && cachedContext.tokenKey === tokenKey) {
    return cachedContext.data;
  }
  if (!forceRefresh && inflightPromise && inflightTokenKey === tokenKey) {
    return inflightPromise;
  }

  inflightTokenKey = tokenKey;
  inflightPromise = (async () => {
    try {
      const res = await mainPortalService.fetchRaw(MAIN_PORTAL_STATE_API.stateContext, { method: 'GET' });
      const parsed = normalizeStateContext(res);
      if (parsed) {
        cachedContext = { tokenKey, data: parsed };
      }
      return parsed;
    } catch (err: any) {
      if (err?.status === 404) {
        try {
          const res = await mainPortalService.fetchRaw('/main/state', { method: 'GET' });
          const parsed = normalizeStateContext(res);
          if (parsed) {
            cachedContext = { tokenKey, data: parsed };
          }
          return parsed;
        } catch {
          return null;
        }
      }
      return null;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export async function fetchStateSolartype(
  stateKey: string,
  preferredEndpoint?: string | null
): Promise<{ data: Record<string, any> | null; error?: string; status?: number }> {
  const key = normState(stateKey);
  const candidates = Array.from(
    new Set(
      [
        preferredEndpoint || null,
        MAIN_PORTAL_STATE_API.solartype(key),
        MAIN_PORTAL_STATE_API.solartypeFallback(key),
      ].filter((x): x is string => Boolean(x))
    )
  );

  let lastErr: any = null;
  for (const url of candidates) {
    try {
      const res = await mainPortalService.fetchRaw(url, { method: 'GET' });
      const data = res?.data && typeof res.data === 'object' ? res.data : res;
      return { data: data ?? {} };
    } catch (err: any) {
      lastErr = err;
      if (err?.status === 401 || err?.status === 403) {
        return { data: null, error: err?.message || 'Access denied.', status: err.status };
      }
      if (err?.status !== 404) {
        return { data: null, error: err?.message || 'Failed to fetch solar type summary.', status: err?.status };
      }
    }
  }

  return {
    data: null,
    error: lastErr?.message || 'Failed to fetch solar type summary.',
    status: lastErr?.status,
  };
}
