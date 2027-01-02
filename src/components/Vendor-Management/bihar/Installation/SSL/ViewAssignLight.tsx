import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  TableExportToolbar,
  SearchInput,
  Pagination,
  TableEmptyState,
  KpiSkeleton,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';
import { BIHAR_DISTRICTS, type BiharSSLAssignRecord } from '../../bihar-types';

type Row = BiharSSLAssignRecord;
type AssignState = 'accepted' | 'approved' | 'pending';
type FilterKey = 'all' | AssignState;

const DASH = '-';
const txt = (v: unknown) => (v === null || v === undefined || v === '' ? DASH : String(v));

const parsePanchayat = (v: unknown): string => {
  if (!v) return '';
  if (Array.isArray(v)) return v.filter(Boolean).join(', ');
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s) return '';
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) return parsed.filter(Boolean).join(', ');
      return String(parsed);
    } catch {
      return s.replace(/[\[\]"']/g, '').trim();
    }
  }
  return String(v);
};

const assignState = (r: Row): AssignState => {
  const s = Number(r.status);
  return s === 2 ? 'accepted' : s === 1 ? 'approved' : 'pending';
};
const stateLabel = (s: AssignState) => (s === 'accepted' ? 'Accepted' : s === 'approved' ? 'Approved' : 'Pending');

/* Status colours: Accepted = blue, Approved = green, Pending = amber */
const STATE_BADGE: Record<AssignState, { color: string; bg: string; border: string }> = {
  accepted: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.25)' },
  approved: { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.25)' },
  pending: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.25)' },
};

function StatusBadge({ state }: { state: AssignState }) {
  const b = STATE_BADGE[state];
  return (
    <span
      className="ax-badge"
      style={{
        padding: '3px 8px', fontSize: 11, fontWeight: 700, color: b.color, background: b.bg,
        border: `1px solid ${b.border}`, borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: b.color }} />
      {stateLabel(state)}
    </span>
  );
}

const fmtDate = (val?: string | null): string => {
  if (!val || val === '-') return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    /* ignore */
  }
  return String(val).slice(0, 10);
};

/* ───────── Responsive page CSS (Exact Assam SWP View Assign reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  .solar-erp-page .asw-status-filter {
    width: 140px;
    height: 32px;
    font-size: var(--ax-text-xs);
  }
  .solar-erp-page .asw-district-filter {
    width: 150px;
    height: 32px;
    font-size: var(--ax-text-xs);
  }
  .solar-erp-page .asw-assign-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 640px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .solar-erp-page .asw-cards-row .ax-card { padding: 11px 12px !important; }
  }
  @media (max-width: 340px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
  }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto; min-width: 0; margin-left: auto; display: flex; align-items: center;
    justify-content: flex-end; flex-wrap: nowrap; gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 200px; max-width: 240px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; max-width: 100%; }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display); font-size: var(--ax-text-md); line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .asw-status-filter,
    .solar-erp-page .ax-card__actions .asw-district-filter,
    .solar-erp-page .ax-card__actions .asw-assign-btn { flex: 1 1 100%; width: 100%; max-width: 100%; min-height: 36px; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
    .solar-erp-page .ax-table-wrap { max-width: 100%; }
    .solar-erp-page .ax-table th,
    .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
    .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 11px; height: 28px; padding: 0 6px !important; }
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
  .ax-modal__backdrop { position: fixed; inset: 0; background: transparent; }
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
  .ax-modal__close:hover { background: var(--ax-surface-hover, #e2e8f0); color: var(--ax-text-strong, #0f172a); }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .asw-modal-summary-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px; margin-bottom: 16px; background: #f8fafc; padding: 12px; border-radius: 8px;
  }
  @media (max-width: 640px) {
    .ax-modal { padding: 10px; align-items: flex-end; }
    .ax-modal__dialog {
      width: 100% !important; max-width: 100% !important;
      max-height: 92vh !important; border-radius: 14px;
    }
    .ax-modal__header { padding: 14px 16px; }
    .ax-modal__body { padding: 14px 16px; max-height: calc(92vh - 115px); }
    .ax-modal__footer { padding: 12px 16px; flex-wrap: wrap; }
    .asw-modal-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 380px) {
    .asw-modal-summary-grid { grid-template-columns: 1fr; }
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
  open, onClose, title, subtitle, children, footer, maxWidth = 780,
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
        <div className="ax-modal__body">{children}</div>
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
  icon, tone, label, value, sub,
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
            width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

/* ── In-Row Media File Thumbnail Component ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }

  const url = resolveBiharMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={() => onClick(url)}
      title="Click to preview file"
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 44, height: 44, borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc',
        cursor: 'pointer', overflow: 'hidden', position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = '#2563eb';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
    >
      {isImage ? (
        <img
          src={url}
          alt="Thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
            if (e.currentTarget.parentElement) {
              const span = document.createElement('span');
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = '#2563eb';
              e.currentTarget.parentElement.appendChild(span);
            }
          }}
        />
      ) : isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : isHeic ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#8b5cf6', lineHeight: 1 }}>HEIC</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#2563eb', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function BiharSSLInstallationViewAssignLight() {
  const [records, setRecords] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [kpis, setKpis] = useState({ total_assigned: 0, complete: 0, pending: 0 });

  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<FilterKey>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  const [selectedRecord, setSelectedRecord] = useState<Row | null>(null);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setErrorMsg('');
    biharAdminService
      .getViewAssignSsl()
      .then((res: any) => {
        const rawList =
          res?.data?.assignedsite ||
          res?.data?.assigned_site ||
          res?.data?.assignments ||
          res?.data?.assigned ||
          res?.data?.list ||
          (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);

        const list: Row[] = Array.isArray(rawList)
          ? rawList.map((r: any, idx: number) => {
              const vendorName =
                r.vendors?.name ||
                r.vendors?.company ||
                r.vendor_name ||
                (typeof r.vendor === 'string' && isNaN(Number(r.vendor)) ? r.vendor : '') ||
                (r.vendor ? `Vendor #${r.vendor}` : 'Vendor');

              const volVal = r.volume ? String(r.volume).trim() : '1';
              const volumeStr = volVal.toLowerCase().startsWith('volume') ? volVal : `Volume ${volVal}`;

              const stNum =
                typeof r.status === 'number'
                  ? r.status
                  : r.status === 'Accepted' || r.status === '2'
                  ? 2
                  : r.status === 'Approved' || r.status === '1'
                  ? 1
                  : 0;

              return {
                id: Number(r.id || idx + 1),
                vendor: vendorName,
                vendor_id: r.vendors?.vendor_id || r.vendor || '',
                vendor_firm: r.vendors?.firm || r.vendors?.company || '',
                vendor_contact: r.vendors?.contact || '',
                company_id: r.company_id || '',
                state: r.state ? String(r.state).charAt(0).toUpperCase() + String(r.state).slice(1).toLowerCase() : 'Bihar',
                volume: volumeStr,
                district: r.district || '-',
                block: r.block || '-',
                panchayat: parsePanchayat(r.panchayat) || '-',
                assign_date: r.sdate || r.assign_date || r.created_at || '-',
                deadline_date: r.ldate || r.deadline_date || r.end_date || '-',
                site_count: Number(r.sitecount ?? r.site_count ?? r.light_count ?? 1),
                data_match: r.data_match || (r.match_material === 1 ? 'Match' : r.match_material === 0 ? 'Mismatch' : (r.data_match ?? 'Match')),
                unique_id_file: r.uid_file || r.unique_id_file || r.unique_file || r.module_file || null,
                battery_no_file: r.battery_no_file || r.battery_serial_file || r.battery_file || null,
                sim_no_file: r.sim_no_file || r.sim_file || null,
                panel_no_file: r.panel_no_file || r.panel_file || null,
                imei_no_file: r.imei_no_file || r.imei_file || r.luminary_file || null,
                remarks: r.remarks || r.remark || '-',
                status: (stNum === 2 ? 2 : stNum === 1 ? 1 : 0) as 0 | 1 | 2,
              };
            })
          : [];

        setRecords(list);

        const d = res?.data || {};
        const summary = d.summary || res?.summary || {};

        const total = Number(d.totalsite ?? summary.total_assigned ?? d.total_assigned ?? list.reduce((acc, r) => acc + r.site_count, 0));
        const comp = Number(d.complete ?? summary.complete ?? list.filter((r) => r.status === 2).length);
        const pend = Number(d.pendingsite ?? d.pending ?? summary.pending ?? Math.max(0, total - comp));

        setKpis({ total_assigned: total, complete: comp, pending: pend });
      })
      .catch((err: any) => {
        console.warn('Failed to load assigned SSL lights:', err);
        setErrorMsg(err?.message || 'Failed to connect to SSL view-assign API.');
        setRecords([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  useEffect(() => {
    if (!successMsg) return;
    const t = window.setTimeout(() => setSuccessMsg(''), 4000);
    return () => window.clearTimeout(t);
  }, [successMsg]);

  const handleApprove = async (id: number) => {
    setApprovingId(id);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await biharAdminService.approveSslAssign(id);
      setSuccessMsg(`Light Assignment #${id} approved successfully!`);
      handleRefresh();
    } catch (err: any) {
      console.error(`Approval failed for #${id}:`, err);
      setErrorMsg(err?.message || `Failed to approve assignment #${id}.`);
    } finally {
      setApprovingId(null);
    }
  };

  const availableDistricts = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.district && r.district !== '-') set.add(r.district.trim());
    });
    BIHAR_DISTRICTS.forEach((d) => set.add(d));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'all' && assignState(r) !== statusFilter) return false;
      if (districtFilter !== 'all' && r.district.trim().toLowerCase() !== districtFilter.trim().toLowerCase()) return false;
      if (!q) return true;
      return [r.vendor, r.state, r.volume, r.district, r.block, r.panchayat, r.remarks].some((v) =>
        String(v ?? '').toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter, districtFilter]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const hasFilters = search.trim() !== '' || districtFilter !== 'all' || statusFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setDistrictFilter('all');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  const exportCols: ExportColumn<Row>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor },
      { header: 'State', accessor: (r) => r.state },
      { header: 'Volume', accessor: (r) => r.volume },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Block', accessor: (r) => r.block },
      { header: 'Panchayat', accessor: (r) => r.panchayat },
      { header: 'Assign Date', accessor: (r) => fmtDate(r.assign_date) },
      { header: 'Deadline Date', accessor: (r) => fmtDate(r.deadline_date) },
      { header: 'Site Count', accessor: (r) => r.site_count },
      { header: 'Data Match', accessor: (r) => r.data_match },
      { header: "Unique ID's File", accessor: (r) => r.unique_id_file || '-' },
      { header: 'Battery No. File', accessor: (r) => r.battery_no_file || '-' },
      { header: 'Sim No. File', accessor: (r) => r.sim_no_file || '-' },
      { header: 'Panel No. File', accessor: (r) => r.panel_no_file || '-' },
      { header: 'IMEI No. File', accessor: (r) => r.imei_no_file || '-' },
      { header: 'Remarks', accessor: (r) => r.remarks || DASH },
      { header: 'Status', accessor: (r) => stateLabel(assignState(r)) },
    ],
    []
  );

  const handleCopy = () => copyTableDataToClipboard(filtered, exportCols);
  const handleCsv = () => exportDataToCSV('Bihar_SSL_View_Assign_Light', filtered, exportCols);
  const handleExcel = () => exportDataToExcel('Bihar_SSL_View_Assign_Light', filtered, exportCols);
  const handlePdf = () => printTableData('View Bihar SSL Installation', filtered, exportCols);

  const colCount = 19;
  const tabCount = (k: FilterKey) => (k === 'all' ? records.length : records.filter((a) => assignState(a) === k).length);
  const num = (v: unknown) => Number(v ?? 0).toLocaleString('en-IN');

  const detailFiles = selectedRecord
    ? [
        { title: "Unique ID's File", fn: selectedRecord.unique_id_file },
        { title: 'Battery No. File', fn: selectedRecord.battery_no_file },
        { title: 'Sim No. File', fn: selectedRecord.sim_no_file },
        { title: 'Panel No. File', fn: selectedRecord.panel_no_file },
        { title: 'IMEI No. File', fn: selectedRecord.imei_no_file },
      ].filter((f) => !!f.fn)
    : [];

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Bihar SSL Installation"
        subtitle="Manage assigned vendor work orders, view light allocations, and authorize dispatches"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: 'View Bihar SSL Installation', href: '/vendor-management/bihar/ssl/installation/view-assign' },
        ]}
      />

      {/* ── Status Feedback Banners ── */}
      {errorMsg && !loading && (
        <div
          style={{
            padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
              }
              tone="accent"
              label="Total Lights"
              value={num(kpis.total_assigned)}
              sub={`Assignment batches: ${records.length}`}
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              }
              tone="cyan"
              label="Assigned Lights"
              value={num(kpis.total_assigned)}
              sub="Dispatched to registered vendors"
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              tone="emerald"
              label="Completed Installation"
              value={num(kpis.complete)}
              sub="Lights executed by field partners"
            />
            <KpiCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              }
              tone="amber"
              label="Pending Installation"
              value={num(kpis.pending)}
              sub="Awaiting field completion"
            />
          </>
        )}
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Bihar SSL Installation</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{records.length}</span> allocations
              {' '}· Approved <b className="ax-num">{tabCount('approved')}</b> · Accepted <b className="ax-num">{tabCount('accepted')}</b> · Pending <b className="ax-num">{tabCount('pending')}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="assign_status_filter"
                className="ax-input ax-input--sm asw-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as FilterKey);
                  setCurrentPage(1);
                }}
                aria-label="Filter by approval status"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending (0)</option>
                <option value="approved">Approved (1)</option>
                <option value="accepted">Accepted (2)</option>
              </select>

              <select
                className="ax-input ax-input--sm asw-district-filter"
                aria-label="Filter by district"
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Districts</option>
                {availableDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              {hasFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={clearFilters}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <Link
                to="/vendor-management/bihar/ssl/installation/assign"
                className="ax-btn ax-btn--primary ax-btn--sm asw-assign-btn"
              >
                + Assign New Installation
              </Link>
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setCurrentPage(1);
                }}
                placeholder="Search vendor, block, district..."
                size="sm"
                ariaLabel="Search assignments"
              />
              <TableExportToolbar onCopy={handleCopy} onExportCSV={handleCsv} onExportExcel={handleExcel} onExportPDF={handlePdf} />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1800 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Volume</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Panchayat</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">Deadline Date</th>
                <th className="ax-table__th">Site Count</th>
                <th className="ax-table__th">Data Match</th>
                <th className="ax-table__th">Unique ID's File</th>
                <th className="ax-table__th">Battery No. File</th>
                <th className="ax-table__th">Sim No. File</th>
                <th className="ax-table__th">Panel No. File</th>
                <th className="ax-table__th">IMEI No. File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading ? (
                <tr>
                  <td colSpan={colCount} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading assignment records...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={colCount} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No assigned SSL sites found"
                      message={hasFilters ? 'No assignments match your search. Try clearing the search term.' : 'No SSL assignments have been created yet.'}
                      onClear={hasFilters ? clearFilters : undefined}
                      clearLabel="Clear filters"
                    />
                  </td>
                </tr>
              ) : (
                paged.map((row, idx) => {
                  const srNo = (currentPage - 1) * pageSize + idx + 1;
                  const st = assignState(row);
                  const isPending = st === 'pending';
                  const isAccepted = st === 'accepted';
                  const isMismatch = String(row.data_match).toLowerCase().includes('mis');

                  return (
                    <tr key={row.id ?? idx}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{row.vendor}</td>
                      <td className="ax-table__td">{row.state?.toUpperCase() || 'BIHAR'}</td>
                      <td className="ax-table__td">{row.volume}</td>
                      <td className="ax-table__td">{row.district}</td>
                      <td className="ax-table__td">{row.block}</td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.panchayat}</td>
                      <td className="ax-table__td">{fmtDate(row.assign_date)}</td>
                      <td className="ax-table__td">{fmtDate(row.deadline_date)}</td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(row)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb', border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                          }}
                          title="Click to view allocation details"
                        >
                          {row.site_count} Light{row.site_count === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td">
                        <span
                          className="ax-badge"
                          style={{
                            padding: '3px 8px', fontSize: 11, fontWeight: 700, borderRadius: 6,
                            color: isMismatch ? '#d97706' : '#16a34a',
                            background: isMismatch ? 'rgba(217, 119, 6, 0.1)' : 'rgba(22, 163, 74, 0.1)',
                            border: `1px solid ${isMismatch ? 'rgba(217, 119, 6, 0.25)' : 'rgba(22, 163, 74, 0.25)'}`,
                          }}
                        >
                          {row.data_match || 'Match'}
                        </span>
                      </td>
                      <td className="ax-table__td"><MediaFileThumbnail file={row.unique_id_file} onClick={setLightboxUrl} /></td>
                      <td className="ax-table__td"><MediaFileThumbnail file={row.battery_no_file} onClick={setLightboxUrl} /></td>
                      <td className="ax-table__td"><MediaFileThumbnail file={row.sim_no_file} onClick={setLightboxUrl} /></td>
                      <td className="ax-table__td"><MediaFileThumbnail file={row.panel_no_file} onClick={setLightboxUrl} /></td>
                      <td className="ax-table__td"><MediaFileThumbnail file={row.imei_no_file} onClick={setLightboxUrl} /></td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {txt(row.remarks)}
                      </td>
                      <td className="ax-table__td">
                        <StatusBadge state={st} />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {isPending && (
                            <button
                              type="button"
                              onClick={() => handleApprove(row.id)}
                              disabled={approvingId === row.id}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6,
                                background: '#10b981', color: '#ffffff', border: 'none', fontSize: 11, fontWeight: 700,
                                cursor: approvingId === row.id ? 'not-allowed' : 'pointer',
                                opacity: approvingId === row.id ? 0.7 : 1,
                              }}
                            >
                              {approvingId === row.id ? (
                                <>
                                  <span className="ax-spinner" style={{ width: 10, height: 10 }} />
                                  Approving...
                                </>
                              ) : (
                                'Approve'
                              )}
                            </button>
                          )}

                          {isAccepted ? (
                            <button
                              type="button"
                              disabled
                              title="Accepted by Vendor (Locked for editing)"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                                background: '#f1f5f9', color: '#94a3b8', border: '1px solid #cbd5e1',
                                fontSize: 11, fontWeight: 600, cursor: 'not-allowed',
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <Link
                              to={`/vendor-management/bihar/ssl/installation/assign?id=${row.id}`}
                              title="Edit Assignment"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                                background: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', border: '1px solid rgba(37, 99, 235, 0.2)',
                                fontSize: 11, fontWeight: 600, textDecoration: 'none', cursor: 'pointer',
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                              Edit
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedRecord(row)}
                            style={{
                              padding: '4px 8px', borderRadius: 6, background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)', color: 'var(--ax-text-strong)',
                              fontSize: 11, fontWeight: 600, cursor: 'pointer',
                            }}
                          >
                            Details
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

        {/* ── Left Aligned Pagination in Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={filtered.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Modal Dialog: SSL Assignment Details ── */}
      <Modal
        open={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={`Assigned Lights: ${selectedRecord?.vendor || ''}`}
        subtitle={
          selectedRecord
            ? `Batch ID #${selectedRecord.id} • ${selectedRecord.panchayat}, ${selectedRecord.block}, ${selectedRecord.district} • Total: ${selectedRecord.site_count} Light(s)`
            : undefined
        }
        maxWidth={780}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={() => setSelectedRecord(null)}
            style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Close
          </button>
        }
      >
        {selectedRecord && (
          <div>
            <div className="asw-modal-summary-grid">
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Vendor</span>
                <strong style={{ fontSize: 13 }}>{selectedRecord.vendor || 'N/A'}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Deadline Date</span>
                <strong style={{ fontSize: 13 }}>{fmtDate(selectedRecord.deadline_date)}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Status</span>
                <strong style={{ fontSize: 13, color: STATE_BADGE[assignState(selectedRecord)].color }}>
                  {stateLabel(assignState(selectedRecord))}
                </strong>
              </div>
            </div>

            <div className="ax-table-wrap" style={{ maxHeight: 380, overflowY: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12 }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Volume</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Block</th>
                    <th className="ax-table__th">Panchayat</th>
                    <th className="ax-table__th">Assign Date</th>
                    <th className="ax-table__th">Data Match</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="ax-table__td" style={{ fontWeight: 600 }}>{selectedRecord.volume}</td>
                    <td className="ax-table__td">{selectedRecord.district}</td>
                    <td className="ax-table__td">{selectedRecord.block}</td>
                    <td className="ax-table__td">{selectedRecord.panchayat}</td>
                    <td className="ax-table__td">{fmtDate(selectedRecord.assign_date)}</td>
                    <td className="ax-table__td">{selectedRecord.data_match}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 11, color: '#64748b', display: 'block', marginBottom: 6 }}>Remarks</span>
              <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid var(--ax-border, #e2e8f0)', fontSize: 12 }}>
                {txt(selectedRecord.remarks)}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <span style={{ fontSize: 11, color: '#64748b', display: 'block', marginBottom: 6 }}>Attached Files</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {detailFiles.length === 0 ? (
                  <span style={{ fontSize: 12, color: '#64748b' }}>No files uploaded</span>
                ) : (
                  detailFiles.map((f) => (
                    <button
                      key={f.title}
                      type="button"
                      className="ax-btn ax-btn--secondary ax-btn--xs"
                      onClick={() => setLightboxUrl(resolveBiharMediaUrl(f.fn as string))}
                      style={{ fontSize: 11.5 }}
                    >
                      {f.title}: {(f.fn as string).split('/').pop()}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Document / File Lightbox Preview Modal ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff', borderRadius: 12, maxWidth: '90vw', maxHeight: '90vh', overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Assignment Document Preview</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none',
                    padding: '4px 10px', borderRadius: 6, border: '1px solid #bfdbfe', background: '#eff6ff',
                  }}
                >
                  Open Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#64748b', lineHeight: 1 }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a',
                minWidth: 'min(260px, 100%)', minHeight: 240, maxHeight: '80vh', overflow: 'auto',
              }}
            >
              {/\.(pdf)($|\?)/i.test(lightboxUrl) ? (
                <iframe
                  src={lightboxUrl}
                  title="PDF Preview"
                  style={{ width: '80vw', height: '75vh', border: 'none', borderRadius: 6, background: '#fff' }}
                />
              ) : /\.(heic|docx?|xlsx?)($|\?)/i.test(lightboxUrl) ? (
                <div style={{ textAlign: 'center', color: '#fff', padding: 24 }}>
                  <p style={{ fontSize: 14, marginBottom: 12 }}>Direct preview not supported for this file format in browser.</p>
                  <a
                    href={lightboxUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{ display: 'inline-block', padding: '8px 16px', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}
                  >
                    Download / Open File
                  </a>
                </div>
              ) : (
                <img
                  src={lightboxUrl}
                  alt="Document Preview"
                  style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 6 }}
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BiharSSLInstallationViewAssignLight;