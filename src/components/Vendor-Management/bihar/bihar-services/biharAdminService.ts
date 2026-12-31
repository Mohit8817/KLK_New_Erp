import { authService } from '../../../../services/authService';
import { encryptLaravelId } from '../../../V-Portal/common-services/vendorCommonService';
import { BIHAR_ADMIN_API, ROOT_URL } from '../../Vendor_Management_APIS/Bihar_Vendor_API';

const R2_BASE = (
  (import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ||
  'https://pub-21d2019fecbe4a96a88c93b2f091317a.r2.dev'
).replace(/\/+$/, '');

/* ── Media & Data Helpers ── */
export function parseBiharArrayField(val: unknown): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === 'string' ? item.trim().replace(/\\/g, '/') : String(item ?? '').trim()))
      .filter(Boolean);
  }
  const str = String(val).trim();
  if (!str || str === 'null' || str === 'undefined') return [];
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => (typeof item === 'string' ? item.trim().replace(/\\/g, '/') : String(item ?? '').trim()))
          .filter(Boolean);
      }
    } catch {
      // fall through
    }
  }
  return [str.replace(/\\/g, '/')];
}

export function resolveBiharVendorName(item: any, vendorMap?: Record<string, string>): string {
  if (!item) return '-';
  if (typeof item.vendor_name === 'string' && item.vendor_name.trim()) return item.vendor_name.trim();
  if (typeof item.inst_vendor_name === 'string' && item.inst_vendor_name.trim()) return item.inst_vendor_name.trim();
  if (typeof item.vendor === 'object' && item.vendor !== null) {
    const vName = item.vendor.name || item.vendor.vendor_name || item.vendor.firm || item.vendor.firm_name || item.vendor.company;
    if (vName) return String(vName).trim();
  }
  if (typeof item.vendor === 'string' && item.vendor.trim()) {
    const mapped = vendorMap?.[item.vendor.trim()];
    return mapped || item.vendor.trim();
  }
  if (typeof item.inst_vendor === 'object' && item.inst_vendor !== null) {
    const vName = item.inst_vendor.name || item.inst_vendor.vendor_name || item.inst_vendor.firm || item.inst_vendor.firm_name;
    if (vName) return String(vName).trim();
  }
  if (item.inst_vendor !== undefined && item.inst_vendor !== null && String(item.inst_vendor).trim() !== '') {
    const key = String(item.inst_vendor).trim();
    if (vendorMap?.[key]) return vendorMap[key];
    return item.firm_name ? `${item.firm_name} (#${key})` : `Vendor #${key}`;
  }
  if (typeof item.firm_name === 'string' && item.firm_name.trim()) return item.firm_name.trim();
  return '-';
}

export function getBiharMediaCandidates(path?: string | null): string[] {
  if (!path) return [];
  const rawList = parseBiharArrayField(path);
  const firstPath = rawList[0] ?? '';
  const clean = firstPath.trim().replace(/\\/g, '/').replace(/^uploa\s+ds\//i, 'uploads/');
  if (!clean) return [];
  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return [clean];
  }

  const normalized = clean.startsWith('/') ? clean.slice(1) : clean;
  const filename = normalized.split('/').pop() || normalized;
  const candidates: string[] = [];

  // 1. Primary backend URL
  candidates.push(`${ROOT_URL}/${normalized}`);

  // 2. R2 CDN
  if (R2_BASE) {
    candidates.push(`${R2_BASE}/${normalized}`);
    candidates.push(`${R2_BASE}/${filename}`);
  }

  // 3. Fallback with public/
  candidates.push(`${ROOT_URL}/public/${normalized}`);

  // 4. In case path is missing uploads/
  if (!normalized.startsWith('uploads/')) {
    candidates.push(`${ROOT_URL}/uploads/${normalized}`);
    if (R2_BASE) {
      candidates.push(`${R2_BASE}/uploads/${normalized}`);
    }
  }

  return Array.from(new Set(candidates));
}

export function resolveBiharMediaUrl(path?: string | null): string {
  const candidates = getBiharMediaCandidates(path);
  return candidates[0] || '';
}

/* ── HTTP Fetch with Candidate URLs Fallback ── */
export async function fetchWithCandidateUrls<T = any>(
  urls: string[],
  options: RequestInit = {}
): Promise<T> {
  const token = authService.getToken();
  const baseHeaders: Record<string, string> = {
    Accept: 'application/json',
  };
  if (token) {
    const isSynthetic =
      token.startsWith('klk_user_session_token_') ||
      token.startsWith('klk_vendor_session_token_');
    if (!isSynthetic) {
      baseHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? { ...baseHeaders, ...((options.headers as Record<string, string>) || {}) }
    : { ...baseHeaders, 'Content-Type': 'application/json', ...((options.headers as Record<string, string>) || {}) };

  let lastError: any = null;

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        credentials: 'include',
        ...options,
        headers,
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await response.json();
        if (response.ok) {
          return json;
        }
        // Return parsed json for 400, 404, 409, 422 so caller can read error message, validation errors or empty array
        if (response.status === 400 || response.status === 409 || response.status === 422) {
          return json;
        }
        if (response.status === 404 && json && (json.message?.includes('No site') || json.status === true || json.sites)) {
          return json;
        }

        // Method fallback if 405 (Method Not Allowed)
        const method = (options.method || 'GET').toUpperCase();
        if (response.status === 405 && method === 'GET') {
          try {
            const postRes = await fetch(url, {
              credentials: 'include',
              method: 'POST',
              headers: { ...baseHeaders, 'Content-Type': 'application/json' },
              body: JSON.stringify({}),
            });
            if (postRes.ok) {
              const pJson = await postRes.json().catch(() => null);
              if (pJson) return pJson;
            }
          } catch {}
        } else if (response.status === 405 && method === 'POST') {
          try {
            const getRes = await fetch(url, {
              credentials: 'include',
              method: 'GET',
              headers: baseHeaders,
            });
            if (getRes.ok) {
              const gJson = await getRes.json().catch(() => null);
              if (gJson) return gJson;
            }
          } catch {}
        }

        lastError = new Error(json?.message || `Request failed with status ${response.status}`);
      } else {
        const text = await response.text();
        if (response.ok) {
          try {
            return JSON.parse(text);
          } catch {
            // Received HTML or non-JSON content, skip to next candidate URL
            lastError = new Error(`Received non-JSON response from ${url}`);
            continue;
          }
        }
        lastError = new Error(`HTTP ${response.status}: ${text.slice(0, 100)}`);
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  throw lastError || new Error('All candidate URLs failed to respond');
}

/* ═══════════════════════════════════════════════════════════════════════════
   BIHAR ADMIN SERVICE
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── Normalize SRT 200MW Status Param according to backend controller specs ──
   Backend accepted statuses: assigned, not-assigned, survey-done, survey-pending, verify-pending, verify-done, verify-reject */
export function normalizeSrtStatusParam(status?: string): string {
  if (!status) return '';
  const s = status.toLowerCase().trim();
  if (s === 'complete' || s === 'completed' || s === 'survey-done' || s === 'done' || s === 'survey_done') return 'survey-done';
  if (s === 'pending' || s === 'survey-pending' || s === 'survey_pending') return 'survey-pending';
  if (s === 'total' || s === 'assigned' || s === 'all') return 'assigned';
  if (s === 'not-assigned' || s === 'not_assigned' || s === 'unassigned') return 'not-assigned';
  if (s === 'verify-approved' || s === 'verify-done' || s === 'approved' || s === 'verify_approved' || s === 'verify_complete') return 'verify-done';
  if (s === 'verify-pending' || s === 'verify_pending') return 'verify-pending';
  if (s === 'verify-reject' || s === 'verify-rejected' || s === 'verify_reject' || s === 'rejected') return 'verify-reject';
  return s;
}

export class BiharAdminService {
  /* ─────────────────────────────────────────────────────────────────────────
     3. BIHAR SRT 200MW SURVEY
     ───────────────────────────────────────────────────────────────────────── */

  // GET assign -> vendors & master options
  async getSrt200mwSurveyAssignMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.ASSIGN);
  }

  // GET fetch-site?district=...
  async getSrt200mwSites(district?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.FETCH_SITE(district));
  }

  // POST store-assign-survey
  async storeSrt200mwSurveyAssign(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.STORE_ASSIGN, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  // GET view-assign-survey
  async getViewAssignSrt200mwSurveys() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.VIEW_ASSIGN);
  }

  // POST approval-assign/{id}
  async approveSrt200mwAssign(id: string | number) {
    const urls = BIHAR_ADMIN_API.SRT_200MW_SURVEY.APPROVAL_ASSIGN(id);
    return fetchWithCandidateUrls(urls, {
      method: 'POST',
      body: JSON.stringify({ id, status: 1 }),
    });
  }

  // GET view-survey
  async getViewSrt200mwSurveys() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.VIEW_SURVEY);
  }

  // ANY verify-survey-status
  async verifySrt200mwSurveyStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.VERIFY_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Dashboard
  async getSrt200mwDashboard() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.DASHBOARD);
  }

  async getSrt200mwViewDashboard(status?: string) {
    const norm = normalizeSrtStatusParam(status);
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.VIEW_DASHBOARD(norm || undefined));
  }

  async getSrt200mwVendorWiseData(status: string, vendor: string) {
    const norm = normalizeSrtStatusParam(status) || 'assigned';
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.VENDORWISE_DATA(norm, vendor));
  }

  async getSrt200mwDistrictWiseData(status: string, district: string) {
    const norm = normalizeSrtStatusParam(status) || 'assigned';
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_200MW_SURVEY.DISTRICTWISE_DATA(norm, district));
  }

  /* ─────────────────────────────────────────────────────────────────────────
     4. BIHAR ULA SURVEY
     ───────────────────────────────────────────────────────────────────────── */

  // GET view-survey
  async getViewUlaSurveys() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_SURVEY.VIEW_SURVEY);
  }

  // ANY verify-survey-status
  async verifyUlaSurveyStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_SURVEY.VERIFY_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ANY ajax-verify-survey-status
  async ajaxVerifyUlaSurveyStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_SURVEY.AJAX_VERIFY_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /* ─────────────────────────────────────────────────────────────────────────
     5. BIHAR SSL INSTALLATION
     ───────────────────────────────────────────────────────────────────────── */

  // 5.1 Assignment & Master Data
  async getSslAssignMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.ASSIGN);
  }

  async getSslDistrictsByVolume(volume: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.FETCH_DISTRICT(volume));
  }

  async getSslBlocksByDistrict(district: string, volume?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.FETCH_BLOCK(district, volume));
  }

  async getSslPanchayatsByBlock(block: string, district?: string, volume?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.FETCH_PANCHAYAT(block, district, volume));
  }

  async storeSslAssign(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.STORE_ASSIGN, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getViewAssignSsl() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_ASSIGN);
  }

  async approveSslAssign(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.APPROVAL_ASSIGN(id), {
      method: 'POST',
    });
  }

  // 5.3 Installation Verification
  async getViewSslInstallation(params?: { page?: number; per_page?: number; search?: string }) {
    const qs = new URLSearchParams();
    if (params?.page && params.page > 0) qs.set('page', String(params.page));
    if (params?.per_page && params.per_page > 0) qs.set('per_page', String(params.per_page));
    if (params?.search && params.search.trim()) qs.set('search', params.search.trim());
    const qStr = qs.toString();
    const candidates = BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_INSTALLATION;
    const urls = qStr
      ? (Array.isArray(candidates) ? candidates : [candidates]).map((u) =>
          u.includes('?') ? `${u}&${qStr}` : `${u}?${qStr}`
        )
      : candidates;
    return fetchWithCandidateUrls(urls);
  }

  async verifySslInstallationStatus(payload: object) {
    const res = await fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VERIFY_INSTALLATION_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const isError =
      res?.status === 'error' ||
      res?.status === false ||
      res?.success === false ||
      (typeof res?.error === 'string' && res.error.trim().length > 0) ||
      (res?.errors && typeof res.errors === 'object' && Object.keys(res.errors).length > 0);
    if (isError) {
      let msg = res?.message || res?.error || 'Failed to update installation verification status';
      if (res?.errors && typeof res.errors === 'object') {
        const details = Object.values(res.errors)
          .flat()
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        if (details.length > 0) {
          msg = res?.message && !details.includes(res.message)
            ? `${res.message}: ${details.join(', ')}`
            : details.join(', ');
        }
      }
      throw new Error(msg);
    }
    return res;
  }

  async reverifySslCmsStatus(payload: object) {
    const res = await fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.REVERIFY_CMS_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res?.status === 'error' || res?.status === false || res?.success === false) {
      throw new Error(res?.message || res?.error || 'Failed to reverify CMS status');
    }
    return res;
  }

  // 5.4 Claims & Payment
  async getViewSslClaims() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_CLAIM);
  }

  async getViewSslClaimDetail(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_CLAIM_DETAIL(id));
  }

  async updateSslClaimStatus(payload: object) {
    const res = await fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.UPDATE_CLAIM_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const isError =
      res?.status === 'error' ||
      res?.status === false ||
      res?.success === false ||
      (typeof res?.error === 'string' && res.error.trim().length > 0) ||
      (res?.errors && typeof res.errors === 'object' && Object.keys(res.errors).length > 0);
    if (isError) {
      let msg = res?.message || res?.error || 'Failed to update claim status.';
      if (res?.errors && typeof res.errors === 'object') {
        const details = Object.values(res.errors)
          .flat()
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        if (details.length > 0) {
          msg = res?.message && !details.includes(res.message)
            ? `${res.message}: ${details.join(', ')}`
            : details.join(', ');
        }
      }
      throw new Error(msg);
    }
    return res;
  }

  async downloadSslClaimPdf(
    id: number | string
  ): Promise<{ success: boolean; message?: string }> {
    const token = authService.getToken();
    const headers: Record<string, string> = {
      Accept: 'application/pdf, application/json, */*',
    };
    if (token) {
      const isSynthetic =
        token.startsWith('klk_user_session_token_') ||
        token.startsWith('klk_vendor_session_token_');
      if (!isSynthetic) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const rawId = String(id ?? '').trim();
    const candidates = Array.from(
      new Set(
        BIHAR_ADMIN_API.SSL_INSTALLATION.DOWNLOAD_CLAIM_PDF.flatMap((base) => [
          `${base}?id=${encodeURIComponent(rawId)}`,
          `${base}/${encodeURIComponent(rawId)}`,
        ])
      )
    );
    let lastMsg = 'Failed to download claim PDF.';

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers,
        });
        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          try {
            const json = await res.json();
            lastMsg = json?.message || `Download failed (HTTP ${res.status})`;
          } catch {
            lastMsg = `Download failed (HTTP ${res.status})`;
          }
          if (res.status === 404 || res.status === 405) continue;
          return { success: false, message: lastMsg };
        }

        if (contentType.includes('text/html')) {
          lastMsg = 'Server redirected to HTML instead of returning a PDF.';
          continue;
        }

        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json?.status === false || json?.success === false || json?.errors) {
            return { success: false, message: json?.message || 'Failed to download claim PDF.' };
          }
          const pdfUrl = json?.url || json?.pdf_url || json?.data?.url || json?.data?.pdf_url;
          if (pdfUrl) {
            const resolved = /^https?:/i.test(String(pdfUrl))
              ? String(pdfUrl)
              : `${ROOT_URL}/${String(pdfUrl).replace(/^\/+/, '')}`;
            window.open(resolved, '_blank', 'noopener,noreferrer');
            return { success: true };
          }
          return { success: false, message: json?.message || 'Unexpected JSON response instead of PDF.' };
        }

        const blob = await res.blob();
        const disposition = res.headers.get('content-disposition') || '';
        const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
        const filename = match?.[1] ? decodeURIComponent(match[1]) : `Bihar_SSL_Claim_${rawId}.pdf`;

        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        return { success: true };
      } catch (err: any) {
        lastMsg = err?.message || lastMsg;
      }
    }

    return { success: false, message: lastMsg };
  }

  async getViewSslPayments(filters?: { from?: string; to?: string; from_date?: string; to_date?: string; vendor?: string }) {
    let urls = BIHAR_ADMIN_API.SSL_INSTALLATION.PAYMENT_VIEW;
    if (filters) {
      const fromVal = filters.from_date || filters.from;
      const toVal = filters.to_date || filters.to;
      const qs = new URLSearchParams();
      if (fromVal) {
        qs.set('from_date', fromVal);
        qs.set('from', fromVal);
      }
      if (toVal) {
        qs.set('to_date', toVal);
        qs.set('to', toVal);
      }
      if (filters.vendor) qs.set('vendor', filters.vendor);
      if (qs.toString()) {
        urls = urls.map((u) => `${u}?${qs.toString()}`);
      }
    }
    return fetchWithCandidateUrls(urls);
  }

  async updateSslPaymentStatus(payload: object) {
    const res = await fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.PAYMENT_UPDATE_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const isError =
      res?.status === 'error' ||
      res?.status === false ||
      res?.success === false ||
      (typeof res?.error === 'string' && res.error.trim().length > 0) ||
      (res?.errors && typeof res.errors === 'object' && Object.keys(res.errors).length > 0);
    if (isError) {
      let msg = res?.message || res?.error || 'Failed to update payment status.';
      if (res?.errors && typeof res.errors === 'object') {
        const details = Object.values(res.errors)
          .flat()
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        if (details.length > 0) {
          msg = res?.message && !details.includes(res.message)
            ? `${res.message}: ${details.join(', ')}`
            : details.join(', ');
        }
      }
      throw new Error(msg);
    }
    return res;
  }

  // 5.5 Supply Inspection & Installation Inspection
  async getViewSslSupplyInspections() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_SUPPLY_INSPECTION);
  }

  async updateSslSupplyInspectionStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.SUPPLY_INSPECTION_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async downloadSslSupplyInspectionClaimPdf(
    id: number | string,
    inspCode?: string
  ): Promise<{ success: boolean; message?: string }> {
    const token = authService.getToken();
    const headers: Record<string, string> = {
      Accept: 'application/pdf, application/json, */*',
    };
    if (token) {
      const isSynthetic =
        token.startsWith('klk_user_session_token_') ||
        token.startsWith('klk_vendor_session_token_');
      if (!isSynthetic) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const rawId = String(id ?? '').trim();
    const candidates = Array.from(
      new Set(
        BIHAR_ADMIN_API.SSL_INSTALLATION.SUPPLY_INSPECTION_CLAIM_PDF.flatMap((base) => [
          `${base}?id=${encodeURIComponent(rawId)}`,
          `${base}/${encodeURIComponent(rawId)}`,
        ])
      )
    );
    let lastMsg = 'Failed to download claim PDF.';

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers,
        });
        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          try {
            const json = await res.json();
            lastMsg = json?.message || `Download failed (HTTP ${res.status})`;
          } catch {
            lastMsg = `Download failed (HTTP ${res.status})`;
          }
          if (res.status === 404 || res.status === 405) continue;
          return { success: false, message: lastMsg };
        }

        if (contentType.includes('text/html')) {
          lastMsg = 'Server redirected to HTML instead of returning a PDF.';
          continue;
        }

        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json?.status === false || json?.success === false || json?.errors) {
            return { success: false, message: json?.message || 'Failed to download claim PDF.' };
          }
          const pdfUrl = json?.url || json?.pdf_url || json?.data?.url || json?.data?.pdf_url;
          if (pdfUrl) {
            const resolved = /^https?:/i.test(String(pdfUrl))
              ? String(pdfUrl)
              : `${ROOT_URL}/${String(pdfUrl).replace(/^\/+/, '')}`;
            window.open(resolved, '_blank', 'noopener,noreferrer');
            return { success: true };
          }
          return { success: false, message: json?.message || 'Unexpected JSON response instead of PDF.' };
        }

        const blob = await res.blob();
        const disposition = res.headers.get('content-disposition') || '';
        const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
        const safeCode = inspCode && inspCode !== '-' ? inspCode.replace(/[^\w-]+/g, '_') : rawId;
        const filename = match?.[1] ? decodeURIComponent(match[1]) : `Bihar_SSL_Supply_Claim_${safeCode}.pdf`;

        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        return { success: true };
      } catch (err: any) {
        lastMsg = err?.message || lastMsg;
      }
    }

    return { success: false, message: lastMsg };
  }

  async getViewSslInspectionRequests() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_INSPECTION_REQUEST);
  }

  async getViewSslInspectionLights(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VIEW_INSPECTION(id));
  }

  async updateSslInspectionStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.INSPECTION_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // 5.6 SSL Dashboard
  async getSslDashboard(volume: string = 'all') {
    const urls = BIHAR_ADMIN_API.SSL_INSTALLATION.DASHBOARD.map((u) => `${u}?volume=${encodeURIComponent(volume)}`);
    return fetchWithCandidateUrls(urls);
  }

  async getSslDashboardViewData(volume: string = 'all', status?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.DASHBOARD_VIEW_DATA(volume, status));
  }

  async getSslVendorwiseViewData(status: string, vendor: string, volume?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.VENDORWISE_VIEW_DATA(status, vendor, volume));
  }

  async getSslDistrictwiseViewData(status: string, district: string, volume?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_INSTALLATION.DISTRICTWISE_VIEW_DATA(status, district, volume));
  }

  /* ─────────────────────────────────────────────────────────────────────────
     6. BIHAR SRT INSTALLATION
     ───────────────────────────────────────────────────────────────────────── */

  async getSrtAssignMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.ASSIGN);
  }

  async getSrtDistricts(state: string = 'bihar') {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.FETCH_DISTRICT(state));
  }

  async getSrtSites(district?: string, state?: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.FETCH_SITE(district, state));
  }

  async storeSrtAssign(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.STORE_ASSIGN, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getEditSrtAssign(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.EDIT_ASSIGN(id));
  }

  async updateSrtAssign(id: string | number, body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.UPDATE_ASSIGN(id), {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getViewAssignSrt() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VIEW_ASSIGN);
  }

  async getViewAssignSrtDetails(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VIEW_ASSIGN_DETAILS(id));
  }

  async getVerifySrtAssign() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VERIFY);
  }

  async approveSrtAssign(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.APPROVAL_ASSIGN(id), {
      method: 'POST',
    });
  }

  async getViewSrtInstallation() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VIEW_INSTALLATION);
  }

  async verifySrtInstallationStatus(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VERIFY_INSTALLATION_STATUS, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async verifySrtInstallationDocStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VERIFY_INSTALLATION_DOC_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getViewSrtClaims() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VIEW_CLAIMS);
  }

  async updateSrtClaimStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.UPDATE_CLAIM_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateSrtInspectionStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.INSPECTION_UPDATE_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getViewSrtPayments(filters?: { from?: string; to?: string; from_date?: string; to_date?: string; vendor?: string }) {
    let urls = BIHAR_ADMIN_API.SRT_INSTALLATION.PAYMENT_VIEW;
    if (filters) {
      const fromVal = filters.from_date || filters.from;
      const toVal = filters.to_date || filters.to;
      const qs = new URLSearchParams();
      if (fromVal) {
        qs.set('from_date', fromVal);
        qs.set('from', fromVal);
      }
      if (toVal) {
        qs.set('to_date', toVal);
        qs.set('to', toVal);
      }
      if (filters.vendor) qs.set('vendor', filters.vendor);
      if (qs.toString()) {
        urls = urls.map((u) => `${u}?${qs.toString()}`);
      }
    }
    return fetchWithCandidateUrls(urls);
  }

  async updateSrtPaymentStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.PAYMENT_UPDATE_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async verifySrtPay3(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VERIFY_PAY3, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // SRT Dashboard
  async getSrtDashboard() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.DASHBOARD);
  }

  async getSrtDashboardViewData(status: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.DASHBOARD_VIEW_DATA(status));
  }

  async getSrtVendorwiseData(status: string, vendor: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.VENDORWISE_DATA(status, vendor));
  }

  async getSrtDistrictwiseData(status: string, district: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_INSTALLATION.DISTRICTWISE_DATA(status, district));
  }

  /* ─────────────────────────────────────────────────────────────────────────
     7. BIHAR ULA INSTALLATION
     ───────────────────────────────────────────────────────────────────────── */
  async getUlaAssignMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.ASSIGN);
  }

  async getUlaAssignForm() {
    return this.getUlaAssignMaster();
  }

  async getUlaDistricts(volume: string = 'all') {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.FETCH_DISTRICT(volume));
  }

  async getUlaBlocks(arg1?: any, arg2?: any) {
    let volume: string | undefined;
    let district: string | undefined;

    if (arg1 && typeof arg1 === 'object') {
      volume = arg1.volume ? String(arg1.volume).trim() : undefined;
      district = arg1.district ? String(arg1.district).trim() : undefined;
    } else if (typeof arg1 === 'string' && typeof arg2 === 'string') {
      volume = arg1.trim();
      district = arg2.trim();
    } else if (typeof arg1 === 'string') {
      district = arg1.trim();
    }

    const baseList = BIHAR_ADMIN_API.ULA_INSTALLATION.FETCH_BLOCK;
    const candidates: string[] = [];

    baseList.forEach((baseUrl) => {
      const qs = new URLSearchParams();
      if (volume) qs.set('volume', volume);
      if (district) qs.set('district', district);
      const query = qs.toString();
      if (query) {
        candidates.push(`${baseUrl}?${query}`);
      }

      if (district) {
        const pathUrl = baseUrl.replace(/\/fetch-block\/?$/, `/fetch-block/${encodeURIComponent(district)}`);
        if (volume) {
          candidates.push(`${pathUrl}?volume=${encodeURIComponent(volume)}`);
        } else {
          candidates.push(pathUrl);
        }
      }

      candidates.push(baseUrl);
    });

    return fetchWithCandidateUrls(Array.from(new Set(candidates)));
  }

  async getUlaVillages(arg1?: any, arg2?: any, arg3?: any) {
    let volume: string | undefined;
    let district: string | undefined;
    let block: string | undefined;

    if (arg1 && typeof arg1 === 'object') {
      volume = arg1.volume ? String(arg1.volume).trim() : undefined;
      district = arg1.district ? String(arg1.district).trim() : undefined;
      block = arg1.block ? String(arg1.block).trim() : undefined;
    } else {
      block = typeof arg1 === 'string' ? arg1.trim() : undefined;
      district = typeof arg2 === 'string' ? arg2.trim() : undefined;
      volume = typeof arg3 === 'string' ? arg3.trim() : undefined;
    }

    const baseList = BIHAR_ADMIN_API.ULA_INSTALLATION.FETCH_VILLAGE;
    const candidates: string[] = [];

    baseList.forEach((baseUrl) => {
      const qs = new URLSearchParams();
      if (volume) qs.set('volume', volume);
      if (district) qs.set('district', district);
      if (block) qs.set('block', block);
      const query = qs.toString();
      if (query) {
        candidates.push(`${baseUrl}?${query}`);
      }

      if (block) {
        const pathUrl = baseUrl.replace(/\/fetch-village\/?$/, `/fetch-village/${encodeURIComponent(block)}`);
        const subQs = new URLSearchParams();
        if (district) subQs.set('district', district);
        if (volume) subQs.set('volume', volume);
        if (subQs.toString()) {
          candidates.push(`${pathUrl}?${subQs.toString()}`);
        } else {
          candidates.push(pathUrl);
        }
      }

      candidates.push(baseUrl);
    });

    return fetchWithCandidateUrls(Array.from(new Set(candidates)));
  }

  async getUlaBeneficiaries(arg1?: any, arg2?: any, arg3?: any, arg4?: any) {
    let volume: string | undefined;
    let district: string | undefined;
    let block: string | undefined;
    let village: string | undefined;

    if (arg1 && typeof arg1 === 'object') {
      volume = arg1.volume ? String(arg1.volume).trim() : undefined;
      district = arg1.district ? String(arg1.district).trim() : undefined;
      block = arg1.block ? String(arg1.block).trim() : undefined;
      village = arg1.village ? String(arg1.village).trim() : undefined;
    } else {
      village = typeof arg1 === 'string' ? arg1.trim() : undefined;
      block = typeof arg2 === 'string' ? arg2.trim() : undefined;
      district = typeof arg3 === 'string' ? arg3.trim() : undefined;
      volume = typeof arg4 === 'string' ? arg4.trim() : undefined;
    }

    // Backend requires volume, district, block, and village. If any missing, do not call to avoid 422
    if (!volume || !district || !block || !village) {
      return { status: false, message: 'volume, district, block, and village are all required to fetch beneficiaries.', data: [] };
    }

    const baseList = BIHAR_ADMIN_API.ULA_INSTALLATION.FETCH_BENEFICIARY_NAME;
    const qs = new URLSearchParams();
    qs.set('volume', volume);
    qs.set('district', district);
    qs.set('block', block);
    qs.set('village', village);
    const query = qs.toString();

    const urls = baseList.map((u) => `${u}?${query}`);
    return fetchWithCandidateUrls(urls);
  }

  async storeUlaAssign(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.STORE_ASSIGN, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getViewAssignUla() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_ASSIGN);
  }

  async approveUlaAssign(id: string | number) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.APPROVAL_ASSIGN(id), {
      method: 'POST',
    });
  }

  async approvalUlaAssign(id: string | number) {
    return this.approveUlaAssign(id);
  }

  async getViewUlaInstallation() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_INSTALLATION);
  }

  async verifyUlaInstallationStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VERIFY_INSTALLATION_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getViewUlaDocument() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_DOCUMENT);
  }

  async verifyUlaDocStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VERIFY_INSTALLATION_DOC_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getViewUlaClaim() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_CLAIM);
  }

  async updateUlaClaimStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.UPDATE_CLAIM_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async downloadUlaClaimPdf(id: number | string): Promise<{ success: boolean; message?: string }> {
    const token = authService.getToken();
    const headers: Record<string, string> = {
      Accept: 'application/pdf, application/json, */*',
    };
    if (token) {
      const isSynthetic =
        token.startsWith('klk_user_session_token_') ||
        token.startsWith('klk_vendor_session_token_');
      if (!isSynthetic) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const rawId = String(id ?? '').trim();
    const encryptedId = /^\d+$/.test(rawId) ? await encryptLaravelId(rawId) : rawId;
    const candidates = BIHAR_ADMIN_API.ULA_INSTALLATION.DOWNLOAD_CLAIM_PDF(encryptedId);
    let lastMsg = 'Failed to download claim PDF.';

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers,
        });
        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          try {
            const json = await res.json();
            lastMsg = json?.message || `Download failed (HTTP ${res.status})`;
          } catch {
            lastMsg = `Download failed (HTTP ${res.status})`;
          }
          continue;
        }

        if (contentType.includes('text/html')) {
          lastMsg = 'Server redirected to HTML instead of returning a PDF.';
          continue;
        }

        if (contentType.includes('application/json')) {
          const json = await res.json();
          if (json?.status === false || json?.success === false || json?.errors) {
            return { success: false, message: json?.message || 'Failed to download claim PDF.' };
          }
          const pdfUrl = json?.url || json?.pdf_url || json?.data?.url;
          if (pdfUrl) {
            const resolved = /^https?:/i.test(String(pdfUrl))
              ? String(pdfUrl)
              : `${ROOT_URL}/${String(pdfUrl).replace(/^\/+/, '')}`;
            window.open(resolved, '_blank', 'noopener,noreferrer');
            return { success: true };
          }
          return { success: false, message: json?.message || 'Unexpected JSON response instead of PDF.' };
        }

        const blob = await res.blob();
        const disposition = res.headers.get('content-disposition') || '';
        const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
        const filename = match?.[1] ? decodeURIComponent(match[1]) : `Bihar_ULA_Claim_${id}.pdf`;

        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
        return { success: true };
      } catch (err: any) {
        lastMsg = err?.message || lastMsg;
      }
    }

    return { success: false, message: lastMsg };
  }

  async getViewUlaPayments(filters?: { from?: string; to?: string; from_date?: string; to_date?: string; vendor?: string; status?: string }) {
    let urls = BIHAR_ADMIN_API.ULA_INSTALLATION.PAYMENT_VIEW;
    if (filters) {
      const fromVal = filters.from_date || filters.from;
      const toVal = filters.to_date || filters.to;
      const qs = new URLSearchParams();
      if (fromVal) {
        qs.set('from_date', fromVal);
        qs.set('from', fromVal);
      }
      if (toVal) {
        qs.set('to_date', toVal);
        qs.set('to', toVal);
      }
      if (filters.vendor) qs.set('vendor', filters.vendor);
      if (filters.status) qs.set('status', filters.status);
      if (qs.toString()) {
        urls = urls.map((u) => `${u}?${qs.toString()}`);
      }
    }
    return fetchWithCandidateUrls(urls);
  }

  async getViewUlaPayment(filters?: { from?: string; to?: string; vendor?: string; status?: string }) {
    return this.getViewUlaPayments(filters);
  }

  async updateUlaPaymentStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.PAYMENT_UPDATE_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getUlaDashboard() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.DASHBOARD);
  }

  async getUlaInstallationDashboard() {
    return this.getUlaDashboard();
  }

  async getViewUlaDashboard(status: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_DASHBOARD(status));
  }

  async getViewUlaDashboardVendorwise(status: string, vendor: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_DASHBOARD_VENDORWISE(status, vendor));
  }

  async getViewUlaDashboardDistrictwise(status: string, district: string) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_DASHBOARD_DISTRICTWISE(status, district));
  }

  async getViewUlaStructure() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.VIEW_STRUCTURE);
  }

  async verifyUlaStructureStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.STRUCTURE_VERIFY_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateUlaStructureVerifyStatus(payload: object) {
    return this.verifyUlaStructureStatus(payload);
  }

  async updateUlaModuleSerial(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.ULA_INSTALLATION.MODULE_SERIAL_UPDATE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /* ─────────────────────────────────────────────────────────────────────────
     8. BIHAR SSL AMC
     ───────────────────────────────────────────────────────────────────────── */
  async getSslAmcAssignVendorMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.ASSIGN_VENDOR);
  }

  async assignSslAmc(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.ASSIGN, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getSslAmcVendors(state = 'bihar') {
    const urls = BIHAR_ADMIN_API.SSL_AMC.GET_VENDOR.map(
      (u) => `${u}${u.includes('?') ? '&' : '?'}state=${encodeURIComponent(state)}`
    );
    return fetchWithCandidateUrls(urls);
  }

  async getSslAmcDistricts(state = 'bihar') {
    const urls = BIHAR_ADMIN_API.SSL_AMC.GET_DISTRICT.map(
      (u) => `${u}${u.includes('?') ? '&' : '?'}state=${encodeURIComponent(state)}`
    );
    return fetchWithCandidateUrls(urls);
  }

  async getSslAmcBlocks(district?: string, state = 'bihar') {
    const params = new URLSearchParams({ state });
    if (district) params.set('district', district);
    const qs = params.toString();
    const urls = BIHAR_ADMIN_API.SSL_AMC.GET_BLOCKS.map((u) => `${u}${u.includes('?') ? '&' : '?'}${qs}`);
    return fetchWithCandidateUrls(urls);
  }

  async getSslAmcPanchayats(block?: string, district?: string, state = 'bihar') {
    const params = new URLSearchParams({ state });
    if (district) params.set('district', district);
    if (block) params.set('block', block);
    const qs = params.toString();
    const urls = BIHAR_ADMIN_API.SSL_AMC.GET_PANCHAYATS.map((u) => `${u}${u.includes('?') ? '&' : '?'}${qs}`);
    return fetchWithCandidateUrls(urls);
  }

  async getSslAmcWards(panchayat?: string, district?: string, block?: string, state = 'bihar') {
    const params = new URLSearchParams({ state });
    if (district) params.set('district', district);
    if (block) params.set('block', block);
    if (panchayat) params.set('panchayat', panchayat);
    const qs = params.toString();
    const urls = BIHAR_ADMIN_API.SSL_AMC.GET_WARD.map((u) => `${u}${u.includes('?') ? '&' : '?'}${qs}`);
    return fetchWithCandidateUrls(urls);
  }

  async getViewSslAmcData() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.VIEW_DATA);
  }

  async getVerifySslAmc() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.VERIFY_AMC);
  }

  async verifySslAmcStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.VERIFY_AMC_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getSslAmcDashboard() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SSL_AMC.AMC_DASHBOARD);
  }

  /* ─────────────────────────────────────────────────────────────────────────
     9. BIHAR SRT AMC
     ───────────────────────────────────────────────────────────────────────── */
  async getSrtAmcAssignVendorMaster() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.ASSIGN_VENDOR);
  }

  async getSrtAmcDistricts(state = 'bihar') {
    const urls = BIHAR_ADMIN_API.SRT_AMC.GET_DISTRICT_NAME.map(
      (u) => `${u}${u.includes('?') ? '&' : '?'}state=${encodeURIComponent(state)}`
    );
    return fetchWithCandidateUrls(urls);
  }

  async getSrtAmcSites(district?: string, state = 'bihar') {
    const params = new URLSearchParams({ state });
    if (district) params.set('district', district);
    const qs = params.toString();
    const urls = BIHAR_ADMIN_API.SRT_AMC.GET_SITE_NAME.map((u) => `${u}${u.includes('?') ? '&' : '?'}${qs}`);
    return fetchWithCandidateUrls(urls);
  }

  async getViewAssignSrtAmc() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.VIEW_ASSIGN);
  }

  async assignSrtAmc(body: FormData | object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.ASSIGN_AMC, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  async getViewInstallationSrtAmc() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.VIEW_INSTALLATION_AMC);
  }

  async verifySrtAmcStatus(payload: object) {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.VERIFY_AMC_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getSrtAmcDashboard() {
    return fetchWithCandidateUrls(BIHAR_ADMIN_API.SRT_AMC.AMC_DASHBOARD);
  }
}

export const biharAdminService = new BiharAdminService();
export default biharAdminService;