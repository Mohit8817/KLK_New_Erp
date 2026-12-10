import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { PageHead } from '../../components/shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../common';
import {
  SINGLE_CARD_FORM_CSS,
  OVERLAY_CSS,
  Modal,
  FloatingInput,
  StatusFeedbackBanners,
  actionsRowStyle,
  footerStyle,
  centerCell,
  fmtDate,
  fmtNum,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../components/Vendor-Management/up/Installation/upInstallationShared';
import { MAIN_ERP_SETTINGS_API } from '../../components/Main-Portal/Main_Portal_APIS/MainPortalCommon_API';
import { mainPortalService } from '../../components/Main-Portal/shared/mainPortalService';

interface PortalAccessConfig {
  roleLevel: '0' | '1';
  portals: string[];
  states: string[];
  actions: string[];
}

interface EmployeeRecord {
  id: string | number;
  name: string;
  reporting_head: string;
  email: string;
  phone: string;
  department: string;
  state: string;
  city: string;
  role: string;
  doj: string;
  status: string;
  portal_access: PortalAccessConfig;
}

interface DepartmentRecord {
  id: string | number;
  name: string;
  employee_count?: number;
  created_at?: string;
}

const DEFAULT_DEPARTMENTS = [
  'IT',
  'Operations',
  'Project Management',
  'Quality & Audit',
  'Accounts & Finance',
  'Vendor Coordination',
  'HR & Admin',
];

const ROLE_OPTIONS = [
  'Employee',
  'State Coordinator',
  'Operations Manager',
  'QA / Auditor',
  'Admin',
  'Super Admin',
];

const STATUS_OPTIONS = ['Approved', 'Pending', 'Inactive'];

const PORTAL_MODULES = [
  { key: 'main_portal', label: 'Main Portal (Kashmir / Jammu / UP)' },
  { key: 'dle', label: 'DLE Portal' },
  { key: 'vendor_management', label: 'Vendor Management' },
  { key: 'complaints', label: 'Complaints Desk' },
  { key: 'documents', label: 'Documents Repository' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'analytics', label: 'Analytics & Reports' },
  { key: 'settings', label: 'Settings & Access Control' },
];

const STATE_OPTIONS = [
  { key: 'kashmir', label: 'Kashmir' },
  { key: 'jammu', label: 'Jammu' },
  { key: 'up', label: 'Uttar Pradesh' },
  { key: 'bihar', label: 'Bihar' },
  { key: 'assam', label: 'Assam' },
  { key: 'karnataka', label: 'Karnataka' },
  { key: 'punjab', label: 'Punjab' },
  { key: 'arunachal', label: 'Arunachal Pradesh' },
  { key: 'goa', label: 'Goa' },
  { key: 'maharashtra', label: 'Maharashtra' },
  { key: 'himachal', label: 'Himachal Pradesh' },
  { key: 'jharkhand', label: 'Jharkhand' },
  { key: 'tripura', label: 'Tripura' },
  { key: 'haryana', label: 'Haryana' },
];

const ACTION_PERMISSIONS = [
  { key: 'view', label: 'View / Read' },
  { key: 'create', label: 'Add / Create' },
  { key: 'edit', label: 'Edit / Update' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Verify / Approve' },
  { key: 'export', label: 'Export (CSV / Excel / PDF)' },
];

const DEFAULT_PORTAL_ACCESS: PortalAccessConfig = {
  roleLevel: '1',
  portals: ['main_portal'],
  states: [],
  actions: ['view'],
};

/* ───────── Exact VerifySrtSites PAGE_CSS (1:1 match with Jammu SRT 70MW Verify Sites) ───────── */
const SETTINGS_TABLE_CSS = `
  .solar-erp-page {
    --asw-primary: #2559bf;
    --asw-primary-rgb: 37, 89, 191;
  }
  .solar-erp-page .ax-btn--primary {
    background-color: #2559bf !important;
    border-color: #2559bf !important;
    color: #ffffff !important;
  }
  .solar-erp-page .ax-btn--primary:hover {
    background-color: #1d4699 !important;
    border-color: #1d4699 !important;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .asw-bifurcation-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 16px;
    border-radius: 9999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover {
    border-color: #2559bf;
    color: #2559bf;
  }
  .solar-erp-page .asw-pill-btn.active {
    background: #2559bf;
    color: #ffffff;
    border-color: #2559bf;
    box-shadow: 0 2px 4px rgba(37, 89, 191, 0.2);
  }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: nowrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 200px;
    max-width: 240px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 8px !important;
    min-width: 0;
  }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0;
      gap: 0;
      padding: 0 8px !important;
      justify-content: center;
    }
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display);
      font-size: var(--ax-text-md);
      line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      margin-left: 0;
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important;
      width: 100%;
      justify-content: flex-start;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 12px;
      gap: 4px;
      height: 30px;
      padding: 0 8px !important;
    }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }

  .mp-emp-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 16px; padding: 16px; }
  .mp-emp-card { border: 1px solid var(--ax-border, #e2e8f0); border-radius: 12px; padding: 16px; background: var(--ax-surface, #fff); display: flex; flex-direction: column; gap: 12px; transition: border-color 0.15s, box-shadow 0.15s; }
  .mp-emp-card:hover { border-color: #2559bf; box-shadow: var(--ax-shadow-sm, 0 2px 6px rgba(0,0,0,0.06)); }
  .mp-perm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
  .mp-perm-chip { display: flex; align-items: center; gap: 8px; padding: 9px 12px; border: 1px solid var(--ax-border, #cbd5e1); border-radius: 8px; cursor: pointer; font-size: 13px; background: var(--ax-surface, #ffffff); user-select: none; transition: all 0.15s ease; }
  .mp-perm-chip:hover { border-color: #2559bf; background: #f8faff; }
  .mp-perm-chip.checked { border-color: #2559bf; background: #eff4fc; color: #1e3a8a; font-weight: 600; }
`;

const TONE = {
  accent: { bg: 'rgba(37, 89, 191, 0.12)', fg: '#2559bf' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
} as const;

function VerifyKpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: keyof typeof TONE;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone] || TONE.accent;
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: t.bg,
            color: t.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}

function parseStringList(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function normalizeEmployee(raw: Record<string, any>, idx: number): EmployeeRecord {
  const accessObj = raw.portal_access && typeof raw.portal_access === 'object' ? raw.portal_access : raw;
  const portals = parseStringList(accessObj.portals ?? raw.portals);
  const states = parseStringList(accessObj.states ?? raw.state_access ?? raw.states);
  const actions = parseStringList(accessObj.actions ?? raw.permissions);
  const roleLevel = String(accessObj.roleLevel ?? raw.role_id ?? raw.usertype ?? '1') === '0' ? '0' : '1';
  const stateVal = String(raw.state || raw.state_name || '');

  return {
    id: raw.id ?? raw.emp_id ?? idx + 1,
    name: String(raw.name || raw.employee_name || raw.emp_name || ''),
    reporting_head: String(raw.reporting_head || raw.manager_name || raw.head || ''),
    email: String(raw.email || ''),
    phone: String(raw.phone || raw.mobile || raw.contact_no || ''),
    department: String(raw.department || raw.dept_name || ''),
    state: stateVal,
    city: String(raw.city || raw.location || ''),
    role: String(raw.role || raw.designation || 'Employee'),
    doj: String(raw.doj || raw.date_of_joining || raw.joining_date || ''),
    status: String(raw.status || 'Approved'),
    portal_access: {
      roleLevel,
      portals: portals.length > 0 ? portals : ['main_portal'],
      states: states.length > 0 ? states : stateVal ? [stateVal.toLowerCase()] : [],
      actions: actions.length > 0 ? actions : ['view'],
    },
  };
}

export function SettingsEmployeeAccess() {
  const [activeSection, setActiveSection] = useState<'employees' | 'add' | 'departments'>('employees');
  const [statusTab, setStatusTab] = useState<'all' | 'approved' | 'pending' | 'inactive'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [apiNotice, setApiNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');

  // Add / Edit Employee Form State
  const [editingEmpId, setEditingEmpId] = useState<string | number | null>(null);
  const [empName, setEmpName] = useState('');
  const [reportingHead, setReportingHead] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [empState, setEmpState] = useState('');
  const [city, setCity] = useState('');
  const [role, setRole] = useState('Employee');
  const [doj, setDoj] = useState(new Date().toISOString().slice(0, 10));
  const [empStatus, setEmpStatus] = useState('Approved');
  const [formAccess, setFormAccess] = useState<PortalAccessConfig>(DEFAULT_PORTAL_ACCESS);
  const [savingEmp, setSavingEmp] = useState(false);

  // Portal Access Modal State
  const [accessTarget, setAccessTarget] = useState<EmployeeRecord | null>(null);
  const [modalAccess, setModalAccess] = useState<PortalAccessConfig>(DEFAULT_PORTAL_ACCESS);
  const [savingAccess, setSavingAccess] = useState(false);

  // Department Add State
  const [newDeptName, setNewDeptName] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [savingDept, setSavingDept] = useState(false);

  const sec1Ref = useRef<HTMLDivElement>(null);
  const sec2Ref = useRef<HTMLDivElement>(null);
  const sec3Ref = useRef<HTMLDivElement>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const [empRes, deptRes] = await Promise.all([
      mainPortalService.fetchList(MAIN_ERP_SETTINGS_API.employees.list),
      mainPortalService.fetchList(MAIN_ERP_SETTINGS_API.departments.list),
    ]);

    setEmployees(empRes.rows.map((r, i) => normalizeEmployee(r, i)));
    setDepartments(
      deptRes.rows.map((d, i) => ({
        id: d.id ?? i + 1,
        name: String(d.name || d.department_name || d.title || ''),
        employee_count: Number(d.employee_count ?? 0),
        created_at: String(d.created_at || ''),
      }))
    );
    setApiConnected(empRes.apiConnected);
    setApiNotice(empRes.notice || '');
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchAllData();
  }, [fetchAllData]);

  const departmentChoices = useMemo(() => {
    const set = new Set<string>(DEFAULT_DEPARTMENTS);
    departments.forEach((d) => {
      if (d.name) set.add(d.name);
    });
    employees.forEach((e) => {
      if (e.department) set.add(e.department);
    });
    return Array.from(set).sort();
  }, [departments, employees]);

  const tabCounts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let inactive = 0;
    employees.forEach((e) => {
      const s = e.status.toLowerCase();
      if (s === 'approved') approved += 1;
      else if (s === 'pending') pending += 1;
      else inactive += 1;
    });
    return { all: employees.length, approved, pending, inactive };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      const stLower = e.status.toLowerCase();
      if (statusTab === 'approved' && stLower !== 'approved') return false;
      if (statusTab === 'pending' && stLower !== 'pending') return false;
      if (statusTab === 'inactive' && (stLower === 'approved' || stLower === 'pending')) return false;
      if (deptFilter && e.department.toLowerCase() !== deptFilter.toLowerCase()) return false;
      if (stateFilter && e.state.toLowerCase() !== stateFilter.toLowerCase()) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      const hay = [
        e.id,
        e.name,
        e.reporting_head,
        e.email,
        e.phone,
        e.department,
        e.state,
        e.city,
        e.role,
        e.doj,
        e.status,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [employees, statusTab, deptFilter, stateFilter, searchQuery]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    return departments.filter((d) => !q || d.name.toLowerCase().includes(q));
  }, [departments, deptSearch]);

  const pagination = usePagination(filteredEmployees, { initialPageSize: 100 });
  const deptPagination = usePagination(filteredDepartments, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusTab, deptFilter, stateFilter, searchQuery]);

  const metrics = useMemo(() => {
    const superAdmins = employees.filter((e) => e.portal_access.roleLevel === '0').length;
    return {
      total: employees.length,
      approved: tabCounts.approved,
      pending: tabCounts.pending,
      superAdmins,
      deptCount: departments.length || departmentChoices.length,
    };
  }, [employees, tabCounts, departments.length, departmentChoices.length]);

  const exportCols = useMemo<ExportColumn<EmployeeRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: EmployeeRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Employee Name', accessor: (r) => r.name || DASH },
      { header: 'Reporting Head', accessor: (r) => r.reporting_head || DASH },
      { header: 'Email', accessor: (r) => r.email || DASH },
      { header: 'Phone', accessor: (r) => r.phone || DASH },
      { header: 'Department', accessor: (r) => r.department || DASH },
      { header: 'State', accessor: (r) => r.state || DASH },
      { header: 'City', accessor: (r) => r.city || DASH },
      { header: 'Role', accessor: (r) => r.role || DASH },
      { header: 'DOJ', accessor: (r) => fmtDate(r.doj) },
      { header: 'Status', accessor: (r) => r.status || DASH },
      { header: 'Portal Access', accessor: (r) => r.portal_access.portals.join(', ') || DASH },
    ],
    []
  );

  const deptExportCols = useMemo<ExportColumn<DepartmentRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: DepartmentRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Department Name', accessor: (r) => r.name || DASH },
      {
        header: 'Employees Assigned',
        accessor: (r) =>
          String(employees.filter((e) => e.department.toLowerCase() === r.name.toLowerCase()).length || r.employee_count || 0),
      },
    ],
    [employees]
  );

  const resetEmployeeForm = () => {
    setEditingEmpId(null);
    setEmpName('');
    setReportingHead('');
    setEmail('');
    setPhone('');
    setPassword('');
    setDepartment('');
    setEmpState('');
    setCity('');
    setRole('Employee');
    setDoj(new Date().toISOString().slice(0, 10));
    setEmpStatus('Approved');
    setFormAccess(DEFAULT_PORTAL_ACCESS);
  };

  const openAddEmployee = () => {
    resetEmployeeForm();
    setActiveSection('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditEmployee = (emp: EmployeeRecord) => {
    setEditingEmpId(emp.id);
    setEmpName(emp.name);
    setReportingHead(emp.reporting_head);
    setEmail(emp.email);
    setPhone(emp.phone);
    setPassword('');
    setDepartment(emp.department);
    setEmpState(emp.state);
    setCity(emp.city);
    setRole(emp.role);
    setDoj(emp.doj ? emp.doj.slice(0, 10) : '');
    setEmpStatus(emp.status || 'Approved');
    setFormAccess({
      roleLevel: emp.portal_access.roleLevel,
      portals: [...emp.portal_access.portals],
      states: [...emp.portal_access.states],
      actions: [...emp.portal_access.actions],
    });
    setActiveSection('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFormArray = (field: 'portals' | 'states' | 'actions', val: string) => {
    setFormAccess((prev) => {
      const list = prev[field];
      const next = list.includes(val) ? list.filter((x) => x !== val) : [...list, val];
      return { ...prev, [field]: next };
    });
  };

  const toggleModalArray = (field: 'portals' | 'states' | 'actions', val: string) => {
    setModalAccess((prev) => {
      const list = prev[field];
      const next = list.includes(val) ? list.filter((x) => x !== val) : [...list, val];
      return { ...prev, [field]: next };
    });
  };

  const handleEmployeeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!empName.trim()) return setErrorMsg('Employee Name is required.');
    if (!email.trim()) return setErrorMsg('Email is required.');
    if (!phone.trim()) return setErrorMsg('Phone number is required.');
    if (!department.trim()) return setErrorMsg('Department is required.');
    if (!empState.trim()) return setErrorMsg('State is required.');

    const payload = {
      ...(editingEmpId ? { id: editingEmpId } : {}),
      name: empName.trim(),
      employee_name: empName.trim(),
      reporting_head: reportingHead.trim(),
      email: email.trim(),
      phone: phone.trim(),
      ...(password.trim() ? { password: password.trim() } : {}),
      department: department.trim(),
      state: empState.trim(),
      city: city.trim(),
      role: role.trim(),
      role_id: formAccess.roleLevel,
      doj,
      status: empStatus,
      portals: formAccess.portals,
      state_access: formAccess.roleLevel === '0' ? STATE_OPTIONS.map((s) => s.key) : formAccess.states,
      permissions: formAccess.actions,
      portal_access: formAccess,
    };

    const endpoint = editingEmpId
      ? MAIN_ERP_SETTINGS_API.employees.update(String(editingEmpId))
      : MAIN_ERP_SETTINGS_API.employees.create;

    setSavingEmp(true);
    try {
      const res = await mainPortalService.submitForm(endpoint, payload);
      setSuccessMsg(
        res?.message || `Employee "${empName.trim()}" ${editingEmpId ? 'updated' : 'added'} successfully.`
      );
      resetEmployeeForm();
      setActiveSection('employees');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to ${editingEmpId ? 'update' : 'add'} employee.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSavingEmp(false);
    }
  };

  const handleDeleteEmployee = async (emp: EmployeeRecord) => {
    if (!window.confirm(`Delete employee "${emp.name}" (${emp.email})?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await mainPortalService.deleteRecord(MAIN_ERP_SETTINGS_API.employees.deleteRecord(String(emp.id)));
      setSuccessMsg(`Employee "${emp.name}" deleted.`);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete employee.');
    }
  };

  const handleToggleStatus = async (emp: EmployeeRecord) => {
    const nextStatus = emp.status.toLowerCase() === 'approved' ? 'Inactive' : 'Approved';
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.employees.toggleStatus(String(emp.id)), {
        status: nextStatus,
      });
      setSuccessMsg(`Status updated to ${nextStatus} for "${emp.name}".`);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to update employee status.');
    }
  };

  const openPortalAccessModal = (emp: EmployeeRecord) => {
    setAccessTarget(emp);
    setModalAccess({
      roleLevel: emp.portal_access.roleLevel,
      portals: [...emp.portal_access.portals],
      states: [...emp.portal_access.states],
      actions: [...emp.portal_access.actions],
    });
  };

  const handleSavePortalAccess = async () => {
    if (!accessTarget) return;
    setSavingAccess(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const payload = {
        role_id: modalAccess.roleLevel,
        portals: modalAccess.portals,
        state_access: modalAccess.roleLevel === '0' ? STATE_OPTIONS.map((s) => s.key) : modalAccess.states,
        permissions: modalAccess.actions,
        portal_access: modalAccess,
      };
      const res = await mainPortalService.submitForm(
        MAIN_ERP_SETTINGS_API.employees.updateAccess(String(accessTarget.id)),
        payload
      );
      setSuccessMsg(res?.message || `Portal access updated for ${accessTarget.name}.`);
      setAccessTarget(null);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save portal access permissions.');
    } finally {
      setSavingAccess(false);
    }
  };

  const handleAddDepartment = async (e: FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return setErrorMsg('Please enter Department Name.');
    setSavingDept(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await mainPortalService.submitForm(MAIN_ERP_SETTINGS_API.departments.create, {
        name: newDeptName.trim(),
        department_name: newDeptName.trim(),
      });
      setSuccessMsg(res?.message || `Department "${newDeptName.trim()}" added.`);
      setNewDeptName('');
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to add department.');
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDepartment = async (dept: DepartmentRecord) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await mainPortalService.deleteRecord(MAIN_ERP_SETTINGS_API.departments.deleteRecord(String(dept.id)));
      setSuccessMsg(`Department "${dept.name}" deleted.`);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete department.');
    }
  };

  const hasFilters = Boolean(searchQuery || deptFilter || stateFilter || statusTab !== 'all');
  const activeTabLabel =
    activeSection === 'add'
      ? editingEmpId
        ? `Edit Employee #${editingEmpId}`
        : 'Add Employee'
      : activeSection === 'departments'
      ? 'All Department'
      : 'View Employee';
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className={activeSection === 'add' ? 'ax-page swp-inst-form' : 'solar-erp-page ax-page'}>
      {activeSection === 'add' ? <style>{SINGLE_CARD_FORM_CSS}</style> : <style>{SETTINGS_TABLE_CSS}</style>}
      <style>{OVERLAY_CSS}</style>

      {/* ════════════════ PAGE HEAD (Matches VerifySrtSites / AssignSrtSites) ════════════════ */}
      <PageHead
        title={activeTabLabel}
        subtitle={
          activeSection === 'add'
            ? 'The field labels marked with * are required input fields.'
            : activeSection === 'departments'
            ? 'Manage ERP organizational departments & employee mappings'
            : 'Employee Status & Access Details · Manage employees, status & portal permissions'
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Settings' },
          { label: activeTabLabel },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {activeSection === 'add' ? (
              <button
                type="button"
                className="ax-btn ax-btn--primary ax-btn--sm"
                onClick={() => {
                  resetEmployeeForm();
                  setActiveSection('employees');
                }}
              >
                View Employee
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => void fetchAllData()}
                  disabled={loading}
                >
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => setActiveSection(activeSection === 'departments' ? 'employees' : 'departments')}
                >
                  {activeSection === 'departments' ? 'View Employee' : 'All Department'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  onClick={openAddEmployee}
                >
                  + Add Employee
                </button>
              </>
            )}
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {!apiConnected && activeSection !== 'add' && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            fontSize: 12.5,
          }}
        >
          <strong>API Ready Mode:</strong> Waiting for live Settings API response from{' '}
          <code>{MAIN_ERP_SETTINGS_API.employees.list}</code>
          {apiNotice ? ` (${apiNotice})` : ''}.
        </div>
      )}

      {/* ════════════════ SECTION 1: VIEW EMPLOYEE (EXACT VerifySrtSites TABLE VIEW DESIGN) ════════════════ */}
      {activeSection === 'employees' && (
        <>
          {/* Top 5 KPI Summary Cards (.asw-cards-row) */}
          <div className="asw-cards-row">
            <VerifyKpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
              tone="accent"
              label="Total Employees"
              value={fmtNum(metrics.total)}
              sub="All registered staff"
            />
            <VerifyKpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
              tone="emerald"
              label="Approved Staff"
              value={fmtNum(metrics.approved)}
              sub="Active ERP accounts"
            />
            <VerifyKpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
              tone="amber"
              label="Pending Approval"
              value={fmtNum(metrics.pending)}
              sub="Awaiting activation"
            />
            <VerifyKpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>}
              tone="cyan"
              label="All-State Admins"
              value={fmtNum(metrics.superAdmins)}
              sub="Role Level 0 access"
            />
            <VerifyKpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>}
              tone="violet"
              label="Departments"
              value={fmtNum(metrics.deptCount)}
              sub="Organizational units"
            />
          </div>

          {/* Report Wise Bifurcation Pills (.asw-bifurcation-row) */}
          <div className="asw-bifurcation-row">
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>
              Report Wise Bifurcation:
            </span>
            {[
              { key: 'all' as const, label: 'All Employee', count: tabCounts.all },
              { key: 'approved' as const, label: 'Approved', count: tabCounts.approved },
              { key: 'pending' as const, label: 'Pending', count: tabCounts.pending },
              { key: 'inactive' as const, label: 'Inactive', count: tabCounts.inactive },
            ].map((pill) => {
              const isActive = statusTab === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setStatusTab(pill.key)}
                  className={`asw-pill-btn ${isActive ? 'active' : ''}`}
                >
                  {pill.label}
                  <span
                    style={{
                      padding: '1px 6px',
                      borderRadius: 10,
                      background: isActive ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                      fontSize: 11,
                    }}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveSection('departments')}
              className="asw-pill-btn"
            >
              All Department
              <span
                style={{
                  padding: '1px 6px',
                  borderRadius: 10,
                  background: '#e2e8f0',
                  fontSize: 11,
                }}
              >
                {departments.length}
              </span>
            </button>

            <div style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <select
                className="ax-input ax-input--sm"
                style={{ height: 32, fontSize: 12, minWidth: 135 }}
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by department"
              >
                <option value="">All Department</option>
                {departmentChoices.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                className="ax-input ax-input--sm"
                style={{ height: 32, fontSize: 12, minWidth: 125 }}
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                aria-label="Filter by state"
              >
                <option value="">All States</option>
                {STATE_OPTIONS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>

              <div className="ax-segment" role="radiogroup" aria-label="Display mode">
                <button
                  type="button"
                  className={`ax-segment__option${viewMode === 'card' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={viewMode === 'card'}
                  onClick={() => setViewMode('card')}
                  style={{ padding: '4px 10px', fontSize: 12, fontWeight: 600 }}
                >
                  Card View
                </button>
                <button
                  type="button"
                  className={`ax-segment__option${viewMode === 'table' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  style={{ padding: '4px 10px', fontSize: 12, fontWeight: 600 }}
                >
                  Table View
                </button>
              </div>
            </div>
          </div>

          {/* Main Data Card (Exact VerifySrtSites Header & Table Structure) */}
          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">
                  {statusTab === 'all'
                    ? 'All Employees Register'
                    : statusTab === 'approved'
                    ? 'Approved Employees Register'
                    : statusTab === 'pending'
                    ? 'Employees Pending Approval'
                    : 'Inactive / Rejected Employees'}
                </h2>
                <p className="ax-card__subtitle">
                  Showing {filteredEmployees.length} employee{filteredEmployees.length === 1 ? '' : 's'} with role assignments, state access &amp; verification status
                </p>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  {hasFilters && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--sm"
                      onClick={() => {
                        setSearchQuery('');
                        setDeptFilter('');
                        setStateFilter('');
                        setStatusTab('all');
                      }}
                      style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                    >
                      Reset
                    </button>
                  )}

                  <SearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search employee, email, phone..."
                    size="sm"
                  />
                  <TableExportToolbar
                    onCopy={() => void copyRowsToClipboard(filteredEmployees, exportCols)}
                    onExportCSV={() => exportRowsCSV(filteredEmployees, exportCols, `Employees_${stamp}`)}
                    onExportExcel={() => exportRowsExcel(filteredEmployees, exportCols, `Employees_${stamp}`)}
                    onExportPDF={() => exportRowsPDF(filteredEmployees, exportCols, 'Employee Status & Access Details')}
                  />
                </div>
              </div>
            </div>

            {viewMode === 'table' && (
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1450 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" style={{ width: 65, textAlign: 'center' }}>Sr. No.</th>
                      <th className="ax-table__th">Employee Name</th>
                      <th className="ax-table__th">Reporting Head</th>
                      <th className="ax-table__th">Email</th>
                      <th className="ax-table__th">Phone</th>
                      <th className="ax-table__th">Department</th>
                      <th className="ax-table__th">State</th>
                      <th className="ax-table__th">City</th>
                      <th className="ax-table__th">Role</th>
                      <th className="ax-table__th">DOJ</th>
                      <th className="ax-table__th">Status</th>
                      <th className="ax-table__th" style={{ textAlign: 'center', width: 250 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={12} style={centerCell}>
                          <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading employees...
                        </td>
                      </tr>
                    ) : pagination.paged.length === 0 ? (
                      <tr>
                        <td colSpan={12} style={centerCell}>
                          <TableEmptyState
                            title="No Employees Found"
                            message="No employee records match your current search or filters."
                          />
                        </td>
                      </tr>
                    ) : (
                      pagination.paged.map((emp, idx) => {
                        const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                        const stLower = emp.status.toLowerCase();
                        const isSuccess = stLower === 'approved';
                        const isWarning = stLower === 'pending';
                        return (
                          <tr key={emp.id}>
                            <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                            <td className="ax-table__td">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span
                                  style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: '50%',
                                    background: 'rgba(37, 89, 191, 0.12)',
                                    color: '#2559bf',
                                    fontWeight: 700,
                                    fontSize: 12,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {(emp.name || 'E').charAt(0).toUpperCase()}
                                </span>
                                <div>
                                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{emp.name || DASH}</div>
                                  <div style={{ fontSize: 11, color: '#64748b' }}>
                                    {emp.portal_access.roleLevel === '0'
                                      ? 'All Portals & States'
                                      : `${emp.portal_access.portals.length} portal(s) · ${emp.portal_access.states.length || 1} state(s)`}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="ax-table__td">{emp.reporting_head || DASH}</td>
                            <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{emp.email || DASH}</td>
                            <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{emp.phone || DASH}</td>
                            <td className="ax-table__td">
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '3px 10px',
                                  borderRadius: 9999,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  background: '#eff4fc',
                                  color: '#2559bf',
                                  border: '1px solid #bfd3f8',
                                }}
                              >
                                {emp.department || DASH}
                              </span>
                            </td>
                            <td className="ax-table__td" style={{ textTransform: 'capitalize' }}>{emp.state || DASH}</td>
                            <td className="ax-table__td">{emp.city || DASH}</td>
                            <td className="ax-table__td">{emp.role || 'Employee'}</td>
                            <td className="ax-table__td">{fmtDate(emp.doj)}</td>
                            <td className="ax-table__td">
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '3px 10px',
                                  borderRadius: 9999,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  background: isSuccess ? '#ecfdf5' : isWarning ? '#fffbeb' : '#fef2f2',
                                  color: isSuccess ? '#059669' : isWarning ? '#d97706' : '#dc2626',
                                  border: `1px solid ${isSuccess ? '#a7f3d0' : isWarning ? '#fde68a' : '#fecaca'}`,
                                }}
                              >
                                {emp.status || 'Approved'}
                              </span>
                            </td>
                            <td className="ax-table__td" style={{ textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => openPortalAccessModal(emp)}
                                  style={{
                                    padding: '5px 12px',
                                    borderRadius: 6,
                                    background: '#2559bf',
                                    color: '#ffffff',
                                    border: 'none',
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  Portal Access
                                </button>
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--secondary ax-btn--xs"
                                  onClick={() => openEditEmployee(emp)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--secondary ax-btn--xs"
                                  onClick={() => void handleToggleStatus(emp)}
                                >
                                  {isSuccess ? 'Deactivate' : 'Approve'}
                                </button>
                                <button
                                  type="button"
                                  className="ax-btn ax-btn--secondary ax-btn--xs"
                                  style={{ color: '#dc2626' }}
                                  onClick={() => void handleDeleteEmployee(emp)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {viewMode === 'card' && (
              <div>
                {loading ? (
                  <div style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading employees...
                  </div>
                ) : pagination.paged.length === 0 ? (
                  <div style={centerCell}>
                    <TableEmptyState
                      title="No Employees Found"
                      message="No employee records match your current search or filters."
                    />
                  </div>
                ) : (
                  <div className="mp-emp-card-grid">
                    {pagination.paged.map((emp) => {
                      const stLower = emp.status.toLowerCase();
                      const isSuccess = stLower === 'approved';
                      const isWarning = stLower === 'pending';
                      return (
                        <div key={emp.id} className="mp-emp-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span
                                style={{
                                  width: 38,
                                  height: 38,
                                  borderRadius: 10,
                                  background: 'rgba(37, 89, 191, 0.12)',
                                  color: '#2559bf',
                                  fontWeight: 800,
                                  fontSize: 15,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {(emp.name || 'E').charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--ax-text-strong)' }}>{emp.name}</div>
                                <div style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
                                  {emp.role} · {emp.department}
                                </div>
                              </div>
                            </div>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '2px 9px',
                                borderRadius: 9999,
                                fontSize: 11,
                                fontWeight: 700,
                                background: isSuccess ? '#ecfdf5' : isWarning ? '#fffbeb' : '#fef2f2',
                                color: isSuccess ? '#059669' : isWarning ? '#d97706' : '#dc2626',
                                border: `1px solid ${isSuccess ? '#a7f3d0' : isWarning ? '#fde68a' : '#fecaca'}`,
                              }}
                            >
                              {emp.status}
                            </span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12, background: 'var(--ax-surface-subtle)', padding: 10, borderRadius: 8 }}>
                            <div><span style={{ color: 'var(--ax-text-subtle)' }}>Reporting Head:</span><br /><b>{emp.reporting_head || DASH}</b></div>
                            <div><span style={{ color: 'var(--ax-text-subtle)' }}>State / City:</span><br /><b style={{ textTransform: 'capitalize' }}>{emp.state || DASH}{emp.city ? `, ${emp.city}` : ''}</b></div>
                            <div><span style={{ color: 'var(--ax-text-subtle)' }}>Email:</span><br /><b style={{ wordBreak: 'break-all' }}>{emp.email || DASH}</b></div>
                            <div><span style={{ color: 'var(--ax-text-subtle)' }}>Phone / DOJ:</span><br /><b>{emp.phone || DASH} · {fmtDate(emp.doj)}</b></div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 6, borderTop: '1px solid var(--ax-border-subtle)' }}>
                            <button
                              type="button"
                              onClick={() => openPortalAccessModal(emp)}
                              style={{
                                padding: '5px 12px',
                                borderRadius: 6,
                                background: '#2559bf',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: 11.5,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Portal Access ({emp.portal_access.portals.length})
                            </button>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => openEditEmployee(emp)}>
                                Edit
                              </button>
                              <button
                                type="button"
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                style={{ color: '#dc2626' }}
                                onClick={() => void handleDeleteEmployee(emp)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="ax-card__footer" style={footerStyle}>
              <div className="ula-pagination-left">
                <Pagination
                  currentPage={pagination.curPage}
                  totalItems={pagination.totalItems}
                  pageSize={pagination.pageSize}
                  onPageChange={pagination.setPage}
                  onPageSizeChange={pagination.setPageSize}
                  pageSizeOptions={[10, 25, 50, 100, 200]}
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* ════════════════ SECTION 2: ADD / EDIT EMPLOYEE FORM (EXACT AssignSrtSites SINGLE-CARD FORM DESIGN) ════════════════ */}
      {activeSection === 'add' && (
        <form onSubmit={handleEmployeeSubmit} className="ax-card">
          <div className="ax-card__header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2
                  className="ax-card__title"
                  style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}
                >
                  {editingEmpId ? `Edit Employee (#${editingEmpId})` : 'Add Employee'}
                </h2>
                <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                  The field labels marked with * are required input fields.
                </p>
              </div>
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: '#eff4fc',
                  color: '#2559bf',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                Main ERP • Employee Access
              </span>
            </div>

            <div className="swp-section-pills">
              <button type="button" className="swp-section-pill-btn" onClick={() => sec1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">1</span> Basic &amp; Contact Details
              </button>
              <button type="button" className="swp-section-pill-btn" onClick={() => sec2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">2</span> Department, State &amp; Role
              </button>
              <button type="button" className="swp-section-pill-btn" onClick={() => sec3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">3</span> Portal &amp; State Access ({formAccess.portals.length})
              </button>
            </div>
          </div>

          <div className="ax-card__body">
            {/* Section 1 */}
            <div ref={sec1Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                    1. Employee Basic &amp; Contact Details <span style={{ color: '#ef4444' }}>*</span>
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Enter employee identity, reporting head and login credentials
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                <FloatingInput label="Employee Name" name="emp_name" value={empName} onChange={(e) => setEmpName(e.target.value)} required />
                <FloatingInput label="Reporting Head" name="reporting_head" value={reportingHead} onChange={(e) => setReportingHead(e.target.value)} placeholder="Manager / Lead Name" />
                <FloatingInput label="Email" name="emp_email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <FloatingInput label="Phone" name="emp_phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                <FloatingInput
                  label={editingEmpId ? 'New Password (Optional)' : 'Login Password'}
                  name="emp_password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingEmpId}
                />
                <FloatingInput label="Date of Joining (DOJ)" name="emp_doj" type="date" value={doj} onChange={(e) => setDoj(e.target.value)} required />
              </div>
            </div>

            <hr className="swp-section-divider" />

            {/* Section 2 */}
            <div ref={sec2Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                    2. Department, Location &amp; Role <span style={{ color: '#ef4444' }}>*</span>
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Assign department, primary state, city and operational role
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                <div className="ax-float">
                  <select id="emp_dept" className="ax-float__input" value={department} onChange={(e) => setDepartment(e.target.value)} required>
                    <option value="">-- Select Department --</option>
                    {departmentChoices.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <label htmlFor="emp_dept" className="ax-float__label floating">Department <span style={{ color: '#ef4444' }}>*</span></label>
                </div>

                <div className="ax-float">
                  <select id="emp_state_sel" className="ax-float__input" value={empState} onChange={(e) => setEmpState(e.target.value)} required>
                    <option value="">-- Select State --</option>
                    {STATE_OPTIONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                  <label htmlFor="emp_state_sel" className="ax-float__label floating">State <span style={{ color: '#ef4444' }}>*</span></label>
                </div>

                <FloatingInput label="City" name="emp_city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Lucknow, Jammu, Srinagar" />

                <div className="ax-float">
                  <select id="emp_role_sel" className="ax-float__input" value={role} onChange={(e) => setRole(e.target.value)} required>
                    {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <label htmlFor="emp_role_sel" className="ax-float__label floating">Role <span style={{ color: '#ef4444' }}>*</span></label>
                </div>

                <div className="ax-float">
                  <select id="emp_status_sel" className="ax-float__input" value={empStatus} onChange={(e) => setEmpStatus(e.target.value)}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <label htmlFor="emp_status_sel" className="ax-float__label floating">Account Status</label>
                </div>
              </div>
            </div>

            <hr className="swp-section-divider" />

            {/* Section 3: Portal Access & Permissions */}
            <div ref={sec3Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>3. Portal &amp; State Access Control</h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Control which ERP portals, states and actions this employee can access
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <label className={`mp-perm-chip ${formAccess.roleLevel === '0' ? 'checked' : ''}`}>
                    <input
                      type="radio"
                      name="form_role_level"
                      checked={formAccess.roleLevel === '0'}
                      onChange={() => setFormAccess((p) => ({ ...p, roleLevel: '0' }))}
                    />
                    <span>Role Level 0 — Super Admin (All States &amp; Portals)</span>
                  </label>
                  <label className={`mp-perm-chip ${formAccess.roleLevel === '1' ? 'checked' : ''}`}>
                    <input
                      type="radio"
                      name="form_role_level"
                      checked={formAccess.roleLevel === '1'}
                      onChange={() => setFormAccess((p) => ({ ...p, roleLevel: '1' }))}
                    />
                    <span>Role Level 1 — Assigned Portals &amp; States Only</span>
                  </label>
                </div>

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8, color: 'var(--ax-text-strong)' }}>Allowed Portals</div>
                  <div className="mp-perm-grid">
                    {PORTAL_MODULES.map((pm) => {
                      const checked = formAccess.portals.includes(pm.key);
                      return (
                        <label key={pm.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFormArray('portals', pm.key)}
                            style={{ accentColor: '#2559bf' }}
                          />
                          <span>{pm.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {formAccess.roleLevel === '1' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ax-text-strong)' }}>Allowed States</span>
                      <div style={{ display: 'inline-flex', gap: 8 }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--ghost ax-btn--xs"
                          onClick={() => setFormAccess((p) => ({ ...p, states: STATE_OPTIONS.map((s) => s.key) }))}
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          className="ax-btn ax-btn--ghost ax-btn--xs"
                          onClick={() => setFormAccess((p) => ({ ...p, states: [] }))}
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                    <div className="mp-perm-grid">
                      {STATE_OPTIONS.map((st) => {
                        const checked = formAccess.states.includes(st.key);
                        return (
                          <label key={st.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFormArray('states', st.key)}
                              style={{ accentColor: '#2559bf' }}
                            />
                            <span>{st.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8, color: 'var(--ax-text-strong)' }}>Action Permissions</div>
                  <div className="mp-perm-grid">
                    {ACTION_PERMISSIONS.map((ap) => {
                      const checked = formAccess.actions.includes(ap.key);
                      return (
                        <label key={ap.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFormArray('actions', ap.key)}
                            style={{ accentColor: '#2559bf' }}
                          />
                          <span>{ap.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => {
                  resetEmployeeForm();
                  setActiveSection('employees');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={savingEmp} style={{ minWidth: 200, fontWeight: 700 }}>
                {savingEmp ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="ax-spinner" /> {editingEmpId ? 'Updating...' : 'Submitting...'}
                  </span>
                ) : editingEmpId ? (
                  'Update Employee →'
                ) : (
                  'Create Employee →'
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ════════════════ SECTION 3: ALL DEPARTMENT (VerifySrtSites Table Design) ════════════════ */}
      {activeSection === 'departments' && (
        <>
          <div className="asw-bifurcation-row">
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>
              Report Wise Bifurcation:
            </span>
            <button type="button" onClick={() => setActiveSection('employees')} className="asw-pill-btn">
              All Employee
              <span style={{ padding: '1px 6px', borderRadius: 10, background: '#e2e8f0', fontSize: 11 }}>
                {employees.length}
              </span>
            </button>
            <button type="button" onClick={() => setActiveSection('departments')} className="asw-pill-btn active">
              All Department
              <span style={{ padding: '1px 6px', borderRadius: 10, background: 'rgba(255,255,255,0.25)', fontSize: 11 }}>
                {departments.length}
              </span>
            </button>
          </div>

          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">All Departments</h2>
                <p className="ax-card__subtitle">
                  Showing {filteredDepartments.length} of {departments.length} department(s)
                </p>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  <form onSubmit={handleAddDepartment} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                    <input
                      type="text"
                      className="ax-input ax-input--sm"
                      placeholder="New department name..."
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      style={{ width: 185, height: 30, fontSize: 12 }}
                    />
                    <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={savingDept}>
                      {savingDept ? 'Adding...' : '+ Add Dept'}
                    </button>
                  </form>
                  <SearchInput
                    value={deptSearch}
                    onChange={setDeptSearch}
                    placeholder="Search department..."
                    size="sm"
                  />
                  <TableExportToolbar
                    onCopy={() => void copyRowsToClipboard(filteredDepartments, deptExportCols)}
                    onExportCSV={() => exportRowsCSV(filteredDepartments, deptExportCols, `Departments_${stamp}`)}
                    onExportExcel={() => exportRowsExcel(filteredDepartments, deptExportCols, `Departments_${stamp}`)}
                    onExportPDF={() => exportRowsPDF(filteredDepartments, deptExportCols, 'All Departments')}
                  />
                </div>
              </div>
            </div>

            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 720 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th" style={{ width: 80, textAlign: 'center' }}>Sr. No.</th>
                    <th className="ax-table__th">Department Name</th>
                    <th className="ax-table__th">Employees Assigned</th>
                    <th className="ax-table__th" style={{ width: 130, textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deptPagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={centerCell}>
                        <TableEmptyState
                          title="No Custom Departments Found"
                          message="Add a department above or wait for backend departments API response."
                        />
                      </td>
                    </tr>
                  ) : (
                    deptPagination.paged.map((d, idx) => {
                      const globalIdx = (deptPagination.curPage - 1) * deptPagination.pageSize + idx + 1;
                      return (
                        <tr key={d.id}>
                          <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>{d.name}</td>
                          <td className="ax-table__td">
                            {employees.filter((e) => e.department.toLowerCase() === d.name.toLowerCase()).length || d.employee_count || 0}
                          </td>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              style={{ color: '#dc2626' }}
                              onClick={() => void handleDeleteDepartment(d)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="ax-card__footer" style={footerStyle}>
              <div className="ula-pagination-left">
                <Pagination
                  currentPage={deptPagination.curPage}
                  totalItems={deptPagination.totalItems}
                  pageSize={deptPagination.pageSize}
                  onPageChange={deptPagination.setPage}
                  onPageSizeChange={deptPagination.setPageSize}
                  pageSizeOptions={[10, 25, 50, 100, 200]}
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* ════════════════ PORTAL ACCESS PERMISSIONS MODAL ════════════════ */}
      <Modal
        open={Boolean(accessTarget)}
        onClose={() => setAccessTarget(null)}
        title={`Portal Access — ${accessTarget?.name || ''}`}
        subtitle={accessTarget ? `${accessTarget.email} · ${accessTarget.department} · ${accessTarget.state}` : ''}
        maxWidth={780}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setAccessTarget(null)}>
              Cancel
            </button>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => void handleSavePortalAccess()} disabled={savingAccess}>
              {savingAccess ? 'Saving...' : 'Save Portal Access'}
            </button>
          </>
        }
      >
        {accessTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <label className={`mp-perm-chip ${modalAccess.roleLevel === '0' ? 'checked' : ''}`}>
                <input
                  type="radio"
                  name="modal_role_level"
                  checked={modalAccess.roleLevel === '0'}
                  onChange={() => setModalAccess((p) => ({ ...p, roleLevel: '0' }))}
                />
                <span>Role Level 0 — All States &amp; Portals</span>
              </label>
              <label className={`mp-perm-chip ${modalAccess.roleLevel === '1' ? 'checked' : ''}`}>
                <input
                  type="radio"
                  name="modal_role_level"
                  checked={modalAccess.roleLevel === '1'}
                  onChange={() => setModalAccess((p) => ({ ...p, roleLevel: '1' }))}
                />
                <span>Role Level 1 — Specific Portals &amp; States</span>
              </label>
            </div>

            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Assigned Portals</div>
              <div className="mp-perm-grid">
                {PORTAL_MODULES.map((pm) => {
                  const checked = modalAccess.portals.includes(pm.key);
                  return (
                    <label key={pm.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModalArray('portals', pm.key)}
                        style={{ accentColor: '#2559bf' }}
                      />
                      <span>{pm.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {modalAccess.roleLevel === '1' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700 }}>Assigned States</span>
                  <div style={{ display: 'inline-flex', gap: 8 }}>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      onClick={() => setModalAccess((p) => ({ ...p, states: STATE_OPTIONS.map((s) => s.key) }))}
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      onClick={() => setModalAccess((p) => ({ ...p, states: [] }))}
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="mp-perm-grid">
                  {STATE_OPTIONS.map((st) => {
                    const checked = modalAccess.states.includes(st.key);
                    return (
                      <label key={st.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModalArray('states', st.key)}
                          style={{ accentColor: '#2559bf' }}
                        />
                        <span>{st.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Action Permissions</div>
              <div className="mp-perm-grid">
                {ACTION_PERMISSIONS.map((ap) => {
                  const checked = modalAccess.actions.includes(ap.key);
                  return (
                    <label key={ap.key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModalArray('actions', ap.key)}
                        style={{ accentColor: '#2559bf' }}
                      />
                      <span>{ap.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default SettingsEmployeeAccess;
