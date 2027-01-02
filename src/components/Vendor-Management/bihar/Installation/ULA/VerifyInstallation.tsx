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
} from '../../../../../common';
import {
  biharAdminService,
  resolveBiharMediaUrl,
  getBiharMediaCandidates,
  parseBiharArrayField,
  resolveBiharVendorName,
} from '../../bihar-services/biharAdminService';

/* ───────── Responsive page CSS (Exact Karnataka SWP / Assam SWP reference) ───────── */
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
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 768px) {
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

  .solar-erp-page .asw-bifurcation-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 16px;
    border-radius: 9999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover {
    border-color: var(--ax-accent, #1d4ed8);
    color: var(--ax-accent, #1d4ed8);
  }
  .solar-erp-page .asw-pill-btn.active {
    background: var(--ax-gradient-accent, var(--ax-accent, #1d4ed8));
    color: var(--ax-on-accent, #ffffff);
    border-color: var(--ax-accent, #1d4ed8);
    box-shadow: var(--ax-glow-accent, 0 2px 4px rgba(29, 78, 216, 0.25));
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
    .solar-erp-page .asw-bifurcation-row { gap: 6px; padding: 10px 12px; }
    .solar-erp-page .asw-bifurcation-row > span { width: 100%; font-size: 12px !important; }
    .solar-erp-page .asw-pill-btn { flex: 1 1 auto; justify-content: center; padding: 7px 10px; font-size: 12px; min-height: 38px; }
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
  .asw-detail-two-col {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 14px;
  }
  .asw-kv-grid {
    display: grid; grid-template-columns: 115px 1fr; row-gap: 6px; column-gap: 8px; font-size: 12px;
  }
  .asw-kv-grid--wide {
    display: grid; grid-template-columns: 140px 1fr; row-gap: 8px; column-gap: 8px; font-size: 12px;
  }
  .asw-media-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 14px;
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
  @media (max-width: 420px) {
    .asw-detail-two-col, .asw-media-grid { grid-template-columns: 1fr; }
    .asw-kv-grid, .asw-kv-grid--wide { grid-template-columns: 1fr; row-gap: 2px; }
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

export interface UlaInstallSiteItem {
  id: number;
  unique_id: string;
  volume?: string;
  vendor: string;
  state: string;
  district: string;
  block: string;
  village: string;
  beneficiary_name: string;
  contact_number: string;
  solar_meter_no: string;
  inverter_no: string;
  net_smart_meter_no: string;
  logger_no: string;
  complete_photo?: string;
  foundation_fastener_image?: string;
  foundation_fastener_images?: string[];
  structure_image?: string;
  module_serial_image?: string;
  module_serial_images?: string[];
  inverter_image?: string;
  earthing_image?: string;
  acdb_image?: string;
  solar_meter_image?: string;
  la_image?: string;
  latitude: string;
  longitude: string;
  remark?: string;
  verify_status: 'Approved' | 'Pending' | 'Rejected' | string;
  verify_status_code?: number; // 0: Pending, 1: Approved, 2: Rejected
  verify_remarks?: string;
  verify_date?: string;
  verify_by?: string | number;
}

interface ExportColumn<T> {
  header: string;
  accessor?: keyof T | ((row: T, index?: number) => unknown);
}

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 640,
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

/* Media resolver for Bihar ULA images */
function resolveImgUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const resolved = resolveBiharMediaUrl(path);
  return resolved || path;
}

function FallbackImg({
  path,
  alt,
  style,
}: {
  path: string;
  alt: string;
  style?: React.CSSProperties;
}) {
  const candidates = useMemo(() => getBiharMediaCandidates(path), [path]);
  const [idx, setIdx] = useState(0);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setIdx(0);
    setBroken(false);
  }, [path]);

  if (broken || !candidates.length) {
    return (
      <span style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8' }}>IMG</span>
    );
  }
  return (
    <img
      src={candidates[idx]}
      alt={alt}
      style={style}
      onError={() => {
        if (idx + 1 < candidates.length) setIdx((p) => p + 1);
        else setBroken(true);
      }}
    />
  );
}

const STACKED_IMG_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M4 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm12 8-4.5-6-3.5 4.67L9.5 12 6 16h14z" />
    <path d="M2 9v9a4 4 0 0 0 4 4h11v-2H6a2 2 0 0 1-2-2V9H2z" />
  </svg>
);

export function BiharULAInstallationViewSite() {
  const loadGenRef = useRef(0);
  const [verifyPending, setVerifyPending] = useState<UlaInstallSiteItem[]>([]);
  const [verifyComplete, setVerifyComplete] = useState<UlaInstallSiteItem[]>([]);
  const [stats, setStats] = useState({
    totalAssignedSites: 0,
    completeSites: 0,
    pendingSites: 0,
    approveSites: 0,
    rejectSites: 0,
    verifyPending: 0,
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Report Wise Bifurcation tabs: 'pending' vs 'approved_rejected'
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Action Popup State
  const [selectedSiteForAction, setSelectedSiteForAction] = useState<UlaInstallSiteItem | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('1'); // 1=Approved, 2=Rejected, 0=Pending
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Full Details View Modal State
  const [selectedSiteForDetails, setSelectedSiteForDetails] = useState<UlaInstallSiteItem | null>(null);

  // Lightbox Photo preview & Multi-image Gallery modal
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; title: string } | null>(null);
  const [galleryModal, setGalleryModal] = useState<{ title: string; subtitle: string; paths: string[] } | null>(null);

  // Fetch API data
  const fetchData = useCallback(async () => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await biharAdminService.getViewUlaInstallation();
      if (gen !== loadGenRef.current) return;
      if (res && res.data) {
        const vendorMap: Record<string, string> = {};
        const vendorsList = Array.isArray(res.data.vendors)
          ? res.data.vendors
          : Array.isArray(res.vendors)
          ? res.vendors
          : [];
        vendorsList.forEach((v: any) => {
          if (v && v.id !== undefined) {
            vendorMap[String(v.id)] = v.name || v.vendor_name || v.firm_name || `${v.id}`;
          }
        });

        const mapItem = (item: any, idx: number, fallbackStatus: number): UlaInstallSiteItem => {
          const rawStatus =
            item.inst_verify_status !== undefined && item.inst_verify_status !== null
              ? item.inst_verify_status
              : item.verify_status !== undefined && item.verify_status !== null
              ? item.verify_status
              : fallbackStatus;
          const stCode =
            rawStatus === 1 || rawStatus === '1' || rawStatus === 'Approved'
              ? 1
              : rawStatus === 2 || rawStatus === '2' || rawStatus === 'Rejected'
              ? 2
              : 0;

          const vendorResolved =
            (item.vendors && typeof item.vendors === 'object' ? item.vendors.name || item.vendors.vendor_name || item.vendors.firm_name : '') ||
            resolveBiharVendorName(item, vendorMap);

          const rawState = String(item.state || 'bihar').trim();
          const stateFormatted = rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1).toLowerCase() : 'Bihar';

          const smartMeterNo =
            item.nm_sm_no ||
            item.net_smart_meter_no ||
            (item.smart_meter !== undefined && item.smart_meter !== null && String(item.smart_meter).trim() !== ''
              ? Number(item.smart_meter) === 1
                ? 'Yes (Smart Meter)'
                : Number(item.smart_meter) === 0
                ? 'No'
                : String(item.smart_meter)
              : '-');

          const foundationArr = parseBiharArrayField(item.foundation_fastener_images ?? item.foundation_fastener_image);
          const moduleSerialArr = parseBiharArrayField(item.module_serial_image ?? item.module_serial_images);

          return {
            id: item.id || idx + 1,
            unique_id: String(item.unique_id ?? item.site_code ?? item.id ?? `ULA-${idx + 1}`),
            volume: item.volume || '',
            vendor: vendorResolved && vendorResolved !== '-' ? vendorResolved : item.inst_vendor ? `Vendor #${item.inst_vendor}` : '-',
            state: stateFormatted,
            district: item.district || '-',
            block: item.block || '-',
            village: item.village || '-',
            beneficiary_name: item.beneficiary_name || item.farmer_name || '-',
            contact_number: item.contact_no || item.contact_number || item.phone || '-',
            solar_meter_no: item.solarmeter_no || item.solar_meter_no || item.meter_no || '-',
            inverter_no: item.inverter_no || '-',
            net_smart_meter_no: smartMeterNo,
            logger_no: item.loger_no || item.logger_no || '-',
            complete_photo: parseBiharArrayField(item.complete_photo || item.system_image)[0],
            foundation_fastener_image: foundationArr[0],
            foundation_fastener_images: foundationArr,
            structure_image: parseBiharArrayField(item.structure_image || item.panel_image)[0],
            module_serial_image: moduleSerialArr[0],
            module_serial_images: moduleSerialArr,
            inverter_image: parseBiharArrayField(item.inverter_image)[0],
            earthing_image: parseBiharArrayField(item.earthing_image)[0],
            acdb_image: parseBiharArrayField(item.acdb_image)[0],
            solar_meter_image: parseBiharArrayField(item.solar_meter_image || item.nm_sm_image)[0],
            la_image: parseBiharArrayField(item.la_image)[0],
            latitude: item.inst_latitude || item.latitude || '-',
            longitude: item.inst_longitude || item.longitude || '-',
            remark: item.inst_remarks || item.structure_verify_remarks || item.remarks || item.remark || '',
            verify_status: stCode === 1 ? 'Approved' : stCode === 2 ? 'Rejected' : 'Pending',
            verify_status_code: stCode,
            verify_remarks: item.inst_verify_remarks || item.inst_verify_remark || item.verify_remarks || '',
            verify_date: item.inst_verify_date || item.verify_date,
            verify_by: item.inst_verify_by || item.verify_by,
          };
        };

        // Direct pending / complete lists if returned
        const pendingRaw = Array.isArray(res.data.verify_pending)
          ? res.data.verify_pending
          : Array.isArray(res.data.verification)
          ? res.data.verification
          : [];
        const completeRaw = Array.isArray(res.data.verify_complete)
          ? res.data.verify_complete
          : Array.isArray(res.data.verified)
          ? res.data.verified
          : [];

        if (pendingRaw.length > 0 || completeRaw.length > 0) {
          setVerifyPending(pendingRaw.map((it: any, i: number) => mapItem(it, i, 0)));
          setVerifyComplete(completeRaw.map((it: any, i: number) => mapItem(it, i, 1)));
        } else {
          // Unified list
          const list = Array.isArray(res.data)
            ? res.data
            : Array.isArray(res.data?.installations)
            ? res.data.installations
            : Array.isArray(res.data?.data)
            ? res.data.data
            : [];

          if (list.length > 0) {
            const allItems: UlaInstallSiteItem[] = list.map((item: any, idx: number) => mapItem(item, idx, 0));
            setVerifyPending(allItems.filter((s) => s.verify_status_code === 0));
            setVerifyComplete(allItems.filter((s) => s.verify_status_code === 1 || s.verify_status_code === 2));
          } else {
            setVerifyPending([]);
            setVerifyComplete([]);
          }
        }

        if (res.data.totalAssignedSites !== undefined || res.data.totalsite !== undefined) {
          setStats({
            totalAssignedSites: Number(res.data.totalAssignedSites ?? res.data.totalsite ?? 0),
            completeSites: Number(res.data.completeSites ?? res.data.complete ?? 0),
            pendingSites: Number(res.data.pendingSites ?? res.data.pendingsite ?? 0),
            approveSites: Number(res.data.approveSites ?? res.data.approvedsite ?? 0),
            rejectSites: Number(res.data.rejectSites ?? res.data.rejectsite ?? 0),
            verifyPending: Number(res.data.verifyPending ?? res.data.verifypending ?? 0),
          });
        }
      } else {
        setVerifyPending([]);
        setVerifyComplete([]);
      }
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.warn('[VerifyInstallation ULA] Failed to fetch:', err);
      setErrorMsg(err?.message || 'Failed to load installation records.');
      setVerifyPending([]);
      setVerifyComplete([]);
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Submit Action Popup
  const handleActionSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedSiteForAction) return;
    if (actionStatus === '') {
      setErrorMsg('Please select a valid status.');
      return;
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const statusNum = parseInt(actionStatus, 10);
      const res = await biharAdminService.verifyUlaInstallationStatus({
        id: selectedSiteForAction.id,
        status: statusNum,
        remarks: actionRemarks.trim(),
        inst_verify_remarks: actionRemarks.trim(),
      });

      const updatedText = statusNum === 1 ? 'Approved' : statusNum === 2 ? 'Rejected' : 'Pending';
      const updatedSite: UlaInstallSiteItem = {
        ...selectedSiteForAction,
        verify_status: updatedText,
        verify_status_code: statusNum,
        verify_remarks: actionRemarks.trim(),
        verify_date: new Date().toISOString().slice(0, 10),
      };

      if (statusNum === 1 || statusNum === 2) {
        setVerifyPending((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setVerifyComplete((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      } else {
        setVerifyComplete((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setVerifyPending((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      }

      // Update local KPI statistics
      setStats((prev) => {
        const oldCode = Number(selectedSiteForAction.verify_status_code ?? 0);
        let app = prev.approveSites;
        let rej = prev.rejectSites;
        let vPend = prev.verifyPending;

        if (oldCode === 0) vPend = Math.max(0, vPend - 1);
        if (oldCode === 1) app = Math.max(0, app - 1);
        if (oldCode === 2) rej = Math.max(0, rej - 1);

        if (statusNum === 0) vPend += 1;
        if (statusNum === 1) app += 1;
        if (statusNum === 2) rej += 1;

        return { ...prev, approveSites: app, rejectSites: rej, verifyPending: vPend };
      });

      if (selectedSiteForDetails && selectedSiteForDetails.id === selectedSiteForAction.id) {
        setSelectedSiteForDetails(updatedSite);
      }

      setSuccessMsg(res?.message || `Site ${selectedSiteForAction.unique_id} marked as ${updatedText}!`);
      setSelectedSiteForAction(null);
      setActionRemarks('');
    } catch (err: any) {
      console.error('Action submit error:', err);
      setErrorMsg(err?.message || 'Failed to update installation verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Filter current active tab data
  const currentList = activeTab === 'pending' ? verifyPending : verifyComplete;

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentList;
    return currentList.filter((site) => {
      const uId = (site.unique_id || '').toLowerCase();
      const bName = (site.beneficiary_name || '').toLowerCase();
      const vendor = (site.vendor || '').toLowerCase();
      const dist = (site.district || '').toLowerCase();
      const block = (site.block || '').toLowerCase();
      const village = (site.village || '').toLowerCase();
      const phone = (site.contact_number || '').toLowerCase();
      const sm = (site.solar_meter_no || '').toLowerCase();
      const inv = (site.inverter_no || '').toLowerCase();
      const nsm = (site.net_smart_meter_no || '').toLowerCase();
      const log = (site.logger_no || '').toLowerCase();
      const vRemarks = (site.remark || '').toLowerCase();
      const qaRemarks = (site.verify_remarks || '').toLowerCase();
      return (
        uId.includes(q) ||
        bName.includes(q) ||
        vendor.includes(q) ||
        dist.includes(q) ||
        block.includes(q) ||
        village.includes(q) ||
        phone.includes(q) ||
        sm.includes(q) ||
        inv.includes(q) ||
        nsm.includes(q) ||
        log.includes(q) ||
        vRemarks.includes(q) ||
        qaRemarks.includes(q)
      );
    });
  }, [currentList, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Export columns (exact requested fields)
  const exportCols: ExportColumn<UlaInstallSiteItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: UlaInstallSiteItem, idx?: number) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Unique Id', accessor: (r: UlaInstallSiteItem) => r.unique_id },
      { header: 'Vendor', accessor: (r: UlaInstallSiteItem) => r.vendor },
      { header: 'State', accessor: (r: UlaInstallSiteItem) => r.state },
      { header: 'District', accessor: (r: UlaInstallSiteItem) => r.district },
      { header: 'Block', accessor: (r: UlaInstallSiteItem) => r.block },
      { header: 'Village', accessor: (r: UlaInstallSiteItem) => r.village },
      { header: 'Beneficiary Name', accessor: (r: UlaInstallSiteItem) => r.beneficiary_name },
      { header: 'Contact Number', accessor: (r: UlaInstallSiteItem) => r.contact_number },
      { header: 'Solar Meter No.', accessor: (r: UlaInstallSiteItem) => r.solar_meter_no },
      { header: 'Inverter No.', accessor: (r: UlaInstallSiteItem) => r.inverter_no },
      { header: 'Net/Smart Meter No.', accessor: (r: UlaInstallSiteItem) => r.net_smart_meter_no },
      { header: 'Loger No.', accessor: (r: UlaInstallSiteItem) => r.logger_no },
      { header: 'Complete Photo', accessor: (r: UlaInstallSiteItem) => (r.complete_photo ? resolveImgUrl(r.complete_photo) : '-') },
      { header: 'Foundation & Fastener', accessor: (r: UlaInstallSiteItem) => (r.foundation_fastener_images?.length ? r.foundation_fastener_images.map(resolveImgUrl).join(', ') : '-') },
      { header: 'Structure Image', accessor: (r: UlaInstallSiteItem) => (r.structure_image ? resolveImgUrl(r.structure_image) : '-') },
      { header: 'Module Serial Image', accessor: (r: UlaInstallSiteItem) => (r.module_serial_images?.length ? r.module_serial_images.map(resolveImgUrl).join(', ') : '-') },
      { header: 'Inverter Image', accessor: (r: UlaInstallSiteItem) => (r.inverter_image ? resolveImgUrl(r.inverter_image) : '-') },
      { header: 'Earthing Image', accessor: (r: UlaInstallSiteItem) => (r.earthing_image ? resolveImgUrl(r.earthing_image) : '-') },
      { header: 'ACDB Image', accessor: (r: UlaInstallSiteItem) => (r.acdb_image ? resolveImgUrl(r.acdb_image) : '-') },
      { header: 'Solar Meter Image', accessor: (r: UlaInstallSiteItem) => (r.solar_meter_image ? resolveImgUrl(r.solar_meter_image) : '-') },
      { header: 'LA Image', accessor: (r: UlaInstallSiteItem) => (r.la_image ? resolveImgUrl(r.la_image) : '-') },
      { header: 'Latitude', accessor: (r: UlaInstallSiteItem) => r.latitude },
      { header: 'Longitude', accessor: (r: UlaInstallSiteItem) => r.longitude },
      { header: 'Remark', accessor: (r: UlaInstallSiteItem) => r.remark || r.verify_remarks || '-' },
      { header: 'Verify Status', accessor: (r: UlaInstallSiteItem) => r.verify_status },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `Bihar_ULA_Verify_${activeTab}`;
  const fileTitle = `Bihar ULA Installation Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return column.accessor(row, index);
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

  // Top KPI values
  const totalSiteCount = stats.totalAssignedSites;
  const installedCount = stats.completeSites;
  const pendingCount = stats.verifyPending;
  const approvedCount = stats.approveSites;
  const rejectedCount = stats.rejectSites;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Verify Bihar ULA Installation"
        subtitle="Review vendor proof of installations, inspect geo-tagged module photos, and approve sites"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar', href: '/vendor-management/bihar' },
          { label: 'ULA Installation', href: '/vendor-management/bihar/ula/installation/dashboard' },
          { label: 'Verify Bihar ULA Installation' },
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

      {/* ── Top 5 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          tone="accent"
          label="Total Sites"
          value={totalSiteCount}
          sub={`Assigned: ${totalSiteCount} | Target: 100%`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Installed Sites"
          value={installedCount}
          sub={`Pending: ${stats.pendingSites || 0}`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Verify Pending"
          value={pendingCount}
          sub="Awaiting admin QA review"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Verified Approved"
          value={approvedCount}
          sub="QA verified & approved"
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
          label="Verified Rejected"
          value={rejectedCount}
          sub="Requires re-installation"
        />
      </div>

      {/* ── Report Wise Bifurcation Pills ── */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Report Wise Bifurcation:</span>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('pending');
            pagination.setPage(1);
          }}
        >
          Verify Pending
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {verifyPending.length}
          </span>
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'approved_rejected' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('approved_rejected');
            pagination.setPage(1);
          }}
        >
          Approved / Rejected Data
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {verifyComplete.length}
          </span>
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pending' ? 'Bihar ULA Installation Pending Verification' : 'Bihar ULA Installation Verified List'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} site{filteredList.length === 1 ? '' : 's'} with on-site hardware serials & proof images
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
                placeholder="Search beneficiary, unique ID, vendor, district, serials..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table (All 26 Exact Columns + Action) ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2600 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Unique Id</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Village</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Contact Number</th>
                <th className="ax-table__th">Solar Meter No.</th>
                <th className="ax-table__th">Inverter No.</th>
                <th className="ax-table__th">Net/Smart Meter No.</th>
                <th className="ax-table__th">Loger No.</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Complete Photo</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Foundation & Fastener</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Structure Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Module Serial Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Inverter Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Earthing Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>ACDB Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Solar Meter Image</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>LA Image</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th">Remark</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Verify Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={27} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading Bihar ULA installation records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={27} style={centerCell}>
                    <TableEmptyState
                      title="No installation records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UlaInstallSiteItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status_code ?? 0);

                  const renderImgCell = (paths: string[], title: string) => {
                    if (!paths.length) return <span style={{ color: 'var(--ax-text-muted)' }}>-</span>;
                    if (paths.length > 1) {
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryModal({
                              title: `${title} (${paths.length})`,
                              subtitle: `Unique ID: #${row.unique_id} • Beneficiary: ${row.beneficiary_name} • Vendor: ${row.vendor}`,
                              paths,
                            })
                          }
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '4px 10px',
                            borderRadius: 6,
                            background: '#ffffff',
                            color: '#0d6efd',
                            border: '1px solid #0d6efd',
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                          title={`Click to view all ${paths.length} photos`}
                        >
                          {STACKED_IMG_ICON}
                          <span>View Images ({paths.length})</span>
                        </button>
                      );
                    }
                    const first = paths[0];
                    return (
                      <button
                        type="button"
                        onClick={() => setLightboxUrl({ url: resolveImgUrl(first), title: `${row.unique_id} - ${title}` })}
                        style={{
                          border: '1px solid #cbd5e1',
                          borderRadius: 6,
                          padding: 2,
                          background: '#fff',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 48,
                          height: 48,
                        }}
                        title={`Click to view ${title}`}
                      >
                        <FallbackImg
                          path={first}
                          alt={title}
                          style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 4 }}
                        />
                      </button>
                    );
                  };

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0284c7' }}>
                        {row.unique_id}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#334155' }}>
                        {row.vendor}
                      </td>
                      <td className="ax-table__td">{row.state || 'Bihar'}</td>
                      <td className="ax-table__td">{row.district || '-'}</td>
                      <td className="ax-table__td">{row.block || '-'}</td>
                      <td className="ax-table__td">{row.village || '-'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.beneficiary_name || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {row.contact_number || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.solar_meter_no || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.inverter_no || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.net_smart_meter_no || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.logger_no || '-'}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.complete_photo ? [row.complete_photo] : [], 'Complete Photo')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.foundation_fastener_images || (row.foundation_fastener_image ? [row.foundation_fastener_image] : []), 'Foundation & Fastener')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.structure_image ? [row.structure_image] : [], 'Structure Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.module_serial_images || (row.module_serial_image ? [row.module_serial_image] : []), 'Module Serial Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.inverter_image ? [row.inverter_image] : [], 'Inverter Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.earthing_image ? [row.earthing_image] : [], 'Earthing Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.acdb_image ? [row.acdb_image] : [], 'ACDB Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.solar_meter_image ? [row.solar_meter_image] : [], 'Solar Meter Image')}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImgCell(row.la_image ? [row.la_image] : [], 'LA Image')}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.latitude || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.longitude || '-'}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, fontSize: 11, lineHeight: 1.3 }}>
                        {row.remark && (
                          <div title={row.remark} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <span>{row.remark}</span>
                          </div>
                        )}
                        {row.verify_remarks && (
                          <div style={{ marginTop: row.remark ? 3 : 0, color: '#b45309' }}>
                            <span style={{ fontWeight: 600 }}>QA: </span>
                            <span>{row.verify_remarks}</span>
                          </div>
                        )}
                        {!row.remark && !row.verify_remarks && (
                          <span style={{ color: 'var(--ax-text-muted)' }}>-</span>
                        )}
                      </td>

                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {verifyStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Approved
                          </span>
                        ) : verifyStatus === 2 ? (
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
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedSiteForDetails(row)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 6,
                              background: '#f1f5f9',
                              color: '#1e293b',
                              border: '1px solid #cbd5e1',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                            title="View full site details"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          {verifyStatus === 1 || verifyStatus === 2 ? (
                            <button
                              type="button"
                              disabled
                              title={`Installation Verified & ${verifyStatus === 1 ? 'Approved' : 'Rejected'} (Locked)`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 4,
                                padding: '4px 10px',
                                borderRadius: 6,
                                background: '#f1f5f9',
                                color: '#94a3b8',
                                border: '1px solid #cbd5e1',
                                fontSize: 11,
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
                                setSelectedSiteForAction(row);
                                setActionStatus(String(row.verify_status_code ?? '1'));
                                setActionRemarks(row.verify_remarks || '');
                              }}
                              style={{
                                padding: '4px 10px',
                                borderRadius: 6,
                                background: '#2563eb',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Verify Site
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

      {/* ── Comprehensive Site Details Modal ── */}
      <Modal
        open={Boolean(selectedSiteForDetails)}
        onClose={() => setSelectedSiteForDetails(null)}
        title="Bihar ULA Installation Site Details"
        subtitle={
          selectedSiteForDetails
            ? `Site ID: #${selectedSiteForDetails.unique_id} • Beneficiary: ${selectedSiteForDetails.beneficiary_name} • District: ${selectedSiteForDetails.district}`
            : ''
        }
        maxWidth={860}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedSiteForDetails && (
                Number(selectedSiteForDetails.verify_status_code ?? 0) === 1 || Number(selectedSiteForDetails.verify_status_code ?? 0) === 2 ? (
                  <button
                    type="button"
                    disabled
                    title={`Installation Verified & ${Number(selectedSiteForDetails.verify_status_code ?? 0) === 1 ? 'Approved' : 'Rejected'} (Locked)`}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      background: '#f1f5f9',
                      color: '#94a3b8',
                      border: '1px solid #cbd5e1',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'not-allowed',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    Locked
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const site = selectedSiteForDetails;
                      setSelectedSiteForDetails(null);
                      setSelectedSiteForAction(site);
                      setActionStatus(String(site.verify_status_code ?? '1'));
                      setActionRemarks(site.verify_remarks || '');
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      background: '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Verify This Installation
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              className="ax-button ax-button--secondary"
              onClick={() => setSelectedSiteForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedSiteForDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxHeight: '72vh', overflowY: 'auto', paddingRight: 4 }}>
            {/* Top Status & Overview Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <span style={{ fontSize: 12, color: '#64748b' }}>Unique Site ID: </span>
                <strong style={{ fontFamily: 'monospace', fontSize: 13 }}>
                  {selectedSiteForDetails.unique_id}
                </strong>
                {selectedSiteForDetails.volume && (
                  <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                    Volume: <strong>{selectedSiteForDetails.volume}</strong>
                  </span>
                )}
                {selectedSiteForDetails.vendor && (
                  <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                    Vendor: <strong>{selectedSiteForDetails.vendor}</strong>
                  </span>
                )}
              </div>
              <div>
                {Number(selectedSiteForDetails.verify_status_code ?? 0) === 1 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Approved
                  </span>
                ) : Number(selectedSiteForDetails.verify_status_code ?? 0) === 2 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Rejected
                  </span>
                ) : (
                  <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Pending Review
                  </span>
                )}
              </div>
            </div>

            {/* Grid 1: Beneficiary & Location */}
            <div className="asw-detail-two-col">
              {/* Beneficiary Details */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Beneficiary Details
                </div>
                <div className="asw-kv-grid">
                  <span style={{ color: '#64748b' }}>Beneficiary Name:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>
                    {selectedSiteForDetails.beneficiary_name}
                  </span>

                  <span style={{ color: '#64748b' }}>Contact Number:</span>
                  <span style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                    {selectedSiteForDetails.contact_number || '-'}
                  </span>

                  <span style={{ color: '#64748b' }}>Assigned Vendor:</span>
                  <span>{selectedSiteForDetails.vendor}</span>

                  <span style={{ color: '#64748b' }}>Volume / Phase:</span>
                  <span>{selectedSiteForDetails.volume || 'Phase-1'}</span>
                </div>
              </div>

              {/* Location Details */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Site Location
                </div>
                <div className="asw-kv-grid">
                  <span style={{ color: '#64748b' }}>State:</span>
                  <span style={{ fontWeight: 600 }}>{selectedSiteForDetails.state || 'Bihar'}</span>

                  <span style={{ color: '#64748b' }}>District:</span>
                  <span>{selectedSiteForDetails.district || '-'}</span>

                  <span style={{ color: '#64748b' }}>Block:</span>
                  <span>{selectedSiteForDetails.block || '-'}</span>

                  <span style={{ color: '#64748b' }}>Village:</span>
                  <span>{selectedSiteForDetails.village || '-'}</span>

                  <span style={{ color: '#64748b' }}>GPS Coords:</span>
                  <div>
                    {selectedSiteForDetails.latitude && selectedSiteForDetails.longitude && selectedSiteForDetails.latitude !== '0.0' ? (
                      <a
                        href={`https://www.google.com/maps?q=${selectedSiteForDetails.latitude},${selectedSiteForDetails.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        {selectedSiteForDetails.latitude}, {selectedSiteForDetails.longitude} ↗
                      </a>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Not Recorded</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Grid 2: Hardware & Equipment Serials */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Hardware & Metering Equipment Serials
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, fontSize: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Solar Meter No.</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b', fontSize: 13 }}>
                    {selectedSiteForDetails.solar_meter_no || '-'}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Inverter No.</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b', fontSize: 13 }}>
                    {selectedSiteForDetails.inverter_no || '-'}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Net Smart Meter No.</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b', fontSize: 13 }}>
                    {selectedSiteForDetails.net_smart_meter_no || '-'}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Logger No.</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1e293b', fontSize: 13 }}>
                    {selectedSiteForDetails.logger_no || '-'}
                  </div>
                </div>
              </div>
            </div>

            {/* Grid 3: Photographic Evidence */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                Photographic Evidence
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                {[
                  { label: 'Complete System', url: selectedSiteForDetails.complete_photo },
                  { label: 'Structure Photo', url: selectedSiteForDetails.structure_image },
                  { label: 'Foundation & Fastener', url: selectedSiteForDetails.foundation_fastener_image },
                  { label: 'Module Serial Image', url: selectedSiteForDetails.module_serial_image },
                  { label: 'Inverter Photo', url: selectedSiteForDetails.inverter_image },
                  { label: 'Solar Meter Photo', url: selectedSiteForDetails.solar_meter_image },
                  { label: 'Earthing Image', url: selectedSiteForDetails.earthing_image },
                  { label: 'ACDB Image', url: selectedSiteForDetails.acdb_image },
                  { label: 'Lightning Arrester', url: selectedSiteForDetails.la_image },
                ].map((item, i) => (
                  <div key={i} style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                    <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                      {item.label}
                    </div>
                    {item.url ? (
                      <div
                        style={{ padding: 8, cursor: 'pointer', background: '#f1f5f9' }}
                        onClick={() => setLightboxUrl({ url: resolveImgUrl(item.url), title: `${selectedSiteForDetails.unique_id} - ${item.label}` })}
                      >
                        <img
                          src={resolveImgUrl(item.url)}
                          alt={item.label}
                          style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 6 }}
                        />
                        <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>Click to expand</div>
                      </div>
                    ) : (
                      <div style={{ padding: 26, color: '#94a3b8', fontSize: 11 }}>No Image Available</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Grid 4: Audit & QA Verification Notes */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Remarks & Audit Log
              </div>
              <div className="asw-kv-grid--wide">
                <span style={{ color: '#64748b' }}>Vendor Remarks:</span>
                <span style={{ color: '#0f172a' }}>{selectedSiteForDetails.remark || '-'}</span>

                <span style={{ color: '#64748b' }}>QA Verified Date:</span>
                <span>{selectedSiteForDetails.verify_date || '-'}</span>

                <span style={{ color: '#64748b' }}>QA Review Remarks:</span>
                <span style={{ fontWeight: 600, color: selectedSiteForDetails.verify_remarks ? '#b45309' : '#64748b' }}>
                  {selectedSiteForDetails.verify_remarks || '-'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Action Popup Modal: Verify Status ── */}
      <Modal
        open={Boolean(selectedSiteForAction)}
        onClose={() => {
          if (!submittingAction) setSelectedSiteForAction(null);
        }}
        title="Verify Installation Status"
        subtitle={
          selectedSiteForAction
            ? `Beneficiary: ${selectedSiteForAction.beneficiary_name} • District: ${selectedSiteForAction.district} • Site ID: #${selectedSiteForAction.unique_id}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForAction(null)}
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
              {submittingAction ? 'Saving...' : 'Save Installation Status'}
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
              placeholder="Enter audit QA remarks or rejection reason..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Multi-Image Gallery Modal ── */}
      <Modal
        open={Boolean(galleryModal)}
        onClose={() => setGalleryModal(null)}
        title={galleryModal?.title || 'Photos'}
        subtitle={galleryModal?.subtitle}
        maxWidth={900}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--secondary"
            onClick={() => setGalleryModal(null)}
            style={{ padding: '6px 16px', fontSize: 13 }}
          >
            Close
          </button>
        }
      >
        {galleryModal && (
          <div className="asw-media-grid">
            {galleryModal.paths.map((path, i) => {
              const resolved = resolveImgUrl(path);
              return (
                <div
                  key={`${path}-${i}`}
                  style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden', background: '#fff' }}
                >
                  <div style={{ padding: '6px 10px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 600 }}>
                    <span>Image #{i + 1}</span>
                    <a href={resolved} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', fontSize: 11, textDecoration: 'none' }}>Open ↗</a>
                  </div>
                  <div
                    style={{ padding: 8, background: '#f1f5f9', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setLightboxUrl({ url: resolved, title: `${galleryModal.title} - Image #${i + 1}` })}
                  >
                    <FallbackImg path={path} alt={`Image #${i + 1}`} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* ── Image Lightbox Modal ── */}
      <Modal
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        title={lightboxUrl?.title || 'Installation Photo Preview'}
        maxWidth={720}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            {lightboxUrl?.url && (
              <a
                href={lightboxUrl.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}
              >
                Open Original ↗
              </a>
            )}
            <button
              type="button"
              className="ax-button ax-button--secondary"
              onClick={() => setLightboxUrl(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {lightboxUrl && (
          <div style={{ textAlign: 'center', padding: 8 }}>
            <FallbackImg
              path={lightboxUrl.url}
              alt={lightboxUrl.title}
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

export const VerifyInstallation = BiharULAInstallationViewSite;
export default BiharULAInstallationViewSite;
