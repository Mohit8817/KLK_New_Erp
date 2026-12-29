import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../shell/PageHead';
import { Pagination, usePagination, TableExportToolbar, type ExportColumn } from '../../common';
import { SearchInput } from '../../common/search/SearchInput';
import {
  exportRowsCSV,
  copyRowsToClipboard,
  exportRowsExcel,
  exportRowsPDF,
} from '../Vendor-Management/up/Installation/upInstallationShared';
import { ALL_COMPLAINT_MODULES, complaintPortalService, type ComplaintModuleConfig } from './shared';

const ApexChart = lazy(() => import('../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

const LIGHT_BLUE = '#2f7df2';
const LIGHT_GREEN = '#10b981';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_CYAN = '#06b6d4';

const cv = (n: string) =>
  typeof document !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue(n).trim()
    : '';
const num = (x: number) => x.toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

const useChartHeight = (desktop: number, mobile: number) => {
  const pick = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? mobile : desktop);
  const [h, setH] = useState(pick);
  useEffect(() => {
    const onResize = () => setH(pick());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [desktop, mobile]);
  return h;
};

const PAGE_CSS = `
  .cd-page .ax-page-head { margin-block-end: 12px; }
  .cd-page .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .cd-page .ax-dash-grid { margin-top: 0; }
  .cd-page .ax-card { min-width: 0; }
  .cd-page .ax-card__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .cd-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 0;
  }
  .cd-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: flex-end;
    gap: 8px;
  }
  .cd-page .ax-card__actions .ax-cluster {
    flex-wrap: wrap;
    min-width: 0;
    max-width: 100%;
    justify-content: flex-end;
  }
  .cd-page .cd-dir-select--state { width: 145px; height: 32px; font-size: var(--ax-text-xs); }
  .cd-page .cd-dir-select--cat { width: 155px; height: 32px; font-size: var(--ax-text-xs); }
  .cd-page .cd-dir-search { width: 210px; min-width: 0; }
  .cd-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .cd-page .ula-pagination-left {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin: 0;
    overflow-x: auto;
  }
  .cd-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }
  .cd-page .ax-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .cd-page .ax-table { min-width: 780px; }
  .cd-progress-track {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--ax-bg-subtle, rgba(148, 163, 184, 0.2));
    overflow: hidden;
  }
  .cd-progress-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.3s ease;
  }
  .cd-page .cd-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
  }
  .cd-page .cd-actions .ax-btn {
    min-height: 30px;
    padding-inline: 10px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }
  .cd-page .cd-actions .ax-btn .ax-btn__icon,
  .cd-page .cd-actions .ax-btn svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }
  .cd-page .cd-actions__dash {
    color: var(--ax-accent);
    border-color: color-mix(in oklab, var(--ax-accent) 28%, var(--ax-border));
    background: color-mix(in oklab, var(--ax-accent) 8%, var(--ax-bg-surface, #fff));
  }
  .cd-page .cd-actions__dash:hover {
    background: color-mix(in oklab, var(--ax-accent) 14%, var(--ax-bg-surface, #fff));
    border-color: var(--ax-accent);
  }
  .cd-page .cd-actions__view {
    color: var(--ax-text-strong);
    border-color: var(--ax-border);
    background: var(--ax-bg-surface, #fff);
  }
  .cd-page .cd-actions__view:hover {
    border-color: color-mix(in oklab, var(--ax-viz-cyan) 45%, var(--ax-border));
    color: var(--ax-viz-cyan);
    background: color-mix(in oklab, var(--ax-viz-cyan) 8%, var(--ax-bg-surface, #fff));
  }
  .cd-page .cd-dir-table .ax-table__th,
  .cd-page .cd-dir-table .ax-table__td {
    vertical-align: middle;
  }
  .cd-page .cd-dir-table .ax-table__th:first-child,
  .cd-page .cd-dir-table .ax-table__td:first-child {
    width: 64px;
    text-align: center;
  }
  @media (max-width: 1100px) {
    .cd-page .ax-col--8, .cd-page .ax-col--6, .cd-page .ax-col--4 { grid-column: span 12; }
    .cd-page .ax-col--3 { grid-column: span 6; }
  }
  @media (max-width: 760px) {
    .cd-page {
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
      padding: 10px 12px 18px !important;
    }
    .cd-page .ax-page-head { margin-block-end: 8px !important; }
    .cd-page .ax-page-head__row {
      gap: 8px !important;
      flex-direction: row !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
    }
    .cd-page .ax-page-head__title { font-size: 1.2rem !important; line-height: 1.22 !important; }
    .cd-page .ax-page-head__subtitle span { font-size: 12px !important; line-height: 1.35 !important; }
    .cd-page .ax-page-head__actions { width: auto !important; margin-left: auto !important; }
    .cd-page .ax-dash-grid { gap: 12px !important; }
    .cd-page .ax-card { border-radius: var(--ax-radius-lg, 12px) !important; }
    .cd-page .ax-welcome { padding: 0 !important; }
    .cd-page .ax-welcome__body {
      padding: 14px !important;
      gap: 12px !important;
      flex-direction: column !important;
      align-items: stretch !important;
    }
    .cd-page .ax-welcome__text { flex: 0 0 auto !important; gap: 5px !important; }
    .cd-page .ax-welcome__eyebrow { font-size: 10.5px !important; margin: 0 !important; }
    .cd-page .ax-welcome__title { font-size: 1.25rem !important; line-height: 1.2 !important; margin: 0 !important; }
    .cd-page .ax-welcome__lede { font-size: 12px !important; line-height: 1.45 !important; margin: 0 !important; }
    .cd-page .ax-welcome__stats {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important;
      width: 100% !important;
      margin: 0 !important;
    }
    .cd-page .ax-welcome__stat {
      background: var(--ax-surface-subtle, #f8fafc) !important;
      border: 1px solid var(--ax-border-subtle, #e2e8f0) !important;
      border-radius: 10px !important;
      padding: 10px 12px !important;
      min-width: 0 !important;
      gap: 2px !important;
    }
    .cd-page .ax-welcome__stat dt {
      font-size: 11px !important;
      font-weight: 600 !important;
      color: var(--ax-text-muted) !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
    .cd-page .ax-welcome__stat dd {
      font-size: 1.25rem !important;
      line-height: 1.15 !important;
      margin: 2px 0 0 !important;
    }
    .cd-page .ax-welcome__stat small { font-size: 10.5px !important; }
    .cd-page .ax-col--3 { grid-column: span 6 !important; }
    .cd-page .cd-kpi-body { padding: 11px 12px !important; gap: 6px !important; }
    .cd-page .cd-kpi-num { font-size: 1.22rem !important; }
    .cd-page .cd-kpi-sub { font-size: 10.5px !important; line-height: 1.3 !important; }
    .cd-page .ax-card__header {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      padding: 12px 14px 8px !important;
    }
    .cd-page .ax-card__body { padding: 0 14px 14px !important; }
    .cd-page .ax-card__title { font-size: var(--ax-text-md); line-height: var(--ax-leading-md); }
    .cd-page .ax-card__actions,
    .cd-page .ax-card__actions .ax-cluster {
      flex: 0 0 auto !important;
      width: 100%;
      margin-left: 0;
      justify-content: flex-start;
      gap: 8px;
    }
    .cd-page .cd-dir-filters {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .cd-page .cd-dir-select--state,
    .cd-page .cd-dir-select--cat {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      height: 34px !important;
    }
    .cd-page .cd-dir-search {
      grid-column: 1 / -1 !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .cd-page .cd-dir-filters .ax-export-toolbar,
    .cd-page .cd-dir-filters [class*="export-toolbar"] {
      grid-column: 1 / -1 !important;
      width: 100% !important;
      justify-content: flex-start !important;
    }
    .cd-page .ax-table th,
    .cd-page .ax-table td {
      font-size: 12px !important;
      padding: 8px 10px !important;
    }
    .cd-page .ax-export-toolbar__button {
      font-size: 11.5px;
      height: 30px;
      padding: 0 8px !important;
    }
  }
  @media (max-width: 350px) {
    .cd-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .cd-page .ax-col--3 { grid-column: span 12 !important; }
  }
`;

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_MODULES = svg(<><path d="M4 4h6v6h-6z" /><path d="M14 4h6v6h-6z" /><path d="M4 14h6v6h-6z" /><path d="M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /></>);
const I_ALERT = svg(<><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" /><path d="M12 17h.01" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_PLUS = svg(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
const I_EYE = svg(<><path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" /><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" /></>);
const I_LAYOUT = svg(<><path d="M4 4h6v8h-6z" /><path d="M14 4h6v5h-6z" /><path d="M14 13h6v7h-6z" /><path d="M4 16h6v4h-6z" /></>);
const I_REFRESH = svg(<><path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" /><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" /></>);

interface ModuleCountMapping {
  openKey: string;
  closeKey: string;
  userOpenKey?: string;
  userCloseKey?: string;
}

const MODULE_COUNT_KEYS: Record<string, ModuleCountMapping> = {
  'jammu.shl': { openKey: 'jammu_shl_com_open', closeKey: 'jammu_shl_com_close' },
  'jharkhand.shl': { openKey: 'jharkhand_shl_com_open', closeKey: 'jharkhand_shl_com_close' },
  'tripura.shl': { openKey: 'tripura_shl_com_open', closeKey: 'tripura_shl_com_close' },
  'himachal.shl': { openKey: 'himachal_shl_com_open', closeKey: 'himachal_shl_com_close' },
  'kashmir.swp': { openKey: 'kashmir_swp_com_open', closeKey: 'kashmir_swp_com_close' },
  'jammu.swp': { openKey: 'jammu_swp_com_open', closeKey: 'jammu_swp_com_close' },
  'karnataka.swp': { openKey: 'karnataka_swp_com_open', closeKey: 'karnataka_swp_com_close' },
  'bihar.ssl': { openKey: 'bihar_ssl_com_open', closeKey: 'bihar_ssl_com_close' },
  'up.ssl': { openKey: 'up_ssl_com_open', closeKey: 'up_ssl_com_close' },
  'jammu.ssl': { openKey: 'jammu_ssl_com_open', closeKey: 'jammu_ssl_com_close' },
  'himachal.ssl': { openKey: 'himachal_ssl_com_open', closeKey: 'himachal_ssl_com_close' },
  'bihar.srt': { openKey: 'bihar_srt_com_open', closeKey: 'bihar_srt_com_close' },
  'jammu.srt_70mw': { openKey: 'jammu_srt_com_open', closeKey: 'jammu_srt_com_close' },
  'up.power_pack': { openKey: 'up_powerpack_com_open', closeKey: 'up_powerpack_com_close' },
  'up.kusum_c': { openKey: 'up_kusumc_com_open', closeKey: 'up_kusumc_com_close' },
  'up.kusum_b': { openKey: 'up_kusumb_com_open', closeKey: 'up_kusumb_com_close' },
  'up.offgrid': { openKey: 'up_offgrid_com_open', closeKey: 'up_offgrid_com_close' },
  'up.ongrid': { openKey: 'up_ongrid_com_open', closeKey: 'up_ongrid_com_close' },
  'up.srlmsrt': {
    openKey: 'up_srlmsrt_com_open',
    closeKey: 'up_srlmsrt_com_close',
    userOpenKey: 'up_srlmsrt_user_com_open',
    userCloseKey: 'up_srlmsrt_user_com_close',
  },
  'up.resco': { openKey: 'up_resco_user_com_open', closeKey: 'up_resco_user_com_close' },
};

interface EnrichedComplaintModule {
  mod: ComplaintModuleConfig;
  open: number;
  closed: number;
  total: number;
  userOpen?: number;
  userClosed?: number;
}

const TONE = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet) 14%, transparent)', fg: 'var(--ax-viz-violet)' },
} as const;

function KpiCard({
  icon,
  tone,
  label,
  value,
  unit,
  sub,
  pct,
  active,
  onClick,
}: {
  icon: ReactNode;
  tone: keyof typeof TONE;
  label: string;
  value: string;
  unit?: string;
  sub: string;
  pct?: number;
  active?: boolean;
  onClick?: () => void;
}) {
  const t = TONE[tone];
  return (
    <div
      className={`ax-card ax-col--3 ${onClick ? 'ax-card--interactive' : ''}`}
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{
        borderRadius: 'var(--ax-radius-lg)',
        background: 'var(--ax-bg-surface)',
        cursor: onClick ? 'pointer' : undefined,
        borderColor: active ? t.fg : undefined,
        height: '100%',
      }}
    >
      <div className="cd-kpi-body" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ax-text-muted)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
          <span style={{ width: 30, height: 30, borderRadius: 'var(--ax-radius-md)', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
          </span>
        </div>
        <div>
          <div className="ax-num cd-kpi-num" style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.1, color: 'var(--ax-text-strong)' }}>
            {value} {unit && <small style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)' }}>{unit}</small>}
          </div>
          <div className="cd-kpi-sub" style={{ fontSize: '11.5px', color: 'var(--ax-text-muted)', marginTop: '4px', fontWeight: 500 }}>{sub}</div>
        </div>
        {typeof pct === 'number' && (
          <div className="cd-progress-track">
            <div className="cd-progress-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: t.fg }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function ComplaintsDashboard() {
  const chartH = useChartHeight(290, 235);
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardCounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await complaintPortalService.fetchMainDashboard();
      setCounts(res.counts);
    } catch (err: any) {
      setError(err?.message || 'Failed to load complaint dashboard counts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardCounts();
  }, [loadDashboardCounts]);

  const states = useMemo(
    () => Array.from(new Set(ALL_COMPLAINT_MODULES.map((m) => m.stateLabel))),
    []
  );

  const categories = useMemo(
    () => Array.from(new Set(ALL_COMPLAINT_MODULES.map((m) => m.categoryLabel))),
    []
  );

  const moduleRows = useMemo<EnrichedComplaintModule[]>(() => {
    return ALL_COMPLAINT_MODULES.map((mod) => {
      const keys = MODULE_COUNT_KEYS[mod.id];
      const open = keys ? (counts[keys.openKey] ?? 0) : 0;
      const closed = keys ? (counts[keys.closeKey] ?? 0) : 0;
      const userOpen = keys?.userOpenKey ? (counts[keys.userOpenKey] ?? 0) : undefined;
      const userClosed = keys?.userCloseKey ? (counts[keys.userCloseKey] ?? 0) : undefined;
      return {
        mod,
        open,
        closed,
        total: open + closed,
        userOpen,
        userClosed,
      };
    });
  }, [counts]);

  const filteredModules = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return moduleRows.filter(({ mod, open, total }) => {
      if (selectedState !== 'All' && mod.stateLabel !== selectedState) return false;
      if (selectedCategory !== 'All' && mod.categoryLabel !== selectedCategory) return false;
      if (statusFilter === 'open' && open === 0) return false;
      if (statusFilter === 'resolved' && (total === 0 || open > 0)) return false;
      if (!q) return true;
      return (
        mod.stateLabel.toLowerCase().includes(q) ||
        mod.categoryLabel.toLowerCase().includes(q) ||
        mod.id.toLowerCase().includes(q)
      );
    });
  }, [deferredQuery, moduleRows, selectedCategory, selectedState, statusFilter]);

  const { paged, curPage, pageSize, totalItems, setPage, setPageSize } = usePagination(
    filteredModules,
    { initialPageSize: 15 }
  );

  useEffect(() => {
    setPage(1);
  }, [selectedState, selectedCategory, statusFilter, query, setPage]);

  const overallTotals = useMemo(() => {
    return moduleRows.reduce(
      (acc, r) => {
        acc.open += r.open;
        acc.closed += r.closed;
        acc.total += r.total;
        return acc;
      },
      { open: 0, closed: 0, total: 0 }
    );
  }, [moduleRows]);

  const filteredTotals = useMemo(() => {
    return filteredModules.reduce(
      (acc, r) => {
        acc.open += r.open;
        acc.closed += r.closed;
        acc.total += r.total;
        return acc;
      },
      { open: 0, closed: 0, total: 0 }
    );
  }, [filteredModules]);

  const byState = useMemo(() => {
    const map = new Map<string, { state: string; modules: number; open: number; closed: number; total: number }>();
    moduleRows.forEach(({ mod, open, closed, total }) => {
      const entry = map.get(mod.stateLabel) || { state: mod.stateLabel, modules: 0, open: 0, closed: 0, total: 0 };
      entry.modules += 1;
      entry.open += open;
      entry.closed += closed;
      entry.total += total;
      map.set(mod.stateLabel, entry);
    });
    return [...map.values()].sort((a, b) => b.total - a.total || b.modules - a.modules);
  }, [moduleRows]);

  const byCategory = useMemo(() => {
    const map = new Map<string, { total: number; open: number; closed: number; modules: number }>();
    filteredModules.forEach(({ mod, open, closed, total }) => {
      const entry = map.get(mod.categoryLabel) || { total: 0, open: 0, closed: 0, modules: 0 };
      entry.open += open;
      entry.closed += closed;
      entry.total += total;
      entry.modules += 1;
      map.set(mod.categoryLabel, entry);
    });
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [filteredModules]);

  const hasActiveFilters = selectedState !== 'All' || selectedCategory !== 'All' || statusFilter !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setSelectedState('All');
    setSelectedCategory('All');
    setStatusFilter('all');
    setQuery('');
  };

  const exportCols: ExportColumn<EnrichedComplaintModule>[] = [
    { header: 'State', accessor: (r) => r.mod.stateLabel },
    { header: 'Category', accessor: (r) => r.mod.categoryLabel },
    { header: 'Module Key', accessor: (r) => r.mod.id },
    { header: 'Open', accessor: (r) => r.open },
    { header: 'Closed', accessor: (r) => r.closed },
    { header: 'Total', accessor: (r) => r.total },
    { header: 'Resolution %', accessor: (r) => `${pctOf(r.closed, r.total)}%` },
    { header: 'Dashboard Route', accessor: (r) => r.mod.routes.dashboard },
    { header: 'Add Route', accessor: (r) => r.mod.routes.add },
    { header: 'View Route', accessor: (r) => r.mod.routes.view },
  ];

  const stamp = new Date().toISOString().slice(0, 10);
  const overallResolution = pctOf(overallTotals.closed, overallTotals.total);
  const filteredResolution = pctOf(filteredTotals.closed, filteredTotals.total);

  return (
    <div className="solar-erp-page cd-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="Complaint Management Dashboard"
        breadcrumbs={[{ label: 'Complaints Desk', href: '/complaint-dashboard' }, { label: 'Dashboard' }]}
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Unified Complaints Desk · {states.length} States · {ALL_COMPLAINT_MODULES.length} Project Modules
          </span>
        }
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> {loading ? 'Syncing…' : `${states.length} States Live`}
            </span>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={loadDashboardCounts}
              disabled={loading}
            >
              {I_REFRESH} {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        }
      />

      {error && (
        <div
          className="ax-card"
          role="alert"
          style={{
            marginBottom: 12,
            padding: '10px 14px',
            borderRadius: 'var(--ax-radius-md)',
            borderLeft: '4px solid var(--ax-viz-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)' }}>
            Unable to fetch live dashboard counts: {error}
          </span>
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadDashboardCounts}>
            Retry
          </button>
        </div>
      )}

      <div className="ax-dash-grid">
        {/* 1 · EXECUTIVE HERO */}
        <section className="ax-card ax-welcome ax-col--12">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">KLK Solar ERP · Complaints Desk</p>
              <h2 className="ax-welcome__title">Complaints Management Desk</h2>
              <p className="ax-welcome__lede">
                Monitor breakdown tickets, vendor assignments, and closure approvals across{' '}
                <b>{states.length} States</b> and <b>{ALL_COMPLAINT_MODULES.length} Program Portals</b> from one centralized desk.
              </p>
            </div>
            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Tickets</dt>
                <dd className="ax-num">{loading ? '—' : num(overallTotals.total)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{states.length} States · {ALL_COMPLAINT_MODULES.length} Portals</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Open Tickets</dt>
                <dd className="ax-num">{loading ? '—' : num(overallTotals.open)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber)' }}>{pctOf(overallTotals.open, overallTotals.total)}% pending</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Closed Tickets</dt>
                <dd className="ax-num">{loading ? '—' : num(overallTotals.closed)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald)' }}>{overallResolution}% resolved</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Schemes Covered</dt>
                <dd className="ax-num">{categories.length}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-violet)' }}>SWP, SHL, SSL, SRT &amp; UP</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 2 · 4 SUMMARY KPI CARDS */}
        <KpiCard
          icon={I_MODULES}
          tone="accent"
          label={selectedState === 'All' ? 'Total Complaints' : `${selectedState} Complaints`}
          value={loading ? '—' : num(filteredTotals.total)}
          unit="Tickets"
          sub={`${filteredModules.length} of ${ALL_COMPLAINT_MODULES.length} modules`}
          pct={100}
          active={statusFilter === 'all' && !hasActiveFilters}
          onClick={resetFilters}
        />
        <KpiCard
          icon={I_ALERT}
          tone="amber"
          label="Open / Pending"
          value={loading ? '—' : num(filteredTotals.open)}
          unit="Open"
          sub={`${pctOf(filteredTotals.open, filteredTotals.total)}% awaiting resolution`}
          pct={pctOf(filteredTotals.open, filteredTotals.total)}
          active={statusFilter === 'open'}
          onClick={() => setStatusFilter(statusFilter === 'open' ? 'all' : 'open')}
        />
        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Closed / Resolved"
          value={loading ? '—' : num(filteredTotals.closed)}
          unit="Closed"
          sub={`${filteredResolution}% resolution rate`}
          pct={filteredResolution}
          active={statusFilter === 'resolved'}
          onClick={() => setStatusFilter(statusFilter === 'resolved' ? 'all' : 'resolved')}
        />
        <KpiCard
          icon={I_PIN}
          tone="cyan"
          label="States Covered"
          value={num(states.length)}
          unit="States"
          sub={selectedState === 'All' ? 'All states selected' : `Filtered: ${selectedState}`}
          pct={selectedState === 'All' ? 100 : Math.round((1 / states.length) * 100)}
        />

        {/* 3 · CHARTS ROW: STATE BAR (8) + CATEGORY DONUT (4) */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Coverage</span>
              <h2 className="ax-card__title">Complaints by State (Open vs Closed)</h2>
              <p className="ax-card__subtitle">Live open and closed ticket counts across all {states.length} states</p>
            </div>
            <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontSize: 11 }}>
              {num(overallTotals.total)} total tickets
            </span>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`state-${chartH}-${byState.map((s) => `${s.state}:${s.open}:${s.closed}`).join('|')}`}
                type="bar"
                height={chartH}
                legend="bottom"
                ariaLabel="Complaints by state"
                series={[
                  { name: 'Open', data: byState.map((s) => s.open) },
                  { name: 'Closed', data: byState.map((s) => s.closed) },
                ]}
                apex={{
                  colors: [cv('--ax-viz-amber') || LIGHT_AMBER, cv('--ax-viz-emerald') || LIGHT_GREEN],
                  plotOptions: { bar: { borderRadius: 4, columnWidth: '52%' } },
                  dataLabels: { enabled: false },
                  grid: { strokeDashArray: 4, yaxis: { lines: { show: true } }, xaxis: { lines: { show: false } } },
                  xaxis: { categories: byState.map((s) => s.state) },
                  tooltip: { y: { formatter: (v: number) => `${num(v)} tickets` } },
                }}
              />
            </Suspense>
          </div>
        </section>

        <section className="ax-card ax-card--chart ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Program Mix</span>
              <h2 className="ax-card__title">Complaints by Category</h2>
              <p className="ax-card__subtitle">Distribution across solar schemes</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {(() => {
              const positiveCategories = byCategory.filter(([, v]) => v.total > 0);
              if (positiveCategories.length === 0) {
                return (
                  <div
                    style={{
                      height: chartH,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--ax-text-muted)',
                      fontSize: 'var(--ax-text-sm)',
                      gap: 6,
                    }}
                  >
                    <strong style={{ color: 'var(--ax-text-strong)' }}>No Tickets Available</strong>
                    <span>No complaints match the current filters.</span>
                  </div>
                );
              }
              return (
                <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                  <ApexChart
                    key={`cat-${chartH}-${positiveCategories.map(([k, v]) => `${k}:${v.total}`).join('|')}`}
                    type="donut"
                    height={chartH}
                    legend="bottom"
                    ariaLabel="Complaints by Category"
                    series={positiveCategories.map(([, v]) => v.total)}
                    apex={{
                      labels: positiveCategories.map(([name]) => name),
                      colors: [
                        cv('--ax-accent') || LIGHT_BLUE,
                        cv('--ax-viz-emerald') || LIGHT_GREEN,
                        cv('--ax-viz-amber') || LIGHT_AMBER,
                        cv('--ax-viz-violet') || LIGHT_VIOLET,
                        cv('--ax-viz-cyan') || LIGHT_CYAN,
                        '#ec4899',
                        '#64748b',
                      ],
                      stroke: { width: 2, colors: [cv('--ax-surface-raised') || '#ffffff'] },
                      dataLabels: { enabled: false },
                      tooltip: {
                        y: { formatter: (v: number) => `${num(v)} tickets` },
                      },
                      legend: {
                        position: 'bottom',
                        fontSize: '12px',
                        itemMargin: { horizontal: 8, vertical: 4 },
                      },
                      plotOptions: {
                        pie: {
                          donut: {
                            size: '68%',
                            labels: {
                              show: true,
                              name: { show: true, offsetY: 18, fontSize: '12px' },
                              value: {
                                show: true,
                                offsetY: -14,
                                fontSize: '20px',
                                fontWeight: 800,
                                formatter: (v: string) => num(Number(v) || 0),
                              },
                              total: {
                                show: true,
                                label: 'Total Tickets',
                                formatter: () => num(filteredTotals.total),
                              },
                            },
                          },
                        },
                      },
                    }}
                  />
                </Suspense>
              );
            })()}
          </div>
        </section>

        {/* 4 · LEADERBOARD (4) + CATEGORY BREAKDOWN (8) */}
        <section className="ax-card ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Leaderboard</span>
              <h2 className="ax-card__title">States by Volume</h2>
              <p className="ax-card__subtitle">Click any state to filter dashboard</p>
            </div>
            {selectedState !== 'All' && (
              <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={() => setSelectedState('All')}>
                Reset
              </button>
            )}
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <ol className="ax-ranklist">
              {byState.map((s, idx) => {
                const isSelected = selectedState === s.state;
                return (
                  <li
                    key={s.state}
                    className={`ax-ranklist__item ax-ranklist__item--clickable${isSelected ? ' is-active' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedState(isSelected ? 'All' : s.state)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedState(isSelected ? 'All' : s.state);
                      }
                    }}
                  >
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">
                      {s.state}
                      <span className="ax-ranklist__meta">
                        {num(s.open)} open · {num(s.closed)} closed
                      </span>
                    </span>
                    <span className="ax-ranklist__value">{loading ? '—' : num(s.total)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(s.total, overallTotals.total)}%` }} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="ax-card ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Scheme Performance</span>
              <h2 className="ax-card__title">Category-wise Resolution Summary</h2>
              <p className="ax-card__subtitle">Open vs closed breakdown across solar schemes</p>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 520 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Scheme / Category</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Portals</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Open</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Closed</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Total</th>
                  <th className="ax-table__th" style={{ width: 160 }}>Resolution Rate</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map(([catName, stats]) => {
                  const resPct = pctOf(stats.closed, stats.total);
                  const isActiveCat = selectedCategory === catName;
                  return (
                    <tr
                      key={catName}
                      className="ax-table__row"
                      style={{ cursor: 'pointer', background: isActiveCat ? 'var(--ax-accent-wash)' : undefined }}
                      onClick={() => setSelectedCategory(isActiveCat ? 'All' : catName)}
                    >
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{catName}</td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'right' }}>{stats.modules}</td>
                      <td className="ax-table__td" style={{ textAlign: 'right' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--warning ax-num">{loading ? '—' : num(stats.open)}</span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'right' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--success ax-num">{loading ? '—' : num(stats.closed)}</span>
                      </td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'right', fontWeight: 700 }}>{loading ? '—' : num(stats.total)}</td>
                      <td className="ax-table__td">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="cd-progress-track" style={{ flex: 1 }}>
                            <div className="cd-progress-fill" style={{ width: `${resPct}%`, background: LIGHT_GREEN }} />
                          </div>
                          <span className="ax-num" style={{ fontSize: '11.5px', fontWeight: 600, minWidth: 40, textAlign: 'right' }}>{resPct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5 · FULL-WIDTH PORTAL DIRECTORY TABLE (12) */}
        <section className="ax-card ax-col--12">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Portal Directory</span>
              <h2 className="ax-card__title">All State &amp; Category Portals</h2>
              <p className="ax-card__subtitle">
                Showing <b className="ax-num">{filteredModules.length}</b> of <b className="ax-num">{ALL_COMPLAINT_MODULES.length}</b> modules
                {selectedState !== 'All' && ` · State: ${selectedState}`}
                {selectedCategory !== 'All' && ` · Scheme: ${selectedCategory}`}
                {statusFilter !== 'all' && ` · Filter: ${statusFilter === 'open' ? 'Has Open' : 'All Resolved'}`}
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster cd-dir-filters" style={{ gap: 'var(--ax-space-2)' }}>
                <select
                  className="ax-input ax-input--sm cd-dir-select--state"
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  aria-label="Filter by state"
                >
                  <option value="All">All States</option>
                  {states.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <select
                  className="ax-input ax-input--sm cd-dir-select--cat"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All Schemes</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {hasActiveFilters && (
                  <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={resetFilters}>
                    Reset
                  </button>
                )}
                <div className="cd-dir-search">
                  <SearchInput value={query} onChange={setQuery} placeholder="Search state or program…" size="sm" />
                </div>
                <TableExportToolbar
                  onCopy={() => copyRowsToClipboard(filteredModules, exportCols)}
                  onExportCSV={() => exportRowsCSV(filteredModules, exportCols, `Complaint_Portals_${stamp}`)}
                  onExportExcel={() => exportRowsExcel(filteredModules, exportCols, `Complaint_Portals_${stamp}`)}
                  onExportPDF={() => exportRowsPDF(filteredModules, exportCols, 'Complaint Portals Directory')}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap cd-dir-table">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">Category</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Open</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Closed</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Total</th>
                  <th className="ax-table__th" style={{ width: 160 }}>Resolution</th>
                  <th className="ax-table__th" style={{ width: 290, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="ax-table__td" style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--ax-text-muted)' }}>
                      No matching complaint portals found.{' '}
                      {hasActiveFilters && (
                        <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={resetFilters}>
                          Clear Filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  paged.map((row, idx) => {
                    const { mod, open, closed, total, userOpen, userClosed } = row;
                    const resPct = pctOf(closed, total);
                    return (
                      <tr key={mod.id} className="ax-table__row">
                        <td className="ax-table__td ax-num">{(curPage - 1) * pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{mod.stateLabel}</td>
                        <td className="ax-table__td">
                          <div style={{ fontWeight: 500 }}>{mod.categoryLabel}</div>
                          {userOpen !== undefined && userClosed !== undefined && (
                            <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)' }}>
                              My tickets: {num(userOpen)} open · {num(userClosed)} closed
                            </div>
                          )}
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'right' }}>
                          <span className="ax-badge ax-badge--soft ax-badge--warning ax-num">
                            {loading ? '—' : num(open)}
                          </span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'right' }}>
                          <span className="ax-badge ax-badge--soft ax-badge--success ax-num">
                            {loading ? '—' : num(closed)}
                          </span>
                        </td>
                        <td className="ax-table__td ax-num" style={{ textAlign: 'right', fontWeight: 700 }}>
                          {loading ? '—' : num(total)}
                        </td>
                        <td className="ax-table__td">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="cd-progress-track" style={{ flex: 1 }}>
                              <div className="cd-progress-fill" style={{ width: `${resPct}%`, background: LIGHT_GREEN }} />
                            </div>
                            <span className="ax-num" style={{ fontSize: '11px', fontWeight: 600, minWidth: 38, textAlign: 'right' }}>{resPct}%</span>
                          </div>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div className="cd-actions" role="group" aria-label={`${mod.stateLabel} ${mod.categoryLabel} actions`}>
                            <Link
                              to={mod.routes.dashboard}
                              className="ax-btn ax-btn--sm cd-actions__dash"
                              title="Open module dashboard"
                            >
                              <span className="ax-btn__icon">{I_LAYOUT}</span>
                              <span className="ax-btn__label">Dashboard</span>
                            </Link>
                            <Link
                              to={mod.routes.add}
                              className="ax-btn ax-btn--primary ax-btn--sm"
                              title="Add new complaint"
                            >
                              <span className="ax-btn__icon">{I_PLUS}</span>
                              <span className="ax-btn__label">Add</span>
                            </Link>
                            <Link
                              to={mod.routes.view}
                              className="ax-btn ax-btn--sm cd-actions__view"
                              title="View complaints"
                            >
                              <span className="ax-btn__icon">{I_EYE}</span>
                              <span className="ax-btn__label">View</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer" style={{ padding: 12 }}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={curPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[15, 25, 50]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ComplaintsDashboard;
