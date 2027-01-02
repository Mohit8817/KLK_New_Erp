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
import { biharAdminService, getBiharMediaCandidates, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';

/* ───────── Responsive page CSS (Exact Assam SWP Installation Payment Reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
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

/* ── In-Row Invoice Image / PDF Thumbnail Component ── */
const isFileReference = (val?: string | null): boolean => {
  if (!val) return false;
  const s = String(val).trim();
  if (!s || s === '-' || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined') return false;
  return (
    s.includes('/') ||
    s.includes('\\') ||
    /^(https?:)?\/\//i.test(s) ||
    /\.(jpe?g|png|webp|gif|bmp|svg|pdf|avif)($|\?)/i.test(s)
  );
};

const isPdfUrl = (val?: string | null): boolean => /\.pdf($|\?)/i.test(String(val || '').trim());
const isImageUrl = (val?: string | null): boolean => /\.(jpe?g|png|webp|gif|bmp|svg|avif)($|\?)/i.test(String(val || '').trim());

function InvoiceThumbnail({
  rawPath,
  label,
  invoiceNo,
  onOpen,
}: {
  rawPath?: string | null;
  label: string;
  invoiceNo?: string;
  onOpen: (url: string, title: string, isPdf: boolean, candidates: string[]) => void;
}) {
  const clean = String(rawPath || '').trim();
  const candidates = useMemo(() => (isFileReference(clean) ? getBiharMediaCandidates(clean) : []), [clean]);
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setIndex(0);
    setBroken(false);
  }, [clean]);

  if (!clean || clean === '-' || !isFileReference(clean) || candidates.length === 0) {
    if (invoiceNo && invoiceNo !== '-') {
      return (
        <span style={{ fontFamily: 'var(--ax-font-mono, monospace)', fontWeight: 600, color: 'var(--ax-accent)', fontSize: 12 }}>
          {invoiceNo}
        </span>
      );
    }
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>-</span>;
  }

  const currentSrc = candidates[index] || '';
  const isPdf = isPdfUrl(clean);
  const showAsImg = isImageUrl(clean) || (!isPdf && /\.(jpg|jpeg|png|webp)/i.test(currentSrc));

  if (isPdf) {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          onClick={() => onOpen(currentSrc, label, true, candidates)}
          className="ax-btn ax-btn--secondary ax-btn--xs"
          style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px' }}
          title={`Preview PDF ${clean.split('/').pop()}`}
        >
          📄 PDF
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(currentSrc, label, false, candidates)}
      title={`View ${label}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        padding: 0,
        borderRadius: 6,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {broken || !showAsImg ? (
        <span style={{ fontSize: 10, fontWeight: 700, color: '#2563eb' }}>
          {broken ? 'INV' : 'FILE'}
        </span>
      ) : (
        <img
          src={currentSrc}
          alt={label}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => {
            if (index + 1 < candidates.length) {
              setIndex((prev) => prev + 1);
            } else {
              setBroken(true);
            }
          }}
        />
      )}
    </button>
  );
}

/* ───────── Payment Status Helpers (0 = Pending, 1 = Paid, 2 = Partially Paid) ───────── */
const normalizePayStatus = (raw: unknown): 0 | 1 | 2 => {
  if (raw === 1 || raw === '1') return 1;
  if (raw === 2 || raw === '2') return 2;
  if (raw === 0 || raw === '0' || raw === null || raw === undefined || raw === '') return 0;
  const s = String(raw).trim().toLowerCase();
  if (s.includes('partial')) return 2;
  if (s === 'paid' || s === 'complete' || s === 'completed' || s === 'settled') return 1;
  return 0;
};

const getPayStatusLabel = (status: number): string =>
  status === 1 ? 'Paid' : status === 2 ? 'Partially Paid' : 'Pending';

/* ───────── Payment Item Interface ───────── */
export interface BiharSSLPaymentItem {
  id: number;
  created_at: string;
  vendor_id?: number | string;
  vendor_name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  site_count: number;
  claim_invoice: string;
  invoice_raw?: string;
  file?: string;
  amount: number;
  claim_amount?: string;
  claim_approved_date: string;
  claim_approved_by: string;
  remarks: string;
  pay_amount: number;
  balance_amount?: number;
  pay_date: string;
  payment_date?: string;
  payment_by?: string;
  pay_remarks: string;
  payment_remark?: string;
  pay_status: 0 | 1 | 2; // 0: Pending, 1: Paid, 2: Partially Paid
}

export function BiharSSLInstallationPaymentRequest() {
  const [payments, setPayments] = useState<BiharSSLPaymentItem[]>([]);
  const [serverKpis, setServerKpis] = useState<{
    total?: number;
    paid?: number;
    partially?: number;
    pending?: number;
  }>({});
  const [vendorOptions, setVendorOptions] = useState<Array<{ id: number | string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const loadGenRef = useRef(0);

  // Filter form states
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedVendor, setSelectedVendor] = useState('');
  const [selectedPayStatus, setSelectedPayStatus] = useState('All');
  const [appliedFilters, setAppliedFilters] = useState<{
    fromDate: string;
    toDate: string;
    vendor: string;
    payStatus: string;
  }>({ fromDate: '', toDate: '', vendor: '', payStatus: 'All' });

  // Search & Lightbox
  const [searchQuery, setSearchQuery] = useState('');
  const [lightbox, setLightbox] = useState<{
    url: string;
    title: string;
    isPdf: boolean;
    candidates: string[];
    idx: number;
  } | null>(null);

  // Disburse Modal State
  const [disbursePayment, setDisbursePayment] = useState<BiharSSLPaymentItem | null>(null);
  const [disburseAmount, setDisburseAmount] = useState('');
  const [disburseDate, setDisburseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [disburseRemarks, setDisburseRemarks] = useState('');
  const [disburseError, setDisburseError] = useState('');
  const [submittingDisburse, setSubmittingDisburse] = useState(false);

  const loadPayments = useCallback(() => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    biharAdminService
      .getViewSslPayments({
        from: appliedFilters.fromDate || undefined,
        to: appliedFilters.toDate || undefined,
        vendor: appliedFilters.vendor || undefined,
      })
      .then((res: any) => {
        if (loadGenRef.current !== gen) return;
        const d = res?.data && !Array.isArray(res.data) ? res.data : res || {};

        // Build vendor lookup map directly from API response (`data.vendor` / `data.vendors`)
        const vendorMap = new Map<string, string>();
        const parsedVendors: Array<{ id: number | string; name: string }> = [];
        const addVendorList = (vList: any) => {
          if (!Array.isArray(vList)) return;
          vList.forEach((v: any) => {
            if (!v || typeof v !== 'object') return;
            const idKey = v.id !== undefined && v.id !== null ? String(v.id).trim() : '';
            const codeKey = v.vendor_id !== undefined && v.vendor_id !== null ? String(v.vendor_id).trim() : '';
            const displayName = String(v.company || v.firm_name || v.name || v.vendors?.name || v.vendor_name || '').trim();
            if (!displayName) return;
            if (idKey && !vendorMap.has(idKey)) vendorMap.set(idKey, displayName);
            if (codeKey && !vendorMap.has(codeKey)) vendorMap.set(codeKey, displayName);
            if (idKey) parsedVendors.push({ id: idKey, name: displayName });
          });
        };
        addVendorList(d.vendor);
        addVendorList(d.vendors);
        addVendorList(res?.vendor);
        addVendorList(res?.vendors);
        if (parsedVendors.length > 0) {
          setVendorOptions(parsedVendors);
        }

        // Capture backend KPI summary fields (`total_payment_request`, `bihar_ssl_complete`, `bihar_ssl_pending`)
        const nextServerKpis: { total?: number; paid?: number; partially?: number; pending?: number } = {};
        const numOrUndef = (v: unknown) => {
          if (v === undefined || v === null || v === '') return undefined;
          const n = Number(v);
          return Number.isFinite(n) ? n : undefined;
        };
        nextServerKpis.total = numOrUndef(d.total_payment_request ?? res?.total_payment_request);
        nextServerKpis.paid = numOrUndef(d.bihar_ssl_complete ?? d.bihar_ssl_paid ?? res?.bihar_ssl_complete);
        nextServerKpis.partially = numOrUndef(
          d.bihar_ssl_partially ?? d.bihar_ssl_partial ?? d.bihar_ssl_partially_paid ?? res?.bihar_ssl_partially
        );
        nextServerKpis.pending = numOrUndef(d.bihar_ssl_pending ?? res?.bihar_ssl_pending);
        setServerKpis(nextServerKpis);

        // Extract payment list array (explicitly skipping `vendor` / `vendors` lookup arrays)
        const extractList = (obj: any): any[] => {
          const candidates = [
            d.paymentrequest?.data,
            d.paymentrequest,
            d.payment_request?.data,
            d.payment_request,
            d.payment_requests?.data,
            d.payment_requests,
            d.payments?.data,
            d.payments,
            d.payment?.data,
            d.payment,
            d.claimrequest?.data,
            d.claimrequest,
            d.claims?.data,
            d.claims,
            d.list?.data,
            d.list,
            d.rows,
            d.data?.data,
            d.data,
            obj?.paymentrequest?.data,
            obj?.paymentrequest,
            obj?.payments?.data,
            obj?.payments,
            Array.isArray(obj?.data) ? obj.data : null,
            Array.isArray(obj) ? obj : null,
          ];
          for (const c of candidates) {
            if (Array.isArray(c)) return c;
          }
          // Generic fallback: any array property on `d` that is NOT the vendor lookup array
          if (d && typeof d === 'object') {
            for (const [k, v] of Object.entries(d)) {
              if (Array.isArray(v) && !/^(vendor|vendors|errors|users|districts|blocks|panchayats)$/i.test(k)) {
                return v;
              }
            }
          }
          return [];
        };

        const raw = extractList(res);

        const list: BiharSSLPaymentItem[] = raw.map((r: any, idx: number) => {
          const vendorRawKey = String(r.vendor_id ?? (typeof r.vendor !== 'object' ? r.vendor : '') ?? '').trim();
          const vendorNameFromObj =
            typeof r.vendor === 'object' && r.vendor !== null
              ? r.vendor.company || r.vendor.firm_name || r.vendor.name || r.vendor.vendor_name
              : typeof r.vendors === 'object' && r.vendors !== null
              ? r.vendors.company || r.vendors.firm_name || r.vendors.name || r.vendors.vendor_name
              : '';
          const vendorNameResolved =
            String(r.vendors?.name || r.vendor_name || r.firm_name || vendorNameFromObj || '').trim() ||
            (vendorRawKey && vendorMap.get(vendorRawKey)) ||
            (vendorRawKey && isNaN(Number(vendorRawKey)) ? vendorRawKey : '') ||
            (vendorRawKey ? '-' : 'Vendor');

          const rawFileCandidate =
            r.file ||
            r.file_url ||
            r.invoice_file ||
            r.invoice_image ||
            r.claim_file ||
            r.claim_doc ||
            r.invoice_doc ||
            r.bill_file ||
            r.bill_image ||
            r.document ||
            (isFileReference(r.claim_invoice) ? r.claim_invoice : '') ||
            (isFileReference(r.invoice) ? r.invoice : '') ||
            '';
          const cleanRawFile = String(rawFileCandidate || '').trim().replace(/\\\//g, '/').replace(/\\/g, '/');
          const invoiceLabel = String(r.claim_invoice || r.invoice || r.invoice_no || `INV-${r.id || idx + 1}`).trim();
          const rawState = String(r.state || 'Bihar').trim();
          const stateFormatted = rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1) : 'Bihar';

          const totalAmt = Number(r.amount ?? r.claim_amount ?? 0);
          const rawTxns: any[] = Array.isArray(r.allpayment)
            ? r.allpayment
            : Array.isArray(r.all_payment)
            ? r.all_payment
            : Array.isArray(r.transactions)
            ? r.transactions
            : [];
          const sortedTxns = rawTxns
            .slice()
            .sort((a: any, b: any) =>
              String(a.date || a.pay_date || a.payment_date || a.created_at || '').localeCompare(
                String(b.date || b.pay_date || b.payment_date || b.created_at || '')
              )
            );
          const lastTxn = sortedTxns[sortedTxns.length - 1];
          const paidFromTxns = sortedTxns.reduce(
            (sum: number, t: any) => sum + Number(t.amount ?? t.pay_amount ?? t.payment_amount ?? 0),
            0
          );
          const paidAmt = paidFromTxns || Number(r.pay_amount ?? r.paid_amount ?? 0);
          const rawStatus = r.pay_status ?? r.payment_status ?? r.status;

          const approvedByName =
            typeof r.approved_user === 'object' && r.approved_user !== null
              ? r.approved_user.name
              : typeof r.claim_approved_user === 'object' && r.claim_approved_user !== null
              ? r.claim_approved_user.name
              : r.claim_approved_by_name || r.approved_by_name || r.claim_approved_by || r.approved_by || '-';

          const paymentByName =
            typeof r.payment_user === 'object' && r.payment_user !== null
              ? r.payment_user.name
              : typeof lastTxn?.payment_user === 'object' && lastTxn.payment_user !== null
              ? lastTxn.payment_user.name
              : r.payment_by_name ||
                r.paid_by_name ||
                r.payment_by ||
                r.paid_by ||
                lastTxn?.payment_by_name ||
                lastTxn?.payment_by ||
                '-';

          const joinedTxnRemarks = sortedTxns
            .map((t: any) => String(t.pay_remarks || t.payment_remark || t.payment_remarks || t.remarks || '').trim())
            .filter(Boolean)
            .join(' | ');

          return {
            id: r.id || idx + 1,
            created_at: r.created_at || r.claim_date || '-',
            vendor_id: vendorRawKey || undefined,
            vendor_name: vendorNameResolved,
            state: stateFormatted,
            district: r.district || '-',
            block: r.block || '-',
            panchayat: r.panchayat || r.panchyat || '-',
            site_count: Number(r.site_count ?? r.sitecount ?? (Array.isArray(r.sites) ? r.sites.length : 1)),
            claim_invoice: invoiceLabel,
            invoice_raw: cleanRawFile,
            file: resolveBiharMediaUrl(cleanRawFile),
            amount: Number.isFinite(totalAmt) ? totalAmt : 0,
            claim_approved_date: r.claim_approved_date || r.approved_date || '-',
            claim_approved_by: String(approvedByName || '-'),
            remarks: r.remarks || r.remark || '-',
            pay_amount: Number.isFinite(paidAmt) ? paidAmt : 0,
            balance_amount: Number(r.balance_amount ?? Math.max(0, totalAmt - paidAmt)),
            pay_date: r.pay_date || r.payment_date || lastTxn?.date || lastTxn?.pay_date || lastTxn?.payment_date || '',
            payment_by: String(paymentByName || '-'),
            pay_remarks: r.pay_remarks || r.payment_remark || r.payment_remarks || joinedTxnRemarks || '',
            pay_status: normalizePayStatus(rawStatus),
          };
        });

        setPayments(list);
      })
      .catch((err: any) => {
        if (loadGenRef.current !== gen) return;
        console.warn('Failed to load SSL payments:', err);
        setErrorMsg(err?.message || 'Failed to connect to SSL payment API.');
        setPayments([]);
      })
      .finally(() => {
        if (loadGenRef.current !== gen) return;
        setLoading(false);
      });
  }, [appliedFilters]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  // Fallback vendor load only if payment response didn't include `data.vendor`
  useEffect(() => {
    if (vendorOptions.length > 0) return;
    let alive = true;
    biharAdminService
      .getSslAssignMaster()
      .then((res: any) => {
        if (!alive) return;
        const list = res?.vendors || res?.data?.vendors || res?.data || (Array.isArray(res) ? res : []);
        if (Array.isArray(list)) {
          setVendorOptions(
            list.map((v: any) => ({
              id: v.id || v.vendor_id,
              name: v.company || v.firm_name || v.name || v.vendors?.name || v.vendor_name || '-',
            }))
          );
        }
      })
      .catch((err) => console.warn('Failed to load payment vendors:', err));
    return () => {
      alive = false;
    };
  }, [vendorOptions.length]);

  // Escape key closes lightbox
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  // Vendor options for filter dropdown (from master API + loaded payments fallback)
  const vendorFilterOptions = useMemo(() => {
    const map = new Map<string, string | number>();
    vendorOptions.forEach((v) => {
      if (v.name) map.set(v.name, v.id);
    });
    payments.forEach((p) => {
      if (p.vendor_name && p.vendor_name !== 'Vendor' && p.vendor_name !== '-' && !map.has(p.vendor_name)) {
        map.set(p.vendor_name, p.vendor_id || p.id || p.vendor_name);
      }
    });
    return Array.from(map.entries()).map(([name, id]) => ({ id, name }));
  }, [vendorOptions, payments]);

  // Computed KPI Summary (uses backend summary counts when present & unfiltered)
  const paymentDetail = useMemo(() => {
    const rowPaid = payments.filter((p) => p.pay_status === 1).length;
    const rowPartially = payments.filter((p) => p.pay_status === 2).length;
    const rowPending = payments.filter((p) => p.pay_status === 0).length;
    const hasFilter = Boolean(appliedFilters.fromDate || appliedFilters.toDate || appliedFilters.vendor);
    return {
      total: !hasFilter && serverKpis.total !== undefined ? serverKpis.total : payments.length,
      paid: !hasFilter && serverKpis.paid !== undefined ? serverKpis.paid : rowPaid,
      partially: !hasFilter && serverKpis.partially !== undefined ? serverKpis.partially : rowPartially,
      pending: !hasFilter && serverKpis.pending !== undefined ? serverKpis.pending : rowPending,
    };
  }, [payments, serverKpis, appliedFilters]);

  // Apply filters
  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedFilters({
      fromDate,
      toDate,
      vendor: selectedVendor,
      payStatus: selectedPayStatus,
    });
  };

  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setSelectedVendor('');
    setSelectedPayStatus('All');
    setAppliedFilters({ fromDate: '', toDate: '', vendor: '', payStatus: 'All' });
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

  // Filtered Payments List
  const filteredPayments = useMemo(() => {
    return payments.filter((item) => {
      // Date filter
      const itemDate = normalizeYmd(item.created_at || item.claim_approved_date || item.pay_date);
      if (appliedFilters.fromDate && (!itemDate || itemDate < appliedFilters.fromDate)) return false;
      if (appliedFilters.toDate && (!itemDate || itemDate > appliedFilters.toDate)) return false;

      // Vendor filter
      if (appliedFilters.vendor) {
        const vTarget = appliedFilters.vendor.trim().toLowerCase();
        const vName = (item.vendors?.name || item.vendor_name || '').trim().toLowerCase();
        const vId = String(item.vendor_id ?? '').trim().toLowerCase();
        if (vName !== vTarget && vId !== vTarget) return false;
      }

      // Pay status filter
      if (appliedFilters.payStatus !== 'All') {
        const stNum = Number(appliedFilters.payStatus);
        if (Number(item.pay_status ?? 0) !== stNum) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const vendor = (item.vendors?.name || item.vendor_name || '').toLowerCase();
        const invoice = (item.claim_invoice || '').toLowerCase();
        const district = (item.district || '').toLowerCase();
        const block = (item.block || '').toLowerCase();
        const panchayat = (item.panchayat || '').toLowerCase();
        const remarks = (item.remarks || '').toLowerCase();
        const amtStr = String(item.amount || '');

        return (
          vendor.includes(q) ||
          invoice.includes(q) ||
          district.includes(q) ||
          block.includes(q) ||
          panchayat.includes(q) ||
          remarks.includes(q) ||
          amtStr.includes(q)
        );
      }

      return true;
    });
  }, [payments, appliedFilters, searchQuery]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedFilters, searchQuery]);

  // Disburse submit handler
  const handleDisburseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!disbursePayment) return;
    if (disbursePayment.pay_status === 1) {
      setDisburseError('This payment is already marked as Paid.');
      return;
    }
    setDisburseError('');

    const amt = parseFloat(disburseAmount);
    if (isNaN(amt) || amt <= 0) {
      setDisburseError('Please enter a valid disbursement amount greater than 0.');
      return;
    }

    setSubmittingDisburse(true);
    try {
      await biharAdminService.updateSslPaymentStatus({
        update_id: disbursePayment.id,
        id: disbursePayment.id,
        payment_date: disburseDate,
        date: disburseDate,
        payment_amount: amt,
        amount: amt,
        payment_remarks: disburseRemarks || `Disbursed ₹ ${amt.toLocaleString('en-IN')}`,
        remarks: disburseRemarks || `Disbursed ₹ ${amt.toLocaleString('en-IN')}`,
      });

      const totalAmount = Number(disbursePayment.amount || 0);
      const currentPaid = Number(disbursePayment.pay_amount || 0);
      const newPaid = currentPaid + amt;
      const newStatus: 0 | 1 | 2 = newPaid >= totalAmount ? 1 : 2;

      setPayments((prev) =>
        prev.map((item) =>
          item.id === disbursePayment.id
            ? {
                ...item,
                pay_amount: newPaid,
                pay_date: disburseDate,
                payment_date: disburseDate,
                pay_remarks: disburseRemarks || `Disbursed ₹ ${amt.toLocaleString('en-IN')}`,
                payment_remark: disburseRemarks || `Disbursed ₹ ${amt.toLocaleString('en-IN')}`,
                pay_status: newStatus,
              }
            : item
        )
      );

      setSuccessMsg(`Payment of ₹ ${amt.toLocaleString('en-IN')} recorded successfully for Claim #${disbursePayment.id}!`);
      setDisbursePayment(null);
      loadPayments();
    } catch (err: any) {
      setDisburseError(err?.message || 'Failed to record disbursement payment.');
    } finally {
      setSubmittingDisburse(false);
    }
  };

  // Export columns
  const exportCols: ExportColumn<BiharSSLPaymentItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'State', accessor: (r) => r.state },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name },
      { header: 'Site Count', accessor: (r) => r.site_count },
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice },
      { header: 'Claim Amount (₹)', accessor: (r) => r.amount },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.claim_approved_date) },
      { header: 'Claim Approved by', accessor: (r) => r.claim_approved_by || '-' },
      { header: 'Payment Date', accessor: (r) => fmtDate(r.pay_date) },
      { header: 'Payment By', accessor: (r) => r.payment_by || '-' },
      { header: 'Pay Amount (₹)', accessor: (r) => r.pay_amount },
      { header: 'Payment Remark', accessor: (r) => r.pay_remarks || '-' },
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

  const fileBase = 'Bihar_SSL_Installation_Payment_Data';
  const fileTitle = 'View Bihar SSL Payment';

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>
      <style>{`
        .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; }
        @media (max-width: 760px) {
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
          .ax-modal { padding: 10px !important; align-items: flex-end !important; }
          .ax-modal__dialog { width: 100% !important; max-width: 100% !important; max-height: 92vh !important; border-radius: 14px !important; }
          .ax-modal__header { padding: 14px 16px !important; }
          .ax-modal__body { padding: 14px 16px !important; max-height: calc(92vh - 115px) !important; }
          .ax-modal__footer { padding: 12px 16px !important; flex-wrap: wrap; gap: 8px; }
        }
        @media (max-width: 340px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <PageHead
        title="View Bihar SSL Payment"
        subtitle="Disburse vendor claim payments, manage milestone releases, and track outstanding balances"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: 'View Bihar SSL Payment' },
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

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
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
          value={paymentDetail.total}
          sub="Approved vendor claim vouchers"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Paid"
          value={paymentDetail.paid}
          sub="Fully settled in accounts"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="cyan"
          label="Partially Paid"
          value={paymentDetail.partially}
          sub="Partial balance pending release"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="amber"
          label="Pending Payments"
          value={paymentDetail.pending}
          sub="Awaiting finance payment order"
        />
      </div>

      {/* ── Filter By Date & Status Card ── */}
      <div className="asw-filter-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
            Filter By Date & Status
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
              <option value="">All Vendors</option>
              {vendorFilterOptions.map((v) => (
                <option key={v.id} value={v.name}>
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
              value={selectedPayStatus}
              onChange={(e) => setSelectedPayStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              <option value="1">Paid</option>
              <option value="2">Partially Paid</option>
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

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Bihar SSL Payment</h2>
            <p className="ax-card__subtitle">
              Showing {filteredPayments.length} claim payment voucher{filteredPayments.length === 1 ? '' : 's'}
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
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, invoice, block..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredPayments, exportCols)}
                onExportCSV={() => exportToCSV(filteredPayments, exportCols, fileBase)}
                onExportExcel={() => exportToExcel(filteredPayments, exportCols, fileBase)}
                onExportPDF={() => exportToPDF(filteredPayments, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1400 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Site Count</th>
                <th className="ax-table__th">Claim Invoice</th>
                <th className="ax-table__th">Claim Amount</th>
                <th className="ax-table__th">Claim Approved Date</th>
                <th className="ax-table__th">Claim Approved by</th>
                <th className="ax-table__th">Payment Date</th>
                <th className="ax-table__th">Payment By</th>
                <th className="ax-table__th">Pay Amount</th>
                <th className="ax-table__th">Payment Remark</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading payment records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <TableEmptyState
                      title="No payment records found"
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No approved claims pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: BiharSSLPaymentItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const totalAmt = Number(row.amount || 0);
                  const paidAmt = Number(row.pay_amount || 0);
                  const balAmt = Math.max(0, totalAmt - paidAmt);

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{row.state || 'Bihar'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.vendor_name}
                      </td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'center', fontWeight: 600 }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '2px 8px' }}>
                          {row.site_count}
                        </span>
                      </td>
                      <td className="ax-table__td">
                        <InvoiceThumbnail
                          rawPath={row.invoice_raw || row.file || row.claim_invoice}
                          invoiceNo={row.claim_invoice}
                          label={`Claim #${row.id} Invoice`}
                          onOpen={(url, title, isPdf, candidates) =>
                            setLightbox({ url, title, isPdf, candidates, idx: 0 })
                          }
                        />
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        ₹ {totalAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.claim_approved_date)}</td>
                      <td className="ax-table__td">{row.claim_approved_by || '-'}</td>
                      <td className="ax-table__td">{fmtDate(row.pay_date)}</td>
                      <td className="ax-table__td">{row.payment_by || '-'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                        ₹ {paidAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.pay_remarks}>
                        {row.pay_remarks || '-'}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {row.pay_status === 1 || (totalAmt > 0 && balAmt <= 0) ? (
                          <button
                            type="button"
                            disabled
                            title="Payment has been fully settled (Locked)"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              background: '#f1f5f9',
                              color: '#94a3b8',
                              border: '1px solid #cbd5e1',
                              fontSize: '11px',
                              fontWeight: 700,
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
                            onClick={() => {
                              setDisbursePayment(row);
                              setDisburseAmount(balAmt > 0 ? String(balAmt) : String(totalAmt));
                              setDisburseRemarks('');
                              setDisburseError('');
                            }}
                            style={{
                              padding: '4px 12px',
                              borderRadius: 6,
                              background: '#2563eb',
                              color: '#ffffff',
                              border: 'none',
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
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
      </section>

      {/* ── Action Disbursement Modal ── */}
      <Modal
        open={Boolean(disbursePayment)}
        onClose={() => {
          if (!submittingDisburse) setDisbursePayment(null);
        }}
        title="Disburse Vendor Payment"
        subtitle={
          disbursePayment
            ? `Claim ID #${disbursePayment.id} • Total Amount: ₹ ${Number(disbursePayment.amount || 0).toLocaleString('en-IN')}`
            : ''
        }
        maxWidth={500}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setDisbursePayment(null)}
              disabled={submittingDisburse}
              style={{
                padding: '7px 16px',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 8,
                background: '#ffffff',
                color: '#334155',
                border: '1px solid #cbd5e1',
                cursor: submittingDisburse ? 'not-allowed' : 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDisburseSubmit}
              disabled={submittingDisburse}
              style={{
                padding: '7px 18px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: 6,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {submittingDisburse && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Record Payment
            </button>
          </>
        }
      >
        <form onSubmit={handleDisburseSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {disburseError && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                borderRadius: 8,
                fontSize: 12.5,
              }}
            >
              ✕ {disburseError}
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Disbursement Amount (₹) <span style={{ color: '#ef4444' }}>*</span>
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
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Disbursement Date <span style={{ color: '#ef4444' }}>*</span>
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
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Payment Remarks / UTR Reference
            </label>
            <textarea
              rows={3}
              value={disburseRemarks}
              onChange={(e) => setDisburseRemarks(e.target.value)}
              placeholder="Enter bank transfer UTR or remarks..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Document / Invoice Lightbox Preview Modal ── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Invoice document preview"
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
              maxWidth: 860,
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
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                {lightbox.title || 'Invoice Document Preview'}
              </h4>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setLightbox(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: 20,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              {lightbox.isPdf ? (
                <iframe
                  src={lightbox.url}
                  title={lightbox.title || 'Invoice PDF Preview'}
                  style={{ width: '100%', height: 500, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff' }}
                />
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.title || 'Invoice Document Preview'}
                  style={{ maxWidth: '100%', maxHeight: 500, objectFit: 'contain' }}
                  onError={() => {
                    if (lightbox.idx + 1 < lightbox.candidates.length) {
                      const nextIdx = lightbox.idx + 1;
                      setLightbox((prev) =>
                        prev ? { ...prev, idx: nextIdx, url: prev.candidates[nextIdx] } : null
                      );
                    }
                  }}
                />
              )}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 10,
                padding: '12px 20px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <a
                href={lightbox.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="ax-btn ax-btn--secondary ax-btn--sm"
                style={{ textDecoration: 'none' }}
              >
                Open / Download ↗
              </a>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="ax-btn ax-btn--primary ax-btn--sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BiharSSLInstallationPaymentRequest;
