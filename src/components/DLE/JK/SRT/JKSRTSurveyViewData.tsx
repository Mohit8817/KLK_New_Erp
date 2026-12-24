import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useDeferredValue,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../shell/PageHead';
import { useFocusTrap } from '../../../../hooks/useFocusTrap';
import { TableExportToolbar, type ColumnDef } from '../../../../common/TableExportToolbar';
import { SearchInput } from '../../../../common/search/SearchInput';
import { Pagination } from '../../../../common/pagination/Pagination';
import {
  APPROVAL_APPROVED,
  APPROVAL_REJECTED,
  dleService,
  extractList,
} from '../../dle-services';
import {
  normalizeJkSrtRow,
  parseDMY,
  type JkSrtSurveyRow,
} from './jkSrtTypes';

/* ───────── Types ───────── */
type SortKey =
  | 'siteName'
  | 'department'
  | 'district'
  | 'region'
  | 'capacity'
  | 'surveyDate'
  | 'userName'
  | 'approval';

const DATE_KEYS = ['surveyDate'];
const DASH = '—';
const txt = (v: unknown) => (v === null || v === undefined || v === '' ? DASH : String(v));

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`ax-badge ax-badge--soft ax-badge--${tone}`}>{children}</span>
);

const ApprovalBadge = ({ value }: { value: string }) => {
  if (value === 'Approved') return <Badge tone="success">Approved</Badge>;
  if (value === 'Rejected') return <Badge tone="danger">Rejected</Badge>;
  return <Badge tone="warning">{value || 'Pending'}</Badge>;
};

/* ───────── Icons ───────── */
const svgIcon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 16, height: 16 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── KPI card ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'pink' | 'red';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet) 14%, transparent)', fg: 'var(--ax-viz-violet)' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink) 14%, transparent)', fg: 'var(--ax-viz-pink)' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red) 14%, transparent)', fg: 'var(--ax-viz-red)' },
};

function KpiCard({ icon, tone, label, value, sub }: { icon: ReactNode; tone: KpiTone; label: string; value: ReactNode; sub: string }) {
  const t = TONE[tone] || TONE.accent;
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

/* ───────── Modal (portal to <body>, focus trap, Esc to close) ───────── */
function Modal({
  open,
  onClose,
  labelledBy,
  dialogClass = '',
  dialogStyle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  dialogClass?: string;
  dialogStyle?: CSSProperties;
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
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={dialogRef} className={`ax-modal__dialog${dialogClass ? ' ' + dialogClass : ''}`} style={dialogStyle}>
        {children}
      </div>
    </div>,
    document.body
  );
}

/* ───────── Action dropdown (menu rendered in <body> so the table never clips it) ───────── */
const MENU_W = 190;

interface ActionItem {
  label: string;
  onClick: () => void;
  tone?: 'success' | 'danger';
  disabled?: boolean;
}

function RowActionDropdown({ items }: { items: ActionItem[] }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuH = items.length * 36 + 8;

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow < menuH + 8 && r.top > menuH + 8 ? r.top - menuH - 4 : r.bottom + 4;
    const left = Math.max(8, Math.min(r.right - MENU_W, window.innerWidth - MENU_W - 8));
    setPos({ top, left });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <>
      <button type="button" ref={btnRef} className="ax-btn ax-btn--secondary ax-btn--sm ula-action-btn" onClick={toggle} aria-haspopup="menu" aria-expanded={open}>
        <span>Action</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} aria-hidden="true">
          <path d="M6 9l6 6l6 -6" />
        </svg>
      </button>

      {open && pos &&
        createPortal(
          <div ref={menuRef} className="ula-menu" role="menu" style={{ top: pos.top, left: pos.left, width: MENU_W }}>
            {items.map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                className={`ula-menu__item${it.tone ? ` ula-menu__item--${it.tone}` : ''}`}
                onClick={() => {
                  setOpen(false);
                  it.onClick();
                }}
              >
                {it.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}

/* ───────── Overlay CSS (modals + dropdown; global because they render in <body>) ───────── */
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
  .ax-modal__dialog--sm { max-width: 480px; }
  .ax-modal__header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: space-between;
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b);
    transition: all 0.15s ease;
  }
  .ax-modal__close:hover { background: var(--ax-surface-hover, #e2e8f0); color: var(--ax-text-strong, #0f172a); }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    padding: 16px 24px;
    border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  }

  .ula-m-info {
    display: flex; flex-wrap: wrap; gap: 4px 16px; padding: 8px 12px; font-size: 12px;
    background: var(--ax-surface-subtle, #f8fafc); border: 1px solid var(--ax-border, #e2e8f0);
  }
  .ula-m-info span { color: var(--ax-text-muted, #64748b); }
  .ula-m-info b { color: var(--ax-text-strong, #0f172a); font-weight: 600; }

  .ula-action-btn {
    display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px;
    font-size: 12px; font-weight: 500; border-radius: 0; cursor: pointer;
  }
  .ula-menu {
    position: fixed; z-index: 99999; box-sizing: border-box;
    display: flex; flex-direction: column; padding: 4px 0; text-align: left;
    background: var(--ax-surface-solid, #ffffff); border: 1px solid var(--ax-border, #e2e8f0); border-radius: 0;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.14), 0 8px 10px -6px rgba(0, 0, 0, 0.08);
  }
  .ula-menu__item {
    display: block; width: 100%; box-sizing: border-box; margin: 0; padding: 8px 14px;
    font: inherit; font-size: 12px; font-weight: 500; text-align: left; text-decoration: none;
    color: var(--ax-text, #0f172a); background: transparent; border: 0; border-radius: 0; cursor: pointer;
  }
  .ula-menu__item:hover, .ula-menu__item:focus-visible { background: var(--ax-surface-subtle, #f1f5f9); outline: none; }
  .ula-menu__item:disabled { opacity: 0.5; cursor: not-allowed; }
  .ula-menu__item--success { color: var(--ax-viz-emerald, #059669); }
  .ula-menu__item--danger { color: var(--ax-viz-red, #dc2626); }
`;

/* ───────── Responsive page CSS ───────── */
const PAGE_CSS = `
  .solar-erp-page.ax-jk-srt-page { width: 100%; max-width: 100%; box-sizing: border-box; }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .jk-kpi-row {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px); margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 992px) { .solar-erp-page .jk-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 520px) { .solar-erp-page .jk-kpi-row { grid-template-columns: 1fr; } }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__subtitle { max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none; }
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
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }

  .solar-erp-page .jk-th-sort {
    display: inline-flex; align-items: center; gap: 4px; background: transparent; border: 0; padding: 0;
    font: inherit; color: inherit; cursor: pointer; text-transform: inherit; letter-spacing: inherit;
  }
  .solar-erp-page .jk-th-sort:hover { color: var(--ax-accent); }
  .solar-erp-page .jk-th-sort__arrow { font-size: 10px; opacity: 0.8; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }
  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; max-width: 100%; }
    .solar-erp-page .ax-card__title { font-family: var(--ax-font-display); font-size: var(--ax-text-md); line-height: var(--ax-leading-md); }
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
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
const selectStyle = { height: 32, fontSize: 'var(--ax-text-xs)' } as const;

/* ───────── Page ───────── */
export default function JKSRTSurveyViewData() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<JkSrtSurveyRow[]>(() => {
    const snap = dleService.peekJkSrtList();
    return snap?.data ? extractList(snap.data).map(normalizeJkSrtRow) : [];
  });
  const [report, setReport] = useState<Record<string, any> | null>(() => {
    const snap = dleService.peekJkSrtReport();
    return snap?.data ? (snap.data?.report ?? snap.data?.data ?? snap.data) : null;
  });

  const [loading, setLoading] = useState(!rows.length);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date>(new Date());

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [districtFilter, setDistrictFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('surveyDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set());

  const [modalRow, setModalRow] = useState<JkSrtSurveyRow | null>(null);
  const [modalType, setModalType] = useState<'approve' | 'reject' | null>(null);
  const [modalRemark, setModalRemark] = useState('');
  const [modalError, setModalError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    if (force || !dleService.peekJkSrtList()) setLoading(true);
    setError(null);
    try {
      const [listRes, repRes] = await Promise.all([
        dleService.getJkSrtList(signal, { force }),
        dleService.getJkSrtReport(signal, { force }).catch(() => null),
      ]);
      setRows(extractList(listRes).map(normalizeJkSrtRow));
      if (repRes) {
        setReport(repRes?.report ?? repRes?.data ?? repRes);
      }
      setUpdatedAt(new Date());
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === 'AbortError') return;
      setError(e instanceof Error ? e.message : 'Failed to load J&K SRT surveys.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const totals = useMemo(() => {
    const pendingCount = rows.filter((r) => r.approval === 'Pending').length;
    const approvedCount = rows.filter((r) => r.approval === 'Approved').length;
    const rejectedCount = rows.filter((r) => r.approval === 'Rejected').length;
    return {
      total: Number(report?.total ?? report?.total_surveys ?? rows.length),
      pending: Number(report?.pending ?? report?.pending_surveys ?? pendingCount),
      approved: Number(report?.approved ?? report?.approved_surveys ?? approvedCount),
      rejected: Number(report?.rejected ?? report?.rejected_surveys ?? rejectedCount),
    };
  }, [report, rows]);

  const pct = (n: number) => (totals.total > 0 ? Math.round((n / totals.total) * 100) : 0);

  const districts = useMemo(
    () => Array.from(new Set(rows.map((r) => r.district).filter(Boolean))).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (districtFilter && r.district !== districtFilter) return false;
      if (statusFilter && r.approval !== statusFilter) return false;
      if (!q) return true;
      return [r.id, r.siteId, r.siteName, r.department, r.district, r.region, r.userName, r.approval]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return [...list].sort((a, b) => {
      const av = String(a[sortKey] ?? '');
      const bv = String(b[sortKey] ?? '');
      const cmp = DATE_KEYS.includes(sortKey)
        ? parseDMY(av) - parseDMY(bv)
        : av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, deferredSearch, districtFilter, statusFilter, sortKey, sortDir]);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, districtFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const hasFilters = search.trim() !== '' || !!districtFilter || !!statusFilter;
  const resetFilters = () => {
    setSearch('');
    setDistrictFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir('asc');
    }
  };

  const openModal = (row: JkSrtSurveyRow, type: 'approve' | 'reject') => {
    setModalRow(row);
    setModalType(type);
    setModalRemark('');
    setModalError('');
  };

  const closeModal = useCallback(() => {
    setModalRow(null);
    setModalType(null);
    setModalRemark('');
    setModalError('');
  }, []);

  const submitApproval = async () => {
    if (!modalRow || !modalType) return;
    if (modalType === 'reject' && !modalRemark.trim()) {
      setModalError('Remarks are required when rejecting a survey.');
      return;
    }
    setBusyId(modalRow.id);
    setModalError('');
    try {
      await dleService.updateJkSrtApproval(
        {
          id: modalRow.id,
          approval_status: modalType === 'approve' ? APPROVAL_APPROVED : APPROVAL_REJECTED,
          remarks: modalRemark.trim(),
        },
        { method: 'POST', useIdPath: false }
      );
      closeModal();
      await load(undefined, true);
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Approval update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const columns: ColumnDef[] = [
    { key: 'siteName', label: 'Site / Building', visible: !hiddenCols.has('siteName') },
    { key: 'department', label: 'Department', visible: !hiddenCols.has('department') },
    { key: 'district', label: 'District', visible: !hiddenCols.has('district') },
    { key: 'region', label: 'Region', visible: !hiddenCols.has('region') },
    { key: 'capacity', label: 'Capacity', visible: !hiddenCols.has('capacity') },
    { key: 'surveyDate', label: 'Survey Date', visible: !hiddenCols.has('surveyDate') },
    { key: 'userName', label: 'DLE', visible: !hiddenCols.has('userName') },
    { key: 'photoCount', label: 'Photos', visible: !hiddenCols.has('photoCount') },
    { key: 'approval', label: 'Status', visible: !hiddenCols.has('approval') },
  ];

  const isVisible = (k: string) => !hiddenCols.has(k);
  const visibleCount = columns.filter((c) => c.visible).length + 2; // + "Sr. No." and "Action"

  const SortTh = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      className="ax-table__th"
      scope="col"
      aria-sort={sortKey === k ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button type="button" className="jk-th-sort" onClick={() => toggleSort(k)}>
        {label}
        <span className="jk-th-sort__arrow" aria-hidden="true">
          {sortKey === k ? (sortDir === 'asc' ? '▲' : '▼') : ''}
        </span>
      </button>
    </th>
  );

  const fmtTime = (d: Date) =>
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();

  return (
    <div className="solar-erp-page ax-jk-srt-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      {/* ── Page Head ── */}
      <PageHead
        title="J&K SRT Surveys"
        subtitle={`All Jammu & Kashmir Solar Rooftop surveys submitted through the DLE portal · Updated ${fmtTime(updatedAt)}`}
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Survey' },
          { label: 'View Surveys' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => load(undefined, true)} disabled={loading}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
                <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
              </svg>
              Refresh
            </button>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => navigate('/dle/jk/srt/assignments')}>
              Assign Sites
            </button>
            <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => navigate('/dle/jk/srt/create-survey')}>
              <span className="ax-btn__label">+ New SRT Survey</span>
            </button>
          </div>
        }
      />

      {error && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-4)' }} role="status">
          <div className="ax-alert__title">Error</div>
          <div className="ax-alert__text">{error}</div>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="jk-kpi-row">
        <KpiCard
          tone="accent"
          label="Total Surveys"
          value={totals.total.toLocaleString('en-IN')}
          sub="Across Jammu & Kashmir"
          icon={svgIcon(<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>)}
        />
        <KpiCard
          tone="amber"
          label="Pending"
          value={totals.pending.toLocaleString('en-IN')}
          sub={`${pct(totals.pending)}% awaiting review`}
          icon={svgIcon(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 15" /></>)}
        />
        <KpiCard
          tone="emerald"
          label="Approved"
          value={totals.approved.toLocaleString('en-IN')}
          sub={`${pct(totals.approved)}% of all surveys`}
          icon={svgIcon(<><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>)}
        />
        <KpiCard
          tone="red"
          label="Rejected"
          value={totals.rejected.toLocaleString('en-IN')}
          sub={`${pct(totals.rejected)}% need rework`}
          icon={svgIcon(<><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></>)}
        />
      </div>

      {/* ── Main Table Card ── */}
      <section className="ax-card ax-col--12" role="region" aria-label="J&K SRT survey records">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">SRT Survey Records</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{rows.length}</span> surveys
              {' '}· Approved <b className="ax-num">{totals.approved}</b> · Pending <b className="ax-num">{totals.pending}</b> · Rejected <b className="ax-num">{totals.rejected}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="jksrt_district_filter"
                className="ax-input ax-input--sm"
                style={{ ...selectStyle, width: 150 }}
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                aria-label="Filter by district"
              >
                <option value="">All Districts ({districts.length})</option>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              <select
                id="jksrt_status_filter"
                className="ax-input ax-input--sm"
                style={{ ...selectStyle, width: 130 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              {hasFilters && (
                <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={resetFilters} style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}>
                  Reset
                </button>
              )}

              <SearchInput value={search} onChange={setSearch} placeholder="Search site, DLE, district…" />

              <TableExportToolbar
                columns={columns}
                onToggleColumn={(key: string) =>
                  setHiddenCols((prev) => {
                    const next = new Set(prev);
                    if (next.has(key)) next.delete(key);
                    else next.add(key);
                    return next;
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1100 }}>
            <caption className="ax-visually-hidden">J&K SRT Surveys</caption>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                {isVisible('siteName') && <SortTh k="siteName" label="Site / Building" />}
                {isVisible('department') && <SortTh k="department" label="Department" />}
                {isVisible('district') && <SortTh k="district" label="District" />}
                {isVisible('region') && <SortTh k="region" label="Region" />}
                {isVisible('capacity') && <SortTh k="capacity" label="Capacity" />}
                {isVisible('surveyDate') && <SortTh k="surveyDate" label="Survey Date" />}
                {isVisible('userName') && <SortTh k="userName" label="DLE" />}
                {isVisible('photoCount') && <th className="ax-table__th" scope="col">Photos</th>}
                {isVisible('approval') && <SortTh k="approval" label="Status" />}
                <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading && !pageRows.length && (
                <tr>
                  <td className="ax-table__td" colSpan={visibleCount} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading J&K SRT surveys…
                  </td>
                </tr>
              )}
              {!loading && !pageRows.length && (
                <tr>
                  <td className="ax-table__td" colSpan={visibleCount} style={centerCell}>
                    <div style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>No surveys found</div>
                    <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 4 }}>
                      {hasFilters ? 'No records match your filters or search. Try clearing your query.' : 'No J&K SRT surveys have been submitted yet.'}
                    </div>
                    {hasFilters && (
                      <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ marginTop: 10 }} onClick={resetFilters}>
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
              {pageRows.map((r, i) => {
                const actions: ActionItem[] = [
                  {
                    label: 'View Details',
                    onClick: () => navigate(`/dle/jk/srt/view-survey/${r.id}`, { state: { row: r.raw } }),
                  },
                  { label: 'Download Photos ZIP', onClick: () => dleService.downloadJkSrtImagesZip(r.id) },
                ];
                if (r.approval !== 'Approved') {
                  actions.push({ label: 'Approve', tone: 'success', disabled: busyId === r.id, onClick: () => openModal(r, 'approve') });
                }
                if (r.approval !== 'Rejected') {
                  actions.push({ label: 'Reject', tone: 'danger', disabled: busyId === r.id, onClick: () => openModal(r, 'reject') });
                }

                return (
                  <tr key={r.id || i} className="ax-table__row">
                    <td className="ax-table__td ax-num">{(safePage - 1) * pageSize + i + 1}</td>
                    {isVisible('siteName') && (
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 700, color: 'var(--ax-accent)' }}>{txt(r.siteName)}</div>
                        {r.siteId && (
                          <div style={{ fontSize: 11, color: 'var(--ax-text-subtle)', fontFamily: 'var(--ax-font-mono)' }}>
                            {r.siteId}
                          </div>
                        )}
                      </td>
                    )}
                    {isVisible('department') && <td className="ax-table__td">{txt(r.department)}</td>}
                    {isVisible('district') && <td className="ax-table__td"><b>{txt(r.district)}</b></td>}
                    {isVisible('region') && <td className="ax-table__td">{txt(r.region)}</td>}
                    {isVisible('capacity') && (
                      <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono)', fontSize: 12 }}>{txt(r.capacity)}</td>
                    )}
                    {isVisible('surveyDate') && <td className="ax-table__td">{txt(r.surveyDate)}</td>}
                    {isVisible('userName') && (
                      <td className="ax-table__td">
                        <span style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{txt(r.userName)}</span>
                      </td>
                    )}
                    {isVisible('photoCount') && <td className="ax-table__td ax-num">{r.photoCount}</td>}
                    {isVisible('approval') && (
                      <td className="ax-table__td"><ApprovalBadge value={r.approval} /></td>
                    )}
                    <td className="ax-table__td" style={{ textAlign: 'center' }}>
                      <RowActionDropdown items={actions} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ── Footer / Pagination ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              page={safePage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={filtered.length}
              onPageChange={setPage}
              onPageSizeChange={(n: number) => {
                setPageSize(n);
                setPage(1);
              }}
            />
          </div>
        </div>
      </section>

      {/* ── Approve / Reject Modal ── */}
      <Modal open={!!modalRow && !!modalType} onClose={closeModal} labelledBy="jksrt-approval-title" dialogClass="ax-modal__dialog--sm">
        {modalRow && modalType && (
          <div>
            <div className="ax-modal__header">
              <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }} id="jksrt-approval-title">
                {modalType === 'approve' ? 'Approve J&K SRT Survey' : 'Reject J&K SRT Survey'}
              </h4>
              <button type="button" className="ax-modal__close" onClick={closeModal} aria-label="Close dialog">
                {X_ICON}
              </button>
            </div>
            <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="ula-m-info"><span>Site:</span> <b>{modalRow.siteName || modalRow.id}</b></div>
              <div className="ula-m-info"><span>District:</span> <b>{txt(modalRow.district)}</b></div>
              <div className="ula-m-info"><span>Current status:</span> <ApprovalBadge value={modalRow.approval} /></div>

              {modalError && (
                <div className="ax-alert ax-alert--danger" role="alert">
                  <div className="ax-alert__text">{modalError}</div>
                </div>
              )}

              <div>
                <label className="ax-label" htmlFor="jk-srt-modal-remark">
                  Remarks {modalType === 'reject' ? '*' : '(Optional)'}
                </label>
                <textarea
                  id="jk-srt-modal-remark"
                  className="ax-textarea"
                  rows={3}
                  placeholder={modalType === 'reject' ? 'Enter rejection reason…' : 'Optional approval remarks…'}
                  value={modalRemark}
                  onChange={(e) => setModalRemark(e.target.value)}
                />
              </div>
            </div>
            <div className="ax-modal__footer">
              <button type="button" className="ax-btn ax-btn--secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                type="button"
                className={`ax-btn ${modalType === 'approve' ? 'ax-btn--success' : 'ax-btn--danger'}`}
                disabled={busyId === modalRow.id}
                onClick={submitApproval}
              >
                {busyId === modalRow.id ? 'Updating…' : modalType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}