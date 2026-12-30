import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiEdit,
  FiGrid,
  FiLayers,
  FiList,
  FiPlus,
  FiRefreshCw,
  FiShield,
  FiTrash2,
  FiUser,
  FiUsers,
  FiXCircle,
} from 'react-icons/fi';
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
import {
  settingsService,
  ROLE_LABELS,
  USER_TYPE_LABELS,
  type DepartmentRecord,
  type EmployeeMetaItem,
  type EmployeeRecord,
  type StateMeta,
} from '../../services/settingService';

const FALLBACK_STATES: StateMeta[] = [
  { state_code: 'BR', state: 'bihar' },
  { state_code: 'HP', state: 'himachal pradesh' },
  { state_code: 'JK', state: 'jammu' },
  { state_code: 'KA', state: 'karnataka' },
  { state_code: 'KS', state: 'kashmir' },
  { state_code: 'TR', state: 'tripura' },
  { state_code: 'UP', state: 'uttar pradesh' },
  { state_code: 'AS', state: 'assam' },
  { state_code: 'PB', state: 'punjab' },
  { state_code: 'AR', state: 'arunachal pradesh' },
  { state_code: 'GA', state: 'goa' },
  { state_code: 'MH', state: 'maharashtra' },
  { state_code: 'JH', state: 'jharkhand' },
  { state_code: 'HR', state: 'haryana' },
  { state_code: 'DL', state: 'delhi' },
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const DOCUMENT_TYPES = ['Aadhaar', 'PAN Card', 'Offer Letter', 'Appointment Letter', 'Bank Passbook', 'Resume', 'Education Certificate', 'Other'];
const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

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
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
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
  .solar-erp-page .asw-pill-btn:hover { border-color: #2559bf; color: #2559bf; }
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
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle { max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none; }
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
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 200px; max-width: 240px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }
  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; }
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
  }

  .mp-emp-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; padding: 16px; }
  .mp-emp-card { border: 1px solid var(--ax-border, #e2e8f0); border-radius: 12px; padding: 16px; background: var(--ax-surface, #fff); display: flex; flex-direction: column; gap: 12px; transition: border-color 0.15s, box-shadow 0.15s; }
  .mp-emp-card:hover { border-color: #2559bf; box-shadow: var(--ax-shadow-sm, 0 2px 6px rgba(0,0,0,0.06)); }
  .mp-perm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
  .mp-perm-chip { display: flex; align-items: center; gap: 8px; padding: 9px 12px; border: 1px solid var(--ax-border, #cbd5e1); border-radius: 8px; cursor: pointer; font-size: 13px; background: var(--ax-surface, #ffffff); user-select: none; transition: all 0.15s ease; }
  .mp-perm-chip:hover { border-color: #2559bf; background: #f8faff; }
  .mp-perm-chip.checked { border-color: #2559bf; background: #eff4fc; color: #1e3a8a; font-weight: 600; }

  .mp-profile-kv { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
  .mp-profile-kv-item { background: var(--ax-surface-subtle, #f8fafc); border: 1px solid var(--ax-border-subtle, #e2e8f0); border-radius: 10px; padding: 11px 14px; }
  .mp-profile-kv-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--ax-text-muted, #64748b); margin-bottom: 4px; }
  .mp-profile-kv-val { font-size: 13.5px; font-weight: 600; color: var(--ax-text-strong, #0f172a); word-break: break-word; }

  .mp-action-bar { display: inline-flex; align-items: center; gap: 5px; padding: 3px; border-radius: 9px; background: var(--ax-surface-subtle, #f8fafc); border: 1px solid var(--ax-border-subtle, #e2e8f0); }
  .mp-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 7px; border: 1px solid transparent; background: transparent; color: #475569; cursor: pointer; transition: all 0.15s ease; padding: 0; }
  .mp-icon-btn:hover { background: #ffffff; border-color: #cbd5e1; color: #0f172a; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06); }
  .mp-icon-btn--primary { color: #2559bf; background: #eff4fc; border-color: #dbeafe; }
  .mp-icon-btn--primary:hover { background: #2559bf; color: #ffffff; border-color: #2559bf; }
  .mp-icon-btn--approve { color: #059669; }
  .mp-icon-btn--approve:hover { background: #ecfdf5; border-color: #a7f3d0; color: #047857; }
  .mp-icon-btn--reject { color: #d97706; }
  .mp-icon-btn--reject:hover { background: #fffbeb; border-color: #fde68a; color: #b45309; }
  .mp-icon-btn--danger { color: #dc2626; }
  .mp-icon-btn--danger:hover { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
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
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

function EmployeeAvatar({ name, imageUrl, size = 32 }: { name: string; imageUrl?: string; size?: number }) {
  const [imgErr, setImgErr] = useState(false);
  if (imageUrl && !imgErr) {
    return (
      <img
        src={imageUrl}
        alt={name}
        onError={() => setImgErr(true)}
        style={{
          width: size,
          height: size,
          borderRadius: size > 48 ? 14 : '50%',
          objectFit: 'cover',
          border: '1px solid #cbd5e1',
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: size > 48 ? 14 : '50%',
        background: 'rgba(37, 89, 191, 0.12)',
        color: '#2559bf',
        fontWeight: 800,
        fontSize: Math.max(12, Math.round(size * 0.38)),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {(name || 'E').charAt(0).toUpperCase()}
    </span>
  );
}

function formatStateLabel(state: string): string {
  if (!state) return DASH;
  return state
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function SettingsEmployeeAccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState<'employees' | 'add' | 'departments' | 'profile'>('employees');
  const [statusTab, setStatusTab] = useState<'all' | 'approved' | 'pending'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [metaEmployees, setMetaEmployees] = useState<EmployeeMetaItem[]>([]);
  const [stateOptions, setStateOptions] = useState<StateMeta[]>(FALLBACK_STATES);

  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [apiNotice, setApiNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');

  // Add / Edit Employee Form State (All 17-endpoint spec fields)
  const [editingEmpId, setEditingEmpId] = useState<string | number | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [empName, setEmpName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [gender, setGender] = useState('M');
  const [bloodGroup, setBloodGroup] = useState('');
  const [empImageFile, setEmpImageFile] = useState<File | null>(null);
  const [empImagePreview, setEmpImagePreview] = useState('');
  const [locationState, setLocationState] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [fatherName, setFatherName] = useState('');
  const [primaryState, setPrimaryState] = useState('');
  const [district, setDistrict] = useState('');
  const [projectName, setProjectName] = useState('');
  const [salary, setSalary] = useState('');
  const [companyIdDisplay, setCompanyIdDisplay] = useState('');
  const [empRole, setEmpRole] = useState('2');
  const [empUserType, setEmpUserType] = useState('3');
  const [empStateAccess, setEmpStateAccess] = useState<string[]>([]);
  const [empBank, setEmpBank] = useState('');
  const [empAccountNo, setEmpAccountNo] = useState('');
  const [empIfsc, setEmpIfsc] = useState('');
  const [address, setAddress] = useState('');
  const [tempAddress, setTempAddress] = useState('');
  const [sameAsPerm, setSameAsPerm] = useState(false);

  const [department, setDepartment] = useState('');
  const [reportingHead, setReportingHead] = useState('');
  const [staffId, setStaffId] = useState('');
  const [doj, setDoj] = useState(new Date().toISOString().slice(0, 10));
  const [workingState, setWorkingState] = useState('');
  const [workingCity, setWorkingCity] = useState('');
  const [workingAddress, setWorkingAddress] = useState('');
  const [dateOfConfirmation, setDateOfConfirmation] = useState(new Date().toISOString().slice(0, 10));
  const [empStatus, setEmpStatus] = useState<'1' | '0'>('1');
  const [savingEmp, setSavingEmp] = useState(false);
  const origAccessRef = useRef<{ role: string; user_type: string; state_access: string[] }>({
    role: '2',
    user_type: '3',
    state_access: [],
  });
  const origBankRef = useRef<{ bank: string; account_no: string; ifsc: string }>({
    bank: '',
    account_no: '',
    ifsc: '',
  });

  // Portal Access Modal State (Endpoint 13)
  const [accessTarget, setAccessTarget] = useState<EmployeeRecord | null>(null);
  const [accessRole, setAccessRole] = useState('2');
  const [accessUserType, setAccessUserType] = useState('3');
  const [accessStates, setAccessStates] = useState<string[]>([]);
  const [savingAccess, setSavingAccess] = useState(false);

  // Profile Approval Modal State (Endpoint 7)
  const [approvalTarget, setApprovalTarget] = useState<EmployeeRecord | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<'1' | '0'>('1');
  const [approvalConfirmDate, setApprovalConfirmDate] = useState(new Date().toISOString().slice(0, 10));
  const [savingApproval, setSavingApproval] = useState(false);

  // Department Add / Edit State (Endpoints 15, 16, 17)
  const [deptSearch, setDeptSearch] = useState('');
  const [newDeptName, setNewDeptName] = useState('');
  const [newParentDept, setNewParentDept] = useState('');
  const [editingDept, setEditingDept] = useState<DepartmentRecord | null>(null);
  const [editDeptName, setEditDeptName] = useState('');
  const [editParentDept, setEditParentDept] = useState('');
  const [savingDept, setSavingDept] = useState(false);

  // Employee Profile Page State (Endpoints 8, 9, 10, 11, 12)
  const [profileEmp, setProfileEmp] = useState<EmployeeRecord | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileTab, setProfileTab] = useState<'overview' | 'bank' | 'documents' | 'password' | 'access'>('overview');

  // Profile Bank & Photo Form (Endpoint 11)
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');
  const [savingProfileUpdate, setSavingProfileUpdate] = useState(false);

  // Profile Document Upload Form (Endpoint 8)
  const [docType, setDocType] = useState('Aadhaar');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Profile Change Password Form (Endpoint 12)
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const sec1Ref = useRef<HTMLDivElement>(null);
  const sec2Ref = useRef<HTMLDivElement>(null);
  const sec3Ref = useRef<HTMLDivElement>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [empRes, metaRes, deptFallbackRes] = await Promise.allSettled([
        settingsService.listEmployees(),
        settingsService.getAddMetadata(),
        settingsService.listDepartmentsSafe(),
      ]);

      if (empRes.status === 'fulfilled') {
        setEmployees(empRes.value);
        setApiConnected(true);
        setApiNotice('');
      } else {
        setApiConnected(false);
        setApiNotice(empRes.reason?.message || 'Unable to reach employee list API');
      }

      const metaDepts = metaRes.status === 'fulfilled' ? metaRes.value.departments : [];
      const safeDepts = deptFallbackRes.status === 'fulfilled' ? deptFallbackRes.value : [];
      const combinedDepts = metaDepts.length > 0 ? metaDepts : safeDepts;
      setDepartments(combinedDepts);

      if (metaRes.status === 'fulfilled') {
        setMetaEmployees(metaRes.value.employees);
        if (metaRes.value.state_data.length > 0) {
          setStateOptions(metaRes.value.state_data);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAllData();
  }, [fetchAllData]);

  // Maps for resolving IDs -> Names
  const deptNameMap = useMemo(() => {
    const map = new Map<string, string>();
    departments.forEach((d) => {
      if (d.id !== undefined && d.id !== null) map.set(String(d.id), d.name);
      if (d.name) map.set(d.name.toLowerCase(), d.name);
    });
    return map;
  }, [departments]);

  const headNameMap = useMemo(() => {
    const map = new Map<string, string>();
    metaEmployees.forEach((e) => {
      if (e.id !== undefined && e.id !== null) map.set(String(e.id), e.name);
    });
    employees.forEach((e) => {
      if (e.id !== undefined && e.id !== null && !map.has(String(e.id))) {
        map.set(String(e.id), e.name);
      }
    });
    return map;
  }, [metaEmployees, employees]);

  const resolveDeptName = useCallback(
    (rawDept?: string | null) => {
      if (!rawDept) return DASH;
      return deptNameMap.get(String(rawDept)) || deptNameMap.get(String(rawDept).toLowerCase()) || String(rawDept);
    },
    [deptNameMap]
  );

  const resolveHeadName = useCallback(
    (rawHead?: string | null) => {
      if (!rawHead) return DASH;
      return headNameMap.get(String(rawHead)) || String(rawHead);
    },
    [headNameMap]
  );

  const reportingHeadChoices = useMemo(() => {
    if (metaEmployees.length > 0) return metaEmployees;
    return employees.map((e) => ({
      id: e.id,
      name: e.name,
      email: e.email,
      user_id: e.user_id,
      role: e.role,
      state: e.state,
    }));
  }, [metaEmployees, employees]);

  const tabCounts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    employees.forEach((e) => {
      if (e.status === '1') approved += 1;
      else pending += 1;
    });
    return { all: employees.length, approved, pending };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (statusTab === 'approved' && e.status !== '1') return false;
      if (statusTab === 'pending' && e.status === '1') return false;
      const dName = resolveDeptName(e.department);
      if (deptFilter && String(e.department) !== deptFilter && dName.toLowerCase() !== deptFilter.toLowerCase()) {
        return false;
      }
      if (stateFilter && e.state.toLowerCase() !== stateFilter.toLowerCase()) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      const hay = [
        e.id,
        e.user_id,
        e.name,
        resolveHeadName(e.reporting_head),
        e.email,
        e.whatsapp_number,
        dName,
        e.state,
        e.city,
        ROLE_LABELS[e.role] || e.role,
        e.doj,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [employees, statusTab, deptFilter, stateFilter, searchQuery, resolveDeptName, resolveHeadName]);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    return departments.filter((d) => {
      if (!q) return true;
      const parentName = d.parent_dept ? resolveDeptName(String(d.parent_dept)) : '';
      return d.name.toLowerCase().includes(q) || parentName.toLowerCase().includes(q);
    });
  }, [departments, deptSearch, resolveDeptName]);

  const pagination = usePagination(filteredEmployees, { initialPageSize: 100 });
  const deptPagination = usePagination(filteredDepartments, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusTab, deptFilter, stateFilter, searchQuery]);

  const metrics = useMemo(() => {
    const superAdmins = employees.filter((e) => e.role === '0' || e.role === '1').length;
    return {
      total: employees.length,
      approved: tabCounts.approved,
      pending: tabCounts.pending,
      superAdmins,
      deptCount: departments.length,
    };
  }, [employees, tabCounts, departments.length]);

  const exportCols = useMemo<ExportColumn<EmployeeRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: EmployeeRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Staff ID', accessor: (r) => r.user_id || DASH },
      { header: 'Employee Name', accessor: (r) => r.name || DASH },
      { header: 'Reporting Head', accessor: (r) => resolveHeadName(r.reporting_head) },
      { header: 'Email', accessor: (r) => r.email || DASH },
      { header: 'Phone', accessor: (r) => r.whatsapp_number || DASH },
      { header: 'Department', accessor: (r) => resolveDeptName(r.department) },
      { header: 'State', accessor: (r) => formatStateLabel(r.state) },
      { header: 'City', accessor: (r) => r.city || DASH },
      { header: 'Role', accessor: (r) => ROLE_LABELS[r.role] || `Role ${r.role}` },
      { header: 'DOJ', accessor: (r) => fmtDate(r.doj) },
      { header: 'Status', accessor: (r) => (r.status === '1' ? 'Approved' : 'Pending') },
    ],
    [resolveDeptName, resolveHeadName]
  );

  const deptExportCols = useMemo<ExportColumn<DepartmentRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: DepartmentRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Department Name', accessor: (r) => r.name || DASH },
      {
        header: 'Parent Department',
        accessor: (r) => (r.parent_dept ? resolveDeptName(String(r.parent_dept)) : DASH),
      },
      {
        header: 'Employees Assigned',
        accessor: (r) =>
          String(
            employees.filter(
              (e) => String(e.department) === String(r.id) || e.department.toLowerCase() === r.name.toLowerCase()
            ).length || r.employee_count || 0
          ),
      },
    ],
    [employees, resolveDeptName]
  );

  const resetEmployeeForm = () => {
    setEditingEmpId(null);
    setEmpName('');
    setFatherName('');
    setEmail('');
    setWhatsappNumber('');
    setGender('');
    setBloodGroup('');
    setEmpImageFile(null);
    setEmpImagePreview('');
    setPrimaryState('');
    setDistrict('');
    setProjectName('');
    setSalary('');
    setCompanyIdDisplay('');
    setEmpRole('2');
    setEmpUserType('3');
    setEmpStateAccess([]);
    setEmpBank('');
    setEmpAccountNo('');
    setEmpIfsc('');
    setLocationState('');
    setCity('');
    setCountry('');
    setAddress('');
    setTempAddress('');
    setSameAsPerm(false);
    setDepartment('');
    setReportingHead('');
    setStaffId('');
    setDoj('');
    setWorkingState('');
    setWorkingCity('');
    setWorkingAddress('');
    setDateOfConfirmation('');
    setEmpStatus('1');
    origAccessRef.current = { role: '2', user_type: '3', state_access: [] };
    origBankRef.current = { bank: '', account_no: '', ifsc: '' };
  };

  const openAddEmployee = () => {
    resetEmployeeForm();
    const today = new Date().toISOString().slice(0, 10);
    setGender('M');
    setCountry('India');
    setDoj(today);
    setDateOfConfirmation(today);
    setActiveSection('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleEmpFormStateAccess = (stateKey: string) => {
    const normalized = stateKey.toLowerCase();
    setEmpStateAccess((prev) =>
      prev.includes(normalized) ? prev.filter((s) => s !== normalized) : [...prev, normalized]
    );
  };

  const openEditEmployee = async (emp: EmployeeRecord) => {
    resetEmployeeForm();
    setEditingEmpId(emp.id);
    setActiveSection('add');
    setLoadingEdit(true);
    setErrorMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const normState = (v?: string | null) => String(v || '').trim().toLowerCase();

    try {
      const res = await settingsService.getEditEmployee(emp.id);
      const u = res.user;
      if (res.departments.length > 0) setDepartments(res.departments);
      if (res.employees.length > 0) setMetaEmployees(res.employees);
      const incomingStates = res.state_data.length > 0 ? [...res.state_data] : [...stateOptions];
      const ensureStateOption = (st?: string) => {
        const key = normState(st);
        if (!key) return;
        if (!incomingStates.some((x) => normState(x.state) === key)) {
          incomingStates.push({ state_code: key.slice(0, 2).toUpperCase(), state: key });
        }
      };
      ensureStateOption(u.state);
      ensureStateOption(u.location_state);
      ensureStateOption(u.working_state);
      (u.state_access || []).forEach(ensureStateOption);
      setStateOptions(incomingStates);

      setEmpName(u.name ?? '');
      setFatherName(u.father_name ?? '');
      setEmail(u.email ?? '');
      setWhatsappNumber(u.whatsapp_number ?? '');
      setGender(u.gender ?? '');
      setBloodGroup(u.blood_group ?? '');
      setEmpImagePreview(u.image_url || emp.image_url || '');
      const fallbackPrimary = normState(u.state || emp.state);
      setPrimaryState(fallbackPrimary);
      setDistrict(u.district ?? '');
      setProjectName(u.project ?? '');
      setSalary(u.salary ?? '');
      setCompanyIdDisplay(u.company_id ? String(u.company_id) : '');
      setLocationState(normState(u.location_state) || fallbackPrimary);
      setCity(u.city ?? '');
      setCountry(u.country ?? '');
      setAddress(u.address ?? '');
      setTempAddress(u.temp_address ?? '');
      setSameAsPerm(Boolean(u.address && u.temp_address && u.address === u.temp_address));
      setDepartment(u.department ?? '');
      setReportingHead(u.reporting_head ?? '');
      setStaffId(u.user_id ?? '');
      setDoj(u.doj ? u.doj.slice(0, 10) : '');
      setWorkingState(normState(u.working_state) || normState(u.location_state) || fallbackPrimary);
      setWorkingCity(u.working_city ?? '');
      setWorkingAddress(u.working_address ?? '');
      setDateOfConfirmation(u.date_of_confirmation ? u.date_of_confirmation.slice(0, 10) : '');
      setEmpStatus(u.status === '1' ? '1' : '0');

      const nextRole = u.role ?? '2';
      const nextUserType = u.user_type ?? '3';
      const nextStateAccess = Array.isArray(u.state_access) ? u.state_access.map((s) => normState(s)).filter(Boolean) : [];
      setEmpRole(nextRole);
      setEmpUserType(nextUserType);
      setEmpStateAccess(nextStateAccess);
      origAccessRef.current = {
        role: nextRole,
        user_type: nextUserType,
        state_access: [...nextStateAccess].sort(),
      };

      const nextBank = u.bank ?? '';
      const nextAccount = u.account_no ?? '';
      const nextIfsc = u.ifsc ?? '';
      setEmpBank(nextBank);
      setEmpAccountNo(nextAccount);
      setEmpIfsc(nextIfsc);
      origBankRef.current = { bank: nextBank, account_no: nextAccount, ifsc: nextIfsc };
    } catch (err: any) {
      // Fallback to row data if edit endpoint fails
      setEmpName(emp.name || '');
      setFatherName(emp.father_name || '');
      setEmail(emp.email || '');
      setWhatsappNumber(emp.whatsapp_number || '');
      setGender(emp.gender || '');
      setBloodGroup(emp.blood_group || '');
      setEmpImagePreview(emp.image_url || '');
      setPrimaryState(normState(emp.state));
      setDistrict(emp.district || '');
      setProjectName(emp.project || '');
      setSalary(emp.salary || '');
      setCompanyIdDisplay(emp.company_id ? String(emp.company_id) : '');
      setLocationState(normState(emp.location_state || emp.state));
      setCity(emp.city || '');
      setCountry(emp.country || '');
      setAddress(emp.address || '');
      setTempAddress(emp.temp_address || '');
      setDepartment(emp.department || '');
      setReportingHead(emp.reporting_head || '');
      setStaffId(emp.user_id || '');
      setDoj((emp.doj || '').slice(0, 10));
      setWorkingState(normState(emp.working_state || emp.state));
      setWorkingCity(emp.working_city || emp.city || '');
      setWorkingAddress(emp.working_address || '');
      setDateOfConfirmation((emp.date_of_confirmation || '').slice(0, 10));
      setEmpStatus(emp.status === '1' ? '1' : '0');
      setEmpRole(emp.role || '2');
      setEmpUserType(emp.user_type || '3');
      setEmpStateAccess(Array.isArray(emp.state_access) ? emp.state_access.map((s) => normState(s)).filter(Boolean) : []);
      setEmpBank(emp.bank || '');
      setEmpAccountNo(emp.account_no || '');
      setEmpIfsc(emp.ifsc || '');
      setErrorMsg(err?.message || 'Loaded partial employee details (edit API warning).');
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleEmployeeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanName = empName.trim();
    if (empImageFile && empImageFile.size > 5 * 1024 * 1024) {
      return setErrorMsg('Employee Image must not exceed 5 MB.');
    }

    const resolvedWorkingState = (workingState || locationState || primaryState).trim();
    const resolvedLocationState = (locationState || primaryState || workingState).trim();

    setSavingEmp(true);
    try {
      const payload = {
        ...(editingEmpId ? { id: editingEmpId } : {}),
        name: cleanName,
        father_name: fatherName.trim(),
        email: email.trim(),
        staff_id: staffId.trim(),
        whatsapp_number: whatsappNumber.trim(),
        gender,
        blood_group: bloodGroup,
        state: primaryState || resolvedWorkingState || undefined,
        district: district.trim(),
        project: projectName.trim(),
        salary: salary.trim(),
        location_state: resolvedLocationState,
        city: city.trim(),
        address: address.trim(),
        temp_address: tempAddress.trim(),
        working_state: resolvedWorkingState,
        working_city: workingCity.trim(),
        working_address: workingAddress.trim(),
        department,
        reporting_head: reportingHead,
        doj,
        date_of_confirmation: dateOfConfirmation,
        status: empStatus,
        country: country.trim(),
        file: empImageFile,
      };

      const res = editingEmpId
        ? await settingsService.updateEmployee(payload)
        : await settingsService.createEmployee(payload);

      if (editingEmpId) {
        const sortedStates = [...empStateAccess].sort();
        const accessChanged =
          empRole !== origAccessRef.current.role ||
          empUserType !== origAccessRef.current.user_type ||
          sortedStates.join(',') !== origAccessRef.current.state_access.join(',');
        if (accessChanged && empStateAccess.length > 0) {
          await settingsService.updatePortalAccess({
            id: editingEmpId,
            role: empRole,
            user_type: empUserType,
            state_access: empStateAccess,
          });
        }

        const bankChanged =
          empBank.trim() !== origBankRef.current.bank ||
          empAccountNo.trim() !== origBankRef.current.account_no ||
          empIfsc.trim().toUpperCase() !== origBankRef.current.ifsc.toUpperCase();
        if (bankChanged) {
          await settingsService.updateEmployeeProfile({
            id: editingEmpId,
            bank: empBank.trim(),
            account_no: empAccountNo.trim(),
            ifsc: empIfsc.trim().toUpperCase(),
          });
        }
      }

      setSuccessMsg(
        res?.message || `Employee "${cleanName}" ${editingEmpId ? 'updated' : 'added'} successfully.`
      );
      resetEmployeeForm();
      setActiveSection('employees');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to ${editingEmpId ? 'update' : 'create'} employee.`);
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
      const res = await settingsService.deleteEmployee(emp.id);
      setSuccessMsg(res?.message || `Employee "${emp.name}" deleted successfully.`);
      if (profileEmp?.id === emp.id) {
        setProfileEmp(null);
        setActiveSection('employees');
      }
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete employee.');
    }
  };

  // Profile Approval Modal (Endpoint 7)
  const openApprovalModal = (emp: EmployeeRecord, defaultStatus?: '1' | '0') => {
    setApprovalTarget(emp);
    setApprovalStatus(defaultStatus ?? (emp.status === '1' ? '0' : '1'));
    setApprovalConfirmDate(
      emp.date_of_confirmation ? emp.date_of_confirmation.slice(0, 10) : new Date().toISOString().slice(0, 10)
    );
  };

  const handleApprovalSubmit = async () => {
    if (!approvalTarget) return;
    if (!approvalConfirmDate) {
      setErrorMsg('Date of Confirmation is required.');
      return;
    }
    setSavingApproval(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.approveProfile({
        id: approvalTarget.id,
        status: approvalStatus,
        date_of_confirmation: approvalConfirmDate,
      });
      setSuccessMsg(
        res?.message ||
          `Profile ${approvalStatus === '1' ? 'Approved' : 'Rejected'} for "${approvalTarget.name}".`
      );
      setApprovalTarget(null);
      void fetchAllData();
      if (profileEmp && String(profileEmp.id) === String(approvalTarget.id)) {
        setProfileEmp((prev) =>
          prev ? { ...prev, status: approvalStatus, date_of_confirmation: approvalConfirmDate } : prev
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update profile approval.');
    } finally {
      setSavingApproval(false);
    }
  };

  // Portal Access Modal (Endpoint 13)
  const openPortalAccessModal = (emp: EmployeeRecord) => {
    setAccessTarget(emp);
    setAccessRole(emp.role || '2');
    setAccessUserType(emp.user_type || '3');
    setAccessStates(emp.state_access.length > 0 ? [...emp.state_access] : emp.state ? [emp.state.toLowerCase()] : []);
  };

  const toggleAccessState = (stateKey: string) => {
    const normalized = stateKey.toLowerCase();
    setAccessStates((prev) =>
      prev.includes(normalized) ? prev.filter((s) => s !== normalized) : [...prev, normalized]
    );
  };

  const handleSavePortalAccess = async () => {
    if (!accessTarget) return;
    if (accessStates.length === 0) {
      setErrorMsg('Please select at least one state for State Access.');
      return;
    }
    setSavingAccess(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.updatePortalAccess({
        id: accessTarget.id,
        state_access: accessStates,
        role: accessRole,
        user_type: accessUserType,
      });
      setSuccessMsg(res?.message || `Portal access updated for ${accessTarget.name}.`);
      setAccessTarget(null);
      void fetchAllData();
      if (profileEmp && String(profileEmp.id) === String(accessTarget.id)) {
        setProfileEmp((prev) =>
          prev ? { ...prev, role: accessRole, user_type: accessUserType, state_access: accessStates } : prev
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update portal access.');
    } finally {
      setSavingAccess(false);
    }
  };

  // Department CRUD (Endpoints 15, 16, 17)
  const handleAddDepartment = async (e: FormEvent) => {
    e.preventDefault();
    const clean = newDeptName.trim();
    if (clean.length < 2 || clean.length > 50) {
      return setErrorMsg('Department Name must be between 2 and 50 characters.');
    }
    setSavingDept(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.createDepartment({
        name: clean,
        parent_dept: newParentDept || null,
      });
      setSuccessMsg(res?.message || `Department "${clean}" added successfully.`);
      setNewDeptName('');
      setNewParentDept('');
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to add department.');
    } finally {
      setSavingDept(false);
    }
  };

  const openEditDepartmentModal = (dept: DepartmentRecord) => {
    setEditingDept(dept);
    setEditDeptName(dept.name);
    setEditParentDept(dept.parent_dept ? String(dept.parent_dept) : '');
  };

  const handleUpdateDepartment = async () => {
    if (!editingDept) return;
    const clean = editDeptName.trim();
    if (clean.length < 2 || clean.length > 50) {
      return setErrorMsg('Department Name must be between 2 and 50 characters.');
    }
    setSavingDept(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.updateDepartment({
        id: editingDept.id,
        name: clean,
        parent_dept: editParentDept || null,
      });
      setSuccessMsg(res?.message || 'Department updated successfully.');
      setEditingDept(null);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update department.');
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDepartment = async (dept: DepartmentRecord) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.deleteDepartment(dept.id);
      setSuccessMsg(res?.message || `Department "${dept.name}" deleted.`);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete department.');
    }
  };

  // Employee Profile Page Loader (Endpoints 9 & 10 + fallback to 4)
  const openEmployeeProfile = useCallback(async (emp: EmployeeRecord, skipNavigate = false) => {
    if (!skipNavigate) {
      const targetUrl = `/pages/profile-settings?id=${encodeURIComponent(String(emp.id))}`;
      if (`${location.pathname}${location.search}` !== targetUrl) {
        navigate(targetUrl);
      }
    }
    setProfileEmp(emp);
    setProfileTab('overview');
    setActiveSection('profile');
    setProfileLoading(true);
    setErrorMsg('');
    setBankName(emp.bank || '');
    setAccountNo(emp.account_no || '');
    setIfscCode(emp.ifsc || '');
    setProfilePhotoFile(null);
    setProfilePhotoPreview(emp.image_url || '');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setDocFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const lookupId = emp.encrypted_id || emp.id;
    try {
      const prof = await settingsService.getEmployeeProfile(lookupId, 'view');
      const merged: EmployeeRecord = {
        ...emp,
        ...prof,
        image_url: prof.image_url || emp.image_url,
        upload_documents: prof.upload_documents || emp.upload_documents || [],
      };
      setProfileEmp(merged);
      setBankName(merged.bank || '');
      setAccountNo(merged.account_no || '');
      setIfscCode(merged.ifsc || '');
      setProfilePhotoPreview(merged.image_url || '');
    } catch {
      // If encrypted_id is required by view-employee-profile and not present in view list, enrich with edit?id=
      try {
        const editRes = await settingsService.getEditEmployee(emp.id);
        const merged: EmployeeRecord = {
          ...emp,
          ...editRes.user,
          image_url: editRes.user.image_url || emp.image_url,
        };
        setProfileEmp(merged);
        setBankName(merged.bank || '');
        setAccountNo(merged.account_no || '');
        setIfscCode(merged.ifsc || '');
        setProfilePhotoPreview(merged.image_url || '');
      } catch {
        // Keep base employee record
      }
    } finally {
      setProfileLoading(false);
    }
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    if (location.pathname === '/pages/profile-settings') {
      const targetId = searchParams.get('id');
      if (targetId && employees.length > 0 && String(profileEmp?.id ?? '') !== String(targetId)) {
        const matched = employees.find(
          (e) =>
            String(e.id) === String(targetId) ||
            String(e.user_id) === String(targetId) ||
            String(e.encrypted_id ?? '') === String(targetId)
        );
        if (matched) {
          void openEmployeeProfile(matched, true);
        }
      }
    } else if (location.pathname === '/settings' && activeSection === 'profile') {
      setActiveSection('employees');
    }
  }, [location.pathname, searchParams, employees, profileEmp?.id, activeSection, openEmployeeProfile]);

  const handleProfileBankPhotoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profileEmp) return;
    if (profilePhotoFile && profilePhotoFile.size > 5 * 1024 * 1024) {
      return setErrorMsg('Profile photo must not exceed 5 MB.');
    }
    setSavingProfileUpdate(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.updateEmployeeProfile({
        id: profileEmp.id,
        bank: bankName,
        account_no: accountNo,
        ifsc: ifscCode,
        profile_photo: profilePhotoFile,
      });
      setSuccessMsg(res?.message || 'Bank details & profile photo updated successfully.');
      setProfilePhotoFile(null);
      await openEmployeeProfile(profileEmp);
      void fetchAllData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update profile details.');
    } finally {
      setSavingProfileUpdate(false);
    }
  };

  const handleUploadDocumentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profileEmp) return;
    if (!docFile) return setErrorMsg('Please select a document file to upload.');
    if (docFile.size > 20 * 1024 * 1024) {
      return setErrorMsg('Document file must not exceed 20 MB.');
    }
    setUploadingDoc(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const uploaded = await settingsService.uploadDocument({
        id: profileEmp.id,
        document_type: docType,
        documents: docFile,
      });
      setSuccessMsg('Document uploaded successfully.');
      setDocFile(null);
      if (uploaded) {
        setProfileEmp((prev) =>
          prev
            ? { ...prev, upload_documents: [uploaded, ...(prev.upload_documents || [])] }
            : prev
        );
      } else {
        await openEmployeeProfile(profileEmp);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Something went wrong while uploading document.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleChangePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profileEmp) return;
    if (!oldPassword || !newPassword || !confirmPassword) {
      return setErrorMsg('All password fields are required.');
    }
    if (newPassword !== confirmPassword) {
      return setErrorMsg('New password and confirmation do not match.');
    }
    setSavingPassword(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await settingsService.changePassword({
        id: profileEmp.id,
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      setSuccessMsg(res?.message || 'Password changed successfully.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const pwScore = useMemo(() => {
    let s = 0;
    if (newPassword.length >= 8) s += 1;
    if (/[A-Z]/.test(newPassword)) s += 1;
    if (/[0-9]/.test(newPassword)) s += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) s += 1;
    return s;
  }, [newPassword]);

  const hasFilters = Boolean(searchQuery || deptFilter || stateFilter || statusTab !== 'all');
  const activeTabLabel =
    activeSection === 'add'
      ? editingEmpId
        ? `Edit Employee`
        : 'Add Employee'
      : activeSection === 'departments'
      ? 'View Department'
      : activeSection === 'profile'
      ? `Employee Profile${profileEmp ? ` · ${profileEmp.name}` : ''}`
      : 'View Employee';
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className={activeSection === 'add' ? 'ax-page swp-inst-form' : 'solar-erp-page ax-page'}>
      {activeSection === 'add' ? <style>{SINGLE_CARD_FORM_CSS}</style> : <style>{SETTINGS_TABLE_CSS}</style>}
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title={activeTabLabel}
        subtitle={
          activeSection === 'add'
            ? editingEmpId
              ? 'Update employee details. Server validates any required fields.'
              : 'Create a new employee. Server validates any required fields.'
            : activeSection === 'departments'
            ? 'Manage ERP organizational departments & parent hierarchy'
            : activeSection === 'profile'
            ? 'Personal, professional, bank details, documents & security settings'
            : 'Employee Status & Access Details · Manage employees, status & portal permissions'
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Settings' },
          { label: activeTabLabel },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {activeSection === 'add' || activeSection === 'profile' ? (
              <button
                type="button"
                className="ax-btn ax-btn--primary ax-btn--sm"
                onClick={() => {
                  resetEmployeeForm();
                  setActiveSection('employees');
                  if (location.pathname === '/pages/profile-settings') {
                    navigate('/settings');
                  }
                }}
              >
                <FiArrowLeft size={14} aria-hidden="true" /> View Employee
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => void fetchAllData()}
                  disabled={loading}
                >
                  <FiRefreshCw size={14} className={loading ? 'animate-spin' : undefined} aria-hidden="true" />
                  {loading ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => setActiveSection(activeSection === 'departments' ? 'employees' : 'departments')}
                >
                  {activeSection === 'departments' ? (
                    <><FiUsers size={14} aria-hidden="true" /> View Employee</>
                  ) : (
                    <><FiLayers size={14} aria-hidden="true" /> All Department</>
                  )}
                </button>
                <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={openAddEmployee}>
                  <FiPlus size={14} aria-hidden="true" /> Add Employee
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
          <strong>API Connection Notice:</strong> Waiting for live response from{' '}
          <code>{MAIN_ERP_SETTINGS_API.employees.list}</code>
          {apiNotice ? ` (${apiNotice})` : ''}.
        </div>
      )}

      {/* ════════════════ SECTION 1: VIEW EMPLOYEE ════════════════ */}
      {activeSection === 'employees' && (
        <>
          <div className="asw-cards-row">
            <VerifyKpiCard
              icon={<FiUsers size={18} aria-hidden="true" />}
              tone="accent"
              label="Total Employees"
              value={fmtNum(metrics.total)}
              sub="All registered staff"
            />
            <VerifyKpiCard
              icon={<FiCheckCircle size={18} aria-hidden="true" />}
              tone="emerald"
              label="Active / Approved"
              value={fmtNum(metrics.approved)}
              sub="Active ERP accounts"
            />
            <VerifyKpiCard
              icon={<FiClock size={18} aria-hidden="true" />}
              tone="amber"
              label="Pending / Inactive"
              value={fmtNum(metrics.pending)}
              sub="Awaiting approval"
            />
            <VerifyKpiCard
              icon={<FiShield size={18} aria-hidden="true" />}
              tone="cyan"
              label="Admin Roles"
              value={fmtNum(metrics.superAdmins)}
              sub="Role 0 & 1 access"
            />
            <VerifyKpiCard
              icon={<FiGrid size={18} aria-hidden="true" />}
              tone="violet"
              label="Departments"
              value={fmtNum(metrics.deptCount)}
              sub="Organizational units"
            />
          </div>

          <div className="asw-bifurcation-row" style={{ justifyContent: 'space-between', rowGap: 10 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', whiteSpace: 'nowrap' }}>
                Report Wise Bifurcation:
              </span>
              {[
                { key: 'all' as const, label: 'All Employee', count: tabCounts.all },
                { key: 'approved' as const, label: 'Active / Approved', count: tabCounts.approved },
                { key: 'pending' as const, label: 'Pending / Inactive', count: tabCounts.pending },
              ].map((pill) => {
                const isActive = statusTab === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setStatusTab(pill.key)}
                    className={`asw-pill-btn ${isActive ? 'active' : ''}`}
                    style={{ whiteSpace: 'nowrap' }}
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
                style={{ whiteSpace: 'nowrap' }}
              >
                All Department
                <span style={{ padding: '1px 6px', borderRadius: 10, background: '#e2e8f0', fontSize: 11 }}>
                  {departments.length}
                </span>
              </button>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginLeft: 'auto' }}>
              <select
                className="ax-select ax-select--sm"
                style={{ width: 'auto', minWidth: 145, height: 34, fontSize: 12.5, paddingRight: 28 }}
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by department"
              >
                <option value="">All Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                className="ax-select ax-select--sm"
                style={{ width: 'auto', minWidth: 125, height: 34, fontSize: 12.5, paddingRight: 28 }}
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                aria-label="Filter by state"
              >
                <option value="">All States</option>
                {stateOptions.map((s) => (
                  <option key={s.state} value={s.state}>
                    {formatStateLabel(s.state)}
                  </option>
                ))}
              </select>

              <div className="ax-segment" role="radiogroup" aria-label="Display mode" style={{ flexShrink: 0 }}>
                <button
                  type="button"
                  className={`ax-segment__option${viewMode === 'card' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={viewMode === 'card'}
                  onClick={() => setViewMode('card')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                >
                  <FiGrid size={14} aria-hidden="true" />
                  Card View
                </button>
                <button
                  type="button"
                  className={`ax-segment__option${viewMode === 'table' ? ' is-active' : ''}`}
                  role="radio"
                  aria-checked={viewMode === 'table'}
                  onClick={() => setViewMode('table')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}
                >
                  <FiList size={14} aria-hidden="true" />
                  Table View
                </button>
              </div>
            </div>
          </div>

          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <h2 className="ax-card__title">
                  {statusTab === 'all'
                    ? 'Active & Registered Employees'
                    : statusTab === 'approved'
                    ? 'Approved Employees Register'
                    : 'Pending / Inactive Employees'}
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
                <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1480 }}>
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
                      <th className="ax-table__th" style={{ textAlign: 'center', width: 185 }}>Action</th>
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
                        const isApproved = emp.status === '1';
                        return (
                          <tr key={emp.id}>
                            <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                            <td className="ax-table__td">
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <EmployeeAvatar name={emp.name} imageUrl={emp.image_url} size={32} />
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => void openEmployeeProfile(emp)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      padding: 0,
                                      fontWeight: 700,
                                      color: '#2559bf',
                                      cursor: 'pointer',
                                      textAlign: 'left',
                                    }}
                                  >
                                    {emp.name || DASH}
                                  </button>
                                  <div style={{ fontSize: 11, color: '#64748b' }}>
                                    {emp.user_id || ``} · {emp.state_access.length || 1} state(s)
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="ax-table__td">{resolveHeadName(emp.reporting_head)}</td>
                            <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{emp.email || DASH}</td>
                            <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>{emp.whatsapp_number || DASH}</td>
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
                                {resolveDeptName(emp.department)}
                              </span>
                            </td>
                            <td className="ax-table__td">{formatStateLabel(emp.state)}</td>
                            <td className="ax-table__td">{emp.city || DASH}</td>
                            <td className="ax-table__td">{ROLE_LABELS[emp.role] || `Role ${emp.role}`}</td>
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
                                  background: isApproved ? '#ecfdf5' : '#fffbeb',
                                  color: isApproved ? '#059669' : '#d97706',
                                  border: `1px solid ${isApproved ? '#a7f3d0' : '#fde68a'}`,
                                }}
                              >
                                {isApproved ? 'Approved' : 'Pending'}
                              </span>
                            </td>
                            <td className="ax-table__td" style={{ textAlign: 'center' }}>
                              <div className="mp-action-bar">
                                <button
                                  type="button"
                                  className="mp-icon-btn"
                                  title="View Employee Profile"
                                  aria-label="View Employee Profile"
                                  onClick={() => void openEmployeeProfile(emp)}
                                >
                                  <FiUser size={15} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="mp-icon-btn mp-icon-btn--primary"
                                  title="Portal & State Access"
                                  aria-label="Portal & State Access"
                                  onClick={() => openPortalAccessModal(emp)}
                                >
                                  <FiShield size={15} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="mp-icon-btn"
                                  title="Edit Employee"
                                  aria-label="Edit Employee"
                                  onClick={() => void openEditEmployee(emp)}
                                >
                                  <FiEdit size={15} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className={`mp-icon-btn ${isApproved ? 'mp-icon-btn--reject' : 'mp-icon-btn--approve'}`}
                                  title={isApproved ? 'Reject / Deactivate Profile' : 'Approve Profile'}
                                  aria-label={isApproved ? 'Reject Profile' : 'Approve Profile'}
                                  onClick={() => openApprovalModal(emp)}
                                >
                                  {isApproved ? (
                                    <FiXCircle size={15} aria-hidden="true" />
                                  ) : (
                                    <FiCheckCircle size={15} aria-hidden="true" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="mp-icon-btn mp-icon-btn--danger"
                                  title="Delete Employee"
                                  aria-label="Delete Employee"
                                  onClick={() => void handleDeleteEmployee(emp)}
                                >
                                  <FiTrash2 size={15} aria-hidden="true" />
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
                      const isApproved = emp.status === '1';
                      return (
                        <div key={emp.id} className="mp-emp-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <EmployeeAvatar name={emp.name} imageUrl={emp.image_url} size={40} />
                              <div>
                                <button
                                  type="button"
                                  onClick={() => void openEmployeeProfile(emp)}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    fontWeight: 700,
                                    fontSize: 14.5,
                                    color: '#2559bf',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  {emp.name}
                                </button>
                                <div style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
                                  {ROLE_LABELS[emp.role] || `Role ${emp.role}`} · {resolveDeptName(emp.department)}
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
                                background: isApproved ? '#ecfdf5' : '#fffbeb',
                                color: isApproved ? '#059669' : '#d97706',
                                border: `1px solid ${isApproved ? '#a7f3d0' : '#fde68a'}`,
                              }}
                            >
                              {isApproved ? 'Approved' : 'Pending'}
                            </span>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12, background: 'var(--ax-surface-subtle)', padding: 10, borderRadius: 8 }}>
                            <div>
                              <span style={{ color: 'var(--ax-text-subtle)' }}>Reporting Head:</span>
                              <br />
                              <b>{resolveHeadName(emp.reporting_head)}</b>
                            </div>
                            <div>
                              <span style={{ color: 'var(--ax-text-subtle)' }}>State / City:</span>
                              <br />
                              <b>{formatStateLabel(emp.state)}{emp.city ? `, ${emp.city}` : ''}</b>
                            </div>
                            <div>
                              <span style={{ color: 'var(--ax-text-subtle)' }}>Email:</span>
                              <br />
                              <b style={{ wordBreak: 'break-all' }}>{emp.email || DASH}</b>
                            </div>
                            <div>
                              <span style={{ color: 'var(--ax-text-subtle)' }}>Phone / DOJ:</span>
                              <br />
                              <b>{emp.whatsapp_number || DASH} · {fmtDate(emp.doj)}</b>
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 6, borderTop: '1px solid var(--ax-border-subtle)', flexWrap: 'wrap' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => openPortalAccessModal(emp)}
                                style={{
                                  padding: '5px 10px',
                                  borderRadius: 6,
                                  background: '#2559bf',
                                  color: '#ffffff',
                                  border: 'none',
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Portal Access ({emp.state_access.length})
                              </button>
                              <button
                                type="button"
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                onClick={() => void openEmployeeProfile(emp)}
                              >
                                Profile
                              </button>
                            </div>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => void openEditEmployee(emp)}>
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

      {/* ════════════════ SECTION 2: ADD / EDIT EMPLOYEE FORM ════════════════ */}
      {activeSection === 'add' && (
        <form onSubmit={handleEmployeeSubmit} noValidate className="ax-card">
          <div className="ax-card__header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}>
                  {editingEmpId ? `Edit Employee` : 'Add Employee'}
                </h2>
                <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: 'var(--ax-text-muted, #64748b)', margin: '4px 0 0' }}>
                  {editingEmpId
                    ? 'Update only the details you need to change. Required fields are validated by the server.'
                    : 'Fill in employee details below. Required fields are validated by the server.'}
                </p>
              </div>
              <span style={{ padding: '4px 12px', borderRadius: 999, background: '#eff4fc', color: '#2559bf', fontSize: 11.5, fontWeight: 700 }}>
                {loadingEdit ? 'Loading employee details...' : 'Main ERP • Employee Master'}
              </span>
            </div>

            <div className="swp-section-pills">
              <button type="button" className="swp-section-pill-btn" onClick={() => sec1Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">1</span> Personal Detail
              </button>
              <button type="button" className="swp-section-pill-btn" onClick={() => sec2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">2</span> Professional Detail
              </button>
              <button type="button" className="swp-section-pill-btn" onClick={() => sec3Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <span className="pill-num">3</span> Access &amp; Bank Detail
              </button>
            </div>
          </div>

          <div className="ax-card__body">
            {/* Section 1: Personal Detail */}
            <div ref={sec1Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                    1. Personal Detail
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Employee identity, contact info, photo and residential address
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <FloatingInput label="Employee Name" name="name" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="3 to 50 characters" />
                <FloatingInput label="Father's Name" name="father_name" value={fatherName} onChange={(e) => setFatherName(e.target.value)} />
                <FloatingInput label="Email address" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <FloatingInput label="Whatsapp Number" name="whatsapp_number" type="tel" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="10-digit mobile number" />

                <div className="ax-float">
                  <select id="emp_gender" className="ax-float__input" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="">-- Select Gender --</option>
                    <option value="M">Male (M)</option>
                    <option value="F">Female (F)</option>
                    <option value="O">Others (O)</option>
                  </select>
                  <label htmlFor="emp_gender" className="ax-float__label floating">Gender</label>
                </div>

                <div className="ax-float">
                  <select id="emp_blood" className="ax-float__input" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
                    <option value="">-- Select Blood Group --</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                  <label htmlFor="emp_blood" className="ax-float__label floating">Blood Group</label>
                </div>

                <div className="ax-float">
                  <select id="emp_loc_state" className="ax-float__input" value={locationState} onChange={(e) => setLocationState(e.target.value)}>
                    <option value="">-- Select Location State --</option>
                    {stateOptions.map((s) => (
                      <option key={s.state} value={s.state.toLowerCase()}>{formatStateLabel(s.state)}</option>
                    ))}
                  </select>
                  <label htmlFor="emp_loc_state" className="ax-float__label floating">Location State</label>
                </div>

                <FloatingInput label="District" name="district" value={district} onChange={(e) => setDistrict(e.target.value)} />
                <FloatingInput label="City" name="city" value={city} onChange={(e) => setCity(e.target.value)} />
                <FloatingInput label="Country" name="country" value={country} onChange={(e) => setCountry(e.target.value)} />

                <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                  <div className="ax-field">
                    <label className="ax-label" htmlFor="emp_perm_addr">Permanent Address</label>
                    <textarea
                      id="emp_perm_addr"
                      className="ax-textarea"
                      rows={2}
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (sameAsPerm) setTempAddress(e.target.value);
                      }}
                    />
                  </div>
                  <div className="ax-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="ax-label" htmlFor="emp_temp_addr">Temporary Address</label>
                      <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', color: '#2559bf' }}>
                        <input
                          type="checkbox"
                          checked={sameAsPerm}
                          onChange={(e) => {
                            setSameAsPerm(e.target.checked);
                            if (e.target.checked) setTempAddress(address);
                          }}
                        />
                        Same as Permanent
                      </label>
                    </div>
                    <textarea
                      id="emp_temp_addr"
                      className="ax-textarea"
                      rows={2}
                      value={tempAddress}
                      onChange={(e) => setTempAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div className="ax-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="ax-label" htmlFor="emp_photo_file">Employee Image (Max 5 MB)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    {empImagePreview && (
                      <img
                        src={empImagePreview}
                        alt="Preview"
                        style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                      />
                    )}
                    <input
                      id="emp_photo_file"
                      type="file"
                      accept="image/*"
                      className="ax-input"
                      style={{ maxWidth: 340 }}
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setEmpImageFile(f);
                        if (f) setEmpImagePreview(URL.createObjectURL(f));
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="swp-section-divider" />

            {/* Section 2: Professional Detail */}
            <div ref={sec2Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                    2. Professional Detail
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Department, reporting head, staff ID, joining &amp; working location
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <div className="ax-float">
                  <select id="emp_dept" className="ax-float__input" value={department} onChange={(e) => setDepartment(e.target.value)}>
                    <option value="">-- Please Choose Department --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={String(d.id)}>{d.name}</option>
                    ))}
                  </select>
                  <label htmlFor="emp_dept" className="ax-float__label floating">Department</label>
                </div>

                <div className="ax-float">
                  <select id="emp_head" className="ax-float__input" value={reportingHead} onChange={(e) => setReportingHead(e.target.value)}>
                    <option value="">-- Please Choose Reporting Head --</option>
                    {reportingHeadChoices.map((rh) => (
                      <option key={rh.id} value={String(rh.id)}>
                        {rh.name}{rh.user_id ? ` (${rh.user_id})` : ''}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="emp_head" className="ax-float__label floating">Reporting Head</label>
                </div>

                <FloatingInput label="Staff Id" name="staff_id" value={staffId} onChange={(e) => setStaffId(e.target.value)} placeholder="e.g. EMP-025" />
                <FloatingInput label="Date of Joining" name="doj" type="date" value={doj} onChange={(e) => setDoj(e.target.value)} />

                <div className="ax-float">
                  <select id="emp_work_state" className="ax-float__input" value={workingState} onChange={(e) => setWorkingState(e.target.value)}>
                    <option value="">-- Select Working State --</option>
                    {stateOptions.map((s) => (
                      <option key={s.state} value={s.state.toLowerCase()}>{formatStateLabel(s.state)}</option>
                    ))}
                  </select>
                  <label htmlFor="emp_work_state" className="ax-float__label floating">Working State <span style={{ color: '#ef4444' }}>*</span></label>
                </div>

                <FloatingInput label="Working City" name="working_city" value={workingCity} onChange={(e) => setWorkingCity(e.target.value)} />
                <FloatingInput label="Date of Confirmation" name="date_of_confirmation" type="date" value={dateOfConfirmation} onChange={(e) => setDateOfConfirmation(e.target.value)} />

                <div className="ax-float">
                  <select id="emp_status" className="ax-float__input" value={empStatus} onChange={(e) => setEmpStatus(e.target.value as '1' | '0')}>
                    <option value="1">Approved (1)</option>
                    <option value="0">Pending / Inactive (0)</option>
                  </select>
                  <label htmlFor="emp_status" className="ax-float__label floating">Profile Approve</label>
                </div>

                <div className="ax-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="ax-label" htmlFor="emp_work_addr">Working Address</label>
                  <textarea
                    id="emp_work_addr"
                    className="ax-textarea"
                    rows={2}
                    value={workingAddress}
                    onChange={(e) => setWorkingAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <hr className="swp-section-divider" />

            {/* Section 3: Access, Assignment & Bank Detail */}
            <div ref={sec3Ref} className="swp-section-block">
              <div className="swp-section-header">
                <div className="swp-section-title-wrap">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                    3. Access, Assignment &amp; Bank Detail
                  </h3>
                  <span style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Primary state, role, portal access, salary, project and bank information
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <div className="ax-float">
                  <select id="emp_primary_state" className="ax-float__input" value={primaryState} onChange={(e) => setPrimaryState(e.target.value)}>
                    <option value="">-- Select Primary State --</option>
                    {stateOptions.map((s) => (
                      <option key={s.state} value={s.state.toLowerCase()}>{formatStateLabel(s.state)}</option>
                    ))}
                  </select>
                  <label htmlFor="emp_primary_state" className="ax-float__label floating">Primary State</label>
                </div>

                <div className="ax-float">
                  <select id="emp_role" className="ax-float__input" value={empRole} onChange={(e) => setEmpRole(e.target.value)}>
                    {Object.entries(ROLE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v} ({k})</option>
                    ))}
                  </select>
                  <label htmlFor="emp_role" className="ax-float__label floating">Role</label>
                </div>

                <div className="ax-float">
                  <select id="emp_user_type" className="ax-float__input" value={empUserType} onChange={(e) => setEmpUserType(e.target.value)}>
                    {Object.entries(USER_TYPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v} ({k})</option>
                    ))}
                  </select>
                  <label htmlFor="emp_user_type" className="ax-float__label floating">Portal Type</label>
                </div>

                <FloatingInput label="Project" name="project" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
                <FloatingInput label="Salary" name="salary" value={salary} onChange={(e) => setSalary(e.target.value)} />

                <FloatingInput label="Bank Name" name="bank" value={empBank} onChange={(e) => setEmpBank(e.target.value)} />
                <FloatingInput label="Account Number" name="account_no" value={empAccountNo} onChange={(e) => setEmpAccountNo(e.target.value)} />
                <FloatingInput label="IFSC Code" name="ifsc" value={empIfsc} onChange={(e) => setEmpIfsc(e.target.value.toUpperCase())} />

                <div className="ax-field" style={{ gridColumn: '1 / -1' }}>
                  <label className="ax-label">State Access ({empStateAccess.length} selected)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {stateOptions.map((s) => {
                      const key = s.state.toLowerCase();
                      const active = empStateAccess.includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleEmpFormStateAccess(key)}
                          style={{
                            padding: '5px 12px',
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: `1px solid ${active ? '#2559bf' : '#cbd5e1'}`,
                            background: active ? '#2559bf' : '#ffffff',
                            color: active ? '#ffffff' : '#334155',
                          }}
                        >
                          {formatStateLabel(s.state)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => {
                  resetEmployeeForm();
                  setActiveSection('employees');
                  if (location.pathname === '/pages/profile-settings') {
                    navigate('/settings');
                  }
                }}
              >
                Cancel
              </button>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={savingEmp || loadingEdit} style={{ minWidth: 200, fontWeight: 700 }}>
                {savingEmp ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="ax-spinner" /> {editingEmpId ? 'Updating...' : 'Creating...'}
                  </span>
                ) : editingEmpId ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    Update Employee <FiArrowRight size={15} aria-hidden="true" />
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    Create Employee <FiArrowRight size={15} aria-hidden="true" />
                  </span>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ════════════════ SECTION 3: ALL DEPARTMENT ════════════════ */}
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
                <h2 className="ax-card__title">View Department</h2>
                <p className="ax-card__subtitle">
                  Showing {filteredDepartments.length} of {departments.length} department(s)
                </p>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  <SearchInput value={deptSearch} onChange={setDeptSearch} placeholder="Search department..." size="sm" />
                  <TableExportToolbar
                    onCopy={() => void copyRowsToClipboard(filteredDepartments, deptExportCols)}
                    onExportCSV={() => exportRowsCSV(filteredDepartments, deptExportCols, `Departments_${stamp}`)}
                    onExportExcel={() => exportRowsExcel(filteredDepartments, deptExportCols, `Departments_${stamp}`)}
                    onExportPDF={() => exportRowsPDF(filteredDepartments, deptExportCols, 'All Departments')}
                  />
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '12px 20px',
                borderTop: '1px solid var(--ax-border-subtle, #e2e8f0)',
                borderBottom: '1px solid var(--ax-border-subtle, #e2e8f0)',
                background: 'var(--ax-surface-subtle, #f8fafc)',
              }}
            >
              <form
                onSubmit={handleAddDepartment}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ax-text-muted)', whiteSpace: 'nowrap' }}>
                  Quick Add Department:
                </span>
                <input
                  type="text"
                  className="ax-input ax-input--sm"
                  placeholder="Enter department name (2–50 chars)..."
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  style={{ width: 240, maxWidth: '100%', height: 34, fontSize: 13 }}
                />
                <select
                  className="ax-select ax-select--sm"
                  value={newParentDept}
                  onChange={(e) => setNewParentDept(e.target.value)}
                  style={{ width: 'auto', minWidth: 190, height: 34, fontSize: 13, paddingRight: 28 }}
                  aria-label="Parent department"
                >
                  <option value="">No Parent Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>{d.name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  disabled={savingDept}
                  style={{ height: 34, paddingInline: 14, whiteSpace: 'nowrap' }}
                >
                  {savingDept ? (
                    'Adding...'
                  ) : (
                    <><FiPlus size={14} aria-hidden="true" /> Add Department</>
                  )}
                </button>
              </form>
            </div>

            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 760 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th" style={{ width: 80, textAlign: 'center' }}>Sr. No.</th>
                    <th className="ax-table__th">Department Name</th>
                    <th className="ax-table__th">Parent Department</th>
                    <th className="ax-table__th">Employees Assigned</th>
                    <th className="ax-table__th" style={{ width: 170, textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deptPagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={centerCell}>
                        <TableEmptyState
                          title="No Departments Found"
                          message="Add a department above or check your search filter."
                        />
                      </td>
                    </tr>
                  ) : (
                    deptPagination.paged.map((d, idx) => {
                      const globalIdx = (deptPagination.curPage - 1) * deptPagination.pageSize + idx + 1;
                      const assignedCount = employees.filter(
                        (e) => String(e.department) === String(d.id) || e.department.toLowerCase() === d.name.toLowerCase()
                      ).length;
                      return (
                        <tr key={d.id}>
                          <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>{d.name}</td>
                          <td className="ax-table__td">{d.parent_dept ? resolveDeptName(String(d.parent_dept)) : DASH}</td>
                          <td className="ax-table__td">{assignedCount || d.employee_count || 0}</td>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                onClick={() => openEditDepartmentModal(d)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                style={{ color: '#dc2626' }}
                                onClick={() => void handleDeleteDepartment(d)}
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

      {/* ════════════════ SECTION 4: EMPLOYEE PROFILE PAGE ════════════════ */}
      {activeSection === 'profile' && profileEmp && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Profile Summary Header Card */}
          <section className="ax-card">
            <div className="ax-card__body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <EmployeeAvatar name={profileEmp.name} imageUrl={profileEmp.image_url} size={68} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: 'var(--ax-text-strong)' }}>
                      {profileEmp.name}
                    </h2>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 9999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: profileEmp.status === '1' ? '#ecfdf5' : '#fffbeb',
                        color: profileEmp.status === '1' ? '#059669' : '#d97706',
                        border: `1px solid ${profileEmp.status === '1' ? '#a7f3d0' : '#fde68a'}`,
                      }}
                    >
                      {profileEmp.status === '1' ? 'Approved' : 'Pending Approval'}
                    </span>
                    {profileLoading && <span className="ax-spinner" />}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ax-text-muted)', marginTop: 4 }}>
                    {profileEmp.user_id || ``} · {resolveDeptName(profileEmp.department)} · {ROLE_LABELS[profileEmp.role] || `Role ${profileEmp.role}`}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ax-text-subtle)', marginTop: 2 }}>
                    {profileEmp.email} · {profileEmp.whatsapp_number || DASH}
                  </div>
                </div>
              </div>

              <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => openApprovalModal(profileEmp)}>
                  {profileEmp.status === '1' ? 'Reject Profile' : 'Approve Profile'}
                </button>
                <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => openPortalAccessModal(profileEmp)}>
                  Portal Access
                </button>
                <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => void openEditEmployee(profileEmp)}>
                  Edit Details
                </button>
              </div>
            </div>
          </section>

          {/* Vertical Tab Rail + Content (Matches ProfileSettings.tsx) */}
          <div className="ax-dash-grid">
            <nav className="ax-card ax-col--3" aria-label="Profile sections" style={{ alignSelf: 'start' }}>
              <div className="ax-card__body" style={{ padding: 'var(--ax-space-3)' }}>
                <div role="tablist" aria-orientation="vertical" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {[
                    { key: 'overview' as const, label: 'Profile Overview' },
                    { key: 'bank' as const, label: 'Bank Details & Photo' },
                    { key: 'documents' as const, label: `Documents (${profileEmp.upload_documents?.length || 0})` },
                    { key: 'password' as const, label: 'Change Password' },
                    { key: 'access' as const, label: 'Role & State Access' },
                  ].map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={profileTab === t.key}
                      className={`ax-btn ax-btn--ghost ax-btn--block${profileTab === t.key ? ' is-selected' : ''}`}
                      style={{
                        justifyContent: 'flex-start',
                        background: profileTab === t.key ? '#eff4fc' : undefined,
                        color: profileTab === t.key ? '#2559bf' : undefined,
                        fontWeight: profileTab === t.key ? 700 : 500,
                      }}
                      onClick={() => setProfileTab(t.key)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </nav>

            <div className="ax-col--9" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {profileTab === 'overview' && (
                <>
                  <section className="ax-card">
                    <div className="ax-card__header">
                      <div className="ax-card__titles">
                        <h3 className="ax-card__title">Personal &amp; Contact Information</h3>
                      </div>
                    </div>
                    <div className="ax-card__body">
                      <div className="mp-profile-kv">
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Full Name</div><div className="mp-profile-kv-val">{profileEmp.name || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Email</div><div className="mp-profile-kv-val">{profileEmp.email || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">WhatsApp / Phone</div><div className="mp-profile-kv-val">{profileEmp.whatsapp_number || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Gender / Blood Group</div><div className="mp-profile-kv-val">{profileEmp.gender || DASH} · {profileEmp.blood_group || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Location State &amp; City</div><div className="mp-profile-kv-val">{formatStateLabel(profileEmp.location_state || profileEmp.state)}, {profileEmp.city || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Permanent Address</div><div className="mp-profile-kv-val">{profileEmp.address || DASH}</div></div>
                      </div>
                    </div>
                  </section>

                  <section className="ax-card">
                    <div className="ax-card__header">
                      <div className="ax-card__titles">
                        <h3 className="ax-card__title">Professional &amp; Working Details</h3>
                      </div>
                    </div>
                    <div className="ax-card__body">
                      <div className="mp-profile-kv">
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Staff ID</div><div className="mp-profile-kv-val">{profileEmp.user_id || DASH}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Department</div><div className="mp-profile-kv-val">{resolveDeptName(profileEmp.department)}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Reporting Head</div><div className="mp-profile-kv-val">{resolveHeadName(profileEmp.reporting_head)}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Date of Joining</div><div className="mp-profile-kv-val">{fmtDate(profileEmp.doj)}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Date of Confirmation</div><div className="mp-profile-kv-val">{fmtDate(profileEmp.date_of_confirmation)}</div></div>
                        <div className="mp-profile-kv-item"><div className="mp-profile-kv-label">Working Location</div><div className="mp-profile-kv-val">{formatStateLabel(profileEmp.working_state || profileEmp.state)}, {profileEmp.working_city || profileEmp.city || DASH}</div></div>
                      </div>
                    </div>
                  </section>
                </>
              )}

              {profileTab === 'bank' && (
                <section className="ax-card">
                  <div className="ax-card__header">
                    <div className="ax-card__titles">
                      <h3 className="ax-card__title">Bank Details &amp; Profile Photo</h3>
                      <p className="ax-card__subtitle">Update employee bank account and profile picture (max 5 MB).</p>
                    </div>
                  </div>
                  <form onSubmit={handleProfileBankPhotoSubmit} className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <EmployeeAvatar name={profileEmp.name} imageUrl={profilePhotoPreview} size={60} />
                      <div>
                        <label className="ax-label" htmlFor="prof_photo">Profile Photo (Optional, max 5 MB)</label>
                        <input
                          id="prof_photo"
                          type="file"
                          accept="image/*"
                          className="ax-input"
                          onChange={(e) => {
                            const f = e.target.files?.[0] || null;
                            setProfilePhotoFile(f);
                            if (f) setProfilePhotoPreview(URL.createObjectURL(f));
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                      <div className="ax-field">
                        <label className="ax-label" htmlFor="prof_bank">Bank Name</label>
                        <input id="prof_bank" type="text" className="ax-input" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HDFC Bank" />
                      </div>
                      <div className="ax-field">
                        <label className="ax-label" htmlFor="prof_acc">Account Number</label>
                        <input id="prof_acc" type="text" className="ax-input" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} placeholder="Enter account number" />
                      </div>
                      <div className="ax-field">
                        <label className="ax-label" htmlFor="prof_ifsc">IFSC Code</label>
                        <input id="prof_ifsc" type="text" className="ax-input" value={ifscCode} onChange={(e) => setIfscCode(e.target.value.toUpperCase())} placeholder="e.g. HDFC0001234" />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="ax-btn ax-btn--primary" disabled={savingProfileUpdate}>
                        {savingProfileUpdate ? 'Saving...' : 'Save Bank & Photo'}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {profileTab === 'documents' && (
                <section className="ax-card">
                  <div className="ax-card__header">
                    <div className="ax-card__titles">
                      <h3 className="ax-card__title">Employee Documents</h3>
                      <p className="ax-card__subtitle">Upload KYC, offer letters &amp; certificates (max 20 MB per file).</p>
                    </div>
                  </div>
                  <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <form onSubmit={handleUploadDocumentSubmit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap', padding: 14, borderRadius: 10, background: 'var(--ax-surface-subtle, #f8fafc)', border: '1px solid var(--ax-border-subtle, #e2e8f0)' }}>
                      <div className="ax-field" style={{ minWidth: 200 }}>
                        <label className="ax-label" htmlFor="doc_type_sel">Document Type</label>
                        <select id="doc_type_sel" className="ax-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
                          {DOCUMENT_TYPES.map((dt) => (
                            <option key={dt} value={dt}>{dt}</option>
                          ))}
                        </select>
                      </div>
                      <div className="ax-field" style={{ flex: 1, minWidth: 220 }}>
                        <label className="ax-label" htmlFor="doc_file_inp">Document File (Max 20 MB)</label>
                        <input
                          id="doc_file_inp"
                          type="file"
                          className="ax-input"
                          onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                        />
                      </div>
                      <button type="submit" className="ax-btn ax-btn--primary" disabled={uploadingDoc}>
                        {uploadingDoc ? 'Uploading...' : 'Upload Document'}
                      </button>
                    </form>

                    {!profileEmp.upload_documents || profileEmp.upload_documents.length === 0 ? (
                      <TableEmptyState title="No Documents Uploaded" message="Upload an employee document using the form above." />
                    ) : (
                      <div className="ax-table-wrap">
                        <table className="ax-table ax-table--hover">
                          <thead className="ax-table__head">
                            <tr>
                              <th className="ax-table__th" style={{ width: 65 }}>Sr. No.</th>
                              <th className="ax-table__th">Document Type</th>
                              <th className="ax-table__th">File</th>
                              <th className="ax-table__th" style={{ width: 130, textAlign: 'center' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {profileEmp.upload_documents.map((doc, i) => (
                              <tr key={doc.id || i}>
                                <td className="ax-table__td">{i + 1}</td>
                                <td className="ax-table__td" style={{ fontWeight: 600 }}>{doc.document_type}</td>
                                <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                                  {doc.documents ? doc.documents.split('/').pop() : 'Document'}
                                </td>
                                <td className="ax-table__td" style={{ textAlign: 'center' }}>
                                  {doc.document_url ? (
                                    <a
                                      href={doc.document_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ax-btn ax-btn--secondary ax-btn--xs"
                                    >
                                      View / Download
                                    </a>
                                  ) : (
                                    DASH
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {profileTab === 'password' && (
                <section className="ax-card">
                  <div className="ax-card__header">
                    <div className="ax-card__titles">
                      <h3 className="ax-card__title">Change Employee Password</h3>
                      <p className="ax-card__subtitle">Use at least 8 characters with a mix of letters, numbers and symbols.</p>
                    </div>
                  </div>
                  <form onSubmit={handleChangePasswordSubmit} className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 460 }}>
                    <div className="ax-field">
                      <label className="ax-label" htmlFor="cp_old">Old Password</label>
                      <input id="cp_old" type="password" className="ax-input" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
                    </div>
                    <div className="ax-field">
                      <label className="ax-label" htmlFor="cp_new">New Password</label>
                      <input id="cp_new" type="password" className="ax-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                      <div className="ax-strength" aria-hidden="true">
                        <div className="ax-strength__bars">
                          <span className={`ax-strength__bar${pwScore >= 1 ? ' is-weak' : ''}${pwScore >= 3 ? ' is-medium' : ''}${pwScore >= 4 ? ' is-strong' : ''}`} />
                          <span className={`ax-strength__bar${pwScore >= 2 ? ' is-weak' : ''}${pwScore >= 3 ? ' is-medium' : ''}${pwScore >= 4 ? ' is-strong' : ''}`} />
                          <span className={`ax-strength__bar${pwScore >= 3 ? ' is-medium' : ''}${pwScore >= 4 ? ' is-strong' : ''}`} />
                          <span className={`ax-strength__bar${pwScore >= 4 ? ' is-strong' : ''}`} />
                        </div>
                        <span className="ax-strength__label">{STRENGTH_LABELS[pwScore]}</span>
                      </div>
                    </div>
                    <div className="ax-field">
                      <label className="ax-label" htmlFor="cp_conf">Confirm New Password</label>
                      <input id="cp_conf" type="password" className="ax-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </div>
                    <div>
                      <button type="submit" className="ax-btn ax-btn--primary" disabled={savingPassword}>
                        {savingPassword ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {profileTab === 'access' && (
                <section className="ax-card">
                  <div className="ax-card__header">
                    <div className="ax-card__titles">
                      <h3 className="ax-card__title">Role &amp; State Access</h3>
                      <p className="ax-card__subtitle">Manage employee role level, user type and allowed states.</p>
                    </div>
                    <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => openPortalAccessModal(profileEmp)}>
                      Edit Access
                    </button>
                  </div>
                  <div className="ax-card__body">
                    <div className="mp-profile-kv">
                      <div className="mp-profile-kv-item">
                        <div className="mp-profile-kv-label">Role</div>
                        <div className="mp-profile-kv-val">{ROLE_LABELS[profileEmp.role] || `Role ${profileEmp.role}`}</div>
                      </div>
                      <div className="mp-profile-kv-item">
                        <div className="mp-profile-kv-label">User Type (0–5)</div>
                        <div className="mp-profile-kv-val">{USER_TYPE_LABELS[profileEmp.user_type] || `Type ${profileEmp.user_type}`}</div>
                      </div>
                      <div className="mp-profile-kv-item" style={{ gridColumn: '1 / -1' }}>
                        <div className="mp-profile-kv-label">Allowed States</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                          {profileEmp.state_access.length > 0 ? (
                            profileEmp.state_access.map((st) => (
                              <span key={st} style={{ padding: '3px 10px', borderRadius: 999, background: '#eff4fc', color: '#2559bf', fontSize: 12, fontWeight: 700 }}>
                                {formatStateLabel(st)}
                              </span>
                            ))
                          ) : (
                            <span style={{ color: 'var(--ax-text-muted)' }}>No states assigned</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ PORTAL ACCESS MODAL (Endpoint 13) ════════════════ */}
      <Modal
        open={Boolean(accessTarget)}
        onClose={() => setAccessTarget(null)}
        title={`Portal & State Access — ${accessTarget?.name || ''}`}
        subtitle={accessTarget ? `${accessTarget.email} · ${resolveDeptName(accessTarget.department)}` : ''}
        maxWidth={740}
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="ax-field">
                <label className="ax-label" htmlFor="pa_role">Role</label>
                <select id="pa_role" className="ax-select" value={accessRole} onChange={(e) => setAccessRole(e.target.value)}>
                  {Object.entries(ROLE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{k} — {label}</option>
                  ))}
                </select>
              </div>
              <div className="ax-field">
                <label className="ax-label" htmlFor="pa_utype">Portal Access</label>
                <select id="pa_utype" className="ax-select" value={accessUserType} onChange={(e) => setAccessUserType(e.target.value)}>
                  {Object.entries(USER_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{k} — {label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                  State Access <span style={{ color: '#ef4444' }}>*</span> (Select at least one)
                </span>
                <div style={{ display: 'inline-flex', gap: 8 }}>
                  <button
                    type="button"
                    className="ax-btn ax-btn--ghost ax-btn--xs"
                    onClick={() => setAccessStates(stateOptions.map((s) => s.state.toLowerCase()))}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="ax-btn ax-btn--ghost ax-btn--xs"
                    onClick={() => setAccessStates([])}
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="mp-perm-grid">
                {stateOptions.map((st) => {
                  const key = st.state.toLowerCase();
                  const checked = accessStates.includes(key);
                  return (
                    <label key={key} className={`mp-perm-chip ${checked ? 'checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAccessState(key)}
                        style={{ accentColor: '#2559bf' }}
                      />
                      <span>{formatStateLabel(st.state)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ════════════════ PROFILE APPROVAL MODAL (Endpoint 7) ════════════════ */}
      <Modal
        open={Boolean(approvalTarget)}
        onClose={() => setApprovalTarget(null)}
        title={`Profile Approval — ${approvalTarget?.name || ''}`}
        subtitle={approvalTarget ? `${approvalTarget.email} · Staff ID: ${approvalTarget.user_id || DASH}` : ''}
        maxWidth={480}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setApprovalTarget(null)}>
              Cancel
            </button>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => void handleApprovalSubmit()} disabled={savingApproval}>
              {savingApproval ? 'Updating...' : approvalStatus === '1' ? 'Approve Profile' : 'Reject Profile'}
            </button>
          </>
        }
      >
        {approvalTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ax-field">
              <label className="ax-label" htmlFor="appr_status">Approval Action</label>
              <select
                id="appr_status"
                className="ax-select"
                value={approvalStatus}
                onChange={(e) => setApprovalStatus(e.target.value as '1' | '0')}
              >
                <option value="1">Approve (1)</option>
                <option value="0">Reject / Pending (0)</option>
              </select>
            </div>
            <div className="ax-field">
              <label className="ax-label" htmlFor="appr_date">Date of Confirmation</label>
              <input
                id="appr_date"
                type="date"
                className="ax-input"
                value={approvalConfirmDate}
                onChange={(e) => setApprovalConfirmDate(e.target.value)}
                required
              />
            </div>
          </div>
        )}
      </Modal>

      {/* ════════════════ EDIT DEPARTMENT MODAL (Endpoint 16) ════════════════ */}
      <Modal
        open={Boolean(editingDept)}
        onClose={() => setEditingDept(null)}
        title={`Edit Department — ${editingDept?.name || ''}`}
        maxWidth={460}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setEditingDept(null)}>
              Cancel
            </button>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => void handleUpdateDepartment()} disabled={savingDept}>
              {savingDept ? 'Updating...' : 'Update Department'}
            </button>
          </>
        }
      >
        {editingDept && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ax-field">
              <label className="ax-label" htmlFor="edit_dept_name">Department Name (2 to 50 chars)</label>
              <input
                id="edit_dept_name"
                type="text"
                className="ax-input"
                value={editDeptName}
                onChange={(e) => setEditDeptName(e.target.value)}
                required
              />
            </div>
            <div className="ax-field">
              <label className="ax-label" htmlFor="edit_parent_dept">Parent Department (Optional)</label>
              <select
                id="edit_parent_dept"
                className="ax-select"
                value={editParentDept}
                onChange={(e) => setEditParentDept(e.target.value)}
              >
                <option value="">None</option>
                {departments
                  .filter((d) => String(d.id) !== String(editingDept.id))
                  .map((d) => (
                    <option key={d.id} value={String(d.id)}>{d.name}</option>
                  ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default SettingsEmployeeAccess;
