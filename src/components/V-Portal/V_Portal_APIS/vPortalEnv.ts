const RAW_V_PORTAL_API = String(import.meta.env.VITE_V_PORTAL_API ?? '')
  .trim()
  .replace(/\/+$/, '');

// Use the exact .env prefix verbatim (e.g. https://klkerp.com/api or https://klkerp.com/api/vendor)
export const V_PORTAL_API_BASE_URL = RAW_V_PORTAL_API;

export const V_PORTAL_ROOT_URL = (() => {
  if (!V_PORTAL_API_BASE_URL) return '';
  try {
    return new URL(V_PORTAL_API_BASE_URL).origin;
  } catch {
    return V_PORTAL_API_BASE_URL.replace(/\/api(\/.*)?$/i, '').replace(/\/+$/, '');
  }
})();
