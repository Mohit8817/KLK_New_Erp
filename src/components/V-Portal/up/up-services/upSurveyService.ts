import { authService } from '../../../../services/authService';
import { V_PORTAL_API_BASE_URL } from '../../V_Portal_APIS/vPortalEnv';
import { UP_SURVEY_API } from '../../V_Portal_APIS/UP_Survey_API';
import { extractStringList } from './upComplaintService';
import { extractBackendError } from '../../common-services/vPortalFormUtils';

/* ── Base URLs for Media Resolution ── */
const BACKEND_BASE = V_PORTAL_API_BASE_URL
  .replace(/\/api(\/.*)?$/i, '')
  .replace(/\/+$/, '');

const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');

export function getUpSurveyMediaUrl(path?: string | null): string {
  if (!path || typeof path !== 'string') return '';
  const clean = path.trim();
  if (!clean) return '';

  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }

  if (clean.startsWith('r2:')) {
    const key = clean.slice(3).replace(/^\/+/, '');
    if (R2_BASE) return `${R2_BASE}/${key}`;
    return `${BACKEND_BASE}/uploads/${key}`;
  }

  const normalized = clean.replace(/^\/+/, '');
  if (normalized.startsWith('uploads/') || normalized.startsWith('storage/')) {
    return `${BACKEND_BASE}/${normalized}`;
  }

  if (normalized.startsWith('upload_images/')) {
    return `${BACKEND_BASE}/${normalized}`;
  }

  // If path is a date-prefixed SSL folder like "2026-11-02_UPSSL-0301/image1-..."
  if (/\d{4}-\d{2}-\d{2}_/.test(normalized)) {
    return `${BACKEND_BASE}/upload_images/ssl/${normalized}`;
  }

  return `${BACKEND_BASE}/uploads/${normalized}`;
}

function getAuthToken(): string | null {
  return (
    authService.getToken() ||
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token') ||
    sessionStorage.getItem('token') ||
    null
  );
}

const makeHeaders = (isMultipart = false): HeadersInit => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

/* ── Generic API Request Helper ── */
async function apiRequest<T = any>(
  url: string,
  options: {
    method?: string;
    body?: any;
    isMultipart?: boolean;
  } = {}
): Promise<{ status: boolean; message?: string; data?: T; [key: string]: any }> {
  const method = options.method || 'GET';
  const headers = makeHeaders(options.isMultipart);

  const init: RequestInit = {
    method,
    headers,
  };

  if (options.body) {
    if (options.isMultipart || typeof options.body === 'string') {
      init.body = options.body;
    } else {
      init.body = JSON.stringify(options.body);
    }
  }

  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    let json: any = null;

    if (contentType.includes('application/json')) {
      json = await res.json();
    } else {
      const text = await res.text();
      try {
        json = JSON.parse(text);
      } catch {
        json = { status: res.ok, message: text };
      }
    }

    if (!res.ok || json?.status === false || json?.success === false || json?.errors) {
      const extracted = extractBackendError(json, `Request failed with HTTP ${res.status}`);
      return {
        status: false,
        message: extracted.message,
        errors: json?.errors || extracted.rawErrors,
        ...json,
      };
    }

    // Bare JSON array responses must not be spread into an object
    if (Array.isArray(json)) {
      return { status: true, data: json as unknown as T };
    }

    if (json && typeof json === 'object') {
      return { status: true, ...json };
    }

    return { status: true, data: json };
  } catch (err: any) {
    console.error(`UP Survey API Error [${method} ${url}]:`, err);
    const extracted = extractBackendError(err, err?.message || 'Network request failed. Please check connection.');
    return {
      status: false,
      message: extracted.message,
    };
  }
}

/* ─────────────────────────────────────────────────────────────
   Types: UP Resco Survey (VendorUpRescoSurveyController)
   ───────────────────────────────────────────────────────────── */
export interface UpRescoPendingSite {
  id: number;
  uid: string;
  state: string;
  district: string;
  dept_name?: string;
  site_name: string;
  address?: string;
  ca_no?: string;
  division?: string;
  sub_division?: string;
  [key: string]: any;
}

export interface UpRescoSurveySiteDetail {
  id: number;
  uid: string;
  state: string;
  project?: string;
  district: string;
  site_name: string;
  address?: string;
  survey_status?: number;
  dept_name?: string;
  division?: string;
  sub_division?: string;
  ca_no?: string;
  location?: string;
  [key: string]: any;
}

export interface UpRescoSurveyRecord {
  id: number;
  uid?: string;
  state?: string;
  district?: string;
  division?: string;
  sub_division?: string;
  dept_name?: string;
  site_name?: string;
  site_address?: string;
  ca_no?: string;
  survey_address?: string;
  near_landmark?: string;
  agency_person_name?: string;
  agency_person_contact?: string;
  nodal_person?: string;
  contact_nodal?: string;
  latitude?: string | number;
  longitude?: string | number;
  load_type?: string;
  connection_phase?: string;
  meter_connection?: string;
  meter_number?: string;
  meter_type?: string;
  sanction_load?: string | number;
  connected_load?: string | number;
  grid_power?: string;
  all_3_phase_ltdb?: string;
  missing_phase?: string;
  ltdb_present?: string;
  roof_condition?: string;
  area_roof?: string | number;
  free_space_solar?: string | number;
  free_space_inverter?: string | number;
  earth_pit?: string;
  site_feasible?: string;
  survey_remarks?: string;
  age_of_building?: string | number;
  building_age?: string | number;
  roof_access?: string;
  rooftop_height?: string | number;
  parapet_height?: string | number;
  floors_number?: string | number;
  water_source?: string;
  site_access?: string;
  site_distance?: string | number;
  building_image?: string;
  image1?: string;
  roof_image?: string;
  image2?: string;
  control_room_image?: string;
  image3?: string;
  image4?: string;
  image5?: string;
  pdf_file?: string;
  pdf?: string;
  bos_status?: number;
  bos_file?: string;
  bos_remarks?: string;
  survey_status?: number;
  survey_date?: string;
  created_by?: string | number;
  updated_by?: string | number;
  [key: string]: any;
}

export interface UpRescoSurveyCounts {
  total: number;
  complete: number;
  pending: number;
}

export interface UpRescoAssignedBatch {
  id: number;
  state: string;
  type: string;
  purpose: string;
  site_name?: string;
  site_names?: string[];
  vendor_name?: string;
  assign_date?: string;
  district?: string;
  file?: string;
  remarks?: string;
  status?: number;
  [key: string]: any;
}

export interface UpRescoBosMaterialItem {
  id?: number;
  product_id: number;
  qty: string | number;
  unit: string;
  product_remarks?: string;
  product_name?: string;
}

export interface UpRescoBosProductData {
  resco: {
    id: number;
    site_name: string;
    bos_status: number;
    [key: string]: any;
  };
  products: Array<{
    id: number;
    name: string;
    [key: string]: any;
  }>;
  resco_bos: {
    id?: number;
    site_id: number;
    req_date?: string;
    vendor_name?: string;
    site_name?: string;
    remarks?: string;
    materials?: UpRescoBosMaterialItem[];
    [key: string]: any;
  } | null;
}

/* ─────────────────────────────────────────────────────────────
   Types: UP SSL Survey (VendorUpSSlSurveyController)
   ───────────────────────────────────────────────────────────── */
export interface UpSslSiteDropdownItem {
  id: number;
  uid: string;
  site_name?: string;
}

export interface UpSslSiteImageEntry {
  image1?: string | null;
  image2?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
  lognitude?: string | number | null;
  mode?: string | null;
  date?: string | null;
  remarks?: string | null;
  [key: string]: any;
}

export interface UpSslSiteRecord {
  id: number;
  s_no?: number | string | null;
  fy?: string | null;
  financial_year?: string | null;
  state?: string | null;
  district?: string | null;
  block?: string | null;
  village?: string | null;
  scheme?: string | null;
  vendor?: string | null;
  uid?: string | null;
  beneficiary_name?: string | null;
  contact?: string | null;
  contact_no?: string | null;
  material_supply?: string | null;
  supply_date?: string | null;
  install?: string | null;
  installed_date?: string | null;
  payment_85?: string | null;
  amc1?: string | null;
  amc2?: string | null;
  amc3?: string | null;
  amc4?: string | null;
  amc5?: string | null;
  doc_submit?: string | null;
  document_submitted?: string | null;
  remarks?: string | null;
  v_status?: number | string | null;
  v_date?: string | null;
  survey_status?: number | string | null;
  images?: UpSslSiteImageEntry[];
  [key: string]: any;
}

export interface UpSslViewDataResponse {
  total: number;
  incomplete_count: number;
  complete_count: number;
  incomplete_ssl: UpSslSiteRecord[];
  complete_ssl: UpSslSiteRecord[];
}

export interface UpSslCompletedDetailsResponse {
  ssl: UpSslSiteRecord;
  upload: Array<{
    id: number;
    fid?: number;
    type?: string;
    image1?: string | null;
    image2?: string | null;
    latitude?: string | number | null;
    lognitude?: string | number | null;
    mode?: string | null;
    remarks?: string | null;
    [key: string]: any;
  }>;
}

/* ─────────────────────────────────────────────────────────────
   Types: UP SRT Survey
   ───────────────────────────────────────────────────────────── */
export interface UpSrtSurveyRecord {
  id: number | string;
  state?: string;
  company_id?: number | string;
  created_by?: number | string;
  survey_date?: string;
  district?: string;
  block?: string;
  panchayat?: string;
  village?: string;
  ward_no?: string;
  address?: string;
  latitude?: string | number;
  longitude?: string | number;
  beneficiary_name?: string;
  phone_no?: string;
  email?: string;
  aadhaar_number?: string;
  pan_no?: string;
  ca_no?: string;
  sanctioned_load?: string | number;
  load_demand?: string | number;
  consumption?: string | number;
  quotation?: string | number;
  sq_ft?: string | number;
  bank_name?: string;
  account_holder_name?: string;
  account_no?: string;
  ifsc_code?: string;
  remark?: string;
  adhar_card_photo?: string;
  adhar_card_photo_url?: string;
  pan_card_photo?: string;
  pan_card_photo_url?: string;
  electricity_bill_photo?: string;
  electricity_bill_photo_url?: string;
  bank_passbook_photo?: string;
  bank_passbook_photo_url?: string;
  rooftop_photo?: string;
  rooftop_photo_url?: string;
  verifier?: { id: number; name: string } | null;
  verification?: string | number;
  verify_status?: string | number;
  verify_by?: string;
  // Legacy fallback fields
  beneficiary?: string;
  phone?: string;
  aadhaar_no?: string;
  area_sqft?: string;
  bank?: string;
  account_holder?: string;
  ifsc?: string;
  aadhaar_photo?: string;
  pan_photo?: string;
  electricity_bill?: string;
  bank_passbook?: string;
  [key: string]: any;
}

/* ─────────────────────────────────────────────────────────────
   Service Implementation
   ───────────────────────────────────────────────────────────── */
export const upSurveyService = {
  /* ============================================================
     UP Resco Survey (11 Controller Methods)
     ============================================================ */

  // 1. List pending survey sites
  async getRescoPendingSites(): Promise<UpRescoPendingSite[]> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.PENDING_SITES);
    if (res.status) {
      if (Array.isArray(res.sites)) return res.sites;
      if (Array.isArray(res.data)) return res.data;
    }
    return [];
  },

  // 2. Fetch site detail (?srt_id=xx)
  async getRescoSiteDetail(srtId: number | string): Promise<UpRescoSurveySiteDetail | null> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.SITE_DETAIL(srtId));
    if (res.status) {
      if (res.srt) return res.srt;
      if (res.data) return res.data;
    }
    return null;
  },

  // 3. Store survey (POST multipart/form-data)
  async storeRescoSurvey(
    formData: FormData
  ): Promise<{ status: boolean; message: string; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.STORE_SURVEY, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'Survey Complete Successfully!!!' : 'Failed to save survey.'),
      errors: res.errors,
    };
  },

  // 4. View completed surveys and counts
  async getViewRescoSurveys(): Promise<{
    resco: UpRescoSurveyRecord[];
    survey_detail: UpRescoSurveyCounts;
  }> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.VIEW_SURVEY);
    const fallback = {
      resco: [],
      survey_detail: { total: 0, complete: 0, pending: 0 },
    };
    if (res.status) {
      const list = Array.isArray(res.resco) ? res.resco : Array.isArray(res.data) ? res.data : [];
      const counts = res.survey_detail || {
        total: list.length,
        complete: list.filter((x: any) => Number(x.survey_status) === 1 || x.survey_status === '1').length,
        pending: list.filter((x: any) => Number(x.survey_status) === 0 || x.survey_status === '0').length,
      };
      return {
        resco: list,
        survey_detail: {
          total: Number(counts.total ?? list.length),
          complete: Number(counts.complete ?? 0),
          pending: Number(counts.pending ?? 0),
        },
      };
    }
    return fallback;
  },

  // 5. Fetch survey for edit
  async getRescoSurveyForEdit(id: number | string): Promise<UpRescoSurveyRecord | null> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.GET_SURVEY_FOR_EDIT(id));
    if (res.status) {
      if (res.resco) return res.resco;
      if (res.data) return res.data;
    }
    return null;
  },

  // 6. Update survey store (POST multipart/form-data)
  async updateRescoSurveyStore(
    id: number | string,
    formData: FormData
  ): Promise<{ status: boolean; message: string; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.UPDATE_SURVEY_STORE(id), {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'Survey Updated Successfully!!!' : 'Failed to update survey.'),
      errors: res.errors,
    };
  },

  // 7. View assigned surveys
  async getViewAssignedRescoSurveys(): Promise<UpRescoAssignedBatch[]> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.ASSIGNED_SURVEYS);
    if (res.status) {
      if (Array.isArray(res.survey)) return res.survey;
      if (Array.isArray(res.data)) return res.data;
    }
    return [];
  },

  // 8. BOS file submit (POST multipart/form-data)
  async submitRescoBos(
    formData: FormData
  ): Promise<{ status: boolean; message: string; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.BOS_SUBMIT, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'BOS Submit Successfully!!!' : 'Failed to submit BOS file.'),
      errors: res.errors,
    };
  },

  // 9. Fetch BOS products for a site
  async fetchRescoBosProducts(siteId: number | string): Promise<UpRescoBosProductData | null> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.BOS_PRODUCT_FETCH, {
      method: 'POST',
      body: { id: siteId },
    });
    if (res.status) {
      if (res.data && typeof res.data === 'object') return res.data as UpRescoBosProductData;
      if (res.products || res.resco) return res as unknown as UpRescoBosProductData;
    }
    return null;
  },

  // 10. Save BOS products
  async storeRescoBosProducts(
    payload: {
      site_id: number | string;
      required_date: string;
      vendor_name: string;
      site_name: string;
      remarks?: string;
      products: number[];
      quantities: (number | string)[];
      units: string[];
      product_remarks?: string[];
    }
  ): Promise<{ status: boolean; message: string; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.RESCO.BOS_PRODUCT_STORE, {
      method: 'POST',
      body: payload,
    });
    return {
      status: !!res.status,
      message:
        res.message ||
        res.error ||
        (res.status ? 'BOS Product Created Successfully!' : 'Failed to save BOS products.'),
      errors: res.errors,
    };
  },

  // 11. Download BOS PDF
  async downloadRescoBosPdf(siteId: number | string, siteName = 'Site'): Promise<{ status: boolean; message?: string }> {
    const token = getAuthToken();
    try {
      const res = await fetch(UP_SURVEY_API.RESCO.BOS_PRODUCT_PDF, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/pdf, application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ id: siteId }),
      });

      if (!res.ok) {
        const text = await res.text();
        try {
          const json = JSON.parse(text);
          return { status: false, message: json?.error || json?.message || 'Failed to download PDF.' };
        } catch {
          return { status: false, message: `Download failed with HTTP ${res.status}` };
        }
      }

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await res.json();
        return { status: false, message: json?.error || json?.message || 'BOS PDF not available.' };
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = siteName.replace(/[^a-zA-Z0-9_-]/g, '_');
      a.download = `${safeName}_BOS.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      return { status: true, message: 'PDF downloaded successfully!' };
    } catch (err: any) {
      console.error('Error downloading BOS PDF:', err);
      return { status: false, message: err?.message || 'Error downloading BOS PDF.' };
    }
  },

  /* ============================================================
     UP SSL Survey (VendorUpSSlSurveyController - 5 Methods)
     ============================================================ */

  // 1. Fetch site IDs and UIDs for dropdown
  async getSslSites(): Promise<UpSslSiteDropdownItem[]> {
    const res = await apiRequest(UP_SURVEY_API.SSL.FETCH_SITES);
    if (res.status) {
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.sites)
        ? res.sites
        : Array.isArray(res.data?.sites)
        ? res.data.sites
        : [];
      return list.map((item: any) => ({
        id: Number(item.id),
        uid: String(item.uid || item.id),
        site_name: item.site_name || item.uid,
      }));
    }
    return [];
  },

  // Alias for backward compatibility
  async getSslUids(): Promise<UpSslSiteDropdownItem[]> {
    return this.getSslSites();
  },

  // 2. Fetch full record with survey images
  async getSslRecord(siteId: number | string): Promise<UpSslSiteRecord | null> {
    const res = await apiRequest(UP_SURVEY_API.SSL.FETCH_RECORD(siteId));
    if (res.status && res.data) {
      return res.data as UpSslSiteRecord;
    }
    return null;
  },

  // Alias for backward compatibility
  async getSslSiteDetail(siteId: number | string): Promise<UpSslSiteRecord | null> {
    return this.getSslRecord(siteId);
  },

  // 3. Submit survey for site (POST multipart/form-data)
  async updateSslSurvey(
    formData: FormData
  ): Promise<{ status: boolean; message: string; data?: any; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.SSL.UPDATE_SSL, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'Details updated successfully.' : 'Failed to update survey details.'),
      data: res.data,
      errors: res.errors,
    };
  },

  // 4. View counts and lists of pending and completed sites
  async getViewSslData(): Promise<UpSslViewDataResponse> {
    const res = await apiRequest(UP_SURVEY_API.SSL.VIEW_DATA);
    const fallback: UpSslViewDataResponse = {
      total: 0,
      incomplete_count: 0,
      complete_count: 0,
      incomplete_ssl: [],
      complete_ssl: [],
    };

    if (res.status) {
      const d = (res.data && typeof res.data === 'object' ? res.data : res) as any;
      const incomplete = Array.isArray(d.incomplete_ssl) ? d.incomplete_ssl : [];
      const complete = Array.isArray(d.complete_ssl) ? d.complete_ssl : [];
      return {
        total: Number(d.total ?? (incomplete.length + complete.length)),
        incomplete_count: Number(d.incomplete_count ?? incomplete.length),
        complete_count: Number(d.complete_count ?? complete.length),
        incomplete_ssl: incomplete,
        complete_ssl: complete,
      };
    }
    return fallback;
  },

  // 5. Details of a completed site
  async getSslViewDetails(siteId: number | string): Promise<UpSslCompletedDetailsResponse | null> {
    const res = await apiRequest(UP_SURVEY_API.SSL.VIEW_DETAILS(siteId));
    if (res.status) {
      if (res.data && typeof res.data === 'object') return res.data as UpSslCompletedDetailsResponse;
      if (res.ssl) return res as unknown as UpSslCompletedDetailsResponse;
    }
    return null;
  },

  // Alias for backward compatibility
  async getViewSslSites(): Promise<UpSslSiteRecord[]> {
    const data = await this.getViewSslData();
    return [...data.incomplete_ssl, ...data.complete_ssl];
  },

  /* ============================================================
     UP SRT Survey (VendorUpSrtSurveyController - 7 Methods)
     ============================================================ */

  async getSrtDistricts(): Promise<string[]> {
    const res = await apiRequest(UP_SURVEY_API.SRT.DISTRICTS);
    if (!res.status) return [];
    return extractStringList(res, ['districts', 'district']);
  },

  async getSrtBlocks(district: string): Promise<string[]> {
    if (!district) return [];
    const res = await apiRequest(UP_SURVEY_API.SRT.BLOCKS(district));
    if (!res.status) return [];
    return extractStringList(res, ['blocks', 'block']);
  },

  async getSrtPanchayats(district: string, block: string): Promise<string[]> {
    if (!district || !block) return [];
    const res = await apiRequest(UP_SURVEY_API.SRT.PANCHAYATS(district, block));
    if (!res.status) return [];
    return extractStringList(res, ['panchayats', 'panchyats', 'panchayat', 'panchyat']);
  },

  async storeSrtSurvey(
    formData: FormData
  ): Promise<{ status: boolean; message: string; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.SRT.STORE_SURVEY, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'UP SRT Survey saved successfully.' : 'Failed to save SRT survey.'),
      errors: res.errors,
    };
  },

  async getSrtSurveyForEdit(
    id: number | string
  ): Promise<{ status: boolean; message?: string; survey: UpSrtSurveyRecord | null; districts: string[] }> {
    const res = await apiRequest(UP_SURVEY_API.SRT.EDIT_SURVEY(id));
    if (res.status && res.data) {
      const survey = (res.data as any).survey ?? null;
      const rawDists = (res.data as any).districts;
      const districts = Array.isArray(rawDists) ? rawDists.map((d: any) => String(d ?? '').trim()).filter(Boolean) : [];
      return { status: true, message: res.message, survey, districts };
    }
    return { status: false, message: res.message || 'Survey not found.', survey: null, districts: [] };
  },

  async updateSrtSurvey(
    formData: FormData
  ): Promise<{ status: boolean; message: string; data?: UpSrtSurveyRecord; errors?: Record<string, string[]> }> {
    const res = await apiRequest(UP_SURVEY_API.SRT.UPDATE_SURVEY, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
    return {
      status: !!res.status,
      message: res.message || (res.status ? 'UP SRT Survey updated successfully.' : 'Failed to update SRT survey.'),
      data: res.data,
      errors: res.errors,
    };
  },

  async getViewSrtSurveys(): Promise<UpSrtSurveyRecord[]> {
    const res = await apiRequest(UP_SURVEY_API.SRT.VIEW_SURVEYS);
    if (res.status) {
      if (Array.isArray(res.data)) return res.data;
      if (Array.isArray(res.surveys)) return res.surveys;
      if (Array.isArray(res.data?.surveys)) return res.data.surveys;
      if (Array.isArray(res.data?.data)) return res.data.data;
      if (Array.isArray(res.srt)) return res.srt;
    }
    return [];
  },
};

export default upSurveyService;
