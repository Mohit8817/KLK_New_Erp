import { API_BASE_URL } from '../../../services/authService';

const RAW_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
const API_ROOT = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;

export const BASE_URL = API_ROOT;
export const ADMIN_BASE_URL = `${API_ROOT}/admin`;
export const ROOT_URL = RAW_BASE.replace(/\/api\/?$/, '');

const PUNJAB_SSL_BASE = `${ADMIN_BASE_URL}/punjab/ssl/installation`;

/**
 * Build candidate URLs for a given route path under /api
 */
export function buildCandidateUrls(path: string): string[] {
  let cleanPath = (path || '').trim();
  let pathname = cleanPath;
  let search = '';
  const qIndex = cleanPath.indexOf('?');
  if (qIndex !== -1) {
    pathname = cleanPath.slice(0, qIndex);
    search = cleanPath.slice(qIndex);
  }

  let cleaned = pathname;
  let changed = true;
  while (changed) {
    changed = false;
    if (cleaned.startsWith('/api/admin/')) {
      cleaned = cleaned.slice('/api/admin'.length);
      changed = true;
    } else if (cleaned.startsWith('/admin/')) {
      cleaned = cleaned.slice('/admin'.length);
      changed = true;
    } else if (cleaned.startsWith('/api/')) {
      cleaned = cleaned.slice('/api'.length);
      changed = true;
    }
  }
  if (!cleaned.startsWith('/')) cleaned = `/${cleaned}`;

  return [`${API_ROOT}${cleaned}${search}`];
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * PUNJAB SSL INSTALLATION APIS
 * Prefix: /api/admin/punjab/ssl/installation/
 * ═══════════════════════════════════════════════════════════════════════════
 */
export const PUNJAB_ADMIN_SSL_API = {
  // 1. GET /api/admin/punjab/ssl/installation/assign
  ASSIGN_FORM_DATA: `${PUNJAB_SSL_BASE}/assign`,

  // 2. GET /api/admin/punjab/ssl/installation/fetch-district/{volume}
  FETCH_DISTRICT: (volume: string | number) => {
    const v = String(volume).trim();
    const qs = new URLSearchParams({ volume: v, state: 'punjab' });
    return `${PUNJAB_SSL_BASE}/fetch-district/${encodeURIComponent(v)}?${qs.toString()}`;
  },

  // 3. GET /api/admin/punjab/ssl/installation/fetch-block/{district}
  FETCH_BLOCK: (district: string, volume?: string | number) => {
    const d = String(district).trim();
    const qs = new URLSearchParams({ district: d, state: 'punjab' });
    if (volume !== undefined && String(volume).trim() !== '') {
      qs.set('volume', String(volume).trim());
    }
    return `${PUNJAB_SSL_BASE}/fetch-block/${encodeURIComponent(d)}?${qs.toString()}`;
  },

  // 4. GET /api/admin/punjab/ssl/installation/fetch-panchayat/{block}
  FETCH_PANCHAYAT: (block: string, district?: string, volume?: string | number) => {
    const b = String(block).trim();
    const qs = new URLSearchParams({ block: b, state: 'punjab' });
    if (district && String(district).trim() !== '') {
      qs.set('district', String(district).trim());
    }
    if (volume !== undefined && String(volume).trim() !== '') {
      qs.set('volume', String(volume).trim());
    }
    return `${PUNJAB_SSL_BASE}/fetch-panchayat/${encodeURIComponent(b)}?${qs.toString()}`;
  },

  // 5. POST /api/admin/punjab/ssl/installation/store-assign
  STORE_ASSIGN: `${PUNJAB_SSL_BASE}/store-assign`,

  // 6. GET /api/admin/punjab/ssl/installation/edit-assign/{id}
  EDIT_ASSIGN: (id: string | number) =>
    `${PUNJAB_SSL_BASE}/edit-assign/${encodeURIComponent(String(id))}`,

  // 7. POST /api/admin/punjab/ssl/installation/update-assign/{id}
  UPDATE_ASSIGN: (id: string | number) =>
    `${PUNJAB_SSL_BASE}/update-assign/${encodeURIComponent(String(id))}`,

  // 8. GET /api/admin/punjab/ssl/installation/view-assign
  VIEW_ASSIGN: `${PUNJAB_SSL_BASE}/view-assign`,

  // 9. GET /api/admin/punjab/ssl/installation/vendor-wise-details/{id}
  VENDOR_WISE_DETAILS: (id: string | number) =>
    `${PUNJAB_SSL_BASE}/vendor-wise-details/${encodeURIComponent(String(id))}`,

  // 10. POST /api/admin/punjab/ssl/installation/approval-assign/{id}
  APPROVAL_ASSIGN: (id: string | number) =>
    `${PUNJAB_SSL_BASE}/approval-assign/${encodeURIComponent(String(id))}`,

  // 11. GET /api/admin/punjab/ssl/installation/view-installation
  VIEW_INSTALLATION: (page?: number) =>
    `${PUNJAB_SSL_BASE}/view-installation${page ? `?page=${page}` : ''}`,

  // 12. POST /api/admin/punjab/ssl/installation/verify-installation-status
  VERIFY_INSTALLATION_STATUS: `${PUNJAB_SSL_BASE}/verify-installation-status`,

  // 13. GET /api/admin/punjab/ssl/installation/dashboard
  DASHBOARD: `${PUNJAB_SSL_BASE}/dashboard`,

  // 14. GET /api/admin/punjab/ssl/installation/view-dashboard/{status}/{volume}
  VIEW_DASHBOARD: (status?: string, volume?: string | number) => {
    const s = encodeURIComponent(String(status || 'total').trim());
    const v = encodeURIComponent(String(volume !== undefined && volume !== '' ? volume : 'all').trim());
    return `${PUNJAB_SSL_BASE}/view-dashboard/${s}/${v}`;
  },

  // 15. GET /api/admin/punjab/ssl/installation/vendorwise-view-data/{status}/{volume}/{vendor}
  VENDORWISE_VIEW_DATA: (status: string, vendor: string | number, volume?: string | number) => {
    const s = encodeURIComponent(String(status).trim());
    const v = encodeURIComponent(String(volume !== undefined && volume !== '' ? volume : 'all').trim());
    const vn = encodeURIComponent(String(vendor).trim());
    return `${PUNJAB_SSL_BASE}/vendorwise-view-data/${s}/${v}/${vn}`;
  },

  // 16. GET /api/admin/punjab/ssl/installation/districtwise-view-data/{status}/{volume}/{district}
  DISTRICTWISE_VIEW_DATA: (status: string, district: string, volume?: string | number) => {
    const s = encodeURIComponent(String(status).trim());
    const v = encodeURIComponent(String(volume !== undefined && volume !== '' ? volume : 'all').trim());
    const d = encodeURIComponent(String(district).trim());
    return `${PUNJAB_SSL_BASE}/districtwise-view-data/${s}/${v}/${d}`;
  },
};

export const PUNJAB_VENDOR_API = PUNJAB_ADMIN_SSL_API;

export default PUNJAB_ADMIN_SSL_API;
