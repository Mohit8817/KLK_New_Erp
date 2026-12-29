const RAW_V_PORTAL_API = String(import.meta.env.VITE_V_PORTAL_API ?? '')
  .trim()
  .replace(/\/+$/, '');

export const V_PORTAL_API_BASE_URL = RAW_V_PORTAL_API.endsWith('/api')
  ? RAW_V_PORTAL_API
  : RAW_V_PORTAL_API
  ? `${RAW_V_PORTAL_API}/api`
  : '';

export const V_PORTAL_ROOT_URL = V_PORTAL_API_BASE_URL.replace(/\/api\/?$/i, '').replace(/\/+$/, '');
