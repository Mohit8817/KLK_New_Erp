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
  biharAdminService,
  getBiharMediaCandidates,
  resolveBiharMediaUrl,
} from '../../bihar-services/biharAdminService';

/* ───────── Responsive page CSS (Exact Assam SWP Installation Claim reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #1d4ed8);
    --asw-primary-rgb: var(--ax-accent-rgb, 29, 78, 216);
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
  }
  @media (max-width: 340px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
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
  @media (max-width: 640px) {
    .ax-modal { padding: 10px; align-items: flex-end; }
    .ax-modal__dialog {
      width: 100% !important; max-width: 100% !important;
      max-height: 92vh !important; border-radius: 14px;
    }
    .ax-modal__header { padding: 14px 16px; }
    .ax-modal__body { padding: 14px 16px; max-height: calc(92vh - 115px); }
    .ax-modal__footer { padding: 12px 16px; flex-wrap: wrap; }
  }
`;

const actionsRowStyle = {
  gap: 'var(--ax-space-2)',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  width: '100%',
} as const;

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

export interface UlaClaimSite {
  id: number | string;
  district?: string;
  block?: string;
  village?: string;
  beneficiary_name?: string;
  contact_no?: string;
}

export interface UlaClaimItem {
  id: number;
  state?: string;
  payment_type: string;
  vendor?: string;
  vendor_id?: number | string;
  date: string;
  sites: number | string | number[] | UlaClaimSite[];
  site_details: UlaClaimSite[];
  site_id?: any;
  invoice: string;
  file?: string;
  amount: number;
  remarks?: string;
  verify_remarks?: string;
  status: 'Approved' | 'Pending' | 'Rejected' | string;
  status_code?: number; // 0: Pending, 1: Approved, 2: Rejected
  pay_status: 'Pending' | 'Paid' | 'Partially Paid';
  pay_status_code: 0 | 1 | 2;
  created_at?: string;
  verified_date?: string;
}

const formatPaymentType = (raw: unknown, claimPercent?: unknown): string => {
  const s = String(raw ?? '').trim();
  if (!s) return claimPercent ? `${claimPercent}%` : '-';
  if (/^\d+(\.\d+)?$/.test(s)) return `${s}%`;
  return s;
};

const normalizePayStatus = (raw: unknown): { label: 'Pending' | 'Paid' | 'Partially Paid'; code: 0 | 1 | 2 } => {
  if (raw === 1 || raw === '1') return { label: 'Paid', code: 1 };
  if (raw === 2 || raw === '2') return { label: 'Partially Paid', code: 2 };
  if (raw === 0 || raw === '0' || raw === null || raw === undefined || raw === '') return { label: 'Pending', code: 0 };
  const l = String(raw).trim().toLowerCase();
  if (l.includes('partial')) return { label: 'Partially Paid', code: 2 };
  if (l.includes('paid') || l.includes('complete') || l.includes('done')) return { label: 'Paid', code: 1 };
  return { label: 'Pending', code: 0 };
};

/* ───────── Media / Invoice Thumbnail Component ───────── */
function MediaFileThumbnail({
  file,
  invoiceNo,
  onClick,
}: {
  file?: string | null;
  invoiceNo?: string;
  onClick: (url: string) => void;
}) {
  const cleanFile = String(file || '').trim().replace(/\\\//g, '/').replace(/\\/g, '/');
  const candidates = useMemo(() => (cleanFile ? getBiharMediaCandidates(cleanFile) : []), [cleanFile]);
  const [idx, setIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setIdx(0);
    setImgError(false);
  }, [cleanFile]);

  const resolved = candidates[idx] || (cleanFile ? resolveBiharMediaUrl(cleanFile) : '');
  const ext = (cleanFile || invoiceNo || '').split('?')[0].split('.').pop()?.toLowerCase() || '';
  const isDirectImage = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'].includes(ext);

  if (cleanFile && resolved) {
    return (
      <button
        type="button"
        onClick={() => onClick(resolved)}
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
        title={`Click to preview: ${cleanFile.split('/').pop()}`}
      >
        {!imgError && isDirectImage ? (
          <img
            src={resolved}
            alt="Invoice"
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }}
            onError={() => {
              if (idx + 1 < candidates.length) {
                setIdx((p) => p + 1);
              } else {
                setImgError(true);
              }
            }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              background: '#f1f5f9',
              borderRadius: 4,
              padding: 2,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#2563eb', textTransform: 'uppercase', marginTop: 1 }}>
              {ext === 'pdf' ? 'PDF' : ext || 'DOC'}
            </span>
          </div>
        )}
      </button>
    );
  }

  return (
    <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>
      {invoiceNo && invoiceNo !== '-' ? invoiceNo : '-'}
    </span>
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

const parseSiteIds = (val?: any): number[] => {
  if (val === null || val === undefined) return [];
  if (typeof val === 'number') {
    if (Number.isFinite(val) && val > 0) {
      // If small number like 4 or 6 representing site count, generate dummy ids or single id
      return [Math.floor(val)];
    }
    return [];
  }
  if (Array.isArray(val)) {
    const list: number[] = [];
    for (const v of val) {
      if (typeof v === 'object' && v !== null) {
        const id = Number((v as any).id ?? (v as any).site_id);
        if (Number.isFinite(id) && id > 0) list.push(Math.floor(id));
      } else {
        const id = Number(v);
        if (Number.isFinite(id) && id > 0) list.push(Math.floor(id));
      }
    }
    return Array.from(new Set(list));
  }
  if (typeof val === 'string') {
    const matches = val.trim().match(/\d+/g);
    if (matches && matches.length > 0) {
      return Array.from(new Set(matches.map(Number).filter((n) => Number.isFinite(n) && n > 0).map(Math.floor)));
    }
  }
  return [];
};

export function BiharULAInstallationViewClaim() {
  const loadGenRef = useRef(0);
  const [claims, setClaims] = useState<UlaClaimItem[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Action Popup State (Verify Status)
  const [selectedClaimForAction, setSelectedClaimForAction] = useState<UlaClaimItem | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('1'); // 1=Approved, 2=Rejected, 0=Pending
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);
  const [downloadingId, setDownloadingId] = useState<number | string | null>(null);

  // Modal for view sites in claim
  const [viewSitesClaim, setViewSitesClaim] = useState<UlaClaimItem | null>(null);

  // Lightbox Preview for Invoice or Media
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [previewInvoiceDetails, setPreviewInvoiceDetails] = useState<UlaClaimItem | null>(null);

  // Fetch API: GET /admin/bihar/ula/installation/view-claim
  const fetchClaims = useCallback(async () => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await biharAdminService.getViewUlaClaim();
      if (gen !== loadGenRef.current) return;
      if (res && res.data) {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.claimrequest)
          ? res.data.claimrequest
          : Array.isArray(res?.claimrequest)
          ? res.claimrequest
          : Array.isArray(res.data?.claims)
          ? res.data.claims
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        if (list.length > 0) {
          setClaims(
            list.map((item: any, idx: number) => {
              const statusCode = Number(item.claim_status ?? item.status ?? 0);
              const statusStr = String(item.claim_status ?? item.status ?? '').toLowerCase();
              const stCode =
                statusCode === 2 || statusStr.includes('approv') || item.status === 1
                  ? 1
                  : statusCode === 3 || statusStr.includes('reject')
                  ? 2
                  : 0;

              const payNorm = normalizePayStatus(item.pay_status ?? item.payment_status);

              const siteDetails: UlaClaimSite[] = Array.isArray(item.sites)
                ? item.sites
                    .filter((s: any) => s && typeof s === 'object')
                    .map((s: any) => ({
                      id: s.id ?? s.site_id ?? '',
                      district: s.district ? String(s.district) : undefined,
                      block: s.block ? String(s.block) : undefined,
                      village: s.village ? String(s.village) : undefined,
                      beneficiary_name: s.beneficiary_name ? String(s.beneficiary_name) : undefined,
                      contact_no: s.contact_no ? String(s.contact_no) : undefined,
                    }))
                : [];

              const rawFile = String(item.file || item.invoice_file || item.claim_invoice || '')
                .trim()
                .replace(/\\\//g, '/');
              const filename = rawFile ? rawFile.split('/').pop() || '' : '';
              const rawState = String(item.state || 'bihar').trim();

              return {
                id: Number(item.id ?? idx + 1),
                state: rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1).toLowerCase() : 'Bihar',
                payment_type: formatPaymentType(item.payment_type, item.claim_percent),
                vendor:
                  (typeof item.vendors === 'object' && item.vendors !== null
                    ? (item.vendors.name || item.vendors.firm || item.vendors.company || '')
                    : '') ||
                  (typeof item.vendor_name === 'string' && item.vendor_name.trim() ? item.vendor_name.trim() : '') ||
                  (typeof item.vendor === 'object' && item.vendor !== null
                    ? (item.vendor.name || item.vendor.firm || item.vendor.company || '-')
                    : item.vendor_id
                    ? `Vendor #${item.vendor_id}`
                    : (item.vendor || '-')),
                vendor_id:
                  (typeof item.vendors === 'object' && item.vendors !== null ? item.vendors.id : undefined) ??
                  (typeof item.vendor === 'object' && item.vendor !== null ? item.vendor.id : (item.vendor_id || item.vendor)),
                date: item.date || item.created_at ? fmtDate(item.date || item.created_at) : '-',
                sites: siteDetails.length > 0 ? siteDetails : (item.sites || item.site_id || item.site_count || []),
                site_details: siteDetails,
                site_id: item.site_id || item.sites,
                invoice: item.invoice || item.invoice_no || filename || `Claim #${item.id ?? idx + 1}`,
                file: rawFile || undefined,
                amount: Number(item.amount || item.claim_amount || 0),
                remarks: item.remarks || item.remark || '',
                verify_remarks: item.verify_remarks || item.approved_remarks || '',
                status: stCode === 1 ? 'Approved' : stCode === 2 ? 'Rejected' : 'Pending',
                status_code: stCode,
                pay_status: payNorm.label,
                pay_status_code: payNorm.code,
                verified_date: item.approved_date || item.verified_date ? fmtDate(item.approved_date || item.verified_date) : undefined,
              };
            })
          );
        } else {
          setClaims([]);
        }
      } else {
        setClaims([]);
      }
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.warn('[ViewClaim ULA] Failed to fetch:', err);
      setErrorMsg(err?.message || 'Failed to load ULA claims.');
      setClaims([]);
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  // Submit Action Popup (POST /admin/bihar/ula/installation/update-claim-status)
  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaimForAction) return;
    if (actionStatus === '') {
      setErrorMsg('Please select a valid approval status.');
      return;
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
  const statusNum = parseInt(actionStatus, 10); // UI code: 0=Pending, 1=Approved, 2=Rejected

// Backend payload code: Approved = 2, Rejected = 3, Pending = 0
const apiStatus = statusNum === 1 ? 2 : statusNum === 2 ? 3 : 0;

const res = await biharAdminService.updateUlaClaimStatus({
  id: selectedClaimForAction.id,
  status: apiStatus,
  remarks: actionRemarks.trim(),
  verify_remarks: actionRemarks.trim(),
});

      const updatedText = statusNum === 1 ? 'Approved' : statusNum === 2 ? 'Rejected' : 'Pending';
      const updatedClaim: UlaClaimItem = {
        ...selectedClaimForAction,
        status: updatedText,
        status_code: statusNum,
        verify_remarks: actionRemarks.trim(),
        verified_date: new Date().toISOString().slice(0, 10),
      };

      setClaims((prev) => prev.map((c) => (c.id === selectedClaimForAction.id ? updatedClaim : c)));
      setSuccessMsg(res?.message || `Invoice ${selectedClaimForAction.invoice} marked as ${updatedText}!`);
      setSelectedClaimForAction(null);
      setActionRemarks('');
    } catch (err: any) {
      console.error('Claim action submit error:', err);
      setErrorMsg(err?.message || 'Failed to update claim verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Filtered claims (includes nested sites beneficiary/district/block/village & pay_status)
  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return claims;
    return claims.filter((claim) => {
      const siteText = (claim.site_details || [])
        .map((s) => `${s.id} ${s.beneficiary_name || ''} ${s.district || ''} ${s.block || ''} ${s.village || ''} ${s.contact_no || ''}`)
        .join(' ');
      return [
        claim.vendor,
        claim.payment_type,
        claim.invoice,
        String(claim.amount || ''),
        claim.status,
        claim.pay_status,
        claim.remarks,
        claim.verify_remarks,
        String(claim.id),
        siteText,
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [claims, searchQuery]);

  const pagination = usePagination(filteredClaims, { initialPageSize: 100 });

  // Export columns
  const exportCols: ExportColumn<UlaClaimItem>[] = useMemo(
    () => [
      { header: 'S.No.', accessor: (_r: UlaClaimItem, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Date', accessor: (r: UlaClaimItem) => r.date },
      { header: 'Vendor', accessor: (r: UlaClaimItem) => r.vendor || '—' },
      { header: 'Payment Type', accessor: (r: UlaClaimItem) => r.payment_type },
      {
        header: 'Sites',
        accessor: (r: UlaClaimItem) =>
          r.site_details?.length
            ? r.site_details.map((s) => `${s.beneficiary_name || `Site ${s.id}`} (${s.district || '-'})`).join('; ')
            : parseSiteIds(r.site_id || r.sites).join(', ') || '-',
      },
      { header: 'Invoice', accessor: (r: UlaClaimItem) => r.file ? resolveBiharMediaUrl(r.file) : r.invoice },
      { header: 'Amount', accessor: (r: UlaClaimItem) => `₹ ${Number(r.amount || 0).toLocaleString('en-IN')}` },
      { header: 'Remarks', accessor: (r: UlaClaimItem) => r.remarks || '-' },
      { header: 'Verify Remarks', accessor: (r: UlaClaimItem) => r.verify_remarks || '-' },
      { header: 'Approved Date', accessor: (r: UlaClaimItem) => r.verified_date || '-' },
      { header: 'Payment Status', accessor: (r: UlaClaimItem) => r.pay_status },
      { header: 'Status', accessor: (r: UlaClaimItem) => r.status },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Bihar_ULA_Verify_Claims';
  const fileTitle = 'Bihar ULA Installation Claims Register';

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

  /** Downloads the claim PDF from GET /api/bihar/ula-installation-claim-pdf/{id}. */
  const handleDownloadClaim = async (claim: UlaClaimItem) => {
    setErrorMsg('');
    setDownloadingId(claim.id);
    try {
      const res = await biharAdminService.downloadUlaClaimPdf(claim.id);
      if (!res.success) {
        setErrorMsg(res.message || `Failed to download claim PDF.`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to download claim PDF.`);
    } finally {
      setDownloadingId(null);
    }
  };

  // Top KPI calculations
  const totalClaims = claims.length;
  const approvedClaims = claims.filter((c) => c.status_code === 1 || c.status === 'Approved').length;
  const rejectedClaims = claims.filter((c) => c.status_code === 2 || c.status === 'Rejected').length;
  const pendingClaims = claims.filter((c) => c.status_code === 0 || c.status === 'Pending').length;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="ULA Installation Claim"
        subtitle="Review vendor payment claim submissions, verify invoices, and approve for disbursement"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar', href: '/vendor-management/bihar' },
          { label: 'ULA Installation', href: '/vendor-management/bihar/ula/installation/dashboard' },
          { label: 'ULA Installation Claim' },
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
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="accent"
          label="Total Request"
          value={totalClaims}
          sub="Claims filed by vendors"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Approved Claims"
          value={approvedClaims}
          sub="Authorized for payment disbursement"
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
          label="Rejected Claims"
          value={rejectedClaims}
          sub="Ineligible or deficient documentation"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Pending Claims"
          value={pendingClaims}
          sub="Awaiting finance audit approval"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">ULA Installation Claim</h2>
            <p className="ax-card__subtitle">
              Showing {filteredClaims.length} vendor billing claim{filteredClaims.length === 1 ? '' : 's'}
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
                placeholder="Search vendor, invoice, tranche..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredClaims, exportCols)}
                onExportCSV={() => exportToCSV(filteredClaims, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredClaims, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredClaims, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1350 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">S.No.</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">Payment Type</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Sites</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Invoice</th>
                <th className="ax-table__th" style={{ textAlign: 'right' }}>Amount</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Verify Remarks</th>
                <th className="ax-table__th">Approved Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Pay Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading claims...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <TableEmptyState
                      title="No claims found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No claims have been submitted by vendors yet'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UlaClaimItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const siteCount = row.site_details?.length || parseSiteIds(row.site_id || row.sites).length;
                  const isApproved = row.status_code === 1 || row.status === 'Approved';
                  const isRejected = row.status_code === 2 || row.status === 'Rejected';
                  const isLocked = isApproved || isRejected;

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{row.date}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.vendor || '—'}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#334155' }}>
                        {row.payment_type}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setViewSitesClaim(row)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6,
                            padding: '2px 8px',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          {siteCount} Site{siteCount === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <MediaFileThumbnail
                          file={row.file}
                          invoiceNo={row.invoice}
                          onClick={(url) => {
                            if (url.includes('.pdf') || url.includes('.jpg') || url.includes('.png') || url.includes('.webp') || url.startsWith('http')) {
                              setLightboxUrl(url);
                            } else {
                              setPreviewInvoiceDetails(row);
                            }
                          }}
                        />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: '#0f766e' }}>
                        ₹ {Number(row.amount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.remarks || '-'}>
                        {row.remarks || '-'}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', color: row.verify_remarks ? '#b45309' : 'inherit' }} title={row.verify_remarks || '-'}>
                        {row.verify_remarks || '-'}
                      </td>
                      <td className="ax-table__td">{row.verified_date || '-'}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span
                          className={`ax-badge ax-badge--soft ${
                            row.pay_status === 'Paid'
                              ? 'ax-badge--success'
                              : row.pay_status === 'Partially Paid'
                              ? 'ax-badge--info'
                              : 'ax-badge--warning'
                          }`}
                          style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}
                        >
                          {row.pay_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isApproved ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Approved
                          </span>
                        ) : isRejected ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Rejected
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {isLocked ? (
                          <button
                            type="button"
                            onClick={() => handleDownloadClaim(row)}
                            disabled={downloadingId === row.id}
                            title={`Download Claim (${row.status})`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 4,
                              padding: '4px 10px',
                              borderRadius: 6,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              border: '1px solid #bfdbfe',
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: downloadingId === row.id ? 'wait' : 'pointer',
                              opacity: downloadingId === row.id ? 0.7 : 1,
                            }}
                          >
                            {downloadingId === row.id ? (
                              <>
                                <span className="ax-spinner" style={{ width: 11, height: 11 }} aria-hidden="true" />
                                Downloading…
                              </>
                            ) : (
                              <>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12 }}>
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="7 10 12 15 17 10" />
                                  <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedClaimForAction(row);
                              setActionStatus(String(row.status_code === 0 ? '1' : row.status_code || '1'));
                              setActionRemarks(row.verify_remarks || '');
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
                            Verify Claim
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

      {/* ── Action Popup Modal: Verify Claim Status ── */}
      <Modal
        open={Boolean(selectedClaimForAction)}
        onClose={() => {
          if (!submittingAction) setSelectedClaimForAction(null);
        }}
        title="Verify Installation Claim"
        subtitle={
          selectedClaimForAction
            ? `Claim Invoice: ${selectedClaimForAction.invoice} • Amount: ₹ ${Number(selectedClaimForAction.amount || 0).toLocaleString('en-IN')}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedClaimForAction(null)}
              disabled={submittingAction}
              style={{
                padding: '8px 18px',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 10,
                background: '#ffffff',
                color: '#334155',
                border: '1px solid #cbd5e1',
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleActionSubmit}
              disabled={submittingAction}
              style={{
                padding: '8px 20px',
                fontSize: 13,
                fontWeight: 700,
                borderRadius: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#2563eb',
                borderColor: '#2563eb',
                color: '#ffffff',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
              }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              {submittingAction ? 'Saving...' : 'Save Claim Status'}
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
              placeholder="Enter finance verification remarks or audit observations..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Modal: Sites Included in Claim (Full Site Details Table) ── */}
      <Modal
        open={Boolean(viewSitesClaim)}
        onClose={() => setViewSitesClaim(null)}
        title="Sites in Claim"
        subtitle={
          viewSitesClaim
            ? `Claim #${viewSitesClaim.id} • Vendor: ${viewSitesClaim.vendor || '-'} • Total: ${
                viewSitesClaim.site_details?.length || parseSiteIds(viewSitesClaim.site_id || viewSitesClaim.sites).length
              } Site(s)`
            : ''
        }
        maxWidth={820}
        footer={
          <button
            type="button"
            onClick={() => setViewSitesClaim(null)}
            style={{
              padding: '6px 16px',
              fontSize: 13,
              borderRadius: 6,
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        }
      >
        {viewSitesClaim && (
          viewSitesClaim.site_details?.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">#</th>
                    <th className="ax-table__th">Site ID</th>
                    <th className="ax-table__th">Beneficiary Name</th>
                    <th className="ax-table__th">Contact No.</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Block</th>
                    <th className="ax-table__th">Village</th>
                  </tr>
                </thead>
                <tbody>
                  {viewSitesClaim.site_details.map((s, i) => (
                    <tr key={`${s.id}-${i}`}>
                      <td className="ax-table__td">{i + 1}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 700, color: '#2563eb' }}>{s.id}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{s.beneficiary_name || '-'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{s.contact_no || '-'}</td>
                      <td className="ax-table__td">{s.district || '-'}</td>
                      <td className="ax-table__td">{s.block || '-'}</td>
                      <td className="ax-table__td">{s.village || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: 13, color: 'var(--ax-text-muted)', marginBottom: 12 }}>
                The following site installations were bundled in this milestone billing request:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {parseSiteIds(viewSitesClaim.site_id || viewSitesClaim.sites).map((id) => (
                  <span
                    key={id}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      fontSize: 12,
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: '#1e293b',
                    }}
                  >
                    Site {id}
                  </span>
                ))}
              </div>
            </div>
          )
        )}
      </Modal>

      {/* ── Modal: Tax Invoice Breakdown Modal ── */}
      <Modal
        open={Boolean(previewInvoiceDetails)}
        onClose={() => setPreviewInvoiceDetails(null)}
        title={`Tax Invoice: ${previewInvoiceDetails?.invoice}`}
        subtitle={previewInvoiceDetails ? `Vendor: ${previewInvoiceDetails.vendor || '—'}` : ''}
        maxWidth={560}
        footer={
          <button
            type="button"
            className="ax-button ax-button--secondary"
            onClick={() => setPreviewInvoiceDetails(null)}
            style={{ padding: '6px 16px', fontSize: 13 }}
          >
            Close
          </button>
        }
      >
        {previewInvoiceDetails && (
          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, lineHeight: 1.6 }}>
            <div><strong>Tranche Type:</strong> {previewInvoiceDetails.payment_type}</div>
            <div><strong>Invoice Date:</strong> {previewInvoiceDetails.date}</div>
            <div><strong>Covered Installations:</strong> {parseSiteIds(previewInvoiceDetails.site_id || previewInvoiceDetails.sites).length} solar water pump sites</div>
            <div><strong>Taxable Value:</strong> ₹{(previewInvoiceDetails.amount / 1.18).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
            <div><strong>GST (18%):</strong> ₹{(previewInvoiceDetails.amount - previewInvoiceDetails.amount / 1.18).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
            <div style={{ borderTop: '1px solid #cbd5e1', marginTop: 10, paddingTop: 10, fontSize: 15, fontWeight: 700, color: '#0f766e' }}>
              Total Claim Amount: ₹{previewInvoiceDetails.amount.toLocaleString('en-IN')}
            </div>
          </div>
        )}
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
                minWidth: 'min(260px, 100%)',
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
                    style={{
                      display: 'inline-block',
                      padding: '8px 16px',
                      borderRadius: 6,
                      background: '#2563eb',
                      color: '#fff',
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

export const ViewClaim = BiharULAInstallationViewClaim;
export default BiharULAInstallationViewClaim;
