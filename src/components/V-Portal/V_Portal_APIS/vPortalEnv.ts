const RAW_V_PORTAL_API = String(import.meta.env.VITE_V_PORTAL_API ?? '')
  .trim()
  .replace(/\/+$/, '');


export const V_PORTAL_API_BASE_URL = RAW_V_PORTAL_API;

export const V_PORTAL_ROOT_URL = (() => {
  if (!V_PORTAL_API_BASE_URL) return '';
  try {
    return new URL(V_PORTAL_API_BASE_URL).origin;
  } catch {
    return V_PORTAL_API_BASE_URL.replace(/\/api(\/.*)?$/i, '').replace(/\/+$/, '');
  }
})();
 