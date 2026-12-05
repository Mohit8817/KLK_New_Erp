import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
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
  arunachalAdminService,
  resolveArunachalMediaUrl,
  type AssignLightRecord,
  type AssignSummaryCounts,
} from '../../arunachal-services';

/* ───────── Responsive page CSS (Exact Punjab SSL / Solar ERP reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
<<<<<<< HEAD
    --asw-primary: #2563eb;
=======
<<<<<<< HEAD
    --asw-primary: var(--ax-accent, #2563eb);
=======
    --asw-primary: #2563eb;
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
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

const actionsRowStyle = { gap: 'var(--ax-space-2, 8px)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3, 12px) var(--ax-space-4, 16px)',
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
  maxWidth = 780,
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
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'rose';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
<<<<<<< HEAD
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
=======
<<<<<<< HEAD
  accent: { bg: 'rgba(var(--asw-primary-rgb), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
=======
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
  rose: { bg: 'color-mix(in oklab, var(--ax-viz-rose, #f43f5e) 14%, transparent)', fg: '#e11d48' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
  onClick,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  sub: string;
  onClick?: () => void;
}) {
  const t = TONE[tone];
  return (
    <div
      className="ax-card"
      onClick={onClick}
      style={{
        padding: '14px 18px',
        borderRadius: 12,
        minWidth: 0,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
      }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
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
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display, inherit)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted, #64748b)', marginTop: 2 }}>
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
  if (!file || file === '—') {
    return <span style={{ color: 'var(--ax-text-muted, #64748b)', fontSize: 12 }}>—</span>;
  }

  const url = resolveArunachalMediaUrl(file);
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

const DEFAULT_ARUNACHAL_SUMMARY: AssignSummaryCounts = {
  claimedapplicable: 0,
  approvedsite: 0,
  verifypending: 0,
  rejectsite: 0,
  paymentsitecount: 0,
  complete: 0,
  totalsite: 0,
  pendingsite: 0,
};

export function ViewAssignLights() {
  const navigate = useNavigate();

  // State
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [assigns, setAssigns] = useState<AssignLightRecord[]>([]);
  const [counts, setCounts] = useState<AssignSummaryCounts>(DEFAULT_ARUNACHAL_SUMMARY);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [vendorMap, setVendorMap] = useState<Record<string, string>>({});

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selected assign for modal details
  const [selectedAssignForSites, setSelectedAssignForSites] = useState<AssignLightRecord | null>(null);

<<<<<<< HEAD
  // Load Data
=======
<<<<<<< HEAD
  // Load Data
=======
<<<<<<< HEAD
  // Vendor Name Lookup Map (populated from getAssignFormData, getDashboard + known fallbacks)
=======
<<<<<<< HEAD
  // Vendor Name Lookup Map (populated from getAssignFormData, getDashboard + known fallbacks)
=======
  // Vendor Name Lookup Map (populated from getAssignFormData + known fallbacks)
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
  const [vendorMap, setVendorMap] = useState<Record<string | number, string>>({
    '142': 'App Testing',
    '212': 'mohit',
  });

  const getVendorName = useCallback(
    (r?: Partial<AssignLightRecord> | null): string => {
      if (!r) return '—';
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      if (r.vendors && typeof r.vendors === 'object') {
        if (r.vendors.name) return r.vendors.name;
        if (r.vendors.vendor_name) return r.vendors.vendor_name;
      }
      if (typeof r.vendors === 'string' && r.vendors.trim()) return r.vendors.trim();
      if (r.vendor_name) return r.vendor_name;
      const vid = r.vendor ?? r.inst_vendor ?? (r.vendors as any)?.id;
<<<<<<< HEAD
=======
=======
      if (r.vendors?.name) return r.vendors.name;
      if (r.vendor_name) return r.vendor_name;
      const vid = r.vendor ?? r.inst_vendor;
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      if (vid !== undefined && vid !== null && String(vid).trim() !== '') {
        const key = String(vid).trim();
        if (vendorMap[key]) return vendorMap[key];
        if (key === '142') return 'App Testing';
        if (key === '212') return 'mohit';
<<<<<<< HEAD
        return `Vendor ${key}`;
=======
<<<<<<< HEAD
        return `Vendor ${key}`;
=======
        return `Vendor #${key}`;
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      }
      return '—';
    },
    [vendorMap]
  );

  // Helper to parse panchayat array or string
  const formatPanchayats = (p: any): string[] => {
    if (!p) return [];
    if (Array.isArray(p)) return p;
    if (typeof p === 'string') {
      try {
        const parsed = JSON.parse(p);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return p.split(',').map((s) => s.trim()).filter(Boolean);
      }
      return [p];
    }
    return [];
  };

  // Fetch initial data
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
<<<<<<< HEAD
      const [viewRes, vMap] = await Promise.all([
        arunachalAdminService.getViewAssign(),
        arunachalAdminService.getVendorMap(),
=======
<<<<<<< HEAD
      const [viewRes, vMap] = await Promise.all([
        arunachalAdminService.getViewAssign(),
        arunachalAdminService.getVendorMap(),
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      const [res, formRes, dashRes] = await Promise.allSettled([
        arunachalAdminService.getViewAssign(),
        arunachalAdminService.getAssignFormData(),
        arunachalAdminService.getDashboard(),
<<<<<<< HEAD
=======
=======
      const [res, formRes] = await Promise.allSettled([
        arunachalAdminService.getViewAssign(),
        arunachalAdminService.getAssignFormData(),
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
      ]);

      setCounts({
        claimedapplicable: Number(viewRes.claimedapplicable ?? 0),
        approvedsite: Number(viewRes.approvedsite ?? 0),
        verifypending: Number(viewRes.verifypending ?? 0),
        rejectsite: Number(viewRes.rejectsite ?? 0),
        paymentsitecount: Number(viewRes.paymentsitecount ?? 0),
        complete: Number(viewRes.complete ?? 0),
        totalsite: Number(viewRes.totalsite ?? 0),
        pendingsite: Number(viewRes.pendingsite ?? 0),
      });

<<<<<<< HEAD
      setAssigns(viewRes.assignedlight || []);
      if (vMap) setVendorMap(vMap);
=======
<<<<<<< HEAD
      setAssigns(viewRes.assignedlight || []);
      if (vMap) setVendorMap(vMap);
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      const vMap: Record<string | number, string> = {
        '142': 'App Testing',
        '212': 'mohit',
      };
      if (formRes.status === 'fulfilled' && Array.isArray(formRes.value.vendors)) {
<<<<<<< HEAD
=======
=======
      if (formRes.status === 'fulfilled' && Array.isArray(formRes.value.vendors)) {
        const vMap: Record<string | number, string> = {
          '142': 'App Testing',
          '212': 'mohit',
        };
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
        formRes.value.vendors.forEach((v: any) => {
          const id = v.id ?? v.vendor;
          const name = v.name ?? v.vendor_name;
          if (id && name) vMap[String(id).trim()] = String(name).trim();
        });
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      }
      if (dashRes.status === 'fulfilled') {
        const d = dashRes.value;
        if (Array.isArray(d?.vendorswise)) {
          d.vendorswise.forEach((v: any) => {
            const id = v.inst_vendor ?? v.vendor ?? v.id;
            const name = v.vendor_name ?? v.name;
            if (id && name) vMap[String(id).trim()] = String(name).trim();
          });
        }
        if (Array.isArray(d?.vendors)) {
          d.vendors.forEach((v: any) => {
            const id = v.inst_vendor ?? v.vendor ?? v.id;
            const name = v.name ?? v.vendor_name;
            if (id && name) vMap[String(id).trim()] = String(name).trim();
          });
        }
      }
      setVendorMap((prev) => ({ ...prev, ...vMap }));
<<<<<<< HEAD
=======
=======
        setVendorMap((prev) => ({ ...prev, ...vMap }));
      }
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
    } catch (err: any) {
      console.error('Failed to load Arunachal assigned lights:', err);
      setErrorMsg(err?.message || 'Failed to fetch assigned installations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Vendor name helper
  const getVendorName = useCallback(
    (row: AssignLightRecord): string => {
      return arunachalAdminService.resolveVendorName(row, vendorMap);
    },
    [vendorMap]
  );

  // Parse panchayats
  const formatPanchayats = (raw: string | string[] | undefined): string[] => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map(String).map((s) => s.trim()).filter(Boolean);
    const str = String(raw).trim();
    if (str.startsWith('[') && str.endsWith(']')) {
      try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return parsed.map(String).map((s) => s.trim()).filter(Boolean);
      } catch {
        // ignore
      }
    }
    return str
      .split(',')
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  };

  // Approve assign action
  const handleApprove = async (id: number) => {
    setApprovingId(id);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await arunachalAdminService.approveAssign(id);
      setSuccessMsg(res.message || `Assignment ID: ${id} approved successfully!`);
      setAssigns((prev) => prev.map((a) => (a.id === id ? { ...a, status: 1 } : a)));
      loadData();
    } catch (err: any) {
      console.error(`Approval failed for ID ${id}:`, err);
      setErrorMsg(err?.message || `Failed to approve assignment ID: ${id}.`);
    } finally {
      setApprovingId(null);
    }
  };

  // Filtered rows
  const filteredAssigns = useMemo(() => {
    let list = assigns;
    if (statusFilter !== 'all') {
      const st = Number(statusFilter);
      list = list.filter((r) => Number(r.status ?? 0) === st);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) => {
      const vName = getVendorName(row).toLowerCase();
      const dist = (row.district || '').toLowerCase();
      const blk = (row.block || '').toLowerCase();
      const state = (row.state || '').toLowerCase();
      const remarks = (row.remark || row.remarks || '').toLowerCase();
      const panchStr = formatPanchayats(row.panchayat).join(' ').toLowerCase();
      const idStr = String(row.id);
      return (
        vName.includes(q) ||
        dist.includes(q) ||
        blk.includes(q) ||
        state.includes(q) ||
        remarks.includes(q) ||
        panchStr.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [assigns, statusFilter, searchQuery, getVendorName]);

<<<<<<< HEAD
  const pagination = usePagination({ data: filteredAssigns, initialPageSize: 100 });

  // Export Columns matching Punjab SSL
  const exportCols: ExportColumn<AssignLightRecord>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (pagination.currentPage - 1) * pagination.pageSize + (idx ?? 0) + 1 },
      { header: 'Vendor', accessor: (r) => getVendorName(r) },
      { header: 'State', accessor: (r) => r.state || 'Arunachal Pradesh' },
      { header: 'Volume', accessor: (r) => r.volume || '2' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Block', accessor: (r) => r.block || '—' },
      { header: 'Panchayat', accessor: (r) => formatPanchayats(r.panchayat).join(', ') },
      { header: 'Assign Date', accessor: (r) => fmtDate(r.assign_date || r.sdate || r.created_at) },
      { header: 'Deadline Date', accessor: (r) => fmtDate(r.ldate || r.deadline_date) },
      { header: 'Site Count', accessor: (r) => r.sitecount ?? r.site_count ?? formatPanchayats(r.panchayat).length },
      { header: 'File', accessor: (r) => r.file || r.document || r.uid_file || r.battery_no_file || r.panel_no_file || '—' },
      { header: 'Remarks', accessor: (r) => r.remark || r.remarks || '—' },
=======
<<<<<<< HEAD
  const pagination = usePagination({ data: filteredAssigns, initialPageSize: 100 });

  // Export Columns matching Punjab SSL
  const exportCols: ExportColumn<AssignLightRecord>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (pagination.currentPage - 1) * pagination.pageSize + idx + 1 },
      { header: 'Vendor', accessor: (r) => getVendorName(r) },
      { header: 'State', accessor: (r) => r.state || 'Arunachal Pradesh' },
      { header: 'Volume', accessor: (r) => r.volume || '2' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Block', accessor: (r) => r.block || '—' },
      { header: 'Panchayat', accessor: (r) => formatPanchayats(r.panchayat).join(', ') },
      { header: 'Assign Date', accessor: (r) => fmtDate(r.assign_date || r.sdate || r.created_at) },
      { header: 'Deadline Date', accessor: (r) => fmtDate(r.ldate || r.deadline_date) },
      { header: 'Site Count', accessor: (r) => r.sitecount ?? r.site_count ?? formatPanchayats(r.panchayat).length },
      { header: 'File', accessor: (r) => r.file || r.document || r.uid_file || r.battery_no_file || r.panel_no_file || '—' },
      { header: 'Remarks', accessor: (r) => r.remark || r.remarks || '—' },
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
  // Pagination
  const pagination = usePagination(filteredRows, { initialPageSize: 10 });

  useEffect(() => {
    pagination.setPage(1);
  }, [searchQuery, statusFilter]);
<<<<<<< HEAD
=======
=======
  // Pagination - 100 per page so all assignments show up immediately
  const pagination = usePagination(filteredRows, { initialPageSize: 100 });
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488

  // Export columns
  const exportCols: ExportColumn<AssignLightRecord>[] = useMemo(
    () => [
      {
        header: 'Sr. No.',
        accessor: (_r: AssignLightRecord, idx?: number) => (idx !== undefined ? idx + 1 : 1),
      } as any,
      {
        header: 'Batch ID',
<<<<<<< HEAD
        accessor: (r: AssignLightRecord) => String(r.id),
=======
<<<<<<< HEAD
        accessor: (r: AssignLightRecord) => String(r.id),
=======
        accessor: (r: AssignLightRecord) => `#${r.id}`,
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      },
      {
        header: 'Vendor',
        accessor: (r: AssignLightRecord) => getVendorName(r),
      },
      {
        header: 'Assign Date',
        accessor: (r: AssignLightRecord) => fmtDate(r.sdate || r.created_at),
      },
      {
        header: 'State',
        accessor: (r: AssignLightRecord) => r.state?.toUpperCase() || 'ARUNACHAL PRADESH',
      },
      {
        header: 'Volume',
        accessor: (r: AssignLightRecord) => r.volume || '—',
      },
      {
        header: 'District',
        accessor: (r: AssignLightRecord) => r.district || '—',
      },
      {
        header: 'Block',
        accessor: (r: AssignLightRecord) => r.block || '—',
      },
      {
        header: 'Panchayat',
        accessor: (r: AssignLightRecord) => formatPanchayats(r.panchayat).join(', ') || '—',
      },
      {
        header: 'Count',
        accessor: (r: AssignLightRecord) => r.sitecount ?? r.site_count ?? 0,
      },
      {
        header: 'Material Match',
        accessor: (r: AssignLightRecord) => (Number(r.match_material) === 1 ? 'Matched' : 'Pending'),
      },
      {
        header: 'Deadline Date',
        accessor: (r: AssignLightRecord) => fmtDate(r.ldate || r.deadline_date),
      },
      {
        header: 'Created By',
        accessor: (r: AssignLightRecord) => r.created_by || '—',
      },
      {
        header: 'File',
        accessor: (r: AssignLightRecord) => r.file || r.document || r.uid_file || r.battery_no_file || r.panel_no_file || '—',
      },
      {
        header: 'Remarks',
        accessor: (r: AssignLightRecord) => r.remark || r.remarks || '—',
      },
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
      {
        header: 'Status',
        accessor: (r) =>
          Number(r.status) === 2 ? 'Accepted' : Number(r.status) === 1 ? 'Approved' : 'Pending',
      },
    ],
    [getVendorName, pagination.currentPage, pagination.pageSize]
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Arunachal_SHL_View_Assign';
  const fileTitle = 'Arunachal SHL Assigned Installation Register';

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

<<<<<<< HEAD
  const handleDrilldown = (status: string) => {
    navigate(`/vendor-management/arunachal/shl/status-view?status=${encodeURIComponent(status)}`);
=======
<<<<<<< HEAD
  const handleDrilldown = (status: string) => {
    navigate(`/vendor-management/arunachal/shl/status-view?status=${encodeURIComponent(status)}`);
=======
  // Handle Approve Action
  const handleConfirmApprove = async () => {
    if (!approvingRecord) return;
    setIsApproving(true);
    try {
      await arunachalAdminService.approveAssign(approvingRecord.id);
<<<<<<< HEAD
      setSuccessMsg(`Assignment ID: ${approvingRecord.id} approved successfully and vendor notified.`);
=======
<<<<<<< HEAD
      setSuccessMsg(`Assignment ID: ${approvingRecord.id} approved successfully and vendor notified.`);
=======
      setSuccessMsg(`Assignment #${approvingRecord.id} approved successfully and vendor notified.`);
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
      setApprovingRecord(null);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve assignment');
    } finally {
      setIsApproving(false);
    }
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
  };

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      {/* Page Head */}
      <PageHead
        title="View Assign Arunachal SHL Installation Data"
        subtitle="Manage assigned Solar Home Light vendor work orders, view panchayat allocations, and authorize dispatches"
        breadcrumbs={[
          { label: 'Home', href: '/vendor-management' },
          { label: 'Arunachal Pradesh' },
          { label: 'Installation' },
          { label: 'SHL (Solar Home Light)', href: '/vendor-management/arunachal/shl/dashboard' },
          { label: 'View Assign Installation' },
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

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row (Exact Assam SWP Architecture) ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
          }
          tone="accent"
          label="Total Lights"
          value={counts.totalsite || assigns.length}
          sub={`Assigned across Arunachal (${assigns.length} allocations)`}
          onClick={() => handleDrilldown('total')}
        />

        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <polyline points="16 11 18 13 22 9" />
            </svg>
          }
          tone="cyan"
          label="Assigned Lights"
          value={counts.totalsite || assigns.length}
          sub="Dispatched to registered vendors"
          onClick={() => handleDrilldown('total')}
        />

        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Completed Installation"
          value={counts.complete || 0}
          sub="Lights executed by field partners"
          onClick={() => handleDrilldown('complete')}
        />

        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Pending Installation"
          value={counts.pendingsite || counts.pending || 0}
          sub="Awaiting field execution"
          onClick={() => handleDrilldown('pending')}
        />
      </div>

      {/* ── Main Data Card: View Assign Arunachal SHL Installation Data ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Assign Arunachal SHL Installation Data</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filteredAssigns.length}</span> of <span className="ax-num">{assigns.length}</span> allocations
              {' '}· Approved <b className="ax-num">{assigns.filter((a) => Number(a.status) === 1).length}</b> · Accepted <b className="ax-num">{assigns.filter((a) => Number(a.status) === 2).length}</b> · Pending <b className="ax-num">{assigns.filter((a) => Number(a.status ?? 0) === 0).length}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="assign_status_filter"
                className="ax-input ax-input--sm"
                style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs, 12px)' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  pagination.setPage(1);
                }}
                aria-label="Filter by approval status"
              >
                <option value="all">All Status</option>
                <option value="0">Pending (0)</option>
                <option value="1">Approved (1)</option>
                <option value="2">Accepted (2)</option>
              </select>

              {(searchQuery.trim() !== '' || statusFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs, 12px)' }}
                >
<<<<<<< HEAD
                  Reset
                </button>
              )}
=======
<<<<<<< HEAD
                  Reset
                </button>
              )}
=======
                  <option value="all">All Statuses ({assigns.length})</option>
                  <option value="0">Pending ({assigns.filter((r) => Number(r.status) === 0).length})</option>
                  <option value="1">Approved ({assigns.filter((r) => Number(r.status) === 1).length})</option>
                  <option value="2">Accepted ({assigns.filter((r) => Number(r.status) === 2).length})</option>
                </select>

                {/* Reset Filter Button */}
                {(searchQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
<<<<<<< HEAD
                    className="ax-btn ax-btn--ghost ax-btn--sm"
                    style={{ height: 32, padding: '0 8px', fontSize: 12 }}
=======
                    style={{
                      padding: '4px 10px',
                      fontSize: 12,
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#475569',
                      cursor: 'pointer',
                      fontWeight: 500,
                    }}
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                  >
                    Reset
                  </button>
                )}

                <Link
                  to="/vendor-management/arunachal/shl/assign-light"
<<<<<<< HEAD
                  className="ax-btn ax-btn--primary ax-btn--sm"
=======
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
<<<<<<< HEAD
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
=======
                    padding: '6px 14px',
                    borderRadius: 6,
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
                    boxShadow: '0 1px 2px rgba(37, 99, 235, 0.2)',
                    whiteSpace: 'nowrap',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                  }}
                >
                  + Assign New Lights
                </Link>
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7

              <div style={{ width: 220 }}>
                <SearchInput
                  value={searchQuery}
                  onChange={(val) => {
                    setSearchQuery(val);
                    pagination.setPage(1);
                  }}
                  placeholder="Search vendor, district, block..."
                  size="sm"
                  ariaLabel="Search assigned lights"
                />
              </div>

              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredAssigns, exportCols)}
                onExportCSV={() => exportToCSV(filteredAssigns, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredAssigns, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredAssigns, exportCols, fileTitle)}
              />

              <Link
                to="/vendor-management/arunachal/shl/assign-installation"
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 32,
                  padding: '0 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                + Assign New Installation
              </Link>
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1280 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 60, textAlign: 'center' }}>Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Volume</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Panchayat</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">Deadline Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Site Count</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>File</th>
                <th className="ax-table__th" style={{ minWidth: 140 }}>Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 120 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading assigned installations...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={14} style={centerCell}>
                    <TableEmptyState
                      title="No assignments found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No installation batches have been assigned yet'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paginatedData.map((row: AssignLightRecord, idx: number) => {
                  const globalIdx = (pagination.currentPage - 1) * pagination.pageSize + idx + 1;
                  const vendorName = getVendorName(row);
                  const pList = formatPanchayats(row.panchayat);
                  const displayPanchayatStr = pList.length <= 2 ? pList.join(', ') : `${pList.slice(0, 2).join(', ')} +${pList.length - 2} more`;
                  const count = row.sitecount ?? row.site_count ?? pList.length;
                  const statusNum = Number(row.status ?? 0);
                  const fileUrl = row.file || row.document || row.uid_file || row.battery_no_file || row.panel_no_file || row.light_file;

                  return (
                    <tr key={row.id || idx}>
                      <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong, #0f172a)' }}>
                        {vendorName}
                      </td>
                      <td className="ax-table__td">{row.state || 'Arunachal Pradesh'}</td>
                      <td className="ax-table__td">
                        <span className="ax-badge" style={{ background: '#f1f5f9', color: '#475569', fontWeight: 600, padding: '2px 8px', borderRadius: 4 }}>
                          {row.volume || '2'}
                        </span>
                      </td>
                      <td className="ax-table__td"><b>{row.district || '—'}</b></td>
                      <td className="ax-table__td">{row.block || '—'}</td>
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {pList.length > 2 ? (
                          <span
                            title={pList.join(', ')}
                            style={{ cursor: 'pointer', borderBottom: '1px dashed #2563eb', color: '#2563eb', fontWeight: 500 }}
                            onClick={() => setSelectedAssignForSites(row)}
                          >
                            {displayPanchayatStr}
                          </span>
                        ) : (
                          displayPanchayatStr || '—'
                        )}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.assign_date || row.sdate || row.created_at)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#2563eb' }}>
                        {fmtDate(row.ldate || row.deadline_date)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedAssignForSites(row)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6,
                            padding: '3px 10px',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                          title="Click to view allocated panchayats"
                        >
                          {count} Site{count === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <MediaFileThumbnail file={fileUrl} onClick={setLightboxUrl} />
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--ax-text-muted, #64748b)' }}>
                        {row.remark || row.remarks || '—'}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {statusNum === 2 ? (
                          <span
                            className="ax-badge"
                            style={{
<<<<<<< HEAD
                              padding: '3px 8px',
                              fontSize: 11,
=======
<<<<<<< HEAD
                              padding: '3px 8px',
                              fontSize: 11,
=======
<<<<<<< HEAD
                              background: 'rgba(var(--asw-primary-rgb), 0.12)',
                              color: 'var(--ax-accent, #2563eb)',
=======
                              background: 'rgba(37, 99, 235, 0.12)',
                              color: '#2563eb',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                              fontWeight: 700,
                              color: '#2563eb',
                              background: 'rgba(37, 99, 235, 0.1)',
                              border: '1px solid rgba(37, 99, 235, 0.25)',
                              borderRadius: 6,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
<<<<<<< HEAD
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb' }} />
                            Accepted
=======
<<<<<<< HEAD
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb' }} />
                            Accepted
=======
<<<<<<< HEAD
                            {row.id}
=======
<<<<<<< HEAD
                            {row.id}
=======
                            #{row.id}
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                          </span>
                        ) : statusNum === 1 ? (
                          <span
                            className="ax-badge"
                            style={{
                              padding: '3px 8px',
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#16a34a',
                              background: 'rgba(22, 163, 74, 0.1)',
                              border: '1px solid rgba(22, 163, 74, 0.25)',
                              borderRadius: 6,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16a34a' }} />
                            Approved
                          </span>
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                        ) : (
                          <span
                            className="ax-badge"
                            style={{
                              padding: '3px 8px',
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#d97706',
                              background: 'rgba(217, 119, 6, 0.1)',
                              border: '1px solid rgba(217, 119, 6, 0.25)',
                              borderRadius: 6,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#d97706' }} />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {statusNum === 0 && (
                            <button
                              type="button"
                              onClick={() => handleApprove(row.id)}
                              disabled={approvingId === row.id}
<<<<<<< HEAD
=======
=======
                        </td>
                        <td className="ax-table__td">{row.district || '—'}</td>
                        <td className="ax-table__td">{row.block || '—'}</td>
                        <td className="ax-table__td" style={{ maxWidth: 220, whiteSpace: 'normal' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                              {pList.join(', ') || '—'}
                            </span>
                            {pList.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setSelectedRecordForPanchayats(row)}
<<<<<<< HEAD
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                style={{
                                  padding: '2px 8px',
=======
                                style={{
                                  background: 'rgba(37, 99, 235, 0.1)',
                                  color: '#2563eb',
                                  border: '1px solid rgba(37, 99, 235, 0.25)',
                                  borderRadius: 4,
                                  padding: '1px 6px',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                  fontSize: 11,
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                                title="Click to view assigned panchayats breakdown"
                              >
                                {pList.length} Panchayats ↗
                              </button>
                            )}
                          </div>
                        </td>
<<<<<<< HEAD
                        <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--ax-accent, #2563eb)' }}>
=======
                        <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                          {count}
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {Number(row.match_material) === 1 ? (
                            <span
                              className="ax-badge"
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 10px',
                                borderRadius: 6,
                                background: '#10b981',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: approvingId === row.id ? 'not-allowed' : 'pointer',
                                opacity: approvingId === row.id ? 0.7 : 1,
                              }}
                            >
                              {approvingId === row.id ? (
                                <>
                                  <span className="ax-spinner" style={{ width: 10, height: 10 }} />
                                  Approving...
                                </>
                              ) : (
                                'Approve'
                              )}
                            </button>
                          )}

                          {statusNum === 2 ? (
                            <button
                              type="button"
                              disabled
                              title="Accepted by Vendor (Locked for editing)"
                              style={{
<<<<<<< HEAD
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                                borderRadius: 6,
                                background: '#f1f5f9',
                                color: '#94a3b8',
                                border: '1px solid #cbd5e1',
                                fontSize: 11,
                                fontWeight: 600,
                                cursor: 'not-allowed',
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <Link
                              to={`/vendor-management/arunachal/shl/assign-installation?edit=${row.id}`}
                              title="Edit Assignment"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                                borderRadius: 6,
                                background: 'rgba(37, 99, 235, 0.08)',
                                color: '#2563eb',
                                border: '1px solid rgba(37, 99, 235, 0.2)',
                                fontSize: 11,
                                fontWeight: 600,
                                textDecoration: 'none',
                                cursor: 'pointer',
                              }}
                            >
=======
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                                borderRadius: 6,
                                background: '#f1f5f9',
                                color: '#94a3b8',
                                border: '1px solid #cbd5e1',
                                fontSize: 11,
<<<<<<< HEAD
                                fontWeight: 600,
                                cursor: 'not-allowed',
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <Link
                              to={`/vendor-management/arunachal/shl/assign-installation?edit=${row.id}`}
                              title="Edit Assignment"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '4px 8px',
                                borderRadius: 6,
                                background: 'rgba(37, 99, 235, 0.08)',
                                color: '#2563eb',
                                border: '1px solid rgba(37, 99, 235, 0.2)',
=======
                                fontWeight: 700,
<<<<<<< HEAD
                                color: 'var(--ax-accent, #2563eb)',
                                background: 'rgba(var(--asw-primary-rgb), 0.1)',
                                border: '1px solid rgba(var(--asw-primary-rgb), 0.25)',
=======
                                color: '#2563eb',
                                background: 'rgba(37, 99, 235, 0.1)',
                                border: '1px solid rgba(37, 99, 235, 0.25)',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                borderRadius: 6,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
<<<<<<< HEAD
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ax-accent, #2563eb)' }} />
=======
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb' }} />
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                              Accepted
                            </span>
                          ) : isApproved ? (
                            <span
                              className="ax-badge"
                              style={{
                                padding: '3px 8px',
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
                                fontSize: 11,
                                fontWeight: 600,
                                textDecoration: 'none',
                                cursor: 'pointer',
                              }}
                            >
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                              <svg
                                viewBox="0 0 24 24"
                                width="12"
                                height="12"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                              Edit
                            </Link>
                          )}
<<<<<<< HEAD

                          <button
                            type="button"
                            onClick={() => setSelectedAssignForSites(row)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 6,
                              background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)',
                              color: 'var(--ax-text-strong, #0f172a)',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
=======
<<<<<<< HEAD

                          <button
                            type="button"
                            onClick={() => setSelectedAssignForSites(row)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 6,
                              background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)',
                              color: 'var(--ax-text-strong, #0f172a)',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
=======
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                            {/* Approve Button (when pending) */}
                            {!isApproved && !isAccepted && (
                              <button
                                type="button"
                                onClick={() => setApprovingRecord(row)}
<<<<<<< HEAD
                                className="ax-btn ax-btn--primary ax-btn--sm"
                                style={{
=======
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  background: '#2563eb',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: 6,
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                  padding: '4px 10px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: 'pointer',
<<<<<<< HEAD
=======
                                  transition: 'background 0.15s ease',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                }}
                                title="Approve this lights assignment batch"
                              >
                                Approve
                              </button>
                            )}

                            {/* Edit / Locked Button */}
                            {isAccepted ? (
                              <button
                                type="button"
                                disabled
<<<<<<< HEAD
                                className="ax-btn ax-btn--secondary ax-btn--sm"
                                style={{
=======
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  background: 'var(--ax-surface-subtle)',
                                  border: '1px solid var(--ax-border)',
                                  color: 'var(--ax-text-muted)',
                                  borderRadius: 6,
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                  padding: '3px 8px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: 'not-allowed',
                                  opacity: 0.75,
                                }}
                                title="Assignment accepted by vendor — locked from editing"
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
                                onClick={() => navigate(`/vendor-management/arunachal/shl/assign-light?edit=${row.id}`)}
<<<<<<< HEAD
                                className="ax-btn ax-btn--secondary ax-btn--sm"
                                style={{
=======
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  background: '#ffffff',
                                  border: '1px solid var(--ax-border, #cbd5e1)',
                                  color: '#334155',
                                  borderRadius: 6,
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                                  padding: '3px 8px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                                title="Edit this assignment"
                              >
                                Edit
                              </button>
                            )}
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7

        {/* ── Left Aligned Pagination in Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.currentPage}
              curPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              total={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              setPage={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

<<<<<<< HEAD
      {/* ── Modal Dialog: Assigned Panchayat Allocation ── */}
      <Modal
        open={Boolean(selectedAssignForSites)}
        onClose={() => setSelectedAssignForSites(null)}
        title={`Assigned Allocation: ${selectedAssignForSites ? getVendorName(selectedAssignForSites) : ''}`}
        subtitle={`Assignment ID: ${selectedAssignForSites?.id} • District: ${selectedAssignForSites?.district} • Block: ${selectedAssignForSites?.block} • Volume: ${selectedAssignForSites?.volume || '2'}`}
=======
<<<<<<< HEAD
      {/* ── Modal Dialog: Assigned Panchayat Allocation ── */}
      <Modal
        open={Boolean(selectedAssignForSites)}
        onClose={() => setSelectedAssignForSites(null)}
        title={`Assigned Allocation: ${selectedAssignForSites ? getVendorName(selectedAssignForSites) : ''}`}
        subtitle={`Assignment ID: ${selectedAssignForSites?.id} • District: ${selectedAssignForSites?.district} • Block: ${selectedAssignForSites?.block} • Volume: ${selectedAssignForSites?.volume || '2'}`}
=======
          {/* Left-Aligned Pagination */}
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={pagination.curPage}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                curPage={pagination.curPage}
                totalItems={pagination.totalItems}
                total={pagination.totalItems}
                pageSize={pagination.pageSize}
                onPageChange={pagination.setPage}
                setPage={pagination.setPage}
<<<<<<< HEAD
=======
=======
                totalItems={pagination.totalItems}
                pageSize={pagination.pageSize}
                onPageChange={pagination.setPage}
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                onPageSizeChange={pagination.setPageSize}
                pageSizeOptions={[10, 25, 50, 100, 200]}
              />
            </div>
          </div>
        </section>
      </div>

      {/* ── Modal Dialog: Assigned Panchayats Breakdown ── */}
      <Modal
        open={Boolean(selectedRecordForPanchayats)}
        onClose={() => setSelectedRecordForPanchayats(null)}
        title={`Assigned Panchayats Breakdown: ${getVendorName(selectedRecordForPanchayats)}`}
<<<<<<< HEAD
        subtitle={`Batch ID: ${selectedRecordForPanchayats?.id} • District: ${selectedRecordForPanchayats?.district} • Block: ${selectedRecordForPanchayats?.block} • Volume: ${selectedRecordForPanchayats?.volume}`}
=======
<<<<<<< HEAD
        subtitle={`Batch ID: ${selectedRecordForPanchayats?.id} • District: ${selectedRecordForPanchayats?.district} • Block: ${selectedRecordForPanchayats?.block} • Volume: ${selectedRecordForPanchayats?.volume}`}
=======
        subtitle={`Batch ID #${selectedRecordForPanchayats?.id} • District: ${selectedRecordForPanchayats?.district} • Block: ${selectedRecordForPanchayats?.block} • Volume: ${selectedRecordForPanchayats?.volume}`}
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
        maxWidth={780}
        footer={
          <button
            type="button"
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
            onClick={() => setSelectedAssignForSites(null)}
            className="ax-btn ax-btn--primary"
            style={{
              padding: '6px 16px',
              fontSize: 13,
=======
            onClick={() => setSelectedRecordForPanchayats(null)}
<<<<<<< HEAD
            className="ax-btn ax-btn--primary"
            style={{
              padding: '6px 16px',
              fontSize: 13,
=======
            style={{
              padding: '6px 16px',
              fontSize: 13,
              borderRadius: 6,
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        }
      >
        {selectedAssignForSites && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16, background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', fontWeight: 600 }}>Vendor</span>
                <strong style={{ fontSize: 13 }}>{getVendorName(selectedAssignForSites)}</strong>
              </div>
              <div>
<<<<<<< HEAD
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', fontWeight: 600 }}>State & Territory</span>
                <strong style={{ fontSize: 13 }}>{selectedAssignForSites.state || 'Arunachal Pradesh'} &bull; {selectedAssignForSites.district}</strong>
=======
<<<<<<< HEAD
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', fontWeight: 600 }}>State & Territory</span>
                <strong style={{ fontSize: 13 }}>{selectedAssignForSites.state || 'Arunachal Pradesh'} &bull; {selectedAssignForSites.district}</strong>
=======
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Total Allocated Lights</span>
<<<<<<< HEAD
                <strong style={{ fontSize: 13, color: 'var(--ax-accent, #2563eb)' }}>{selectedRecordForPanchayats.sitecount ?? selectedRecordForPanchayats.site_count ?? 0} Lights</strong>
=======
                <strong style={{ fontSize: 13, color: '#2563eb' }}>{selectedRecordForPanchayats.sitecount ?? selectedRecordForPanchayats.site_count ?? 0} Lights</strong>
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', fontWeight: 600 }}>Deadline Date</span>
                <strong style={{ fontSize: 13, color: '#2563eb' }}>{fmtDate(selectedAssignForSites.ldate || selectedAssignForSites.deadline_date)}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block', fontWeight: 600 }}>Status</span>
                <strong
                  style={{
                    fontSize: 13,
                    color:
<<<<<<< HEAD
                      Number(selectedAssignForSites.status) === 2
                        ? '#2563eb'
                        : Number(selectedAssignForSites.status) === 1
=======
<<<<<<< HEAD
                      Number(selectedAssignForSites.status) === 2
                        ? '#2563eb'
                        : Number(selectedAssignForSites.status) === 1
=======
                      Number(selectedRecordForPanchayats.status) === 2
<<<<<<< HEAD
                        ? 'var(--ax-accent, #2563eb)'
=======
                        ? '#2563eb'
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                        : Number(selectedRecordForPanchayats.status) === 1
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                        ? '#16a34a'
                        : '#d97706',
                  }}
                >
                  {Number(selectedAssignForSites.status) === 2
                    ? 'Accepted'
                    : Number(selectedAssignForSites.status) === 1
                    ? 'Approved'
                    : 'Pending'}
                </strong>
              </div>
            </div>

            {(selectedAssignForSites.remark || selectedAssignForSites.remarks) && (
              <div style={{ marginBottom: 16, padding: '10px 14px', background: '#f1f5f9', borderRadius: 8, fontSize: 12 }}>
                <strong style={{ color: '#475569' }}>Remarks: </strong>
                <span>{selectedAssignForSites.remark || selectedAssignForSites.remarks}</span>
              </div>
            )}

            <div style={{ maxHeight: 360, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12 }}>
                <thead>
                  <tr>
<<<<<<< HEAD
                    <th className="ax-table__th" style={{ width: 60, textAlign: 'center' }}>Sr. No.</th>
=======
<<<<<<< HEAD
                    <th className="ax-table__th" style={{ width: 60, textAlign: 'center' }}>Sr. No.</th>
=======
<<<<<<< HEAD
                    <th className="ax-table__th" style={{ width: 60 }}>Sr. No.</th>
=======
<<<<<<< HEAD
                    <th className="ax-table__th" style={{ width: 60 }}>Sr. No.</th>
=======
                    <th className="ax-table__th" style={{ width: 60 }}>#</th>
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                    <th className="ax-table__th">Panchayat Name</th>
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Block</th>
                    <th className="ax-table__th">Gram Panchayat Name</th>
                    <th className="ax-table__th" style={{ textAlign: 'center' }}>Allocation Status</th>
                  </tr>
                </thead>
                <tbody>
                  {formatPanchayats(selectedAssignForSites.panchayat).length > 0 ? (
                    formatPanchayats(selectedAssignForSites.panchayat).map((panchayatName, pIdx) => (
                      <tr key={pIdx}>
                        <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>{pIdx + 1}</td>
                        <td className="ax-table__td">{selectedAssignForSites.district || '—'}</td>
                        <td className="ax-table__td">{selectedAssignForSites.block || '—'}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                          {panchayatName}
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <span
                            style={{
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
                              background: 'rgba(var(--asw-primary-rgb), 0.08)',
                              color: 'var(--ax-accent, #2563eb)',
                              border: '1px solid rgba(var(--asw-primary-rgb), 0.2)',
=======
                              background: 'rgba(37, 99, 235, 0.08)',
                              color: '#2563eb',
                              border: '1px solid rgba(37, 99, 235, 0.2)',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                              padding: '2px 8px',
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 600,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                            }}
                          >
                            Allocated
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: 20, color: '#64748b' }}>
                        No panchayats allocated for this assignment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
      {/* ── Modal: Confirm Approval ── */}
      <Modal
        open={Boolean(approvingRecord)}
        onClose={() => {
          if (!isApproving) setApprovingRecord(null);
        }}
        title="Approve SHL Lights Assignment"
        maxWidth={480}
        footer={
          <>
            <button
              type="button"
<<<<<<< HEAD
              className="ax-btn ax-btn--secondary"
=======
              className="ax-button ax-button--secondary"
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
              onClick={() => setApprovingRecord(null)}
              disabled={isApproving}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmApprove}
              disabled={isApproving}
<<<<<<< HEAD
              className="ax-btn ax-btn--primary"
              style={{
                fontWeight: 600,
                padding: '6px 16px',
                fontSize: 13,
=======
              style={{
                background: '#2563eb',
                borderColor: '#2563eb',
                color: '#ffffff',
                fontWeight: 600,
                padding: '6px 16px',
                fontSize: 13,
                borderRadius: 6,
                border: 'none',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
                cursor: 'pointer',
              }}
            >
              {isApproving ? 'Approving...' : 'Confirm Approval'}
            </button>
          </>
        }
      >
        {approvingRecord && (
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <p style={{ margin: '0 0 12px' }}>
              Are you sure you want to approve SHL assignment{' '}
<<<<<<< HEAD
              <strong>ID: {approvingRecord.id}</strong> for{' '}
=======
<<<<<<< HEAD
              <strong>ID: {approvingRecord.id}</strong> for{' '}
=======
              <strong>#{approvingRecord.id}</strong> for{' '}
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
              <strong>{getVendorName(approvingRecord)}</strong>?
            </p>
            <div
              style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: 8,
                padding: 12,
                color: '#1e40af',
                fontSize: 12,
              }}
            >
              This will update the assignment status to <strong>Approved</strong> and notify the vendor for execution.
            </div>
          </div>
        )}
      </Modal>

>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
      {/* ── Document / File Lightbox Preview Modal ── */}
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
                Assignment Document Preview
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
<<<<<<< HEAD
=======
<<<<<<< HEAD
                  className="ax-btn ax-btn--primary ax-btn--sm"
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                  style={{
                    fontSize: 12,
                    color: '#2563eb',
                    fontWeight: 600,
                    textDecoration: 'none',
<<<<<<< HEAD
=======
=======
                  style={{
                    fontSize: 12,
                    color: '#2563eb',
                    fontWeight: 600,
                    textDecoration: 'none',
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
<<<<<<< HEAD
=======
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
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
<<<<<<< HEAD
                    className="ax-btn ax-btn--primary"
                    style={{
                      display: 'inline-block',
                      padding: '8px 16px',
=======
<<<<<<< HEAD
                    className="ax-btn ax-btn--primary"
                    style={{
                      display: 'inline-block',
                      padding: '8px 16px',
=======
                    style={{
                      display: 'inline-block',
                      padding: '8px 16px',
                      borderRadius: 6,
                      background: '#2563eb',
                      color: '#fff',
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
>>>>>>> 59fd9085bf4bc8a389c8081f5e629e98c59272e9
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
                  alt="Document Preview"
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

export default ViewAssignLights;
