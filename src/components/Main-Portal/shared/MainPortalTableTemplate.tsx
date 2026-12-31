import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../common';
import { MediaFileThumbnail, MediaLightbox, StatusFeedbackBanners } from './mainPortalUi';
import { ACTION_ICONS, ActionBadgeIcon } from './MainPortalActionIcons';
import { mainPortalService, resolveMainPortalMediaCandidates } from './mainPortalService';
import {
  JammuSrt70mwRowModals,
  type JammuSrt70mwModalMode,
} from '../jammu/SRT_70MW/JammuSrt70mwRowModals';
import type {
  MainPortalColumnConfig,
  MainPortalKpiConfig,
  MainPortalModuleConfig,
  MainPortalRecord,
  MainPortalTabConfig,
} from './mainPortalTypes';

/* ───────── Exact VerifySrtSites Page CSS (#2559bf primary, 5-col KPI row, bifurcation pills, scrollable table) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2559bf;
    --asw-primary-rgb: 37, 89, 191;
  }
  .solar-erp-page .ax-btn--primary {
    background-color: #2559bf !important;
    border-color: #2559bf !important;
    color: #ffffff !important;
  }
  .solar-erp-page .ax-btn--primary:hover {
    background-color: #1d4699 !important;
    border-color: #1d4699 !important;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(var(--asw-kpi-cols, 5), minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(min(var(--asw-kpi-cols, 5), 3), minmax(0, 1fr));
    }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(min(var(--asw-kpi-cols, 5), 2), minmax(0, 1fr));
    }
  }
  @media (max-width: 480px) {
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
    border-color: #2559bf;
    color: #2559bf;
  }
  .solar-erp-page .asw-pill-btn.active {
    background: #2559bf;
    color: #ffffff;
    border-color: #2559bf;
    box-shadow: 0 2px 4px rgba(37, 89, 191, 0.2);
  }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 0 1 auto;
    min-width: 180px;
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
    max-width: 100%;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    min-width: 0;
    max-width: 100%;
    justify-content: flex-end;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .solar-erp-page .ax-card__actions select.ax-input,
  .solar-erp-page .ax-card__actions select {
    width: auto !important;
    flex: 0 0 auto;
    min-width: 112px;
    max-width: 160px;
  }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 0 1 190px;
    min-width: 145px;
    max-width: 210px;
    margin-left: 0 !important;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 0 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 6px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 10px !important;
    min-width: max-content;
  }

  .solar-erp-page .ax-kpi-icon-box svg {
    width: 15px;
    height: 15px;
    display: block;
    flex-shrink: 0;
  }

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 14px;
      height: 14px;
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
      overflow-x: visible;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions select.ax-input,
    .solar-erp-page .ax-card__actions select {
      flex: 1 1 140px;
      max-width: 100%;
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
`;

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

const actionsRowStyle = { gap: 'var(--ax-space-2)', alignItems: 'center' } as const;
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

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

const KPI_ICONS: Record<NonNullable<MainPortalKpiConfig['icon']>, ReactNode> = {
  total: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  ),
  completed: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  active: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  dispatch: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
};

const TONE = {
  accent: { bg: 'rgba(37, 89, 191, 0.12)', fg: '#2559bf' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
} as const;

function VerifyKpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: keyof typeof TONE;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone] || TONE.accent;
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span
          className="ax-kpi-icon-box"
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
          <span style={{ width: 15, height: 15, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</span>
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

function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 720,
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
      <div ref={dialogRef} className="ax-modal__dialog" style={{ maxWidth }} tabIndex={-1}>
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>{title}</h3>
            {subtitle && <p style={{ margin: '4px 0 0 0', fontSize: 12.5, color: '#64748b' }}>{subtitle}</p>}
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

function getValueByPath(row: MainPortalRecord, path: string): any {
  if (!row || typeof row !== 'object') return undefined;
  if (!path.includes('.')) return row[path];
  return path
    .split('.')
    .reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), row);
}

function pickRowValue(row: MainPortalRecord, keys?: string[], fallback = '—'): string {
  if (!row || !keys?.length) return fallback;
  for (const k of keys) {
    const v = getValueByPath(row, k);
    if (v !== null && v !== undefined && v !== '' && typeof v !== 'object') {
      const s = String(v).trim();
      if (s && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'undefined') return s;
    }
  }
  return fallback;
}

const DEFAULT_TABS: MainPortalTabConfig[] = [
  { key: 'all', label: 'All Records', filter: () => true },
  {
    key: 'pending',
    label: 'Pending',
    filter: (r) => ['0', 'pending', 'open', 'in_progress', ''].includes(String(r.status ?? r.inst_verify_status ?? '0').toLowerCase()),
  },
  {
    key: 'processed',
    label: 'Approved / Completed',
    filter: (r) => ['1', '2', 'approved', 'completed', 'installed', 'rejected'].includes(String(r.status ?? r.inst_verify_status ?? '0').toLowerCase()),
  },
];

export interface MainPortalExtraActionColumn {
  key: string;
  header: string;
  width?: number;
  render: (row: MainPortalRecord, reload: () => Promise<void>) => ReactNode;
}

export function MainPortalTableTemplate({
  config,
  aboveKpiSlot,
  topFilterSlot,
  embedded = false,
  extraActionColumns,
  renderExtraActions,
  actionsMinWidth,
}: {
  config: MainPortalModuleConfig;
  aboveKpiSlot?: ReactNode;
  topFilterSlot?: ReactNode;
  embedded?: boolean;
  extraActionColumns?: MainPortalExtraActionColumn[];
  renderExtraActions?: (row: MainPortalRecord, reload: () => Promise<void>) => ReactNode;
  actionsMinWidth?: number;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [rows, setRows] = useState<MainPortalRecord[]>([]);
  const [summary, setSummary] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | undefined>(undefined);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [downloadingImages, setDownloadingImages] = useState(false);
  const [billingBusyId, setBillingBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const tabs = config.table?.tabs?.length ? config.table.tabs : DEFAULT_TABS;
  const [activeTab, setActiveTab] = useState<string>(() => {
    const requestedTab = searchParams.get('tab');
    return requestedTab && tabs.some((t) => t.key === requestedTab) ? requestedTab : tabs[0]?.key || 'all';
  });
  const [filters, setFilters] = useState<Record<string, string>>((): Record<string, string> => {
    const init: Record<string, string> = {};
    const dist = searchParams.get('district');
    const div = searchParams.get('division');
    if (dist) init.district = dist;
    if (div) init.division = div;
    return init;
  });

  const [viewRow, setViewRow] = useState<MainPortalRecord | null>(null);
  const [viewRowLoading, setViewRowLoading] = useState(false);
  const [jmSrtModal, setJmSrtModal] = useState<{
    mode: JammuSrt70mwModalMode;
    row: MainPortalRecord | null;
  }>({ mode: null, row: null });
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; title: string; candidates?: string[] } | null>(null);
  const [serialModal, setSerialModal] = useState<{ title: string; subtitle: string; serials: string[] } | null>(null);
  const [serialSearch, setSerialSearch] = useState('');

  const handleOpenViewRow = async (row: MainPortalRecord) => {
    setViewRow(row);
    const rowId = row[config.table?.rowIdKey || 'id'] ?? row.id;
    if (rowId && config.apis.viewFullData) {
      setViewRowLoading(true);
      try {
        const full = await mainPortalService.fetchRecord(config.apis.viewFullData(String(rowId)));
        if (full && typeof full === 'object') {
          const flat =
            full.srt && typeof full.srt === 'object'
              ? {
                  ...(full.installation && typeof full.installation === 'object' ? full.installation : {}),
                  ...full.srt,
                  _amcs: Array.isArray(full.amcs) ? full.amcs : [],
                }
              : full.ula && typeof full.ula === 'object'
              ? full.ula
              : full.survey && typeof full.survey === 'object'
              ? full.survey
              : full.ssl && typeof full.ssl === 'object'
              ? full.ssl
              : full.product && typeof full.product === 'object'
              ? full.product
              : full.complaint && typeof full.complaint === 'object'
              ? { ...full.complaint, ...(full.image_url ? { image_url: full.image_url } : {}) }
              : full.resco && typeof full.resco === 'object'
              ? {
                  ...full.resco,
                  ...(Array.isArray(full.bills) ? { _bills: full.bills } : {}),
                }
              : full;
          setViewRow({ ...row, ...flat });
        }
      } catch {
        // Keep initial row if full-data fetch fails
      } finally {
        setViewRowLoading(false);
      }
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const res = await mainPortalService.fetchList(config.apis.list);
    setRows(res.rows);
    setSummary(res.summary);
    setApiConnected(res.apiConnected);
    setErrorStatus(res.errorStatus);
    setNotice(res.notice || '');
    setLoading(false);
  }, [config.apis.list]);

  const handleDownloadAllImages = async () => {
    const endpoint = config.apis.actions?.downloadAllImages;
    if (typeof endpoint !== 'string' || !endpoint) return;
    setDownloadingImages(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await mainPortalService.downloadFile(endpoint, `${config.state}_Images.zip`);
      setSuccessMsg('Images ZIP download started.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to download images ZIP.');
    } finally {
      setDownloadingImages(false);
    }
  };

  const handleBillingDocument = async (row: MainPortalRecord, download = false) => {
    const billingFn = config.apis.actions?.billingDocument;
    const id = row[config.table?.rowIdKey || 'id'] ?? row.id;
    if (typeof billingFn !== 'function' || !id) return;
    const idStr = String(id);
    setBillingBusyId(idStr);
    setErrorMsg('');
    try {
      const url = download ? `${billingFn(idStr)}&download=1` : billingFn(idStr);
      if (download) {
        await mainPortalService.downloadFile(url, `billing_document_${idStr}.pdf`);
      } else {
        await mainPortalService.openPdfInNewTab(url);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to fetch billing document.');
    } finally {
      setBillingBusyId(null);
    }
  };

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filterOptions = useMemo(() => {
    const out: Record<string, string[]> = {};
    (config.table?.filters || []).forEach((f) => {
      const vals = new Set<string>();
      rows.forEach((r) => {
        const v = pickRowValue(r, f.fieldKeys, '');
        if (v) vals.add(v);
      });
      out[f.key] = Array.from(vals).sort();
    });
    return out;
  }, [config.table?.filters, rows]);

  const tabCounts = useMemo(() => {
    const map: Record<string, number> = {};
    tabs.forEach((t) => {
      map[t.key] = rows.filter(t.filter).length;
    });
    return map;
  }, [rows, tabs]);

  const filteredRows = useMemo(() => {
    let list = rows;
    const tabObj = tabs.find((t) => t.key === activeTab);
    if (tabObj) list = list.filter(tabObj.filter);

    (config.table?.filters || []).forEach((f) => {
      const sel = filters[f.key];
      if (sel) list = list.filter((r) => pickRowValue(r, f.fieldKeys, '') === sel);
    });

    const q = deferredSearch.trim().toLowerCase();
    if (q) list = list.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
    return list;
  }, [activeTab, config.table?.filters, deferredSearch, filters, rows, tabs]);

  const extractSerialText = (item: unknown): string => {
    if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      const picked = obj.sr_no ?? obj.panel_no ?? obj.panel_serial_no ?? obj.serial_no ?? obj.module_no ?? obj.value ?? obj.name ?? obj.id;
      return String(picked ?? '').trim();
    }
    return String(item ?? '').trim();
  };

  const parseSerialItems = (rawVal: unknown): string[] => {
    if (Array.isArray(rawVal)) {
      return rawVal.map(extractSerialText).filter(Boolean);
    }
    const rawStr = String(rawVal ?? '').trim();
    if (!rawStr || rawStr === '—' || rawStr.toLowerCase() === 'null' || rawStr.toLowerCase() === 'undefined') {
      return [];
    }
    if (rawStr.startsWith('[')) {
      try {
        const parsed = JSON.parse(rawStr);
        if (Array.isArray(parsed)) {
          return parsed.map(extractSerialText).filter(Boolean);
        }
      } catch {
        // Fallback below
      }
    }
    if (/[,;\r\n]/.test(rawStr)) {
      return rawStr.split(/[,;\r\n]+/).map((x) => x.trim()).filter(Boolean);
    }
    return [rawStr];
  };

  const formatSerialList = (rawVal: unknown): string => {
    const items = parseSerialItems(rawVal);
    return items.length ? items.join(', ') : '—';
  };

  const columns: MainPortalColumnConfig[] = config.table?.columns || [];
  const hasBillingDocColumn = columns.some((c) => c.kind === 'billing_doc');
  const exportColumns: ExportColumn<MainPortalRecord>[] = useMemo(
    () =>
      [
        { header: 'Sr. No.', accessor: (_r: MainPortalRecord, idx?: number) => String((idx ?? 0) + 1) },
        ...columns
          .filter((c) => c.kind !== 'billing_doc')
          .map((c) => ({
            header: c.header,
            accessor: (row: MainPortalRecord) => {
              if (c.exportAccessor) return c.exportAccessor(row);
              const raw = pickRowValue(row, c.keys || [c.key], '');
              if (c.kind === 'badge' && c.badgeMap && raw) {
                return c.badgeMap[raw.toLowerCase()]?.label || raw;
              }
              if (c.kind === 'serial_list') {
                return formatSerialList(raw);
              }
              if (c.kind === 'date' && /^\d{4}-\d{2}-\d{2}/.test(raw)) {
                return raw.slice(0, 10);
              }
              return raw;
            },
          })),
      ],
    [columns]
  );

  const pagination = usePagination(filteredRows, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, deferredSearch, filters]);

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

  const copyToClipboard = () => {
    if (!filteredRows.length) return;
    const t = [
      exportColumns.map((c) => c.header).join('\t'),
      ...filteredRows.map((row, idx) =>
        exportColumns
          .map((c) => (typeof c.accessor === 'function' ? (c.accessor as any)(row, idx) : String(row[c.accessor as string] || '')))
          .join('\t')
      ),
    ].join('\n');
    void navigator.clipboard?.writeText(t).catch(() => {});
  };

  const exportToCSV = () => {
    if (!filteredRows.length) return;
    const out = [
      exportColumns.map((c) => c.header),
      ...filteredRows.map((row, idx) =>
        exportColumns.map((c) =>
          `"${String(typeof c.accessor === 'function' ? (c.accessor as any)(row, idx) : row[c.accessor as string] || '').replace(/"/g, '""')}"`
        )
      ),
    ];
    downloadTextFile(`\ufeff${out.map((r) => r.join(',')).join('\r\n')}`, `${config.key}_${activeTab}.csv`, 'text/csv');
  };

  const exportToExcel = () => {
    if (!filteredRows.length) return;
    const tableHtml = `<table border="1"><thead><tr>${exportColumns.map((c) => `<th>${escapeHtml(String(c.header || ''))}</th>`).join('')}</tr></thead><tbody>${filteredRows
      .map(
        (row, idx) =>
          `<tr>${exportColumns
            .map((c) => `<td>${escapeHtml(String(typeof c.accessor === 'function' ? (c.accessor as any)(row, idx) : row[c.accessor as string] || ''))}</td>`)
            .join('')}</tr>`
      )
      .join('')}</tbody></table>`;
    downloadTextFile(
      `\ufeff<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"/></head><body>${tableHtml}</body></html>`,
      `${config.key}_${activeTab}.xls`,
      'application/vnd.ms-excel'
    );
  };

  const exportToPDF = () => {
    if (!filteredRows.length) return;
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8"/><title>${escapeHtml(config.title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
    </style></head><body><h1>${escapeHtml(config.title)}</h1><table><thead><tr>${exportColumns.map((c) => `<th>${escapeHtml(String(c.header || ''))}</th>`).join('')}</tr></thead><tbody>${filteredRows
      .map(
        (r, idx) =>
          `<tr>${exportColumns
            .map((c) => `<td>${escapeHtml(String(typeof c.accessor === 'function' ? (c.accessor as any)(r, idx) : r[c.accessor as string] || ''))}</td>`)
            .join('')}</tr>`
      )
      .join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  const handleDelete = async (row: MainPortalRecord) => {
    const id = row[config.table?.rowIdKey || 'id'] ?? row.id;
    if (!id || !config.apis.deleteRecord) return;
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await mainPortalService.deleteRecord(config.apis.deleteRecord(String(id)));
      setSuccessMsg('Record deleted successfully.');
      void loadData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete record.');
    }
  };

  const kpis: MainPortalKpiConfig[] = config.kpis || [];
  const hasFilterOrSearch = search.trim() !== '' || Object.values(filters).some(Boolean);
  const mediaEntries = useMemo(() => {
    if (!viewRow) return [];
    const seenLabels = new Set<string>();
    return Object.entries(viewRow)
      .filter(
        ([k, v]) =>
          typeof v === 'string' &&
          v.trim() !== '' &&
          !/_status$/i.test(k) &&
          !/^(0|1|2|yes|no|na)$/i.test(v.trim()) &&
          !(`${k}_url` in viewRow && viewRow[`${k}_url`]) &&
          /(image|photo|file|doc|img|copy)/i.test(k)
      )
      .map(([k, v]) => {
        const candidates = resolveMainPortalMediaCandidates(String(v));
        return {
          label: k.replace(/_url$/i, '').replace(/_/g, ' '),
          url: candidates[0] || '',
          candidates,
        };
      })
      .filter((x) => {
        if (!x.url || seenLabels.has(x.label)) return false;
        seenLabels.add(x.label);
        return true;
      });
  }, [viewRow]);

  return (
    <div className={embedded ? 'solar-erp-page' : 'solar-erp-page ax-page'}>
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      {/* ── Page Header ── */}
      {!embedded && (
        <PageHead
          title={`${config.stateLabel} ${config.category} - ${config.title}`}
          subtitle={config.subtitle}
          breadcrumbs={config.breadcrumbs}
          actions={
            <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2, 8px)', flexWrap: 'wrap' }}>
              {typeof config.apis.actions?.downloadAllImages === 'string' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => void handleDownloadAllImages()}
                  disabled={downloadingImages}
                >
                  {downloadingImages ? 'Preparing ZIP...' : 'Download All Images (ZIP)'}
                </button>
              )}
              {config.dashboardRoute && (
                <Link to={config.dashboardRoute} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Dashboard
                </Link>
              )}
              {config.uploadRoute && (
                <Link to={config.uploadRoute} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Upload Data
                </Link>
              )}
              {config.addRoute && (
                <Link to={config.addRoute} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  + Add Data
                </Link>
              )}
            </div>
          }
        />
      )}

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {!apiConnected && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: 12.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span>
            <strong>{errorStatus === 401 ? 'Session Expired:' : 'Unable to load records:'}</strong>{' '}
            {notice || 'Backend request failed.'}
          </span>
          <div style={{ display: 'inline-flex', gap: 8 }}>
            {errorStatus === 401 && (
              <button type="button" className="ax-btn ax-btn--primary ax-btn--xs" onClick={() => navigate('/login')}>
                Log In
              </button>
            )}
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => void loadData()}>
              Retry
            </button>
          </div>
        </div>
      )}

      {aboveKpiSlot}

      {/* ── Top KPI Metric Cards in .asw-cards-row ── */}
      {kpis.length > 0 && (
        <div
          className="asw-cards-row"
          style={{ ['--asw-kpi-cols' as any]: Math.max(1, Math.min(kpis.length, 5)) }}
        >
          {kpis.map((k, idx) => {
            const defaultTones: (keyof typeof TONE)[] = ['accent', 'cyan', 'amber', 'emerald', 'violet'];
            const defaultIcons: NonNullable<MainPortalKpiConfig['icon']>[] = ['total', 'completed', 'pending', 'active', 'alert'];
            return (
              <VerifyKpiCard
                key={k.key}
                icon={KPI_ICONS[k.icon || defaultIcons[idx % defaultIcons.length]]}
                tone={k.tone || defaultTones[idx % defaultTones.length]}
                label={k.label}
                value={k.getValue(summary, rows)}
                sub={typeof k.sub === 'function' ? k.sub(summary, rows) : k.sub || ''}
              />
            );
          })}
        </div>
      )}

      {topFilterSlot}

      {/* ── Report Wise Bifurcation Pills ── */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Report Wise Bifurcation:</span>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`asw-pill-btn ${isActive ? 'active' : ''}`}
            >
              {tab.label}
              <span
                style={{
                  padding: '1px 6px',
                  borderRadius: 10,
                  background: isActive ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                  fontSize: 11,
                }}
              >
                {tabCounts[tab.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {config.stateLabel} {config.category} — {tabs.find((t) => t.key === activeTab)?.label || config.title}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredRows.length} record{filteredRows.length === 1 ? '' : 's'} across {config.stateLabel}
            </p>
          </div>

          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {hasFilterOrSearch && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearch('');
                    setFilters({});
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              {(config.table?.filters || []).map((f) => (
                <select
                  key={f.key}
                  value={filters[f.key] || ''}
                  onChange={(e) => setFilters((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="ax-input ax-input--sm"
                  style={{ width: 'auto', flex: '0 0 auto', height: 32, fontSize: 12, minWidth: 115, maxWidth: 160 }}
                >
                  <option value="">{f.placeholder || `All ${f.label}`}</option>
                  {(filterOptions[f.key] || []).map((val) => (
                    <option key={val} value={val}>
                      {val}
                    </option>
                  ))}
                </select>
              ))}
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={config.table?.searchPlaceholder || 'Search records...'}
                size="sm"
                style={{ marginLeft: 0, width: 'auto', flex: '0 1 190px', minWidth: 145, maxWidth: 210 }}
              />
              <TableExportToolbar
                onCopy={copyToClipboard}
                onExportCSV={exportToCSV}
                onExportExcel={exportToExcel}
                onExportPDF={exportToPDF}
              />
            </div>
          </div>
        </div>

        {/* ── Horizontally Scrollable Table ── */}
        {(() => {
          const showActions = config.table?.allowActions !== false;
          const isJammuSrt70mw = config.key === 'jammu.srt70mw.view';
          const showDispatchColumn = isJammuSrt70mw;
          const showAmcColumn =
            (config.key === 'bihar.srt.view' && typeof config.apis.actions?.amcCreate === 'function') ||
            isJammuSrt70mw;
          const extraColsList = extraActionColumns || [];
          const totalCols =
            columns.length + 1 + (showDispatchColumn ? 1 : 0) + (showAmcColumn ? 1 : 0) + extraColsList.length + (showActions ? 1 : 0);
          return (
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: Math.max(1050, (columns.length + extraColsList.length) * 135) }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 55, textAlign: 'center' }}>Sr. No.</th>
                {columns.map((c) => (
                  <th key={c.key} className="ax-table__th">
                    {c.header}
                  </th>
                ))}
                {showDispatchColumn && (
                  <th className="ax-table__th" style={{ width: 96, textAlign: 'center' }}>Dispatch</th>
                )}
                {showAmcColumn && (
                  <th className="ax-table__th" style={{ width: 115, textAlign: 'center' }}>AMC</th>
                )}
                {extraColsList.map((ec) => (
                  <th key={ec.key} className="ax-table__th" style={{ width: ec.width || 135, textAlign: 'center' }}>
                    {ec.header}
                  </th>
                ))}
                {showActions && (
                  <th
                    className="ax-table__th"
                    style={{
                      width: actionsMinWidth ? 'auto' : 140,
                      minWidth: actionsMinWidth,
                      textAlign: 'center',
                    }}
                  >
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={totalCols} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading {config.title} records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={totalCols} style={centerCell}>
                    <TableEmptyState
                      title={config.table?.emptyTitle || 'No Records Found'}
                      message={config.table?.emptyMessage || `No records found matching your filter criteria.`}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row, idx) => {
                  const rowId = row[config.table?.rowIdKey || 'id'] ?? row.id ?? idx;
                  const serialNo = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  return (
                    <tr key={rowId}>
                      <td className="ax-table__td" style={{ textAlign: 'center', fontWeight: 600 }}>
                        {serialNo}
                      </td>
                      {columns.map((c) => {
                        if (c.render) return <td key={c.key} className="ax-table__td">{c.render(row)}</td>;
                        const val = pickRowValue(row, c.keys || [c.key]);
                        if (c.kind === 'badge') {
                          const mapped = c.badgeMap?.[val.toLowerCase()] || { label: val, tone: 'neutral' };
                          const isSuccess = mapped.tone === 'success';
                          const isDanger = mapped.tone === 'danger';
                          const isWarning = mapped.tone === 'warning';
                          return (
                            <td key={c.key} className="ax-table__td">
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  padding: '3px 10px',
                                  borderRadius: 9999,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  background: isSuccess ? '#ecfdf5' : isDanger ? '#fef2f2' : isWarning ? '#fffbeb' : '#f1f5f9',
                                  color: isSuccess ? '#059669' : isDanger ? '#dc2626' : isWarning ? '#d97706' : '#475569',
                                  border: `1px solid ${isSuccess ? '#a7f3d0' : isDanger ? '#fecaca' : isWarning ? '#fde68a' : '#e2e8f0'}`,
                                }}
                              >
                                {mapped.label}
                              </span>
                            </td>
                          );
                        }
                        if (c.kind === 'image') {
                          const candidates = resolveMainPortalMediaCandidates(val === '—' ? '' : val);
                          const mediaUrl = candidates[0] || '';
                          return (
                            <td key={c.key} className="ax-table__td" style={{ textAlign: 'center' }}>
                              {mediaUrl ? (
                                <MediaFileThumbnail
                                  url={mediaUrl}
                                  candidates={candidates}
                                  alt={c.header}
                                  title={c.header}
                                  onClick={(resolvedUrl, title, cands) =>
                                    setLightboxUrl({ url: resolvedUrl, title: title || c.header, candidates: cands })
                                  }
                                />
                              ) : (
                                <span style={{ color: '#94a3b8' }}>—</span>
                              )}
                            </td>
                          );
                        }
                        if (c.kind === 'billing_doc') {
                          return (
                            <td key={c.key} className="ax-table__td" style={{ textAlign: 'center' }}>
                              {typeof config.apis.actions?.billingDocument === 'function' ? (
                                <ActionBadgeIcon
                                  icon={ACTION_ICONS.pdf}
                                  tone="info"
                                  title={billingBusyId === String(rowId) ? 'Opening Billing Document PDF...' : 'Billing Document PDF'}
                                  disabled={billingBusyId === String(rowId)}
                                  onClick={() => void handleBillingDocument(row, false)}
                                />
                              ) : (
                                <span style={{ color: '#94a3b8' }}>—</span>
                              )}
                            </td>
                          );
                        }
                        if (c.kind === 'serial_list') {
                          const rawSerialSource = getValueByPath(row, (c.keys || [c.key])[0]);
                          const serials = parseSerialItems(rawSerialSource ?? val);
                          return (
                            <td key={c.key} className="ax-table__td">
                              {serials.length === 0 ? (
                                <span style={{ color: '#94a3b8' }}>—</span>
                              ) : serials.length === 1 ? (
                                <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#0f172a' }}>{serials[0]}</span>
                              ) : (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#334155' }}>
                                    {serials[0]}
                                  </span>
                                  <span
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => {
                                      setSerialSearch('');
                                      setSerialModal({
                                        title: c.header,
                                        subtitle: `UID / ID: ${row.uid ?? row.id ?? rowId} • ${row.f_farmer_name || row.beneficiary_name || row.site_name || row.district || ''}`,
                                        serials,
                                      });
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setSerialSearch('');
                                        setSerialModal({
                                          title: c.header,
                                          subtitle: `UID / ID: ${row.uid ?? row.id ?? rowId} • ${row.f_farmer_name || row.beneficiary_name || row.site_name || row.district || ''}`,
                                          serials,
                                        });
                                      }
                                    }}
                                    style={{ color: '#2559bf', fontWeight: 600, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                  >
                                    View More ({serials.length})
                                  </span>
                                </div>
                              )}
                            </td>
                          );
                        }
                        const displayVal =
                          c.kind === 'date' && /^\d{4}-\d{2}-\d{2}/.test(val)
                            ? val.slice(0, 10)
                            : val;
                        return (
                          <td
                            key={c.key}
                            className="ax-table__td"
                            style={{
                              fontWeight: c.kind === 'strong' || c.kind === 'accent' ? 600 : undefined,
                              color: c.kind === 'accent' ? '#2559bf' : c.kind === 'strong' ? '#0f172a' : '#334155',
                              fontFamily: c.kind === 'monospace' ? 'monospace' : undefined,
                              fontSize: c.kind === 'monospace' ? 12 : undefined,
                            }}
                          >
                            {displayVal}
                          </td>
                        );
                      })}
                      {showDispatchColumn && (
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.view}
                              tone="info"
                              title="View Dispatch"
                              onClick={() =>
                                navigate(
                                  `/main-portal/jammu/srt-70mw/site-dispatch?id=${encodeURIComponent(
                                    String(rowId)
                                  )}&name=${encodeURIComponent(String(row.site_name || row.site_code || ''))}`
                                )
                              }
                            />
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.edit}
                              tone="warning"
                              title="Edit Dispatch"
                              onClick={() =>
                                navigate(
                                  `/main-portal/jammu/srt-70mw/edit-dispatch?id=${encodeURIComponent(
                                    String(rowId)
                                  )}&name=${encodeURIComponent(String(row.site_name || row.site_code || ''))}`
                                )
                              }
                            />
                          </div>
                        </td>
                      )}
                      {showAmcColumn && (
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {isJammuSrt70mw ? (
                            <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.amc}
                                tone="success"
                                title="Add AMC"
                                onClick={() =>
                                  navigate(
                                    `/main-portal/jammu/srt-70mw/add-amc?id=${encodeURIComponent(String(rowId))}`
                                  )
                                }
                              />
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.view}
                                tone="info"
                                title="View AMC"
                                onClick={() =>
                                  navigate(
                                    `/main-portal/jammu/srt-70mw/view-amc?id=${encodeURIComponent(String(rowId))}&name=${encodeURIComponent(String(row.site_name || row.site_code || ''))}`
                                  )
                                }
                              />
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill"
                              style={{
                                whiteSpace: 'nowrap',
                                cursor: 'pointer',
                                border: '1px solid rgba(22, 163, 74, 0.3)',
                                padding: '4px 11px',
                                fontSize: 11.5,
                                fontWeight: 700,
                                gap: 4,
                              }}
                              onClick={() => navigate(`/main-portal/${config.state}/srt/amc-form?id=${encodeURIComponent(String(rowId))}`)}
                            >
                              + Add AMC
                            </button>
                          )}
                        </td>
                      )}
                      {extraColsList.map((ec) => (
                        <td key={ec.key} className="ax-table__td" style={{ textAlign: 'center' }}>
                          {ec.render(row, loadData)}
                        </td>
                      ))}
                      {showActions && (
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          {config.table?.allowView !== false && !isJammuSrt70mw && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.view}
                              tone="accent"
                              title="View Details"
                              onClick={() => void handleOpenViewRow(row)}
                            />
                          )}
                          {config.table?.allowEdit !== false && config.addRoute && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.edit}
                              tone="warning"
                              title="Edit"
                              onClick={() => navigate(`${config.addRoute}?edit=${encodeURIComponent(String(rowId))}`)}
                            />
                          )}
                          {isJammuSrt70mw && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.pdf}
                              tone="accent"
                              title="Excel Import"
                              onClick={() => setJmSrtModal({ mode: 'excel-import', row })}
                            />
                          )}
                          {typeof config.apis.actions?.installLight === 'function' && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.install}
                              tone="success"
                              title="Installation"
                              onClick={() => navigate(`/main-portal/${config.state}/shl/install?id=${encodeURIComponent(String(rowId))}`)}
                            />
                          )}
                          {!showAmcColumn && typeof config.apis.actions?.amcCreate === 'function' && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.amc}
                              tone="success"
                              title="AMC"
                              onClick={() => navigate(`/main-portal/${config.state}/srt/amc?id=${encodeURIComponent(String(rowId))}`)}
                            />
                          )}
                          {typeof config.apis.actions?.billingDocument === 'function' && !hasBillingDocColumn && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.pdf}
                              tone="info"
                              title={billingBusyId === String(rowId) ? 'Opening Billing PDF...' : 'Billing PDF'}
                              disabled={billingBusyId === String(rowId)}
                              onClick={() => void handleBillingDocument(row, false)}
                            />
                          )}
                          {config.table?.allowDelete && (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.delete}
                              tone="danger"
                              title="Delete"
                              onClick={() => void handleDelete(row)}
                            />
                          )}
                          {renderExtraActions && renderExtraActions(row, loadData)}
                        </div>
                      </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
          );
        })()}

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

      {/* ── Technical Details Modal ── */}
      <Modal
        open={Boolean(viewRow)}
        onClose={() => setViewRow(null)}
        title={`${config.title} — Record Details`}
        subtitle={`${config.stateLabel} • ${config.category}`}
        maxWidth={840}
        footer={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {typeof config.apis.actions?.billingDocument === 'function' && viewRow?.id && (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  disabled={billingBusyId === String(viewRow.id)}
                  onClick={() => void handleBillingDocument(viewRow, false)}
                >
                  {billingBusyId === String(viewRow.id) ? 'Opening PDF...' : 'View Billing PDF'}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  disabled={billingBusyId === String(viewRow.id)}
                  onClick={() => void handleBillingDocument(viewRow, true)}
                >
                  Download PDF
                </button>
              </>
            )}
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setViewRow(null)}>
              Close
            </button>
          </div>
        }
      >
        {viewRow && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {viewRowLoading && (
              <div style={{ fontSize: 12, color: '#2559bf', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="ax-spinner" aria-hidden="true" /> Loading full record details...
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, background: 'var(--ax-surface-subtle, #f8fafc)', padding: 14, borderRadius: 8 }}>
              {Object.entries(viewRow).map(([k, v]) => {
                if (v !== null && typeof v === 'object') return null;
                if (/_url$/i.test(k) || /^(image[1-4]|photo|file)$/i.test(k)) return null;
                return (
                  <div key={k}>
                    <span style={{ fontSize: 11.5, color: '#64748b', textTransform: 'capitalize' }}>{k.replace(/_/g, ' ')}</span>
                    <div style={{ fontWeight: 600, color: '#0f172a', wordBreak: 'break-word' }}>
                      {v === null || v === undefined || v === ''
                        ? '—'
                        : k === 'module_serial_no' || k === 'panel_no' || k === 'loger_no'
                        ? formatSerialList(v)
                        : String(v)}
                    </div>
                  </div>
                );
              })}
              {viewRow.vendors?.name && (
                <div>
                  <span style={{ fontSize: 11.5, color: '#64748b', textTransform: 'capitalize' }}>Vendor</span>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{String(viewRow.vendors.name)}</div>
                </div>
              )}
              {viewRow.user?.name && (
                <div>
                  <span style={{ fontSize: 11.5, color: '#64748b', textTransform: 'capitalize' }}>Created By</span>
                  <div style={{ fontWeight: 600, color: '#0f172a' }}>{String(viewRow.user.name)}</div>
                </div>
              )}
            </div>

            {mediaEntries.length > 0 && (
              <div>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  Attached Documents & Photos
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {mediaEntries.map((m) => (
                    <div key={m.label} style={{ textAlign: 'center', minWidth: 84 }}>
                      <MediaFileThumbnail
                        url={m.url}
                        candidates={m.candidates}
                        alt={m.label}
                        title={m.label}
                        onClick={(resolvedUrl, title, cands) =>
                          setLightboxUrl({ url: resolvedUrl, title: title || m.label, candidates: cands })
                        }
                      />
                      <span style={{ fontSize: 11, color: '#64748b', marginTop: 4, display: 'block', textTransform: 'capitalize' }}>
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(viewRow._amcs) && viewRow._amcs.length > 0 && (
              <div>
                <h4 style={{ margin: '0 0 10px 0', fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  AMC History ({viewRow._amcs.length})
                </h4>
                <div style={{ display: 'grid', gap: 8 }}>
                  {viewRow._amcs.map((amc: any) => (
                    <div
                      key={amc.id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                        padding: '10px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13, color: '#0f172a' }}>AMC #{amc.amc}</strong>
                        <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>{amc.amc_date || '—'}</span>
                        {amc.amc_remark && (
                          <div style={{ fontSize: 12, color: '#334155', marginTop: 2 }}>{amc.amc_remark}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="ax-btn ax-btn--secondary ax-btn--xs"
                        onClick={() => {
                          setViewRow(null);
                          navigate(
                            `/main-portal/${config.state}/srt/${
                              config.key === 'bihar.srt.view' ? 'amc-form' : 'amc'
                            }?id=${encodeURIComponent(String(viewRow.id))}&amcId=${encodeURIComponent(String(amc.id))}`
                          );
                        }}
                      >
                        Edit AMC
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Serial Numbers Search Modal (View More) ── */}
      <Modal
        open={Boolean(serialModal)}
        onClose={() => {
          setSerialModal(null);
          setSerialSearch('');
        }}
        title={serialModal?.title || 'Module Serial Numbers'}
        subtitle={serialModal?.subtitle}
        maxWidth={640}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={() => {
              setSerialModal(null);
              setSerialSearch('');
            }}
          >
            Close
          </button>
        }
      >
        {serialModal && (() => {
          const q = serialSearch.trim().toLowerCase();
          const allItems = serialModal.serials.map((serial, idx) => ({ serial, index: idx + 1 }));
          const filteredItems = q
            ? allItems.filter((item) => item.serial.toLowerCase().includes(q) || String(item.index) === q)
            : allItems;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontSize: 11 }}>
                  {q ? `Showing ${filteredItems.length} of ${allItems.length}` : `${allItems.length} Serial Number(s)`}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 220px', maxWidth: 320 }}>
                  <input
                    type="text"
                    className="ax-input ax-input--sm"
                    value={serialSearch}
                    onChange={(e) => setSerialSearch(e.target.value)}
                    placeholder="Search serial no..."
                    aria-label="Search module serial number"
                    style={{ width: '100%', height: 32, fontSize: 12 }}
                  />
                  {serialSearch && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      onClick={() => setSerialSearch('')}
                      style={{ height: 32, padding: '0 8px' }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748b', padding: '12px 0' }}>
                  No serial matches <b>"{serialSearch}"</b>.
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 300, overflowY: 'auto' }}>
                  {filteredItems.map(({ serial, index }) => (
                    <span
                      key={`${index}-${serial}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontFamily: 'monospace',
                        fontSize: 12,
                        background: '#f8fafc',
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: '1px solid #cbd5e1',
                        color: '#0f172a',
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#2563eb' }}>#{index}</span>
                      <span>{serial}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* ── Lightbox Modal ── */}
      <MediaLightbox
        url={lightboxUrl?.url || null}
        title={lightboxUrl?.title || 'Document Inspection'}
        candidates={lightboxUrl?.candidates}
        onClose={() => setLightboxUrl(null)}
      />

      {/* ── Jammu SRT 70MW Row Modals (Dispatch / Excel Import / AMC) ── */}
      <JammuSrt70mwRowModals
        mode={jmSrtModal.mode}
        row={jmSrtModal.row}
        onClose={() => setJmSrtModal({ mode: null, row: null })}
        onUpdated={() => void loadData()}
      />
    </div>
  );
}

export default MainPortalTableTemplate;
