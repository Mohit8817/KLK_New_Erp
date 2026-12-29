const RAW_V_PORTAL_API = String(import.meta.env.VITE_V_PORTAL_API ?? '')
  .trim()
  .replace(/\/+$/, '');

const hasApiPath = (() => {
  if (!RAW_V_PORTAL_API) return false;
  try {
    const p = new URL(RAW_V_PORTAL_API).pathname;
    return p === '/api' || p.startsWith('/api/');
  } catch {
    return /\/api(\/|$)/i.test(RAW_V_PORTAL_API);
  }
})();

export const V_PORTAL_API_BASE_URL = !RAW_V_PORTAL_API
  ? ''
  : hasApiPath
  ? RAW_V_PORTAL_API
  : `${RAW_V_PORTAL_API}/api`;

export const V_PORTAL_ROOT_URL = (() => {
  if (!V_PORTAL_API_BASE_URL) return '';
  try {
    return new URL(V_PORTAL_API_BASE_URL).origin;
  } catch {
    return V_PORTAL_API_BASE_URL.replace(/\/api(\/.*)?$/i, '').replace(/\/+$/, '');
  }
})();
