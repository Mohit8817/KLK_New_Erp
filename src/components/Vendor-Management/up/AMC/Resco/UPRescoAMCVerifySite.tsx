import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';
import {
  upRescoAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  formatUpAmcStatusLabel,
  type UpRescoAmcReportRecord,
} from '../../up-services';

/* ───────── Responsive page CSS (Exact Bihar SRT / ULA reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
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
    gap: 8px;
    margin-bottom: 0px;
    flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover {
    border-color: var(--ax-accent, #2563eb);
    color: var(--ax-accent, #2563eb);
  }
  .solar-erp-page .asw-pill-btn.active {
    background: var(--ax-gradient-accent, var(--ax-accent, #2563eb)) !important;
    color: var(--ax-on-accent, #ffffff) !important;
    border-color: transparent !important;
    box-shadow: var(--ax-glow-accent, 0 2px 4px rgba(37, 99, 235, 0.2)) !important;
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
`;

/* ───────── Overlay CSS (modals) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .ax-modal__backdrop {
    position: fixed; inset: 0; background: transparent;
  }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: #ffffff;
    border-radius: 16px; border: 1px solid var(--ax-border, #e2e8f0);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%;
  }
  .ax-modal__header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 24px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
    transition: all 0.15s ease;
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;
const centerCell = { textAlign: 'center', padding: 24 } as const;

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 640,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth, width: '92%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong)' }}>{title}</h3>
            {subtitle && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--ax-text-muted)' }}>{subtitle}</p>}
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            {X_ICON}
          </button>
        </div>
        <div className="ax-modal__body">
          {children}
        </div>
        {footer && <div className="ax-modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/* ── Top KPI Card Component ── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone];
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

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const parseFlexibleDate = (val?: string | null): Date | null => {
  if (!val) return null;
  const s = String(val).trim();
  if (!s || s === '—' || s.toLowerCase() === 'null') return null;
  // Handle DD-MM-YYYY (e.g. 04-11-2026 -> 04 Nov 2026, not 11 Apr)
  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(s);
  if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return isNaN(d.getTime()) ? null : d;
  }
  const ymdMatch = /^(\d{4})[-/](\d{2})[-/](\d{2})/.exec(s);
  if (ymdMatch) {
    const [, yyyy, mm, dd] = ymdMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

const fmtDate = (val?: string | null): string => {
  if (!val) return '—';
  const d = parseFlexibleDate(val);
  if (d) {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return String(val).slice(0, 10);
};

const extractMediaList = (val: unknown): string[] => {
  if (!val) return [];
  let items: unknown[] = [];
  if (Array.isArray(val)) {
    items = val;
  } else if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed || trimmed === '—' || trimmed.toLowerCase() === 'null') return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        items = [trimmed];
      }
    } else {
      items = [trimmed];
    }
  }
  return items
    .map((x) => (x === null || x === undefined ? '' : String(x).trim()))
    .filter((s) => Boolean(s) && s !== '—' && s.toLowerCase() !== 'null');
};

export function UPRescoAMCVerifySite() {
  const [pendingReports, setPendingReports] = useState<UpRescoAmcReportRecord[]>([]);
  const [verifyReports, setVerifyReports] = useState<UpRescoAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Report Wise Bifurcation tabs: 'pending' vs 'approved_rejected'
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');

  // Search input & district filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Action Popup State
  const [selectedSiteForAction, setSelectedSiteForAction] = useState<UpRescoAmcReportRecord | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('1'); // 1=Approved, 2=Rejected, 0=Pending
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Full Details View Modal State
  const [selectedSiteForDetails, setSelectedSiteForDetails] = useState<UpRescoAmcReportRecord | null>(null);

  // Lightbox Photo preview
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Fetch API: GET /up/resco/amc/view-installation
  const fetchInstallations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upRescoAmcAdminService.getViewInstallation();
      setPendingReports(res.pending_reports || []);
      setVerifyReports(res.verify_reports || []);
    } catch (err: any) {
      console.error('Failed to load UP Resco AMC verify installations:', err);
      setErrorMsg(err?.message || 'Failed to fetch AMC verification reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstallations();
  }, [fetchInstallations]);

  // Submit Action Popup
  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiteForAction) return;
    if (actionStatus === '') {
      return setErrorMsg('Please select a valid status.');
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const statusNum = parseInt(actionStatus, 10);
      const res = await upRescoAmcAdminService.verifyStatus(
        selectedSiteForAction.id,
        statusNum,
        actionRemarks.trim() || undefined
      );

      const updatedSite: UpRescoAmcReportRecord = {
        ...selectedSiteForAction,
        verify_status: statusNum,
        verify_remarks: actionRemarks.trim(),
        verify_date: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };

      if (statusNum === 1 || statusNum === 2) {
        setPendingReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setVerifyReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      } else {
        setVerifyReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setPendingReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      }

      if (selectedSiteForDetails && selectedSiteForDetails.id === selectedSiteForAction.id) {
        setSelectedSiteForDetails(updatedSite);
      }

      setSuccessMsg(res?.message || 'Status Updated Successfully');
      setSelectedSiteForAction(null);
      setActionStatus('1');
      setActionRemarks('');
    } catch (err: any) {
      console.error('Action submit error:', err);
      setErrorMsg(err?.message || 'Failed to update AMC verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Distinct districts
  const districtList = useMemo(() => {
    const set = new Set<string>();
    [...pendingReports, ...verifyReports].forEach((r) => {
      const d = (r.district || r.resco?.district || '').trim();
      if (d) set.add(d);
    });
    return Array.from(set).sort();
  }, [pendingReports, verifyReports]);

  // Uniform Resco checklist status decoders & nested field resolvers
  const formatChecklistStatus = (
    val: unknown,
    kind: 'inverter' | 'okBroken' | 'wiring' | 'acdbDcdb',
    fallback = '—'
  ): string => {
    if (val === null || val === undefined || val === '') return fallback;
    const raw = String(val).trim();
    const map: Record<'inverter' | 'okBroken' | 'wiring' | 'acdbDcdb', Record<string, string>> = {
      inverter: { '1': 'Working', '2': 'Non-Working' },
      okBroken: { '1': 'OK', '2': 'Broken' },
      wiring: { '1': 'OK', '2': 'Not OK' },
      acdbDcdb: { '1': 'Working', '2': 'Not Working' },
    };
    return map[kind][raw] || raw;
  };

  const resolveRescoLocation = (r: UpRescoAmcReportRecord) =>
    r.location || r.resco?.location || r.resco?.address || r.address || '—';

  const resolveRescoVendor = (r: UpRescoAmcReportRecord) =>
    r.vendor_name || r.vendors?.name || r.vendor?.name || r.assignment?.vendors?.name || '—';

  const resolveRescoRemarks = (r: UpRescoAmcReportRecord) =>
    r.remarks || r.remark || '—';

  const resolveRescoAmcType = (r: UpRescoAmcReportRecord, fallback = 'Monthly') =>
    formatUpAmcStatusLabel(
      r.amc_type || r.assignment?.amc_type || r.resco?.amc_type || r.amc_status || r.assignment?.status,
      fallback
    );

  // Current active list based on report bifurcation
  const currentList = activeTab === 'pending' ? pendingReports : verifyReports;

  const filteredList = useMemo(() => {
    let list = currentList;
    if (districtFilter !== 'all') {
      list = list.filter((s) => (s.district || s.resco?.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const siteName = (r.site_name || r.resco?.site_name || '').toLowerCase();
      const deptName = (r.dept_name || r.resco?.dept_name || '').toLowerCase();
      const contactPerson = (r.contact_person || r.beneficiary_name || '').toLowerCase();
      const contactNo = String(r.contact_number || r.beneficiary_contact || '').toLowerCase();
      const caNo = String(r.ca_no || r.resco?.ca_no || '').toLowerCase();
      const dist = (r.district || r.resco?.district || '').toLowerCase();
      const loc = resolveRescoLocation(r).toLowerCase();
      const vName = resolveRescoVendor(r).toLowerCase();
      const vRemarks = resolveRescoRemarks(r).toLowerCase();
      const qaRemarks = (r.verify_remarks || '').toLowerCase();
      const idStr = String(r.id);
      return (
        siteName.includes(q) ||
        deptName.includes(q) ||
        contactPerson.includes(q) ||
        contactNo.includes(q) ||
        caNo.includes(q) ||
        dist.includes(q) ||
        loc.includes(q) ||
        vName.includes(q) ||
        vRemarks.includes(q) ||
        qaRemarks.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [currentList, searchQuery, districtFilter]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Export Columns definition (all 35 columns + verified audit fields)
  const exportCols: ExportColumn<UpRescoAmcReportRecord>[] = useMemo(() => {
    const resolveMonth = (r: UpRescoAmcReportRecord) => {
      if (r.month !== undefined && r.month !== null && r.month !== '') return String(r.month);
      if (r.report_month !== undefined && r.report_month !== null && r.report_month !== '') return String(r.report_month);
      const d = parseFlexibleDate(r.amc_date);
      return d ? String(d.getMonth() + 1) : '—';
    };
    const resolveYear = (r: UpRescoAmcReportRecord) => {
      if (r.year !== undefined && r.year !== null && r.year !== '') return String(r.year);
      if (r.report_year !== undefined && r.report_year !== null && r.report_year !== '') return String(r.report_year);
      const d = parseFlexibleDate(r.amc_date);
      return d ? String(d.getFullYear()) : '—';
    };
    const resolveGps = (r: UpRescoAmcReportRecord) =>
      r.gps_location || (r.latitude && r.longitude ? `${r.latitude}, ${r.longitude}` : '—');
    const resolveMediaExport = (val: unknown) => {
      const items = extractMediaList(val);
      return items.length > 0 ? items.map((p) => resolveUpAmcMediaUrl(p, 'resco')).join(', ') : '—';
    };
    const resolveAmcStatus = (r: UpRescoAmcReportRecord) =>
      formatUpAmcStatusLabel(r.amc_status ?? r.amc_type, '—');

    const base: ExportColumn<UpRescoAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r: UpRescoAmcReportRecord, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'AMC Type', accessor: (r: UpRescoAmcReportRecord) => resolveRescoAmcType(r, '—') },
      { header: 'State', accessor: (r: UpRescoAmcReportRecord) => r.state || r.resco?.state || 'UTTAR PRADESH' },
      { header: 'District', accessor: (r: UpRescoAmcReportRecord) => r.district || r.resco?.district || '—' },
      { header: 'Dept Name', accessor: (r: UpRescoAmcReportRecord) => r.dept_name || r.resco?.dept_name || '—' },
      { header: 'Site Name', accessor: (r: UpRescoAmcReportRecord) => r.site_name || r.resco?.site_name || '—' },
      { header: 'Location', accessor: (r: UpRescoAmcReportRecord) => resolveRescoLocation(r) },
      { header: 'CA No', accessor: (r: UpRescoAmcReportRecord) => r.ca_no || r.resco?.ca_no || '—' },
      { header: 'Sanction Load', accessor: (r: UpRescoAmcReportRecord) => r.sanction_load || r.resco?.sanction_load || '—' },
      { header: 'Plant SC', accessor: (r: UpRescoAmcReportRecord) => r.plant_sc || r.resco?.plant_sc || '—' },
      { header: 'Year', accessor: resolveYear },
      { header: 'Month', accessor: resolveMonth },
      { header: 'AMC Date', accessor: (r: UpRescoAmcReportRecord) => fmtDate(r.amc_date) },
      { header: 'Beneficiary Name', accessor: (r: UpRescoAmcReportRecord) => r.beneficiary_name || r.contact_person || '—' },
      { header: 'Beneficiary Contact', accessor: (r: UpRescoAmcReportRecord) => r.beneficiary_contact || r.contact_number || '—' },
      { header: 'GPS Location', accessor: resolveGps },
      { header: 'Before Cleaning Photos', accessor: (r: UpRescoAmcReportRecord) => resolveMediaExport(r.before_cleaning_photos || r.before_cleaning_photo) },
      { header: 'After Cleaning Photos', accessor: (r: UpRescoAmcReportRecord) => resolveMediaExport(r.after_cleaning_photos || r.after_cleaning_photo) },
      { header: 'JMR Report', accessor: (r: UpRescoAmcReportRecord) => resolveMediaExport(r.jmr_report) },
      { header: 'Meter Reading', accessor: (r: UpRescoAmcReportRecord) => r.meter_reading ?? '—' },
      { header: 'Inverter Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.inverter_status, 'inverter') },
      { header: 'Inverter Remarks', accessor: (r: UpRescoAmcReportRecord) => r.inverter_remarks || '—' },
      { header: 'LA Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.la_status, 'okBroken') },
      { header: 'Wiring Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.wiring_status, 'wiring') },
      { header: 'Earthing Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.earthing_status, 'okBroken') },
      { header: 'ACDB Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.acdb_status, 'acdbDcdb') },
      { header: 'DCDB Status', accessor: (r: UpRescoAmcReportRecord) => formatChecklistStatus(r.dcdb_status, 'acdbDcdb') },
      { header: 'RMS Status', accessor: (r: UpRescoAmcReportRecord) => r.rms_status || '—' },
      { header: 'Next Due Date', accessor: (r: UpRescoAmcReportRecord) => fmtDate(r.next_due_date) },
      { header: 'Reminder Notes', accessor: (r: UpRescoAmcReportRecord) => r.reminder_notes || '—' },
      { header: 'Digital Signature', accessor: (r: UpRescoAmcReportRecord) => resolveMediaExport(r.digital_signature) },
      { header: 'Remarks', accessor: (r: UpRescoAmcReportRecord) => resolveRescoRemarks(r) },
      { header: 'Vendor Name', accessor: (r: UpRescoAmcReportRecord) => resolveRescoVendor(r) },
      { header: 'AMC Status', accessor: resolveAmcStatus },
      {
        header: 'Verify Status',
        accessor: (r: UpRescoAmcReportRecord) => {
          const st = Number(r.verify_status);
          return st === 1 ? 'Approved' : st === 2 ? 'Rejected' : 'Pending';
        },
      },
    ];

    if (activeTab === 'approved_rejected') {
      base.push(
        { header: 'Verify By', accessor: (r: UpRescoAmcReportRecord) => r.verify_by || r.verified_by_name || '—' },
        { header: 'Verify Date', accessor: (r: UpRescoAmcReportRecord) => fmtDate(r.verify_date) },
        { header: 'Verify Remarks', accessor: (r: UpRescoAmcReportRecord) => r.verify_remarks || '—' }
      );
    }

    return base;
  }, [activeTab]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_Resco_AMC_Verify_${activeTab}`;
  const fileTitle = `UP Resco AMC Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const out = [
      columns.map((c) => c.header),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      alert('Data copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Data copied to clipboard!');
    }
  };

  const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row, idx) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c, idx)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
    if (!list.length || !columns.length) return;
    const body = list.map((row, idx) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c, idx)))));
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
    </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  // Helper to render image/media cell (supports single string, JSON array, or string[])
  const renderImageThumbnail = (rawSrc?: unknown, label = 'Photo') => {
    const items = extractMediaList(rawSrc);
    if (items.length === 0) {
      return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;
    }

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
        {items.map((imgSrc, i) => {
          const candidates = getUpAmcMediaCandidates(imgSrc, 'resco');
          const fullUrl = candidates[0] || resolveUpAmcMediaUrl(imgSrc, 'resco');
          const isPdf = /\.pdf($|\?)/i.test(imgSrc);

          if (isPdf) {
            return (
              <a
                key={`${imgSrc}-${i}`}
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#2563eb',
                  textDecoration: 'none',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                PDF ↗
              </a>
            );
          }

          return (
            <button
              key={`${imgSrc}-${i}`}
              type="button"
              onClick={() => setLightboxUrl(fullUrl)}
              style={{
                border: '1px solid #cbd5e1',
                borderRadius: 6,
                padding: 2,
                background: '#ffffff',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 40,
                minHeight: 40,
                transition: 'all 0.15s ease',
              }}
              title={`Click to view ${label}${items.length > 1 ? ` ${i + 1}` : ''}`}
            >
              <img
                src={fullUrl}
                alt={label}
                style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                onError={(e) => {
                  const imgEl = e.currentTarget;
                  const nextIdx = Number(imgEl.getAttribute('data-idx') || '0') + 1;
                  if (nextIdx < candidates.length) {
                    imgEl.setAttribute('data-idx', String(nextIdx));
                    imgEl.src = candidates[nextIdx];
                    return;
                  }
                  imgEl.style.display = 'none';
                  const parent = imgEl.parentElement;
                  if (parent && !parent.querySelector('.media-fallback-tag')) {
                    const span = document.createElement('span');
                    span.className = 'media-fallback-tag';
                    span.textContent = 'View ↗';
                    span.style.cssText = 'font-size:10px;font-weight:700;color:#2563eb;padding:2px 4px;';
                    parent.appendChild(span);
                  }
                }}
              />
            </button>
          );
        })}
      </div>
    );
  };

  // Top KPI values
  const totalSiteCount = pendingReports.length + verifyReports.length;
  const installedCount = totalSiteCount;
  const pendingCount = pendingReports.length;
  const approvedCount = verifyReports.filter((s) => Number(s.verify_status) === 1).length;
  const rejectedCount = verifyReports.filter((s) => Number(s.verify_status) === 2).length;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Complated UP Resco Amc Sits"
        subtitle="View Complated UP Resco Site · Report Wise Bifurcation & Quality Audit Verification"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Resco AMC', href: '/vendor-management/up/resco/amc/view-assign-site' },
          { label: 'Verify Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={fetchInstallations}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M23 4v6h-6" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Refresh
            </button>
            <Link
              to="/vendor-management/up/resco/amc/view-assign-site"
              className="ax-btn ax-btn--primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              View Assign Sites
            </Link>
          </div>
        }
      />

      {/* ── Status Feedback Banners ── */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── Top 5 KPI Metric Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          tone="accent"
          label="Total AMC Sites"
          value={totalSiteCount}
          sub="Assigned Rooftop Solar Plants"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Completed Submissions"
          value={installedCount}
          sub="Vendor AMC reports uploaded"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Verify Pending"
          value={pendingCount}
          sub="Awaiting admin QA review"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Verified Approved"
          value={approvedCount}
          sub="QA verified & approved"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          }
          tone="violet"
          label="Verified Rejected"
          value={rejectedCount}
          sub="Requires rework / re-visit"
        />
      </div>

      {/* ── Report Wise Bifurcation Section ── */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', marginBottom: 8 }}>
          Report Wise Bifurcation:
        </div>
        <div className="asw-bifurcation-row">
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('pending');
              pagination.setPage(1);
            }}
          >
            Verification Pending
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
              {pendingReports.length}
            </span>
          </button>
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'approved_rejected' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('approved_rejected');
              pagination.setPage(1);
            }}
          >
            Approved / Rejected Resco Data
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
              {verifyReports.length}
            </span>
          </button>
        </div>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pending' ? 'UP Resco AMC Pending Verification' : 'UP Resco AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} site{filteredList.length === 1 ? '' : 's'} with rooftop solar maintenance checklist & proof images
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="verify_district_filter"
                  className="ax-input ax-input--sm"
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts</option>
                  {districtList.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              )}

              {(searchQuery.trim() !== '' || districtFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search site, CA no, vendor, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 3400 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Dept Name</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Location</th>
                <th className="ax-table__th">CA No</th>
                <th className="ax-table__th">Sanction Load</th>
                <th className="ax-table__th">Plant SC</th>
                <th className="ax-table__th">Year</th>
                <th className="ax-table__th">Month</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Beneficiary Contact</th>
                <th className="ax-table__th">GPS Location</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Before Cleaning Photos</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>After Cleaning Photos</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>JMR Report</th>
                <th className="ax-table__th">Meter Reading</th>
                <th className="ax-table__th">Inverter Status</th>
                <th className="ax-table__th">Inverter Remarks</th>
                <th className="ax-table__th">LA Status</th>
                <th className="ax-table__th">Wiring Status</th>
                <th className="ax-table__th">Earthing Status</th>
                <th className="ax-table__th">ACDB Status</th>
                <th className="ax-table__th">DCDB Status</th>
                <th className="ax-table__th">RMS Status</th>
                <th className="ax-table__th">Next Due Date</th>
                <th className="ax-table__th">Reminder Notes</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Digital Signature</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Verify Status</th>

                {activeTab === 'approved_rejected' && (
                  <>
                    <th className="ax-table__th">Verify By</th>
                    <th className="ax-table__th">Verify Date</th>
                    <th className="ax-table__th">Verify Remarks</th>
                  </>
                )}
                <th className="ax-table__th" style={{ textAlign: 'center', width: activeTab === 'pending' ? 140 : 90 }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 39 : 36} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 39 : 36} style={centerCell}>
                    <TableEmptyState
                      title="No AMC verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpRescoAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
                  const lat = row.latitude;
                  const lng = row.longitude;
                  const gpsDisplay = row.gps_location || (lat && lng ? `${lat}, ${lng}` : '');
                  const hasGps = Boolean(
                    (lat && lng && String(lat) !== '0.0' && String(lng) !== '0.0') ||
                      (gpsDisplay && gpsDisplay !== '0.0, 0.0')
                  );
                  const gpsQuery = lat && lng && String(lat) !== '0.0' ? `${lat},${lng}` : gpsDisplay;
                  const siteName = row.site_name || row.resco?.site_name || '—';
                  const deptName = row.dept_name || row.resco?.dept_name || '—';
                  const location = resolveRescoLocation(row);
                  const caNo = row.ca_no || row.resco?.ca_no;
                  const sanction = row.sanction_load || row.resco?.sanction_load;
                  const parsedAmcDate = parseFlexibleDate(row.amc_date);
                  const yearVal =
                    row.year !== undefined && row.year !== null && row.year !== ''
                      ? row.year
                      : row.report_year !== undefined && row.report_year !== null && row.report_year !== ''
                      ? row.report_year
                      : parsedAmcDate
                      ? parsedAmcDate.getFullYear()
                      : '';
                  const monthVal =
                    row.month !== undefined && row.month !== null && row.month !== ''
                      ? row.month
                      : row.report_month !== undefined && row.report_month !== null && row.report_month !== ''
                      ? row.report_month
                      : parsedAmcDate
                      ? parsedAmcDate.getMonth() + 1
                      : '';
                  const vendorName = resolveRescoVendor(row);
                  const amcStatusLabel = formatUpAmcStatusLabel(
                    row.amc_status ?? row.assignment?.status ?? row.amc_type ?? row.assignment?.amc_type ?? row.resco?.amc_type,
                    '—'
                  );

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

                      {/* 2. AMC Type */}
                      <td className="ax-table__td">
                        <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600 }}>
                          {resolveRescoAmcType(row, 'Monthly')}
                        </span>
                      </td>

                      {/* 3. State */}
                      <td className="ax-table__td">
                        {row.state || row.resco?.state || 'UTTAR PRADESH'}
                      </td>

                      {/* 4. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {row.district || row.resco?.district || '—'}
                      </td>

                      {/* 5. Dept Name */}
                      <td className="ax-table__td">
                        {deptName}
                      </td>

                      {/* 6. Site Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {siteName}
                      </td>

                      {/* 7. Location */}
                      <td className="ax-table__td">
                        {location}
                      </td>

                      {/* 8. CA No */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {caNo || '—'}
                      </td>

                      {/* 9. Sanction Load */}
                      <td className="ax-table__td">
                        {sanction ? `${sanction} kW` : '—'}
                      </td>

                      {/* 10. Plant SC */}
                      <td className="ax-table__td">
                        {row.plant_sc || row.resco?.plant_sc || '—'}
                      </td>

                      {/* 11. Year */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {yearVal || '—'}
                      </td>

                      {/* 12. Month */}
                      <td className="ax-table__td">
                        {monthVal || '—'}
                      </td>

                      {/* 13. AMC Date */}
                      <td className="ax-table__td">
                        {fmtDate(row.amc_date)}
                      </td>

                      {/* 14. Beneficiary Name */}
                      <td className="ax-table__td">
                        {row.beneficiary_name || row.contact_person || '—'}
                      </td>

                      {/* 15. Beneficiary Contact */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {row.beneficiary_contact || row.contact_number || '—'}
                      </td>

                      {/* 16. GPS Location */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {gpsDisplay ? (
                          hasGps ? (
                            <a
                              href={`https://www.google.com/maps?q=${encodeURIComponent(gpsQuery)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                color: '#2563eb',
                                textDecoration: 'none',
                              }}
                              title={`GPS: ${gpsDisplay} (Click to open map)`}
                            >
                              <span>{gpsDisplay}</span>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </a>
                          ) : (
                            gpsDisplay
                          )
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* 17. Before Cleaning Photos */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.before_cleaning_photos || row.before_cleaning_photo, 'Before Cleaning Photos')}
                      </td>

                      {/* 18. After Cleaning Photos */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.after_cleaning_photos || row.after_cleaning_photo, 'After Cleaning Photos')}
                      </td>

                      {/* 19. JMR Report */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.jmr_report, 'JMR Report')}
                      </td>

                      {/* 20. Meter Reading */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {row.meter_reading ?? '—'}
                      </td>

                      {/* 21. Inverter Status */}
                      <td className="ax-table__td">
                        <span
                          className="ax-badge"
                          style={{
                            padding: '2px 8px',
                            fontSize: 11,
                            fontWeight: 600,
                            background: '#f1f5f9',
                            color: '#334155',
                            border: '1px solid #cbd5e1',
                          }}
                        >
                          {formatChecklistStatus(row.inverter_status, 'inverter')}
                        </span>
                      </td>

                      {/* 22. Inverter Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 170, fontSize: 11, lineHeight: 1.3 }}>
                        {row.inverter_remarks || '—'}
                      </td>

                      {/* 23. LA Status */}
                      <td className="ax-table__td">{formatChecklistStatus(row.la_status, 'okBroken')}</td>

                      {/* 24. Wiring Status */}
                      <td className="ax-table__td">{formatChecklistStatus(row.wiring_status, 'wiring')}</td>

                      {/* 25. Earthing Status */}
                      <td className="ax-table__td">{formatChecklistStatus(row.earthing_status, 'okBroken')}</td>

                      {/* 26. ACDB Status */}
                      <td className="ax-table__td">{formatChecklistStatus(row.acdb_status, 'acdbDcdb')}</td>

                      {/* 27. DCDB Status */}
                      <td className="ax-table__td">{formatChecklistStatus(row.dcdb_status, 'acdbDcdb')}</td>

                      {/* 28. RMS Status */}
                      <td className="ax-table__td">{row.rms_status || '—'}</td>

                      {/* 29. Next Due Date */}
                      <td className="ax-table__td">{fmtDate(row.next_due_date)}</td>

                      {/* 30. Reminder Notes */}
                      <td className="ax-table__td" style={{ maxWidth: 180, fontSize: 11, lineHeight: 1.3 }}>
                        {row.reminder_notes || '—'}
                      </td>

                      {/* 31. Digital Signature */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.digital_signature, 'Digital Signature')}
                      </td>

                      {/* 32. Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 170, fontSize: 11, lineHeight: 1.3 }}>
                        {resolveRescoRemarks(row)}
                      </td>

                      {/* 33. Vendor Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {vendorName}
                      </td>

                      {/* 34. AMC Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                          {amcStatusLabel}
                        </span>
                      </td>

                      {/* 35. Verify Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {verifyStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Approved
                          </span>
                        ) : verifyStatus === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Rejected
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Approved/Rejected audit fields */}
                      {activeTab === 'approved_rejected' && (
                        <>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>
                            {row.verify_by || row.verified_by_name || '—'}
                          </td>
                          <td className="ax-table__td">
                            {fmtDate(row.verify_date)}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 180, fontSize: 11, color: row.verify_remarks ? '#b45309' : undefined }}>
                            {row.verify_remarks || '—'}
                          </td>
                        </>
                      )}

                      {/* Action Buttons */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedSiteForDetails(row)}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              padding: '4px 8px',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                            title="View full site details"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          {activeTab === 'pending' && verifyStatus !== 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSiteForAction(row);
                                setActionStatus(String(row.verify_status ?? '1'));
                                setActionRemarks(row.verify_remarks || '');
                              }}
                              className="ax-btn ax-btn--primary ax-btn--sm"
                              style={{
                                padding: '4px 10px',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Verify
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Left Aligned Pagination in Footer ── */}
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

      {/* ── Comprehensive Site Details Modal ── */}
      <Modal
        open={Boolean(selectedSiteForDetails)}
        onClose={() => setSelectedSiteForDetails(null)}
        title="UP Resco AMC Site & Service Details"
        subtitle={
          selectedSiteForDetails
            ? `Site ID: ${selectedSiteForDetails.id} • Building: ${selectedSiteForDetails.site_name || selectedSiteForDetails.resco?.site_name} • District: ${selectedSiteForDetails.district || selectedSiteForDetails.resco?.district}`
            : ''
        }
        maxWidth={860}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedSiteForDetails && activeTab === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    const site = selectedSiteForDetails;
                    setSelectedSiteForDetails(null);
                    setSelectedSiteForAction(site);
                    setActionStatus(String(site.verify_status ?? '1'));
                    setActionRemarks(site.verify_remarks || '');
                  }}
                  className="ax-btn ax-btn--primary"
                  style={{
                    padding: '6px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  Verify This AMC Site
                </button>
              )}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedSiteForDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxHeight: '72vh', overflowY: 'auto', paddingRight: 4 }}>
            {/* Top Status & Overview Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <span style={{ fontSize: 12, color: '#64748b' }}>CA No: </span>
                <strong style={{ fontFamily: 'monospace', fontSize: 13 }}>{selectedSiteForDetails.ca_no || selectedSiteForDetails.resco?.ca_no || '—'}</strong>
                {(selectedSiteForDetails.sanction_load || selectedSiteForDetails.resco?.sanction_load) && (
                  <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                    Sanction: <strong>{selectedSiteForDetails.sanction_load || selectedSiteForDetails.resco?.sanction_load} kW</strong>
                  </span>
                )}
                {selectedSiteForDetails && (
                  <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                    Cycle: <strong>{resolveRescoAmcType(selectedSiteForDetails, 'Monthly')}</strong>
                  </span>
                )}
              </div>
              <div>
                {Number(selectedSiteForDetails.verify_status) === 1 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Approved
                  </span>
                ) : Number(selectedSiteForDetails.verify_status) === 2 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Rejected
                  </span>
                ) : (
                  <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Pending Review
                  </span>
                )}
              </div>
            </div>

            {/* Grid 1: Building & Contact Details */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Site & Entity Details
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>Site Name:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{selectedSiteForDetails.site_name || selectedSiteForDetails.resco?.site_name || '—'}</span>

                  <span style={{ color: '#64748b' }}>Department:</span>
                  <span>{selectedSiteForDetails.dept_name || selectedSiteForDetails.resco?.dept_name || '—'}</span>

                  <span style={{ color: '#64748b' }}>Firm Name:</span>
                  <span>{selectedSiteForDetails.firm_name || selectedSiteForDetails.resco?.firm_name || '—'}</span>

                  <span style={{ color: '#64748b' }}>Contact Person:</span>
                  <span>{selectedSiteForDetails.contact_person || selectedSiteForDetails.beneficiary_name || '—'}</span>

                  <span style={{ color: '#64748b' }}>Contact Number:</span>
                  <span style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                    {selectedSiteForDetails.contact_number || selectedSiteForDetails.beneficiary_contact || '—'}
                  </span>

                  <span style={{ color: '#64748b' }}>Vendor:</span>
                  <span>{resolveRescoVendor(selectedSiteForDetails)}</span>
                </div>
              </div>

              {/* Location Details */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Site Location
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>State:</span>
                  <span style={{ fontWeight: 600 }}>{selectedSiteForDetails.state || selectedSiteForDetails.resco?.state || 'UTTAR PRADESH'}</span>

                  <span style={{ color: '#64748b' }}>District:</span>
                  <span>{selectedSiteForDetails.district || selectedSiteForDetails.resco?.district || '—'}</span>

                  <span style={{ color: '#64748b' }}>Location:</span>
                  <span>{resolveRescoLocation(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>GPS Coords:</span>
                  <div>
                    {(() => {
                      const gpsStr =
                        selectedSiteForDetails.gps_location ||
                        (selectedSiteForDetails.latitude &&
                        selectedSiteForDetails.longitude &&
                        selectedSiteForDetails.latitude !== '0.0'
                          ? `${selectedSiteForDetails.latitude}, ${selectedSiteForDetails.longitude}`
                          : '');
                      return gpsStr && gpsStr !== '0.0, 0.0' ? (
                        <a
                          href={`https://www.google.com/maps?q=${encodeURIComponent(gpsStr)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          {gpsStr} ↗
                        </a>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>Not Recorded</span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Grid 2: Rooftop Hardware & Maintenance Checklist */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                AMC Maintenance Checklist & Parameters
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, fontSize: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Meter Reading</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a', fontFamily: 'monospace' }}>
                    {selectedSiteForDetails.meter_reading ?? '—'}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Inverter Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.inverter_status, 'inverter')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>LA Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.la_status, 'okBroken')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Wiring Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.wiring_status, 'wiring')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Earthing Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.earthing_status, 'okBroken')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>ACDB Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.acdb_status, 'acdbDcdb')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>DCDB Status</div>
                  <div style={{ fontWeight: 600 }}>{formatChecklistStatus(selectedSiteForDetails.dcdb_status, 'acdbDcdb')}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>RMS Status</div>
                  <div style={{ fontWeight: 600 }}>{selectedSiteForDetails.rms_status || '—'}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Next Due Date</div>
                  <div style={{ fontWeight: 600 }}>{fmtDate(selectedSiteForDetails.next_due_date)}</div>
                </div>
              </div>
            </div>

            {/* Grid 3: Photographic Evidence */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                Photographic & Document Evidence
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                {/* Photo 1: Before Cleaning */}
                {(() => {
                  const imgs = extractMediaList(selectedSiteForDetails.before_cleaning_photos || selectedSiteForDetails.before_cleaning_photo);
                  return (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        Before Cleaning Photo{imgs.length > 1 ? `s (${imgs.length})` : ''}
                      </div>
                      {imgs.length > 0 ? (
                        <div style={{ padding: 8, background: '#f1f5f9', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {imgs.map((img, i) => {
                            const candidates = getUpAmcMediaCandidates(img, 'resco');
                            const url = candidates[0] || resolveUpAmcMediaUrl(img, 'resco');
                            return (
                              <div key={`${img}-${i}`} style={{ cursor: 'pointer' }} onClick={() => setLightboxUrl(url)}>
                                <img
                                  src={url}
                                  alt={`Before Cleaning ${i + 1}`}
                                  style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 6 }}
                                  onError={(e) => {
                                    const el = e.currentTarget;
                                    const nextIdx = Number(el.getAttribute('data-idx') || '0') + 1;
                                    if (nextIdx < candidates.length) {
                                      el.setAttribute('data-idx', String(nextIdx));
                                      el.src = candidates[nextIdx];
                                    }
                                  }}
                                />
                              </div>
                            );
                          })}
                          <div style={{ fontSize: 10, color: '#2563eb', fontWeight: 600 }}>Click image to view full size</div>
                        </div>
                      ) : (
                        <div style={{ padding: 30, color: '#94a3b8', fontSize: 12 }}>No Image Available</div>
                      )}
                    </div>
                  );
                })()}

                {/* Photo 2: After Cleaning */}
                {(() => {
                  const imgs = extractMediaList(selectedSiteForDetails.after_cleaning_photos || selectedSiteForDetails.after_cleaning_photo);
                  return (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        After Cleaning Photo{imgs.length > 1 ? `s (${imgs.length})` : ''}
                      </div>
                      {imgs.length > 0 ? (
                        <div style={{ padding: 8, background: '#f1f5f9', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {imgs.map((img, i) => {
                            const candidates = getUpAmcMediaCandidates(img, 'resco');
                            const url = candidates[0] || resolveUpAmcMediaUrl(img, 'resco');
                            return (
                              <div key={`${img}-${i}`} style={{ cursor: 'pointer' }} onClick={() => setLightboxUrl(url)}>
                                <img
                                  src={url}
                                  alt={`After Cleaning ${i + 1}`}
                                  style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 6 }}
                                  onError={(e) => {
                                    const el = e.currentTarget;
                                    const nextIdx = Number(el.getAttribute('data-idx') || '0') + 1;
                                    if (nextIdx < candidates.length) {
                                      el.setAttribute('data-idx', String(nextIdx));
                                      el.src = candidates[nextIdx];
                                    }
                                  }}
                                />
                              </div>
                            );
                          })}
                          <div style={{ fontSize: 10, color: '#2563eb', fontWeight: 600 }}>Click image to view full size</div>
                        </div>
                      ) : (
                        <div style={{ padding: 30, color: '#94a3b8', fontSize: 12 }}>No Image Available</div>
                      )}
                    </div>
                  );
                })()}

                {/* Doc 3: JMR Report */}
                {(() => {
                  const img = extractMediaList(selectedSiteForDetails.jmr_report)[0];
                  const candidates = img ? getUpAmcMediaCandidates(img, 'resco') : [];
                  const url = candidates[0] || (img ? resolveUpAmcMediaUrl(img, 'resco') : '');
                  const isPdf = img ? /\.pdf($|\?)/i.test(img) : false;
                  return (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        JMR Report Document
                      </div>
                      {img ? (
                        <div
                          style={{ padding: 8, cursor: 'pointer', background: '#f1f5f9' }}
                          onClick={() => setLightboxUrl(url)}
                        >
                          {isPdf ? (
                            <div style={{ height: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                              </svg>
                              <span style={{ fontSize: 11, fontWeight: 700, color: '#2563eb' }}>Preview PDF Document</span>
                            </div>
                          ) : (
                            <img
                              src={url}
                              alt="JMR Report"
                              style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }}
                              onError={(e) => {
                                const el = e.currentTarget;
                                const nextIdx = Number(el.getAttribute('data-idx') || '0') + 1;
                                if (nextIdx < candidates.length) {
                                  el.setAttribute('data-idx', String(nextIdx));
                                  el.src = candidates[nextIdx];
                                }
                              }}
                            />
                          )}
                          <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>Click to preview</div>
                        </div>
                      ) : (
                        <div style={{ padding: 30, color: '#94a3b8', fontSize: 12 }}>No Document Available</div>
                      )}
                    </div>
                  );
                })()}

                {/* Photo 4: Digital Signature */}
                {(() => {
                  const img = extractMediaList(selectedSiteForDetails.digital_signature)[0];
                  const candidates = img ? getUpAmcMediaCandidates(img, 'resco') : [];
                  const url = candidates[0] || (img ? resolveUpAmcMediaUrl(img, 'resco') : '');
                  return (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        Authorized Signature
                      </div>
                      {img ? (
                        <div
                          style={{ padding: 8, cursor: 'pointer', background: '#f1f5f9' }}
                          onClick={() => setLightboxUrl(url)}
                        >
                          <img
                            src={url}
                            alt="Signature"
                            style={{ width: '100%', height: 120, objectFit: 'contain', borderRadius: 6, background: '#fff' }}
                            onError={(e) => {
                              const el = e.currentTarget;
                              const nextIdx = Number(el.getAttribute('data-idx') || '0') + 1;
                              if (nextIdx < candidates.length) {
                                el.setAttribute('data-idx', String(nextIdx));
                                el.src = candidates[nextIdx];
                              }
                            }}
                          />
                          <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>Click to view full image</div>
                        </div>
                      ) : (
                        <div style={{ padding: 30, color: '#94a3b8', fontSize: 12 }}>No Signature Available</div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Grid 4: Remarks & Audit Log */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Remarks & Audit Log
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 8, fontSize: 12 }}>
                <span style={{ color: '#64748b' }}>Vendor Remarks:</span>
                <span style={{ color: '#0f172a' }}>{resolveRescoRemarks(selectedSiteForDetails)}</span>

                <span style={{ color: '#64748b' }}>Inverter Remarks:</span>
                <span>{selectedSiteForDetails.inverter_remarks || '—'}</span>

                <span style={{ color: '#64748b' }}>QA Verified By:</span>
                <span>{selectedSiteForDetails.verify_by || '—'}</span>

                <span style={{ color: '#64748b' }}>QA Verified Date:</span>
                <span>{fmtDate(selectedSiteForDetails.verify_date)}</span>

                <span style={{ color: '#64748b' }}>QA Review Remarks:</span>
                <span style={{ fontWeight: 600, color: selectedSiteForDetails.verify_remarks ? '#b45309' : '#64748b' }}>
                  {selectedSiteForDetails.verify_remarks || '—'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Action Popup Modal: Verify Status ── */}
      <Modal
        open={Boolean(selectedSiteForAction)}
        onClose={() => {
          if (!submittingAction) setSelectedSiteForAction(null);
        }}
        title="Verify AMC Site Report"
        subtitle={
          selectedSiteForAction
            ? `Site: ${selectedSiteForAction.site_name || selectedSiteForAction.resco?.site_name} • District: ${selectedSiteForAction.district || selectedSiteForAction.resco?.district} • ID: ${selectedSiteForAction.id}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForAction(null)}
              disabled={submittingAction}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleActionSubmit}
              disabled={submittingAction}
              style={{ padding: '6px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Submit Status
            </button>
          </>
        }
      >
        <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={actionStatus}
              onChange={(e) => setActionStatus(e.target.value)}
              required
              className="ax-select"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Approved</option>
              <option value="2">Rejected</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Remarks
            </label>
            <textarea
              rows={3}
              value={actionRemarks}
              onChange={(e) => setActionRemarks(e.target.value)}
              placeholder="Enter audit remarks or rejection reasons..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Image Lightbox Modal ── */}
      <Modal
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        title="AMC Document / Photo Preview"
        maxWidth={740}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            {lightboxUrl && (
              <a
                href={lightboxUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ax-btn ax-btn--primary"
                style={{ padding: '6px 14px', fontSize: 13, textDecoration: 'none' }}
              >
                Open Original ↗
              </a>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setLightboxUrl(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {lightboxUrl && (
          <div style={{ textAlign: 'center', padding: 8 }}>
            {/\.(pdf)($|\?)/i.test(lightboxUrl) ? (
              <iframe
                src={lightboxUrl}
                title="PDF Preview"
                style={{ width: '100%', height: '65vh', border: 'none', borderRadius: 8 }}
              />
            ) : (
              <img
                src={lightboxUrl}
                alt="AMC preview"
                style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 8 }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default UPRescoAMCVerifySite;
