import { MAIN_ERP_SETTINGS_API, MAIN_PORTAL_MEDIA_ROOT } from '../components/Main-Portal/Main_Portal_APIS/MainPortalCommon_API';
import { mainPortalService } from '../components/Main-Portal/shared/mainPortalService';

export interface StateMeta {
  state_code: string;
  state: string;
}

export interface DepartmentRecord {
  id: number | string;
  name: string;
  parent_dept?: number | string | null;
  parent_dept_name?: string;
  company_id?: number | string;
  date?: string;
  employee_count?: number;
}

export interface EmployeeMetaItem {
  id: number | string;
  name: string;
  email?: string;
  user_id?: string;
  role?: string | number;
  state?: string;
}

export interface EmployeeDocument {
  id: number | string;
  user_id?: number | string;
  document_type: string;
  created_by?: number | string;
  documents?: string;
  document_url?: string;
  created_at?: string;
}

export interface EmployeeRecord {
  id: number | string;
  encrypted_id?: string;
  company_id?: number | string;
  name: string;
  father_name?: string;
  email: string;
  user_id: string; // staff_id
  whatsapp_number: string;
  gender?: string;
  blood_group?: string;
  district?: string;
  project?: string;
  salary?: string;
  location_state?: string;
  city: string;
  address?: string;
  temp_address?: string;
  working_state?: string;
  working_city?: string;
  working_address?: string;
  country?: string;
  department: string; // raw ID or name
  department_name?: string;
  reporting_head: string; // raw ID or name
  reporting_head_name?: string;
  doj: string;
  date_of_confirmation: string;
  state: string;
  status: string; // "0" or "1"
  role: string; // "0".."7"
  user_type: string; // "0".."5"
  govt_status?: string | number;
  profile_approved?: string | number | null;
  state_access: string[];
  image?: string;
  image_url?: string;
  bank?: string;
  account_no?: string;
  ifsc?: string;
  upload_documents?: EmployeeDocument[];
}

export interface AddEmployeeMetadata {
  emails: { id: number | string; email: string }[];
  state_data: StateMeta[];
  departments: DepartmentRecord[];
  employees: EmployeeMetaItem[];
}

export interface EmployeeFormPayload {
  id?: number | string;
  name: string;
  father_name?: string;
  email: string;
  staff_id: string;
  whatsapp_number: string;
  gender: string;
  blood_group: string;
  state?: string;
  district?: string;
  project?: string;
  salary?: string;
  location_state: string;
  city: string;
  address: string;
  temp_address: string;
  working_state: string;
  working_city: string;
  working_address: string;
  department: string;
  reporting_head: string;
  doj: string;
  date_of_confirmation: string;
  status: string; // '0' | '1'
  country?: string;
  file?: File | null;
}

export const ROLE_LABELS: Record<string, string> = {
  '0': 'Super Admin',
  '1': 'State Head',
  '2': 'Employee',
  '3': 'Viewer',
};

export const USER_TYPE_LABELS: Record<string, string> = {
  '0': 'Main Portal',
  '1': 'Complaint Portal',
  '2': 'Vendor Portal',
  '3': 'HRM Portal',
  '4': 'Dle Portal',
  '5': 'Gallery Portal',
};

export function parseStateAccess(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x).trim().toLowerCase()).filter(Boolean);
      }
    } catch {
      return raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    }
  }
  return [];
}

/**
 * Fixes known backend bug in GET setting/user/edit where image_url misses `uploads/employee/`.
 */
export function resolveEmployeeImageUrl(image?: string | null, imageUrl?: string | null): string {
  if (imageUrl) {
    const trimmed = String(imageUrl).trim();
    if (trimmed) {
      // If image_url is e.g. https://klkerp.com/user123.jpg without uploads/employee/, fix it
      if (image && !trimmed.includes('uploads/employee/') && trimmed.endsWith(image)) {
        return `${MAIN_PORTAL_MEDIA_ROOT}/uploads/employee/${encodeURIComponent(image)}`;
      }
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      return `${MAIN_PORTAL_MEDIA_ROOT}/${trimmed.replace(/^\/+/, '')}`;
    }
  }
  if (image) {
    const clean = String(image).trim().replace(/^\/+/, '');
    if (/^https?:\/\//i.test(clean)) return clean;
    if (clean.startsWith('uploads/')) return `${MAIN_PORTAL_MEDIA_ROOT}/${clean}`;
    return `${MAIN_PORTAL_MEDIA_ROOT}/uploads/employee/${clean}`;
  }
  return '';
}

export function resolveDocumentUrl(docPath?: string | null, docUrl?: string | null): string {
  if (docUrl && /^https?:\/\//i.test(docUrl)) return docUrl;
  const raw = docUrl || docPath || '';
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `${MAIN_PORTAL_MEDIA_ROOT}/${raw.replace(/^\/+/, '')}`;
}

export function normalizeEmployee(raw: Record<string, any>, idx = 0): EmployeeRecord {
  const stateVal = String(raw.state || raw.working_state || raw.location_state || '');
  const statusRaw = raw.status !== undefined && raw.status !== null ? String(raw.status) : '1';
  const normalizedStatus =
    statusRaw === '1' || statusRaw.toLowerCase() === 'approved' || statusRaw.toLowerCase() === 'active'
      ? '1'
      : '0';

  const stateAccessList = parseStateAccess(raw.state_access ?? raw.states);
  const image = raw.image ? String(raw.image) : undefined;
  const image_url = resolveEmployeeImageUrl(image, raw.image_url);

  const docs: EmployeeDocument[] = Array.isArray(raw.upload_documents)
    ? raw.upload_documents.map((d: any) => ({
        id: d.id,
        user_id: d.user_id,
        document_type: String(d.document_type || 'Document'),
        created_by: d.created_by,
        documents: d.documents ? String(d.documents) : undefined,
        document_url: resolveDocumentUrl(d.documents, d.document_url),
        created_at: d.created_at ? String(d.created_at) : undefined,
      }))
    : [];

  return {
    id: raw.id ?? idx + 1,
    encrypted_id: raw.encrypted_id || raw.enc_id ? String(raw.encrypted_id || raw.enc_id) : undefined,
    company_id: raw.company_id,
    name: String(raw.name || raw.employee_name || ''),
    father_name: raw.father_name ? String(raw.father_name) : '',
    email: String(raw.email || ''),
    user_id: String(raw.user_id || raw.staff_id || ''),
    whatsapp_number: String(raw.whatsapp_number || raw.phone || raw.mobile || ''),
    gender: raw.gender ? String(raw.gender) : '',
    blood_group: raw.blood_group ? String(raw.blood_group) : '',
    district: raw.district ? String(raw.district) : '',
    project: raw.project ? String(raw.project) : '',
    salary: raw.salary !== undefined && raw.salary !== null ? String(raw.salary) : '',
    location_state: raw.location_state ? String(raw.location_state).trim() : '',
    city: raw.city ? String(raw.city) : '',
    address: raw.address ? String(raw.address) : '',
    temp_address: raw.temp_address ? String(raw.temp_address) : '',
    working_state: raw.working_state ? String(raw.working_state).trim() : '',
    working_city: raw.working_city ? String(raw.working_city) : '',
    working_address: raw.working_address ? String(raw.working_address) : '',
    country: raw.country ? String(raw.country) : '',
    department: raw.department !== undefined && raw.department !== null ? String(raw.department) : '',
    department_name: raw.department_name ? String(raw.department_name) : undefined,
    reporting_head: raw.reporting_head !== undefined && raw.reporting_head !== null ? String(raw.reporting_head) : '',
    reporting_head_name: raw.reporting_head_name ? String(raw.reporting_head_name) : undefined,
    doj: raw.doj || raw.date_of_joining ? String(raw.doj || raw.date_of_joining) : '',
    date_of_confirmation: raw.date_of_confirmation ? String(raw.date_of_confirmation) : '',
    state: stateVal,
    status: normalizedStatus,
    role: raw.role !== undefined && raw.role !== null ? String(raw.role) : '2',
    user_type: raw.user_type !== undefined && raw.user_type !== null ? String(raw.user_type) : '3',
    govt_status: raw.govt_status ?? undefined,
    profile_approved: raw.profile_approved ?? null,
    state_access: stateAccessList,
    image,
    image_url,
    bank: raw.bank ? String(raw.bank) : '',
    account_no: raw.account_no ? String(raw.account_no) : '',
    ifsc: raw.ifsc ? String(raw.ifsc) : '',
    upload_documents: docs,
  };
}

function buildEmployeeFormData(payload: EmployeeFormPayload): FormData {
  const fd = new FormData();
  if (payload.id !== undefined && payload.id !== null && payload.id !== '') {
    fd.append('id', String(payload.id));
  }
  fd.append('name', payload.name.trim());
  fd.append('email', payload.email.trim());
  fd.append('staff_id', payload.staff_id.trim());
  fd.append('whatsapp_number', payload.whatsapp_number.trim());
  fd.append('gender', payload.gender);
  fd.append('blood_group', payload.blood_group);
  fd.append('location_state', (payload.location_state || '').trim());
  fd.append('city', (payload.city || '').trim());
  fd.append('address', (payload.address || '').trim());
  fd.append('temp_address', (payload.temp_address || '').trim());
  fd.append('working_state', (payload.working_state || '').trim());
  fd.append('working_city', (payload.working_city || '').trim());
  fd.append('working_address', (payload.working_address || '').trim());
  fd.append('department', payload.department);
  fd.append('reporting_head', payload.reporting_head);
  fd.append('doj', payload.doj);
  fd.append('date_of_confirmation', payload.date_of_confirmation);
  fd.append('status', payload.status);
  if (payload.country !== undefined) fd.append('country', payload.country.trim());
  if (payload.father_name !== undefined) fd.append('father_name', payload.father_name.trim());
  if (payload.state !== undefined && payload.state.trim()) fd.append('state', payload.state.trim());
  if (payload.district !== undefined) fd.append('district', payload.district.trim());
  if (payload.project !== undefined) fd.append('project', payload.project.trim());
  if (payload.salary !== undefined) fd.append('salary', payload.salary.trim());
  if (payload.file) {
    fd.append('file', payload.file);
  }
  return fd;
}

export const settingsService = {
  /** 1. GET setting/user/add */
  async getAddMetadata(): Promise<AddEmployeeMetadata> {
    const res = await mainPortalService.fetchRaw(MAIN_ERP_SETTINGS_API.employees.addMeta, { method: 'GET' });
    const d = res?.data || res || {};
    return {
      emails: Array.isArray(d.emails) ? d.emails : [],
      state_data: Array.isArray(d.state_data) ? d.state_data : [],
      departments: Array.isArray(d.departments) ? d.departments : [],
      employees: Array.isArray(d.employees) ? d.employees : [],
    };
  },

  /** 2. POST setting/user/create (multipart/form-data) */
  async createEmployee(payload: EmployeeFormPayload): Promise<any> {
    const fd = buildEmployeeFormData(payload);
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.create, fd);
  },

  /** 3. GET setting/user/view */
  async listEmployees(): Promise<EmployeeRecord[]> {
    const res = await mainPortalService.fetchRaw(MAIN_ERP_SETTINGS_API.employees.list, { method: 'GET' });
    const users = res?.data?.users || res?.users || (Array.isArray(res?.data) ? res.data : []);
    return Array.isArray(users) ? users.map((u, i) => normalizeEmployee(u, i)) : [];
  },

  /** 4. GET setting/user/edit?id=25 */
  async getEditEmployee(id: string | number): Promise<{
    user: EmployeeRecord;
    departments: DepartmentRecord[];
    employees: EmployeeMetaItem[];
    state_data: StateMeta[];
  }> {
    const res = await mainPortalService.fetchRaw(MAIN_ERP_SETTINGS_API.employees.edit(id), { method: 'GET' });
    const d = res?.data || res || {};
    return {
      user: normalizeEmployee(d.user || d),
      departments: Array.isArray(d.departments) ? d.departments : [],
      employees: Array.isArray(d.employees) ? d.employees : [],
      state_data: Array.isArray(d.state_data) ? d.state_data : [],
    };
  },

  /** 5. POST setting/user/update (multipart/form-data) */
  async updateEmployee(payload: EmployeeFormPayload): Promise<any> {
    const fd = buildEmployeeFormData(payload);
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.update, fd);
  },

  /** 6. DELETE setting/user/delete?id=25 */
  async deleteEmployee(id: string | number): Promise<any> {
    return mainPortalService.deleteRecord(MAIN_ERP_SETTINGS_API.employees.deleteRecord(id));
  },

  /** 7. POST setting/user/employee-profile-approval */
  async approveProfile(payload: {
    id: string | number;
    status: '0' | '1' | 0 | 1;
    date_of_confirmation: string;
  }): Promise<any> {
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.approveProfile, {
      id: payload.id,
      status: String(payload.status),
      date_of_confirmation: payload.date_of_confirmation,
    });
  },

  /** 8. POST setting/user/upload-employee-document (multipart/form-data) */
  async uploadDocument(payload: {
    id: string | number;
    document_type: string;
    documents: File;
  }): Promise<EmployeeDocument | null> {
    const fd = new FormData();
    fd.append('id', String(payload.id));
    fd.append('document_type', payload.document_type.trim());
    fd.append('documents', payload.documents);
    const res = await mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.uploadDocument, fd);
    const doc = res?.data?.document;
    if (!doc) return null;
    return {
      ...doc,
      document_url: resolveDocumentUrl(doc.documents, doc.document_url),
    };
  },

  /** 9 & 10. GET setting/user/employee-profile or view-employee-profile */
  async getEmployeeProfile(
    idOrEncrypted: string | number,
    variant: 'profile' | 'view' = 'view'
  ): Promise<EmployeeRecord> {
    const url =
      variant === 'profile'
        ? MAIN_ERP_SETTINGS_API.employees.profile(idOrEncrypted)
        : MAIN_ERP_SETTINGS_API.employees.viewProfile(idOrEncrypted);
    const res = await mainPortalService.fetchRaw(url, { method: 'GET' });
    const rawUser = res?.data?.user || res?.user || res?.data || {};
    return normalizeEmployee(rawUser);
  },

  /** 11. POST setting/user/employee-profile-update (multipart/form-data) */
  async updateEmployeeProfile(payload: {
    id?: string | number;
    bank?: string;
    account_no?: string;
    ifsc?: string;
    profile_photo?: File | null;
  }): Promise<any> {
    const fd = new FormData();
    if (payload.id !== undefined && payload.id !== null && payload.id !== '') {
      fd.append('id', String(payload.id));
    }
    if (payload.bank !== undefined) fd.append('bank', payload.bank.trim());
    if (payload.account_no !== undefined) fd.append('account_no', payload.account_no.trim());
    if (payload.ifsc !== undefined) fd.append('ifsc', payload.ifsc.trim().toUpperCase());
    if (payload.profile_photo) fd.append('profile_photo', payload.profile_photo);
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.profileUpdate, fd);
  },

  /** 12. POST setting/user/employee-change-password */
  async changePassword(payload: {
    id: string | number;
    old_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<any> {
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.changePassword, payload);
  },

  /** 13. POST setting/user/update-portal-access */
  async updatePortalAccess(payload: {
    id: string | number;
    state_access: string[];
    role: string | number;
    user_type: string | number;
  }): Promise<any> {
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.updateAccess, {
      id: payload.id,
      state_access: payload.state_access,
      role: String(payload.role),
      user_type: String(payload.user_type),
    });
  },

  /** 14. GET setting/departments (Note: backend may return `users` instead of `departments`) */
  async listDepartmentsSafe(): Promise<DepartmentRecord[]> {
    try {
      const res = await mainPortalService.fetchRaw(MAIN_ERP_SETTINGS_API.departments.list, { method: 'GET' });
      const depts = res?.data?.departments || res?.departments;
      if (Array.isArray(depts)) {
        return depts.map((d: any, i: number) => ({
          id: d.id ?? i + 1,
          name: String(d.name || d.department_name || ''),
          parent_dept: d.parent_dept ?? null,
          company_id: d.company_id,
          date: d.date,
        }));
      }
      return [];
    } catch {
      return [];
    }
  },

  /** 15. POST setting/departments/store */
  async createDepartment(payload: { name: string; parent_dept?: string | number | null }): Promise<any> {
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.departments.create, {
      name: payload.name.trim(),
      ...(payload.parent_dept ? { parent_dept: payload.parent_dept } : { parent_dept: null }),
    });
  },

  /** 16. POST setting/departments/update */
  async updateDepartment(payload: {
    id: string | number;
    name: string;
    parent_dept?: string | number | null;
  }): Promise<any> {
    return mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.departments.update, {
      id: payload.id,
      name: payload.name.trim(),
      ...(payload.parent_dept ? { parent_dept: payload.parent_dept } : { parent_dept: null }),
    });
  },

  /** 17. DELETE setting/departments/delete?id=3 */
  async deleteDepartment(id: string | number): Promise<any> {
    return mainPortalService.deleteRecord(MAIN_ERP_SETTINGS_API.departments.deleteRecord(id));
  },
};
