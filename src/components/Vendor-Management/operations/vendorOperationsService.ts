import { API_BASE_URL, authService } from '../../../services/authService';
import { VENDOR_MANAGEMENT_COMMON_API } from '../Vendor_Management_APIS/VendorCommon_API';

export const BACKEND_BASE = (API_BASE_URL || 'https://klkerp.com/api')
  .replace(/\/api\/?$/, '')
  .replace(/\/+$/, '');

export const API_PREFIX = (API_BASE_URL || 'https://klkerp.com/api').replace(/\/+$/, '');

export function resolveMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  return `${BACKEND_BASE}/${clean}`;
}

/** Normalize API date strings (DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, ISO) to HTML input[type="date"] format (YYYY-MM-DD) */
export function toHtmlDateValue(raw?: string | null, fallback = ''): string {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const dmyMatch = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return fallback;
}

// ─────────────────────────────────────────────────────────────────────────────
// Type Definitions
// ─────────────────────────────────────────────────────────────────────────────

export type VendorCategoryOption = 'SRT' | 'SSL' | 'SWP' | 'SHL';
export type VendorTypeOption = 'installation' | 'amc' | 'survey' | 'complaint';

export interface VendorMasterItem {
  id: number;
  company_id?: string;
  parent_id?: string;
  vendor_id?: string;
  name: string;
  company_name: string;
  contact_person?: string;
  email: string;
  phone: string;
  contact?: string;
  type_of_entity: string;
  firm?: string;
  firmIndi?: string;
  company?: string;
  register_for: string;
  registerFor?: string;
  state: string;
  gst_number: string;
  gst?: string;
  status: 'Active' | 'Inactive';
  status_code?: 0 | 1;
  account_number?: string;
  account_no?: string;
  ifsc_code?: string;
  ifsc?: string;
  bank_name?: string;
  bank?: string;
  sow?: string;
  password?: string;
  approved?: boolean;
  profile_approved?: 0 | 1;
  doj?: string | null;
  category?: string[];
  type?: string[];
  profile_photo?: string | null;
  aadhar_photo?: string | null;
  pancard_photo?: string | null;
  self_signed?: string | null;
  profile_status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface VendorFormEmailItem {
  email: string;
}

export interface VendorViewMeta {
  loginId?: number;
  loginName?: string;
  company_id?: string;
  role?: string | number;
  state?: string;
  user_type?: string;
  vendor: VendorMasterItem[];
}

export interface CreateVendorPayload {
  name: string;
  contact: string;
  email: string;
  firmIndi: string;
  company: string;
  registerFor: string;
  state: string;
  sow: string;
  gst: string;
  bank: string;
  account_no: string;
  ifsc: string;
  status: 0 | 1;
  profile_photo?: File | null;
  aadhar_photo?: File | null;
  pancard_photo?: File | null;
  self_signed?: File | null;
}

export interface UpdateVendorPayload {
  id: number;
  name: string;
  contact: string;
  gst?: string;
  email: string;
  firmIndi: string;
  company: string;
  registerFor: string;
  state: string;
  sow: string;
  category?: string[];
  type?: string[];
  bank?: string;
  account_no?: string;
  ifsc?: string;
  status: 0 | 1;
}

export interface VendorDocumentsInfo {
  loginId?: number;
  loginName?: string;
  company_id?: string;
  vendor: {
    id: number;
    name: string;
    profile_photo?: string | null;
    aadhar_photo?: string | null;
    pancard_photo?: string | null;
    self_signed?: string | null;
  };
}

export interface ApproveVendorProfileResponse {
  id: number;
  profile_approved: 0 | 1;
  doj?: string | null;
}

export interface ApproveVendorPayload {
  vendor: number;
  category: VendorCategoryOption;
  type: VendorTypeOption;
}

export interface VendorModulePermission {
  module_name: string;
  survey: boolean;
  installation: boolean;
  amc: boolean;
  complaint: boolean;
}

export interface VendorPermissionApiModule {
  id: number;
  name: string;
  survey?: number | boolean;
  installation?: number | boolean;
  amc?: number | boolean;
  complaint?: number | boolean;
  permissions?: {
    survey?: { enabled?: boolean; assigned?: boolean };
    installation?: { enabled?: boolean; assigned?: boolean };
    amc?: { enabled?: boolean; assigned?: boolean };
    complaint?: { enabled?: boolean; assigned?: boolean };
  };
}

export interface VendorPermissionsResponse {
  loginId?: number;
  loginName?: string;
  company_id?: string;
  vendor?: Record<string, any>;
  modules?: VendorPermissionApiModule[];
  parent_permissions?: string | Record<string, any> | null;
  child_permissions?: string | Record<string, any> | null;
  permissions?: string | Record<string, any> | VendorModulePermission[] | null;
}

export interface VendorDashboardSummary {
  loginId?: number;
  loginName?: string;
  company_id?: string;
  role?: string | number;
  state?: string;
  user_type?: string;
  user?: Array<{ email: string }>;
  vendor: number;
  vendor_state: number;
  workorder: number;
  vcomplaint: number;
  vrm: number;
  payment_request: number;
  vstate: Array<{ state: string; vendor: number }>;
  vp: any[];
  projectWiseVendors: Array<{ project: string; vendor_count: number }>;
}

export interface DleUserItem {
  id: number;
  state: string;
  name: string;
  email: string;
  contact: string;
  emergency_contact?: string;
  district: string;
  block: string;
  panchayat?: string;
  address: string;
  police_verification: 'Verified' | 'Pending' | 'Rejected';
  documents?: string;
  approval_status: 'Approved' | 'Pending' | 'Rejected';
  status: 'Active' | 'Inactive';
  created_at: string;
}

export interface WorkOrderItem {
  id: number;
  wo_id?: string;
  workorder_id?: string;
  company_id?: string;
  work_order?: string;
  workorder: string;
  type?: string;
  wo_number?: string;
  workorder_number: string;
  state: string;
  project_head: string;
  order_qty?: number;
  order_quantity: number;
  email?: string;
  phone?: string;
  file_input?: string | null;
  file?: string;
  date?: string;
  vendor?: number | string;
  vendor_id?: number | string;
  vendor_name?: string;
  created_by?: number | string;
  created_at?: string;
}

export interface WorkOrderFormMeta {
  loginId?: number;
  loginName?: string;
  company_id?: string;
  role?: string | number;
  state?: string;
  user_type?: string;
  vendor: Array<{ id: number; name: string }>;
}

export interface CreateWorkOrderPayload {
  vendor?: number;
  workorder: string;
  type?: string;
  state: string;
  wo_number: string;
  project_head: string;
  email: string;
  phone: string;
  order_qty: number;
  file_input?: File | null;
}

export interface UpdateWorkOrderPayload extends CreateWorkOrderPayload {
  wid: number;
}

export interface WorkOrderAssignFormData {
  loginId?: number;
  company_id?: string;
  wo: Array<{ id?: number; work_order: string; wo_number?: string; state?: string }>;
  vendor: Array<{ id: number; name: string; company_name?: string; state?: string }>;
}

export interface SaveWorkOrderAssignPayload {
  vendor: number;
  workorder: string;
  state: string;
  s_date: string;
  d_date: string;
  district: string;
  block: string;
  order_qty: number;
  remarks: string;
}

export interface WorkOrderAssignItem {
  id: number;
  wassign_id?: string;
  assign_id?: string;
  wo?: string;
  workorder: string;
  vendor: string;
  vendor_id?: number | string;
  state: string;
  district: string;
  block: string;
  s_date?: string;
  d_date?: string;
  start_date: string;
  end_date: string;
  quantity: number;
  remarks?: string;
  status?: string;
  created_at?: string;
}

export interface RmProductLineItem {
  id: number;
  product_id?: number;
  product_name?: string;
  name?: string;
  quantity: number;
}

export interface RmRequestItem {
  id: number;
  company_id?: string;
  vendor_id?: number | string;
  status_code: 0 | 1 | 2;
  status: 'Pending' | 'Accepted' | 'Rejected';
  dispatch_date?: string | null;
  updated_by?: number | string | null;
  products: RmProductLineItem[];
  product: string;
  required_date: string;
  workorder: string;
  address: string;
  remarks: string;
  vendor_name?: string;
  created_at?: string;
}

export interface PaymentRecordItem {
  id: number;
  date: string;
  payment_date?: string;
  workorder: string;
  work_order?: string;
  vendor_name: string;
  project_head: string;
  payment_mode: string;
  amount: number;
  amount_text?: string;
  file?: string | null;
  created_by?: number | string;
  users?: { id: number; name: string } | null;
  status?: string;
  remarks?: string;
}

export interface StorePaymentPayload {
  work_order: string;
  project_head: string;
  payment_date: string;
  payment_mode: string;
  amount: number;
  amount_text: string;
  file?: File | null;
}

export interface UpdatePaymentPayload extends StorePaymentPayload {
  id: number;
}

export interface EditPaymentResponse {
  loginId?: number;
  company_id?: string;
  wo: Array<{ wo_id?: string; work_order: string }>;
  ph: Array<{ project_head: string }>;
  payment: PaymentRecordItem;
}

export interface VendorComplaintItem {
  id: number;
  complaint_id: string;
  complaint_date: string;
  complaint: string;
  state: string;
  name: string;
  mobile: string;
  district: string;
  location: string;
  site: string;
  workorder: string;
  document?: string | null;
  r_file?: string | null;
  resolved_by?: string | null;
  r_email?: string | null;
  r_mobile?: string | null;
  close_sms?: string | null;
  approval?: number | null;
  approve_by?: number | string | null;
  assign_remarks?: string | null;
  created_by: string;
  assigned_to?: string;
  assigned_vid?: number | string | null;
  status_code?: number;
  status: 'Open' | 'Assigned' | 'Closed';
  remarks?: string;
  users?: { id: number; name: string } | null;
}

export interface ComplaintsBundle {
  complaints: VendorComplaintItem[];
  vendors: Array<{ id: number; name: string }>;
}

export interface UpdateComplaintPayload {
  id: number;
  resolved_by: string;
  r_email: string;
  r_mobile: string;
  r_file: File;
  remarks: string;
  close_sms: 'Yes' | 'No';
}

export interface VendorDailyProgressItem {
  id: number;
  sno: number;
  date: string;
  r_date?: string;
  workorder: string;
  state: string;
  district: string;
  workorder_quantity: number;
  order_qty?: number;
  img1?: string | null;
  img2?: string | null;
  images?: string[];
  report?: string | null;
  vendor_name?: string;
  vendor_id?: number | string;
  created_by?: number | string;
}

export interface DailyProgressFilterResponse {
  progress: VendorDailyProgressItem[];
  vendorIds: Array<number | string>;
}

export interface ProgressWorkOrderDetails {
  state: string;
  district: string;
  quantity: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Service Implementation (100% Live APIs — Zero Static/Dummy Data)
// ─────────────────────────────────────────────────────────────────────────────

function parseArrayField(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((v) => String(v).trim()).filter(Boolean);
        }
      } catch {
        // fallback to comma split
      }
    }
    return trimmed.split(',').map((v) => v.trim()).filter(Boolean);
  }
  return [];
}

export function normalizeVendorItem(raw: any): VendorMasterItem {
  const statusNum: 0 | 1 =
    raw?.status === 1 ||
    raw?.status === '1' ||
    String(raw?.status ?? '').toLowerCase() === 'active'
      ? 1
      : 0;

  const profileApprovedNum: 0 | 1 =
    raw?.profile_approved === 1 ||
    raw?.profile_approved === '1' ||
    raw?.profile_approved === true
      ? 1
      : 0;

  const phone = String(raw?.phone ?? raw?.contact ?? '').trim();
  const company = String(raw?.company_name ?? raw?.company ?? raw?.name ?? '').trim();
  const entity = String(raw?.type_of_entity ?? raw?.firmIndi ?? raw?.firm ?? '').trim();
  const registerFor = String(raw?.register_for ?? raw?.registerFor ?? '').trim();
  const gst = String(raw?.gst_number ?? raw?.gst ?? '').trim();
  const bank = String(raw?.bank_name ?? raw?.bank ?? '').trim();
  const accountNo = String(raw?.account_number ?? raw?.account_no ?? '').trim();
  const ifsc = String(raw?.ifsc_code ?? raw?.ifsc ?? '').trim();

  return {
    ...raw,
    id: Number(raw?.id ?? 0),
    company_id: raw?.company_id ? String(raw.company_id) : undefined,
    parent_id: raw?.parent_id !== undefined && raw?.parent_id !== null ? String(raw.parent_id) : undefined,
    vendor_id: raw?.vendor_id ? String(raw.vendor_id) : undefined,
    password: raw?.password !== undefined && raw?.password !== null ? String(raw.password) : undefined,
    name: String(raw?.name ?? raw?.contact_person ?? '').trim(),
    contact_person: String(raw?.contact_person ?? raw?.name ?? '').trim(),
    company_name: company,
    company,
    email: String(raw?.email ?? '').trim(),
    phone,
    contact: phone,
    type_of_entity: entity,
    firm: entity,
    firmIndi: entity,
    register_for: registerFor,
    registerFor,
    state: String(raw?.state ?? '').trim(),
    gst_number: gst,
    gst,
    status: statusNum === 1 ? 'Active' : 'Inactive',
    status_code: statusNum,
    account_number: accountNo,
    account_no: accountNo,
    ifsc_code: ifsc,
    ifsc,
    bank_name: bank,
    bank,
    sow: raw?.sow ? String(raw.sow) : '',
    profile_approved: profileApprovedNum,
    approved: profileApprovedNum === 1 || Boolean(raw?.approved),
    doj: raw?.doj ?? null,
    category: parseArrayField(raw?.category),
    type: parseArrayField(raw?.type),
    profile_photo: raw?.profile_photo ?? null,
    aadhar_photo: raw?.aadhar_photo ?? null,
    pancard_photo: raw?.pancard_photo ?? null,
    self_signed: raw?.self_signed ?? null,
    profile_status: profileApprovedNum === 1 ? 'Approved' : (raw?.profile_status ?? 'Pending'),
    created_at: raw?.created_at ?? undefined,
    updated_at: raw?.updated_at ?? undefined,
  };
}

class VendorOperationsService {
  private getHeaders(isMultipart = false): Record<string, string> {
    const token =
      authService.getToken() ||
      localStorage.getItem('klk_auth_token') ||
      localStorage.getItem('token') ||
      localStorage.getItem('access_token');
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
      const isSyntheticDummy =
        token.startsWith('klk_user_session_token_') ||
        token.startsWith('klk_vendor_session_token_');
      if (!isSyntheticDummy) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    if (!isMultipart) headers['Content-Type'] = 'application/json';
    return headers;
  }

  private async requestJson<T = any>(url: string, options: RequestInit = {}): Promise<T> {
    const isMultipart = options.body instanceof FormData;
    const res = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: {
        ...this.getHeaders(isMultipart),
        ...((options.headers as Record<string, string>) || {}),
      },
    });

    const json = await res.json().catch(() => null);

    if (!res.ok || json?.status === false || json?.success === false) {
      let message = json?.message || json?.error || `Request failed (${res.status})`;
      if (json?.errors && typeof json.errors === 'object') {
        const firstKey = Object.keys(json.errors)[0];
        const firstErr = firstKey ? json.errors[firstKey] : null;
        if (Array.isArray(firstErr) && firstErr.length > 0) {
          message = String(firstErr[0]);
        }
      } else if (res.status === 401) {
        message = 'Unauthorized: Please sign in again.';
      } else if (res.status === 404 && !json?.message) {
        message = 'Vendor not found.';
      }
      const err: any = new Error(message);
      err.status = res.status;
      err.errors = json?.errors;
      err.data = json;
      throw err;
    }

    return json as T;
  }

  // ── 1. Vendors Master (All 9 Vendor Management APIs) ──

  /** 1. Add Vendor Form: GET /api/vendor/add */
  async getAddVendorFormData(): Promise<VendorFormEmailItem[]> {
    const json = await this.requestJson<{ status?: boolean; message?: string; data?: VendorFormEmailItem[] }>(
      VENDOR_MANAGEMENT_COMMON_API.ADD_VENDOR_FORM,
      { method: 'GET' }
    );
    return Array.isArray(json?.data) ? json.data : [];
  }

  /** 2. Store Vendor: POST /api/vendor/save (multipart/form-data) */
  async createVendor(payload: CreateVendorPayload): Promise<{ status: boolean; message: string }> {
    const fd = new FormData();
    fd.append('name', payload.name);
    fd.append('contact', payload.contact);
    fd.append('email', payload.email);
    fd.append('firmIndi', payload.firmIndi);
    fd.append('company', payload.company);
    fd.append('registerFor', payload.registerFor);
    fd.append('state', payload.state);
    fd.append('sow', payload.sow);
    fd.append('gst', payload.gst);
    fd.append('bank', payload.bank);
    fd.append('account_no', payload.account_no);
    fd.append('ifsc', payload.ifsc);
    fd.append('status', String(payload.status));

    if (payload.profile_photo) fd.append('profile_photo', payload.profile_photo);
    if (payload.aadhar_photo) fd.append('aadhar_photo', payload.aadhar_photo);
    if (payload.pancard_photo) fd.append('pancard_photo', payload.pancard_photo);
    if (payload.self_signed) fd.append('self_signed', payload.self_signed);

    const json = await this.requestJson<{ status?: boolean; message?: string }>(
      VENDOR_MANAGEMENT_COMMON_API.CREATE_VENDOR,
      {
        method: 'POST',
        body: fd,
      }
    );

    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Vendor Added Successfully!',
    };
  }

  /** 3. View Vendor (full meta + vendor list): GET /api/vendor/view */
  async getVendorsView(): Promise<VendorViewMeta> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.LIST_VENDORS, {
      method: 'GET',
    });
    const payload = json?.data ?? json ?? {};
    const rawList = Array.isArray(payload?.vendor)
      ? payload.vendor
      : Array.isArray(payload)
      ? payload
      : Array.isArray(json?.vendor)
      ? json.vendor
      : [];

    return {
      loginId: payload?.loginId,
      loginName: payload?.loginName,
      company_id: payload?.company_id,
      role: payload?.role,
      state: payload?.state,
      user_type: payload?.user_type,
      vendor: rawList.map(normalizeVendorItem),
    };
  }

  /** 3b. View Vendor list convenience wrapper */
  async getVendors(): Promise<VendorMasterItem[]> {
    const view = await this.getVendorsView();
    return view.vendor;
  }

  /** 4. Edit Vendor: GET /api/vendor/edit?id=... */
  async getVendorById(id: number | string): Promise<VendorMasterItem> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.EDIT_VENDOR(id), {
      method: 'GET',
    });
    const raw = json?.data?.vendor ?? json?.data ?? json;
    return normalizeVendorItem(raw);
  }

  /** 5. Update Vendor: POST /api/vendor/update (application/json) */
  async updateVendor(payload: UpdateVendorPayload): Promise<VendorMasterItem> {
    const trimmedState = (payload.state || '').trim();
    const apiPayload: UpdateVendorPayload = {
      ...payload,
      state: trimmedState.toLowerCase() === 'uttar pradesh' ? 'up' : trimmedState,
    };
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.UPDATE_VENDOR, {
      method: 'POST',
      body: JSON.stringify(apiPayload),
    });
    const raw = json?.data ?? apiPayload;
    return normalizeVendorItem(raw);
  }

  /** 5b. Toggle vendor active status via Edit + Update Vendor APIs */
  async updateVendorStatus(
    idOrItem: number | VendorMasterItem,
    status: 'Active' | 'Inactive'
  ): Promise<VendorMasterItem> {
    const id = typeof idOrItem === 'number' ? idOrItem : idOrItem.id;
    let detail: VendorMasterItem;
    try {
      detail = await this.getVendorById(id);
    } catch {
      if (typeof idOrItem === 'number') {
        throw new Error('Unable to load vendor details for status update.');
      }
      detail = idOrItem;
    }

    const fallbackItem = typeof idOrItem === 'number' ? detail : idOrItem;
    const statusCode: 0 | 1 = status === 'Active' ? 1 : 0;

    return this.updateVendor({
      id,
      name: detail.name || fallbackItem.name || '',
      contact: detail.contact || detail.phone || fallbackItem.phone || '',
      gst: detail.gst || detail.gst_number || fallbackItem.gst_number || '',
      email: detail.email || fallbackItem.email || '',
      firmIndi: detail.firmIndi || detail.type_of_entity || fallbackItem.type_of_entity || '',
      company: detail.company || detail.company_name || fallbackItem.company_name || '',
      registerFor: detail.registerFor || detail.register_for || fallbackItem.register_for || '',
      state: detail.state || fallbackItem.state || '',
      sow: detail.sow || fallbackItem.sow || '',
      category: detail.category?.length ? detail.category : fallbackItem.category,
      type: detail.type?.length ? detail.type : fallbackItem.type,
      bank: detail.bank || detail.bank_name || fallbackItem.bank_name || '',
      account_no: detail.account_no || detail.account_number || fallbackItem.account_number || '',
      ifsc: detail.ifsc || detail.ifsc_code || fallbackItem.ifsc_code || '',
      status: statusCode,
    });
  }

  /** 6. View Vendor Documents: GET /api/vendor/view-info?id=... */
  async getVendorDocuments(id: number | string): Promise<VendorDocumentsInfo> {
    const json = await this.requestJson<any>(
      VENDOR_MANAGEMENT_COMMON_API.VIEW_VENDOR_DOCUMENTS(id),
      { method: 'GET' }
    );
    const data = json?.data ?? json ?? {};
    const vendor = data?.vendor ?? data;
    return {
      loginId: data?.loginId,
      loginName: data?.loginName,
      company_id: data?.company_id,
      vendor: {
        id: Number(vendor?.id ?? id),
        name: String(vendor?.name ?? ''),
        profile_photo: vendor?.profile_photo ?? null,
        aadhar_photo: vendor?.aadhar_photo ?? null,
        pancard_photo: vendor?.pancard_photo ?? null,
        self_signed: vendor?.self_signed ?? null,
      },
    };
  }

  /** 7. Approve Vendor Profile: POST /api/vendor/approved-profile */
  async approveVendorProfile(id: number, status: 0 | 1): Promise<ApproveVendorProfileResponse> {
    const json = await this.requestJson<any>(
      VENDOR_MANAGEMENT_COMMON_API.APPROVE_VENDOR_PROFILE,
      {
        method: 'POST',
        body: JSON.stringify({ id, status }),
      }
    );
    const data = json?.data ?? {};
    return {
      id: Number(data?.id ?? id),
      profile_approved:
        data?.profile_approved === 1 || data?.profile_approved === '1' || status === 1 ? 1 : 0,
      doj: data?.doj ?? null,
    };
  }

  /** 8. Approve Vendor: POST /api/vendor/approve */
  async approveVendor(payload: ApproveVendorPayload): Promise<{ status: boolean; message: string }> {
    const json = await this.requestJson<{ status?: boolean; message?: string }>(
      VENDOR_MANAGEMENT_COMMON_API.APPROVE_VENDOR,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Vendor Approved Successfully.',
    };
  }

  /** 8b. Fetch Vendor Module Permissions: GET /vendor/view-permission?id=... */
  async getVendorPermissions(vendorId: number | string): Promise<VendorPermissionsResponse | null> {
    const json = await this.requestJson<any>(
      VENDOR_MANAGEMENT_COMMON_API.ROLE_PERMISSIONS(vendorId),
      { method: 'GET' }
    );
    return json?.data ?? json ?? null;
  }

  /** 8c. Save Vendor Module Permissions: POST /vendor/save-permissions */
  async saveVendorPermissions(payload: {
    vendor_id: number;
    permissions: VendorModulePermission[];
  }): Promise<{ status: boolean; message: string }> {
    const json = await this.requestJson<{ status?: boolean; success?: boolean; message?: string }>(
      VENDOR_MANAGEMENT_COMMON_API.SAVE_ROLE_PERMISSIONS,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return {
      status: Boolean(json?.success ?? json?.status ?? true),
      message: json?.message || 'Permissions Updated successfully!',
    };
  }

  /** 8d. Vendor Dashboard Overview: GET /vendor/dashboard */
  async getVendorDashboard(): Promise<VendorDashboardSummary> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VENDOR_DASHBOARD, {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return {
      loginId: d?.loginId,
      loginName: d?.loginName,
      company_id: d?.company_id,
      role: d?.role,
      state: d?.state,
      user_type: d?.user_type,
      user: Array.isArray(d?.user) ? d.user : [],
      vendor: Number(d?.vendor ?? 0),
      vendor_state: Number(d?.vendor_state ?? 0),
      workorder: Number(d?.workorder ?? 0),
      vcomplaint: Number(d?.vcomplaint ?? 0),
      vrm: Number(d?.vrm ?? 0),
      payment_request: Number(d?.payment_request ?? 0),
      vstate: Array.isArray(d?.vstate) ? d.vstate : [],
      vp: Array.isArray(d?.vp) ? d.vp : [],
      projectWiseVendors: Array.isArray(d?.projectWiseVendors) ? d.projectWiseVendors : [],
    };
  }

  /** 9. Delete Vendor: GET /api/vendor/delete?id=... */
  async deleteVendor(id: number): Promise<{ status: boolean; message: string }> {
    const json = await this.requestJson<{ status?: boolean; message?: string }>(
      VENDOR_MANAGEMENT_COMMON_API.DELETE_VENDOR(id),
      { method: 'GET' }
    );
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Vendor Data Deleted Successfully!',
    };
  }

  private extractArray<T>(json: any, keys: string[] = []): T[] {
    for (const k of keys) {
      if (Array.isArray(json?.data?.[k])) return json.data[k];
      if (Array.isArray(json?.[k])) return json[k];
    }
    if (Array.isArray(json?.data)) return json.data;
    if (Array.isArray(json)) return json;
    return [];
  }

  // ── 2. DLE Users ──
  async getDleUsers(): Promise<DleUserItem[]> {
    const json = await this.requestJson<any>(`${API_PREFIX}/admin/dle-users`, {
      method: 'GET',
    });
    return this.extractArray<DleUserItem>(json, ['users', 'dle_users']);
  }

  async updateDleStatus(id: number, approval_status: 'Approved' | 'Pending' | 'Rejected'): Promise<void> {
    await this.requestJson(`${API_PREFIX}/admin/dle-users/update-status`, {
      method: 'POST',
      body: JSON.stringify({ id, approval_status }),
    });
  }

  // ── 3. Work Orders (WorkOrderController APIs) ──
  private normalizeWorkOrderItem(raw: any): WorkOrderItem {
    const workorder = String(raw?.work_order ?? raw?.workorder ?? '').trim();
    const woNumber = String(raw?.wo_number ?? raw?.workorder_number ?? '').trim();
    const woId = raw?.wo_id ?? raw?.workorder_id;
    const qty = Number(raw?.order_qty ?? raw?.order_quantity ?? 0) || 0;
    const filePath = raw?.file_input ?? raw?.file ?? null;
    const rawVendorId =
      raw?.vendor_id ??
      (typeof raw?.vendor === 'object' ? raw?.vendor?.id : raw?.vendor) ??
      raw?.vendors?.id;
    const vendorName = String(
      raw?.vendor_name ??
        raw?.vendors?.name ??
        (typeof raw?.vendor === 'object' ? raw?.vendor?.name : '') ??
        ''
    ).trim();

    return {
      ...raw,
      id: Number(raw?.id ?? 0),
      wo_id: woId ? String(woId) : undefined,
      workorder_id: woId ? String(woId) : undefined,
      company_id: raw?.company_id ? String(raw.company_id) : undefined,
      work_order: workorder,
      workorder,
      type: raw?.type ? String(raw.type).trim() : '',
      wo_number: woNumber,
      workorder_number: woNumber,
      state: String(raw?.state ?? '').trim(),
      project_head: String(raw?.project_head ?? '').trim(),
      order_qty: qty,
      order_quantity: qty,
      email: raw?.email ? String(raw.email).trim() : '',
      phone: raw?.phone ? String(raw.phone).trim() : '',
      file_input: filePath ? String(filePath) : null,
      file: filePath ? String(filePath) : undefined,
      date: raw?.date ? String(raw.date).trim() : (raw?.created_at ? String(raw.created_at).slice(0, 10) : ''),
      vendor: raw?.vendor,
      vendor_id: rawVendorId ?? undefined,
      vendor_name: vendorName || undefined,
      created_by: raw?.created_by,
      created_at: raw?.created_at,
    };
  }

  private normalizeWorkOrderAssignItem(raw: any): WorkOrderAssignItem {
    const assignId = raw?.wassign_id ?? raw?.assign_id;
    const workorder = String(raw?.wo ?? raw?.workorder ?? '').trim();
    const vendorName = String(
      raw?.vendors?.name ??
        raw?.vendors?.company ??
        raw?.vendor_name ??
        (typeof raw?.vendor === 'string' ? raw.vendor : '')
    ).trim();
    const sDate = String(raw?.s_date ?? raw?.start_date ?? '').trim();
    const dDate = String(raw?.d_date ?? raw?.end_date ?? '').trim();
    const qty = Number(raw?.quantity ?? raw?.order_qty ?? 0) || 0;

    return {
      ...raw,
      id: Number(raw?.id ?? 0),
      wassign_id: assignId ? String(assignId) : undefined,
      assign_id: assignId ? String(assignId) : undefined,
      wo: workorder,
      workorder,
      vendor_id: raw?.vendor_id ?? raw?.vendors?.id,
      vendor: vendorName || (raw?.vendor_id ? `Vendor #${raw.vendor_id}` : '—'),
      state: String(raw?.state ?? '').trim(),
      district: String(raw?.district ?? '').trim(),
      block: String(raw?.block ?? '').trim(),
      s_date: sDate,
      d_date: dDate,
      start_date: sDate,
      end_date: dDate,
      quantity: qty,
      remarks: raw?.remarks ? String(raw.remarks) : '',
      status: raw?.status ? String(raw.status) : 'Assigned',
      created_at: raw?.created_at,
    };
  }

  private async submitWorkOrder(
    url: string,
    payload: CreateWorkOrderPayload & { wid?: number },
    defaultMessage: string
  ): Promise<{ status: boolean; message: string; data: WorkOrderItem }> {
    let body: BodyInit;
    if (payload.file_input instanceof File) {
      const fd = new FormData();
      if (payload.wid !== undefined) fd.append('wid', String(payload.wid));
      if (payload.vendor !== undefined) {
        fd.append('vendor', String(payload.vendor));
        fd.append('vendor_id', String(payload.vendor));
      }
      fd.append('workorder', payload.workorder);
      if (payload.type) fd.append('type', payload.type);
      fd.append('state', payload.state);
      fd.append('wo_number', payload.wo_number);
      fd.append('project_head', payload.project_head);
      fd.append('email', payload.email);
      fd.append('phone', payload.phone);
      fd.append('order_qty', String(payload.order_qty));
      fd.append('file_input', payload.file_input);
      body = fd;
    } else {
      body = JSON.stringify({
        ...(payload.wid !== undefined ? { wid: payload.wid } : {}),
        ...(payload.vendor !== undefined ? { vendor: payload.vendor, vendor_id: payload.vendor } : {}),
        workorder: payload.workorder,
        ...(payload.type ? { type: payload.type } : {}),
        state: payload.state,
        wo_number: payload.wo_number,
        project_head: payload.project_head,
        email: payload.email,
        phone: payload.phone,
        order_qty: payload.order_qty,
      });
    }

    const json = await this.requestJson<any>(url, { method: 'POST', body });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || defaultMessage,
      data: this.normalizeWorkOrderItem(json?.data ?? json),
    };
  }

  /** 3.1 Add Work Order Meta: GET /vendor/add-workorder */
  async getAddWorkOrderMeta(): Promise<WorkOrderFormMeta> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.ADD_WORKORDER, {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return {
      loginId: d?.loginId,
      loginName: d?.loginName,
      company_id: d?.company_id,
      role: d?.role,
      state: d?.state,
      user_type: d?.user_type,
      vendor: Array.isArray(d?.vendor) ? d.vendor : [],
    };
  }

  /** 3.2 Save Work Order: POST /vendor/save-workorder */
  async createWorkOrder(
    payload: CreateWorkOrderPayload
  ): Promise<{ status: boolean; message: string; data: WorkOrderItem }> {
    return this.submitWorkOrder(
      VENDOR_MANAGEMENT_COMMON_API.SAVE_WORKORDER,
      payload,
      'Work Order created successfully.'
    );
  }

  /** 3.3 View Work Orders: GET /vendor/view-workorder */
  async getWorkOrders(): Promise<WorkOrderItem[]> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_WORKORDER, {
      method: 'GET',
    });
    const list = this.extractArray<any>(json, ['wo', 'workorders', 'work_orders']);
    return list.map((item) => this.normalizeWorkOrderItem(item));
  }

  /** 3.4 Edit Work Order: GET /vendor/edit-workorder?id=... */
  async getWorkOrderById(id: number | string): Promise<WorkOrderItem> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.EDIT_WORKORDER(id), {
      method: 'GET',
    });
    const raw = json?.data ?? json;
    if (!raw || typeof raw !== 'object') {
      throw new Error(json?.message || 'Work Order record not found.');
    }
    return this.normalizeWorkOrderItem(raw);
  }

  /** 3.5 Update Work Order: POST /vendor/update-workorder */
  async updateWorkOrder(
    payload: UpdateWorkOrderPayload
  ): Promise<{ status: boolean; message: string; data: WorkOrderItem }> {
    return this.submitWorkOrder(
      VENDOR_MANAGEMENT_COMMON_API.UPDATE_WORKORDER,
      payload,
      'Work Order details updated successfully.'
    );
  }

  // ── 4. Work Order Assignments (WorkOrderController APIs) ──
  /** 4.1 Add Work Order Assignment Meta: GET /vendor/add-workorder-assign */
  async getAddWorkOrderAssignData(): Promise<WorkOrderAssignFormData> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.ADD_WORKORDER_ASSIGN, {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return {
      loginId: d?.loginId,
      company_id: d?.company_id,
      wo: Array.isArray(d?.wo) ? d.wo : [],
      vendor: Array.isArray(d?.vendor) ? d.vendor : [],
    };
  }

  /** 4.2 Save Work Order Assignment: POST /vendor/save-workorder-assign */
  async createAssignment(
    payload: SaveWorkOrderAssignPayload
  ): Promise<{ status: boolean; message: string; data: WorkOrderAssignItem }> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.SAVE_WORKORDER_ASSIGN, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Work Order assigned successfully.',
      data: this.normalizeWorkOrderAssignItem(json?.data ?? json),
    };
  }

  /** 4.3 View Work Order Assignments: GET /vendor/view-workorder-assign */
  async getAssignments(): Promise<WorkOrderAssignItem[]> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_WORKORDER_ASSIGN, {
      method: 'GET',
    });
    const list = this.extractArray<any>(json, ['woassign', 'assignments', 'allotted_sites', 'sites']);
    return list.map((item) => this.normalizeWorkOrderAssignItem(item));
  }

  // ── 5. Return & Maintenance (VendorproductrequestController) ──
  private normalizeRmRequestItem(raw: any): RmRequestItem {
    const rawCode = Number(raw?.status ?? 0);
    const statusCode: 0 | 1 | 2 = rawCode === 1 ? 1 : rawCode === 2 ? 2 : 0;
    const statusLabel: 'Pending' | 'Accepted' | 'Rejected' =
      statusCode === 1 ? 'Accepted' : statusCode === 2 ? 'Rejected' : 'Pending';

    const products: RmProductLineItem[] = Array.isArray(raw?.products)
      ? raw.products.map((p: any) => ({
          id: Number(p?.id ?? 0),
          product_id: p?.product_id,
          product_name: p?.product_name ?? p?.name ?? (p?.product?.name ? String(p.product.name) : undefined),
          name: p?.name,
          quantity: Number(p?.quantity ?? 0) || 0,
        }))
      : [];

    const productSummary = products.length
      ? products
          .map((p) => `${p.product_name || `Product #${p.product_id ?? p.id}`} × ${p.quantity}`)
          .join(', ')
      : String(raw?.product ?? '').trim() || '—';

    return {
      ...raw,
      id: Number(raw?.id ?? 0),
      company_id: raw?.company_id ? String(raw.company_id) : undefined,
      vendor_id: raw?.vendor_id,
      status_code: statusCode,
      status: statusLabel,
      dispatch_date: raw?.dispatch_date ?? null,
      updated_by: raw?.updated_by ?? null,
      products,
      product: productSummary,
      required_date: String(raw?.required_date ?? raw?.dispatch_date ?? raw?.created_at ?? '').slice(0, 10) || '—',
      workorder: String(raw?.workorder ?? raw?.wo ?? '').trim() || '—',
      address: String(raw?.address ?? raw?.location ?? '').trim() || '—',
      remarks: String(raw?.remarks ?? '').trim(),
      vendor_name: String(
        raw?.vendor_name ?? raw?.vendors?.name ?? (raw?.vendor_id ? `Vendor #${raw.vendor_id}` : '')
      ).trim(),
      created_at: raw?.created_at,
    };
  }

  /** 5.1 View RM Requests: GET /vendor/view-rm-request */
  async getRmRequests(): Promise<RmRequestItem[]> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_RM_REQUEST, {
      method: 'GET',
    });
    const list = this.extractArray<any>(json, ['rm_requests', 'requests', 'data']);
    return list.map((item) => this.normalizeRmRequestItem(item));
  }

  /** 5.2 Action on RM Request: POST /vendor/action-request */
  async actionRmRequest(
    id: number,
    status: 0 | 1 | 2
  ): Promise<{ status: boolean; message: string; data: RmRequestItem }> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.ACTION_RM_REQUEST, {
      method: 'POST',
      body: JSON.stringify({ id, status }),
    });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Request status updated successfully.',
      data: this.normalizeRmRequestItem(json?.data ?? { id, status }),
    };
  }

  // ── 6. Payments ──
  private normalizePaymentRecord(raw: any): PaymentRecordItem {
    const workorder = String(raw?.work_order ?? raw?.workorder ?? '').trim();
    const payDate = String(raw?.payment_date ?? raw?.date ?? '').trim();
    return {
      ...raw,
      id: Number(raw?.id ?? 0),
      date: payDate,
      payment_date: payDate,
      workorder,
      work_order: workorder,
      vendor_name: String(raw?.users?.name ?? raw?.vendor_name ?? (raw?.created_by ? `User #${raw.created_by}` : 'Admin')).trim(),
      project_head: String(raw?.project_head ?? '').trim(),
      payment_mode: String(raw?.payment_mode ?? 'Bank Transfer').trim(),
      amount: Number(raw?.amount ?? 0) || 0,
      amount_text: raw?.amount_text ? String(raw.amount_text).trim() : '',
      file: raw?.file ?? null,
      created_by: raw?.created_by,
      users: raw?.users ?? null,
      remarks: raw?.remarks ? String(raw.remarks) : '',
    };
  }

  private async submitPayment(
    url: string,
    payload: StorePaymentPayload & { id?: number },
    defaultMessage: string
  ): Promise<{ status: boolean; message: string; data: PaymentRecordItem }> {
    let body: BodyInit;
    if (payload.file instanceof File) {
      const fd = new FormData();
      if (payload.id !== undefined) fd.append('id', String(payload.id));
      fd.append('work_order', payload.work_order);
      fd.append('project_head', payload.project_head);
      fd.append('payment_date', payload.payment_date);
      fd.append('payment_mode', payload.payment_mode);
      fd.append('amount', String(payload.amount));
      fd.append('amount_text', payload.amount_text);
      fd.append('file', payload.file);
      body = fd;
    } else {
      body = JSON.stringify({
        ...(payload.id !== undefined ? { id: payload.id } : {}),
        work_order: payload.work_order,
        project_head: payload.project_head,
        payment_date: payload.payment_date,
        payment_mode: payload.payment_mode,
        amount: payload.amount,
        amount_text: payload.amount_text,
      });
    }
    const json = await this.requestJson<any>(url, { method: 'POST', body });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || defaultMessage,
      data: this.normalizePaymentRecord(json?.data ?? json),
    };
  }

  /** 6.1 View Payments: GET /vendor/view-payment */
  async getPayments(): Promise<PaymentRecordItem[]> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_PAYMENTS, {
      method: 'GET',
    });
    const list = this.extractArray<any>(json, ['payment', 'payments', 'claims']);
    return list.map((item) => this.normalizePaymentRecord(item));
  }

  /** 6.2 Store Payment: POST /vendor/payment/store */
  async storePayment(payload: StorePaymentPayload): Promise<{ status: boolean; message: string; data: PaymentRecordItem }> {
    return this.submitPayment(
      VENDOR_MANAGEMENT_COMMON_API.STORE_PAYMENT,
      payload,
      'Payment added successfully.'
    );
  }

  /** 6.3 Edit Payment: GET /vendor/edit-payment?id=... */
  async getEditPayment(id: number | string): Promise<EditPaymentResponse> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.EDIT_PAYMENT(id), {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return {
      loginId: d?.loginId,
      company_id: d?.company_id,
      wo: Array.isArray(d?.wo) ? d.wo : [],
      ph: Array.isArray(d?.ph) ? d.ph : [],
      payment: this.normalizePaymentRecord(d?.payment ?? d),
    };
  }

  /** 6.4 Update Payment: POST /vendor/update-payment */
  async updatePayment(payload: UpdatePaymentPayload): Promise<{ status: boolean; message: string; data: PaymentRecordItem }> {
    return this.submitPayment(
      VENDOR_MANAGEMENT_COMMON_API.UPDATE_PAYMENT,
      payload,
      'Payment details updated successfully.'
    );
  }

  /** 6.5 Delete Payment: DELETE /vendor/delete-payment */
  async deletePayment(id: number): Promise<{ status: boolean; message: string }> {
    const json = await this.requestJson<{ status?: boolean; message?: string }>(
      VENDOR_MANAGEMENT_COMMON_API.DELETE_PAYMENT,
      {
        method: 'DELETE',
        body: JSON.stringify({ id }),
      }
    );
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Data Deleted Successfully!!',
    };
  }

  // ── 7. Vendor Complaints ──
  private normalizeComplaintItem(raw: any, bucketHint?: 'Open' | 'Assigned' | 'Closed'): VendorComplaintItem {
    let derivedStatus: 'Open' | 'Assigned' | 'Closed' = bucketHint || 'Open';
    if (!bucketHint) {
      if (raw?.status === 1 || raw?.status === '1' || String(raw?.status ?? '').toLowerCase() === 'closed' || raw?.resolved_by) {
        derivedStatus = 'Closed';
      } else if (raw?.assigned_vid || raw?.assigned_to || String(raw?.status ?? '').toLowerCase() === 'assigned') {
        derivedStatus = 'Assigned';
      } else {
        derivedStatus = 'Open';
      }
    }

    return {
      ...raw,
      id: Number(raw?.id ?? 0),
      complaint_id: String(raw?.complaint_id ?? raw?.complain_id ?? `CMP-${raw?.id ?? 0}`),
      complaint_date: String(raw?.complaint_date ?? raw?.date ?? raw?.created_at ?? '').slice(0, 10) || '—',
      complaint: String(raw?.complaint ?? raw?.issue ?? raw?.description ?? '').trim() || '—',
      state: String(raw?.state ?? '').trim() || '—',
      name: String(raw?.name ?? raw?.users?.name ?? '').trim() || '—',
      mobile: String(raw?.mobile ?? raw?.phone ?? '').trim() || '—',
      district: String(raw?.district ?? '').trim() || '—',
      location: String(raw?.location ?? raw?.address ?? '').trim() || '—',
      site: String(raw?.site ?? '').trim() || '—',
      workorder: String(raw?.workorder ?? raw?.work_order ?? raw?.wo ?? '').trim() || '—',
      document: raw?.document ?? raw?.file ?? null,
      r_file: raw?.r_file ?? null,
      resolved_by: raw?.resolved_by ?? null,
      r_email: raw?.r_email ?? null,
      r_mobile: raw?.r_mobile ?? null,
      close_sms: raw?.close_sms ?? null,
      approval: raw?.approval ?? null,
      approve_by: raw?.approve_by ?? null,
      assign_remarks: raw?.assign_remarks ?? null,
      created_by: String(raw?.users?.name ?? raw?.created_by ?? '—'),
      assigned_to: raw?.assigned_to ? String(raw.assigned_to) : undefined,
      assigned_vid: raw?.assigned_vid ?? null,
      status_code: typeof raw?.status === 'number' ? raw.status : undefined,
      status: derivedStatus,
      remarks: raw?.remarks ? String(raw.remarks) : '',
      users: raw?.users ?? null,
    };
  }

  /** 7.1 View Complaints: GET /vendor/view-complaint */
  async getComplaintsBundle(): Promise<ComplaintsBundle> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_COMPLAINTS, {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    const closedArr = Array.isArray(d?.data) ? d.data : [];
    const openArr = Array.isArray(d?.open) ? d.open : [];
    const assignArr = Array.isArray(d?.assign) ? d.assign : [];
    const vendorsArr = Array.isArray(d?.vendor) ? d.vendor : [];

    const byId = new Map<number, VendorComplaintItem>();
    for (const raw of openArr) {
      const item = this.normalizeComplaintItem(raw, 'Open');
      byId.set(item.id, item);
    }
    for (const raw of assignArr) {
      const item = this.normalizeComplaintItem(raw, 'Assigned');
      byId.set(item.id, item);
    }
    for (const raw of closedArr) {
      const hint: 'Assigned' | 'Closed' = raw?.resolved_by ? 'Closed' : raw?.assigned_vid || raw?.assigned_to ? 'Assigned' : 'Closed';
      const item = this.normalizeComplaintItem(raw, hint);
      byId.set(item.id, item);
    }

    if (byId.size === 0 && Array.isArray(d)) {
      for (const raw of d) {
        const item = this.normalizeComplaintItem(raw);
        byId.set(item.id, item);
      }
    }

    return {
      complaints: Array.from(byId.values()).sort((a, b) => b.id - a.id),
      vendors: vendorsArr.map((v: any) => ({ id: Number(v?.id ?? 0), name: String(v?.name ?? '') })),
    };
  }

  /** 7.2 Edit Complaint: GET /vendor/edit-complaint?id=... */
  async getEditComplaint(id: number | string): Promise<VendorComplaintItem> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.EDIT_COMPLAINT(id), {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return this.normalizeComplaintItem(d?.complaint ?? d);
  }

  /** 7.3 Update / Resolve Complaint: POST /vendor/update-complaint */
  async updateComplaintForm(payload: UpdateComplaintPayload): Promise<{ status: boolean; message: string; data: VendorComplaintItem }> {
    const fd = new FormData();
    fd.append('id', String(payload.id));
    fd.append('resolved_by', payload.resolved_by);
    fd.append('r_email', payload.r_email);
    fd.append('r_mobile', payload.r_mobile);
    fd.append('r_file', payload.r_file);
    fd.append('remarks', payload.remarks);
    fd.append('close_sms', payload.close_sms);

    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.UPDATE_COMPLAINT, {
      method: 'POST',
      body: fd,
    });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Complaint Updated Successfully!',
      data: this.normalizeComplaintItem(json?.data ?? json, 'Closed'),
    };
  }

  /** 7.4 Assign Complaint: POST /vendor/assign-to-complaint */
  async assignComplaint(payload: {
    complaint_id: number;
    vendor: number;
    assign_remarks?: string;
  }): Promise<{ status: boolean; message: string; data: VendorComplaintItem }> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.ASSIGN_COMPLAINT, {
      method: 'POST',
      body: JSON.stringify({
        complaint_id: payload.complaint_id,
        id: payload.vendor,
        vendor: payload.vendor,
        ...(payload.assign_remarks ? { assign_remarks: payload.assign_remarks } : {}),
      }),
    });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Complaint Assigned Successfully!',
      data: this.normalizeComplaintItem(json?.data ?? json, 'Assigned'),
    };
  }

  /** 7.5 Approve Complaint: POST /vendor/approval-complaint */
  async approveComplaint(payload: {
    complaint_id: number;
    approval: 1 | 2;
    assign_remarks?: string;
  }): Promise<{ status: boolean; message: string; data: VendorComplaintItem }> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.APPROVE_COMPLAINT, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return {
      status: Boolean(json?.status ?? true),
      message: json?.message || 'Complaint Approved Successfully!',
      data: this.normalizeComplaintItem(json?.data ?? json),
    };
  }

  // ── 8. Vendor Daily Progress ──
  private normalizeProgressItem(raw: any, index: number, vendorLookup?: Map<string, string>): VendorDailyProgressItem {
    const imgs: string[] = [];
    const u1 = resolveMediaUrl(raw?.img1);
    const u2 = resolveMediaUrl(raw?.img2);
    if (u1) imgs.push(u1);
    if (u2) imgs.push(u2);
    if (Array.isArray(raw?.images)) {
      for (const im of raw.images) {
        const resolved = resolveMediaUrl(im);
        if (resolved && !imgs.includes(resolved)) imgs.push(resolved);
      }
    }

    const createdBy = raw?.created_by ?? raw?.vendor_id;
    const mappedName = createdBy !== undefined && createdBy !== null ? vendorLookup?.get(String(createdBy)) : undefined;

    return {
      ...raw,
      id: Number(raw?.id ?? index + 1),
      sno: Number(raw?.sno ?? index + 1),
      date: String(raw?.r_date ?? raw?.date ?? raw?.created_at ?? '').slice(0, 10) || '—',
      r_date: raw?.r_date,
      workorder: String(raw?.workorder ?? '').trim(),
      state: String(raw?.state ?? '').trim(),
      district: String(raw?.district ?? '').trim(),
      workorder_quantity: Number(raw?.order_qty ?? raw?.workorder_quantity ?? 0) || 0,
      order_qty: Number(raw?.order_qty ?? raw?.workorder_quantity ?? 0) || 0,
      img1: raw?.img1 ?? null,
      img2: raw?.img2 ?? null,
      images: imgs,
      report: raw?.report ?? null,
      vendor_id: createdBy,
      created_by: createdBy,
      vendor_name: String(raw?.vendor_name ?? mappedName ?? (createdBy ? `Vendor #${createdBy}` : '—')).trim(),
    };
  }

  /** 8.1 View All Progress: GET /vendor/view-progress */
  async getProgressReports(vendorLookup?: Map<string, string>): Promise<VendorDailyProgressItem[]> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.VIEW_PROGRESS, {
      method: 'GET',
    });
    const list = this.extractArray<any>(json, ['data', 'progress', 'reports']);
    return list.map((item, idx) => this.normalizeProgressItem(item, idx, vendorLookup));
  }

  /** 8.2 View Daily Progress (Filtered): GET /vendor/view-daily-progress */
  async getDailyProgress(
    filters?: { start_date?: string; till_date?: string; vendor?: string },
    vendorLookup?: Map<string, string>
  ): Promise<DailyProgressFilterResponse> {
    const q = new URLSearchParams();
    if (filters?.start_date) q.append('start_date', filters.start_date);
    if (filters?.till_date) q.append('till_date', filters.till_date);
    if (filters?.vendor) q.append('vendor', filters.vendor);

    const qs = q.toString();
    const url = `${VENDOR_MANAGEMENT_COMMON_API.ALL_DAILY_REPORTS}${qs ? `?${qs}` : ''}`;
    const json = await this.requestJson<any>(url, { method: 'GET' });
    const d = json?.data ?? {};
    const rawList = Array.isArray(d?.progress)
      ? d.progress
      : this.extractArray<any>(json, ['reports', 'daily_progress']);
    const rawVendors = Array.isArray(d?.vendors) ? d.vendors : [];
    return {
      progress: rawList.map((item: any, idx: number) => this.normalizeProgressItem(item, idx, vendorLookup)),
      vendorIds: rawVendors.map((v: any) => v?.created_by ?? v?.id).filter((v: any) => v !== undefined && v !== null),
    };
  }

  /** 8.3 Get Work Order Details for Progress: GET /vendor/getdetails?wo=... */
  async getProgressWorkOrderDetails(wo: string | number): Promise<ProgressWorkOrderDetails> {
    const json = await this.requestJson<any>(VENDOR_MANAGEMENT_COMMON_API.GET_PROGRESS_WO_DETAILS(wo), {
      method: 'GET',
    });
    const d = json?.data ?? json ?? {};
    return {
      state: String(d?.state ?? '').trim(),
      district: String(d?.district ?? '').trim(),
      quantity: Number(d?.quantity ?? 0) || 0,
    };
  }
}

export const vendorOperationsService = new VendorOperationsService();
export default vendorOperationsService;
