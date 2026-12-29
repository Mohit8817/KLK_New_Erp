import { V_PORTAL_API_BASE_URL } from '../../../V_Portal_APIS/vPortalEnv';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import { useEffect, useMemo, useRef, useState, useCallback, type CSSProperties, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  biharUlaSurveyService,
  type BiharUlaSurveyItem,
  type UlaSurveyKpis,
} from '../../bihar-services';
import {
  TableExportToolbar,
  SearchInput,
  Pagination,
  TableEmptyState,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';

const DASH = '—';

const DEFAULT_KPIS: UlaSurveyKpis = {
  total: 0,
  feasible: 0,
  not_feasible: 0,
  verified: 0,
  pending: 0,
  rejected: 0,
};

/* ───────── Shared icon constants (Kashmir pattern) ───────── */
const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const ICON_REFRESH = (
  <svg className="ax-btn__icon" {...ICON_PROPS}>
    <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
    <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 16, height: 16 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── KPI Card (Static / Non-clickable, matching View Bihar SRT Installation & SRT 200MW) ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'danger';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
  danger: { bg: 'rgba(239, 68, 68, 0.12)', fg: '#dc2626' },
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
  sub?: string;
}) {
  const t = TONE[tone];

  return (
    <div
      className="ax-card"
      style={{
        padding: '12px 14px',
        borderRadius: 10,
        minWidth: 0,
        cursor: 'default',
        border: '1px solid var(--ax-border, #e2e8f0)',
        background: 'var(--ax-surface, #ffffff)',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: 7,
            background: t.bg,
            color: t.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 14, height: 14, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--ax-text-muted)',
            letterSpacing: '0.04em',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={label}
        >
          {label}
        </span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: t.fg, marginTop: 2, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      {sub && (
        <div
          style={{
            fontSize: 11,
            color: 'var(--ax-text-muted)',
            marginTop: 2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={sub}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

/* ───────── Responsive page CSS (Exact View Bihar SRT Installation & SRT 200MW pattern) ───────── */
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

  .solar-erp-page img,
  .solar-erp-page .ax-card img {
    border-radius: 0 !important;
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

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }
  .solar-erp-page .ax-table th,
  .solar-erp-page .ax-table td {
    white-space: nowrap;
    vertical-align: middle;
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

  .solar-erp-page .srt-kpi-grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 14px;
    margin-top: 4px;
  }
  @media (max-width: 1400px) {
    .solar-erp-page .srt-kpi-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  @media (max-width: 960px) {
    .solar-erp-page .srt-kpi-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .solar-erp-page .srt-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 420px) {
    .solar-erp-page .srt-kpi-grid {
      grid-template-columns: 1fr;
    }
  }
`;

/* ───────── Overlay / Modal CSS (separated like Kashmir) ───────── */
const OVERLAY_CSS = `
  .ax-modal img { border-radius: 0 !important; }

  .ula-m-stage {
    position: relative; display: flex; overflow: auto;
    height: min(66vh, 600px); background: var(--ax-surface-subtle, #f1f5f9);
  }
  .ula-m-stage__msg {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px;
    font-size: 13px; color: var(--ax-text-muted, #64748b); text-align: center; padding: 16px;
  }
  .ula-m-zoom { display: inline-flex; align-items: center; gap: 8px; }
  .ula-m-zoom__val { min-width: 44px; text-align: center; font-size: 12px; color: var(--ax-text-muted, #64748b); }

  @media (max-width: 560px) {
    .ula-m-stage { height: 56vh; }
  }
`;

/* ───────── Shared style constants (Kashmir pattern) ───────── */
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

/* ───────── Reusable Modal Component (Kashmir pattern) ───────── */
function Modal({
  open,
  onClose,
  labelledBy,
  centered = true,
  dialogClass = '',
  dialogStyle,
  closeOnBackdrop = true,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  centered?: boolean;
  dialogClass?: string;
  dialogStyle?: CSSProperties;
  closeOnBackdrop?: boolean;
  children: ReactNode;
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
    <div
      className={`ax-modal${centered ? ' ax-modal--centered' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className="ax-modal__backdrop" onClick={() => closeOnBackdrop && onClose()} />
      <div
        ref={dialogRef}
        className={`ax-modal__dialog${dialogClass ? ' ' + dialogClass : ''}`}
        style={dialogStyle}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

/* ───────── Image Preview Modal with Zoom (Kashmir pattern) ───────── */
const ZOOM_STEPS = [1, 1.5, 2, 3];

function ImagePreviewModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const zoom = ZOOM_STEPS[zoomIdx];

  useEffect(() => {
    setZoomIdx(0);
    setStatus('loading');
  }, [url]);

  return (
    <Modal open onClose={onClose} labelledBy="ula-survey-preview-title" dialogClass="ax-modal__dialog--lg">
      <div className="ax-modal__header">
        <h2 className="ax-modal__title" id="ula-survey-preview-title">{title || 'Media Preview'}</h2>
        <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">{X_ICON}</button>
      </div>

      <div className="ax-modal__body" style={{ padding: 0 }}>
        <div className="ula-m-stage">
          {status === 'loading' && (
            <div className="ula-m-stage__msg"><span className="ax-spinner" /> Loading image…</div>
          )}
          {status === 'error' && (
            <div className="ula-m-stage__msg">Image could not be loaded. Try opening it in a new tab.</div>
          )}
          <img
            key={url}
            src={url}
            alt={title || 'Preview'}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            style={{
              display: status === 'ready' ? 'block' : 'none',
              margin: 'auto',
              borderRadius: 0,
              ...(zoom === 1
                ? { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }
                : { width: `${zoom * 100}%`, maxWidth: 'none', maxHeight: 'none', height: 'auto' }),
            }}
          />
        </div>
      </div>

      <div className="ax-modal__footer" style={{ justifyContent: 'space-between' }}>
        <div className="ula-m-zoom" role="group" aria-label="Zoom">
          <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.max(0, i - 1))} disabled={zoomIdx === 0} aria-label="Zoom out">−</button>
          <span className="ula-m-zoom__val">{Math.round(zoom * 100)}%</span>
          <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))} disabled={zoomIdx === ZOOM_STEPS.length - 1} aria-label="Zoom in">+</button>
        </div>
        <div className="ula-m-zoom">
          <a href={url} target="_blank" rel="noreferrer" className="ax-btn ax-btn--ghost">Open in new tab ↗</a>
          <button type="button" className="ax-btn ax-btn--primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

/* ───────── Image URL resolution ───────── */
const BACKEND_BASE = V_PORTAL_API_BASE_URL
  .replace(/\/api(\/.*)?$/i, '')
  .replace(/\/+$/, '');

const R2_BASE = ((import.meta.env.VITE_R2_PUBLIC_URL as string | undefined) ?? '').replace(/\/+$/, '');

function getSurveyImageCandidates(path?: string | null): string[] {
  if (!path || typeof path !== 'string') return [];
  const clean = path.trim();
  if (!clean) return [];

  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith('data:') || clean.startsWith('blob:')) {
    return [clean];
  }

  if (clean.startsWith('r2:')) {
    const key = clean.slice(3).replace(/^\/+/, '');
    const urls: string[] = [];
    if (R2_BASE) urls.push(`${R2_BASE}/${key}`);
    urls.push(`${BACKEND_BASE}/uploads/${key}`);
    return urls;
  }

  const normalized = clean.replace(/^\/+/, '');
  const filename = normalized.split('/').pop() || normalized;
  const candidates: string[] = [];

  if (normalized.startsWith('uploads/')) {
    candidates.push(`${BACKEND_BASE}/${normalized}`);
  } else if (normalized.startsWith('storage/')) {
    candidates.push(`${BACKEND_BASE}/${normalized}`);
  }

  candidates.push(`${BACKEND_BASE}/uploads/bihar/survey/ula/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/bihar/survey/${filename}`);
  candidates.push(`${BACKEND_BASE}/uploads/${filename}`);
  candidates.push(`${BACKEND_BASE}/${normalized}`);
  if (R2_BASE) {
    candidates.push(`${R2_BASE}/uploads/bihar/survey/ula/${filename}`);
    candidates.push(`${R2_BASE}/${filename}`);
  }

  return Array.from(new Set(candidates));
}

/* ───────── Survey Thumbnail (Kashmir pattern — size 34, zoom-in) ───────── */
function SurveyThumbnail({
  src,
  alt,
  onPreview,
  size = 34,
}: {
  src?: string | null;
  alt: string;
  onPreview: (url: string, title: string) => void;
  size?: number;
}) {
  const candidates = useMemo(() => getSurveyImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCandidateIdx(0);
    setFailed(false);
  }, [src]);

  if (!src || failed || candidateIdx >= candidates.length) {
    return <span style={{ color: 'var(--ax-text-muted)' }}>{DASH}</span>;
  }

  const currentUrl = candidates[candidateIdx];

  return (
    <img
      src={currentUrl}
      alt={alt}
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        borderRadius: 0,
        border: '1px solid var(--ax-border, #e2e8f0)',
        background: 'var(--ax-surface-subtle, #f8fafc)',
        cursor: 'zoom-in',
        display: 'block',
        margin: '0 auto',
        flexShrink: 0,
      }}
      onError={() => {
        if (candidateIdx + 1 < candidates.length) {
          setCandidateIdx((prev) => prev + 1);
        } else {
          setFailed(true);
        }
      }}
      onClick={() => onPreview(currentUrl, alt)}
      title="Click to preview"
    />
  );
}

/* ───────── Helpers ───────── */
const mono = { fontFamily: 'var(--ax-font-mono)', fontSize: '11px' } as const;
const yesNo = (v: unknown) => (v === 1 || v === '1' ? 'Yes' : 'No');

/* ───────── Main Component ───────── */
export function Bihar_Survey_ULA_ViewData() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<UlaSurveyKpis>(DEFAULT_KPIS);
  const [surveys, setSurveys] = useState<BiharUlaSurveyItem[]>([]);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  /* Feedback alert (Kashmir pattern — auto-dismiss) */
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    if (!feedbackMsg) return;
    const t = window.setTimeout(() => setFeedbackMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [feedbackMsg]);

  /* Column Visibility */
  const [hiddenCols] = useState<string[]>([]);
  const isVisible = (header: string) => !hiddenCols.includes(header);

  /* Load surveys from backend */
  const loadData = useCallback(async () => {
    setLoading(true);
    setFeedbackMsg(null);
    try {
      const resp = await biharUlaSurveyService.getViewSurveys();
      setSurveys(resp.surveys || []);
      setKpis(resp.kpis || DEFAULT_KPIS);
    } catch (err: any) {
      console.error('[Bihar ULA Survey] Failed to load surveys:', err);
      setFeedbackMsg({ type: 'danger', text: err?.message || 'Failed to load ULA survey records from server.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* Districts list for filter dropdown */
  const districts = useMemo(() => {
    const set = new Set<string>();
    surveys.forEach((s) => {
      if (s.district) set.add(String(s.district).trim());
    });
    return Array.from(set).sort();
  }, [surveys]);

  /* Filtered surveys (district + verify status + search) */
  const filteredSurveys = useMemo(() => {
    let list = surveys;

    if (districtFilter !== 'all') {
      list = list.filter((s) => String(s.district || '').toLowerCase() === districtFilter.toLowerCase());
    }

    if (statusFilter !== 'all') {
      list = list.filter((s) => {
        const v = Number(s.verify_status);
        if (statusFilter === 'approved') return v === 1;
        if (statusFilter === 'rejected') return v === 2;
        if (statusFilter === 'pending') return v !== 1 && v !== 2;
        return true;
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((item) =>
        Object.values(item).some((val) => {
          if (val === null || val === undefined) return false;
          if (typeof val === 'object') {
            return Object.values(val).some(
              (subVal) => subVal !== null && subVal !== undefined && String(subVal).toLowerCase().includes(q)
            );
          }
          return String(val).toLowerCase().includes(q);
        })
      );
    }

    return list;
  }, [surveys, search, districtFilter, statusFilter]);

  /* Pagination slice */
  const pagedSurveys = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSurveys.slice(start, start + pageSize);
  }, [filteredSurveys, currentPage, pageSize]);

  const hasFilters = search.trim() !== '' || districtFilter !== 'all' || statusFilter !== 'all';
  const resetFilters = () => {
    setSearch('');
    setDistrictFilter('all');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  /* Format date helper */
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return DASH;
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-GB');
    } catch {
      return dateStr;
    }
  };

  const getVerifierName = (r: BiharUlaSurveyItem) =>
    typeof r.verifier === 'object' && r.verifier?.name
      ? r.verifier.name
      : typeof r.verifier === 'string'
      ? r.verifier
      : '';

  /* Export column definitions */
  const exportCols: ExportColumn<BiharUlaSurveyItem>[] = useMemo(
    () => [
      { header: 'Survey Date', accessor: (r) => formatDate(r.survey_date || r.created_at) },
      { header: 'District', accessor: (r) => r.district ?? '' },
      { header: 'Block', accessor: (r) => r.block ?? '' },
      { header: 'Panchayat', accessor: (r) => r.panchayat ?? '' },
      { header: 'Village', accessor: (r) => r.village ?? '' },
      { header: 'Address', accessor: (r) => r.address ?? '' },
      { header: 'Consumer Name', accessor: (r) => r.consumer_name ?? '' },
      { header: 'Gender', accessor: (r) => r.gender ?? '' },
      { header: 'Contact No.', accessor: (r) => r.contact_no ?? '' },
      { header: 'Aadhaar No.', accessor: (r) => r.aadhar_no ?? '' },
      { header: 'CA No.', accessor: (r) => r.ca_number ?? '' },
      { header: 'Smart Meter', accessor: (r) => (r.smart_meter === 1 ? 'Yes' : 'No') },
      { header: 'Smart Meter No.', accessor: (r) => r.smart_meter_no ?? '' },
      { header: 'Meter Functional', accessor: (r) => (r.smart_meter_functional === 1 ? 'Yes' : 'No') },
      { header: 'Feasible', accessor: (r) => (r.feasible_status === 1 ? 'Feasible' : 'Not Feasible') },
      { header: 'Latitude', accessor: (r) => String(r.latitude ?? '') },
      { header: 'Longitude', accessor: (r) => String(r.longitude ?? '') },
      { header: 'Remarks', accessor: (r) => r.remarks ?? '' },
      { header: 'Status', accessor: (r) => (r.survey_status === 1 ? 'Complete' : 'Pending') },
      {
        header: 'Verification',
        accessor: (r) =>
          r.verify_status === 1 ? 'Approved' : r.verify_status === 2 ? 'Rejected' : 'Pending',
      },
      { header: 'Verify Remarks', accessor: (r) => r.verify_remarks ?? '' },
      { header: 'Verify By', accessor: (r) => getVerifierName(r) },
    ],
    []
  );

  const activeExportCols = useMemo(
    () => exportCols.filter((col) => !hiddenCols.includes(col.header ?? col.label ?? '')),
    [exportCols, hiddenCols]
  );

  const handleCopy = () => copyTableDataToClipboard(filteredSurveys, activeExportCols);
  const handleCsv = () => exportDataToCSV('Bihar_ULA_Surveys', filteredSurveys, activeExportCols);
  const handleExcel = () => exportDataToExcel('Bihar_ULA_Surveys', filteredSurveys, activeExportCols);
  const handlePdf = () => printTableData('Bihar ULA Survey Records', filteredSurveys, activeExportCols);

  const totalSurveys = kpis.total || surveys.length;
  const surveyCompleted = useMemo(
    () => surveys.filter((s) => Number(s.survey_status) === 1).length || kpis.feasible,
    [surveys, kpis]
  );
  const surveyPending = useMemo(
    () => surveys.filter((s) => !s.survey_status || Number(s.survey_status) === 0).length || kpis.not_feasible,
    [surveys, kpis]
  );
  const approvedCount = useMemo(
    () => (kpis.verified !== undefined ? kpis.verified : surveys.filter((s) => Number(s.verify_status) === 1).length),
    [surveys, kpis]
  );
  const rejectedCount = useMemo(
    () => (kpis.rejected !== undefined ? kpis.rejected : surveys.filter((s) => Number(s.verify_status) === 2).length),
    [surveys, kpis]
  );
  const verifyPendingCount = useMemo(
    () => (kpis.pending !== undefined ? kpis.pending : surveys.filter((s) => Number(s.verify_status) !== 1 && Number(s.verify_status) !== 2).length),
    [surveys, kpis]
  );

  const colCount =
    1 +
    ['Survey Date', 'District', 'Block', 'Panchayat', 'Village', 'Address', 'Consumer Name', 'Gender', 'Contact No.',
      'Aadhaar No.', 'CA No.', 'Smart Meter', 'Smart Meter No.', 'Meter Functional', 'Feasible', 'Latitude', 'Longitude',
      'Remarks', 'Status', 'Verification', 'Verify Remarks', 'Verify By'].filter(isVisible).length +
    3 + 1;

  const preview = (item: BiharUlaSurveyItem, url: string, label: string) =>
    setPreviewImage({ url, title: `${item.consumer_name || item.ca_number || ''} - ${label}` });

  const th = (key: string) =>
    isVisible(key) ? <th className="ax-table__th" scope="col">{key}</th> : null;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      {/* ── Page Head ── */}
      <PageHead
        title="Bihar ULA Survey Records"
        subtitle="ULA solar rooftop survey records and verification details"
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Bihar' },
          { label: 'Survey' },
          { label: 'ULA' },
          { label: 'Survey Records' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadData} disabled={loading}>
              <span className={loading ? 'ax-spinner' : ''}>{ICON_REFRESH}</span>
              <span className="ax-btn__label">Refresh</span>
            </button>
            <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => navigate('/v/bihar/ula-surveys/create')}>
              <span className="ax-btn__label">+ Add Survey</span>
            </button>
          </div>
        }
      />

      {/* ── Feedback Alert ── */}
      {feedbackMsg && (
        <div className={`ax-alert ax-alert--${feedbackMsg.type}`} style={{ marginBottom: 'var(--ax-space-4)' }} role="status">
          <div className="ax-alert__title">{feedbackMsg.type === 'success' ? 'Success' : 'Error'}</div>
          <div className="ax-alert__text">{feedbackMsg.text}</div>
        </div>
      )}

      {/* ── 6 KPI Stat Cards (matching Bihar SRT 200 MW Survey) ── */}
      <div className="srt-kpi-grid">
        <KpiCard
          tone="accent"
          label="Total Assigned"
          value={loading ? '…' : totalSurveys.toLocaleString('en-IN')}
          sub="Total assigned rooftop sites"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M8 9h8M8 13h8M8 17h5" />
            </svg>
          }
        />
        <KpiCard
          tone="emerald"
          label="Survey Completed"
          value={loading ? '…' : surveyCompleted.toLocaleString('en-IN')}
          sub="Survey work completed"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />
        <KpiCard
          tone="amber"
          label="Survey Pending"
          value={loading ? '…' : surveyPending.toLocaleString('en-IN')}
          sub="Awaiting site survey"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
        />
        <KpiCard
          tone="cyan"
          label="Approve Sites"
          value={loading ? '…' : approvedCount.toLocaleString('en-IN')}
          sub="Verified & approved"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
          }
        />
        <KpiCard
          tone="danger"
          label="Reject Sites"
          value={loading ? '…' : rejectedCount.toLocaleString('en-IN')}
          sub="Inspection rejected"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          }
        />
        <KpiCard
          tone="amber"
          label="Verify Pending"
          value={loading ? '…' : verifyPendingCount.toLocaleString('en-IN')}
          sub="Awaiting verification"
          icon={
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          }
        />
      </div>

      {/* ── Main Table Card (exact reference design) ── */}
      <section className="ax-card ax-col--12" role="region" aria-label="Bihar ULA Survey Records">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Bihar ULA Survey Records</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filteredSurveys.length}</span> of <span className="ax-num">{surveys.length}</span> records
              {' '}· Completed <b className="ax-num">{surveyCompleted}</b> / {totalSurveys} · Approved <b className="ax-num">{approvedCount}</b> · Pending Verify <b className="ax-num">{verifyPendingCount}</b> · Rejected <b className="ax-num">{rejectedCount}</b>
            </p>
          </div>

          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="ula_district_filter"
                className="ax-input ax-input--sm"
                style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by district"
              >
                <option value="all">All Districts</option>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                id="ula_status_filter"
                className="ax-input ax-input--sm"
                style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by verification status"
              >
                <option value="all">All Verification</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

                {hasFilters && (
                  <button
                    type="button"
                    className="ax-btn ax-btn--ghost ax-btn--sm"
                    onClick={resetFilters}
                    style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  >
                    Reset
                  </button>
                )}

                <SearchInput
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setCurrentPage(1);
                  }}
                  placeholder="Search consumer, district, CA…"
                  size="sm"
                  ariaLabel="Search survey records"
                />

                <TableExportToolbar
                  onCopy={handleCopy}
                  onExportCSV={handleCsv}
                  onExportExcel={handleExcel}
                  onExportPDF={handlePdf}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
              <caption className="ax-visually-hidden">Bihar ULA Survey Records</caption>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  {th('Survey Date')}
                  {th('District')}
                  {th('Block')}
                  {th('Panchayat')}
                  {th('Village')}
                  {th('Address')}
                  {th('Consumer Name')}
                  {th('Gender')}
                  {th('Contact No.')}
                  {th('Aadhaar No.')}
                  {th('CA No.')}
                  {th('Smart Meter')}
                  {th('Smart Meter No.')}
                  {th('Meter Functional')}
                  {th('Feasible')}
                  {th('Latitude')}
                  {th('Longitude')}
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Electricity Bill Photo</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Consent Form Photo</th>
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Aadhaar Card Photo</th>
                  {th('Remarks')}
                  {th('Status')}
                  {th('Verification')}
                  {th('Verify Remarks')}
                  {th('Verify By')}
                  <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading && (
                  <tr>
                    <td className="ax-table__td" colSpan={colCount} style={{ textAlign: 'center', padding: 32 }}>
                      <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading ULA survey records…
                    </td>
                  </tr>
                )}
                {!loading && filteredSurveys.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={colCount} style={{ padding: 0 }}>
                      <TableEmptyState
                        title={hasFilters ? 'No matching survey records' : 'No survey records found'}
                        message={
                          hasFilters
                            ? 'No survey records match your filters or search. Try clearing your query.'
                            : 'No ULA survey records available.'
                        }
                        query={search}
                        onClear={hasFilters ? resetFilters : undefined}
                        clearLabel="Clear filters"
                      />
                    </td>
                  </tr>
                )}
                {!loading &&
                  pagedSurveys.map((item, idx) => {
                    const srNo = (currentPage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={item.id || idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{srNo}</td>
                        {isVisible('Survey Date') && (
                          <td className="ax-table__td" style={mono}>{formatDate(item.survey_date || item.created_at)}</td>
                        )}
                        {isVisible('District') && <td className="ax-table__td" style={{ fontWeight: 600 }}>{item.district || DASH}</td>}
                        {isVisible('Block') && <td className="ax-table__td">{item.block || DASH}</td>}
                        {isVisible('Panchayat') && <td className="ax-table__td">{item.panchayat || DASH}</td>}
                        {isVisible('Village') && <td className="ax-table__td">{item.village || DASH}</td>}
                        {isVisible('Address') && <td className="ax-table__td">{item.address || DASH}</td>}
                        {isVisible('Consumer Name') && (
                          <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                            {item.consumer_name || DASH}
                          </td>
                        )}
                        {isVisible('Gender') && <td className="ax-table__td">{item.gender || DASH}</td>}
                        {isVisible('Contact No.') && <td className="ax-table__td" style={mono}>{item.contact_no || DASH}</td>}
                        {isVisible('Aadhaar No.') && <td className="ax-table__td" style={mono}>{item.aadhar_no || DASH}</td>}
                        {isVisible('CA No.') && (
                          <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                            {item.ca_number || DASH}
                          </td>
                        )}
                        {isVisible('Smart Meter') && <td className="ax-table__td">{yesNo(item.smart_meter)}</td>}
                        {isVisible('Smart Meter No.') && <td className="ax-table__td" style={mono}>{item.smart_meter_no || DASH}</td>}
                        {isVisible('Meter Functional') && <td className="ax-table__td">{yesNo(item.smart_meter_functional)}</td>}
                        {isVisible('Feasible') && (
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ${item.feasible_status === 1 ? 'ax-badge--success' : 'ax-badge--danger'}`}>
                              {item.feasible_status === 1 ? 'Feasible' : 'Not Feasible'}
                            </span>
                          </td>
                        )}
                        {isVisible('Latitude') && <td className="ax-table__td" style={mono}>{item.latitude ?? DASH}</td>}
                        {isVisible('Longitude') && <td className="ax-table__td" style={mono}>{item.longitude ?? DASH}</td>}

                        {/* Photos */}
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <SurveyThumbnail src={item.electricity_bill_photo} alt="Electricity Bill" onPreview={(url, t) => preview(item, url, t)} />
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <SurveyThumbnail src={item.consent_form_photo} alt="Consent Form" onPreview={(url, t) => preview(item, url, t)} />
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <SurveyThumbnail src={item.aadhar_card_photo} alt="Aadhaar Card" onPreview={(url, t) => preview(item, url, t)} />
                        </td>

                        {isVisible('Remarks') && <td className="ax-table__td">{item.remarks || DASH}</td>}

                        {isVisible('Status') && (
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ${item.survey_status === 1 ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                              {item.survey_status === 1 ? 'Complete' : 'Pending'}
                            </span>
                          </td>
                        )}

                        {isVisible('Verification') && (
                          <td className="ax-table__td">
                            <span
                              className={`ax-badge ax-badge--soft ${
                                item.verify_status === 1
                                  ? 'ax-badge--success'
                                  : item.verify_status === 2
                                  ? 'ax-badge--danger'
                                  : 'ax-badge--warning'
                              }`}
                            >
                              {item.verify_status === 1 ? 'Approved' : item.verify_status === 2 ? 'Rejected' : 'Pending'}
                            </span>
                          </td>
                        )}

                        {isVisible('Verify Remarks') && <td className="ax-table__td">{item.verify_remarks || DASH}</td>}
                        {isVisible('Verify By') && <td className="ax-table__td">{getVerifierName(item) || DASH}</td>}

                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {Number(item.verify_status ?? (item as any).survey_verify_status) === 1 ? (
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              disabled
                              title="Survey is approved and locked"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                cursor: 'not-allowed',
                                pointerEvents: 'auto',
                                opacity: 0.7,
                              }}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                width={12}
                                height={12}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <rect x="5" y="11" width="14" height="10" rx="2" />
                                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                              </svg>
                              Locked
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => navigate(`/v/bihar/ula-surveys/create?id=${item.id}`)}
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* ── Table Footer (Kashmir pattern — footerStyle) ── */}
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={filteredSurveys.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={(sz) => {
                  setPageSize(sz);
                  setCurrentPage(1);
                }}
                pageSizeOptions={[25, 50, 100, 200, 300]}
              />
            </div>
          </div>
        </section>

      {/* ── Image Preview Modal ── */}
      {previewImage && (
        <ImagePreviewModal
          url={previewImage.url}
          title={previewImage.title}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </div>
  );
}

export default Bihar_Survey_ULA_ViewData;