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

<<<<<<< HEAD
// Verify inst_pay*_status mapping against backend response
=======
// ⚠️ Mapping guess hai (inst_pay*_status) — backend ke hisaab se confirm kar lena
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
const PAY_STATUS: Record<number, StatusMeta> = {
  0: { label: 'Pending', tone: 'warning' },
  1: { label: 'Complete', tone: 'success' },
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

export type PaymentMilestoneTab = '70' | '15_1' | '15_2';

const MILESTONES: { key: PaymentMilestoneTab; label: string; modalTitle: string }[] = [
  { key: '70', label: '1st Payment 70%', modalTitle: 'Payment 70%' },
  { key: '15_1', label: '2nd Payment 15%', modalTitle: '2nd Payment 15%' },
  { key: '15_2', label: '3rd Payment 15%', modalTitle: '3rd Payment 15%' },
];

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
  remarks: string;
  pay_status: number;
  milestone: PaymentMilestoneTab;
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

  // Payment Update Modal State
  const [paymentTarget, setPaymentTarget] = useState<BiharSRTPaymentItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('');
  const [paymentRemarks, setPaymentRemarks] = useState('');
  const [modalError, setModalError] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const modalDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalDialogRef, Boolean(paymentTarget));

  useEffect(() => {
    if (!paymentTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submittingPayment) setPaymentTarget(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paymentTarget, submittingPayment]);

  // Load payments from API
  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');

<<<<<<< HEAD
      // Vendor is filtered client-side by id rather than sent to the server
=======
      // vendor server ko nahi bhej rahe (client-side filter by id)
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
      const res = await biharAdminService.getViewSrtPayments({
        from: appliedFilters.fromDate || undefined,
        to: appliedFilters.toDate || undefined,
      });

      const d = res?.data || res || {};

      // vendor id -> name
      const vMap = new Map<string, string>();
      (Array.isArray(d.vendor) ? d.vendor : []).forEach((v: any) => {
        if (v?.id !== undefined && v?.id !== null) vMap.set(String(v.id), v.name || String(v.id));
      });
      setVendorOptions(Array.from(vMap, ([id, name]) => ({ id, name })));

      const loginId = str(d.loginId);

      // payments1 = 70%, payments2 = 15% (1st), payments3 = 15% (2nd)
      const build = (list: any, m: PaymentMilestoneTab): BiharSRTPaymentItem[] => {
        const k = m === '70' ? '1' : m === '15_1' ? '2' : '3';
        return (Array.isArray(list) ? list : []).map((item: any, idx: number) => {
          const vId = str(item.inst_vendor ?? item.vendor);
          const apprBy = str(item.inst_claim_update_by);
          return {
            id: item.id ?? idx + 1,
            vendor_id: vId,
<<<<<<< HEAD
            vendor_name: vMap.get(vId) || vId || '-',
            state: item.state || '-',
            district: item.district || '-',
            site_name: item.site_name || '-',
=======
            vendor_name: vMap.get(vId) || vId || '—',
            state: item.state || '—',
            district: item.district || '—',
            site_name: item.site_name || '—',
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            claim_raised_date: item.inst_claim_date || '',
            claim_invoice: item.inst_claim_invoice || '',
            claim_amount: num(item.inst_claim_amount),
            claim_approved_date: item.inst_claim_update_date || '',
<<<<<<< HEAD
            // API only returns ID; display logged-in user name when ID matches
=======
            // API sirf ID deti hai; login user ki ID match ho to naam dikhao
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            claim_approved_by: apprBy ? (apprBy === loginId ? d.loginName || apprBy : apprBy) : '',
            pay_date: item[`inst_pay${k}_date`] || '',
            pay_amount: num(item[`inst_pay${k}`]),
            remarks: item[`inst_pay${k}_remark`] || '',
            pay_status: num(item[`inst_pay${k}_status`]),
            milestone: m,
          };
        });
      };

      const mapped: BiharSRTPaymentItem[] = [
        ...build(d.payments1, '70'),
        ...build(d.payments2, '15_1'),
        ...build(d.payments3, '15_2'),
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

  const tabLabel = MILESTONES.find((m) => m.key === activeMilestone)?.label ?? '';
  const milestoneCounts = useMemo(
    () => ({
      '70': payments.filter((p) => p.milestone === '70').length,
      '15_1': payments.filter((p) => p.milestone === '15_1').length,
      '15_2': payments.filter((p) => p.milestone === '15_2').length,
    }),
    [payments]
  );

<<<<<<< HEAD
  const normalizeYmd = (raw?: string | null): string => {
    if (!raw) return '';
    const s = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
    if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
    const d = new Date(s);
    return !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
  };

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
=======
  // Filtered list
  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((item) => {
      if (item.milestone !== activeMilestone) return false;
      const day = (item.claim_raised_date || '').slice(0, 10);
      if (appliedFilters.fromDate && day && day < appliedFilters.fromDate) return false;
      if (appliedFilters.toDate && day && day > appliedFilters.toDate) return false;
      if (appliedFilters.vendor && item.vendor_id !== appliedFilters.vendor) return false;
      if (appliedFilters.payStatus !== 'All' && item.pay_status !== Number(appliedFilters.payStatus)) return false;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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

  const pagination = usePagination(filteredPayments, { initialPageSize: 100 });

  // KPI summary
  const kpi = useMemo(
    () => ({
      total: filteredPayments.length,
      complete: filteredPayments.filter((p) => p.pay_status === 1).length,
      pending: filteredPayments.filter((p) => p.pay_status !== 1).length,
      paidAmount: filteredPayments.reduce((s, p) => s + (p.pay_status === 1 ? p.pay_amount : 0), 0),
    }),
    [filteredPayments]
  );

  // Export columns
  const exportCols: ExportColumn<BiharSRTPaymentItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => r.vendor_name },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name', accessor: (r) => r.site_name },
      { header: 'Claim Raised Date', accessor: (r) => fmtDate(r.claim_raised_date) },
<<<<<<< HEAD
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice || '-' },
      { header: 'Claim Amount (₹)', accessor: (r) => r.claim_amount },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.claim_approved_date) },
      { header: 'Claim Approved by', accessor: (r) => r.claim_approved_by || '-' },
      { header: `${tabLabel} Date`, accessor: (r) => fmtDate(r.pay_date) },
      { header: `${tabLabel} Amount (₹)`, accessor: (r) => r.pay_amount },
      { header: 'Remarks', accessor: (r) => r.remarks || '-' },
=======
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice || '—' },
      { header: 'Claim Amount (₹)', accessor: (r) => r.claim_amount },
      { header: 'Claim Approved Date', accessor: (r) => fmtDate(r.claim_approved_date) },
      { header: 'Claim Approved by', accessor: (r) => r.claim_approved_by || '—' },
      { header: `${tabLabel} Date`, accessor: (r) => fmtDate(r.pay_date) },
      { header: `${tabLabel} Amount (₹)`, accessor: (r) => r.pay_amount },
      { header: 'Remarks', accessor: (r) => r.remarks || '—' },
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
      { header: `${tabLabel} Status`, accessor: (r) => (PAY_STATUS[r.pay_status] ?? PAY_STATUS[0]).label },
    ],
    [tabLabel]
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

      {/* ── KPI Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          }
          tone="accent"
          label="Total Requests"
<<<<<<< HEAD
          value={loading ? '-' : kpi.total}
=======
          value={loading ? '—' : kpi.total}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
          sub={`${tabLabel} claims`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Payment Complete"
<<<<<<< HEAD
          value={loading ? '-' : kpi.complete}
=======
          value={loading ? '—' : kpi.complete}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
          sub={`${tabLabel} released`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Payment Pending"
<<<<<<< HEAD
          value={loading ? '-' : kpi.pending}
=======
          value={loading ? '—' : kpi.pending}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
          sub="Awaiting release"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="cyan"
          label="Amount Paid"
<<<<<<< HEAD
          value={loading ? '-' : rupee(kpi.paidAmount)}
=======
          value={loading ? '—' : rupee(kpi.paidAmount)}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
          sub={`Total ${tabLabel} released`}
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
              <option value="1">Complete</option>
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

      {/* ── Milestone Tabs ── */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, borderBottom: '1px solid var(--ax-border, #e2e8f0)', paddingBottom: 8 }}>
          {MILESTONES.map((tab) => {
            const active = activeMilestone === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                className={`ax-btn ${active ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                style={{
                  height: 36,
                  padding: '0 16px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: active ? 700 : 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setActiveMilestone(tab.key);
                  setSearchQuery('');
                  pagination.setPage(1);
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
              Showing {filteredPayments.length} record{filteredPayments.length === 1 ? '' : 's'}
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
                onCopy={() => copyToClipboard(filteredPayments, exportCols)}
                onExportCSV={() => exportToCSV(filteredPayments, exportCols, fileBase)}
                onExportExcel={() => exportToExcel(filteredPayments, exportCols, fileBase)}
                onExportPDF={() => exportToPDF(filteredPayments, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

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
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>{tabLabel} Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={15} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                      <span>Loading payments data from API...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={15} style={{ padding: 0 }}>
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
<<<<<<< HEAD
                        {r.claim_amount ? rupee(r.claim_amount) : '-'}
                      </td>
                      <td className="ax-table__td ax-num">{fmtDate(r.claim_approved_date)}</td>
                      <td className="ax-table__td">{r.claim_approved_by || '-'}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.pay_date)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>
                        {r.pay_amount ? rupee(r.pay_amount) : '-'}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.remarks}>
                        {r.remarks || '-'}
=======
                        {r.claim_amount ? rupee(r.claim_amount) : '—'}
                      </td>
                      <td className="ax-table__td ax-num">{fmtDate(r.claim_approved_date)}</td>
                      <td className="ax-table__td">{r.claim_approved_by || '—'}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.pay_date)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>
                        {r.pay_amount ? rupee(r.pay_amount) : '—'}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.remarks}>
                        {r.remarks || '—'}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
      </section>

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