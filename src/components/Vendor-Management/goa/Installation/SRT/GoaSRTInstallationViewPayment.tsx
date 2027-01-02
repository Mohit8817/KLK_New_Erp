import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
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
  goaAdminService,
  resolveGoaMediaUrl,
  type GoaVendor,
  type GoaSrtSiteRow,
  type GoaViewPaymentResponse,
} from '../../goa-services';

type TabType = 'pay70' | 'pay15_1' | 'pay15_2' | 'transactions';

interface GoaSRTPaymentTransaction {
  id?: number | string;
  claim_id?: number | string;
  milestone: 'pay70' | 'pay15_1' | 'pay15_2';
  milestone_label: string;
  vendor_name: string;
  district: string;
  site_name: string;
  date: string;
  amount: number;
  balance: number;
  remarks: string;
  status: number;
}

/* ───────── Responsive page CSS (Exact Kashmir SRT / Assam SWP reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: 37, 99, 235;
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
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .solar-erp-page .asw-cards-row .ax-card { padding: 11px 12px !important; }
    .solar-erp-page .asw-filter-card { padding: 12px 14px; }
    .solar-erp-page .asw-filter-actions { width: 100%; }
    .solar-erp-page .asw-filter-actions button { flex: 1 1 0; }
  }
  @media (max-width: 340px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .asw-filter-card {
    background: var(--ax-surface, #ffffff);
    border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 12px;
    padding: 16px 20px;
    margin-bottom: 20px;
  }

  .solar-erp-page .asw-tabs-wrap {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    max-width: 100%;
    padding-bottom: 4px;
  }
  .solar-erp-page .asw-tabs-wrap::-webkit-scrollbar {
    display: none;
  }
  .solar-erp-page .asw-tab-btn {
    flex: 0 0 auto;
    white-space: nowrap;
    padding: 8px 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
    transition: all 0.15s ease;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .solar-erp-page .asw-tab-btn:hover {
    color: var(--ax-accent, #2563eb);
    border-color: var(--ax-accent, #2563eb);
  }
  .solar-erp-page .asw-tab-btn--active {
    background: var(--ax-gradient-accent, var(--ax-accent, #2563eb)) !important;
    color: var(--ax-on-accent, #ffffff) !important;
    border-color: transparent !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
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
  .solar-erp-page .ax-cluster {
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
    .solar-erp-page .ax-table-wrap { max-width: 100%; }
    .solar-erp-page .ax-table th,
    .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
    .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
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
  .goa-pay-summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    padding: 12px;
    background: #f8fafc;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
  }
  @media (max-width: 640px) {
    .ax-modal { padding: 10px; align-items: flex-end; }
    .ax-modal__dialog { width: 100% !important; max-width: 100% !important; max-height: 92vh !important; border-radius: 14px; }
    .ax-modal__header { padding: 14px 16px; }
    .ax-modal__body { padding: 14px 16px; max-height: calc(92vh - 115px); }
    .ax-modal__footer { padding: 12px 16px; flex-wrap: wrap; }
  }
  @media (max-width: 560px) {
    .goa-pay-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
  maxWidth = 540,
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
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>{title}</h3>
            {subtitle && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>{subtitle}</p>}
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
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--asw-primary-rgb), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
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
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted, #64748b)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)', marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}

const escapeHtml = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtDate = (val?: string | null): string => {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
};

/* ── In-Row Media File Thumbnail Component ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file || file === '—') {
    return <span style={{ color: 'var(--ax-text-muted, #64748b)', fontSize: 12 }}>—</span>;
  }

  const url = resolveGoaMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={() => onClick(url)}
      title="Click to preview file"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        cursor: 'pointer',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = 'var(--ax-accent, #2563eb)';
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
              span.style.color = 'var(--ax-accent, #2563eb)';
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
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--ax-accent, #2563eb)" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--ax-accent, #2563eb)', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function GoaSRTInstallationViewPayment() {
  const [activeTab, setActiveTab] = useState<TabType>('pay70');
  const [payments1, setPayments1] = useState<GoaSrtSiteRow[]>([]);
  const [payments2, setPayments2] = useState<GoaSrtSiteRow[]>([]);
  const [payments3, setPayments3] = useState<GoaSrtSiteRow[]>([]);
  const [vendors, setVendors] = useState<GoaVendor[]>([]);
  const [summaryData, setSummaryData] = useState<GoaViewPaymentResponse | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filters
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Disbursement Modal state
  const [disburseTarget, setDisburseTarget] = useState<GoaSrtSiteRow | null>(null);
  const [disburseAmount, setDisburseAmount] = useState<string>('');
  const [disburseDate, setDisburseDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [disburseRemarks, setDisburseRemarks] = useState<string>('');
  const [submittingDisburse, setSubmittingDisburse] = useState<boolean>(false);

  // Transaction History Modal & Lightbox preview state
  const [historyTarget, setHistoryTarget] = useState<GoaSrtSiteRow | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const vendorMap = useMemo(() => {
    const map: Record<string, string> = {};
    vendors.forEach((v) => {
      map[String(v.id)] = v.name;
    });
    return map;
  }, [vendors]);

  const getVendorName = useCallback((row: any) => {
    if (row.vendor_name) return row.vendor_name;
    if (typeof row.vendor === 'string') return row.vendor;
    if (row.vendor && typeof row.vendor === 'object' && row.vendor.name) return row.vendor.name;
    if (row.inst_vendor && vendorMap[String(row.inst_vendor)]) return vendorMap[String(row.inst_vendor)];
    return '—';
  }, [vendorMap]);

  const fetchPayments = useCallback(
    async (overrideParams?: { from_date?: string; to_date?: string; vendor?: string }) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = {
          from_date: overrideParams?.from_date !== undefined ? overrideParams.from_date : fromDate || undefined,
          to_date: overrideParams?.to_date !== undefined ? overrideParams.to_date : toDate || undefined,
          vendor: overrideParams?.vendor !== undefined ? overrideParams.vendor : selectedVendor || undefined,
        };

        const res = await goaAdminService.getViewPayment(params);
        setPayments1(Array.isArray(res.payments1) ? res.payments1 : []);
        setPayments2(Array.isArray(res.payments2) ? res.payments2 : []);
        setPayments3(Array.isArray(res.payments3) ? res.payments3 : []);
        if (Array.isArray(res.vendor) && res.vendor.length > 0) {
          setVendors(res.vendor);
        }
        setSummaryData(res);
      } catch (err: any) {
        console.error('Failed to load Goa SRT payment records:', err);
        setErrorMsg(err?.message || 'Failed to fetch payment records.');
      } finally {
        setLoading(false);
      }
    },
    [fromDate, toDate, selectedVendor]
  );

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const currentFilters = () => ({
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
    vendor: selectedVendor || undefined,
  });

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromDate && toDate && fromDate > toDate) {
      return setErrorMsg('From date cannot be greater than To date.');
    }
    fetchPayments();
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedVendor('');
    setSelectedStatus('All');
    setSearchQuery('');
    fetchPayments({ from_date: '', to_date: '', vendor: '' });
  };

  const pct = activeTab === 'pay70' ? '70%' : '15%';
  const tabLabel = activeTab === 'pay70' ? '1st Payment 70%' : activeTab === 'pay15_1' ? '2nd Payment 15%' : '3rd Payment 15%';

  // Open Disburse Modal
  const handleOpenDisburse = (row: GoaSrtSiteRow) => {
    const isDone = Number(
      activeTab === 'pay70'
        ? row.inst_pay1_status
        : activeTab === 'pay15_1'
        ? row.inst_pay2_status
        : row.inst_pay3_status
    ) === 1;

    if (isDone) {
      setErrorMsg(`This ${pct} payment has already been disbursed and is locked.`);
      return;
    }

    setDisburseTarget(row);
    setErrorMsg('');
    const claim = parseFloat(String(row.inst_claim_amount || 0));

    if (activeTab === 'pay70') {
      setDisburseAmount(
        row.inst_pay1 ? String(row.inst_pay1) : !isNaN(claim) && claim > 0 ? String(Math.round(claim * 0.7 * 100) / 100) : ''
      );
      setDisburseDate(row.inst_pay1_date ? row.inst_pay1_date.slice(0, 10) : new Date().toISOString().split('T')[0]);
      setDisburseRemarks(row.inst_pay1_remark || '');
    } else if (activeTab === 'pay15_1') {
      setDisburseAmount(
        row.inst_pay2 ? String(row.inst_pay2) : !isNaN(claim) && claim > 0 ? String(Math.round(claim * 0.15 * 100) / 100) : ''
      );
      setDisburseDate(row.inst_pay2_date ? row.inst_pay2_date.slice(0, 10) : new Date().toISOString().split('T')[0]);
      setDisburseRemarks(row.inst_pay2_remark || '');
    } else {
      setDisburseAmount(
        row.inst_pay3 ? String(row.inst_pay3) : !isNaN(claim) && claim > 0 ? String(Math.round(claim * 0.15 * 100) / 100) : ''
      );
      setDisburseDate(row.inst_pay3_date ? row.inst_pay3_date.slice(0, 10) : new Date().toISOString().split('T')[0]);
      setDisburseRemarks(row.inst_pay3_remark || '');
    }
  };

  // Submit Disburse
  const handleDisburseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disburseTarget) return;

    const amt = parseFloat(disburseAmount);
    if (isNaN(amt) || amt < 0) {
      return setErrorMsg('Please enter a valid disbursement amount.');
    }
    if (!disburseDate) {
      return setErrorMsg('Disbursement date is required.');
    }

    setSubmittingDisburse(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (activeTab === 'pay70') {
        const res = await goaAdminService.updatePayment({
          pay1_id: disburseTarget.id,
          inst_pay1: amt,
          inst_pay1_date: disburseDate,
          inst_pay1_remark: disburseRemarks.trim() || undefined,
        });
        setSuccessMsg(res?.message || '1st Payment (70%) recorded successfully!');
      } else if (activeTab === 'pay15_1') {
        const res = await goaAdminService.updatePayment({
          pay2_id: disburseTarget.id,
          inst_pay2: amt,
          inst_pay2_date: disburseDate,
          inst_pay2_remark: disburseRemarks.trim() || undefined,
        });
        setSuccessMsg(res?.message || '2nd Payment (15%) recorded successfully!');
      } else {
        const res = await goaAdminService.updatePayment({
          pay3_id: disburseTarget.id,
          inst_pay3: amt,
          inst_pay3_date: disburseDate,
          inst_pay3_remark: disburseRemarks.trim() || undefined,
        });
        setSuccessMsg(res?.message || '3rd Payment (15%) recorded successfully!');
      }

      setDisburseTarget(null);
      setDisburseAmount('');
      setDisburseRemarks('');
      await fetchPayments(currentFilters());
    } catch (err: any) {
      console.error('Disbursement submit error:', err);
      setErrorMsg(err?.message || 'Failed to update payment disbursement.');
    } finally {
      setSubmittingDisburse(false);
    }
  };

  const activeList = activeTab === 'pay70' ? payments1 : activeTab === 'pay15_1' ? payments2 : activeTab === 'pay15_2' ? payments3 : [];

  const extractRowTransactions = useCallback(
    (row: any, m: 'pay70' | 'pay15_1' | 'pay15_2'): GoaSRTPaymentTransaction[] => {
      const mIdx = m === 'pay70' ? 1 : m === 'pay15_1' ? 2 : 3;
      const mLabel = m === 'pay70' ? '1st Payment 70%' : m === 'pay15_1' ? '2nd Payment 15%' : '3rd Payment 15%';
      const claimAmt = Number(row.inst_claim_amount || 0);
      const payAmt = Number(row[`inst_pay${mIdx}`] || 0);
      const payDate = row[`inst_pay${mIdx}_date`] || '';
      const payRemark = row[`inst_pay${mIdx}_remark`] || '';
      const payStatus = Number(row[`inst_pay${mIdx}_status`] ?? 0);
      const vendorName = getVendorName(row);
      const district = row.district || '—';
      const siteName = row.site_name || '—';

      const topAll: any[] = Array.isArray((summaryData as any)?.allpayment)
        ? (summaryData as any).allpayment
        : Array.isArray((summaryData as any)?.all_payment)
        ? (summaryData as any).all_payment
        : [];

      const rawTxns: any[] =
        (Array.isArray(row.allpayment) && row.allpayment) ||
        (Array.isArray(row.all_payment) && row.all_payment) ||
        (Array.isArray(row[`pay${mIdx}_transactions`]) && row[`pay${mIdx}_transactions`]) ||
        (Array.isArray(row.transactions) && row.transactions) ||
        (Array.isArray(row.payment_history) && row.payment_history) ||
        topAll.filter((t: any) => String(t.claim_id ?? t.site_id ?? '') === String(row.id));

      if (rawTxns.length > 0) {
        const sorted = rawTxns
          .slice()
          .sort((a: any, b: any) =>
            String(a.date || a.pay_date || a.payment_date || a.created_at || '').localeCompare(
              String(b.date || b.pay_date || b.payment_date || b.created_at || '')
            )
          );
        let runningPaid = 0;
        return sorted.map((t: any, i: number) => {
          const amt = Number(t.amount ?? t.pay_amount ?? t.payment_amount ?? 0);
          runningPaid += amt;
          const explicitBal = t.balance ?? t.balance_amount;
          return {
            id: t.id ?? `${row.id}-${mIdx}-${i + 1}`,
            claim_id: t.claim_id ?? row.id,
            milestone: m,
            milestone_label: mLabel,
            vendor_name: vendorName,
            district,
            site_name: siteName,
            date: t.date || t.pay_date || t.payment_date || t.created_at || payDate || '',
            amount: amt,
            balance: explicitBal !== undefined && explicitBal !== null && explicitBal !== '' ? Number(explicitBal) : Math.max(0, claimAmt - runningPaid),
            remarks: String(t.pay_remarks || t.payment_remarks || t.remarks || '').trim(),
            status: Number(t.status ?? t.pay_status ?? 1),
          };
        });
      }

      if (payAmt > 0 || payStatus === 1) {
        return [
          {
            id: `${row.id}-${mIdx}`,
            claim_id: row.id,
            milestone: m,
            milestone_label: mLabel,
            vendor_name: vendorName,
            district,
            site_name: siteName,
            date: payDate,
            amount: payAmt,
            balance: Math.max(0, claimAmt - payAmt),
            remarks: String(payRemark || '').trim(),
            status: payStatus,
          },
        ];
      }

      return [];
    },
    [getVendorName, summaryData]
  );

  const allTransactionsRaw: GoaSRTPaymentTransaction[] = useMemo(() => {
    const combined: GoaSRTPaymentTransaction[] = [
      ...payments1.flatMap((r) => extractRowTransactions(r, 'pay70')),
      ...payments2.flatMap((r) => extractRowTransactions(r, 'pay15_1')),
      ...payments3.flatMap((r) => extractRowTransactions(r, 'pay15_2')),
    ];
    return combined.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [payments1, payments2, payments3, extractRowTransactions]);

  const filteredTransactions = useMemo(() => {
    let list = allTransactionsRaw;
    if (selectedStatus !== 'All') {
      list = list.filter((t) => Number(t.status) === Number(selectedStatus));
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((t) =>
      [t.id, t.claim_id, t.milestone_label, t.vendor_name, t.district, t.site_name, t.remarks, t.amount].some((v) =>
        String(v ?? '').toLowerCase().includes(q)
      )
    );
  }, [allTransactionsRaw, selectedStatus, searchQuery]);

  // Filtered payments
  const filteredPayments = useMemo(() => {
    if (activeTab === 'transactions') return [];
    let list = activeList;
    if (selectedStatus !== 'All') {
      list = list.filter((r: any) => {
        const status = Number(
          activeTab === 'pay70'
            ? r.inst_pay1_status
            : activeTab === 'pay15_1'
            ? r.inst_pay2_status
            : r.inst_pay3_status
        );
        return status === Number(selectedStatus);
      });
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r: any) => {
      const vName = getVendorName(r);
      const curAmt =
        activeTab === 'pay70'
          ? r.inst_pay1
          : activeTab === 'pay15_1'
          ? r.inst_pay2
          : r.inst_pay3;
      const curRemark =
        activeTab === 'pay70'
          ? r.inst_pay1_remark
          : activeTab === 'pay15_1'
          ? r.inst_pay2_remark
          : r.inst_pay3_remark;

      return [
        vName,
        r.state,
        r.district,
        r.site_name,
        r.inst_claim_invoice,
        r.inst_claim_amount,
        r.inst_claim_update_by,
        curAmt,
        curRemark,
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [activeList, selectedStatus, searchQuery, activeTab, getVendorName]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });
  const txnPagination = usePagination(filteredTransactions, { initialPageSize: 100 });

  // Export Columns definition
  const exportCols: ExportColumn<GoaSrtSiteRow>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => getVendorName(r) },
      { header: 'State', accessor: (r) => r.state || 'Goa' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Site Name', accessor: (r) => r.site_name || '—' },
      { header: 'Claim Raised Date', accessor: (r) => fmtDate(r.inst_claim_date) },
      { header: 'Claim Invoice', accessor: (r) => r.inst_claim_invoice || '—' },
      { header: 'Claim Amount', accessor: (r) => `₹ ${Number(r.inst_claim_amount || 0).toLocaleString('en-IN')}` },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.inst_claim_update_date) },
      { header: 'Claim Approved by', accessor: (r) => r.inst_claim_update_by || '—' },
      {
        header: `${tabLabel} Date`,
        accessor: (r: any) =>
          fmtDate(
            activeTab === 'pay70'
              ? r.inst_pay1_date
              : activeTab === 'pay15_1'
              ? r.inst_pay2_date
              : r.inst_pay3_date
          ),
      },
      {
        header: `${tabLabel} Amount`,
        accessor: (r: any) => {
          const a = Number(
            (activeTab === 'pay70'
              ? r.inst_pay1
              : activeTab === 'pay15_1'
              ? r.inst_pay2
              : r.inst_pay3) || 0
          );
          return `₹ ${a.toLocaleString('en-IN')}`;
        },
      },
      {
        header: 'Balance Amount',
        accessor: (r: any) => {
          const claim = Number(r.inst_claim_amount || 0);
          const a = Number(
            (activeTab === 'pay70'
              ? r.inst_pay1
              : activeTab === 'pay15_1'
              ? r.inst_pay2
              : r.inst_pay3) || 0
          );
          return `₹ ${Math.max(0, claim - a).toLocaleString('en-IN')}`;
        },
      },
      {
        header: 'Remarks',
        accessor: (r: any) =>
          (activeTab === 'pay70'
            ? r.inst_pay1_remark
            : activeTab === 'pay15_1'
            ? r.inst_pay2_remark
            : r.inst_pay3_remark) || '—',
      },
      {
        header: `${tabLabel} Status`,
        accessor: (r: any) => {
          const s = Number(
            activeTab === 'pay70'
              ? r.inst_pay1_status
              : activeTab === 'pay15_1'
              ? r.inst_pay2_status
              : r.inst_pay3_status
          );
          return s === 1 ? 'Paid' : s === 2 ? 'Partially' : 'Pending';
        },
      },
    ],
    [activeTab, tabLabel, getVendorName]
  );

  const txnExportCols: ExportColumn<GoaSRTPaymentTransaction>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Txn ID', accessor: (r) => `#${r.id ?? '—'}` },
      { header: 'Milestone', accessor: (r) => r.milestone_label },
      { header: 'Vendor', accessor: (r) => r.vendor_name },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name', accessor: (r) => r.site_name },
      { header: 'Payment Date', accessor: (r) => fmtDate(r.date) },
      { header: 'Paid Amount', accessor: (r) => `₹ ${Number(r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Balance Amount', accessor: (r) => `₹ ${Number(r.balance || 0).toLocaleString('en-IN')}` },
      { header: 'Payment Remark', accessor: (r) => r.remarks || '—' },
      { header: 'Status', accessor: (r) => (Number(r.status) === 1 ? 'Paid' : Number(r.status) === 2 ? 'Partially' : 'Pending') },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `Goa_SRT_${activeTab}`;
  const fileTitle = activeTab === 'transactions' ? 'Goa SRT Installation Payment - Transactions' : `Goa SRT Installation Payment - ${tabLabel}`;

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

  const done1 = Number(summaryData?.goa_srt_pay_done1 ?? 0);
  const pending1 = Number(summaryData?.goa_srt_pay_pending1 ?? 0);
  const done2 = Number(summaryData?.goa_srt_pay_done2 ?? 0);
  const pending2 = Number(summaryData?.goa_srt_pay_pending2 ?? 0);
  const done3 = Number(summaryData?.goa_srt_pay_done3 ?? 0);
  const pending3 = Number(summaryData?.goa_srt_pay_pending3 ?? 0);

  const totalDone = Number(summaryData?.total_payment_done ?? (done1 + done2 + done3));
  const totalPending = Number(summaryData?.total_payment_pending ?? (pending1 + pending2 + pending3));

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Goa SRT Payment Request"
        subtitle="Welcome to, Goa SRT Payment Request. Manage 70% installation disbursements and 15% / 15% milestone settlements"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Goa', href: '/vendor-management' },
          { label: 'Installation' },
          { label: 'SRT', href: '/vendor-management/goa/srt/installation/dashboard' },
          { label: 'View Payment' },
        ]}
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

      {/* ── Top 4 KPI Metric Cards matching exact user design ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          }
          tone="accent"
          label="Total Payment Request"
          value={`${totalDone} / ${totalPending}`}
          sub="Complete / Pending"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Payment 70%"
          value={`${done1} / ${pending1}`}
          sub="Complete / Pending"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="cyan"
          label="Payment 15% (2nd)"
          value={`${done2} / ${pending2}`}
          sub="Complete / Pending"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="amber"
          label="Payment 15% (3rd)"
          value={`${done3} / ${pending3}`}
          sub="Complete / Pending"
        />
      </div>

      {/* ── View SRT Payment Request Filter Card ── */}
      <div className="asw-filter-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>
            View SRT Payment Request
          </h4>
        </div>
        <form onSubmit={handleFilterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="ax-input"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="ax-input"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>

          <div style={{ flex: '1 1 170px', minWidth: 150 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Vendor
            </label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="">Select Vendor -- Select Vendor</option>
              {vendors.map((v) => (
                <option key={v.id} value={String(v.id)}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Pay Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              <option value="1">Paid</option>
              <option value="2">Partially</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div className="asw-filter-actions" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="submit"
              className="ax-btn ax-btn--primary ax-btn--sm"
              style={{ height: 34, padding: '0 14px', fontSize: 12 }}
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ height: 34, padding: '0 12px', fontSize: 12 }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* ── Report Wise Bifurcation Tabs ── */}
      <div style={{ marginBottom: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Report Wise Bifurcation
        </span>
      </div>
      <div className="asw-tabs-wrap">
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'pay70' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pay70');
            pagination.setPage(1);
          }}
        >
          1st Payment 70% ({payments1.length})
        </button>
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'pay15_1' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pay15_1');
            pagination.setPage(1);
          }}
        >
          2nd Payment 15% ({payments2.length})
        </button>
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'pay15_2' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pay15_2');
            pagination.setPage(1);
          }}
        >
          3rd Payment 15% ({payments3.length})
        </button>
        <button
          type="button"
          className={`asw-tab-btn ${activeTab === 'transactions' ? 'asw-tab-btn--active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('transactions');
            txnPagination.setPage(1);
          }}
        >
          Transactions ({allTransactionsRaw.length})
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'transactions' ? 'Transactions History' : `${tabLabel} Data`}
            </h2>
            <p className="ax-card__subtitle">
              {activeTab === 'transactions'
                ? `Showing ${filteredTransactions.length} payment transaction${filteredTransactions.length === 1 ? '' : 's'}`
                : `Showing ${filteredPayments.length} payment record${filteredPayments.length === 1 ? '' : 's'}`}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {searchQuery.trim() !== '' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    pagination.setPage(1);
                    txnPagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, site, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() =>
                  activeTab === 'transactions'
                    ? copyToClipboard(filteredTransactions, txnExportCols)
                    : copyToClipboard(filteredPayments, exportCols)
                }
                onExportCSV={() =>
                  activeTab === 'transactions'
                    ? exportToCSV(filteredTransactions, txnExportCols, `${fileBase}_${stamp}`)
                    : exportToCSV(filteredPayments, exportCols, `${fileBase}_${stamp}`)
                }
                onExportExcel={() =>
                  activeTab === 'transactions'
                    ? exportToExcel(filteredTransactions, txnExportCols, `${fileBase}_${stamp}`)
                    : exportToExcel(filteredPayments, exportCols, `${fileBase}_${stamp}`)
                }
                onExportPDF={() =>
                  activeTab === 'transactions'
                    ? exportToPDF(filteredTransactions, txnExportCols, fileTitle)
                    : exportToPDF(filteredPayments, exportCols, fileTitle)
                }
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        {activeTab === 'transactions' ? (
          <>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1150 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th" style={{ textAlign: 'center' }}>Sr. No.</th>
                    <th className="ax-table__th">Txn ID</th>
                    <th className="ax-table__th">Milestone</th>
                    <th className="ax-table__th">Vendor</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Site Name</th>
                    <th className="ax-table__th">Payment Date</th>
                    <th className="ax-table__th">Paid Amount</th>
                    <th className="ax-table__th">Balance Amount</th>
                    <th className="ax-table__th">Payment Remark</th>
                    <th className="ax-table__th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={11} style={centerCell}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                          <span className="ax-spinner" aria-hidden="true" />
                          <span>Loading transactions...</span>
                        </div>
                      </td>
                    </tr>
                  ) : txnPagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={centerCell}>
                        <TableEmptyState
                          title="No payment transactions found"
                          description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No disbursement transactions recorded yet'}
                        />
                      </td>
                    </tr>
                  ) : (
                    txnPagination.paged.map((t, idx) => {
                      const globalIdx = (txnPagination.curPage - 1) * txnPagination.pageSize + idx + 1;
                      return (
                        <tr key={`${t.milestone}-${t.id}-${idx}`}>
                          <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>#{t.id ?? '—'}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{t.milestone_label}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{t.vendor_name}</td>
                          <td className="ax-table__td">{t.district}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{t.site_name}</td>
                          <td className="ax-table__td">{fmtDate(t.date)}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                            ₹ {Number(t.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: Number(t.balance || 0) > 0 ? '#d97706' : '#16a34a' }}>
                            ₹ {Number(t.balance ?? 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.remarks}>
                            {t.remarks || '—'}
                          </td>
                          <td className="ax-table__td">
                            {Number(t.status) === 1 ? (
                              <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', borderRadius: 6 }}>
                                Paid
                              </span>
                            ) : Number(t.status) === 2 ? (
                              <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7', borderRadius: 6 }}>
                                Partially
                              </span>
                            ) : (
                              <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(217, 119, 6, 0.1)', color: '#d97706', borderRadius: 6 }}>
                                Pending
                              </span>
                            )}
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
                  currentPage={txnPagination.curPage}
                  totalItems={txnPagination.totalItems}
                  pageSize={txnPagination.pageSize}
                  onPageChange={txnPagination.setPage}
                  onPageSizeChange={txnPagination.setPageSize}
                  pageSizeOptions={[10, 25, 50, 100, 200]}
                />
              </div>
            </div>
          </>
        ) : (
        <>
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1400 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Claim Raised Date</th>
                <th className="ax-table__th">Claim Invoice</th>
                <th className="ax-table__th">Claim Amount</th>
                <th className="ax-table__th">Claim Approved Date</th>
                <th className="ax-table__th">Claim Approved by</th>
                <th className="ax-table__th">{tabLabel} Date</th>
                <th className="ax-table__th">{tabLabel} Amount</th>
                <th className="ax-table__th">Balance Amount</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">{tabLabel} Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading payment records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <TableEmptyState
                      title={`No ${tabLabel} records found`}
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No records pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: any, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const rowPayStatus = Number(
                    activeTab === 'pay70'
                      ? row.inst_pay1_status
                      : activeTab === 'pay15_1'
                      ? row.inst_pay2_status
                      : row.inst_pay3_status
                  );
                  const isDone = rowPayStatus === 1;

                  const claimAmt = Number(row.inst_claim_amount || 0);
                  const payAmt = Number(
                    (activeTab === 'pay70'
                      ? row.inst_pay1
                      : activeTab === 'pay15_1'
                      ? row.inst_pay2
                      : row.inst_pay3) || 0
                  );
                  const payDate =
                    activeTab === 'pay70'
                      ? row.inst_pay1_date
                      : activeTab === 'pay15_1'
                      ? row.inst_pay2_date
                      : row.inst_pay3_date;
                  const remark =
                    activeTab === 'pay70'
                      ? row.inst_pay1_remark
                      : activeTab === 'pay15_1'
                      ? row.inst_pay2_remark
                      : row.inst_pay3_remark;

                  return (
                    <tr key={row.id ?? idx}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong, #0f172a)' }}>
                        {getVendorName(row)}
                      </td>
                      <td className="ax-table__td">{row.state || 'Goa'}</td>
                      <td className="ax-table__td">{row.district || '—'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong, #0f172a)' }}>
                        {row.site_name || '—'}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_date)}</td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail file={row.inst_claim_invoice} onClick={setLightboxUrl} />
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>
                        ₹ {claimAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.inst_claim_update_date)}</td>
                      <td className="ax-table__td">{row.inst_claim_update_by || '—'}</td>
                      <td className="ax-table__td">{fmtDate(payDate)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                        ₹ {payAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: Math.max(0, claimAmt - payAmt) > 0 ? '#d97706' : '#16a34a' }}>
                        <span>₹ {Math.max(0, claimAmt - payAmt).toLocaleString('en-IN')}</span>
                        {(activeTab === 'pay70' || activeTab === 'pay15_1' || activeTab === 'pay15_2') &&
                          extractRowTransactions(row, activeTab).length > 0 && (
                            <button
                              type="button"
                              onClick={() => setHistoryTarget(row)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                marginLeft: 5,
                                color: '#2563eb',
                                fontSize: 11.5,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              ...more
                            </button>
                          )}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {remark || '—'}
                      </td>
                      <td className="ax-table__td">
                        {rowPayStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', borderRadius: 6 }}>
                            Paid
                          </span>
                        ) : rowPayStatus === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(14, 165, 233, 0.12)', color: '#0284c7', borderRadius: 6 }}>
                            Partially
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, background: 'rgba(217, 119, 6, 0.1)', color: '#d97706', borderRadius: 6 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isDone ? (
                          <button
                            type="button"
                            disabled
                            title={`Payment completed & disbursed (${pct}). Further action is locked.`}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              opacity: 0.65,
                              cursor: 'not-allowed',
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            Locked
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenDisburse(row)}
                            className="ax-btn ax-btn--primary ax-btn--sm"
                          >
                            Disburse
                          </button>
                        )}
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
        </>
        )}
      </section>

      {/* ── Payment Transactions History Modal (More) ── */}
      <Modal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={`Payment Transactions — ${historyTarget?.site_name || `Claim #${historyTarget?.id ?? ''}`}`}
        subtitle={
          historyTarget
            ? `${getVendorName(historyTarget)} · ${tabLabel}`
            : ''
        }
        maxWidth={760}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--secondary"
            onClick={() => setHistoryTarget(null)}
            style={{
              padding: '8px 18px',
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 10,
              background: '#ffffff',
              color: '#334155',
              border: '1px solid #cbd5e1',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        }
      >
        {historyTarget && (() => {
          const m: 'pay70' | 'pay15_1' | 'pay15_2' = activeTab === 'pay15_1' ? 'pay15_1' : activeTab === 'pay15_2' ? 'pay15_2' : 'pay70';
          const history = extractRowTransactions(historyTarget, m);
          const totalAmt = Number(historyTarget.inst_claim_amount || 0);
          const paidAmt = Number(
            (m === 'pay70'
              ? historyTarget.inst_pay1
              : m === 'pay15_1'
              ? historyTarget.inst_pay2
              : historyTarget.inst_pay3) || 0
          );
          const balAmt = Math.max(0, totalAmt - paidAmt);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="goa-pay-summary-grid">
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Claim Amount</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>₹ {totalAmt.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Paid</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#16a34a' }}>₹ {paidAmt.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Balance Amount</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: balAmt > 0 ? '#d97706' : '#16a34a' }}>₹ {balAmt.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Transactions</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#2563eb' }}>{history.length}</div>
                </div>
              </div>

              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 13 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" style={{ textAlign: 'center' }}>Sr. No.</th>
                      <th className="ax-table__th">Txn ID</th>
                      <th className="ax-table__th">Payment Date</th>
                      <th className="ax-table__th">Paid Amount</th>
                      <th className="ax-table__th">Balance Amount</th>
                      <th className="ax-table__th">Payment Remark</th>
                      <th className="ax-table__th">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={centerCell}>No payment transactions recorded yet.</td>
                      </tr>
                    ) : (
                      history.map((t, i) => (
                        <tr key={t.id ?? i}>
                          <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{i + 1}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>#{t.id ?? '—'}</td>
                          <td className="ax-table__td">{fmtDate(t.date)}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                            ₹ {Number(t.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: Number(t.balance || 0) > 0 ? '#d97706' : '#16a34a' }}>
                            ₹ {Number(t.balance ?? 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td">{t.remarks || '—'}</td>
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ${Number(t.status) === 1 ? 'ax-badge--success' : Number(t.status) === 2 ? 'ax-badge--info' : 'ax-badge--warning'}`}>
                              {Number(t.status) === 1 ? 'Paid' : Number(t.status) === 2 ? 'Partially' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* ── Action Disbursement Modal ── */}
      <Modal
        open={Boolean(disburseTarget)}
        onClose={() => {
          if (!submittingDisburse) {
            setDisburseTarget(null);
          }
        }}
        title={`Process ${pct} Payment`}
        subtitle={
          disburseTarget
            ? `Site: ${disburseTarget.site_name || '—'} • Vendor: ${getVendorName(disburseTarget)} • Claim: ₹ ${Number(disburseTarget.inst_claim_amount || 0).toLocaleString('en-IN')}`
            : ''
        }
        maxWidth={500}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => {
                setDisburseTarget(null);
              }}
              disabled={submittingDisburse}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDisburseSubmit}
              disabled={submittingDisburse}
              className="ax-btn ax-btn--primary"
              style={{
                padding: '7px 18px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {submittingDisburse && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Record {pct} Payment
            </button>
          </>
        }
      >
        <form onSubmit={handleDisburseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}>
              Payment {pct} Amount (₹) <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={disburseAmount}
              onChange={(e) => setDisburseAmount(e.target.value)}
              required
              placeholder="e.g. 15000"
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}>
              Payment Date <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="date"
              value={disburseDate}
              onChange={(e) => setDisburseDate(e.target.value)}
              required
              className="ax-input"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}>
              Payment Remarks / Reference UTR
            </label>
            <textarea
              rows={3}
              value={disburseRemarks}
              onChange={(e) => setDisburseRemarks(e.target.value)}
              placeholder="Enter bank UTR / transaction remarks…"
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Document / Invoice Lightbox Preview Modal ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              background: '#ffffff',
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 18px',
                borderBottom: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Claim Invoice Preview</span>
              <div className="asw-filter-actions" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  style={{
                    textDecoration: 'none',
                  }}
                >
                  Open in New Tab ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 18,
                    cursor: 'pointer',
                    color: '#64748b',
                    padding: '0 4px',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div style={{ padding: 16, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {/\.pdf($|\?)/i.test(lightboxUrl) ? (
                <iframe src={lightboxUrl} style={{ width: '80vw', height: '75vh', border: 'none' }} title="PDF Preview" />
              ) : (
                <img src={lightboxUrl} alt="Invoice Preview" style={{ maxWidth: '85vw', maxHeight: '75vh', objectFit: 'contain' }} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export const ViewPayment = GoaSRTInstallationViewPayment;
export default GoaSRTInstallationViewPayment;
