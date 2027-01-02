import { useState, useMemo, useEffect, useRef, useCallback, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  KpiSkeleton,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService, resolveBiharMediaUrl, getBiharMediaCandidates } from '../../bihar-services/biharAdminService';

const DASH = '-';

export interface BiharSSLClaimItem {
  id: number;
  company_id: string;
  vendor_id: string;
  state: string;
  vendor_name: string;
  claim_raised_date: string;
  site_count: number;
  claim_invoice: string;
  claim_invoice_url: string;
  claim_amount: string;
  claim_amount_num: number;
  claim_update_date: string;
  claim_approved_remarks: string;
  payment_status: 'Pending' | 'Paid' | 'Partially Paid';
  payment_status_code: 0 | 1 | 2;
  payment_date: string;
  payment_amount: string;
  payment_amount_num: number;
  payment_remark: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

const parseMoney = (v: unknown): number => {
  if (v === null || v === undefined || v === '') return 0;
  const n = Number(String(v).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const normalizePaymentStatus = (raw: unknown): { label: 'Pending' | 'Paid' | 'Partially Paid'; code: 0 | 1 | 2 } => {
  if (raw === 1 || raw === '1') return { label: 'Paid', code: 1 };
  if (raw === 2 || raw === '2') return { label: 'Partially Paid', code: 2 };
  if (raw === 0 || raw === '0' || raw === null || raw === undefined || raw === '') return { label: 'Pending', code: 0 };
  const l = String(raw).trim().toLowerCase();
  if (l.includes('partial')) return { label: 'Partially Paid', code: 2 };
  if (l.includes('paid') || l.includes('done') || l.includes('complete')) return { label: 'Paid', code: 1 };
  return { label: 'Pending', code: 0 };
};

const paymentTone = (s: BiharSSLClaimItem['payment_status']): 'success' | 'info' | 'warning' =>
  s === 'Paid' ? 'success' : s === 'Partially Paid' ? 'info' : 'warning';

const todayYmd = () => new Date().toISOString().slice(0, 10);

const cleanText = (v: unknown): string => {
  if (v === null || v === undefined) return DASH;
  const s = String(v).trim();
  if (!s || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined') return DASH;
  return s;
};

const formatMoney = (v: unknown): string => {
  if (v === null || v === undefined || v === '') return DASH;
  const str = String(v).trim();
  const n = Number(str.replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(n)) return str;
  return `₹ ${n.toLocaleString('en-IN')}`;
};

const formatDateVal = (v: unknown): string => {
  const s = cleanText(v);
  if (s === DASH) return DASH;
  const dmyMatch = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  const d = new Date(s.includes(' ') && !s.includes('T') ? s.replace(' ', 'T') : s);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return s.slice(0, 10);
};

const isFileReference = (val: string): boolean => {
  if (!val || val === DASH) return false;
  return /\.(jpe?g|png|webp|gif|bmp|svg|pdf)($|\?)/i.test(val) || val.includes('/');
};

type FilterKey = 'all' | BiharSSLClaimItem['status'];

const statusTone = (s: BiharSSLClaimItem['status']): 'success' | 'danger' | 'warning' =>
  s === 'Approved' ? 'success' : s === 'Rejected' ? 'danger' : 'warning';

/* ───────── Responsive page CSS ───────── */
const PAGE_CSS = `
  .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }
  .solar-erp-page img, .solar-erp-page .ax-card img { border-radius: 0 !important; }
  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle { max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none; }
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
    .solar-erp-page .ax-card__actions { width: 100%; justify-content: stretch; margin-left: 0; }
    .solar-erp-page .ax-card__actions .ax-cluster { width: 100%; flex-wrap: wrap !important; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; max-width: 100%; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
    .solar-erp-page .ax-table-wrap { max-width: 100%; }
    .solar-erp-page .ax-table th,
    .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
    .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
  }
  @media (max-width: 640px) {
    .solar-erp-page .ax-dash-grid { gap: 10px !important; }
    .solar-erp-page .ax-dash-grid .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-dash-grid .ax-col--3 .ax-card { padding: 11px 12px !important; }
  }
  @media (max-width: 340px) {
    .solar-erp-page .ax-dash-grid .ax-col--3 { grid-column: span 12; }
  }

  /* Modal Styles */
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 20px;
  }
  .ax-modal__backdrop { position: fixed; inset: 0; background: transparent; }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: #ffffff; border-radius: 16px;
    border: 1px solid var(--ax-border, #e2e8f0); box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%;
  }
  .ax-modal__header {
    padding: 16px 20px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc); display: flex; align-items: center; justify-content: space-between;
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%; border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; color: var(--ax-text-muted, #64748b);
  }
  .ax-modal__body { padding: 0; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    padding: 14px 20px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc); display: flex; align-items: center; justify-content: space-between;
  }
  .bssl-detail-grid {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; font-size: 12px;
    background: var(--ax-surface-subtle, #f8fafc); border: 1px solid var(--ax-border, #e2e8f0);
    padding: 14px; border-radius: 8px;
  }
  @media (max-width: 640px) {
    .ax-modal { padding: 10px; align-items: flex-end; }
    .ax-modal__dialog { width: 100% !important; max-width: 100% !important; max-height: 92vh !important; border-radius: 14px; }
    .ax-modal__header { padding: 14px 16px; }
    .ax-modal__body { max-height: calc(92vh - 115px); }
    .ax-modal__footer { padding: 12px 16px; flex-wrap: wrap; gap: 8px; }
  }
  @media (max-width: 520px) {
    .bssl-detail-grid { grid-template-columns: 1fr; padding: 12px; }
  }

  /* Image thumbnails */
  .solar-erp-page .kswp-thumb {
    display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0;
    border: 1px solid var(--ax-border, #e2e8f0); background: var(--ax-surface-subtle, #f8fafc);
    overflow: hidden; cursor: pointer; transition: transform 0.15s ease;
  }
  .solar-erp-page .kswp-thumb:hover { transform: scale(1.08); }
  .solar-erp-page .kswp-thumb img { width: 100%; height: 100%; object-fit: cover; }

  /* Row Action Dropdown */
  .bssl-action-menu {
    position: fixed; z-index: 9500; min-width: 170px;
    background: #ffffff; border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 10px; box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.2), 0 4px 10px -4px rgba(15, 23, 42, 0.1);
    padding: 5px; display: flex; flex-direction: column; gap: 2px;
  }
  .bssl-action-menu__item {
    display: flex; align-items: center; gap: 8px; width: 100%;
    padding: 8px 10px; border: 0; border-radius: 6px; background: transparent;
    color: var(--ax-text-strong, #0f172a); font-size: 12.5px; font-weight: 500;
    text-align: left; text-decoration: none; cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease;
  }
  .bssl-action-menu__item:hover:not(:disabled) {
    background: var(--ax-surface-subtle, #f1f5f9);
    color: var(--ax-accent, #2563eb);
  }
  .bssl-action-menu__item:disabled { opacity: 0.6; cursor: not-allowed; }
  .bssl-action-menu__item svg { width: 14px; height: 14px; flex-shrink: 0; }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;

/* ───────── KPI card ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)' },
};

const svgIcon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const ICONS = {
  doc: svgIcon(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 15l2 2 4-4" /></>),
  check: svgIcon(<><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4L12 14.01l-3-3" /></>),
  shield: svgIcon(<><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>),
  clock: svgIcon(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  cross: svgIcon(<><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6" /><path d="M15 9l-6 6" /></>),
  coin: svgIcon(<><circle cx="12" cy="12" r="9" /><path d="M9 8h6" /><path d="M9 12h6" /><path d="M10 8c4 0 4 4 0 4l4 4" /></>),
};
type IconKey = keyof typeof ICONS;

function KpiCard({ icon, tone, label, value, sub }: { icon: ReactNode; tone: KpiTone; label: string; value: ReactNode; sub?: string }) {
  const t = TONE[tone];
  return (
    <div className="ax-card ax-col--3" style={{ padding: '14px 18px', borderRadius: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 16, height: 16 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

function Modal({
  open, onClose, labelledBy, title, subtitle, children, footer, dialogStyle,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  dialogStyle?: CSSProperties;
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
    <div className="ax-modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={dialogRef} className="ax-modal__dialog" style={dialogStyle}>
        <div className="ax-modal__header">
          <div>
            <h2 className="ax-modal__title" id={labelledBy} style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{title}</h2>
            {subtitle && <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{subtitle}</div>}
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">{X_ICON}</button>
        </div>
        <div className="ax-modal__body">{children}</div>
        {footer && <div className="ax-modal__footer" style={{ justifyContent: 'flex-end', gap: 8 }}>{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

const REFRESH_ICON = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
    <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
  </svg>
);

function InvoiceThumbnail({
  rawPath,
  label,
  onOpen,
}: {
  rawPath?: string | null;
  label: string;
  onOpen: (url: string, title: string, isPdf: boolean) => void;
}) {
  const clean = String(rawPath || '').trim();
  const candidates = useMemo(() => getBiharMediaCandidates(clean), [clean]);
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setIndex(0);
    setBroken(false);
  }, [clean]);

  if (!clean || clean === DASH) {
    return <span style={{ color: 'var(--ax-text-muted)' }}>{DASH}</span>;
  }

  if (!isFileReference(clean) || candidates.length === 0) {
    return (
      <span style={{ fontFamily: 'var(--ax-font-mono, monospace)', fontWeight: 600, color: 'var(--ax-accent)' }}>
        {clean}
      </span>
    );
  }

  const currentSrc = candidates[index] || '';
  const isPdf = /\.pdf($|\?)/i.test(clean);

  if (isPdf) {
    return (
      <button
        type="button"
        className="ax-btn ax-btn--secondary ax-btn--xs"
        title={`View ${label}`}
        onClick={() => onOpen(currentSrc, label, true)}
      >
        PDF
      </button>
    );
  }

  const handleError = () => {
    if (index + 1 < candidates.length) {
      setIndex((prev) => prev + 1);
    } else {
      setBroken(true);
    }
  };

  return (
    <button
      type="button"
      className="kswp-thumb"
      title={`View ${label}`}
      onClick={() => onOpen(currentSrc, label, false)}
    >
      {broken ? (
        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--ax-accent)' }}>INV</span>
      ) : (
        <img src={currentSrc} alt={label} onError={handleError} />
      )}
    </button>
  );
}

const TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Approved', label: 'Approved' },
  { key: 'Rejected', label: 'Rejected' },
];

export function BiharSSLInstallationClaimRequest() {
  const [claims, setClaims] = useState<BiharSSLClaimItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterKey>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const loadGenRef = useRef(0);

  // Details & Invoice lightbox modals
  const [detailItem, setDetailItem] = useState<BiharSSLClaimItem | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string; isPdf: boolean } | null>(null);

  // Action dropdown portal state
  const [openMenu, setOpenMenu] = useState<{ row: BiharSSLClaimItem; top: number; left: number } | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  // Verify Claim modal state
  const [verifyItem, setVerifyItem] = useState<BiharSSLClaimItem | null>(null);
  const [verifyChoice, setVerifyChoice] = useState<'2' | '3'>('2'); // 2 = Approved, 3 = Rejected
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [verifySubmitting, setVerifySubmitting] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Payment Done modal state
  const [payItem, setPayItem] = useState<BiharSSLClaimItem | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(todayYmd());
  const [payRemarks, setPayRemarks] = useState('');
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    if (!successMsg) return;
    const t = window.setTimeout(() => setSuccessMsg(''), 4500);
    return () => window.clearTimeout(t);
  }, [successMsg]);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [openMenu]);

  const loadClaims = useCallback(() => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    Promise.all([
      biharAdminService.getViewSslClaims(),
      biharAdminService.getSslAssignMaster().catch(() => null),
    ])
      .then(([res, masterRes]: [any, any]) => {
        if (gen !== loadGenRef.current) return;
        const vendorMap: Record<string, string> = {};
        const addVendors = (vList: any) => {
          if (!Array.isArray(vList)) return;
          vList.forEach((v: any) => {
            const idKey = cleanText(v?.id ?? v?.vendor_id);
            const nameVal = cleanText(v?.name ?? v?.vendor_name ?? v?.firm ?? v?.firm_name ?? v?.company);
            if (idKey !== DASH && nameVal !== DASH) vendorMap[idKey] = nameVal;
          });
        };
        addVendors(masterRes?.vendors || masterRes?.data?.vendors || (Array.isArray(masterRes?.data) ? masterRes.data : Array.isArray(masterRes) ? masterRes : []));
        addVendors(res?.data?.vendors || res?.vendors);

        const raw =
          res?.data?.claimrequest ||
          res?.claimrequest ||
          res?.data?.claims ||
          res?.claims ||
          res?.data?.list ||
          res?.data ||
          (Array.isArray(res) ? res : []);

        const list: BiharSSLClaimItem[] = Array.isArray(raw)
          ? raw.map((r: any, idx: number) => {
              const statusCode = Number(r.claim_status ?? r.status ?? 0);
              const statusStr = String(r.claim_status ?? r.status ?? '').toLowerCase();
              const finalStatus: 'Approved' | 'Pending' | 'Rejected' =
                statusCode === 2 || statusStr.includes('approv') || r.status === 1
                  ? 'Approved'
                  : statusCode === 3 || statusStr.includes('reject')
                  ? 'Rejected'
                  : 'Pending';

              const vendorIdRaw = cleanText(r.vendor_id ?? r.vendor);
              const vendorNameFromItem = cleanText(
                r.vendor_name ??
                  (typeof r.vendors === 'object' ? r.vendors?.name || r.vendors?.company : '') ??
                  (typeof r.vendor === 'object' ? r.vendor?.name || r.vendor?.company : typeof r.vendor === 'string' && isNaN(Number(r.vendor)) ? r.vendor : '')
              );
              const resolvedVendor =
                vendorNameFromItem !== DASH
                  ? vendorNameFromItem
                  : vendorIdRaw !== DASH && vendorMap[vendorIdRaw]
                  ? vendorMap[vendorIdRaw]
                  : vendorIdRaw !== DASH
                  ? `Vendor #${vendorIdRaw}`
                  : 'Vendor';

              const rawState = cleanText(r.state);
              const stateFormatted =
                rawState === DASH ? 'Bihar' : rawState.charAt(0).toUpperCase() + rawState.slice(1).toLowerCase();

              const rawInvoice = String(r.claim_invoice ?? r.invoice ?? '').trim();
              const payNorm = normalizePaymentStatus(r.payment_status ?? r.pay_status);
              const claimAmtNum = parseMoney(r.claim_amount ?? r.amount);
              const payAmtNum = parseMoney(r.payment_amount ?? r.pay_amount ?? r.paid_amount);

              const rawSiteCount = r.claim_site_count ?? r.site_count ?? r.sitecount ?? 0;

              return {
                id: Number(r.id ?? idx + 1),
                company_id: cleanText(r.company_id ?? r.site_code),
                vendor_id: vendorIdRaw,
                state: stateFormatted,
                vendor_name: resolvedVendor,
                claim_raised_date: formatDateVal(r.claim_raised_date ?? r.claim_date ?? r.created_at),
                site_count: Number(rawSiteCount) || 0,
                claim_invoice: rawInvoice || DASH,
                claim_invoice_url: resolveBiharMediaUrl(rawInvoice),
                claim_amount: formatMoney(r.claim_amount ?? r.amount),
                claim_amount_num: claimAmtNum,
                claim_update_date: formatDateVal(r.claim_update_date ?? r.updated_at),
                claim_approved_remarks: cleanText(r.claim_approved_remarks ?? r.verify_remarks ?? r.remarks),
                payment_status: payNorm.label,
                payment_status_code: payNorm.code,
                payment_date: formatDateVal(r.payment_date ?? r.pay_date),
                payment_amount: formatMoney(r.payment_amount ?? r.pay_amount ?? r.paid_amount),
                payment_amount_num: payAmtNum,
                payment_remark: cleanText(r.payment_remark ?? r.pay_remarks),
                status: finalStatus,
              };
            })
          : [];

        setClaims(list);
      })
      .catch((err: any) => {
        if (gen !== loadGenRef.current) return;
        console.warn('Failed to load SSL claims:', err);
        setErrorMsg(err?.message || 'Failed to connect to SSL view-claim API.');
        setClaims([]);
      })
      .finally(() => {
        if (gen === loadGenRef.current) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleToggleMenu = (e: React.MouseEvent<HTMLButtonElement>, row: BiharSSLClaimItem) => {
    e.stopPropagation();
    if (openMenu?.row.id === row.id) {
      setOpenMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 178;
    const menuHeight = 132;
    const openUp = rect.bottom + menuHeight > window.innerHeight - 12 && rect.top > menuHeight;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    const top = openUp ? rect.top - menuHeight - 4 : rect.bottom + 4;
    setOpenMenu({ row, top, left });
  };

  const handleDownloadClaim = async (row: BiharSSLClaimItem) => {
    setOpenMenu(null);
    setDownloadingId(row.id);
    setErrorMsg('');
    try {
      const res = await biharAdminService.downloadSslClaimPdf(row.id);
      if (!res.success) {
        setErrorMsg(res.message || `Failed to download claim PDF for Claim #${row.id}.`);
      } else {
        setSuccessMsg(`Claim PDF downloaded for Claim #${row.id}.`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to download claim PDF for Claim #${row.id}.`);
    } finally {
      setDownloadingId(null);
    }
  };

  const openVerifyModal = (row: BiharSSLClaimItem) => {
    setOpenMenu(null);
    setVerifyItem(row);
    setVerifyChoice('2');
    setVerifyRemarks('');
    setVerifyError('');
  };

  const handleVerifySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!verifyItem) return;
    setVerifyError('');
    setVerifySubmitting(true);
    const statusCode = Number(verifyChoice); // 2 = Approved, 3 = Rejected
    const nextLabel: 'Approved' | 'Rejected' = statusCode === 2 ? 'Approved' : 'Rejected';
    const rem = verifyRemarks.trim();
    try {
      await biharAdminService.updateSslClaimStatus({
        id: verifyItem.id,
        status: statusCode,
        claim_status: statusCode,
        remarks: rem,
        verify_remarks: rem,
        claim_approved_remarks: rem,
      });
      setClaims((prev) =>
        prev.map((c) =>
          c.id === verifyItem.id
            ? {
                ...c,
                status: nextLabel,
                claim_approved_remarks: rem || c.claim_approved_remarks,
                claim_update_date: formatDateVal(todayYmd()),
              }
            : c
        )
      );
      setSuccessMsg(`Claim #${verifyItem.id} (${verifyItem.vendor_name}) marked as ${nextLabel}!`);
      setVerifyItem(null);
      setVerifyRemarks('');
      loadClaims();
    } catch (err: any) {
      setVerifyError(err?.message || 'Failed to verify claim.');
    } finally {
      setVerifySubmitting(false);
    }
  };

  const openPaymentModal = (row: BiharSSLClaimItem) => {
    setOpenMenu(null);
    const balance = Math.max(0, row.claim_amount_num - row.payment_amount_num);
    setPayItem(row);
    setPayAmount(balance > 0 ? String(balance) : row.claim_amount_num > 0 ? String(row.claim_amount_num) : '');
    setPayDate(todayYmd());
    setPayRemarks('');
    setPayError('');
  };

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!payItem) return;
    setPayError('');
    const amt = parseFloat(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setPayError('Please enter a valid payment amount greater than 0.');
      return;
    }
    setPaySubmitting(true);
    const rem = payRemarks.trim() || `Payment Done ₹ ${amt.toLocaleString('en-IN')}`;
    try {
      await biharAdminService.updateSslPaymentStatus({
        update_id: payItem.id,
        id: payItem.id,
        payment_date: payDate,
        date: payDate,
        payment_amount: amt,
        amount: amt,
        payment_remarks: rem,
        remarks: rem,
      });
      const newPaid = payItem.payment_amount_num + amt;
      const isFullyPaid = payItem.claim_amount_num <= 0 || newPaid >= payItem.claim_amount_num;
      setClaims((prev) =>
        prev.map((c) =>
          c.id === payItem.id
            ? {
                ...c,
                payment_amount_num: newPaid,
                payment_amount: formatMoney(newPaid),
                payment_date: formatDateVal(payDate),
                payment_remark: rem,
                payment_status: isFullyPaid ? 'Paid' : 'Partially Paid',
                payment_status_code: isFullyPaid ? 1 : 2,
              }
            : c
        )
      );
      setSuccessMsg(`Payment of ₹ ${amt.toLocaleString('en-IN')} recorded for Claim #${payItem.id}!`);
      setPayItem(null);
      loadClaims();
    } catch (err: any) {
      setPayError(err?.message || 'Failed to update payment status.');
    } finally {
      setPaySubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return claims.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return [
        r.company_id,
        r.vendor_name,
        r.vendor_id,
        r.state,
        r.claim_invoice,
        r.status,
        r.claim_amount,
        r.payment_status,
        String(r.site_count),
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [claims, search, statusFilter]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const hasFilters = !!search;
  const clearFilters = () => {
    setSearch('');
    setCurrentPage(1);
  };

  const openInvoicePreview = (url: string, title: string, isPdf: boolean) => {
    setLightbox({ url, title, isPdf });
  };

  const exportCols: ExportColumn<BiharSSLClaimItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Company ID', accessor: (r) => r.company_id },
      { header: 'State', accessor: (r) => r.state },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name },
      { header: 'Claim Raised Date', accessor: (r) => r.claim_raised_date },
      { header: 'Site Count', accessor: (r) => r.site_count },
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice_url || r.claim_invoice },
      { header: 'Claim Amount', accessor: (r) => r.claim_amount },
      { header: 'Claim Update Date', accessor: (r) => r.claim_update_date },
      { header: 'Payment Status', accessor: (r) => r.payment_status },
      { header: 'Payment Amount', accessor: (r) => r.payment_amount },
      { header: 'Status', accessor: (r) => r.status },
    ],
    []
  );

  const handleCopy = () => copyTableDataToClipboard(filtered, exportCols);
  const handleCsv = () => exportDataToCSV('Bihar_SSL_Claim_Request', filtered, exportCols);
  const handleExcel = () => exportDataToExcel('Bihar_SSL_Claim_Request', filtered, exportCols);
  const handlePdf = () => printTableData('View Bihar SSL Claim Request', filtered, exportCols);

  const colCount = 12;
  const tabCount = (k: FilterKey) => (k === 'all' ? claims.length : claims.filter((c) => c.status === k).length);

  const kpiCards: { label: string; value: number; tone: KpiTone; icon: IconKey; sub: string }[] = [
    { label: 'Total Claims', value: claims.length, tone: 'accent', icon: 'doc', sub: 'claim requests raised' },
    { label: 'Claim Approved', value: tabCount('Approved'), tone: 'emerald', icon: 'check', sub: 'approved claims' },
    { label: 'Claim Pending', value: tabCount('Pending'), tone: 'amber', icon: 'clock', sub: 'awaiting decision' },
    { label: 'Claim Rejected', value: tabCount('Rejected'), tone: 'cyan', icon: 'cross', sub: 'rejected claims' },
  ];

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="View Bihar SSL Claim Request"
        subtitle="Review claim requests raised by vendors for Bihar SSL installations"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: 'View Bihar SSL Claim Request' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadClaims} disabled={loading}>
              {REFRESH_ICON}
              <span className="ax-btn__label">Refresh</span>
            </button>
          </div>
        }
      />

      {successMsg && (
        <div className="ax-alert ax-alert--success" role="status" style={{ marginBottom: 16 }}>
          <div className="ax-alert__content">{successMsg}</div>
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setSuccessMsg('')}>✕</button>
        </div>
      )}

      {errorMsg && !loading && (
        <div className="ax-alert ax-alert--danger" role="alert" style={{ marginBottom: 16 }}>
          <div className="ax-alert__content">{errorMsg}</div>
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setErrorMsg('')}>✕</button>
        </div>
      )}

      <div className="ax-dash-grid">
        {/* ── KPI Row ── */}
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          kpiCards.map((k) => (
            <KpiCard key={k.label} tone={k.tone} label={k.label} value={k.value.toLocaleString('en-IN')} sub={k.sub} icon={ICONS[k.icon]} />
          ))
        )}

        {/* ── Filter Tabs ── */}
        <div className="ax-col--12">
          <div className="ax-cluster" role="tablist" aria-label="Claim status tabs" style={{ gap: 'var(--ax-space-2)' }}>
            {TABS.map((t) => {
              const active = t.key === statusFilter;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`ax-btn ax-btn--sm ${active ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                  onClick={() => {
                    setStatusFilter(t.key);
                    setCurrentPage(1);
                  }}
                >
                  <span className="ax-btn__label">{t.label} ({loading ? '...' : tabCount(t.key)})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Main Table Card ── */}
        <section className="ax-card ax-col--12" role="region" aria-label="Bihar SSL claim requests">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">View Bihar SSL Claim Request</h2>
              <p className="ax-card__subtitle">
                <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{claims.length}</span> claim records
              </p>
            </div>

            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                {hasFilters && (
                  <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={clearFilters} style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}>
                    Reset
                  </button>
                )}
                <SearchInput
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setCurrentPage(1);
                  }}
                  placeholder="Search vendor, invoice, amount..."
                  size="sm"
                  ariaLabel="Search claims"
                />
                <TableExportToolbar onCopy={handleCopy} onExportCSV={handleCsv} onExportExcel={handleExcel} onExportPDF={handlePdf} />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
              <caption className="ax-visually-hidden">Bihar SSL claim requests</caption>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Company ID</th>
                  <th className="ax-table__th" scope="col">State</th>
                  <th className="ax-table__th" scope="col">Vendor Name</th>
                  <th className="ax-table__th" scope="col">Claim Raised Date</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Site Count</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Claim Invoice</th>
                  <th className="ax-table__th" scope="col">Claim Amount</th>
                  <th className="ax-table__th" scope="col">Claim Update Date</th>
                  <th className="ax-table__th" scope="col">Payment Status</th>
                  <th className="ax-table__th" scope="col">Status</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading && (
                  <tr>
                    <td colSpan={colCount} style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--ax-text-muted)' }}>
                      <span className="ax-spinner" style={{ width: 20, height: 20, marginRight: 8, verticalAlign: 'middle' }} />
                      Loading Bihar SSL claims from server...
                    </td>
                  </tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={colCount} style={{ padding: 0 }}>
                      <TableEmptyState
                        title="No claim requests found"
                        message={hasFilters ? 'No claims match your search. Try clearing the search term.' : 'No claim requests found under this category.'}
                        onClear={hasFilters ? clearFilters : undefined}
                        clearLabel="Clear filters"
                      />
                    </td>
                  </tr>
                )}
                {!loading &&
                  paged.map((r, idx) => {
                    const srNo = (currentPage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={r.id ?? idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{srNo}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono, monospace)', fontWeight: 600, color: 'var(--ax-accent)' }}>{r.company_id}</td>
                        <td className="ax-table__td">{r.state}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.vendor_name}</td>
                        <td className="ax-table__td">{r.claim_raised_date}</td>
                        <td className="ax-table__td ax-num" style={{ textAlign: 'center', fontWeight: 600 }}>{r.site_count.toLocaleString('en-IN')}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <InvoiceThumbnail
                            rawPath={r.claim_invoice}
                            label={`Claim #${r.id} - ${r.vendor_name} Invoice`}
                            onOpen={openInvoicePreview}
                          />
                        </td>
                        <td className="ax-table__td ax-num" style={{ fontWeight: 600 }}>{r.claim_amount}</td>
                        <td className="ax-table__td">{r.claim_update_date}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${paymentTone(r.payment_status)}`}>
                            <span className="ax-badge__dot" />
                            {r.payment_status}
                          </span>
                        </td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${statusTone(r.status)}`}>
                            <span className="ax-badge__dot" />
                            {r.status}
                          </span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--sm"
                              aria-haspopup="menu"
                              aria-expanded={openMenu?.row.id === r.id}
                              onClick={(e) => handleToggleMenu(e, r)}
                              disabled={downloadingId === r.id}
                            >
                              {downloadingId === r.id ? 'Downloading...' : 'Action ▾'}
                            </button>

                            {r.status === 'Pending' && (
                              <button
                                type="button"
                                className="ax-btn ax-btn--primary ax-btn--sm"
                                onClick={() => openVerifyModal(r)}
                              >
                                Verify Claim
                              </button>
                            )}

                            {r.status === 'Approved' && r.payment_status !== 'Paid' && (
                              <button
                                type="button"
                                className="ax-btn ax-btn--sm"
                                style={{
                                  background: '#10b981',
                                  borderColor: '#10b981',
                                  color: '#ffffff',
                                }}
                                onClick={() => openPaymentModal(r)}
                              >
                                Payment Done
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer">
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={filtered.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </div>
        </section>
      </div>

      {/* ── Modal: Claim Details ── */}
      <Modal
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        labelledBy="bssl-claim-detail-title"
        title="Claim Details"
        subtitle={detailItem ? `Vendor: ${detailItem.vendor_name} · Company ID: ${detailItem.company_id}` : undefined}
        dialogStyle={{ maxWidth: 640 }}
        footer={
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setDetailItem(null)}>
            Close
          </button>
        }
      >
        {detailItem && (
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="bssl-detail-grid">
              <div><b>Company ID:</b> {detailItem.company_id}</div>
              <div><b>State:</b> {detailItem.state}</div>
              <div><b>Vendor:</b> {detailItem.vendor_name}{detailItem.vendor_id !== DASH ? ` (ID: ${detailItem.vendor_id})` : ''}</div>
              <div><b>Site Count:</b> {detailItem.site_count.toLocaleString('en-IN')}</div>
              <div><b>Claim Amount:</b> {detailItem.claim_amount}</div>
              <div><b>Claim Raised Date:</b> {detailItem.claim_raised_date}</div>
              <div><b>Claim Update Date:</b> {detailItem.claim_update_date}</div>
              <div>
                <b>Claim Status:</b>{' '}
                <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${statusTone(detailItem.status)}`}>
                  <span className="ax-badge__dot" />
                  {detailItem.status}
                </span>
              </div>
              <div>
                <b>Payment Status:</b>{' '}
                <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${paymentTone(detailItem.payment_status)}`}>
                  <span className="ax-badge__dot" />
                  {detailItem.payment_status}
                </span>
              </div>
              <div><b>Payment Amount:</b> {detailItem.payment_amount}</div>
              <div><b>Payment Date:</b> {detailItem.payment_date}</div>
              <div><b>Payment Remark:</b> {detailItem.payment_remark}</div>
              {detailItem.claim_approved_remarks !== DASH && (
                <div style={{ gridColumn: '1 / -1' }}><b>Claim Remarks:</b> {detailItem.claim_approved_remarks}</div>
              )}
            </div>

            {detailItem.claim_invoice !== DASH && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, padding: '10px 14px', borderRadius: 8, border: '1px solid var(--ax-border, #e2e8f0)', background: '#fff', fontSize: 12 }}>
                <div>
                  <b>Claim Invoice:</b>{' '}
                  <span style={{ color: 'var(--ax-text-muted)', wordBreak: 'break-all' }}>{detailItem.claim_invoice}</span>
                </div>
                {detailItem.claim_invoice_url && (
                  <button
                    type="button"
                    className="ax-btn ax-btn--primary ax-btn--xs"
                    onClick={() =>
                      openInvoicePreview(
                        detailItem.claim_invoice_url,
                        `Claim #${detailItem.id} - ${detailItem.vendor_name} Invoice`,
                        /\.pdf($|\?)/i.test(detailItem.claim_invoice)
                      )
                    }
                  >
                    Preview Invoice
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Portal: Action Dropdown Menu ── */}
      {openMenu &&
        createPortal(
          <div
            className="bssl-action-menu"
            role="menu"
            style={{ top: openMenu.top, left: openMenu.left }}
            onClick={(e) => e.stopPropagation()}
          >
            <Link
              to={`/vendor-management/bihar/ssl/installation/claim-detail/${encodeURIComponent(String(openMenu.row.id))}`}
              className="bssl-action-menu__item"
              role="menuitem"
              onClick={() => setOpenMenu(null)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              View Light
            </Link>
            <button
              type="button"
              className="bssl-action-menu__item"
              role="menuitem"
              disabled={downloadingId === openMenu.row.id}
              onClick={() => void handleDownloadClaim(openMenu.row)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {downloadingId === openMenu.row.id ? 'Downloading...' : 'Download Claim'}
            </button>
            <button
              type="button"
              className="bssl-action-menu__item"
              role="menuitem"
              onClick={() => {
                const row = openMenu.row;
                setOpenMenu(null);
                setDetailItem(row);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="14" y2="17" />
              </svg>
              View Details
            </button>
          </div>,
          document.body
        )}

      {/* ── Modal: Verify Claim ── */}
      <Modal
        open={!!verifyItem}
        onClose={() => !verifySubmitting && setVerifyItem(null)}
        labelledBy="bssl-verify-claim-title"
        title="Verify Claim"
        subtitle={verifyItem ? `Claim #${verifyItem.id} · ${verifyItem.vendor_name} · ${verifyItem.claim_amount}` : undefined}
        dialogStyle={{ maxWidth: 480 }}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setVerifyItem(null)} disabled={verifySubmitting}>
              Cancel
            </button>
            <button type="submit" form="bssl-verify-claim-form" className="ax-btn ax-btn--primary ax-btn--sm" disabled={verifySubmitting}>
              {verifySubmitting ? 'Saving...' : 'Submit Verification'}
            </button>
          </>
        }
      >
        <form id="bssl-verify-claim-form" onSubmit={handleVerifySubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {verifyError && (
            <div className="ax-alert ax-alert--danger" role="alert" style={{ padding: '8px 12px', fontSize: 12.5 }}>
              {verifyError}
            </div>
          )}
          {verifyItem && (
            <div className="bssl-detail-grid">
              <div><b>Vendor:</b> {verifyItem.vendor_name}</div>
              <div><b>Site Count:</b> {verifyItem.site_count.toLocaleString('en-IN')}</div>
              <div><b>Claim Amount:</b> {verifyItem.claim_amount}</div>
              <div><b>Raised Date:</b> {verifyItem.claim_raised_date}</div>
            </div>
          )}
          <div>
            <label htmlFor="bssl-verify-status" style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Decision <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <select
              id="bssl-verify-status"
              className="ax-input ax-input--sm"
              style={{ width: '100%' }}
              value={verifyChoice}
              onChange={(e) => setVerifyChoice(e.target.value as '2' | '3')}
              required
            >
              <option value="2">Approve Claim</option>
              <option value="3">Reject Claim</option>
            </select>
          </div>
          <div>
            <label htmlFor="bssl-verify-remarks" style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Remarks
            </label>
            <textarea
              id="bssl-verify-remarks"
              className="ax-input"
              rows={3}
              style={{ width: '100%', padding: 10, fontSize: 13 }}
              placeholder="Enter verification remarks..."
              value={verifyRemarks}
              onChange={(e) => setVerifyRemarks(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* ── Modal: Payment Done ── */}
      <Modal
        open={!!payItem}
        onClose={() => !paySubmitting && setPayItem(null)}
        labelledBy="bssl-pay-claim-title"
        title="Mark Payment Done"
        subtitle={payItem ? `Claim #${payItem.id} · ${payItem.vendor_name} · Claim Amount: ${payItem.claim_amount}` : undefined}
        dialogStyle={{ maxWidth: 480 }}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setPayItem(null)} disabled={paySubmitting}>
              Cancel
            </button>
            <button
              type="submit"
              form="bssl-pay-claim-form"
              className="ax-btn ax-btn--sm"
              style={{ background: '#10b981', borderColor: '#10b981', color: '#ffffff' }}
              disabled={paySubmitting}
            >
              {paySubmitting ? 'Saving...' : 'Confirm Payment Done'}
            </button>
          </>
        }
      >
        <form id="bssl-pay-claim-form" onSubmit={handlePaymentSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {payError && (
            <div className="ax-alert ax-alert--danger" role="alert" style={{ padding: '8px 12px', fontSize: 12.5 }}>
              {payError}
            </div>
          )}
          {payItem && (
            <div className="bssl-detail-grid">
              <div><b>Claim Amount:</b> {payItem.claim_amount}</div>
              <div><b>Already Paid:</b> {payItem.payment_amount}</div>
              <div><b>Balance:</b> ₹ {Math.max(0, payItem.claim_amount_num - payItem.payment_amount_num).toLocaleString('en-IN')}</div>
              <div><b>Site Count:</b> {payItem.site_count.toLocaleString('en-IN')}</div>
            </div>
          )}
          <div>
            <label htmlFor="bssl-pay-amount" style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Payment Amount (₹) <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="bssl-pay-amount"
              type="number"
              step="any"
              min="0.01"
              className="ax-input ax-input--sm"
              style={{ width: '100%' }}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>
          <div>
            <label htmlFor="bssl-pay-date" style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Payment Date <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="bssl-pay-date"
              type="date"
              className="ax-input ax-input--sm"
              style={{ width: '100%' }}
              value={payDate}
              onChange={(e) => setPayDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="bssl-pay-remarks" style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Remarks
            </label>
            <textarea
              id="bssl-pay-remarks"
              className="ax-input"
              rows={3}
              style={{ width: '100%', padding: 10, fontSize: 13 }}
              placeholder="Enter payment remarks / UTR..."
              value={payRemarks}
              onChange={(e) => setPayRemarks(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* ── Modal: Claim Invoice Lightbox ── */}
      <Modal
        open={!!lightbox}
        onClose={() => setLightbox(null)}
        labelledBy="bssl-claim-invoice-title"
        title={lightbox?.title || 'Claim Invoice'}
        dialogStyle={{ maxWidth: 900 }}
        footer={
          <>
            <a href={lightbox?.url || '#'} target="_blank" rel="noreferrer" className="ax-btn ax-btn--ghost ax-btn--sm">Open in new tab ↗</a>
            <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => setLightbox(null)}>Close</button>
          </>
        }
      >
        <div style={{ minHeight: 360, padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
          {lightbox?.isPdf ? (
            <iframe
              src={lightbox.url}
              title={lightbox.title}
              style={{ width: '100%', height: 520, border: 'none', borderRadius: 8 }}
            />
          ) : (
            <img
              src={lightbox?.url || ''}
              alt={lightbox?.title || 'Claim Invoice'}
              style={{ maxWidth: '100%', maxHeight: 540, objectFit: 'contain' }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
}

export default BiharSSLInstallationClaimRequest;