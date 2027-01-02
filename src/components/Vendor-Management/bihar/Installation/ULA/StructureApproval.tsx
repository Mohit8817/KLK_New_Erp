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
  parseBiharArrayField,
  resolveBiharMediaUrl,
} from '../../bihar-services/biharAdminService';

/* ───────── Responsive page CSS (Exact Karnataka SWP reference, all columns scrollable) ───────── */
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
    display: grid; grid-template-columns: 110px 1fr; row-gap: 6px; column-gap: 8px; font-size: 12px;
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

export interface StructureImageEntry {
  url: string;
  rawPath: string;
  label: string;
  candidates: string[];
}

export interface StructureItem {
  id: number;
  unique_id: string;
  vendor: string;
  state: string;
  district: string;
  block: string;
  village: string;
  beneficiary_name: string;
  contact_number: string;
  ca_no: string;
  module_serial_no: string;
  module_serial_images: string[];
  foundation_fastener_images: string[];
  structure_images: string[];
  all_images: StructureImageEntry[];
  latitude: string;
  longitude: string;
  status: 'Approved' | 'Pending' | 'Rejected' | string;
  status_code?: number;
  remarks?: string;
  verified_by?: string | number;
  verified_date?: string;
}

const buildImageEntries = (
  structureRaw: unknown,
  foundationRaw: unknown,
  moduleSerialRaw: unknown
): {
  structure_images: string[];
  foundation_fastener_images: string[];
  module_serial_images: string[];
  all_images: StructureImageEntry[];
} => {
  const structure_images = parseBiharArrayField(structureRaw);
  const foundation_fastener_images = parseBiharArrayField(foundationRaw);
  const module_serial_images = parseBiharArrayField(moduleSerialRaw);

  const pushGroup = (list: string[], baseLabel: string, out: StructureImageEntry[]) => {
    list.forEach((rawPath, i) => {
      const candidates = getBiharMediaCandidates(rawPath);
      const url = candidates[0] || resolveBiharMediaUrl(rawPath);
      if (!url) return;
      out.push({
        url,
        rawPath,
        label: list.length > 1 ? `${baseLabel} #${i + 1}` : baseLabel,
        candidates: candidates.length > 0 ? candidates : [url],
      });
    });
  };

  const all_images: StructureImageEntry[] = [];
  pushGroup(structure_images, 'Structure Image', all_images);
  pushGroup(foundation_fastener_images, 'Foundation & Fastener', all_images);
  pushGroup(module_serial_images, 'Module Serial Image', all_images);

  return { structure_images, foundation_fastener_images, module_serial_images, all_images };
};

function FallbackImg({
  candidates,
  alt,
  style,
}: {
  candidates: string[];
  alt: string;
  style?: React.CSSProperties;
}) {
  const [idx, setIdx] = useState(0);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setIdx(0);
    setBroken(false);
  }, [candidates]);

  if (broken || !candidates.length) {
    return (
      <div style={{ ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 12, background: '#f1f5f9' }}>
        Image unavailable
      </div>
    );
  }

  return (
    <img
      src={candidates[idx]}
      alt={alt}
      style={style}
      onError={() => {
        if (idx + 1 < candidates.length) {
          setIdx((p) => p + 1);
        } else {
          setBroken(true);
        }
      }}
    />
  );
}

const STACKED_IMG_ICON = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M4 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm12 8-4.5-6-3.5 4.67L9.5 12 6 16h14z" />
    <path d="M2 9v9a4 4 0 0 0 4 4h11v-2H6a2 2 0 0 1-2-2V9H2z" />
  </svg>
);

const INITIAL_FALLBACK_ITEMS: StructureItem[] = [];
export function BiharULAInstallationStructureApproval() {
  const loadGenRef = useRef(0);
  const [items, setItems] = useState<StructureItem[]>(INITIAL_FALLBACK_ITEMS);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Bifurcation: 'pending' vs 'approved_rejected'
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');

  // Search input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Scrutiny / Action Modal State
  const [selectedSiteForAction, setSelectedSiteForAction] = useState<StructureItem | null>(null);
  const [actionStatus, setActionStatus] = useState<string>(''); // '1'=Approved, '2'=Rejected, '0'=Pending
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Full Details View Modal State
  const [selectedSiteForDetails, setSelectedSiteForDetails] = useState<StructureItem | null>(null);

  // Images Gallery Modal State (all images for a row)
  const [gallerySite, setGallerySite] = useState<StructureItem | null>(null);

  // Lightbox Photo preview
  const [lightboxData, setLightboxData] = useState<{ url: string; title: string; candidates?: string[] } | null>(null);

  // Summary stats from API or state (no hardcoded dummy counts)
  const [stats, setStats] = useState({
    totalAssigned: 0,
    completeStructure: 0,
    pendingStructure: 0,
    approveStructure: 0,
    rejectStructure: 0,
    verifyPendingStructure: 0,
  });

  // Fetch View ULA Structure Installation Data
  // GET /admin/bihar/ula/installation/view-structure
  // Response: {success:true, data:{[session], verification:[rows], verified:[rows]}}
  const fetchData = useCallback(async () => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await biharAdminService.getViewUlaStructure();
      if (gen !== loadGenRef.current) return;
      if (res && res.data) {
        const pendingRaw = Array.isArray(res.data.verification)
          ? res.data.verification
          : Array.isArray(res.data.verify_pending)
          ? res.data.verify_pending
          : [];
        const completeRaw = Array.isArray(res.data.verified)
          ? res.data.verified
          : Array.isArray(res.data.verify_complete)
          ? res.data.verify_complete
          : [];

        const rawList = (pendingRaw.length > 0 || completeRaw.length > 0)
          ? [...pendingRaw.map((x: any) => ({ ...x, _forcedCode: undefined })), ...completeRaw.map((x: any) => ({ ...x, _forcedCode: undefined }))]
          : Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.structures)
          ? res.data.structures
          : Array.isArray(res.data?.data)
          ? res.data.data
          : [];

        if (rawList.length > 0) {
          const mapped: StructureItem[] = rawList.map((item: any, idx: number) => {
            const rawStatus = item.structure_verify_status ?? item.status;
            const statusCode =
              item.status_code !== undefined
                ? Number(item.status_code)
                : rawStatus === 1 || rawStatus === '1' || rawStatus === 'Approved'
                ? 1
                : rawStatus === 2 || rawStatus === '2' || rawStatus === 'Rejected'
                ? 2
                : 0;
            const statusText = statusCode === 1 ? 'Approved' : statusCode === 2 ? 'Rejected' : 'Pending';

            const rawState = String(item.state || 'bihar').trim();
            const stateFormatted = rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1).toLowerCase() : 'Bihar';

            const serialArr = parseBiharArrayField(item.module_serial_no ?? item.serial_no);
            const moduleSerialFormatted = serialArr.length > 0 ? serialArr.join(', ') : '';

            const imgs = buildImageEntries(
              item.structure_image ?? item.structure_images,
              item.foundation_fastener_images ?? item.foundation_fastener_image,
              item.module_serial_image ?? item.module_serial_images
            );

            return {
              id: Number(item.id ?? idx + 1),
              unique_id: String(item.unique_id ?? item.id ?? `ULA-${idx + 1}`),
              vendor:
                item.vendors?.name ||
                (typeof item.vendor_name === 'string' && item.vendor_name.trim()
                  ? item.vendor_name.trim()
                  : typeof item.vendor === 'object' && item.vendor !== null
                  ? (item.vendor.name || item.vendor.firm || item.vendor.company || '-')
                  : item.inst_vendor
                  ? `Vendor #${item.inst_vendor}`
                  : (item.vendor || '-')),
              state: stateFormatted,
              district: item.district || '-',
              block: item.block || '-',
              village: item.village || '-',
              beneficiary_name: item.beneficiary_name || item.farmer_name || '-',
              contact_number: item.contact_no || item.contact_number || item.phone || item.contact || '-',
              ca_no: item.ca_no || '-',
              module_serial_no: moduleSerialFormatted,
              ...imgs,
              latitude: item.inst_latitude ? String(item.inst_latitude) : (item.latitude ? String(item.latitude) : ''),
              longitude: item.inst_longitude ? String(item.inst_longitude) : (item.longitude ? String(item.longitude) : ''),
              status: statusText,
              status_code: statusCode,
              remarks: item.structure_verify_remarks || item.inst_remarks || item.remarks || '',
              verified_by: item.structure_verify_by ?? item.verified_by,
              verified_date: item.structure_verify_date ?? item.verified_date,
            };
          });
          setItems(mapped);
        } else {
          setItems([]);
        }

        if (res.data.totalAssigned !== undefined || res.data.total !== undefined) {
          setStats({
            totalAssigned: Number(res.data.totalAssigned ?? res.data.total ?? 0),
            completeStructure: Number(res.data.completeStructure ?? res.data.complete ?? 0),
            pendingStructure: Number(res.data.pendingStructure ?? res.data.pending ?? 0),
            approveStructure: Number(res.data.approveStructure ?? res.data.approvedsite ?? 0),
            rejectStructure: Number(res.data.rejectStructure ?? res.data.rejectsite ?? 0),
            verifyPendingStructure: Number(res.data.verifyPendingStructure ?? res.data.verifypending ?? 0),
          });
        }
      } else {
        setItems([]);
      }
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.warn('[StructureApproval ULA] Live data warning:', err);
      setErrorMsg(err?.message || 'Failed to load structure installation records.');
      setItems([]);
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle Action Submit (Verify Structure)
  const handleActionSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedSiteForAction) return;
    if (actionStatus === '') {
      return setErrorMsg('Please select a valid status.');
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const code = parseInt(actionStatus, 10);
      await biharAdminService.updateUlaStructureVerifyStatus({
        id: selectedSiteForAction.id,
        status: code,
        remarks: actionRemarks.trim() || undefined,
      });

      const updatedText = code === 1 ? 'Approved' : code === 2 ? 'Rejected' : 'Pending';
      const updatedItem: StructureItem = {
        ...selectedSiteForAction,
        status: updatedText,
        status_code: code,
        remarks: actionRemarks.trim(),
        verified_date: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };

      setItems((prev) => prev.map((it) => (it.id === selectedSiteForAction.id ? updatedItem : it)));

      if (selectedSiteForDetails && selectedSiteForDetails.id === selectedSiteForAction.id) {
        setSelectedSiteForDetails(updatedItem);
      }

      setSuccessMsg(`Structure #${selectedSiteForAction.unique_id} marked as ${updatedText}!`);
      setSelectedSiteForAction(null);
      setActionStatus('');
      setActionRemarks('');
    } catch (err: any) {
      console.error('Structure status update error:', err);
      setErrorMsg(err?.message || 'Failed to update structure verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Top KPI metrics counts
  const totalSitesCount = stats.totalAssigned || items.length;
  const completeStructureCount = stats.completeStructure || items.filter((it) => it.status_code === 1 || it.status_code === 2).length;
  const verifyPendingCount = items.filter((it) => it.status_code === 0 || it.status === 'Pending').length || stats.verifyPendingStructure;
  const approvedCount = items.filter((it) => it.status_code === 1 || it.status === 'Approved').length || stats.approveStructure;
  const rejectedCount = items.filter((it) => it.status_code === 2 || it.status === 'Rejected').length || stats.rejectStructure;

  // Bifurcated items
  const pendingItems = useMemo(() => items.filter((it) => it.status_code === 0 || it.status === 'Pending'), [items]);
  const approvedRejectedItems = useMemo(
    () => items.filter((it) => it.status_code === 1 || it.status_code === 2 || it.status === 'Approved' || it.status === 'Rejected'),
    [items]
  );

  const currentList = activeTab === 'pending' ? pendingItems : approvedRejectedItems;

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return currentList;
    return currentList.filter((site) => {
      const uid = (site.unique_id || '').toLowerCase();
      const vendor = (site.vendor || '').toLowerCase();
      const dist = (site.district || '').toLowerCase();
      const block = (site.block || '').toLowerCase();
      const village = (site.village || '').toLowerCase();
      const ben = (site.beneficiary_name || '').toLowerCase();
      const contact = (site.contact_number || '').toLowerCase();
      const ca = (site.ca_no || '').toLowerCase();
      const serial = (site.module_serial_no || '').toLowerCase();
      const remarks = (site.remarks || '').toLowerCase();
      const idStr = String(site.id);
      return (
        uid.includes(q) ||
        vendor.includes(q) ||
        dist.includes(q) ||
        block.includes(q) ||
        village.includes(q) ||
        ben.includes(q) ||
        contact.includes(q) ||
        ca.includes(q) ||
        serial.includes(q) ||
        remarks.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [currentList, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Export Columns definition
  const exportCols: ExportColumn<StructureItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: StructureItem, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Unique Id', accessor: (r: StructureItem) => r.unique_id || '-' },
      { header: 'Vendor', accessor: (r: StructureItem) => r.vendor || '-' },
      { header: 'State', accessor: (r: StructureItem) => r.state || 'Bihar' },
      { header: 'District', accessor: (r: StructureItem) => r.district || '-' },
      { header: 'Block', accessor: (r: StructureItem) => r.block || '-' },
      { header: 'Village', accessor: (r: StructureItem) => r.village || '-' },
      { header: 'Beneficiary Name', accessor: (r: StructureItem) => r.beneficiary_name || '-' },
      { header: 'Contact Number', accessor: (r: StructureItem) => r.contact_number || '-' },
      { header: 'CA No.', accessor: (r: StructureItem) => r.ca_no || '-' },
      { header: 'Module Serial No.', accessor: (r: StructureItem) => r.module_serial_no || '-' },
      { header: 'Latitude', accessor: (r: StructureItem) => r.latitude || '-' },
      { header: 'Longitude', accessor: (r: StructureItem) => r.longitude || '-' },
      { header: 'Status', accessor: (r: StructureItem) => r.status || '-' },
      { header: 'Remarks', accessor: (r: StructureItem) => r.remarks || '-' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `Bihar_ULA_Structure_Verify_${activeTab}`;
  const fileTitle = `Bihar ULA Structure Installation Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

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
        title="Bihar ULA Structure Verify Installation"
        subtitle="Review vendor proof of installations, inspect geo-tagged module photos, and approve sites"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar', href: '/vendor-management/bihar' },
          { label: 'ULA Installation', href: '/vendor-management/bihar/ula/installation/dashboard' },
          { label: 'Structure Verify Installation' },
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
          label="Total Assigned Sites"
          value={totalSitesCount}
          sub={`Assigned Sites: ${totalSitesCount}`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Complete Structure"
          value={completeStructureCount}
          sub={`Pending: ${stats.pendingStructure}`}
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
          value={verifyPendingCount}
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
          label="Approve Structure"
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
          label="Reject Structure"
          value={rejectedCount}
          sub="Civil rework required"
        />
      </div>

      {/* ── Report Wise Bifurcation Pills ── */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Report Wise Bifurcation:</span>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Verify Pending
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {pendingItems.length}
          </span>
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'approved_rejected' ? 'active' : ''}`}
          onClick={() => setActiveTab('approved_rejected')}
        >
          Approved / Rejected Data
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {approvedRejectedItems.length}
          </span>
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pending'
                ? 'Bihar ULA Structure Installation Pending Verification'
                : 'Bihar ULA Structure Installation Verified List'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} site{filteredList.length === 1 ? '' : 's'} with civil foundations, fasteners, module mounting structures & geo-coordinates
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
                placeholder="Search unique id, beneficiary, CA, vendor..."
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

        {/* ── Responsive Horizontal Scroll Table (Exact Requested Columns) ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1650 }}>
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
                <th className="ax-table__th">CA No.</th>
                <th className="ax-table__th">Module Serial No.</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Images</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading structure installation records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={16} style={centerCell}>
                    <TableEmptyState
                      title="No structure records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: StructureItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const isApproved = row.status === 'Approved' || row.status_code === 1;
                  const isRejected = row.status === 'Rejected' || row.status_code === 2;
                  const isLocked = isApproved || isRejected;
                  const imgCount = row.all_images.length;

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#0284c7' }}>
                        {row.unique_id}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.vendor}</td>
                      <td className="ax-table__td">{row.state || 'Bihar'}</td>
                      <td className="ax-table__td">{row.district || '-'}</td>
                      <td className="ax-table__td">{row.block || '-'}</td>
                      <td className="ax-table__td">{row.village || '-'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{row.beneficiary_name}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {row.contact_number || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.ca_no}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 11, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.module_serial_no || '-'}>
                        {row.module_serial_no || '-'}
                      </td>

                      {/* Images: exact blue-bordered "View Images (N)" button opening gallery modal */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {imgCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => setGallerySite(row)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '5px 12px',
                              borderRadius: 6,
                              background: '#ffffff',
                              color: '#0d6efd',
                              border: '1px solid #0d6efd',
                              fontSize: 12.5,
                              fontWeight: 500,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                              transition: 'background 0.15s ease, color 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = '#eff6ff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = '#ffffff';
                            }}
                            title={`Click to view all ${imgCount} images`}
                          >
                            {STACKED_IMG_ICON}
                            <span>View Images ({imgCount})</span>
                          </button>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>-</span>
                        )}
                      </td>

                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.latitude || '-'}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.longitude || '-'}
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
                            title="View full structure details"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          {isLocked ? (
                            <button
                              type="button"
                              disabled
                              title={`Structure has been ${row.status} (Locked)`}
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
                                setActionStatus(String(row.status_code ?? '1'));
                                setActionRemarks(row.remarks || '');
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
                              Verify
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
        title="Bihar ULA Structure Installation Details"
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
                selectedSiteForDetails.status_code === 1 || selectedSiteForDetails.status_code === 2 ? (
                  <button
                    type="button"
                    disabled
                    title={`Structure has been ${selectedSiteForDetails.status} (Locked)`}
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
                    className="ax-btn ax-btn--primary"
                    onClick={() => {
                      const site = selectedSiteForDetails;
                      setSelectedSiteForDetails(null);
                      setSelectedSiteForAction(site);
                      setActionStatus(String(site.status_code ?? '1'));
                      setActionRemarks(site.remarks || '');
                    }}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 10,
                      background: '#2563eb',
                      color: '#ffffff',
                      border: '1px solid #2563eb',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Verify This Structure
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForDetails(null)}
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
                <span style={{ fontSize: 12, color: '#64748b' }}>Unique ID: </span>
                <strong style={{ fontFamily: 'monospace', fontSize: 13, color: '#0284c7' }}>
                  {selectedSiteForDetails.unique_id}
                </strong>
                <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                  CA No: <strong style={{ fontFamily: 'monospace' }}>{selectedSiteForDetails.ca_no}</strong>
                </span>
                <span style={{ marginLeft: 12, fontSize: 12, color: '#64748b' }}>
                  Vendor: <strong>{selectedSiteForDetails.vendor}</strong>
                </span>
              </div>
              <div>
                {selectedSiteForDetails.status_code === 1 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Approved
                  </span>
                ) : selectedSiteForDetails.status_code === 2 ? (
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
                  Beneficiary & Vendor Details
                </div>
                <div className="asw-kv-grid">
                  <span style={{ color: '#64748b' }}>Beneficiary:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{selectedSiteForDetails.beneficiary_name}</span>

                  <span style={{ color: '#64748b' }}>Contact No:</span>
                  <span style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                    {selectedSiteForDetails.contact_number || '-'}
                  </span>

                  <span style={{ color: '#64748b' }}>Vendor:</span>
                  <span style={{ fontWeight: 600 }}>{selectedSiteForDetails.vendor}</span>

                  <span style={{ color: '#64748b' }}>CA Number:</span>
                  <span style={{ fontFamily: 'monospace' }}>{selectedSiteForDetails.ca_no}</span>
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

            {/* Grid 2: Structure & Module Specifications */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Structure & Module Specifications
              </div>
              <div className="asw-media-grid" style={{ fontSize: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Unique Site Code</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0284c7' }}>{selectedSiteForDetails.unique_id}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Module Serial Number(s)</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1e293b' }}>
                    {selectedSiteForDetails.module_serial_no || '-'}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Civil Foundation</div>
                  <div style={{ fontWeight: 600, color: '#0f766e' }}>Standard Civil / Fastener Verified</div>
                </div>
              </div>
            </div>

            {/* Grid 3: Photographic Evidence (All Parsed Images) */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                Photographic Evidence ({selectedSiteForDetails.all_images.length})
              </div>
              {selectedSiteForDetails.all_images.length > 0 ? (
                <div className="asw-media-grid">
                  {selectedSiteForDetails.all_images.map((img, i) => (
                    <div key={`${img.rawPath}-${i}`} style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        {img.label}
                      </div>
                      <div
                        style={{ padding: 8, cursor: 'pointer', background: '#f1f5f9' }}
                        onClick={() =>
                          setLightboxData({
                            url: img.url,
                            title: img.label,
                            candidates: img.candidates,
                          })
                        }
                      >
                        <FallbackImg
                          candidates={img.candidates}
                          alt={img.label}
                          style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 6 }}
                        />
                        <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>Click to view full image</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 12 }}>No Images Available</div>
              )}
            </div>

            {/* Grid 4: Audit & QA Verification Notes */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Remarks & Audit Log
              </div>
              <div className="asw-kv-grid--wide">
                <span style={{ color: '#64748b' }}>Vendor Remarks:</span>
                <span style={{ color: '#0f172a' }}>{selectedSiteForDetails.remarks || '-'}</span>

                <span style={{ color: '#64748b' }}>QA Verified Date:</span>
                <span>{selectedSiteForDetails.verified_date || '-'}</span>

                <span style={{ color: '#64748b' }}>QA Review Status:</span>
                <span style={{ fontWeight: 600, color: selectedSiteForDetails.status_code === 1 ? '#16a34a' : selectedSiteForDetails.status_code === 2 ? '#dc2626' : '#d97706' }}>
                  {selectedSiteForDetails.status}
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
        title="Verify Structure Installation"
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
                cursor: submittingAction ? 'not-allowed' : 'pointer',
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
                background: actionStatus === '1' ? '#10b981' : actionStatus === '2' ? '#ef4444' : '#2563eb',
                border: `1px solid ${actionStatus === '1' ? '#10b981' : actionStatus === '2' ? '#ef4444' : '#2563eb'}`,
                color: '#ffffff',
                cursor: submittingAction ? 'not-allowed' : 'pointer',
                opacity: submittingAction ? 0.75 : 1,
                boxShadow:
                  actionStatus === '1'
                    ? '0 2px 6px rgba(16, 185, 129, 0.25)'
                    : actionStatus === '2'
                    ? '0 2px 6px rgba(239, 68, 68, 0.25)'
                    : '0 2px 6px rgba(37, 99, 235, 0.25)',
              }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              {submittingAction
                ? 'Saving...'
                : actionStatus === '1'
                ? 'Approve Structure'
                : actionStatus === '2'
                ? 'Reject Structure'
                : 'Submit Status'}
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
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                background: '#ffffff',
                color: '#0f172a',
              }}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Approve Structure</option>
              <option value="2">Reject Structure</option>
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
              placeholder="Enter audit remarks, civil observations, or rejection reason..."
              className="ax-textarea"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                background: '#ffffff',
                color: '#0f172a',
              }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Images Gallery Modal (Shows all images for the selected site) ── */}
      <Modal
        open={Boolean(gallerySite)}
        onClose={() => setGallerySite(null)}
        title={gallerySite ? `Structure Images (${gallerySite.all_images.length})` : 'Structure Images'}
        subtitle={
          gallerySite
            ? `Unique ID: #${gallerySite.unique_id} • Beneficiary: ${gallerySite.beneficiary_name} • Vendor: ${gallerySite.vendor}`
            : ''
        }
        maxWidth={900}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--secondary"
            onClick={() => setGallerySite(null)}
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
        {gallerySite && (
          gallerySite.all_images.length > 0 ? (
            <div className="asw-media-grid">
              {gallerySite.all_images.map((img, i) => (
                <div
                  key={`${img.rawPath}-${i}`}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    style={{
                      padding: '8px 12px',
                      background: '#f8fafc',
                      borderBottom: '1px solid #e2e8f0',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#0f172a',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>{img.label}</span>
                    <a
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 11, color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}
                    >
                      Open ↗
                    </a>
                  </div>
                  <div
                    style={{ padding: 10, background: '#f1f5f9', cursor: 'pointer', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setLightboxData({ url: img.url, title: img.label, candidates: img.candidates })}
                  >
                    <FallbackImg
                      candidates={img.candidates}
                      alt={img.label}
                      style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 6 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
              No images available for this site.
            </div>
          )
        )}
      </Modal>

      {/* ── Image Lightbox Modal ── */}
      <Modal
        open={Boolean(lightboxData)}
        onClose={() => setLightboxData(null)}
        title={lightboxData?.title || 'Structure Photo Preview'}
        maxWidth={780}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            {lightboxData?.url && (
              <a
                href={lightboxData.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}
              >
                Open Original ↗
              </a>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setLightboxData(null)}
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
          </div>
        }
      >
        {lightboxData?.url && (
          <div style={{ textAlign: 'center', padding: 8 }}>
            <FallbackImg
              candidates={lightboxData.candidates && lightboxData.candidates.length > 0 ? lightboxData.candidates : [lightboxData.url]}
              alt={lightboxData.title}
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

export default BiharULAInstallationStructureApproval;
