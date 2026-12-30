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
  karnatakaAdminService,
  resolveKarnatakaMediaUrl,
  type PaymentItem,
  type PaymentDetailSummary,
} from '../../karnataka-services';

/* ───────── Responsive page CSS (Exact Assam SWP / ULA reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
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
  accent: { bg: 'rgba(var(--asw-primary-rgb), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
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
  if (!file) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }

  const url = resolveKarnatakaMediaUrl(file);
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

interface KarnatakaSwpTransaction {
  id?: number | string;
  claim_id?: number | string;
  vendor_name: string;
  farmer_name: string;
  date: string;
  amount: number;
  balance: number;
  pay_remarks: string;
  status: number;
}

export function ViewPayment() {
  const [activeTab, setActiveTab] = useState<'payments' | 'transactions'>('payments');
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [topAllPayments, setTopAllPayments] = useState<any[]>([]);
  const [vendors, setVendors] = useState<Array<{ id: number; name: string }>>([]);
  const [vendorMap, setVendorMap] = useState<Record<string, string>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [historyRow, setHistoryRow] = useState<PaymentItem | null>(null);
  const [paymentDetail, setPaymentDetail] = useState<PaymentDetailSummary>({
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
  const [disbursePayment, setDisbursePayment] = useState<PaymentItem | null>(null);
  const [disburseAmount, setDisburseAmount] = useState<string>('');
  const [disburseDate, setDisburseDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [disburseRemarks, setDisburseRemarks] = useState<string>('');
  const [submittingDisburse, setSubmittingDisburse] = useState<boolean>(false);

  // Helper to reliably resolve vendor name
  const getVendorName = useCallback(
    (vendorId?: string | number | null, itemVendors?: { name?: string } | null, vendorName?: string) => {
      if (itemVendors?.name) return itemVendors.name;
      if (vendorName) return vendorName;
      if (!vendorId) return '—';
      const strId = String(vendorId);
      const found = vendors.find((v) => String(v.id) === strId || String((v as any).vendor_id) === strId);
      if (found?.name) return found.name;
      if (vendorMap[strId]) return vendorMap[strId];
      return `Vendor #${vendorId}`;
    },
    [vendors, vendorMap]
  );

  // Fetch API 15: GET /karnataka/swp/installation/payment-view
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
          karnatakaAdminService.getPaymentView(params),
          karnatakaAdminService.getAssignFormData(),
        ]);

        let vList: Array<{ id: number; name: string }> = [];
        const vMap: Record<string, string> = {};

        if (assignFormRes.status === 'fulfilled' && assignFormRes.value?.vendors) {
          vList = assignFormRes.value.vendors.map((v) => ({ id: v.id, name: v.name }));
          for (const v of assignFormRes.value.vendors) {
            if (v?.id != null && v?.name) vMap[String(v.id)] = v.name;
            if (v?.vendor_id != null && v?.name) vMap[String(v.vendor_id)] = v.name;
          }
        }

        if (res.status === 'fulfilled') {
          const fetchedPayments = Array.isArray(res.value?.payments) ? res.value.payments : [];
          setPayments(fetchedPayments);
          const topAll =
            (Array.isArray((res.value as any)?.allpayment) && (res.value as any).allpayment) ||
            (Array.isArray((res.value as any)?.all_payment) && (res.value as any).all_payment) ||
            [];
          setTopAllPayments(topAll);

          if (res.value?.payment_detail) {
            setPaymentDetail(res.value.payment_detail);
          } else {
            setPaymentDetail({
              total: fetchedPayments.length,
              complete: fetchedPayments.filter((p: any) => Number(p.pay_status) === 2).length,
              partially: fetchedPayments.filter((p: any) => Number(p.pay_status) === 1).length,
              pending: fetchedPayments.filter((p: any) => Number(p.pay_status) === 0).length,
            });
          }

          if (Array.isArray(res.value?.vendors) && res.value.vendors.length > 0) {
            vList = res.value.vendors.map((v: any) => ({ id: v.id, name: v.name }));
            for (const v of res.value.vendors) {
              if (v?.id != null && v?.name) vMap[String(v.id)] = v.name;
            }
          }
        } else {
          throw res.reason;
        }

        if (vList.length > 0) {
          setVendors(vList);
        }
        setVendorMap(vMap);
      } catch (err: any) {
        console.error('Failed to load payments:', err);
        setErrorMsg(err?.message || 'Failed to fetch payment records.');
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

  // Submit Disbursement Modal (API 16: POST /karnataka/swp/installation/payment-update)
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
      const res = await karnatakaAdminService.updatePayment({
        id: disbursePayment.id,
        amount: amt,
        date: disburseDate,
        remarks: disburseRemarks.trim() || undefined,
      });

      setSuccessMsg(res.message || 'Payment updated successfully!');
      setDisbursePayment(null);
      setDisburseAmount('');
      setDisburseRemarks('');
      // Refresh list
      fetchPayments();
    } catch (err: any) {
      console.error('Payment update error:', err);
      setErrorMsg(err?.message || 'Failed to update payment disbursement.');
    } finally {
      setSubmittingDisburse(false);
    }
  };

  const getPaymentSummary = useCallback(
    (row: PaymentItem) => {
      const r = row as any;
      const totalAmt = Number(r.amount || 0);
      const rawTxns: any[] = Array.isArray(r.allpayment)
        ? r.allpayment
        : Array.isArray(r.all_payment)
        ? r.all_payment
        : Array.isArray(r.transactions)
        ? r.transactions
        : Array.isArray(r.payment_history)
        ? r.payment_history
        : topAllPayments.filter((p: any) => String(p.claim_id ?? p.site_id ?? '') === String(r.id));

      const sorted = rawTxns
        .slice()
        .sort((a: any, b: any) =>
          String(a.date || a.pay_date || a.payment_date || a.created_at || '').localeCompare(
            String(b.date || b.pay_date || b.payment_date || b.created_at || '')
          )
        );

      const paidFromList = sorted.reduce((s: number, p: any) => s + Number(p.amount ?? p.pay_amount ?? p.payment_amount ?? 0), 0);
      const paidAmt = paidFromList || Number(r.pay_amount || 0);
      const balAmt = r.balance_amount != null ? Number(r.balance_amount) : Math.max(0, totalAmt - paidAmt);
      const lastPay = sorted[sorted.length - 1];
      const allPayRemarks = sorted
        .map((p: any) => String(p.pay_remarks || p.payment_remarks || p.remarks || '').trim())
        .filter(Boolean)
        .join(' | ');

      const payDate = r.pay_date || r.payment_date || lastPay?.date || lastPay?.pay_date || lastPay?.created_at || '';
      const payRemarks = r.pay_remarks || r.payment_remarks || allPayRemarks || '';
      const vendorName = getVendorName(r.vendor_id, r.vendors, r.vendor_name);
      const farmerName =
        r.farmer_name ||
        r.farmer ||
        (Array.isArray(r.sites)
          ? r.sites
              .map((s: any) => s.farmer_name || s.beneficiary_name)
              .filter(Boolean)
              .join(', ')
          : r.sites
          ? `${r.sites} Site(s)`
          : '') ||
        '—';

      let runningPaid = 0;
      const history: KarnatakaSwpTransaction[] = sorted.map((p: any, i: number) => {
        const amt = Number(p.amount ?? p.pay_amount ?? p.payment_amount ?? 0);
        runningPaid += amt;
        const explicitBal = p.balance ?? p.balance_amount;
        return {
          id: p.id ?? `${r.id}-${i + 1}`,
          claim_id: p.claim_id ?? r.id,
          vendor_name: vendorName,
          farmer_name: farmerName,
          date: p.date || p.pay_date || p.payment_date || p.created_at || '',
          amount: amt,
          balance: explicitBal !== undefined && explicitBal !== null && explicitBal !== '' ? Number(explicitBal) : Math.max(0, totalAmt - runningPaid),
          pay_remarks: String(p.pay_remarks || p.payment_remarks || p.remarks || '').trim(),
          status: Number(p.status ?? p.pay_status ?? 2),
        };
      });

      if (history.length === 0 && paidAmt > 0) {
        history.push({
          id: r.id,
          claim_id: r.id,
          vendor_name: vendorName,
          farmer_name: farmerName,
          date: payDate,
          amount: paidAmt,
          balance: balAmt,
          pay_remarks: String(payRemarks || '').trim(),
          status: Number(r.pay_status ?? (totalAmt > 0 && paidAmt >= totalAmt ? 2 : 1)),
        });
      }

      return { history, totalAmt, paidAmt, balAmt, payDate, payRemarks, vendorName, farmerName };
    },
    [topAllPayments, getVendorName]
  );

  // Flattened transactions across all claims
  const allTransactions: KarnatakaSwpTransaction[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: KarnatakaSwpTransaction[] = [];
    payments.forEach((item) => {
      const { history } = getPaymentSummary(item);
      history.forEach((t) => {
        if (q) {
          const hit =
            String(t.id ?? '').toLowerCase().includes(q) ||
            String(t.claim_id ?? '').toLowerCase().includes(q) ||
            t.vendor_name.toLowerCase().includes(q) ||
            t.farmer_name.toLowerCase().includes(q) ||
            t.pay_remarks.toLowerCase().includes(q) ||
            String(t.amount).includes(q);
          if (!hit) return;
        }
        list.push(t);
      });
    });
    return list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [payments, searchQuery, getPaymentSummary]);

  const totalTransactionCount = useMemo(
    () => payments.reduce((sum, p) => sum + getPaymentSummary(p).history.length, 0),
    [payments, getPaymentSummary]
  );

  // Filtered payments
  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((item) => {
      const { vendorName, farmerName, payRemarks } = getPaymentSummary(item);
      const amtStr = String(item.amount || '');
      const payAmtStr = String(item.pay_amount || '');
      const remarks = (item.remarks || '').toLowerCase();
      const idStr = String(item.id);
      return (
        vendorName.toLowerCase().includes(q) ||
        farmerName.toLowerCase().includes(q) ||
        amtStr.includes(q) ||
        payAmtStr.includes(q) ||
        remarks.includes(q) ||
        payRemarks.toLowerCase().includes(q) ||
        idStr.includes(q)
      );
    });
  }, [payments, searchQuery, getPaymentSummary]);

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });
  const txnPagination = usePagination(allTransactions, { initialPageSize: 100 });

  // Export Columns definition
  const exportCols: ExportColumn<PaymentItem>[] = useMemo(
    () => [
      { header: 'S.No.', accessor: (_r: PaymentItem, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Date', accessor: (r: PaymentItem) => fmtDate(r.date || r.created_at) },
      { header: 'Vendor', accessor: (r: PaymentItem) => getVendorName(r.vendor_id, r.vendors, r.vendor_name) },
      { header: 'Farmer', accessor: (r: PaymentItem) => r.farmer_name || r.farmer || (r.sites ? `${r.sites} Site(s)` : '—') },
      { header: 'Invoice', accessor: (r: PaymentItem) => r.file || r.invoice || '—' },
      { header: 'Amount', accessor: (r: PaymentItem) => `₹ ${Number(r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Remarks', accessor: (r: PaymentItem) => r.remarks || '—' },
      { header: 'Pay Amount', accessor: (r: PaymentItem) => `₹ ${Number(r.pay_amount || 0).toLocaleString('en-IN')}` },
      {
        header: 'Balance Amount',
        accessor: (r: PaymentItem) => {
          const tot = Number(r.amount || 0);
          const pd = Number(r.pay_amount || 0);
          const bal = r.balance_amount != null ? Number(r.balance_amount) : Math.max(0, tot - pd);
          return `₹ ${bal.toLocaleString('en-IN')}`;
        },
      },
      { header: 'Pay Date', accessor: (r: PaymentItem) => fmtDate(getPaymentSummary(r).payDate) },
      { header: 'Pay Remarks', accessor: (r: PaymentItem) => getPaymentSummary(r).payRemarks || '—' },
      {
        header: 'Pay Status',
        accessor: (r: PaymentItem) =>
          Number(r.pay_status) === 2 ? 'Complete' : Number(r.pay_status) === 1 ? 'Partially' : 'Pending',
      },
    ],
    [getVendorName, getPaymentSummary]
  );

  const txnExportCols: ExportColumn<KarnatakaSwpTransaction>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Claim #', accessor: (r) => `#${r.claim_id ?? '—'}` },
      { header: 'Txn ID', accessor: (r) => `#${r.id ?? '—'}` },
      { header: 'Vendor', accessor: (r) => r.vendor_name },
      { header: 'Farmer', accessor: (r) => r.farmer_name },
      { header: 'Payment Date', accessor: (r) => fmtDate(r.date) },
      { header: 'Paid Amount', accessor: (r) => `₹ ${Number(r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Balance Amount', accessor: (r) => `₹ ${Number(r.balance || 0).toLocaleString('en-IN')}` },
      { header: 'Payment Remark', accessor: (r) => r.pay_remarks || '—' },
      {
        header: 'Status',
        accessor: (r) => (Number(r.status) === 2 || Number(r.status) === 1 ? 'Paid' : 'Pending'),
      },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Karnataka_SWP_Payment_Disbursements';
  const fileTitle = 'Karnataka SWP Installation Payments Register';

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

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View SWP Installation Payment Data"
        subtitle="Disburse vendor claim payments, manage milestone releases, and track outstanding balances"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Karnataka SWP', href: '/vendor-management/karnataka/swp/dashboard' },
          { label: 'Payment Data' },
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
          label="Complete"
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
              value={selectedPayStatus}
              onChange={(e) => setSelectedPayStatus(e.target.value)}
              className="ax-select"
              style={{ width: '100%', height: 34, padding: '0 8px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              <option value="2">Complete</option>
              <option value="1">Partially</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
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

      {/* ── View Switcher: Payment Vouchers vs Transactions ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setActiveTab('payments');
            pagination.setPage(1);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            borderRadius: 9999,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            border: `1px solid ${activeTab === 'payments' ? '#2563eb' : '#cbd5e1'}`,
            background: activeTab === 'payments' ? '#2563eb' : '#ffffff',
            color: activeTab === 'payments' ? '#ffffff' : '#64748b',
          }}
        >
          Payment Vouchers
          <span
            style={{
              padding: '1px 7px',
              borderRadius: 10,
              fontSize: 11,
              background: activeTab === 'payments' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
              color: activeTab === 'payments' ? '#ffffff' : '#334155',
            }}
          >
            {payments.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('transactions');
            txnPagination.setPage(1);
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            borderRadius: 9999,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            border: `1px solid ${activeTab === 'transactions' ? '#2563eb' : '#cbd5e1'}`,
            background: activeTab === 'transactions' ? '#2563eb' : '#ffffff',
            color: activeTab === 'transactions' ? '#ffffff' : '#64748b',
          }}
        >
          Transactions
          <span
            style={{
              padding: '1px 7px',
              borderRadius: 10,
              fontSize: 11,
              background: activeTab === 'transactions' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
              color: activeTab === 'transactions' ? '#ffffff' : '#334155',
            }}
          >
            {totalTransactionCount}
          </span>
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'transactions' ? 'SWP Installation Payment Transactions' : 'View SWP Installation Payment Data'}
            </h2>
            <p className="ax-card__subtitle">
              {activeTab === 'transactions'
                ? `Showing ${allTransactions.length} disbursement transaction${allTransactions.length === 1 ? '' : 's'}`
                : `Showing ${filteredPayments.length} claim payment voucher${filteredPayments.length === 1 ? '' : 's'}`}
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
                placeholder="Search vendor, farmer, amount..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() =>
                  activeTab === 'transactions'
                    ? copyToClipboard(allTransactions, txnExportCols)
                    : copyToClipboard(filteredPayments, exportCols)
                }
                onExportCSV={() =>
                  activeTab === 'transactions'
                    ? exportToCSV(allTransactions, txnExportCols, `${fileBase}_Transactions_${stamp}`)
                    : exportToCSV(filteredPayments, exportCols, `${fileBase}_${stamp}`)
                }
                onExportExcel={() =>
                  activeTab === 'transactions'
                    ? exportToExcel(allTransactions, txnExportCols, `${fileBase}_Transactions_${stamp}`)
                    : exportToExcel(filteredPayments, exportCols, `${fileBase}_${stamp}`)
                }
                onExportPDF={() =>
                  activeTab === 'transactions'
                    ? exportToPDF(allTransactions, txnExportCols, `${fileTitle} - Transactions`)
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
              <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1100 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th" style={{ textAlign: 'center' }}>Sr. No.</th>
                    <th className="ax-table__th">Claim #</th>
                    <th className="ax-table__th">Txn ID</th>
                    <th className="ax-table__th">Vendor</th>
                    <th className="ax-table__th">Farmer</th>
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
                      <td colSpan={10} style={centerCell}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                          <span className="ax-spinner" aria-hidden="true" />
                          <span>Loading transactions...</span>
                        </div>
                      </td>
                    </tr>
                  ) : txnPagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={centerCell}>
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
                        <tr key={`${t.claim_id}-${t.id}-${idx}`}>
                          <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>#{t.claim_id ?? '—'}</td>
                          <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>#{t.id ?? '—'}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{t.vendor_name}</td>
                          <td className="ax-table__td">{t.farmer_name}</td>
                          <td className="ax-table__td">{fmtDate(t.date)}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: '#16a34a' }}>
                            ₹ {Number(t.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: Number(t.balance || 0) > 0 ? '#d97706' : '#16a34a' }}>
                            ₹ {Number(t.balance ?? 0).toLocaleString('en-IN')}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={t.pay_remarks}>
                            {t.pay_remarks || '—'}
                          </td>
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ${Number(t.status) === 2 || Number(t.status) === 1 ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                              {Number(t.status) === 2 || Number(t.status) === 1 ? 'Paid' : 'Pending'}
                            </span>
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
                <th className="ax-table__th">S.No.</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">Farmer</th>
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
                      title="No payment records found"
                      description={searchQuery || fromDate || toDate ? 'Try adjusting your search filters' : 'No approved claims pending payment disbursement'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: PaymentItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const { history, totalAmt, paidAmt, balAmt, payDate, payRemarks, vendorName, farmerName } = getPaymentSummary(row);
                  const pStatus = Number(row.pay_status ?? 0);

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{fmtDate(row.date || row.created_at)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {vendorName}
                      </td>
                      <td className="ax-table__td">{farmerName}</td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail file={row.file || row.invoice} onClick={setLightboxUrl} />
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
                        <span>₹ {balAmt.toLocaleString('en-IN')}</span>
                        {history.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setHistoryRow(row)}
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
                      <td className="ax-table__td">{fmtDate(payDate)}</td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }} title={payRemarks}>
                        {payRemarks || '—'}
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
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              padding: '4px 10px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'not-allowed',
                              opacity: 0.75,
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
        open={Boolean(historyRow)}
        onClose={() => setHistoryRow(null)}
        title={`Payment Transactions — Claim #${historyRow?.id ?? ''}`}
        subtitle={
          historyRow
            ? `${getPaymentSummary(historyRow).vendorName} · ${getPaymentSummary(historyRow).farmerName}`
            : ''
        }
        maxWidth={760}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--secondary"
            onClick={() => setHistoryRow(null)}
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
        {historyRow && (() => {
          const { history, totalAmt, paidAmt, balAmt } = getPaymentSummary(historyRow);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 10,
                  padding: 12,
                  background: '#f8fafc',
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                }}
              >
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
                          <td className="ax-table__td">{t.pay_remarks || '—'}</td>
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ${Number(t.status) === 2 || Number(t.status) === 1 ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                              {Number(t.status) === 2 || Number(t.status) === 1 ? 'Paid' : 'Pending'}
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
              style={{ padding: '7px 14px', fontSize: 13, cursor: 'pointer' }}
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
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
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
    </div>
  );
}

export default ViewPayment;
