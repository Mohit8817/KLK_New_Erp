import { API_BASE_URL, authService } from '../../../../services/authService';

/* ── Backend & Media Base URLs ── */
const RAW_BASE = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');
const API_ROOT = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;

export const BASE_URL = API_ROOT;
export const ADMIN_BASE_URL = `${API_ROOT}/admin`;
export const ROOT_URL = RAW_BASE.replace(/\/api\/?$/, '');
export const BACKEND_BASE = RAW_BASE.replace(/\/api\/?$/, '');

export const R2_BASE = (((import.meta as any).env?.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');

/* ═══════════════════ API Endpoints (one URL per backend route) ═══════════════════ */

const SSL = `${API_ROOT}/admin/punjab/ssl/installation`;
const enc = (v: string | number) => encodeURIComponent(String(v).trim());

export const PUNJAB_SSL_ENDPOINTS = {
  ASSIGN_FORM_DATA: `${SSL}/assign`, // GET
  FETCH_DISTRICT: (volume: string | number) =>
    `${SSL}/fetch-district/${enc(volume)}?volume=${enc(volume)}`,
    FETCH_BLOCK: (district: string) => `${SSL}/fetch-block/${enc(district)}`, // GET
  FETCH_PANCHAYAT: (block: string) => `${SSL}/fetch-panchayat/${enc(block)}`, // GET
  STORE_ASSIGN: `${SSL}/store-assign`, // POST
  EDIT_ASSIGN: (id: string | number) => `${SSL}/edit-assign/${enc(id)}`, // GET
  UPDATE_ASSIGN: (id: string | number) => `${SSL}/update-assign/${enc(id)}`, // POST
  VIEW_ASSIGN: `${SSL}/view-assign`, // GET
  VENDOR_WISE_DETAILS: (id: string | number) => `${SSL}/vendor-wise-details/${enc(id)}`, // GET
  APPROVE_ASSIGN: (id: string | number) => `${SSL}/approval-assign/${enc(id)}`, // POST
  VIEW_INSTALLATION: (page?: number) => `${SSL}/view-installation${page ? `?page=${page}` : ''}`, // GET
  VERIFY_INSTALLATION_STATUS: `${SSL}/verify-installation-status`, // POST
  DASHBOARD: `${SSL}/dashboard`, // GET
  VIEW_DASHBOARD: (status: string, volume?: string | number) =>
    `${SSL}/view-dashboard/${enc(status)}${volume !== undefined && volume !== '' ? `/${enc(volume)}` : ''}`, // GET
  VENDORWISE_VIEW_DATA: (status: string, volume: string | number, vendor: string | number) =>
    `${SSL}/vendorwise-view-data/${enc(status)}/${enc(volume)}/${enc(vendor)}`, // GET
  DISTRICTWISE_VIEW_DATA: (status: string, volume: string | number, district: string) =>
    `${SSL}/districtwise-view-data/${enc(status)}/${enc(volume)}/${enc(district)}`, // GET
};

/* ═══════════════════ Media helpers ═══════════════════ */

export function getPunjabMediaCandidates(path?: string | null): string[] {
  if (!path || typeof path !== 'string') return [];
  const clean = path.trim();
  if (!clean) return [];

  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return [clean];
  }

  const normalized = clean.replace(/^\/+/, '');
  const filename = normalized.split('/').pop() || normalized;
  const candidates: string[] = [];

  if (normalized.startsWith('uploads/') || normalized.startsWith('storage/')) {
    candidates.push(`${BACKEND_BASE}/${normalized}`);
  }

  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/assign/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/light/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/panel/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/battery/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/pole/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/ssl/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/installation/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/punjab/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/ssl/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/${filename}`);
  candidates.push(`${BACKEND_BASE}/${normalized}`);

  if (R2_BASE) {
    candidates.push(`${R2_BASE}/uploads/punjab/installation/ssl/light/${filename}`);
    candidates.push(`${R2_BASE}/uploads/punjab/installation/ssl/panel/${filename}`);
    candidates.push(`${R2_BASE}/uploads/punjab/installation/ssl/battery/${filename}`);
    candidates.push(`${R2_BASE}/uploads/punjab/installation/ssl/${filename}`);
    candidates.push(`${R2_BASE}/uploads/punjab/${filename}`);
    candidates.push(`${R2_BASE}/${filename}`);
  }
  candidates.push(`https://pub-21d2019fecbe4a96a88c93b2f091317a.r2.dev/${filename}`);

  return Array.from(new Set(candidates));
}

export function resolvePunjabMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const candidates = getPunjabMediaCandidates(path);
  return candidates[0] || `${BACKEND_BASE}/${path.replace(/^\/+/, '')}`;
}

export type PunjabDashboardStatus =
  | 'total'
  | 'complete'
  | 'pending'
  | 'verify-pending'
  | 'verify-approved'
  | 'verify-reject'
  | 'claim-applicable'
  | 'claim-raised'
  | 'claim-approved'
  | 'claim-pending'
  | 'pay-done'
  | 'pay-pending';

export function normalizePunjabDashboardStatus(rawStatus: string): PunjabDashboardStatus {
  if (!rawStatus) return 'total';
  const clean = rawStatus.trim().toLowerCase();

  const exactMap: Record<string, PunjabDashboardStatus> = {
    total: 'total',
    all: 'total',
    allocated: 'total',
    complete: 'complete',
    completed: 'complete',
    'inst-complete': 'complete',
    installed: 'complete',
    pending: 'pending',
    'inst-pending': 'pending',
    'verify-pending': 'verify-pending',
    verifypending: 'verify-pending',
    'audit-pending': 'verify-pending',
    'verify-approved': 'verify-approved',
    verifyapproved: 'verify-approved',
    'verify-approve': 'verify-approved',
    approved: 'verify-approved',
    'verify-reject': 'verify-reject',
    verifyreject: 'verify-reject',
    rejected: 'verify-reject',
    'claim-applicable': 'claim-applicable',
    claimapplicable: 'claim-applicable',
    'claim-raised': 'claim-applicable',
    'claim-approved': 'claim-approved',
    claimapproved: 'claim-approved',
    'pay-done': 'pay-done',
    paydone: 'pay-done',
    'pay-complete': 'pay-done',
    'payment-done': 'pay-done',
    'payment-settled': 'pay-done',
    'pay-pending': 'pay-pending',
    'payment-pending': 'pay-pending',
  };

  return exactMap[clean] || 'total';
}

/* ═══════════════════ Type Definitions ═══════════════════ */

export interface VendorItem {
  id: number;
  name: string;
  state?: string;
  company_id?: number;
  email?: string;
  phone?: string;
}

export interface VolumeItem {
  volume: string;
}

export interface DistrictItem {
  district: string;
}

export interface BlockItem {
  block: string;
}

export interface PanchayatItem {
  panchayat: string;
  light_count?: number;
}

export interface AssignFormDataResponse {
  vendors: VendorItem[];
  volumes: VolumeItem[];
}

export interface AssignLightPayload {
  vendor: number | string;
  state: string;
  volume: string;
  district: string;
  block: string;
  panchayat: string[];
  ldate: string; // YYYY-MM-DD
  remark?: string;
}

export interface UpdateAssignPayload {
  id: number | string;
  vendor: number | string;
  state: string;
  volume: string;
  district: string;
  block: string;
  panchayat: string[];
  ldate: string;
  remark?: string;
}

export interface AssignLightRecord {
  id: number;
  company_id?: number;
  vendor: number | string;
  state?: string;
  volume?: string;
  district: string;
  block: string;
  panchayat: string | string[];
  ldate: string; // Deadline date
  created_at?: string;
  updated_at?: string;
  assign_date?: string;
  sitecount?: number;
  site_count?: number;
  remark?: string;
  status?: number; // 0 = Pending, 1 = Approved
  vendors?: {
    id: number;
    name: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface AssignSummaryCounts {
  claimedapplicable: number;
  approvedsite: number;
  verifypending: number;
  rejectsite: number;
  paymentsitecount: number;
  complete: number;
  totalsite: number;
  pendingsite: number;
}

export interface ViewAssignResponse {
  claimedapplicable: number;
  approvedsite: number;
  verifypending: number;
  rejectsite: number;
  paymentsitecount: number;
  complete: number;
  totalsite: number;
  pendingsite: number;
  assignedlight: AssignLightRecord[];
}

export interface EditAssignData {
  assignSsl?: {
    id: number;
    vendor: number;
    volume: string;
    district: string;
    block: string;
    panchayat: string[] | string;
    ldate: string;
    remark?: string;
    state?: string;
  };
  assignShl?: {
    id: number;
    vendor: number;
    volume: string;
    district: string;
    block: string;
    panchayat: string[] | string;
    ldate: string;
    remark?: string;
    state?: string;
  };
  vendor: VendorItem[];
  volumes: Array<string | { volume: string }>;
  districts: DistrictItem[];
  blocks: BlockItem[];
  panchayats: PanchayatItem[];
  loginId?: number;
  loginName?: string;
  company_id?: number;
  role?: string;
  state?: string;
}

export interface LightVerificationItem {
  id: number;
  uid?: string | number;
  unique_id?: string | number;
  company_id?: number | string;
  state?: string;
  phase?: string;
  volume?: string;
  district?: string;
  block?: string;
  panchayat?: string;
  ward_no?: string | number;
  pole_no?: string | number;
  beneficiary_name?: string;
  beneficiary_contact?: string;
  contact_no?: string | number;
  contact_person?: string;
  contact_number?: string;
  sarpanch_name?: string;
  sarpanch_contact?: string;
  latitude?: string | number;
  longitude?: string | number;
  lat?: string | number;
  lng?: string | number;
  uuid_no?: string;
  light_no?: string;
  battery_no?: string;
  battery_serial_no?: string | number;
  panel_no?: string;
  light_file?: string | null;
  light_file2?: string | null;
  pole_image?: string | null;
  panel_image?: string | null;
  battery_serial_image?: string | null;
  image?: string | null;
  file?: string;
  inst_file?: string;
  remark?: string;
  inst_remark?: string | null;
  inst_vendor?: number | string;
  vendor?: number | string;
  vendor_name?: string;
  vendors?: {
    id: number;
    name: string;
  };
  inst_status?: number;
  inst_verify_status?: number; // 0 = Pending / Completed, 1 = Approved, 2 = Rejected
  inst_verify_remarks?: string;
  inst_date?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface ViewInstallationResponse {
  summary: AssignSummaryCounts;
  verification: LightVerificationItem[];
  verified: {
    current_page: number;
    data: LightVerificationItem[];
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface VendorWiseItem {
  inst_vendor: number;
  vendor_name: string;
  light_count: number;
  site_assigned?: number;
  site_not_assigned?: number;
  today_install?: number;
  inst_complete: number;
  inst_pending: number;
  verify_pending: number;
  verify_approved: number;
  verify_reject: number;
  claim_raised: number;
  claim_approved: number;
  claim_reject: number;
  payment_pending: number;
  payment_done: number;
}

export interface DistrictWiseItem {
  district: string;
  light_count: number;
  site_assigned?: number;
  site_not_assigned?: number;
  inst_complete: number;
  inst_pending: number;
  verify_pending: number;
  verify_approved: number;
  verify_reject: number;
  claim_raised: number;
  claim_approved: number;
  claim_reject: number;
  payment_pending: number;
  payment_done: number;
}

export interface MonthInstallationItem {
  month_year: string;
  monthly_installations: number;
}

export interface TodayInstallationItem {
  inst_vendor: number;
  today_install: number;
  vendor_name: string;
}

export interface SslDashboardData {
  loginId?: number;
  loginName?: string;
  company_id?: number | string;
  role?: string;
  state?: string;
  vol?: string[];
  ssldatas: {
    site_count: number;
    site_assigned: number;
    site_not_assigned: number;
    complete: number;
    pending: number;
    verify_pending: number;
    verify_approved: number;
    verify_reject: number;
    claim_applicable: number;
    claim_raised: number;
    claim_approved: number;
    claim_pending: number;
    inst_pay_done: number;
    inst_pay_pending: number;
  };
  payment_amount: string | number;
  vendors?: Array<{ inst_vendor: number; vendor?: number; name: string }>;
  vendorswise?: VendorWiseItem[];
  districtwise?: DistrictWiseItem[];
  vendor_installation_month?: MonthInstallationItem[];
  vendor_today_installation?: TodayInstallationItem[];
}

export interface AdminApiResponse<T = any> {
  status?: boolean;
  success?: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  error?: string;
  vendors?: VendorItem[];
  volumes?: any[];
  districts?: DistrictItem[];
  blocks?: BlockItem[];
  panchayats?: PanchayatItem[];
  verification?: LightVerificationItem[];
  verified?: {
    current_page: number;
    data: LightVerificationItem[];
    per_page: number;
    total: number;
    last_page: number;
  };
}

/* ═══════════════════ Default Punjab Static Data ═══════════════════ */

export const PUNJAB_DISTRICTS: string[] = [
  'Amritsar',
  'Barnala',
  'Bathinda',
  'Faridkot',
  'Fatehgarh Sahib',
  'Fazilka',
  'Firozpur',
  'Gurdaspur',
  'Hoshiarpur',
  'Jalandhar',
  'Kapurthala',
  'Ludhiana',
  'Malerkotla',
  'Mansa',
  'Moga',
  'Muktsar',
  'Pathankot',
  'Patiala',
  'Rupnagar',
  'Sahibzada Ajit Singh Nagar',
  'Sangrur',
  'Shahid Bhagat Singh Nagar',
  'Tarn Taran',
];

export const EMPTY_PUNJAB_SUMMARY: AssignSummaryCounts = {
  totalsite: 0,
  complete: 0,
  pendingsite: 0,
  approvedsite: 0,
  rejectsite: 0,
  verifypending: 0,
  claimedapplicable: 0,
  paymentsitecount: 0,
};

export const DEFAULT_PUNJAB_SUMMARY: AssignSummaryCounts = EMPTY_PUNJAB_SUMMARY;

/* ═══════════════════ Response parsing helpers ═══════════════════ */

const isPlainObject = (v: any): v is Record<string, any> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

/** Array ya object ({ "1": {...} }) dono ko array me badalta hai */
const toArray = (v: any): any[] => (Array.isArray(v) ? v : isPlainObject(v) ? Object.values(v) : []);

/** json / json.data me diye gaye keys me se pehli list return karta hai */
function pickList(json: any, keys: string[]): any[] {
  const data = isPlainObject(json?.data) ? json.data : {};
  for (const k of keys) {
    if (Array.isArray(json?.[k])) return json[k];
    if (Array.isArray(data[k])) return data[k];
  }
  for (const k of keys) {
    if (isPlainObject(json?.[k])) return Object.values(json[k]);
    if (isPlainObject(data[k])) return Object.values(data[k]);
  }
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(json)) return json;
  return [];
}

/** Item (string ya object) se naam nikalta hai */
function pickName(item: any, keys: string[]): string {
  if (item === null || item === undefined) return '';
  if (typeof item === 'string' || typeof item === 'number') {
    const s = String(item).trim();
    return s === '[object Object]' ? '' : s;
  }
  for (const k of keys) {
    const s = String(item[k] ?? '').trim();
    if (s && s !== '[object Object]') return s;
  }
  return '';
}

/** Merge root + data object (backend kabhi wrap karta hai, kabhi nahi) */
function mergeRootAndData(json: any): Record<string, any> {
  const root = isPlainObject(json) ? json : {};
  const data = isPlainObject(root.data) ? root.data : {};
  return { ...root, ...data };
}

/* ═══════════════════ Service Class ═══════════════════ */

class PunjabAdminService {
  /**
   * Single request helper. Ek hi URL hit karta hai, JSON parse karta hai,
   * aur error par message + validation errors ke saath throw karta hai.
   */
  private async request<T = any>(url: string, init: RequestInit = {}): Promise<T> {
    const token = authService.getToken();
    const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...((init.headers as Record<string, string>) || {}),
    };
    if (token && !headers['Authorization']) headers['Authorization'] = `Bearer ${token}`;
    // FormData me Content-Type browser khud boundary ke saath set karta hai
    if (!isFormData && init.body !== undefined && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(url, { credentials: 'include', ...init, headers });
    const text = await res.text();

    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      /* non-JSON body */
    }

    if (!res.ok || json?.success === false || json?.status === false) {
      let msg = json?.message || `Request failed (${res.status})`;
      if (isPlainObject(json?.errors)) {
        const lines = Object.values(json.errors).flat().map(String).filter(Boolean);
        if (lines.length) msg = `${msg}: ${lines.join(' ')}`;
      }
      const err: any = new Error(msg);
      err.status = res.status;
      err.errors = json?.errors;
      throw err;
    }

    return (json ?? {}) as T;
  }

  /** state=punjab FormData / object me default set karta hai */
  private prepareBody(payload: any): BodyInit {
    if (typeof FormData !== 'undefined' && payload instanceof FormData) {
      if (!payload.get('state')) payload.set('state', 'punjab');
      // 'panchayat' scalar, 'panchayat[]' ko overwrite na kare
      if (payload.has('panchayat') && payload.has('panchayat[]')) payload.delete('panchayat');
      if (payload.has('panchayats') && payload.has('panchayats[]')) payload.delete('panchayats');
      return payload;
    }
    const body = { ...(payload || {}) };
    if (!body.state) body.state = 'punjab';
    return JSON.stringify(body);
  }

  // ── 1. GET /assign (Dropdown Data: Vendors & Volumes) ──
  async getAssignFormData(): Promise<AssignFormDataResponse> {
    let vendors: VendorItem[] = [];
    let volumes: VolumeItem[] = [];

    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.ASSIGN_FORM_DATA, { method: 'GET' });
      const dataObj = isPlainObject(json.data) ? json.data : {};

      const rawVendors = json.vendors ?? json.vendor ?? dataObj.vendors ?? dataObj.vendor ?? (Array.isArray(json.data) ? json.data : []);
      const rawVolumes = json.volumes ?? json.volume ?? dataObj.volumes ?? dataObj.volume ?? [];

      if (Array.isArray(rawVendors)) {
        vendors = rawVendors.map((v: any) =>
          typeof v === 'string' || typeof v === 'number'
            ? { id: Number(v) || 0, name: String(v) }
            : {
                id: Number(v.id ?? v.vendor_id ?? v.inst_vendor ?? 0),
                name: String(v.name ?? v.vendor_name ?? `Vendor ${v.id}`),
                state: v.state,
                company_id: v.company_id,
                email: v.email,
                phone: v.phone,
              }
        );
      } else if (isPlainObject(rawVendors)) {
        // { "142": "Vendor Name" }
        vendors = Object.entries(rawVendors).map(([id, name]) => ({ id: Number(id) || 0, name: String(name) }));
      }

      volumes = toArray(rawVolumes).map((v: any) =>
        typeof v === 'string' || typeof v === 'number'
          ? { volume: String(v) }
          : { volume: String(v?.volume ?? v?.name ?? v?.id ?? '') }
      );
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load assign form data:', e);
    }

    // Empty aaye to dashboard se fill karo
    if (vendors.length === 0 || volumes.length === 0) {
      try {
        const dash = await this.getDashboard();
        if (volumes.length === 0 && Array.isArray(dash.vol)) {
          volumes = dash.vol.map((v) => ({ volume: String(v) }));
        }
        if (vendors.length === 0 && Array.isArray(dash.vendors)) {
          vendors = dash.vendors.map((v) => ({ id: v.inst_vendor, name: v.name }));
        }
      } catch {
        /* ignore */
      }
    }

    return { vendors, volumes };
  }

  // ── 2. GET /fetch-district/{volume} ──
  // ── 2. GET /fetch-district/{volume} ──
  async fetchDistricts(volume: string | number): Promise<DistrictItem[]> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.FETCH_DISTRICT(volume), {
        method: 'GET',
      });

      return pickList(json, ['districts', 'district'])
        .map((d) => ({ district: pickName(d, ['district', 'district_name', 'name', 'label']) }))
        .filter((d) => d.district);
    } catch (e: any) {
      console.error(
        `[PunjabAdminService] Failed to load districts (volume=${volume}, status=${e?.status}):`,
        e?.message,
        e?.errors
      );
      throw e;
    }
  }

  // ── 3. GET /fetch-block/{district} ──
  // NOTE: backend sirf district leta hai, volume ignore hota hai (signature compatibility ke liye rakha)
  async fetchBlocks(_volume: string | number, district: string): Promise<BlockItem[]> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.FETCH_BLOCK(district), { method: 'GET' });
      const blocks = pickList(json, ['blocks', 'block'])
        .map((b) => ({ block: pickName(b, ['block', 'block_name', 'name', 'label']) }))
        .filter((b) => b.block);
      if (blocks.length > 0) return blocks;
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load blocks:', e);
    }

    // Fallback: view-assign se
    try {
      const assignData = await this.getViewAssign();
      const live = Array.from(
        new Set(
          assignData.assignedlight
            .filter((a) => String(a.district || '').trim().toLowerCase() === String(district).trim().toLowerCase())
            .map((a) => String(a.block || '').trim())
            .filter(Boolean)
        )
      );
      if (live.length > 0) return live.map((block) => ({ block }));
    } catch (e) {
      console.warn('[PunjabAdminService] Fallback to view-assign blocks failed:', e);
    }
    return [];
  }

  // ── 4. GET /fetch-panchayat/{block} ──
  // NOTE: backend sirf block leta hai, volume & district ignore hote hain (signature compatibility ke liye rakhe)
  async fetchPanchayats(_volume: string | number, district: string, block: string): Promise<PanchayatItem[]> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.FETCH_PANCHAYAT(block), { method: 'GET' });
      const panchayats = pickList(json, ['panchayats', 'panchayat'])
        .map((p) => ({
          panchayat: pickName(p, ['panchayat', 'panchayat_name', 'name', 'label']),
          light_count: Number(p?.light_count ?? p?.count ?? p?.unassigned_count ?? 0),
        }))
        .filter((p) => p.panchayat);
      if (panchayats.length > 0) return panchayats;
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load panchayats:', e);
    }

    // Fallback: view-assign se
    try {
      const assignData = await this.getViewAssign();
      const live: string[] = [];
      assignData.assignedlight
        .filter(
          (a) =>
            String(a.district || '').trim().toLowerCase() === String(district).trim().toLowerCase() &&
            String(a.block || '').trim().toLowerCase() === String(block).trim().toLowerCase()
        )
        .forEach((a) => {
          if (Array.isArray(a.panchayat)) {
            a.panchayat.forEach((p) => live.push(String(p).trim()));
          } else if (typeof a.panchayat === 'string') {
            try {
              const parsed = JSON.parse(a.panchayat);
              if (Array.isArray(parsed)) parsed.forEach((p) => live.push(String(p).trim()));
              else live.push(a.panchayat.trim());
            } catch {
              a.panchayat.split(',').forEach((p) => live.push(p.trim()));
            }
          }
        });
      const unique = Array.from(new Set(live.filter(Boolean)));
      if (unique.length > 0) return unique.map((panchayat) => ({ panchayat, light_count: 0 }));
    } catch (e) {
      console.warn('[PunjabAdminService] Fallback to view-assign panchayats failed:', e);
    }
    return [];
  }

  // ── 5. POST /store-assign ──
  async storeAssign(payload: AssignLightPayload | FormData): Promise<AdminApiResponse> {
    return this.request<AdminApiResponse>(PUNJAB_SSL_ENDPOINTS.STORE_ASSIGN, {
      method: 'POST',
      body: this.prepareBody(payload),
    });
  }

  // ── 6. GET /edit-assign/{id} ──
  async getEditAssign(id: string | number): Promise<EditAssignData> {
    const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.EDIT_ASSIGN(id), { method: 'GET' });
    const dataObj = isPlainObject(json.data) ? json.data : {};
    const keys = [
      'assignSsl', 'assign_ssl', 'assignShl', 'assign_shl', 'assign',
      'assignedlight', 'assigned_light', 'assignedLight', 'assigned', 'punjabssl', 'ssl',
    ];
    const pick = (src: any) => keys.map((k) => src?.[k]).find(Boolean);

    return {
      ...dataObj,
      ...json,
      assignSsl: pick(json) || pick(dataObj),
      assign_ssl: json.assign_ssl || json.assignSsl || dataObj.assign_ssl || dataObj.assignSsl,
      assignedlight: json.assignedlight || dataObj.assignedlight,
    };
  }

  // ── 7. POST /update-assign/{id} ──
  async updateAssign(
    idOrPayload: string | number | UpdateAssignPayload | FormData,
    maybeFormData?: FormData
  ): Promise<AdminApiResponse> {
    let payload: UpdateAssignPayload | FormData;
    let assignId: string | number | undefined;

    if ((typeof idOrPayload === 'string' || typeof idOrPayload === 'number') && maybeFormData instanceof FormData) {
      assignId = idOrPayload;
      payload = maybeFormData;
    } else {
      payload = idOrPayload as UpdateAssignPayload | FormData;
    }

    if (typeof FormData !== 'undefined' && payload instanceof FormData) {
      assignId = assignId ?? ((payload.get('id') || payload.get('assign_id') || payload.get('update_id')) as string | null) ?? undefined;
      if (assignId !== undefined && !payload.has('id')) payload.set('id', String(assignId));
    } else {
      const p = payload as any;
      assignId = assignId ?? p.id ?? p.assign_id ?? p.update_id;
    }

    if (assignId === undefined || assignId === null || assignId === '') {
      throw new Error('Assignment id is required to update');
    }

    return this.request<AdminApiResponse>(PUNJAB_SSL_ENDPOINTS.UPDATE_ASSIGN(assignId), {
      method: 'POST',
      body: this.prepareBody(payload),
    });
  }

  // ── 8. GET /view-assign ──
  async getViewAssign(): Promise<ViewAssignResponse> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.VIEW_ASSIGN, { method: 'GET' });
      const merged = mergeRootAndData(json);

      const rawList = pickList(json, [
        'assignedlights', 'assignedlight', 'assigned_light', 'assignedLight',
        'assigned', 'assign', 'assigns',
      ]);

      return {
        claimedapplicable: Number(merged.claimedapplicable ?? merged.claim_applicable ?? 0),
        approvedsite: Number(merged.approvedlight ?? merged.approvedsite ?? merged.verify_approved ?? merged.approved ?? 0),
        verifypending: Number(merged.verifypending ?? merged.verify_pending ?? 0),
        rejectsite: Number(merged.rejectlight ?? merged.rejectsite ?? merged.verify_reject ?? merged.rejected ?? 0),
        paymentsitecount: Number(merged.paymentlightcount ?? merged.paymentsitecount ?? merged.payment_done ?? merged.inst_pay_done ?? 0),
        complete: Number(merged.complete ?? merged.completed ?? merged.inst_complete ?? 0),
        totalsite: Number(merged.totallight ?? merged.totalsite ?? merged.site_count ?? merged.total ?? rawList.length),
        pendingsite: Number(merged.pendinglight ?? merged.pendingsite ?? merged.pending ?? merged.inst_pending ?? 0),
        assignedlight: rawList,
      };
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load view assign data:', e);
    }

    return { ...EMPTY_PUNJAB_SUMMARY, assignedlight: [] };
  }

  // ── 9. POST /approval-assign/{id} ──
  async approveAssign(id: string | number): Promise<AdminApiResponse> {
    return this.request<AdminApiResponse>(PUNJAB_SSL_ENDPOINTS.APPROVE_ASSIGN(id), { method: 'POST' });
  }

  // ── 9b. GET /vendor-wise-details/{id} ──
  async getVendorWiseDetails(id: string | number): Promise<AdminApiResponse> {
    return this.request<AdminApiResponse>(PUNJAB_SSL_ENDPOINTS.VENDOR_WISE_DETAILS(id), { method: 'GET' });
  }

  // ── 10. GET /view-installation (?page=1) ──
  async getViewInstallation(page?: number): Promise<ViewInstallationResponse> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.VIEW_INSTALLATION(page), { method: 'GET' });
      const merged = mergeRootAndData(json);
      const s = merged.summary || {};

      const summary: AssignSummaryCounts = {
        claimedapplicable: Number(merged.claimedapplicable ?? merged.claim_applicable ?? s.claimedapplicable ?? 0),
        approvedsite: Number(merged.approvedlight ?? merged.approvedsite ?? merged.verify_approved ?? merged.approved ?? s.approvedsite ?? 0),
        verifypending: Number(merged.verifypending ?? merged.verify_pending ?? s.verifypending ?? 0),
        rejectsite: Number(merged.rejectlight ?? merged.rejectsite ?? merged.verify_reject ?? merged.rejected ?? s.rejectsite ?? 0),
        paymentsitecount: Number(merged.paymentlightcount ?? merged.paymentsitecount ?? merged.payment_done ?? merged.inst_pay_done ?? s.paymentsitecount ?? 0),
        complete: Number(merged.complete ?? merged.completed ?? merged.inst_complete ?? s.complete ?? 0),
        totalsite: Number(merged.totallight ?? merged.totalsite ?? merged.site_count ?? merged.total ?? s.totalsite ?? 0),
        pendingsite: Number(merged.pendinglight ?? merged.pendingsite ?? merged.pending ?? merged.inst_pending ?? s.pendingsite ?? 0),
      };

      const verification: LightVerificationItem[] = toArray(
        merged.verification ?? merged.verify_pending ?? merged.pending
      );

      const verifiedRaw = merged.verified ?? merged.verify_complete;
      let verified: ViewInstallationResponse['verified'] = {
        current_page: 1,
        data: [],
        per_page: 10,
        total: 0,
        last_page: 1,
      };

      if (Array.isArray(verifiedRaw)) {
        verified = { current_page: 1, data: verifiedRaw, per_page: verifiedRaw.length || 10, total: verifiedRaw.length, last_page: 1 };
      } else if (isPlainObject(verifiedRaw)) {
        // Laravel paginator: { current_page, data: [...] } (data kabhi object bhi ho sakta hai)
        const rows = verifiedRaw.data !== undefined ? toArray(verifiedRaw.data) : toArray(verifiedRaw);
        verified = {
          current_page: Number(verifiedRaw.current_page ?? 1),
          data: rows,
          per_page: Number(verifiedRaw.per_page ?? (rows.length || 10)),
          total: Number(verifiedRaw.total ?? rows.length),
          last_page: Number(verifiedRaw.last_page ?? 1),
        };
      }

      return { summary, verification, verified };
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load installation verification data:', e);
    }

    return {
      summary: EMPTY_PUNJAB_SUMMARY,
      verification: [],
      verified: { current_page: 1, data: [], per_page: 10, total: 0, last_page: 1 },
    };
  }

  // ── 11. POST /verify-installation-status ──
  async verifyInstallationStatus(id: number, status: 1 | 2, remark?: string): Promise<AdminApiResponse> {
    const payload: Record<string, any> = { id, status };
    if (remark) {
      payload.remark = remark;
      payload.inst_verify_remarks = remark;
    }
    return this.request<AdminApiResponse>(PUNJAB_SSL_ENDPOINTS.VERIFY_INSTALLATION_STATUS, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ── 12. GET /dashboard ──
  async getDashboard(): Promise<SslDashboardData> {
    try {
      const json = await this.request<any>(PUNJAB_SSL_ENDPOINTS.DASHBOARD, { method: 'GET' });
      const merged = mergeRootAndData(json);

      const rawSsl = merged.ssldatas || merged.shldatas || merged.ssl || merged.stats || merged.summary || {};

      const ssldatas: SslDashboardData['ssldatas'] = {
        site_count: Number(rawSsl.light_count ?? rawSsl.site_count ?? rawSsl.totallight ?? rawSsl.total ?? rawSsl.sitecount ?? merged.site_count ?? merged.totalsite ?? 0),
        site_assigned: Number(rawSsl.site_assigned ?? rawSsl.assigned ?? rawSsl.assign ?? rawSsl.assigned_site ?? merged.site_assigned ?? 0),
        site_not_assigned: Number(rawSsl.site_not_assigned ?? rawSsl.not_assigned ?? merged.site_not_assigned ?? 0),
        complete: Number(rawSsl.complete ?? rawSsl.completed ?? rawSsl.inst_complete ?? merged.complete ?? 0),
        pending: Number(rawSsl.pending ?? rawSsl.pendingsite ?? rawSsl.inst_pending ?? merged.pending ?? 0),
        verify_pending: Number(rawSsl.verify_pending ?? rawSsl.verifypending ?? merged.verify_pending ?? 0),
        verify_approved: Number(rawSsl.verify_approved ?? rawSsl.approvedsite ?? rawSsl.approved ?? rawSsl.verifyapproved ?? merged.verify_approved ?? 0),
        verify_reject: Number(rawSsl.verify_reject ?? rawSsl.rejectsite ?? rawSsl.rejected ?? rawSsl.verifyreject ?? merged.verify_reject ?? 0),
        claim_applicable: Number(rawSsl.claim_applicable ?? rawSsl.claimedapplicable ?? merged.claim_applicable ?? 0),
        claim_raised: Number(rawSsl.claim_raised ?? rawSsl.claimraised ?? merged.claim_raised ?? 0),
        claim_approved: Number(rawSsl.claim_approved ?? rawSsl.claimapproved ?? merged.claim_approved ?? 0),
        claim_pending: Number(rawSsl.claim_pending ?? rawSsl.claimpending ?? merged.claim_pending ?? 0),
        inst_pay_done: Number(rawSsl.inst_pay_done ?? rawSsl.paymentsitecount ?? rawSsl.payment_done ?? rawSsl.pay_done ?? merged.inst_pay_done ?? 0),
        inst_pay_pending: Number(rawSsl.inst_pay_pending ?? rawSsl.payment_pending ?? rawSsl.pay_pending ?? merged.inst_pay_pending ?? 0),
      };

      const rawVendorsList: any[] = Array.isArray(merged.vendors) ? merged.vendors : Array.isArray(merged.vendor) ? merged.vendor : [];
      const vendorLookup: Record<string, string> = {};
      rawVendorsList.forEach((v: any) => {
        const vid = v.inst_vendor ?? v.vendor ?? v.id;
        const vname = v.name ?? v.vendor_name;
        if (vid && vname) vendorLookup[String(vid).trim()] = String(vname).trim();
      });

      const rawTodayList: any[] = Array.isArray(merged.vendor_today_installation)
        ? merged.vendor_today_installation
        : Array.isArray(merged.today_installation) ? merged.today_installation : [];
      const todayInstallLookup: Record<string, number> = {};
      rawTodayList.forEach((t: any) => {
        const vid = t.inst_vendor ?? t.vendor ?? t.id;
        if (vid !== undefined) todayInstallLookup[String(vid)] = Number(t.today_install ?? 0);
      });

      const rawVendorsWise: any[] = Array.isArray(merged.vendorswise) ? merged.vendorswise : Array.isArray(merged.vendorwise) ? merged.vendorwise : [];
      const vendorswise: VendorWiseItem[] = rawVendorsWise.map((v: any) => {
        const vId = Number(v.inst_vendor ?? v.vendor ?? v.id ?? 0);
        return {
          inst_vendor: vId,
          vendor_name: String(v.vendor_name || v.name || vendorLookup[String(vId)] || `Vendor ${vId || ''}`),
          light_count: Number(v.light_count ?? v.site_assigned ?? v.allocated ?? 0),
          site_assigned: Number(v.site_assigned ?? (v.site_not_assigned !== undefined ? Number(v.light_count ?? 0) - Number(v.site_not_assigned ?? 0) : v.light_count ?? 0)),
          site_not_assigned: Number(v.site_not_assigned ?? 0),
          today_install: todayInstallLookup[String(vId)] ?? Number(v.today_install ?? 0),
          inst_complete: Number(v.complete ?? v.inst_complete ?? v.completed ?? 0),
          inst_pending: Number(v.pending ?? v.inst_pending ?? 0),
          verify_pending: Number(v.verify_pending ?? v.verifypending ?? 0),
          verify_approved: Number(v.verify_approved ?? v.approved ?? 0),
          verify_reject: Number(v.verify_reject ?? v.reject ?? v.claim_reject ?? 0),
          claim_raised: Number(v.claim_raised ?? 0),
          claim_approved: Number(v.claim_approved ?? 0),
          claim_reject: Number(v.claim_reject ?? 0),
          payment_pending: Number(v.inst_pay_pending ?? v.payment_pending ?? 0),
          payment_done: Number(v.inst_pay_done ?? v.payment_done ?? 0),
        };
      });

      const rawDistrictWise: any[] = Array.isArray(merged.districtwise) ? merged.districtwise : Array.isArray(merged.district_wise) ? merged.district_wise : [];
      const districtwise: DistrictWiseItem[] = rawDistrictWise.map((d: any) => ({
        district: String(d.district || d.name || 'Unknown'),
        light_count: Number(d.light_count ?? d.site_assigned ?? d.allocated ?? 0),
        site_assigned: Number(d.site_assigned ?? (d.site_not_assigned !== undefined ? Number(d.light_count ?? 0) - Number(d.site_not_assigned ?? 0) : d.light_count ?? 0)),
        site_not_assigned: Number(d.site_not_assigned ?? 0),
        inst_complete: Number(d.complete ?? d.inst_complete ?? d.completed ?? 0),
        inst_pending: Number(d.pending ?? d.inst_pending ?? 0),
        verify_pending: Number(d.verify_pending ?? d.verifypending ?? 0),
        verify_approved: Number(d.verify_approved ?? d.approved ?? 0),
        verify_reject: Number(d.verify_reject ?? d.reject ?? 0),
        claim_raised: Number(d.claim_raised ?? 0),
        claim_approved: Number(d.claim_approved ?? 0),
        claim_reject: Number(d.claim_reject ?? 0),
        payment_pending: Number(d.inst_pay_pending ?? d.payment_pending ?? 0),
        payment_done: Number(d.inst_pay_done ?? d.payment_done ?? 0),
      }));

      const rawMonthly: any[] = Array.isArray(merged.vendor_installation_month)
        ? merged.vendor_installation_month
        : Array.isArray(merged.month_installation) ? merged.month_installation : [];
      const vendor_installation_month = [...rawMonthly].sort((a: any, b: any) =>
        String(a.month_year || '').localeCompare(String(b.month_year || ''))
      );

      const vendor_today_installation: TodayInstallationItem[] = rawTodayList.map((t: any) => {
        const vid = Number(t.inst_vendor ?? t.vendor ?? t.id ?? 0);
        return {
          inst_vendor: vid,
          today_install: Number(t.today_install ?? t.install ?? 0),
          vendor_name: String(t.vendor_name || t.name || vendorLookup[String(vid)] || `Vendor ${vid || ''}`),
        };
      });

      return {
        loginId: merged.loginId,
        loginName: merged.loginName,
        company_id: merged.company_id,
        role: merged.role,
        state: merged.state || 'Punjab',
        vol: Array.isArray(merged.vol) ? merged.vol.map(String) : [],
        ssldatas,
        payment_amount: merged.payment_amount ?? 0,
        vendors: rawVendorsList,
        vendorswise,
        districtwise,
        vendor_installation_month,
        vendor_today_installation,
      };
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load dashboard data:', e);
    }

    return {
      state: 'Punjab',
      ssldatas: {
        site_count: 0,
        site_assigned: 0,
        site_not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        claim_applicable: 0,
        claim_raised: 0,
        claim_approved: 0,
        claim_pending: 0,
        inst_pay_done: 0,
        inst_pay_pending: 0,
      },
      payment_amount: 0,
      vendors: [],
      vendorswise: [],
      districtwise: [],
      vendor_installation_month: [],
      vendor_today_installation: [],
    };
  }

  // ── 13. GET /view-dashboard/{status}/{volume} ──
  async getViewDashboard(status?: string, volume?: string | number): Promise<LightVerificationItem[]> {
    try {
      const json = await this.request<any>(
        PUNJAB_SSL_ENDPOINTS.VIEW_DASHBOARD(status || 'total', volume),
        { method: 'GET' }
      );
      return pickList(json, ['ssl', 'shl', 'lights', 'installations']);
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load dashboard lights for status:', status, e);
    }
    return [];
  }

  // ── 14. GET /vendorwise-view-data/{status}/{volume}/{vendor} ──
  async getVendorWiseData(status: string, vendor: string | number, volume?: string | number): Promise<LightVerificationItem[]> {
    try {
      const json = await this.request<any>(
        PUNJAB_SSL_ENDPOINTS.VENDORWISE_VIEW_DATA(status, volume ?? 'all', vendor),
        { method: 'GET' }
      );
      return pickList(json, ['ssl', 'shl', 'vendor_data', 'lights']);
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load vendor lights:', vendor, e);
    }
    return [];
  }

  // ── 15. GET /districtwise-view-data/{status}/{volume}/{district} ──
  async getDistrictWiseData(status: string, district: string, volume?: string | number): Promise<LightVerificationItem[]> {
    try {
      const json = await this.request<any>(
        PUNJAB_SSL_ENDPOINTS.DISTRICTWISE_VIEW_DATA(status, volume ?? 'all', district),
        { method: 'GET' }
      );
      return pickList(json, ['ssl', 'shl', 'district_data', 'lights']);
    } catch (e) {
      console.warn('[PunjabAdminService] Failed to load district lights:', district, e);
    }
    return [];
  }

  // ── Centralized Vendor Lookup & Resolution ──
  private vendorMapCache: Record<string, string> | null = null;
  private vendorMapPromise: Promise<Record<string, string>> | null = null;

  async getVendorMap(forceRefresh = false): Promise<Record<string, string>> {
    if (this.vendorMapCache && !forceRefresh) return this.vendorMapCache;
    if (this.vendorMapPromise && !forceRefresh) return this.vendorMapPromise;

    this.vendorMapPromise = (async () => {
      const vMap: Record<string, string> = {};
      const add = (v: any) => {
        const vid = v.id ?? v.vendor ?? v.inst_vendor;
        const vname = v.name ?? v.vendor_name;
        if (vid && vname) vMap[String(vid).trim()] = String(vname).trim();
      };

      try {
        const [assignData, dashData] = await Promise.allSettled([this.getAssignFormData(), this.getDashboard()]);
        if (assignData.status === 'fulfilled') assignData.value.vendors.forEach(add);
        if (dashData.status === 'fulfilled') {
          (dashData.value.vendorswise || []).forEach(add);
          (dashData.value.vendors || []).forEach(add);
        }
      } catch (e) {
        console.warn('[PunjabAdminService] Error loading vendor map:', e);
      }

      this.vendorMapCache = vMap;
      this.vendorMapPromise = null;
      return vMap;
    })();

    return this.vendorMapPromise;
  }

  resolveVendorName(recordOrId: any, map?: Record<string | number, string> | null): string {
    if (!recordOrId) return '-';
    const lookup = (key: string) => (map && map[key]) || (this.vendorMapCache && this.vendorMapCache[key]) || `Vendor ${key}`;

    if (typeof recordOrId === 'string' || typeof recordOrId === 'number') {
      const key = String(recordOrId).trim();
      return !key || key === '-' ? '-' : lookup(key);
    }

    const r = recordOrId;
    if (typeof r.vendors === 'string' && r.vendors.trim()) return r.vendors.trim();
    if (r.vendors && typeof r.vendors === 'object') {
      if (r.vendors.name) return r.vendors.name;
      if (r.vendors.vendor_name) return r.vendors.vendor_name;
    }
    if (typeof r.vendor_name === 'string' && r.vendor_name.trim()) return r.vendor_name.trim();

    const vid = r.vendor ?? r.inst_vendor ?? r.vendors?.id;
    if (vid !== undefined && vid !== null && String(vid).trim() !== '') return lookup(String(vid).trim());
    return '-';
  }
}

export const punjabAdminService = new PunjabAdminService();
export default punjabAdminService;