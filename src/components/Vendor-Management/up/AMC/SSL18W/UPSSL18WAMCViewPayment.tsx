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
  upSsl18wAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  extractAmcLinkedSites,
  downloadUpAmcMediaFile,
  type UpSsl18wAmcPaymentRecord,
  type UpSsl18wAmcPaymentDetailSummary,
  type UpVendorItem,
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
      justify-content: stretch;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      width: 100%;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { min-width: 0; max-width: none; width: 100%; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { justify-self: end; }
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

/* ───────── Shared KPI Card Component ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const KPI_TONES: Record<KpiTone, { color: string; bg: string }> = {
  accent: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.12)' },
  cyan: { color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)' },
  emerald: { color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
  amber: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
  violet: { color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)' },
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
  value: number | string;
  sub: string;
}) {
  const t = KPI_TONES[tone];
  return (
    <div
      style={{
        background: 'var(--ax-surface, #ffffff)',
        border: '1px solid var(--ax-border, #e2e8f0)',
        borderRadius: 12,
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-muted, #64748b)' }}>{label}</span>
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: t.bg,
            color: t.color,
          }}
        >
          <span style={{ width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
        </span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>{sub}</div>
    </div>
  );
}

/* ───────── Format Date Helper ───────── */
function fmtDate(d?: string | null): string {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const calcPaidAmount = (row: UpSsl18wAmcPaymentRecord): number => {
  if (row.pay_amount !== undefined && row.pay_amount !== null && row.pay_amount !== '') {
    return Number(row.pay_amount) || 0;
  }
  if (row.paid_amount !== undefined && row.paid_amount !== null && row.paid_amount !== '') {
    return Number(row.paid_amount) || 0;
  }
  if (Array.isArray(row.allpayment) && row.allpayment.length > 0) {
    return row.allpayment.reduce((sum: number, p: any) => sum + (Number(p?.amount ?? p?.pay_amount ?? 0) || 0), 0);
  }
  return 0;
};

/* ───────── Media Thumbnail Helper ───────── */
function MediaFileThumbnail({ file, onClick }: { file?: string | null; onClick: (url: string) => void }) {
  if (!file) return <span style={{ color: 'var(--ax-text-muted, #64748b)', fontSize: 12 }}>—</span>;
  const candidates = getUpAmcMediaCandidates(file, 'ssl18w');
  const url = candidates[0] || resolveUpAmcMediaUrl(file, 'ssl18w');
  const isPdf = /\.pdf($|\?)/i.test(file);
  const isHeic = /\.heic($|\?)/i.test(file);
  const isImage = /\.(jpe?g|png|webp|gif|bmp|svg)($|\?)/i.test(file);

  return (
    <div
      onClick={(e) => {
        const activeSrc = e.currentTarget.querySelector('img')?.getAttribute('src');
        onClick(activeSrc || url);
      }}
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
      {isImage ? (
        <img
          src={url}
          alt="Thumbnail"
          data-idx="0"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            const imgEl = e.currentTarget;
            const next = Number(imgEl.getAttribute('data-idx') || '0') + 1;
            if (next < candidates.length) {
              imgEl.setAttribute('data-idx', String(next));
              imgEl.src = candidates[next];
              return;
            }
            imgEl.style.display = 'none';
            if (imgEl.parentElement && !imgEl.parentElement.querySelector('.media-fallback-img')) {
              const span = document.createElement('span');
              span.className = 'media-fallback-img';
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = '#2563eb';
              imgEl.parentElement.appendChild(span);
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

export function UPSSL18WAMCViewPayment() {
  const [payments, setPayments] = useState<UpSsl18wAmcPaymentRecord[]>([]);
  const [vendors, setVendors] = useState<UpVendorItem[]>([]);
  const [vendorMap, setVendorMap] = useState<Record<string, string>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [detailsPayment, setDetailsPayment] = useState<UpSsl18wAmcPaymentRecord | null>(null);
  const [paymentDetail, setPaymentDetail] = useState<UpSsl18wAmcPaymentDetailSummary>({
    total: 0,
    complete: 0,
    partially: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filters
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [selectedPayStatus, setSelectedPayStatus] = useState<string>('All');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Action Disbursement Modal
  const [disbursePayment, setDisbursePayment] = useState<UpSsl18wAmcPaymentRecord | null>(null);
  const [disburseAmount, setDisburseAmount] = useState<string>('');
  const [disburseDate, setDisburseDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [disburseRemarks, setDisburseRemarks] = useState<string>('');
  const [submittingDisburse, setSubmittingDisburse] = useState<boolean>(false);

  // Helper to reliably resolve vendor name
  const getVendorName = useCallback(
    (vendorId?: string | number | null, itemVendors?: { name?: string } | null, rowVendorName?: string) => {
      if (itemVendors?.name) return itemVendors.name;
      if (rowVendorName) return rowVendorName;
      if (!vendorId) return '—';
      const strId = String(vendorId);
      const found = vendors.find((v) => String(v.id) === strId || String((v as any).vendor_id) === strId);
      if (found?.name) return found.name;
      if (vendorMap[strId]) return vendorMap[strId];
      return `Vendor ${vendorId}`;
    },
    [vendors, vendorMap]
  );

  // Fetch API: GET /up/ssl18w/amc/view-payment
  const fetchPayments = useCallback(
    async (overrideParams?: { from_date?: string; to_date?: string; vendor?: string; status?: string }) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = {
          from_date: overrideParams?.from_date !== undefined ? overrideParams.from_date : fromDate || undefined,
          to_date: overrideParams?.to_date !== undefined ? overrideParams.to_date : toDate || undefined,
          vendor: overrideParams?.vendor !== undefined ? overrideParams.vendor : selectedVendor || undefined,
          status:
            overrideParams?.status !== undefined
              ? overrideParams.status
              : selectedPayStatus !== 'All'
              ? selectedPayStatus
              : undefined,
        };

        const [res, assignFormRes] = await Promise.allSettled([
          upSsl18wAmcAdminService.getViewPayment(params),
          upSsl18wAmcAdminService.getAssignData(),
        ]);

        if (res.status === 'fulfilled') {
          setPayments(res.value.payments || []);
          setPaymentDetail(res.value.payment_detail || { total: 0, complete: 0, partially: 0, pending: 0 });
          if (res.value.vendors && res.value.vendors.length > 0) {
            setVendors(res.value.vendors);
          }
        } else {
          throw res.reason;
        }

        const vMap: Record<string, string> = {};
        if (assignFormRes.status === 'fulfilled' && assignFormRes.value?.vendors) {
          for (const v of assignFormRes.value.vendors) {
            if (v?.id != null && v?.name) vMap[String(v.id)] = v.name;
            if (v?.vendor_id != null && v?.name) vMap[String(v.vendor_id)] = v.name;
          }
          if (!res.status || !(res as any).value?.vendors?.length) {
            setVendors(assignFormRes.value.vendors);
          }
        }
        if (res.status === 'fulfilled' && res.value.vendors) {
          for (const v of res.value.vendors) {
            if (v?.id != null && v?.name) vMap[String(v.id)] = v.name;
          }
        }
        setVendorMap(vMap);
      } catch (err: any) {
        console.error('Failed to load SSL 18W AMC payments:', err);
        setErrorMsg(err?.message || 'Failed to fetch UP SSL 18W AMC payment records.');
      } finally {
        setLoading(false);
      }
    },
    [fromDate, toDate, selectedVendor, selectedPayStatus]
  );

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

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
    setSelectedPayStatus('All');
    setSearchQuery('');
    fetchPayments({ from_date: '', to_date: '', vendor: '', status: '' });
  };

  // Submit Disbursement Modal (POST /up/ssl18w/amc/update-payment-status)
  const handleDisburseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disbursePayment) return;
    const amt = parseFloat(disburseAmount);
    if (isNaN(amt) || amt <= 0) {
      return setErrorMsg('Please enter a valid disbursement amount greater than 0.');
    }
    if (!disburseDate) {
      return setErrorMsg('Disbursement date is required.');
    }

    setSubmittingDisburse(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await upSsl18wAmcAdminService.updatePaymentStatus({
        id: disbursePayment.id,
        amount: amt,
        date: disburseDate,
        remarks: disburseRemarks.trim() || undefined,
      });

      setSuccessMsg(res.message || 'Payment updated successfully!');
      setDisbursePayment(null);
      setDisburseAmount('');
      setDisburseRemarks('');
      fetchPayments();
    } catch (err: any) {
      console.error('Payment update error:', err);
      setErrorMsg(err?.message || 'Failed to update payment disbursement.');
    } finally {
      setSubmittingDisburse(false);
    }
  };

  // Filtered payments
  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((item) => {
      const vName = getVendorName(item.vendor_id ?? item.vendor, item.vendors, item.vendor_name).toLowerCase();
      const siteTexts = extractAmcLinkedSites(item as Record<string, unknown>)
        .map((s) =>
          [s.id, s.beneficiary_name, s.beneficiary_contact, s.district, s.block, s.village, s.month_year]
            .filter(Boolean)
            .join(' ')
        )
        .join(' ')
        .toLowerCase();
      const sName = (item.site_name || item.sites || '').toString().toLowerCase();
      const amtStr = String(item.amount || '');
      const payAmtStr = String(calcPaidAmount(item));
      const remarks = (item.remarks || '').toLowerCase();
      const approvedRemarks = (item.approved_remarks || '').toLowerCase();
      const payRemarks = (item.pay_remarks || '').toLowerCase();
      const bankName = (item.bank_name || '').toLowerCase();
      const idStr = String(item.id);
      return (
        vName.includes(q) ||
        siteTexts.includes(q) ||
        sName.includes(q) ||
        amtStr.includes(q) ||
        payAmtStr.includes(q) ||
        remarks.includes(q) ||
        approvedRemarks.includes(q) ||
        payRemarks.includes(q) ||
        bankName.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [payments, searchQuery, getVendorName]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });

  // Export Columns definition
  const exportCols: ExportColumn<UpSsl18wAmcPaymentRecord>[] = useMemo(
    () => [
      { header: 'S.No.', accessor: (_r: UpSsl18wAmcPaymentRecord, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Date', accessor: (r: UpSsl18wAmcPaymentRecord) => fmtDate(r.date || r.created_at) },
      { header: 'Vendor', accessor: (r: UpSsl18wAmcPaymentRecord) => getVendorName(r.vendor_id ?? r.vendor, r.vendors, r.vendor_name) },
      {
        header: 'Sites / Units',
        accessor: (r: UpSsl18wAmcPaymentRecord) => {
          const list = extractAmcLinkedSites(r as Record<string, unknown>)
            .map((s) => [s.beneficiary_name, s.village || s.panchayat, s.district, s.month_year].filter(Boolean).join(' · ') || (s.id ? `${s.id}` : ''))
            .filter(Boolean);
          return list.length > 0 ? list.join(' | ') : r.site_name || r.sites || '—';
        },
      },
      {
        header: 'Invoice',
        accessor: (r: UpSsl18wAmcPaymentRecord) => {
          const p = r.file || r.bill_invoice || r.invoice;
          return p ? resolveUpAmcMediaUrl(p, 'ssl18w') : '—';
        },
      },
      { header: 'Amount', accessor: (r: UpSsl18wAmcPaymentRecord) => `₹ ${Number(r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Remarks', accessor: (r: UpSsl18wAmcPaymentRecord) => r.remarks || '—' },
      { header: 'Pay Amount', accessor: (r: UpSsl18wAmcPaymentRecord) => `₹ ${calcPaidAmount(r).toLocaleString('en-IN')}` },
      {
        header: 'Balance Amount',
        accessor: (r: UpSsl18wAmcPaymentRecord) => {
          const tot = Number(r.amount || 0);
          const pd = calcPaidAmount(r);
          return `₹ ${Math.max(0, tot - pd).toLocaleString('en-IN')}`;
        },
      },
      {
        header: 'Pay Date',
        accessor: (r: UpSsl18wAmcPaymentRecord) =>
          fmtDate(
            r.pay_date ||
              r.payment_date ||
              (Array.isArray(r.allpayment) && r.allpayment.length > 0 ? r.allpayment[r.allpayment.length - 1]?.date : undefined)
          ),
      },
      {
        header: 'Pay Remarks',
        accessor: (r: UpSsl18wAmcPaymentRecord) =>
          r.pay_remarks ||
          (Array.isArray(r.allpayment) && r.allpayment.length > 0 ? r.allpayment[r.allpayment.length - 1]?.pay_remarks : undefined) ||
          r.approved_remarks ||
          '—',
      },
      {
        header: 'Pay Status',
        accessor: (r: UpSsl18wAmcPaymentRecord) => {
          const tot = Number(r.amount || 0);
          const pd = calcPaidAmount(r);
          const st = tot > 0 && pd >= tot ? 2 : pd > 0 ? 1 : Number(r.pay_status ?? r.payment_status ?? 0);
          return st === 2 ? 'Complete' : st === 1 ? 'Partially' : 'Pending';
        },
      },
    ],
    [getVendorName]
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'UP_SSL18W_AMC_Payment_Disbursements';
  const fileTitle = 'UP SSL 18W AMC Payments Register';

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));
  const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="UP SSL 18W AMC Payment"
        subtitle="Disbursement tracking and payment reconciliation for verified UP SSL 18W AMC street light claims"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'SSL 18W AMC', href: '/vendor-management/up/ssl18w/amc/view-assign-light' },
          { label: 'Payment' },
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
          label="Payment Request"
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
          label="Payment complete"
          value={paymentDetail.complete}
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
          label="Payment Partially"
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
          label="Payment Pending"
          value={paymentDetail.pending}
          sub="Awaiting finance payment order"
        />
      </div>

      {/* ── Filter By Date & Status Card ── */}
      <div className="asw-filter-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
            SSL 18W AMC Payment Data
          </h4>
        </div>
        <form onSubmit={handleFilterSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              From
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
              To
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
              Select Vendor
            </label>
            <select
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="">-- Select Vendor --</option>
              {vendors.map((v) => (
                <option key={v.id} value={String(v.id)}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4, color: '#64748b' }}>
              Status
            </label>
            <select
              value={selectedPayStatus}
              onChange={(e) => setSelectedPayStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">-- Select Status --</option>
              <option value="0">Pending</option>
              <option value="2">Paid</option>
              <option value="1">Partially</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="submit"
              className="ax-button ax-button--primary"
              style={{ height: 34, padding: '0 14px', fontSize: 12, fontWeight: 600 }}
            >
              Apply Filter
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="ax-button ax-button--secondary"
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
            <h2 className="ax-card__title">View UP SSL 18W AMC Payment Data</h2>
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
                placeholder="Search vendor, lights, amount..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredPayments, exportCols)}
                onExportCSV={() => exportToCSV(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredPayments, exportCols, `${fileBase}_${stamp}`)}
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
                <th className="ax-table__th">S.No.</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">Lights / Sites</th>
                <th className="ax-table__th">Invoice</th>
                <th className="ax-table__th">Amount</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Pay Amount</th>
                <th className="ax-table__th">Balance Amount</th>
                <th className="ax-table__th">Pay Date</th>
                <th className="ax-table__th">Pay Remarks</th>
                <th className="ax-table__th">Pay Status</th>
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
                      title="No data available in table"
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No approved claims pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpSsl18wAmcPaymentRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const totalAmt = Number(row.amount || 0);
                  const paidAmt = calcPaidAmount(row);
                  const balAmt =
                    row.remaining_amount !== undefined
                      ? Math.max(0, Number(row.remaining_amount))
                      : Math.max(0, totalAmt - paidAmt);
                  const pStatus =
                    totalAmt > 0 && paidAmt >= totalAmt
                      ? 2
                      : paidAmt > 0
                      ? 1
                      : Number(row.pay_status ?? row.payment_status ?? 0);
                  const siteList = extractAmcLinkedSites(row as Record<string, unknown>);
                  const siteCount = siteList.length > 0 ? siteList.length : row.sites ? Number(row.sites) || 1 : 0;
                  const firstSite = siteList[0];
                  const lastPay =
                    Array.isArray(row.allpayment) && row.allpayment.length > 0
                      ? row.allpayment[row.allpayment.length - 1]
                      : null;
                  const payDateVal = row.pay_date || row.payment_date || lastPay?.date;
                  const payRemarksVal = row.pay_remarks || lastPay?.pay_remarks || lastPay?.remarks || row.approved_remarks || '—';
                  const rawDocPath = row.file || row.bill_invoice || row.invoice;
                  const docCandidates = rawDocPath ? getUpAmcMediaCandidates(rawDocPath, 'ssl18w') : [];
                  const fileUrl = docCandidates[0] || (rawDocPath ? resolveUpAmcMediaUrl(rawDocPath, 'ssl18w') : '');

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{fmtDate(row.date || row.created_at)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {getVendorName(row.vendor_id ?? row.vendor, row.vendors, row.vendor_name)}
                      </td>
                      <td className="ax-table__td">
                        {siteList.length > 0 || row.site_name || row.sites ? (
                          <button
                            type="button"
                            className="ax-btn ax-btn--ghost ax-btn--xs"
                            style={{ fontWeight: 600, color: '#2563eb', textAlign: 'left', padding: '2px 6px' }}
                            onClick={() => setDetailsPayment(row)}
                            title="View per-site details"
                          >
                            <span>{siteCount || 1} Site(s) Details ↗</span>
                            {firstSite && (firstSite.beneficiary_name || firstSite.district || firstSite.village) && (
                              <span style={{ display: 'block', fontSize: 11, color: '#64748b', fontWeight: 500 }}>
                                {[firstSite.beneficiary_name, firstSite.district, firstSite.month_year].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="ax-table__td">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <MediaFileThumbnail file={rawDocPath} onClick={setLightboxUrl} />
                          {fileUrl && (
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => downloadUpAmcMediaFile(fileUrl, `SSL18W_Payment_Claim_${row.id}`)}
                              title="Download Invoice Document"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                              Download
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        ₹ {totalAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.remarks || '—'}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                        ₹ {paidAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: balAmt > 0 ? '#d97706' : '#16a34a' }}>
                        ₹ {balAmt.toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td">{fmtDate(payDateVal)}</td>
                      <td className="ax-table__td" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {payRemarksVal}
                      </td>
                      <td className="ax-table__td">
                        {pStatus === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Complete
                          </span>
                        ) : pStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Partially
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {pStatus === 2 || balAmt <= 0 ? (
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
                            }}
                            className="ax-btn ax-btn--primary ax-btn--sm"
                            style={{
                              padding: '4px 12px',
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
            ? `Claim ID ${disbursePayment.id} • Total Amount: ₹ ${Number(disbursePayment.amount || 0).toLocaleString('en-IN')}`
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
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleDisburseSubmit}
              disabled={submittingDisburse}
              style={{
                padding: '7px 18px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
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
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 12,
              maxWidth: '90vw',
              maxHeight: '90vh',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderBottom: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                Invoice Document Preview
              </span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => downloadUpAmcMediaFile(lightboxUrl, 'ssl18w_payment_invoice')}
                  style={{
                    fontSize: 12,
                    color: '#0f766e',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: '1px solid #99f6e4',
                    background: '#f0fdfa',
                    cursor: 'pointer',
                  }}
                >
                  Download ⬇
                </button>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12,
                    color: '#2563eb',
                    fontWeight: 600,
                    textDecoration: 'none',
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
                  }}
                >
                  Open Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: 18,
                    color: '#64748b',
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#0f172a',
                minWidth: 320,
                minHeight: 240,
                maxHeight: '80vh',
                overflow: 'auto',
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
                  <p style={{ fontSize: 14, marginBottom: 12 }}>
                    Direct preview not supported for this file format in browser.
                  </p>
                  <a
                    href={lightboxUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{
                      display: 'inline-block',
                      padding: '8px 16px',
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: 'none',
                    }}
                  >
                    Download / Open File
                  </a>
                </div>
              ) : (
                <img
                  src={lightboxUrl}
                  alt="Invoice Preview"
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

      {/* ── Per-Site & Payment History Details Modal (row.details + row.allpayment) ── */}
      <Modal
        open={Boolean(detailsPayment)}
        onClose={() => setDetailsPayment(null)}
        title={`Claim ${detailsPayment?.id} — Site & Disbursement Details`}
        subtitle={
          detailsPayment
            ? `Vendor: ${getVendorName(detailsPayment.vendor_id ?? detailsPayment.vendor, detailsPayment.vendors, detailsPayment.vendor_name)} • Amount: ₹ ${Number(detailsPayment.amount || 0).toLocaleString('en-IN')} • Claim Date: ${fmtDate(detailsPayment.date || detailsPayment.created_at)}`
            : ''
        }
        maxWidth={840}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {detailsPayment && (detailsPayment.file || detailsPayment.bill_invoice || detailsPayment.invoice) && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => {
                    const p = detailsPayment.file || detailsPayment.bill_invoice || detailsPayment.invoice;
                    if (p) downloadUpAmcMediaFile(resolveUpAmcMediaUrl(p, 'ssl18w'), `SSL18W_Payment_Claim_${detailsPayment.id}`);
                  }}
                >
                  Download Invoice
                </button>
              )}
            </div>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => setDetailsPayment(null)}>
              Close
            </button>
          </div>
        }
      >
        {detailsPayment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, padding: 12, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: 12 }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Approved Date</span>
                <strong>{fmtDate(detailsPayment.approved_date)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Approved By</span>
                <strong>{detailsPayment.approved_by || '—'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Approved Remarks</span>
                <strong>{detailsPayment.approved_remarks || '—'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Vendor Remarks</span>
                <strong>{detailsPayment.remarks || '—'}</strong>
              </div>
            </div>

            <div className="ax-table-wrap">
              <table className="ax-table" style={{ width: '100%', fontSize: 12.5 }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Site ID</th>
                    <th className="ax-table__th">Beneficiary Name</th>
                    <th className="ax-table__th">Beneficiary Contact</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Block</th>
                    <th className="ax-table__th">Village</th>
                    <th className="ax-table__th">Month-Year</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const siteList = extractAmcLinkedSites(detailsPayment as Record<string, unknown>);
                    if (siteList.length === 0) {
                      return (
                        <tr>
                          <td colSpan={8} style={{ textAlign: 'center', padding: 16, color: '#64748b' }}>
                            No per-site records returned in details.
                          </td>
                        </tr>
                      );
                    }
                    return siteList.map((s: any, i: number) => (
                      <tr key={s.id || i}>
                        <td className="ax-table__td">{i + 1}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>{s.id || '—'}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{s.beneficiary_name || s.site_name || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>{s.beneficiary_contact || '—'}</td>
                        <td className="ax-table__td">{s.district || '—'}</td>
                        <td className="ax-table__td">{s.block || '—'}</td>
                        <td className="ax-table__td">{s.village || s.panchayat || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{s.month_year || '—'}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>

            {Array.isArray(detailsPayment.allpayment) && detailsPayment.allpayment.length > 0 && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: 'var(--ax-text-strong)' }}>
                  Disbursement History ({detailsPayment.allpayment.length})
                </div>
                <table className="ax-table" style={{ width: '100%', fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th className="ax-table__th">Sr. No.</th>
                      <th className="ax-table__th">Date</th>
                      <th className="ax-table__th">Paid Amount</th>
                      <th className="ax-table__th">Balance</th>
                      <th className="ax-table__th">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailsPayment.allpayment.map((hp: any, i: number) => (
                      <tr key={hp.id || i}>
                        <td className="ax-table__td">{i + 1}</td>
                        <td className="ax-table__td">{fmtDate(hp.date)}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>₹ {Number(hp.amount || 0).toLocaleString('en-IN')}</td>
                        <td className="ax-table__td">₹ {Number(hp.balance ?? 0).toLocaleString('en-IN')}</td>
                        <td className="ax-table__td">{hp.pay_remarks || hp.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default UPSSL18WAMCViewPayment;
