import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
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
  downloadUpAmcMediaFile,
  formatUpAmcStatusLabel,
  type UpSsl18wAmcReportRecord,
} from '../../up-services';

/* ───────── Responsive page CSS (Exact Assam SWP View Assign reference) ───────── */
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
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
  }

  .solar-erp-page .asw-bifurcation-row {
    display: flex; align-items: center; gap: 10px; margin-bottom: 16px; flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 7px 16px; border-radius: 9999px;
    font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1); background: var(--ax-surface, #ffffff); color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover { border-color: #2563eb; color: #2563eb; }
  .solar-erp-page .asw-pill-btn.active {
    background: #2563eb; color: #ffffff; border-color: #2563eb; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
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
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 200px; max-width: 240px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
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
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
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

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ───────── Modal Dialog Component (Assam pattern) ───────── */
function Modal({
  open, onClose, title, subtitle, children, footer, maxWidth = 640,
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

/* ───────── KPI Card Component (Assam pattern) ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({
  icon, tone, label, value, sub,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: number | string;
  sub: string;
}) {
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

/* ── Pill badges (Assam View Assign pattern) ── */
type BadgeTone = 'success' | 'danger' | 'warning' | 'info';

const BADGE_TONE: Record<BadgeTone, { color: string; bg: string; border: string }> = {
  success: { color: '#16a34a', bg: 'rgba(22, 163, 74, 0.1)', border: 'rgba(22, 163, 74, 0.25)' },
  danger: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.1)', border: 'rgba(220, 38, 38, 0.25)' },
  warning: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.25)' },
  info: { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.25)' },
};

function PillBadge({ tone, label }: { tone: BadgeTone; label: string }) {
  const b = BADGE_TONE[tone];
  return (
    <span
      className="ax-badge"
      style={{
        padding: '3px 8px', fontSize: 11, fontWeight: 700, color: b.color, background: b.bg,
        border: `1px solid ${b.border}`, borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 4,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: b.color }} />
      {label}
    </span>
  );
}

const verifyTone = (code: number): { tone: BadgeTone; label: string } => {
  if (code === 1) return { tone: 'success', label: 'Approved' };
  if (code === 2) return { tone: 'danger', label: 'Rejected' };
  return { tone: 'warning', label: 'Pending' };
};

function fmtDate(val?: string | null): string {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
}

/* ───────── Image helpers ───────── */
const hasMedia = (path?: string | null) =>
  !!path && path !== '—' && String(path).trim() !== '' && String(path).toLowerCase() !== 'null';

/* ── In-Row Media File Thumbnail Component ── */
function MediaThumb({
  path, label, onOpen,
}: {
  path?: string | null;
  label: string;
  onOpen: (url: string) => void;
}) {
  if (!hasMedia(path)) {
    return <span style={{ color: 'var(--ax-text-muted)', fontSize: 12 }}>—</span>;
  }
  const candidates = getUpAmcMediaCandidates(path as string, 'ssl18w');
  const url = candidates[0] || resolveUpAmcMediaUrl(path as string, 'ssl18w');
  const isPdf = /\.pdf($|\?)/i.test(path as string);

  return (
    <div
      onClick={(e) => {
        const activeSrc = e.currentTarget.querySelector('img')?.getAttribute('src');
        onOpen(activeSrc || url);
      }}
      title={`Click to view ${label}`}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 44, height: 44, borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc',
        cursor: 'pointer', overflow: 'hidden', position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)', transition: 'all 0.15s ease',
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
      {isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 18, height: 18 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : (
        <img
          src={url}
          alt={label}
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
      )}
    </div>
  );
}

/* ───────── Detail modal photo card ───────── */
function DetailPhotoCard({
  path, title, onOpen,
}: {
  path?: string | null;
  title: string;
  onOpen: (url: string) => void;
}) {
  const ok = hasMedia(path);
  const candidates = ok ? getUpAmcMediaCandidates(path as string, 'ssl18w') : [];
  const fullUrl = candidates[0] || (ok ? resolveUpAmcMediaUrl(path as string, 'ssl18w') : null);

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center', background: '#fff' }}>
      <div style={{ padding: '4px 6px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
        {title}
      </div>
      {fullUrl ? (
        <div
          onClick={(e) => {
            const activeSrc = e.currentTarget.querySelector('img')?.getAttribute('src');
            onOpen(activeSrc || fullUrl);
          }}
          style={{ padding: 6, cursor: 'pointer', background: '#f1f5f9', minHeight: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
        >
          <img
            src={fullUrl}
            alt={title}
            data-idx="0"
            style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 6 }}
            onError={(e) => {
              const el = e.currentTarget;
              const next = Number(el.getAttribute('data-idx') || '0') + 1;
              if (next < candidates.length) {
                el.setAttribute('data-idx', String(next));
                el.src = candidates[next];
                return;
              }
              el.style.display = 'none';
            }}
          />
          <div style={{ fontSize: 10, color: '#2563eb', marginTop: 4, fontWeight: 600 }}>Click to zoom ↗</div>
        </div>
      ) : (
        <div style={{ minHeight: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 12, background: '#f1f5f9' }}>
          No image uploaded
        </div>
      )}
    </div>
  );
}

export function UPSSL18WAMCVerifyAssignLight() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');
  const [pendingReports, setPendingReports] = useState<UpSsl18wAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpSsl18wAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Selected row modals
  const [selectedRowForDetails, setSelectedRowForDetails] = useState<UpSsl18wAmcReportRecord | null>(null);
  const [selectedRowForVerify, setSelectedRowForVerify] = useState<UpSsl18wAmcReportRecord | null>(null);
  const [verifyStatusAction, setVerifyStatusAction] = useState<1 | 2>(1);
  const [verifyRemarksInput, setVerifyRemarksInput] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Fetch View Installation API: GET /up/ssl18w/amc/view-installation
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upSsl18wAmcAdminService.getViewInstallation();
      setPendingReports(res.pending || []);
      setVerifiedReports(res.verified || []);
    } catch (err: any) {
      console.error('Failed to load UP SSL 18W AMC inspection records:', err);
      setErrorMsg(err?.message || 'Failed to fetch UP SSL 18W AMC inspection records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openVerify = (row: UpSsl18wAmcReportRecord) => {
    setSelectedRowForVerify(row);
    setVerifyStatusAction(1);
    setVerifyRemarksInput('');
    setErrorMsg('');
  };

  // Verify / Reject Action
  const handleVerifySubmit = async () => {
    if (!selectedRowForVerify) return;
    if (verifyStatusAction === 2 && !verifyRemarksInput.trim()) {
      setErrorMsg('Please enter verification remarks when rejecting a 18W light inspection.');
      return;
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await upSsl18wAmcAdminService.verifyStatus(
        selectedRowForVerify.id,
        verifyStatusAction,
        verifyRemarksInput.trim() || undefined
      );
      setSuccessMsg(
        res.message ||
          `Light ${selectedRowForVerify.id} (${selectedRowForVerify.pole_no || selectedRowForVerify.uid || ''}) ${
            verifyStatusAction === 1 ? 'Approved' : 'Rejected'
          } successfully!`
      );
      setSelectedRowForVerify(null);
      setVerifyRemarksInput('');
      await loadData();
    } catch (err: any) {
      console.error('Verification action error:', err);
      setErrorMsg(err?.message || 'Failed to submit verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Current active dataset
  const activeDataset = useMemo(
    () => (activeTab === 'pending' ? pendingReports : verifiedReports),
    [activeTab, pendingReports, verifiedReports]
  );

  // Distinct districts
  const districtList = useMemo(() => {
    const set = new Set<string>();
    activeDataset.forEach((r) => {
      if (r.district && r.district.trim()) set.add(r.district.trim());
    });
    return Array.from(set).sort();
  }, [activeDataset]);

  // Filtered list
  const filteredList = useMemo(() => {
    let list = activeDataset;
    if (districtFilter !== 'all') {
      list = list.filter((r) => (r.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r) => {
      const uid = (r.uid || '').toLowerCase();
      const benName = (r.beneficiary_name || '').toLowerCase();
      const benContact = String(r.beneficiary_contact || '').toLowerCase();
      const monthYr = (r.month_year || '').toLowerCase();
      const vendor = (r.vendor_name || r.vendors?.name || '').toLowerCase();
      const dist = (r.district || '').toLowerCase();
      const blk = (r.block || '').toLowerCase();
      const vil = (r.village || r.panchayat || r.site_name || '').toLowerCase();
      const pole = (r.pole_no || '').toLowerCase();
      const rem = (r.remark || r.remarks || '').toLowerCase();
      const verifyBy = String(r.verify_by ?? '').toLowerCase();
      const idStr = String(r.id);

      return (
        uid.includes(q) || benName.includes(q) || benContact.includes(q) || monthYr.includes(q) ||
        vendor.includes(q) || dist.includes(q) || blk.includes(q) || vil.includes(q) ||
        pole.includes(q) || rem.includes(q) || verifyBy.includes(q) || idStr.includes(q)
      );
    });
  }, [activeDataset, districtFilter, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Summary metrics
  const approvedCount = useMemo(() => verifiedReports.filter((r) => Number(r.verify_status) === 1).length, [verifiedReports]);
  const rejectedCount = useMemo(() => verifiedReports.filter((r) => Number(r.verify_status) === 2).length, [verifiedReports]);
  const pendingCount = pendingReports.length;
  const installedCount = pendingReports.length + verifiedReports.length;
  const totalSiteCount = installedCount;

  // Export columns
  const exportCols: ExportColumn<UpSsl18wAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpSsl18wAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx?: number) => (idx !== undefined ? String(idx + 1) : '') },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type ?? r.amc_status, 'Monthly') },
      { header: 'Months', accessor: (r) => r.month_year || (r.month && r.year ? `${r.month}-${r.year}` : '—') },
      { header: 'State', accessor: (r) => r.state || 'up' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Block', accessor: (r) => r.block || '—' },
      { header: 'Village', accessor: (r) => r.village || r.panchayat || r.site_name || '—' },
      { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || '—' },
      { header: 'Beneficiary Contact', accessor: (r) => r.beneficiary_contact || '—' },
      { header: 'Latitude', accessor: (r) => String(r.latitude || '—') },
      { header: 'Longitude', accessor: (r) => String(r.longitude || '—') },
      { header: 'Remarks', accessor: (r) => r.remark || r.remarks || '—' },
      { header: 'AMC Date', accessor: (r) => ((r.date || r.amc_date) ? fmtDate(r.date || r.amc_date) : '—') },
      { header: 'AMC Image-1', accessor: (r) => { const s = r.image1 || r.amc_image_1 || r.light_image; return s ? resolveUpAmcMediaUrl(s, 'ssl18w') : '—'; } },
      { header: 'AMC Image-2', accessor: (r) => { const s = r.image2 || r.amc_image_2 || r.battery_image; return s ? resolveUpAmcMediaUrl(s, 'ssl18w') : '—'; } },
      { header: 'AMC Image-3', accessor: (r) => { const s = r.image3 || r.amc_image_3 || r.panel_image; return s ? resolveUpAmcMediaUrl(s, 'ssl18w') : '—'; } },
      { header: 'AMC Image-4', accessor: (r) => { const s = r.image4 || r.amc_image_4 || r.luminary_image; return s ? resolveUpAmcMediaUrl(s, 'ssl18w') : '—'; } },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name || r.vendors?.name || '—' },
      { header: 'AMC Status', accessor: (r) => formatUpAmcStatusLabel(r.amc_status ?? r.amc_type, '—') },
      {
        header: 'Verify Status',
        accessor: (r) => (Number(r.verify_status) === 1 ? 'Approved' : Number(r.verify_status) === 2 ? 'Rejected' : 'Pending'),
      },
    ];
    if (activeTab === 'approved_rejected') {
      base.push(
        { header: 'Verify By', accessor: (r) => String(r.verify_by ?? 'Admin') },
        { header: 'Verify Remarks', accessor: (r) => r.verify_remarks || r.remark || r.remarks || '—' }
      );
    }
    return base;
  }, [activeTab]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = activeTab === 'pending' ? 'UP_SSL18W_AMC_Pending_Verification' : 'UP_SSL18W_AMC_Verified_Reports';
  const fileTitle = activeTab === 'pending' ? 'UP SSL 18W AMC Verification Pending' : 'UP SSL 18W AMC Approved / Rejected Data';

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

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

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

  /* Details modal derived values */
  const dRow = selectedRowForDetails;
  const dStatus = dRow ? Number(dRow.verify_status) : 0;
  const dVerify = verifyTone(dStatus);
  const dLat = dRow?.latitude;
  const dLng = dRow?.longitude;
  const dHasGps = Boolean(dLat && dLng && String(dLat) !== '0.0' && String(dLng) !== '0.0');

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Completed UP SSL 18W AMC Lights"
        subtitle="Audit & Quality Verification for UP 18W Solar Street Light (SSL 18W) AMC Inspections"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'SSL 18W AMC', href: '/vendor-management/up/ssl18w/amc/view-assign-light' },
          { label: 'Verify Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={loadData}
              disabled={loading}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M23 4v6h-6" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Refresh
            </button>
            <Link
              to="/vendor-management/up/ssl18w/amc/view-assign-light"
              className="ax-btn ax-btn--primary ax-btn--sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              View Assign Lights
            </Link>
          </div>
        }
      />

      {/* ── Status Feedback Banners ── */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {/* ── Top 5 KPI Metric Cards ── */}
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
          label="Total 18W Lights"
          value={totalSiteCount}
          sub="18W Solar Street Light Assets"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Completed Submissions"
          value={installedCount}
          sub="Vendor AMC reports uploaded"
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
          sub="Requires rework / re-inspection"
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
          Verification Pending
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {pendingReports.length}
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
          Approved / Rejected SSL 18W Data
          <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
            {verifiedReports.length}
          </span>
        </button>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pending' ? 'UP SSL 18W AMC Pending Verification' : 'UP SSL 18W AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} light{filteredList.length === 1 ? '' : 's'} with maintenance inspection & photographic proof
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="ssl18w_verify_district_filter"
                  className="ax-input ax-input--sm"
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts</option>
                  {districtList.map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              )}

              {(searchQuery.trim() !== '' || districtFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
              <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search UID, pole, luminary, village..." size="sm" />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2250 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">Months</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Village</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Beneficiary Contact</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-1</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-2</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-3</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-4</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Verify Status</th>
                {activeTab === 'approved_rejected' && (
                  <>
                    <th className="ax-table__th">Verify By</th>
                    <th className="ax-table__th">Verify Remarks</th>
                  </>
                )}
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 21} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading UP SSL 18W AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 21} style={centerCell}>
                    <TableEmptyState
                      title="No verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpSsl18wAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
                  const vt = verifyTone(verifyStatus);
                  const isLocked = verifyStatus === 1 || verifyStatus === 2;
                  const lat = row.latitude;
                  const lng = row.longitude;
                  const hasGps = Boolean(lat && lng && String(lat) !== '0.0' && String(lng) !== '0.0');
                  const img1 = row.image1 || row.amc_image_1 || row.light_image;
                  const img2 = row.image2 || row.amc_image_2 || row.battery_image;
                  const img3 = row.image3 || row.amc_image_3 || row.panel_image;
                  const img4 = row.image4 || row.amc_image_4 || row.luminary_image;
                  const amcDateRaw = row.date || row.amc_date;

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">
                        <PillBadge tone="info" label={formatUpAmcStatusLabel(row.amc_type ?? row.amc_status, 'Monthly')} />
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {row.month_year || (row.month && row.year ? `${row.month}-${row.year}` : '—')}
                      </td>
                      <td className="ax-table__td">{row.state || 'up'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{row.district || '—'}</td>
                      <td className="ax-table__td">{row.block || '—'}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.village || row.panchayat || row.site_name || '—'}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.beneficiary_name || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.beneficiary_contact || '—'}</td>
                      <td className="ax-table__td">
                        {hasGps ? (
                          <a
                            href={`https://maps.google.com/?q=${lat},${lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12, textDecoration: 'none' }}
                            title="View GPS location in Google Maps"
                          >
                            {lat} ↗
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>{lat || '—'}</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {hasGps ? (
                          <a
                            href={`https://maps.google.com/?q=${lat},${lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12, textDecoration: 'none' }}
                            title="View GPS location in Google Maps"
                          >
                            {lng} ↗
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>{lng || '—'}</span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>
                        {row.remark || row.remarks || '—'}
                      </td>
                      <td className="ax-table__td">{amcDateRaw ? fmtDate(amcDateRaw) : '—'}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}><MediaThumb path={img1} label="AMC Image-1" onOpen={setLightboxUrl} /></td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}><MediaThumb path={img2} label="AMC Image-2" onOpen={setLightboxUrl} /></td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}><MediaThumb path={img3} label="AMC Image-3" onOpen={setLightboxUrl} /></td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}><MediaThumb path={img4} label="AMC Image-4" onOpen={setLightboxUrl} /></td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.vendor_name || row.vendors?.name || '—'}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <PillBadge tone="success" label={formatUpAmcStatusLabel(row.amc_status ?? row.amc_type, '—')} />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <PillBadge tone={vt.tone} label={vt.label} />
                      </td>

                      {activeTab === 'approved_rejected' && (
                        <>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{row.verify_by ?? 'Admin'}</td>
                          <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>
                            {row.verify_remarks || row.remark || row.remarks || '—'}
                          </td>
                        </>
                      )}

                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {!isLocked && (
                            <button
                              type="button"
                              className="ax-btn ax-btn--primary ax-btn--sm"
                              onClick={() => openVerify(row)}
                              style={{ fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                            >
                              Verify
                            </button>
                          )}

                          {isLocked && (
                            <button
                              type="button"
                              disabled
                              title="AMC audit already verified. Action is locked."
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                                background: '#f1f5f9', color: '#94a3b8', border: '1px solid #cbd5e1',
                                fontSize: 11, fontWeight: 600, cursor: 'not-allowed',
                              }}
                            >
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Locked
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedRowForDetails(row)}
                            style={{
                              padding: '4px 8px', borderRadius: 6, background: 'var(--ax-surface-subtle, #f1f5f9)',
                              border: '1px solid var(--ax-border, #cbd5e1)', color: 'var(--ax-text-strong)',
                              fontSize: 11, fontWeight: 600, cursor: 'pointer',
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

        {/* ── Table Footer & Left Pagination ── */}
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

      {/* ── Modal Dialog: AMC Light Details (Assam pattern) ── */}
      <Modal
        open={Boolean(dRow)}
        onClose={() => setSelectedRowForDetails(null)}
        title={`AMC Light Details: ${dRow?.pole_no || dRow?.uid || `#${dRow?.id ?? ''}`}`}
        subtitle={
          dRow
            ? `Batch ID #${dRow.id} • District: ${dRow.district || '—'} • Month: ${dRow.month_year || '—'}`
            : ''
        }
        maxWidth={880}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {dRow &&
                (dStatus === 1 || dStatus === 2 ? (
                  <button
                    type="button"
                    disabled
                    title="AMC audit already verified. Action is locked."
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 8px', borderRadius: 6,
                      background: '#f1f5f9', color: '#94a3b8', border: '1px solid #cbd5e1',
                      fontSize: 11, fontWeight: 600, cursor: 'not-allowed',
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    Locked
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    onClick={() => {
                      const r = dRow;
                      setSelectedRowForDetails(null);
                      openVerify(r);
                    }}
                    style={{ fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                  >
                    Verify
                  </button>
                ))}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={() => setSelectedRowForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        }
      >
        {dRow && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 8 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Vendor</span>
                <strong style={{ fontSize: 13 }}>{dRow.vendor_name || dRow.vendors?.name || 'N/A'}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>AMC Date</span>
                <strong style={{ fontSize: 13 }}>{(dRow.date || dRow.amc_date) ? fmtDate(dRow.date || dRow.amc_date) : '—'}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Verify Status</span>
                <PillBadge tone={dVerify.tone} label={dVerify.label} />
              </div>
            </div>

            <div style={{ overflowX: 'auto', marginBottom: 16 }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">AMC Type</th>
                    <th className="ax-table__th">Months</th>
                    <th className="ax-table__th">State</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Block</th>
                    <th className="ax-table__th">Village</th>
                    <th className="ax-table__th">UID</th>
                    <th className="ax-table__th">Pole No.</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="ax-table__td">{formatUpAmcStatusLabel(dRow.amc_type ?? dRow.amc_status, 'Monthly')}</td>
                    <td className="ax-table__td">{dRow.month_year || '—'}</td>
                    <td className="ax-table__td">{dRow.state || 'up'}</td>
                    <td className="ax-table__td" style={{ fontWeight: 600 }}>{dRow.district || '—'}</td>
                    <td className="ax-table__td">{dRow.block || '—'}</td>
                    <td className="ax-table__td">{dRow.village || dRow.panchayat || dRow.site_name || '—'}</td>
                    <td className="ax-table__td">{dRow.uid || '—'}</td>
                    <td className="ax-table__td">{dRow.pole_no || '—'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ overflowX: 'auto', marginBottom: 16 }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Beneficiary Name</th>
                    <th className="ax-table__th">Beneficiary Contact</th>
                    <th className="ax-table__th">GPS</th>
                    <th className="ax-table__th">Vendor Remarks</th>
                    <th className="ax-table__th">QA Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="ax-table__td" style={{ fontWeight: 600 }}>{dRow.beneficiary_name || '—'}</td>
                    <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{dRow.beneficiary_contact || '—'}</td>
                    <td className="ax-table__td">
                      {dHasGps ? (
                        <a
                          href={`https://maps.google.com/?q=${dLat},${dLng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}
                        >
                          {dLat}, {dLng} ↗
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="ax-table__td" style={{ whiteSpace: 'normal', maxWidth: 240 }}>{dRow.remark || dRow.remarks || '—'}</td>
                    <td className="ax-table__td" style={{ whiteSpace: 'normal', maxWidth: 240 }}>
                      {dRow.verify_remarks ? `${dRow.verify_remarks} (by ${dRow.verify_by || 'Admin'})` : '—'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <span style={{ fontSize: 11, color: '#64748b', display: 'block', marginBottom: 8 }}>AMC Inspection Photos</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                <DetailPhotoCard path={dRow.image1 || dRow.amc_image_1 || dRow.light_image} title="AMC Image-1" onOpen={setLightboxUrl} />
                <DetailPhotoCard path={dRow.image2 || dRow.amc_image_2 || dRow.battery_image} title="AMC Image-2" onOpen={setLightboxUrl} />
                <DetailPhotoCard path={dRow.image3 || dRow.amc_image_3 || dRow.panel_image} title="AMC Image-3" onOpen={setLightboxUrl} />
                <DetailPhotoCard path={dRow.image4 || dRow.amc_image_4 || dRow.luminary_image} title="AMC Image-4" onOpen={setLightboxUrl} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Modal Dialog: Verify AMC (Assam pattern) ── */}
      <Modal
        open={Boolean(selectedRowForVerify)}
        onClose={() => {
          if (!submittingAction) setSelectedRowForVerify(null);
        }}
        title={`Verify AMC Light: ${selectedRowForVerify?.pole_no || selectedRowForVerify?.uid || `#${selectedRowForVerify?.id ?? ''}`}`}
        subtitle={
          selectedRowForVerify
            ? `Batch ID #${selectedRowForVerify.id} • UID: ${selectedRowForVerify.uid || '—'} • District: ${selectedRowForVerify.district || '—'}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedRowForVerify(null)}
              disabled={submittingAction}
              style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleVerifySubmit}
              disabled={submittingAction}
              style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              {submittingAction ? 'Saving...' : 'Submit'}
            </button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerifySubmit();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6 }}>
              Verification Status <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <select
              value={verifyStatusAction}
              onChange={(e) => setVerifyStatusAction(Number(e.target.value) === 2 ? 2 : 1)}
              required
              className="ax-input"
              style={{ width: '100%', fontSize: 13 }}
            >
              <option value={1}>Approved (Valid Inspection)</option>
              <option value={2}>Rejected (Require Rework)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6 }}>
              Verification Remarks {verifyStatusAction === 2 && <span style={{ color: '#dc2626' }}>*</span>}
            </label>
            <textarea
              rows={3}
              value={verifyRemarksInput}
              onChange={(e) => setVerifyRemarksInput(e.target.value)}
              placeholder={verifyStatusAction === 2 ? 'Specify reason for rejection...' : 'Optional approval notes or observations...'}
              className="ax-input"
              style={{ width: '100%', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Document / File Lightbox Preview Modal ── */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff', borderRadius: 12, maxWidth: '90vw', maxHeight: '90vh', overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Inspection Image Preview</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => downloadUpAmcMediaFile(lightboxUrl, 'ssl18w_amc_photo')}
                  style={{
                    fontSize: 12, color: '#2563eb', fontWeight: 600, padding: '4px 10px', borderRadius: 6,
                    border: '1px solid #bfdbfe', background: '#eff6ff', cursor: 'pointer',
                  }}
                >
                  Download ⬇
                </button>
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12, color: '#2563eb', fontWeight: 600, textDecoration: 'none',
                    padding: '4px 10px', borderRadius: 6, border: '1px solid #bfdbfe', background: '#eff6ff',
                  }}
                >
                  Open Original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#64748b', lineHeight: 1 }}
                >
                  ✕
                </button>
              </div>
            </div>
            <div
              style={{
                padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a',
                minWidth: 320, minHeight: 240, maxHeight: '80vh', overflow: 'auto',
              }}
            >
              {/\.pdf($|\?)/i.test(lightboxUrl) ? (
                <iframe
                  src={lightboxUrl}
                  title="PDF Preview"
                  style={{ width: '80vw', height: '75vh', border: 'none', borderRadius: 6, background: '#fff' }}
                />
              ) : (
                <img
                  src={lightboxUrl}
                  alt="Inspection Full Preview"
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

export default UPSSL18WAMCVerifyAssignLight;