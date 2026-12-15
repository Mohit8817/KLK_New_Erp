import { useState, useMemo, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';

export interface BiharSRTClaimItem {
  id: number;
  state: string;
  district: string;
  site_name: string;
  claim_raised_date: string;
  claim_invoice: string;
  claim_amount: string;
  claim_update_date: string;
  claim_update_by: string;
  claim_status: 'Approved' | 'Pending' | 'Rejected';
  installation_inspection: 'Approved' | 'Pending' | 'Rejected';
  document_status: 'Approved' | 'Submitted' | 'Pending' | 'Rejected';
  can_verify_inspection: boolean;
  generation_image: string;
  loger_image: string;
  payment3_verification_status: string;
}

<<<<<<< HEAD
const DASH = '—';

const fmtDate = (val?: string | null): string => {
  if (!val) return DASH;
  try {
    const d = new Date(String(val).replace(' ', 'T'));
    if (!isNaN(d.getTime())) return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {}
  return String(val).slice(0, 10);
};

const fmtMoney = (val?: string | number | null): string => {
  if (val === null || val === undefined || val === '') return DASH;
  const n = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  if (isNaN(n)) return String(val);
  return `₹ ${n.toLocaleString('en-IN')}`;
=======
const fmtDate = (v: any) => {
<<<<<<< HEAD
  if (!v) return '-';
=======
  if (!v) return '—';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  const d = new Date(String(v).replace(' ', 'T'));
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
};

<<<<<<< HEAD
/* API may send null / "" / "null" for missing files - normalise to '' */
const cleanFile = (v: unknown): string => {
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  if (!s || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined') return '';
  return s;
};

/* ───────── Responsive page CSS (same as Kashmir ViewClaim) ───────── */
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
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 520px) {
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
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end;
  }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px; min-width: 200px; max-width: 240px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center;
    }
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
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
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
const badgeStyle = { padding: '3px 8px', fontSize: 11, fontWeight: 700 } as const;

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── In-row media thumbnail ───────── */
function MediaFileThumbnail({
  file,
  alt = 'Preview',
  onClick,
}: {
  file?: string | null;
  alt?: string;
  onClick: (url: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const clean = cleanFile(file);
  if (!clean) return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;

  const fullUrl = resolveBiharMediaUrl(clean);
  const ext = clean.split('?')[0].split('.').pop()?.toLowerCase() || '';
  const isDirectImage = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'bmp'].includes(ext);

  return (
    <button
      type="button"
      onClick={() => onClick(fullUrl)}
      style={{
        border: '1px solid #cbd5e1',
        borderRadius: 6,
        padding: 2,
        background: '#ffffff',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        overflow: 'hidden',
        position: 'relative',
        transition: 'all 0.15s ease',
      }}
      title={`Click to preview: ${clean.split('/').pop()}`}
    >
      {!imgError && isDirectImage ? (
        <img
          src={fullUrl}
          alt={alt}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }}
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            width: '100%', height: '100%', background: '#f1f5f9', borderRadius: 4, padding: 2,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ax-accent, #2563eb)" strokeWidth={2}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--ax-accent, #2563eb)', textTransform: 'uppercase', marginTop: 1 }}>
            {ext || 'DOC'}
          </span>
        </div>
      )}
    </button>
  );
}

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 520,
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
  accent: { bg: 'rgba(var(--asw-primary-rgb), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({ icon, tone, label, value, sub }: { icon: ReactNode; tone: KpiTone; label: string; value: ReactNode; sub: string }) {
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

<<<<<<< HEAD
/* ── Status badge helpers ── */
const claimBadgeClass = (s: BiharSRTClaimItem['claim_status']) =>
  s === 'Approved' ? 'success' : s === 'Rejected' ? 'danger' : 'warning';

const stepBadgeClass = (s: string) => {
  if (s === 'Verified' || s === 'Completed') return 'success';
  if (s === 'Rejected') return 'danger';
  if (s === 'Pending Scrutiny') return 'info';
  return 'warning';
};

=======
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
export function BiharSRTInstallationViewClaim() {
  const [claims, setClaims] = useState<BiharSRTClaimItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [search, setSearch] = useState('');

  // Lightbox preview for invoice / generation image / logger image
  const [lightbox, setLightbox] = useState<{ title: string; url: string } | null>(null);

  // Verify Claim action modal
  const [actionItem, setActionItem] = useState<BiharSRTClaimItem | null>(null);
  const [claimStatusChoice, setClaimStatusChoice] = useState<'1' | '2'>('1');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [updatingStatusKey, setUpdatingStatusKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await biharAdminService.getViewSrtClaims();
      const rawList = Array.isArray(res)
        ? res
        : Array.isArray(res?.data?.claimrequest)
        ? res.data.claimrequest
        : Array.isArray(res?.claimrequest)
        ? res.claimrequest
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.claims)
        ? res.claims
        : Array.isArray(res?.data?.claims)
        ? res.data.claims
        : [];

      const loginId = String(res?.data?.loginId ?? res?.loginId ?? '');
      const loginName = String(res?.data?.loginName ?? res?.loginName ?? '');

      const mapped: BiharSRTClaimItem[] = rawList.map((item: any, idx: number) => {
        const statusCode = Number(item.inst_claim_status ?? 0);
        const statusVal: 'Approved' | 'Pending' | 'Rejected' =
          statusCode === 2 ? 'Approved' : statusCode === 3 ? 'Rejected' : 'Pending';

        const inspCode = Number(item.inst_inspection ?? 0);
        const docCode = Number(item.inst_doc_submit ?? 0);
        const siteInstCode = item.site_inst_status !== undefined && item.site_inst_status !== null ? Number(item.site_inst_status) : 1;
        const pay3Status = Number(item.inst_pay3_status ?? 0);
        const pay3Raised = Number(item.inst_pay3_raised_status ?? 0);

        const updateBy = item.inst_claim_update_by
          ? String(item.inst_claim_update_by) === loginId && loginName
            ? loginName
            : `User #${item.inst_claim_update_by}`
<<<<<<< HEAD
          : DASH;
=======
<<<<<<< HEAD
          : '-';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107

        return {
          id: item.id ?? idx + 1,
          state: item.state || DASH,
          district: item.district || DASH,
          site_name: item.site_name || DASH,
          claim_raised_date: fmtDate(item.inst_claim_date),
          claim_invoice: cleanFile(item.inst_claim_invoice),
<<<<<<< HEAD
          claim_amount: fmtMoney(item.inst_claim_amount),
=======
          claim_amount:
            item.inst_claim_amount !== null && item.inst_claim_amount !== undefined && item.inst_claim_amount !== ''
              ? `₹ ${item.inst_claim_amount}`
              : '-',
=======
          : '—';

        return {
          id: item.id ?? idx + 1,
          state: item.state || '—',
          district: item.district || '—',
          site_name: item.site_name || '—',
          claim_raised_date: fmtDate(item.inst_claim_date),
          claim_invoice: item.inst_claim_invoice || '—',
          claim_amount:
            item.inst_claim_amount !== null && item.inst_claim_amount !== undefined && item.inst_claim_amount !== ''
              ? `₹ ${item.inst_claim_amount}`
              : '—',
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          claim_update_date: fmtDate(item.inst_claim_update_date),
          claim_update_by: updateBy,
          claim_status: statusVal,
<<<<<<< HEAD
          installation_inspection: inspCode === 1 ? 'Approved' : inspCode === 2 ? 'Rejected' : 'Pending',
<<<<<<< HEAD
          document_status: docCode === 2 ? 'Approved' : docCode === 3 ? 'Rejected' : docCode === 1 ? 'Submitted' : 'Pending',
          can_verify_inspection: siteInstCode === 1,
=======
          document_status: docCode === 2 ? 'Approved' : docCode === 3 ? 'Rejected' : 'Pending',
=======
          installation_inspection: inspCode === 1 ? 'Verified' : inspCode === 2 ? 'Completed' : 'Pending',
          document_status: docCode === 1 ? 'Verified' : docCode === 2 ? 'Rejected' : 'Pending',
<<<<<<< HEAD
>>>>>>> 0a9f33d8b515eb6a30351a35173b46ca9d9e00b9
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
          generation_image: cleanFile(item.inst_gen_image),
          loger_image: cleanFile(item.inst_rms_loger_image),
          payment3_verification_status:
            pay3Status === 1 ? 'Verified' : pay3Status === 2 ? 'Rejected' : pay3Raised === 1 ? 'Pending Scrutiny' : 'Not Raised',
=======
          generation_image: item.inst_gen_image || '',
          loger_image: item.inst_rms_loger_image || '',
          payment3_verification_status:
            pay3Status === 1
              ? 'Verified'
              : pay3Status === 2
              ? 'Rejected'
              : pay3Raised === 1
              ? 'Pending Scrutiny'
              : 'Not Raised',
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
        };
      });

      setClaims(mapped);
    } catch (err: any) {
      console.error('Failed to load Bihar SRT claims:', err);
      setErrorMsg(err?.message || 'Failed to load SRT claim requests from server.');
      setClaims([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-hide success banner
  useEffect(() => {
    if (!successMsg) return;
    const t = window.setTimeout(() => setSuccessMsg(''), 4000);
    return () => window.clearTimeout(t);
  }, [successMsg]);

  const handleUpdateClaimStatus = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!actionItem) return;
    try {
      setSubmitting(true);
      setModalError('');
      setErrorMsg('');
      setSuccessMsg('');
      const isApprove = claimStatusChoice === '1';
<<<<<<< HEAD
      // Backend payload code: Approved = 2, Rejected = 3
      const statusToSend = isApprove ? 2 : 3;
=======
      // NOTE: Reject par 1 (Pending) ja raha hai. Backend confirm ho to 3 kar dena: isApprove ? 2 : 3
      const statusToSend = isApprove ? 2 : 1;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
      await biharAdminService.updateSrtClaimStatus({
        id: Number(actionItem.id),
        status: statusToSend,
        claim_status: statusToSend,
      });

      setSuccessMsg(`Claim for "${actionItem.site_name}" marked as ${isApprove ? 'Approved' : 'Rejected'}!`);
      setActionItem(null);
      await loadData();
    } catch (err: any) {
      console.error('Update claim status error:', err);
      setModalError(err?.message || 'Failed to update claim status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInlineStatusUpdate = async (
    row: BiharSRTClaimItem,
    kind: 'inspection' | 'document',
    selectedCode: string
  ) => {
    if (!selectedCode) return;
    const code = Number(selectedCode);
    const key = `${kind}-${row.id}`;
    const isApprove = kind === 'inspection' ? code === 1 : code === 2;
    const label = kind === 'inspection' ? 'Installation Inspection' : 'Document Status';

    try {
      setUpdatingStatusKey(key);
      setErrorMsg('');
      setSuccessMsg('');

      if (kind === 'inspection') {
        await biharAdminService.updateSrtInspectionStatus({
          id: Number(row.id),
          status: code,
          inst_inspection: code,
        });
      } else {
        await biharAdminService.verifySrtInstallationDocStatus({
          id: Number(row.id),
          status: code,
          inst_doc_submit: code,
          doc_status: code,
        });
      }

      setSuccessMsg(`${label} for "${row.site_name}" marked as ${isApprove ? 'Approved' : 'Rejected'}!`);
      await loadData();
    } catch (err: any) {
      console.error(`Failed to update ${label}:`, err);
      setErrorMsg(err?.message || `Failed to update ${label}.`);
    } finally {
      setUpdatingStatusKey(null);
    }
  };

  const renderInlineStatusControl = (
    row: BiharSRTClaimItem,
    kind: 'inspection' | 'document',
    status: 'Approved' | 'Submitted' | 'Pending' | 'Rejected',
    approveCode: string,
    rejectCode: string
  ) => {
    if (status === 'Approved' || status === 'Rejected') {
      return (
        <span className={`ax-badge ax-badge--soft ax-badge--${claimBadgeClass(status)}`} style={badgeStyle}>
          {status}
        </span>
      );
    }
    // Hide Approve/Reject dropdown when installation is not done or document is not yet submitted
    const canVerify = kind === 'inspection' ? row.can_verify_inspection : status === 'Submitted';
    if (!canVerify) {
      return (
        <span className="ax-badge ax-badge--soft ax-badge--warning" style={badgeStyle}>
          {status}
        </span>
      );
    }
    const busy = updatingStatusKey === `${kind}-${row.id}`;
    return (
      <select
        className="ax-input"
        value=""
        disabled={busy}
        aria-label={`${kind === 'inspection' ? 'Installation Inspection' : 'Document Status'} for ${row.site_name}`}
        onChange={(e) => handleInlineStatusUpdate(row, kind, e.target.value)}
        style={{
          height: 32,
          minWidth: 118,
          padding: '4px 8px',
          fontSize: 12.5,
          borderRadius: 6,
          background: '#ffffff',
          cursor: busy ? 'wait' : 'pointer',
        }}
      >
        <option value="">{busy ? 'Saving…' : '-- Select --'}</option>
        <option value={approveCode}>Approved</option>
        <option value={rejectCode}>Rejected</option>
      </select>
    );
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return claims;
    return claims.filter((r) =>
      [
        r.state, r.district, r.site_name, r.claim_invoice, r.claim_amount, r.claim_update_by,
        r.claim_status, r.installation_inspection, r.document_status, r.payment3_verification_status,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [claims, search]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  const exportCols: ExportColumn<BiharSRTClaimItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Site Name', accessor: (r) => r.site_name },
      { header: 'Claim Raised Date', accessor: (r) => r.claim_raised_date },
      { header: 'Claim Invoice', accessor: (r) => r.claim_invoice || DASH },
      { header: 'Claim Amount', accessor: (r) => r.claim_amount },
      { header: 'Claim Update Date', accessor: (r) => r.claim_update_date },
      { header: 'Claim Update by', accessor: (r) => r.claim_update_by },
      { header: 'Claim Status', accessor: (r) => r.claim_status },
      { header: 'Installation Inspection', accessor: (r) => r.installation_inspection },
      { header: 'Document Status', accessor: (r) => r.document_status },
      { header: 'Generation Image', accessor: (r) => r.generation_image || DASH },
      { header: 'Loger Image', accessor: (r) => r.loger_image || DASH },
      { header: 'Payment 3 verification Status', accessor: (r) => r.payment3_verification_status },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const handleCopy = () => copyTableDataToClipboard(filtered, exportCols);
  const handleCsv = () => exportDataToCSV(`Bihar_SRT_Claim_Request_${stamp}`, filtered, exportCols);
  const handleExcel = () => exportDataToExcel(`Bihar_SRT_Claim_Request_${stamp}`, filtered, exportCols);
  const handlePdf = () => printTableData('Bihar SRT Claim Request Register', filtered, exportCols);

  // KPI counts
  const totalClaims = claims.length;
  const approvedClaims = claims.filter((c) => c.claim_status === 'Approved').length;
  const rejectedClaims = claims.filter((c) => c.claim_status === 'Rejected').length;
  const pendingClaims = claims.filter((c) => c.claim_status === 'Pending').length;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Bihar SRT Claim Request"
        subtitle="Review vendor payment claim submissions, verify invoices, and approve for disbursement"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SRT', href: '/vendor-management/bihar/srt/installation/dashboard' },
          { label: 'Bihar SRT Claim Request' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadData} disabled={loading}>
              <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
              </svg>
              <span className="ax-btn__label">Refresh</span>
            </button>
          </div>
        }
      />

      {/* ── Status Feedback Banners ── */}
      {errorMsg && (
        <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}
      {successMsg && (
        <div style={{ padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>✓ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
          tone="accent" label="Total Request" value={totalClaims} sub="Claims filed by vendors"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald" label="Approved Claims" value={approvedClaims} sub="Authorized for payment disbursement"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>}
          tone="violet" label="Rejected Claims" value={rejectedClaims} sub="Ineligible or deficient documentation"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
          tone="amber" label="Pending Claims" value={pendingClaims} sub="Awaiting finance audit approval"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Bihar SRT Claim Request</h2>
            <p className="ax-card__subtitle">
              Showing {filtered.length} claim record{filtered.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {search.trim() !== '' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearch('');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search site, invoice, district..."
                size="sm"
                ariaLabel="Search claims"
              />
              <TableExportToolbar onCopy={handleCopy} onExportCSV={handleCsv} onExportExcel={handleExcel} onExportPDF={handlePdf} />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1600 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Claim Raised Date</th>
                <th className="ax-table__th">Claim Invoice</th>
                <th className="ax-table__th">Claim Amount</th>
                <th className="ax-table__th">Claim Update Date</th>
                <th className="ax-table__th">Claim Update by</th>
                <th className="ax-table__th">Claim Status</th>
                <th className="ax-table__th">Installation Inspection</th>
                <th className="ax-table__th">Document Status</th>
                <th className="ax-table__th">Generation Image</th>
                <th className="ax-table__th">Loger Image</th>
                <th className="ax-table__th">Payment 3 verification Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading claims...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={16} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No claims found"
                      message={search ? 'No vendor claim submissions match your current search query.' : 'No claims have been submitted by vendors yet.'}
                      onClear={search ? () => setSearch('') : undefined}
                      clearLabel="Clear search"
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((r: BiharSRTClaimItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const isLocked = r.claim_status === 'Approved' || r.claim_status === 'Rejected';

                  return (
                    <tr key={r.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{r.state}</td>
                      <td className="ax-table__td"><b>{r.district}</b></td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{r.site_name}</td>
<<<<<<< HEAD
                      <td className="ax-table__td">{r.claim_raised_date}</td>
                      <td className="ax-table__td">
=======
                      <td className="ax-table__td ax-num">{r.claim_raised_date}</td>
<<<<<<< HEAD
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
                        <MediaFileThumbnail
                          file={r.claim_invoice}
                          alt="Claim Invoice"
                          onClick={(url) => setLightbox({ title: `Claim Invoice - ${r.site_name}`, url })}
                        />
=======
                      <td className="ax-table__td">
                        {r.claim_invoice && r.claim_invoice !== '—' ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              color: '#2563eb',
                              fontWeight: 600,
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                            onClick={() => setPreviewModal({ title: `Invoice: ${r.claim_invoice.split('/').pop()}`, url: resolveBiharMediaUrl(r.claim_invoice) })}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 14, height: 14 }}>
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                            {r.claim_invoice.split('/').pop()}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#047857' }}>
                        {r.claim_amount}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{r.claim_amount}</td>
                      <td className="ax-table__td">{r.claim_update_date}</td>
                      <td className="ax-table__td">{r.claim_update_by}</td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--${claimBadgeClass(r.claim_status)}`} style={badgeStyle}>
                          {r.claim_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderInlineStatusControl(r, 'inspection', r.installation_inspection, '1', '2')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderInlineStatusControl(r, 'document', r.document_status, '2', '3')}
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          file={r.generation_image}
                          alt="Generation Image"
                          onClick={(url) => setLightbox({ title: `Generation Image - ${r.site_name}`, url })}
                        />
                      </td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          file={r.loger_image}
                          alt="Loger Image"
                          onClick={(url) => setLightbox({ title: `Loger Image - ${r.site_name}`, url })}
                        />
                      </td>
<<<<<<< HEAD
                      <td className="ax-table__td">
                        {r.payment3_verification_status === 'Not Raised' ? (
                          <span className="ax-badge ax-badge--soft" style={{ ...badgeStyle, fontWeight: 600, color: 'var(--ax-text-muted)' }}>
                            Not Raised
                          </span>
=======
                      <td className="ax-table__td">{r.payment3_verification_status}</td>

                      {/* Action: Verify Claim / Locked (same pattern as ULA) */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
<<<<<<< HEAD
                        {isLocked ? (
                          <button
                            type="button"
                            disabled
                            title={`Claim has been ${r.claim_status} (Locked)`}
                            style={{
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                              padding: '4px 10px', borderRadius: 6, background: '#f1f5f9', color: '#94a3b8',
                              border: '1px solid #e2e8f0', fontSize: 11, fontWeight: 700, cursor: 'not-allowed',
                            }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
                              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            Locked
                          </button>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
                        ) : (
                          <span className={`ax-badge ax-badge--soft ax-badge--${stepBadgeClass(r.payment3_verification_status)}`} style={badgeStyle}>
                            {r.payment3_verification_status}
                          </span>
                        )}
=======
                        <button
                          type="button"
                          onClick={() => {
                            setActionItem(r);
                            setClaimStatusChoice('1');
                          }}
                          className="ax-btn ax-btn--primary ax-btn--sm"
                          style={{ height: 26, padding: '0 10px', fontSize: 11.5 }}
                        >
                          Action
                        </button>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
                          {isLocked ? (
                            <button
                              type="button"
                              disabled
                              title={`Claim has been ${r.claim_status} (Locked)`}
                              className="ax-btn ax-btn--secondary ax-btn--sm"
                              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: 0.65, cursor: 'not-allowed' }}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActionItem(r);
                                setClaimStatusChoice('1');
                                setModalError('');
                              }}
                              className="ax-btn ax-btn--primary ax-btn--sm"
                            >
                              Verify Status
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

      {/* ── Modal: Claim Verification Status ── */}
      <Modal
        open={Boolean(actionItem)}
        onClose={() => {
          if (!submitting) setActionItem(null);
        }}
        title="Verify SRT Claim"
        subtitle={actionItem ? `Site: ${actionItem.site_name} • District: ${actionItem.district}` : ''}
        maxWidth={500}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setActionItem(null)}
              disabled={submitting}
              style={{ padding: '7px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleUpdateClaimStatus()}
              disabled={submitting}
              className={`ax-btn ${claimStatusChoice === '1' ? 'ax-btn--primary' : 'ax-btn--danger'}`}
              style={{ padding: '7px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submitting && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              {submitting ? 'Saving...' : 'Save Claim Status'}
            </button>
          </>
        }
      >
        <form onSubmit={handleUpdateClaimStatus} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {modalError && (
            <div style={{ padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: 12, fontWeight: 600 }}>
              {modalError}
            </div>
          )}

          {actionItem && (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Claim Summary</span>
                <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 700, background: '#eff6ff', color: 'var(--ax-accent, #2563eb)' }}>
                  {actionItem.claim_amount}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px 12px', fontSize: 12 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Site Name</div>
                  <div style={{ fontWeight: 600, color: '#1e293b', marginTop: 2 }}>{actionItem.site_name}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>District</div>
                  <div style={{ fontWeight: 600, color: '#1e293b', marginTop: 2 }}>{actionItem.district}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Claim Raised Date</div>
                  <div style={{ fontWeight: 600, color: '#1e293b', marginTop: 2 }}>{actionItem.claim_raised_date}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>Current Status</div>
                  <div style={{ marginTop: 2 }}>
                    <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${claimBadgeClass(actionItem.claim_status)}`}>
                      {actionItem.claim_status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Claim Verification Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={claimStatusChoice}
              onChange={(e) => setClaimStatusChoice(e.target.value as '1' | '2')}
              required
              className="ax-select"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            >
              <option value="1">Approved</option>
              <option value="2">Rejected</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* ── Document / Image Lightbox Preview Modal ── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff', borderRadius: 12, maxWidth: '90vw', maxHeight: '90vh', overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column',
            }}
<<<<<<< HEAD
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
                padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{lightbox.title}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={lightbox.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  style={{ textDecoration: 'none' }}
                >
                  Open Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close preview"
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#64748b', lineHeight: 1 }}
=======
            role="dialog"
            aria-modal="true"
            aria-labelledby="bihar-srt-claim-status-title"
          >
            <div
              style={{
                background: '#ffffff',
                borderRadius: 16,
                width: '100%',
                maxWidth: 520,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                overflow: 'hidden',
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: '22px 24px 18px',
                  borderBottom: '1px solid #e2e8f0',
                  background: '#f0f4fa',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div>
                  <h3 id="bihar-srt-claim-status-title" style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#111827' }}>
                    Verify Claim Status
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: 12, color: '#64748b' }}>
                    Site: {actionItem.site_name} • District: {actionItem.district} • ID: #{actionItem.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActionItem(null)}
                  disabled={submitting}
                  aria-label="Close modal"
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 20, lineHeight: 1, color: '#64748b', padding: 2 }}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                >
                  ✕
                </button>
              </div>
<<<<<<< HEAD
=======

              {/* Status-only form */}
              <form onSubmit={handleUpdateClaimStatus} style={{ padding: 24 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 4 }}>
                  <label htmlFor="bihar_srt_claim_status" style={{ fontSize: 12, fontWeight: 700, color: '#1f2937' }}>
                    Claim Decision <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    id="bihar_srt_claim_status"
                    value={claimStatusChoice}
                    onChange={(e) => setClaimStatusChoice(e.target.value as '1' | '2')}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      minHeight: 40,
                      border: '1px solid #cbd5e1',
                      borderRadius: 9,
                      padding: '9px 12px',
                      background: '#fff',
                      color: '#475569',
                      fontSize: 13,
                      outline: 'none',
                    }}
                  >
                    <option value="1">Approved</option>
                    <option value="2">Rejected</option>
                  </select>
                </div>

                {/* Footer buttons */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 10,
                    margin: '24px -24px -24px',
                    padding: '16px 24px',
                    background: '#f0f4fa',
                    borderTop: '1px solid #e2e8f0',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActionItem(null)}
                    className="ax-btn ax-btn--secondary ax-btn--sm"
                    disabled={submitting}
                    style={{ borderRadius: 12, minHeight: 40, padding: '9px 16px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    disabled={submitting}
                    style={{ borderRadius: 12, minHeight: 40, padding: '9px 20px', background: '#2858c9', borderColor: '#2858c9' }}
                  >
                    {submitting ? 'Submitting…' : 'Submit Status'}
                  </button>
                </div>
              </form>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            </div>
            <div
              style={{
                padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#0f172a', minWidth: 320, minHeight: 240, maxHeight: '80vh', overflow: 'auto',
              }}
            >
<<<<<<< HEAD
              {/\.(pdf)($|\?)/i.test(lightbox.url) ? (
                <iframe
                  src={lightbox.url}
                  title="PDF Preview"
                  style={{ width: '80vw', height: '75vh', border: 'none', borderRadius: 6, background: '#fff' }}
                />
              ) : /\.(heic|docx?|xlsx?)($|\?)/i.test(lightbox.url) ? (
                <div style={{ textAlign: 'center', color: '#fff', padding: 24 }}>
                  <p style={{ fontSize: 14, marginBottom: 12 }}>
                    Direct preview not supported for this file format in browser.
                  </p>
                  <a
                    href={lightbox.url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-btn ax-btn--primary"
                    style={{ display: 'inline-block', padding: '8px 16px', textDecoration: 'none' }}
                  >
                    Download / Open File
                  </a>
                </div>
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.title}
                  style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 6 }}
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              )}
=======
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{previewModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setPreviewModal(null)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#64748b' }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: 20, textAlign: 'center' }}>
                {previewModal.url.toLowerCase().endsWith('.pdf') ? (
                  <iframe
                    src={previewModal.url}
                    title={previewModal.title}
                    style={{ width: '100%', height: 450, border: 'none', borderRadius: 8 }}
                  />
                ) : (
                  <img
                    src={previewModal.url}
                    alt={previewModal.title}
                    style={{ maxWidth: '100%', maxHeight: 450, borderRadius: 8, objectFit: 'contain' }}
                  />
                )}
              </div>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            </div>
          </div>
        </div>
      )}
    </div>
  );
<<<<<<< HEAD
}

export const ViewClaim = BiharSRTInstallationViewClaim;
export default BiharSRTInstallationViewClaim;
=======
}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
