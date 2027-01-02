import { useEffect, useMemo, useRef, useState, useCallback, type FormEvent, type ReactNode } from 'react';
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
import { biharAdminService, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';

/* ───────── Responsive page CSS ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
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
  @media (max-width: 520px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 350px) {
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

  /* All table columns fully scrollable horizontally */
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
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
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

  @media (max-width: 640px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 10px;
      margin-bottom: 14px;
    }
    .solar-erp-page .asw-cards-row .ax-card { padding: 11px 12px !important; }
    .solar-erp-page .asw-filter-card { padding: 12px 14px; }
    .solar-erp-page .asw-filter-actions { width: 100%; }
    .solar-erp-page .asw-filter-actions button { flex: 1 1 0; }
  }
  .solar-erp-page .asw-milestone-tabs-wrap {
    width: 100%;
    max-width: 100%;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
  }
  .solar-erp-page .asw-milestone-tabs {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    padding: 2px 2px 10px;
    scroll-snap-type: x proximity;
  }
  .solar-erp-page .asw-milestone-tabs::-webkit-scrollbar {
    display: none;
  }
  .solar-erp-page .asw-milestone-tab {
    flex: 0 0 auto;
    white-space: nowrap;
    scroll-snap-align: start;
    height: 36px;
    padding: 0 14px;
    border-radius: 10px;
    font-size: 12.5px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  @media (max-width: 640px) {
    .solar-erp-page .asw-milestone-tabs-wrap { margin-bottom: 12px; }
    .solar-erp-page .asw-milestone-tabs { gap: 6px; padding: 2px 2px 8px; }
    .solar-erp-page .asw-milestone-tab { height: 34px; padding: 0 12px; font-size: 12px; border-radius: 8px; gap: 6px; }
  }
  @media (max-width: 340px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr !important; }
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

/* ───────── Overlay CSS (Payment Modal) ───────── */
const OVERLAY_CSS = `
  .srt-pay-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .srt-pay-modal__backdrop {
    position: fixed; inset: 0; background: transparent;
  }
  .srt-pay-modal__dialog {
    position: relative; z-index: 1; background: #ffffff;
    border-radius: 16px; border: 1px solid var(--ax-border, #e2e8f0);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%; max-width: 500px;
    max-height: 90vh; display: flex; flex-direction: column;
  }
  .srt-pay-modal__header {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
    padding: 18px 24px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .srt-pay-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 20px; font-weight: 600; line-height: 1;
    transition: all 0.15s ease; flex-shrink: 0;
  }
  .srt-pay-modal__close:hover:not(:disabled) {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .srt-pay-modal__body {
    padding: 20px 24px; overflow-y: auto;
  }
  .srt-pay-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .srt-pay-summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    padding: 12px;
    background: #f8fafc;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
  }
  @media (max-width: 640px) {
    .srt-pay-modal { padding: 10px; align-items: flex-end; }
    .srt-pay-modal__dialog { max-width: 100% !important; max-height: 92vh !important; border-radius: 14px; }
    .srt-pay-modal__header { padding: 14px 16px; }
    .srt-pay-modal__body { padding: 14px 16px; }
    .srt-pay-modal__footer { padding: 12px 16px; flex-wrap: wrap; }
  }
  @media (max-width: 560px) {
    .srt-pay-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
    background: var(--ax-surface-subtle, #f8fafc);
  }
`;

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

const fmtDate = (val?: string | null): string => {
  if (!val) return '-';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
};

const normalizeYmd = (raw?: string | null): string => {
  if (!raw) return '';
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  const d = new Date(s);
  return !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
};

/* ── In-Row Media File Thumbnail Component (small box preview) ── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (file: string) => void }) {
  const [broken, setBroken] = useState(false);

  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>-</span>;
  }

  const url = resolveBiharMediaUrl(file);
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  const iconBox = (color: string, label: string, path: ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} style={{ width: 18, height: 18 }}>
        {path}
      </svg>
      <span style={{ fontSize: 9, fontWeight: 700, color, lineHeight: 1 }}>{label}</span>
    </div>
  );

  const docPath = (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </>
  );

  return (
    <div
      onClick={() => onClick(file)}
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
        e.currentTarget.style.borderColor = '#2563eb';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
    >
      {isImage && !broken ? (
        <img
          src={url}
          alt="Thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setBroken(true)}
        />
      ) : isImage && broken ? (
        <span style={{ fontSize: 10, fontWeight: 700, color: '#2563eb' }}>IMG</span>
      ) : isPdf ? (
        iconBox('#ef4444', 'PDF', docPath)
      ) : isHeic ? (
        iconBox(
          '#8b5cf6',
          'HEIC',
          <>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </>
        )
      ) : (
        iconBox('#2563eb', 'DOC', docPath)
      )}
    </div>
  );
}

/* ───────── Types & helpers ───────── */
type BadgeTone = 'success' | 'warning' | 'info' | 'danger';
interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

// 0 = Pending, 1 = Paid, 2 = Partially
const PAY_STATUS: Record<number, StatusMeta> = {
  0: { label: 'Pending', tone: 'warning' },
  1: { label: 'Paid', tone: 'success' },
  2: { label: 'Partially', tone: 'info' },
};

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));
const rupee = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;

function StatusBadge({ map, value }: { map: Record<number, StatusMeta>; value: number }) {
  const m = map[value] ?? map[0];
  return <span className={`ax-badge ax-badge--soft ax-badge--${m.tone}`}>{m.label}</span>;
}

export type PaymentMilestoneTab = '70' | '15_1' | '15_2' | 'transactions';

const MILESTONES: { key: Exclude<PaymentMilestoneTab, 'transactions'>; label: string; modalTitle: string; ratio: number }[] = [
  { key: '70', label: '1st Payment 70%', modalTitle: 'Payment 70%', ratio: 0.7 },
  { key: '15_1', label: '2nd Payment 15%', modalTitle: '2nd Payment 15%', ratio: 0.15 },
  { key: '15_2', label: '3rd Payment 15%', modalTitle: '3rd Payment 15%', ratio: 0.15 },
];

export interface BiharSRTPaymentTransaction {
  id: string | number;
  site_row_id: number;
  milestone: Exclude<PaymentMilestoneTab, 'transactions'>;
  milestone_label: string;
  vendor_id: string;
  vendor_name: string;
  district: string;
  site_name: string;
  date: string;
  amount: number;
  balance: number;
  remarks: string;
  status: number;
  payment_by?: string;
}

export interface BiharSRTPaymentItem {
  id: number;
  vendor_id: string;
  vendor_name: string;
  state: string;
  district: string;
  site_name: string;
  claim_raised_date: string;
  claim_invoice: string;
  claim_amount: number;
  claim_approved_date: string;
  claim_approved_by: string;
  pay_date: string;
  pay_amount: number;
  balance_amount: number;
  remarks: string;
  pay_status: number;
  milestone: Exclude<PaymentMilestoneTab, 'transactions'>;
  transactions: BiharSRTPaymentTransaction[];
}

export function BiharSRTInstallationViewPayment() {
  const [payments, setPayments] = useState<BiharSRTPaymentItem[]>([]);
  const [vendorOptions, setVendorOptions] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeMilestone, setActiveMilestone] = useState<PaymentMilestoneTab>('70');

  // Filters
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedVendor, setSelectedVendor] = useState('');
  const [selectedPayStatus, setSelectedPayStatus] = useState('All');
  const [appliedFilters, setAppliedFilters] = useState({
    fromDate: '',
    toDate: '',
    vendor: '',
    payStatus: 'All',
  });

  // Search & Lightbox
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [historyRow, setHistoryRow] = useState<BiharSRTPaymentItem | null>(null);
  const [serverSummary, setServerSummary] = useState<Record<string, any> | null>(null);

  // Payment Update Modal State
  const [paymentTarget, setPaymentTarget] = useState<BiharSRTPaymentItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentRemarks, setPaymentRemarks] = useState('');
  const [modalError, setModalError] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const modalDialogRef = useRef<HTMLDivElement>(null);
  const historyDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalDialogRef, Boolean(paymentTarget));
  useFocusTrap(historyDialogRef, Boolean(historyRow));

  useEffect(() => {
    if (!paymentTarget && !historyRow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submittingPayment) {
        if (historyRow) setHistoryRow(null);
        else setPaymentTarget(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paymentTarget, historyRow, submittingPayment]);

  // Load payments from API
  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Vendor is filtered client-side by id rather than sent to the server
      const res = await biharAdminService.getViewSrtPayments({
        from: appliedFilters.fromDate || undefined,
        to: appliedFilters.toDate || undefined,
      });

      const d = res?.data || res || {};
      setServerSummary(d && typeof d === 'object' ? d : null);

      // vendor id -> name
      const vMap = new Map<string, string>();
      const rawVendors = Array.isArray(d.vendor) ? d.vendor : Array.isArray(d.vendors) ? d.vendors : [];
      rawVendors.forEach((v: any) => {
        if (v?.id !== undefined && v?.id !== null) vMap.set(String(v.id), v.name || String(v.id));
      });
      setVendorOptions(Array.from(vMap, ([id, name]) => ({ id, name })));

      const loginId = str(d.loginId);
      const topAllPayments: any[] =
        (Array.isArray(d.allpayment) && d.allpayment) ||
        (Array.isArray(d.transactions) && d.transactions) ||
        (Array.isArray(d.payment_transactions) && d.payment_transactions) ||
        (Array.isArray(d.all_payments) && d.all_payments) ||
        [];

      // payments1 = 70%, payments2 = 15% (1st), payments3 = 15% (2nd)
      const build = (list: any, m: Exclude<PaymentMilestoneTab, 'transactions'>): BiharSRTPaymentItem[] => {
        const k = m === '70' ? '1' : m === '15_1' ? '2' : '3';
        const milestoneMeta = MILESTONES.find((ms) => ms.key === m)!;
        return (Array.isArray(list) ? list : []).map((item: any, idx: number) => {
          const rowId = Number(item.id ?? idx + 1);
          const vId = str(item.inst_vendor ?? item.vendor_id ?? item.vendors?.id ?? item.vendor);
          const vName = item.vendors?.name || item.vendor_name || vMap.get(vId) || vId || '-';
          const apprBy = str(item.inst_claim_update_by);
          const claimAmt = num(item.inst_claim_amount ?? item.claim_amount ?? item.amount);
          const milestoneTarget = claimAmt > 0 ? Math.round(claimAmt * milestoneMeta.ratio * 100) / 100 : 0;

          const directList: any[] =
            (Array.isArray(item.allpayment) && item.allpayment) ||
            (Array.isArray(item.all_payment) && item.all_payment) ||
            (Array.isArray(item[`pay${k}_transactions`]) && item[`pay${k}_transactions`]) ||
            (Array.isArray(item.transactions) && item.transactions) ||
            (Array.isArray(item.payment_history) && item.payment_history) ||
            topAllPayments.filter((p: any) => {
              const refId = p.srt_id ?? p.claim_id ?? p.site_id ?? p.installation_id ?? p.parent_id;
              const matchesRow = String(refId ?? '') === String(rowId);
              if (!matchesRow) return false;
              const pStep = str(p.pay_type ?? p.milestone ?? p.step ?? p.type).toLowerCase();
              if (!pStep) return true;
              if (k === '1') return ['1', '70', 'pay1', 'inst_pay1'].includes(pStep);
              if (k === '2') return ['2', '15_1', 'pay2', 'inst_pay2'].includes(pStep);
              return ['3', '15_2', 'pay3', 'inst_pay3'].includes(pStep);
            });

          const directPayAmt = num(item[`inst_pay${k}`] ?? item[`inst_pay${k}_amount`] ?? item.pay_amount);
          const directPayDate = item[`inst_pay${k}_date`] || item.pay_date || '';
          const directRemark = item[`inst_pay${k}_remark`] || item.pay_remarks || item.remarks || '';
          const directStatus = num(item[`inst_pay${k}_status`] ?? item.pay_status);

          let txns: BiharSRTPaymentTransaction[] = [];
          if (directList.length > 0) {
            let runningPaid = 0;
            const sorted = directList.slice().sort((a: any, b: any) =>
              String(a.date || a.pay_date || a.created_at || '').localeCompare(
                String(b.date || b.pay_date || b.created_at || '')
              )
            );
            txns = sorted.map((t: any, ti: number) => {
              const amt = num(t.amount ?? t.pay_amount);
              runningPaid += amt;
              const explicitBal =
                t.balance !== undefined && t.balance !== null
                  ? num(t.balance)
                  : milestoneTarget > 0
                  ? Math.max(0, milestoneTarget - runningPaid)
                  : 0;
              return {
                id: t.id ?? `${rowId}-${k}-${ti + 1}`,
                site_row_id: rowId,
                milestone: m,
                milestone_label: milestoneMeta.label,
                vendor_id: vId,
                vendor_name: vName,
                district: item.district || '-',
                site_name: item.site_name || '-',
                date: t.date || t.pay_date || t.created_at || directPayDate || '',
                amount: amt,
                balance: explicitBal,
                remarks: t.pay_remarks || t.remarks || t.remark || directRemark || '',
                status: Number(t.status ?? (amt > 0 ? 1 : directStatus)),
                payment_by: t.payment_by ? str(t.payment_by) : undefined,
              };
            });
          } else if (directPayAmt > 0 || directPayDate || directStatus === 1 || directStatus === 2) {
            const synthBal =
              directStatus === 1
                ? 0
                : milestoneTarget > 0
                ? Math.max(0, milestoneTarget - directPayAmt)
                : 0;
            txns = [
              {
                id: `${rowId}-${k}`,
                site_row_id: rowId,
                milestone: m,
                milestone_label: milestoneMeta.label,
                vendor_id: vId,
                vendor_name: vName,
                district: item.district || '-',
                site_name: item.site_name || '-',
                date: directPayDate,
                amount: directPayAmt,
                balance: synthBal,
                remarks: directRemark,
                status: directStatus || (directPayAmt > 0 ? 1 : 0),
              },
            ];
          }

          const paidFromTxns = txns.reduce((s, t) => s + t.amount, 0);
          const effPayAmt = paidFromTxns > 0 ? paidFromTxns : directPayAmt;
          const lastTxn = txns[txns.length - 1];
          const effPayDate = directPayDate || lastTxn?.date || '';
          const effRemarks =
            directRemark ||
            txns
              .map((t) => String(t.remarks || '').trim())
              .filter(Boolean)
              .join(' | ');
          const effBalance =
            directStatus === 1
              ? 0
              : lastTxn && lastTxn.balance !== undefined
              ? lastTxn.balance
              : milestoneTarget > 0
              ? Math.max(0, milestoneTarget - effPayAmt)
              : 0;

          return {
            id: rowId,
            vendor_id: vId,
            vendor_name: vName,
            state: item.state || '-',
            district: item.district || '-',
            site_name: item.site_name || '-',
            claim_raised_date: item.inst_claim_date || item.claim_date || '',
            claim_invoice: item.inst_claim_invoice || item.claim_invoice || '',
            claim_amount: claimAmt,
            claim_approved_date: item.inst_claim_update_date || '',
            // API only returns ID; display logged-in user name when ID matches
            claim_approved_by: apprBy ? (apprBy === loginId ? d.loginName || apprBy : apprBy) : '',
            pay_date: effPayDate,
            pay_amount: effPayAmt,
            balance_amount: effBalance,
            remarks: effRemarks,
            pay_status: directStatus,
            milestone: m,
            transactions: txns,
          };
        });
      };

      const p1List = d.payments1 ?? d.payment1 ?? d.payments;
      const p2List = d.payments2 ?? d.payment2;
      const p3List = d.payments3 ?? d.payment3;

      const mapped: BiharSRTPaymentItem[] = [
        ...build(p1List, '70'),
        ...build(p2List, '15_1'),
        ...build(p3List, '15_2'),
      ];

      setPayments(mapped);
    } catch (err: any) {
      console.error('Failed to load Bihar SRT payments:', err);
      setErrorMsg(err?.message || 'Failed to load SRT payments from server.');
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [appliedFilters.fromDate, appliedFilters.toDate]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedFilters({
      fromDate,
      toDate,
      vendor: selectedVendor,
      payStatus: selectedPayStatus,
    });
    pagination.setPage(1);
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedVendor('');
    setSelectedPayStatus('All');
    setAppliedFilters({ fromDate: '', toDate: '', vendor: '', payStatus: 'All' });
    pagination.setPage(1);
  };

  const tabLabel =
    activeMilestone === 'transactions'
      ? 'Transactions History'
      : MILESTONES.find((m) => m.key === activeMilestone)?.label ?? '';

  const allTransactions: BiharSRTPaymentTransaction[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedVendorObj = vendorOptions.find((v) => String(v.id) === String(appliedFilters.vendor));
    const list: BiharSRTPaymentTransaction[] = [];
    payments.forEach((p) => {
      const day = normalizeYmd(p.pay_date || p.claim_raised_date);
      if (appliedFilters.fromDate && (!day || day < appliedFilters.fromDate)) return;
      if (appliedFilters.toDate && (!day || day > appliedFilters.toDate)) return;
      if (appliedFilters.vendor) {
        const matchId = String(p.vendor_id ?? '') === String(appliedFilters.vendor);
        const matchName =
          selectedVendorObj &&
          p.vendor_name.trim().toLowerCase() === selectedVendorObj.name.trim().toLowerCase();
        if (!matchId && !matchName) return;
      }
      if (appliedFilters.payStatus !== 'All' && Number(p.pay_status ?? 0) !== Number(appliedFilters.payStatus)) {
        return;
      }
      p.transactions.forEach((t) => {
        if (q) {
          const hit =
            t.vendor_name.toLowerCase().includes(q) ||
            t.site_name.toLowerCase().includes(q) ||
            t.district.toLowerCase().includes(q) ||
            t.milestone_label.toLowerCase().includes(q) ||
            t.remarks.toLowerCase().includes(q) ||
            String(t.id).toLowerCase().includes(q) ||
            String(t.amount).includes(q);
          if (!hit) return;
        }
        list.push(t);
      });
    });
    return list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [payments, appliedFilters, searchQuery, vendorOptions]);

  const milestoneCounts = useMemo(
    () => ({
      '70': payments.filter((p) => p.milestone === '70').length,
      '15_1': payments.filter((p) => p.milestone === '15_1').length,
      '15_2': payments.filter((p) => p.milestone === '15_2').length,
      transactions: payments.reduce((s, p) => s + p.transactions.length, 0),
    }),
    [payments]
  );

  // KPI Card stats matching Payment Request + 70% + 15% (2nd) + 15% (3rd)
  const kpiCards = useMemo(() => {
    const p1 = payments.filter((p) => p.milestone === '70');
    const p2 = payments.filter((p) => p.milestone === '15_1');
    const p3 = payments.filter((p) => p.milestone === '15_2');

    const c1 = serverSummary?.bihar_srt_pay_done1 !== undefined ? num(serverSummary.bihar_srt_pay_done1) : p1.filter((r) => r.pay_status === 1).length;
    const pen1 = serverSummary?.bihar_srt_pay_pending1 !== undefined ? num(serverSummary.bihar_srt_pay_pending1) : p1.filter((r) => r.pay_status !== 1).length;
    const c2 = serverSummary?.bihar_srt_pay_done2 !== undefined ? num(serverSummary.bihar_srt_pay_done2) : p2.filter((r) => r.pay_status === 1).length;
    const pen2 = serverSummary?.bihar_srt_pay_pending2 !== undefined ? num(serverSummary.bihar_srt_pay_pending2) : p2.filter((r) => r.pay_status !== 1).length;
    const c3 = serverSummary?.bihar_srt_pay_done3 !== undefined ? num(serverSummary.bihar_srt_pay_done3) : p3.filter((r) => r.pay_status === 1).length;
    const pen3 = serverSummary?.bihar_srt_pay_pending3 !== undefined ? num(serverSummary.bihar_srt_pay_pending3) : p3.filter((r) => r.pay_status !== 1).length;

    const totalComplete = serverSummary?.total_payment_done !== undefined ? num(serverSummary.total_payment_done) : c1 + c2 + c3;
    const totalPending = serverSummary?.total_payment_pending !== undefined ? num(serverSummary.total_payment_pending) : pen1 + pen2 + pen3;

    return { totalComplete, totalPending, c1, pen1, c2, pen2, c3, pen3 };
  }, [payments, serverSummary]);

  // Filtered list
  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const selectedVendorObj = vendorOptions.find((v) => String(v.id) === String(appliedFilters.vendor));
    return payments.filter((item) => {
      if (item.milestone !== activeMilestone) return false;
      const day = normalizeYmd(item.claim_raised_date || item.pay_date);
      if (appliedFilters.fromDate && (!day || day < appliedFilters.fromDate)) return false;
      if (appliedFilters.toDate && (!day || day > appliedFilters.toDate)) return false;
      if (appliedFilters.vendor) {
        const matchId = String(item.vendor_id ?? '') === String(appliedFilters.vendor);
        const matchName =
          selectedVendorObj &&
          item.vendor_name.trim().toLowerCase() === selectedVendorObj.name.trim().toLowerCase();
        if (!matchId && !matchName) return false;
      }
      if (appliedFilters.payStatus !== 'All' && Number(item.pay_status ?? 0) !== Number(appliedFilters.payStatus)) {
        return false;
      }
      if (q) {
        return (
          item.vendor_name.toLowerCase().includes(q) ||
          item.site_name.toLowerCase().includes(q) ||
          item.district.toLowerCase().includes(q) ||
          item.state.toLowerCase().includes(q) ||
          item.claim_approved_by.toLowerCase().includes(q) ||
          item.remarks.toLowerCase().includes(q) ||
          item.claim_invoice.toLowerCase().includes(q) ||
          String(item.claim_amount).includes(q)
        );
      }
      return true;
    });
  }, [payments, appliedFilters, searchQuery, activeMilestone]);

  const activeTableList = activeMilestone === 'transactions' ? allTransactions : filteredPayments;
  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });
  const txnPagination = usePagination(allTransactions, { initialPageSize: 100 });

  // Export columns
  const exportCols: ExportColumn<BiharSRTPaymentItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor_name },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name', accessor: (r) => r.site_name },
      { header: 'Claim Raised Date', accessor: (r) => fmtDate(r.claim_raised_date) },
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice || '-' },
      { header: 'Claim Amount (₹)', accessor: (r) => r.claim_amount },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.claim_approved_date) },
      { header: 'Claim Approved by', accessor: (r) => r.claim_approved_by || '-' },
      { header: `${tabLabel} Date`, accessor: (r) => fmtDate(r.pay_date) },
      { header: `${tabLabel} Amount (₹)`, accessor: (r) => r.pay_amount },
      { header: 'Balance Amount (₹)', accessor: (r) => r.balance_amount },
      { header: 'Remarks', accessor: (r) => r.remarks || '-' },
      { header: `${tabLabel} Status`, accessor: (r) => (PAY_STATUS[r.pay_status] ?? PAY_STATUS[0]).label },
    ],
    [tabLabel]
  );

  const txnExportCols: ExportColumn<BiharSRTPaymentTransaction>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Txn ID', accessor: (r) => `#${r.id}` },
      { header: 'Milestone', accessor: (r) => r.milestone_label },
      { header: 'Vendor', accessor: (r) => r.vendor_name },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name', accessor: (r) => r.site_name },
      { header: 'Payment Date', accessor: (r) => fmtDate(r.date) },
      { header: 'Paid Amount (₹)', accessor: (r) => r.amount },
      { header: 'Balance Amount (₹)', accessor: (r) => r.balance },
      { header: 'Payment Remark', accessor: (r) => r.remarks || '-' },
      { header: 'Status', accessor: (r) => (PAY_STATUS[r.status] ?? PAY_STATUS[0]).label },
    ],
    []
  );

  const getExportValue = <T,>(row: T, col: ExportColumn<T>, index: number): unknown => {
    if (typeof col.accessor === 'function') {
      return col.accessor(row, index);
    }
    return (row as Record<string, unknown>)[col.accessor as string];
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

  const fileBase = `Bihar_SRT_Payment_${activeMilestone}`;
  const fileTitle = `Bihar SRT Payment Request - ${tabLabel}`;

  const openMedia = (file: string) => setLightboxUrl(resolveBiharMediaUrl(file));

  const openPaymentModal = (row: BiharSRTPaymentItem) => {
    setPaymentTarget(row);
    setPaymentAmount(row.pay_amount > 0 ? String(row.pay_amount) : '');
    setPaymentDate(row.pay_date ? row.pay_date.slice(0, 10) : '');
    setPaymentRemarks(row.remarks || '');
    setModalError('');
  };

  const closePaymentModal = () => {
    if (submittingPayment) return;
    setPaymentTarget(null);
    setModalError('');
  };

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;

    const amt = parseFloat(paymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setModalError('Please enter a valid payment amount greater than 0.');
      return;
    }
    if (!paymentDate) {
      setModalError('Payment date is required.');
      return;
    }

    const k = paymentTarget.milestone === '70' ? '1' : paymentTarget.milestone === '15_1' ? '2' : '3';
    const trimmedRemarks = paymentRemarks.trim();
    const payload: Record<string, any> = {
      id: paymentTarget.id,
      update_id: paymentTarget.id,
      [`pay${k}_id`]: paymentTarget.id,
      [`inst_pay${k}`]: amt,
      [`inst_pay${k}_date`]: paymentDate,
      [`inst_pay${k}_remark`]: trimmedRemarks || undefined,
      [`inst_pay${k}_status`]: 1,
      payment_amount: amt,
      pay_amount: amt,
      amount: amt,
      payment_date: paymentDate,
      pay_date: paymentDate,
      date: paymentDate,
      remarks: trimmedRemarks || undefined,
      payment_remark: trimmedRemarks || undefined,
      payment_remarks: trimmedRemarks || undefined,
      status: 1,
    };

    try {
      setSubmittingPayment(true);
      setModalError('');
      setErrorMsg('');

      const res = await biharAdminService.updateSrtPaymentStatus(payload);
      const isError =
        res?.status === false ||
        res?.status === 'error' ||
        res?.success === false ||
        (typeof res?.error === 'string' && res.error.trim().length > 0) ||
        (res?.errors && typeof res.errors === 'object' && Object.keys(res.errors).length > 0);

      if (isError) {
        let msg = res?.message || res?.error || 'Failed to update payment status.';
        if (res?.errors && typeof res.errors === 'object') {
          const details = Object.values(res.errors)
            .flat()
            .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
          if (details.length > 0) {
            msg = res?.message && !details.includes(res.message) ? `${res.message}: ${details.join(', ')}` : details.join(', ');
          }
        }
        throw new Error(msg);
      }

      const milestoneMeta = MILESTONES.find((m) => m.key === paymentTarget.milestone);
      setSuccessMsg(
        res?.message || `${milestoneMeta?.modalTitle || 'Payment'} of ${rupee(amt)} updated successfully for ${paymentTarget.site_name}!`
      );
      setPaymentTarget(null);
      setPaymentAmount('');
      setPaymentDate('');
      setPaymentRemarks('');
      await loadPayments();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update payment status.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const activeModalTitle =
    MILESTONES.find((m) => m.key === paymentTarget?.milestone)?.modalTitle ?? 'Payment';

  return (
    <div className="solar-erp-page" style={{ maxWidth: '100%', margin: '0 auto', paddingBottom: 40 }}>
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Bihar SRT Payment Request"
        subtitle="Track vendor claims and payment milestones (70% / 15% / 15%)"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SRT', href: '/vendor-management/bihar/srt/installation/dashboard' },
          { label: 'Bihar SRT Payment Request' },
        ]}
      />

      {/* ── Error Banner ── */}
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

      {/* ── Success Banner ── */}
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

      {/* ── KPI Cards (Payment Request + 70% / 15% / 15%) ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          }
          tone="accent"
          label="Payment Request"
          value={
            loading ? (
              '-'
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPayStatus('1');
                    setAppliedFilters((p) => ({ ...p, payStatus: '1' }));
                    setActiveMilestone('transactions');
                  }}
                  title="View completed transactions"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#16a34a', cursor: 'pointer' }}
                >
                  {kpiCards.totalComplete}
                </button>
                <span style={{ color: '#94a3b8', fontWeight: 600 }}>/</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPayStatus('0');
                    setAppliedFilters((p) => ({ ...p, payStatus: '0' }));
                    setActiveMilestone('70');
                  }}
                  title="View pending payment requests"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#d97706', cursor: 'pointer' }}
                >
                  {kpiCards.totalPending}
                </button>
              </span>
            )
          }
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
          value={
            loading ? (
              '-'
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('70');
                    setSelectedPayStatus('1');
                    setAppliedFilters((p) => ({ ...p, payStatus: '1' }));
                  }}
                  title="Filter 70% Complete"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#16a34a', cursor: 'pointer' }}
                >
                  {kpiCards.c1}
                </button>
                <span style={{ color: '#94a3b8', fontWeight: 600 }}>/</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('70');
                    setSelectedPayStatus('0');
                    setAppliedFilters((p) => ({ ...p, payStatus: '0' }));
                  }}
                  title="Filter 70% Pending"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#d97706', cursor: 'pointer' }}
                >
                  {kpiCards.pen1}
                </button>
              </span>
            )
          }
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
          value={
            loading ? (
              '-'
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('15_1');
                    setSelectedPayStatus('1');
                    setAppliedFilters((p) => ({ ...p, payStatus: '1' }));
                  }}
                  title="Filter 2nd 15% Complete"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#16a34a', cursor: 'pointer' }}
                >
                  {kpiCards.c2}
                </button>
                <span style={{ color: '#94a3b8', fontWeight: 600 }}>/</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('15_1');
                    setSelectedPayStatus('0');
                    setAppliedFilters((p) => ({ ...p, payStatus: '0' }));
                  }}
                  title="Filter 2nd 15% Pending"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#d97706', cursor: 'pointer' }}
                >
                  {kpiCards.pen2}
                </button>
              </span>
            )
          }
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
          value={
            loading ? (
              '-'
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('15_2');
                    setSelectedPayStatus('1');
                    setAppliedFilters((p) => ({ ...p, payStatus: '1' }));
                  }}
                  title="Filter 3rd 15% Complete"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#16a34a', cursor: 'pointer' }}
                >
                  {kpiCards.c3}
                </button>
                <span style={{ color: '#94a3b8', fontWeight: 600 }}>/</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMilestone('15_2');
                    setSelectedPayStatus('0');
                    setAppliedFilters((p) => ({ ...p, payStatus: '0' }));
                  }}
                  title="Filter 3rd 15% Pending"
                  style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', fontWeight: 800, color: '#d97706', cursor: 'pointer' }}
                >
                  {kpiCards.pen3}
                </button>
              </span>
            )
          }
          sub="Complete / Pending"
        />
      </div>

      {/* ── Filters ── */}
      <div className="asw-filter-card">
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
          Filter By Date, Vendor & Payment Status
        </h4>
        <form onSubmit={handleFilterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="ax-input"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="ax-input"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            />
          </div>
          <div style={{ flex: '1 1 170px', minWidth: 150 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>Vendor</label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="">All Vendors</option>
              {vendorOptions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>Payment Status</label>
            <select
              value={selectedPayStatus}
              onChange={(e) => setSelectedPayStatus(e.target.value)}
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
              style={{ height: 34, padding: '0 14px', fontSize: 12, fontWeight: 600 }}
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

      {/* ── Milestone & Transactions Tabs ── */}
      <div className="asw-milestone-tabs-wrap">
        <div className="asw-milestone-tabs" role="tablist" aria-label="Payment milestones and transactions">
          {[
            ...MILESTONES.map((m) => ({ key: m.key as PaymentMilestoneTab, label: m.label })),
            { key: 'transactions' as PaymentMilestoneTab, label: 'Transactions' },
          ].map((tab) => {
            const active = activeMilestone === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ax-btn asw-milestone-tab ${active ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                style={{ fontWeight: active ? 700 : 500 }}
                onClick={() => {
                  setActiveMilestone(tab.key);
                  setSearchQuery('');
                  pagination.setPage(1);
                  txnPagination.setPage(1);
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    padding: '2px 7px',
                    borderRadius: 9999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: active ? 'rgba(255, 255, 255, 0.25)' : 'var(--ax-surface-subtle, #f1f5f9)',
                    color: active ? '#ffffff' : 'var(--ax-text-strong)',
                  }}
                >
                  {milestoneCounts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div
          className="ax-card__header"
          style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
        >
          <div className="ax-card__titles">
            <h2 className="ax-card__title" style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              {tabLabel}
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '12.5px', color: '#64748b', margin: '4px 0 0' }}>
              Showing {activeTableList.length} record{activeTableList.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="ax-card__actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, site..."
                size="sm"
                ariaLabel="Search payment requests"
              />
              <TableExportToolbar
                onCopy={() =>
                  activeMilestone === 'transactions'
                    ? copyToClipboard(allTransactions, txnExportCols)
                    : copyToClipboard(filteredPayments, exportCols)
                }
                onExportCSV={() =>
                  activeMilestone === 'transactions'
                    ? exportToCSV(allTransactions, txnExportCols, fileBase)
                    : exportToCSV(filteredPayments, exportCols, fileBase)
                }
                onExportExcel={() =>
                  activeMilestone === 'transactions'
                    ? exportToExcel(allTransactions, txnExportCols, fileBase)
                    : exportToExcel(filteredPayments, exportCols, fileBase)
                }
                onExportPDF={() =>
                  activeMilestone === 'transactions'
                    ? exportToPDF(allTransactions, txnExportCols, fileTitle)
                    : exportToPDF(filteredPayments, exportCols, fileTitle)
                }
              />
            </div>
          </div>
        </div>

        {activeMilestone === 'transactions' ? (
          <>
            <div className="ax-table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', width: '100%', fontSize: 12.5 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Txn ID</th>
                    <th className="ax-table__th">Milestone</th>
                    <th className="ax-table__th">Vendor</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Site Name</th>
                    <th className="ax-table__th">Payment Date</th>
                    <th className="ax-table__th">Paid Amount</th>
                    <th className="ax-table__th">Balance Amount</th>
                    <th className="ax-table__th">Payment Remark</th>
                    <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                          <span>Loading transactions from API...</span>
                        </div>
                      </td>
                    </tr>
                  ) : allTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ padding: 0 }}>
                        <TableEmptyState
                          title="No payment transactions found"
                          message={searchQuery ? 'No transactions match your search criteria.' : 'No disbursed or partial payment transactions recorded yet.'}
                          onClear={searchQuery ? () => setSearchQuery('') : undefined}
                          clearLabel="Clear search"
                        />
                      </td>
                    </tr>
                  ) : (
                    (txnPagination.paged ?? []).map((t, idx) => {
                      const globalIdx = (txnPagination.page - 1) * txnPagination.pageSize + idx + 1;
                      return (
                        <tr key={`${t.site_row_id}-${t.milestone}-${t.id}-${idx}`} className="ax-table__row">
                          <td className="ax-table__td ax-num">{globalIdx}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>#{t.id}</td>
                          <td className="ax-table__td">
                            <span className="ax-badge ax-badge--soft ax-badge--info">{t.milestone_label}</span>
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{t.vendor_name}</td>
                          <td className="ax-table__td">{t.district}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: '#1e293b' }}>{t.site_name}</td>
                          <td className="ax-table__td ax-num">{fmtDate(t.date)}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                            {t.amount ? rupee(t.amount) : '-'}
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: t.balance > 0 ? '#d97706' : '#16a34a' }}>
                            {rupee(t.balance)}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.remarks}>
                            {t.remarks || '-'}
                          </td>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <StatusBadge map={PAY_STATUS} value={t.status} />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="ax-card__footer ula-pagination-left" style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
              <Pagination
                currentPage={txnPagination.page}
                totalPages={txnPagination.totalPages}
                pageSize={txnPagination.pageSize}
                totalItems={allTransactions.length}
                onPageChange={txnPagination.setPage}
                onPageSizeChange={txnPagination.setPageSize}
              />
            </div>
          </>
        ) : (
        <>
        <div className="ax-table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', width: '100%', fontSize: 12.5 }}>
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
                <th className="ax-table__th" style={{ textAlign: 'center' }}>{tabLabel} Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={16} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                      <span>Loading payments data from API...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={16} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No payment requests found"
                      message={searchQuery ? 'No records match your search criteria.' : 'No payment requests available.'}
                      onClear={searchQuery ? () => setSearchQuery('') : undefined}
                      clearLabel="Clear search"
                    />
                  </td>
                </tr>
              ) : (
                (pagination.paged ?? []).map((r, idx) => {
                  const globalIdx = (pagination.page - 1) * pagination.pageSize + idx + 1;
                  return (
                    <tr key={`${r.milestone}-${r.id}`} className="ax-table__row">
                      <td className="ax-table__td ax-num">{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.vendor_name}</td>
                      <td className="ax-table__td">{r.state}</td>
                      <td className="ax-table__td">{r.district}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#1e293b' }}>{r.site_name}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.claim_raised_date)}</td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail file={r.claim_invoice} onClick={openMedia} />
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#047857' }}>
                        {r.claim_amount ? rupee(r.claim_amount) : '-'}
                      </td>
                      <td className="ax-table__td ax-num">{fmtDate(r.claim_approved_date)}</td>
                      <td className="ax-table__td">{r.claim_approved_by || '-'}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.pay_date)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>
                        {r.pay_amount ? rupee(r.pay_amount) : '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: r.balance_amount > 0 ? '#d97706' : '#16a34a' }}>
                        <span>{rupee(r.balance_amount)}</span>
                        {r.transactions.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setHistoryRow(r)}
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
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.remarks}>
                        {r.remarks || '-'}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <StatusBadge map={PAY_STATUS} value={r.pay_status} />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {r.pay_status === 1 ? (
                          <button
                            type="button"
                            disabled
                            title={`Payment completed & disbursed (${tabLabel}). Further action is locked.`}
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
                            onClick={() => openPaymentModal(r)}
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

        <div className="ax-card__footer ula-pagination-left" style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            pageSize={pagination.pageSize}
            totalItems={filteredPayments.length}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
          />
        </div>
        </>
        )}
      </section>

      {/* ── Payment Transactions History Modal (More) ── */}
      {historyRow &&
        createPortal(
          <div className="srt-pay-modal" role="dialog" aria-modal="true" aria-labelledby="srt-history-modal-title">
            <div className="srt-pay-modal__backdrop" onClick={() => setHistoryRow(null)} />
            <div ref={historyDialogRef} className="srt-pay-modal__dialog" style={{ maxWidth: 760 }}>
              <div className="srt-pay-modal__header">
                <div>
                  <h3 id="srt-history-modal-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>
                    Payment Transactions — {historyRow.site_name} (#{historyRow.id})
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    {historyRow.vendor_name} • {historyRow.district} • {MILESTONES.find((m) => m.key === historyRow.milestone)?.label}
                  </p>
                </div>
                <button type="button" className="srt-pay-modal__close" onClick={() => setHistoryRow(null)} aria-label="Close modal">
                  ×
                </button>
              </div>
              <div className="srt-pay-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="srt-pay-summary-grid">
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Claim Amount</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>{rupee(historyRow.claim_amount)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Paid</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#16a34a' }}>{rupee(historyRow.pay_amount)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Balance Amount</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: historyRow.balance_amount > 0 ? '#d97706' : '#16a34a' }}>
                      {rupee(historyRow.balance_amount)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Transactions</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#2563eb' }}>{historyRow.transactions.length}</div>
                  </div>
                </div>

                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12.5 }}>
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
                      {historyRow.transactions.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: 20, color: '#64748b' }}>
                            No payment transactions recorded yet.
                          </td>
                        </tr>
                      ) : (
                        historyRow.transactions.map((t, i) => (
                          <tr key={t.id ?? i}>
                            <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{i + 1}</td>
                            <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>#{t.id}</td>
                            <td className="ax-table__td ax-num">{fmtDate(t.date)}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>{rupee(t.amount)}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: t.balance > 0 ? '#d97706' : '#16a34a' }}>
                              {rupee(t.balance)}
                            </td>
                            <td className="ax-table__td">{t.remarks || '-'}</td>
                            <td className="ax-table__td">
                              <StatusBadge map={PAY_STATUS} value={t.status} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="srt-pay-modal__footer">
                <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setHistoryRow(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ── Payment Update Modal ── */}
      {paymentTarget &&
        createPortal(
          <div className="srt-pay-modal" role="dialog" aria-modal="true" aria-labelledby="srt-pay-modal-title">
            <div className="srt-pay-modal__backdrop" onClick={closePaymentModal} />
            <div ref={modalDialogRef} className="srt-pay-modal__dialog">
              <div className="srt-pay-modal__header">
                <div>
                  <h3 id="srt-pay-modal-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)' }}>
                    {activeModalTitle}
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                    Site: {paymentTarget.site_name} • Vendor: {paymentTarget.vendor_name}
                    {paymentTarget.claim_amount ? ` • Claim: ${rupee(paymentTarget.claim_amount)}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="srt-pay-modal__close"
                  onClick={closePaymentModal}
                  disabled={submittingPayment}
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div className="srt-pay-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <p style={{ margin: 0, fontSize: 12.5, color: '#475569' }}>
                    The field labels marked with <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span> are required input fields.
                  </p>

                  {modalError && (
                    <div
                      role="alert"
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        color: '#b91c1c',
                        fontSize: 12.5,
                      }}
                    >
                      {modalError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="srt-pay-amount"
                      style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}
                    >
                      Payment Amount <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      id="srt-pay-amount"
                      type="number"
                      step="any"
                      min="0.01"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="Enter Amount"
                      required
                      className="ax-input"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="srt-pay-date"
                      style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}
                    >
                      Payment Date <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      id="srt-pay-date"
                      type="date"
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      required
                      className="ax-input"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="srt-pay-remarks"
                      style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong, #0f172a)' }}
                    >
                      Remarks
                    </label>
                    <textarea
                      id="srt-pay-remarks"
                      rows={3}
                      value={paymentRemarks}
                      onChange={(e) => setPaymentRemarks(e.target.value)}
                      placeholder="Enter Remarks..."
                      className="ax-textarea"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, resize: 'vertical' }}
                    />
                  </div>
                </div>

                <div className="srt-pay-modal__footer">
                  <button
                    type="button"
                    onClick={closePaymentModal}
                    disabled={submittingPayment}
                    className="ax-btn ax-btn--secondary ax-btn--sm"
                    style={{ height: 34, padding: '0 14px', fontSize: 13 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingPayment}
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    style={{ height: 34, padding: '0 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    {submittingPayment && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
                    {submittingPayment ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* ── Document / Image Lightbox Preview ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              background: '#ffffff',
              borderRadius: 16,
              maxWidth: 720,
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Document Preview</h4>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 260 }}>
              {/\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(lightboxUrl) ? (
                <img src={lightboxUrl} alt="Document Preview" style={{ maxWidth: '100%', maxHeight: 480, objectFit: 'contain' }} />
              ) : (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>📄</div>
                  <h5 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                    {lightboxUrl.split('/').pop() || 'Document'}
                  </h5>
                  <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b' }}>PDF / Scanned Document</p>
                  <a
                    href={lightboxUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, cursor: 'pointer', textDecoration: 'none' }}
                  >
                    Open Document ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BiharSRTInstallationViewPayment;