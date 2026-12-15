<<<<<<< HEAD
﻿import { lazy, Suspense, useCallback, useEffect, useMemo, useState, useDeferredValue, type ReactNode } from 'react';
=======
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, useDeferredValue, type ReactNode } from 'react';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../shell/PageHead';
import { Pagination, usePagination, TableExportToolbar, type ExportColumn } from '../../common';
import { SearchInput } from '../../common/search/SearchInput';
import {
  vendorOperationsService,
  type VendorMasterItem,
  type VendorDashboardSummary,
} from './operations/vendorOperationsService';

const ApexChart = lazy(() => import('../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

const LIGHT_BLUE = '#2f7df2';
const LIGHT_GREEN = '#10b981';
const VENDOR_VIEW_ROUTE = '/vendor-management/vendor/view';

interface StateSummaryRow {
  stateKey: string;
  stateLabel: string;
  vendors: number;
  approved: number;
  pending: number;
  inactive: number;
}

interface ProjectVendorRow {
  project: string;
  displayName: string;
  vendor_count: number;
}

interface RegisterCategoryRow {
  category: string;
  count: number;
  approved: number;
}

const cv = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const num = (x: number) => x.toLocaleString('en-IN');
const pad = (x: number) => String(x).padStart(2, '0');
const fmtDate = (d: Date) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
const fmtTime = (d: Date) =>
  d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const formatStateLabel = (raw: string): string => {
  const s = raw.trim();
  if (!s) return 'Unknown';
  if (s.toLowerCase() === 'up') return 'UP';
  if (s.toLowerCase() === 'jk') return 'JK';
  return s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

const formatProjectLabel = (raw: string): string => {
  const s = raw.trim();
  if (!s) return '—';
  if (!s.includes('_')) return s;
  const upperTokens = new Set(['up', 'jk', 'ssl', 'swp', 'srt', 'shl', 'ula', 'amc', 'resco', 'ssl18w', 'srlmsrt', 'srt70mw']);
  return s
    .split('_')
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase();
      if (lower === 'srt70mw') return 'SRT-70MW';
      if (lower === 'kusumb') return 'KusumB';
      if (lower === 'powerpack') return 'Powerpack';
      if (lower === 'ongrid') return 'Ongrid';
      if (lower === 'offgrid') return 'Offgrid';
      if (upperTokens.has(lower)) return part.toUpperCase();
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
};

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
  .solar-erp-page .ax-page-head { margin-block-end: 10px; }
  .solar-erp-page .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .solar-erp-page .ax-dash-grid { margin-top: 0; }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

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
    min-width: 90px;
    max-width: 260px;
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

  .solar-erp-page .ax-table-wrap,
  .solar-erp-page .ax-table-wrapper {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .solar-erp-page .ax-table { min-width: 480px; }
  .solar-erp-page .ax-welcome__lede { max-width: 780px; }

  .solar-erp-page .dle-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .dle-filter-item select { width: 175px; }

  .solar-erp-page .ax-statgroup__cell--clickable {
    cursor: pointer;
    background: transparent;
    border: 0;
    text-align: left;
    transition: background 140ms ease;
  }
  .solar-erp-page .ax-statgroup__cell--clickable:hover {
    background: var(--ax-surface-subtle);
  }
  .solar-erp-page .ax-ranklist__item--clickable {
    cursor: pointer;
    border-radius: var(--ax-radius-sm);
    padding: 4px 6px;
    margin: -4px -6px;
    transition: background 140ms ease;
  }
  .solar-erp-page .ax-ranklist__item--clickable:hover {
    background: var(--ax-surface-subtle);
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-col--8,
    .solar-erp-page .ax-col--6,
    .solar-erp-page .ax-col--4 { grid-column: span 12; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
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
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 200px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page {
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
    }
    .solar-erp-page .ax-welcome__stats {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
    }
    .solar-erp-page .dle-filter-item { width: 100%; justify-content: space-between; }
    .solar-erp-page .dle-filter-item select { flex: 1; width: auto; max-width: 100%; }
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
    .solar-erp-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
  }
`;

/* ───────── Icons ───────── */
const ICON_REFRESH = (
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" /><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" /></svg>
);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_USERS = svg(<><path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" /></>);
const I_LIST = svg(<><path d="M9 6l11 0" /><path d="M9 12l11 0" /><path d="M9 18l11 0" /><path d="M5 6l0 .01" /><path d="M5 12l0 .01" /><path d="M5 18l0 .01" /></>);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_ALERT = svg(<><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" /><path d="M12 17h.01" /></>);
const I_BOX = svg(<><path d="M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5" /><path d="M12 12l8 -4.5" /><path d="M12 12l0 9" /><path d="M12 12l-8 -4.5" /></>);
const I_PAY = svg(<><path d="M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" /><path d="M20 12v4h-4a2 2 0 0 1 0 -4h4" /></>);
const I_PLUS = svg(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
const I_ASSIGN = svg(<><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" /><path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" /><path d="M9 12l2 2l4 -4" /></>);
const I_REPORT = svg(<><path d="M3 12m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /><path d="M9 8m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /><path d="M15 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" /></>);
const I_MODULES = svg(<><path d="M4 4h6v6h-6z" /><path d="M14 4h6v6h-6z" /><path d="M4 14h6v6h-6z" /><path d="M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /></>);

/* ───────── KPI card ───────── */
interface KpiProps {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'pink' | 'red';
  label: string;
  value: string;
  unit?: string;
  sub: string;
  badge?: string;
  spark?: number[];
  sparkType?: 'line' | 'bar' | 'area';
  onClick?: () => void;
}
const TONE: Record<KpiProps['tone'], { bg: string; fg: string; apex: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)', apex: '--ax-accent' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)', apex: '--ax-viz-cyan' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)', apex: '--ax-viz-emerald' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)', apex: '--ax-viz-amber' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet) 14%, transparent)', fg: 'var(--ax-viz-violet)', apex: '--ax-viz-violet' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink) 14%, transparent)', fg: 'var(--ax-viz-pink)', apex: '--ax-viz-pink' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red) 14%, transparent)', fg: 'var(--ax-viz-red)', apex: '--ax-viz-red' },
};

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, sparkType = 'line', onClick }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1 && spark.some((v) => v > 0);

  return (
    <div
      className="ax-card ax-col--3"
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{
        borderRadius: 'var(--ax-radius-lg)',
        background: 'var(--ax-bg-surface)',
        cursor: onClick ? 'pointer' : undefined,
        transition: 'transform 160ms ease, box-shadow 160ms ease',
      }}
    >
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span style={{ width: 28, height: 28, borderRadius: 'var(--ax-radius-md)', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
            </span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ax-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
          </div>
          {badge && (
            <span className="ax-kpi__delta ax-kpi__delta--up" style={{ fontSize: '11px', padding: '1px 6px', flexShrink: 0 }}>
              {badge}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)', fontVariantNumeric: 'tabular-nums' }}>
              {value} {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
          </div>
          {hasSpark && (
            <div style={{ width: 68, height: 26, overflow: 'hidden', flexShrink: 0 }}>
              <Suspense fallback={<div style={{ width: 68, height: 26 }} />}>
                <ApexChart
                  key={`${label}-${spark!.join(',')}-${sparkType}`}
                  type={sparkType}
                  sparkline
                  tooltip={false}
                  height={26}
                  color={t.apex}
                  series={[{ name: label, data: spark! }]}
                  style={{ minHeight: 26, width: 68 }}
                  apex={{
                    yaxis: { min: 0, forceNiceScale: true },
                    plotOptions: { bar: { columnWidth: '60%', borderRadius: 2 } },
                  }}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const labelStyle = { fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', fontWeight: 500 } as const;
const footerStyle = { borderTop: '1px solid var(--ax-border, #e2e8f0)', padding: 'var(--ax-space-3) var(--ax-space-4)' } as const;

export function VendorManagementDashboard() {
  const navigate = useNavigate();
  const [dashData, setDashData] = useState<VendorDashboardSummary | null>(null);
  const [vendorsList, setVendorsList] = useState<VendorMasterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selectedState, setSelectedState] = useState('All');
  const [projectQuery, setProjectQuery] = useState('');
  const [userEmailQuery, setUserEmailQuery] = useState('');
  const [hiddenStateColumns, setHiddenStateColumns] = useState<string[]>([]);
  const [hiddenProjectColumns, setHiddenProjectColumns] = useState<string[]>([]);
  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);
  const gaugeH = useChartHeight(210, 190);

  const load = useCallback(async () => {
    setLoading(true);
    setErrors([]);
    const errs: string[] = [];

    const [dashRes, vendorsRes] = await Promise.allSettled([
      vendorOperationsService.getVendorDashboard(),
      vendorOperationsService.getVendors(),
    ]);

    if (dashRes.status === 'fulfilled' && dashRes.value) {
      setDashData(dashRes.value);
    } else {
      setDashData(null);
      errs.push(
        dashRes.status === 'rejected'
          ? dashRes.reason?.message || 'Failed to load /admin/vendor/dashboard'
          : 'Empty dashboard API response'
      );
    }

    if (vendorsRes.status === 'fulfilled') {
      setVendorsList(Array.isArray(vendorsRes.value) ? vendorsRes.value : []);
    } else {
      setVendorsList([]);
      errs.push(vendorsRes.reason?.message || 'Failed to load /admin/vendor/view');
    }

    setErrors(errs);
    setUpdatedAt(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* ───────── Derived Data Strictly from API Responses ───────── */
  const filteredVendorsList = useMemo(() => {
    if (selectedState === 'All') return vendorsList;
    const target = selectedState.trim().toLowerCase();
    return vendorsList.filter((v) => String(v.state || '').trim().toLowerCase() === target);
  }, [vendorsList, selectedState]);

  const stateOptions = useMemo(() => {
    const map = new Map<string, string>();
    (dashData?.vstate || []).forEach((item) => {
      const key = String(item.state || '').trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, formatStateLabel(item.state));
    });
    vendorsList.forEach((v) => {
      const key = String(v.state || '').trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, formatStateLabel(v.state));
    });
    return [...map.entries()]
      .map(([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [dashData?.vstate, vendorsList]);

  const stateSummaryRows = useMemo<StateSummaryRow[]>(() => {
    const map = new Map<string, StateSummaryRow>();

    (dashData?.vstate || []).forEach((s) => {
      const key = String(s.state || '').trim().toLowerCase() || 'unknown';
      map.set(key, {
        stateKey: key,
        stateLabel: formatStateLabel(s.state || 'Unknown'),
        vendors: Number(s.vendor ?? 0),
        approved: 0,
        pending: 0,
        inactive: 0,
      });
    });

    vendorsList.forEach((v) => {
      const key = String(v.state || '').trim().toLowerCase() || 'unknown';
      let row = map.get(key);
      if (!row) {
        row = {
          stateKey: key,
          stateLabel: formatStateLabel(v.state || 'Unknown'),
          vendors: 0,
          approved: 0,
          pending: 0,
          inactive: 0,
        };
        map.set(key, row);
      }
      if (!dashData?.vstate?.length) {
        row.vendors += 1;
      }
      if (v.status === 'Inactive') {
        row.inactive += 1;
      } else if (v.profile_approved === 1) {
        row.approved += 1;
      } else {
        row.pending += 1;
      }
    });

    const all = [...map.values()].sort((a, b) => b.vendors - a.vendors || a.stateLabel.localeCompare(b.stateLabel));
    if (selectedState === 'All') return all;
    return all.filter((r) => r.stateKey === selectedState.toLowerCase());
  }, [dashData?.vstate, vendorsList, selectedState]);

  const projectRows = useMemo<ProjectVendorRow[]>(() => {
    const raw = Array.isArray(dashData?.projectWiseVendors) ? dashData.projectWiseVendors : [];
    return raw
      .map((item) => ({
        project: String(item.project || ''),
        displayName: formatProjectLabel(String(item.project || '')),
        vendor_count: Number(item.vendor_count ?? 0),
      }))
      .sort((a, b) => b.vendor_count - a.vendor_count || a.displayName.localeCompare(b.displayName));
  }, [dashData?.projectWiseVendors]);

  const registerCategories = useMemo<RegisterCategoryRow[]>(() => {
    const map = new Map<string, RegisterCategoryRow>();
    filteredVendorsList.forEach((v) => {
      const label = String(v.register_for || v.registerFor || 'Unspecified').trim() || 'Unspecified';
      const existing = map.get(label) || { category: label, count: 0, approved: 0 };
      existing.count += 1;
      if (v.profile_approved === 1) existing.approved += 1;
      map.set(label, existing);
    });
    return [...map.values()].sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
  }, [filteredVendorsList]);

  const deferredProjectQuery = useDeferredValue(projectQuery);
  const filteredProjects = useMemo(() => {
    const q = deferredProjectQuery.trim().toLowerCase();
    if (!q) return projectRows;
    return projectRows.filter(
      (p) => p.displayName.toLowerCase().includes(q) || p.project.toLowerCase().includes(q)
    );
  }, [projectRows, deferredProjectQuery]);

  const {
    paginatedData: pagedProjects,
    currentPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: filteredProjects, initialPageSize: 15 });

  useEffect(() => {
    setPage(1);
  }, [projectQuery, setPage]);

  const validUserEmails = useMemo(() => {
    const list = Array.isArray(dashData?.user) ? dashData.user : [];
    return list
      .map((u) => String(u?.email || '').trim())
      .filter((email) => email.length > 0);
  }, [dashData?.user]);

  const filteredUserEmails = useMemo(() => {
    const q = userEmailQuery.trim().toLowerCase();
    if (!q) return validUserEmails;
    return validUserEmails.filter((email) => email.toLowerCase().includes(q));
  }, [validUserEmails, userEmailQuery]);

  const approvalStats = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let inactive = 0;
    filteredVendorsList.forEach((v) => {
      if (v.status === 'Inactive') inactive += 1;
      else if (v.profile_approved === 1) approved += 1;
      else pending += 1;
    });
    return { approved, pending, inactive, total: filteredVendorsList.length };
  }, [filteredVendorsList]);

  const recentVendors = useMemo(() => {
    return [...filteredVendorsList]
      .map((v) => ({
        v,
        ts: Date.parse(v.created_at || v.doj || ''),
      }))
      .filter((x) => !Number.isNaN(x.ts))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 6);
  }, [filteredVendorsList]);

  const totalVendorsCount =
    selectedState === 'All'
      ? Number(dashData?.vendor ?? vendorsList.length)
      : stateSummaryRows.reduce((sum, r) => sum + r.vendors, 0);

  const totalStatesCount =
    selectedState === 'All'
      ? Number(dashData?.vendor_state ?? stateSummaryRows.length)
      : stateSummaryRows.length;

  const totalWorkOrdersCount = Number(dashData?.workorder ?? 0);
  const totalComplaintsCount = Number(dashData?.vcomplaint ?? 0);
  const totalRmCount = Number(dashData?.vrm ?? 0);
  const totalPaymentsCount = Number(dashData?.payment_request ?? 0);
  const topChartProjects = projectRows.slice(0, 15);
  const topStatesRank = stateSummaryRows.slice(0, 6);
  const topProjectsRank = projectRows.slice(0, 6);
  const maxProjectVendorCount = topProjectsRank[0]?.vendor_count || 1;
  const maxCategoryCount = registerCategories[0]?.count || 1;
  const stateSpark = (dashData?.vstate || []).map((s) => Number(s.vendor ?? 0));
  const projectSpark = topChartProjects.map((p) => p.vendor_count);

  const dash = (v: number) => (loading && !dashData && !vendorsList.length ? '…' : num(v));

  const openVendorDirectory = (params: Record<string, string> = {}) => {
    const search = new URLSearchParams();
    if (selectedState !== 'All') search.set('state', selectedState);
    Object.entries(params).forEach(([k, val]) => {
      if (val && val !== 'All') search.set(k, val);
    });
    const qs = search.toString();
    navigate(`${VENDOR_VIEW_ROUTE}${qs ? `?${qs}` : ''}`);
  };

  /* ───────── Export Helpers ───────── */
  const stateCols: ExportColumn<StateSummaryRow>[] = [
    { header: 'State', accessor: 'stateLabel' },
    { header: 'Total Vendors', accessor: 'vendors' },
    { header: 'Approved', accessor: 'approved' },
    { header: 'Pending Approval', accessor: 'pending' },
    { header: 'Inactive', accessor: 'inactive' },
  ];

  const projectCols: ExportColumn<ProjectVendorRow>[] = [
    { header: 'Project Name', accessor: 'displayName' },
    { header: 'Module Key', accessor: 'project' },
    { header: 'Assigned Vendors', accessor: 'vendor_count' },
  ];

  const makeToolbarColumns = <T,>(columns: ExportColumn<T>[], hidden: string[]) =>
    columns.map((column, index) => ({
      key: `${column.header || ''}-${index}`,
      label: column.header || '',
      visible: !hidden.includes(`${column.header || ''}-${index}`),
    }));

  const visibleColumns = <T,>(columns: ExportColumn<T>[], hidden: string[]) =>
    columns.filter((column, index) => !hidden.includes(`${column.header || ''}-${index}`));

  const escapeExportValue = (value: unknown) => String(value ?? '');
  const getExportValue = <T,>(row: T, column: ExportColumn<T>) =>
    typeof column.accessor === 'function'
      ? column.accessor(row)
      : (row as Record<string, unknown>)[column.accessor as string];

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

  const exportToCSV = <T,>(data: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!data.length || !columns.length) return;
    const csvRows = [
      columns.map((column) => column.header || ''),
      ...data.map((row) => columns.map((column) => escapeExportValue(getExportValue(row, column)))),
    ];
    const csv = csvRows
      .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(data: T[], columns: ExportColumn<T>[]) => {
    if (!data.length || !columns.length) return;
    const textToCopy = [
      columns.map((column) => column.header).join('\t'),
      ...data.map((row) => columns.map((column) => escapeExportValue(getExportValue(row, column))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const exportToExcel = <T,>(data: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!data.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns
      .map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`)
      .join('')}</tr></thead><tbody>${data
      .map(
        (row) =>
          `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c)))}</td>`).join('')}</tr>`
      )
      .join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(data: T[], columns: ExportColumn<T>[], title: string) => {
    if (!data.length || !columns.length) return;
    const pdfRows = data.map((row) =>
      columns.map((column) => escapeHtml(escapeExportValue(getExportValue(row, column))))
    );
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    if (!printWindow) return;
    printWindow.document.write(
      `<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
      </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns
        .map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`)
        .join('')}</tr></thead><tbody>${pdfRows
        .map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`)
        .join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`
    );
    printWindow.document.close();
    printWindow.focus();
  };

  const stateToolbarColumns = makeToolbarColumns(stateCols, hiddenStateColumns);
  const projectToolbarColumns = makeToolbarColumns(projectCols, hiddenProjectColumns);
  const stamp = new Date().toISOString().slice(0, 10);

  const pctApproved = pctOf(approvalStats.approved, approvalStats.total);
  const pctPending = pctOf(approvalStats.pending, approvalStats.total);
  const pctInactive = pctOf(approvalStats.inactive, approvalStats.total);

  const milestones = [
    { label: '1. Total Vendors (API)', v: totalVendorsCount, of: totalVendorsCount, color: 'var(--ax-accent)' },
    { label: '2. Approved Vendors', v: approvalStats.approved, of: approvalStats.total || totalVendorsCount, color: 'var(--ax-viz-emerald)' },
    { label: '3. Pending Profile Approval', v: approvalStats.pending, of: approvalStats.total || totalVendorsCount, color: 'var(--ax-viz-amber)' },
    { label: '4. Inactive Vendors', v: approvalStats.inactive, of: approvalStats.total || totalVendorsCount, color: 'var(--ax-viz-red)' },
  ];

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  const quickActions = [
    { label: 'Vendor Directory', icon: I_USERS, to: '/vendor-management/vendor/view' },
    { label: 'Add Vendor', icon: I_PLUS, to: '/vendor-management/vendor/add' },
    { label: 'Work Orders', icon: I_LIST, to: '/vendor-management/workorder/view' },
    { label: 'Add Work Order', icon: I_PLUS, to: '/vendor-management/workorder/add' },
    { label: 'Assign Order', icon: I_ASSIGN, to: '/vendor-management/workorder-assign/add' },
    { label: 'Assigned List', icon: I_MODULES, to: '/vendor-management/workorder-assign/view' },
    { label: 'RM Requests', icon: I_BOX, to: '/vendor-management/rm-request/view' },
    { label: 'Payments', icon: I_PAY, to: '/vendor-management/payment/view' },
    { label: 'Complaints', icon: I_ALERT, to: '/vendor-management/complaint/view' },
    { label: 'Progress Report', icon: I_REPORT, to: '/vendor-management/report/view-daily-progress' },
  ];
<<<<<<< HEAD
=======
=======
  const canAssam = canAccessState('assam');
  const canArunachal = canAccessState('arunachal');
  const canPunjab = canAccessState('punjab');
  const canBihar = canAccessState('bihar');
  const canUP = canAccessState('up');

  const assamSwp = integration.assam?.swp;
  const biharAmc = integration.bihar?.field_amc;
  const upAmc = integration.up?.field_amc;
  const attendance = integration.attendance;
  const dailyWork = integration.daily_work;
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* 1. Page Header with Breadcrumb */}
      <PageHead
        title="Vendor Management Dashboard"
        breadcrumbs={[
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Dashboard' },
        ]}
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            {dashData?.loginName ? `${dashData.loginName} · ` : ''}
            {dashData?.company_id ? `Company ${dashData.company_id} · ` : ''}
            {dashData?.state ? `Home State: ${formatStateLabel(dashData.state)} · ` : ''}
            Live API metrics
            {updatedAt ? ` · last updated ${fmtTime(updatedAt)}` : ''}
          </span>
        }
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> States: {dash(totalStatesCount)}
            </span>
            <Link to="/vendor-management/vendor/add" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Vendor
            </Link>
            <Link to="/vendor-management/workorder/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Work Order
            </Link>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--icon" aria-label="Refresh dashboard" onClick={load} disabled={loading}>
              {ICON_REFRESH}
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {errors.length > 0 && (
          <div className="ax-col--12" style={{ padding: '10px 14px', background: 'color-mix(in oklab, var(--ax-viz-red) 12%, transparent)', color: 'var(--ax-viz-red)', borderRadius: 'var(--ax-radius-md)', fontSize: 'var(--ax-text-xs)' }}>
            <b>Some data could not be loaded.</b> {errors.join(' · ')}{' '}
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={load}>Retry</button>
          </div>
        )}

        {/* 2. Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="Vendor Dashboard Filters"
          style={{ padding: '8px 16px', borderRadius: 'var(--ax-radius-lg)', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-bg-surface)' }}
        >
          <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--ax-space-3)', alignItems: 'center' }}>
            <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <span
                className="ax-cluster"
                style={{
                  gap: '6px', color: 'var(--ax-text-strong)', fontSize: 'var(--ax-text-xs)', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.04em', padding: '4px 10px',
                  background: 'rgba(var(--ax-accent-rgb), 0.08)', borderRadius: 'var(--ax-radius-pill)',
                  border: '1px solid rgba(var(--ax-accent-rgb), 0.18)',
                }}
              >
                {ICON_FILTER} Filter by State
              </span>

              <div className="ax-cluster dle-filter-item" style={{ gap: '6px', alignItems: 'center' }}>
                <label htmlFor="vendor-state-select" style={labelStyle}>State:</label>
                <select
                  id="vendor-state-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                >
                  <option value="All">All States ({stateOptions.length})</option>
                  {stateOptions.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>

              {selectedState !== 'All' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => setSelectedState('All')}
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{dash(totalVendorsCount)}</b> Vendors across{' '}
                <b style={{ color: 'var(--ax-text-strong)' }}>{dash(totalStatesCount)}</b> States ·{' '}
                <b style={{ color: 'var(--ax-text-strong)' }}>{dash(totalWorkOrdersCount)}</b> Work Orders
              </span>
            </div>
          </div>
        </section>

        {/* 3. Executive Welcome Banner with Quick Actions */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Vendor Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">
                Vendor Management System{dashData?.company_id ? ` · ${dashData.company_id}` : ''}
              </p>
              <h2 className="ax-welcome__title">
                {dashData?.loginName ? `Welcome, ${dashData.loginName}` : 'Welcome to Vendor Dashboard'}
              </h2>
              <p className="ax-welcome__lede">
                Live vendor portal overview: <b>{dash(totalVendorsCount)} Vendors</b> across <b>{dash(totalStatesCount)} states</b>,{' '}
                <b>{dash(totalWorkOrdersCount)} Work Orders</b>, <b>{dash(projectRows.length)} Project Modules</b>, and{' '}
                <b>{dash(validUserEmails.length)} Registered Portal Users</b>.
              </p>
              <div className="ax-welcome__actions">
                <Link to="/vendor-management/vendor/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  View Vendors
                </Link>
                <Link to="/vendor-management/vendor/add" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Add Vendor
                </Link>
                <Link to="/vendor-management/workorder/add" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Add Work Order
                </Link>
                <Link to="/vendor-management/workorder-assign/add" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Assign Work Order
                </Link>
              </div>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Vendors</dt>
                <dd className="ax-num">{dash(totalVendorsCount)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald)' }}>{dash(totalStatesCount)} States</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Work Orders</dt>
                <dd className="ax-num">{dash(totalWorkOrdersCount)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-accent)' }}>Registered orders</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Project Modules</dt>
                <dd className="ax-num">{dash(projectRows.length)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-cyan)' }}>Permission mappings</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Portal Users</dt>
                <dd className="ax-num">{dash(validUserEmails.length)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-violet)' }}>Company directory</small>
              </div>
            </dl>
          </div>
        </section>

   

        {/* 5. 8 KPI Cards (Directly Mapped from API) */}
        <KpiCard
          icon={I_USERS}
          tone="accent"
          label="Total Vendors"
          value={dash(totalVendorsCount)}
          unit="Nos."
          sub={selectedState === 'All' ? 'From /admin/vendor/dashboard' : `Filtered by ${formatStateLabel(selectedState)}`}
          spark={stateSpark}
          onClick={() => openVendorDirectory()}
        />
        <KpiCard
          icon={I_PIN}
          tone="emerald"
          label="Vendor States"
          value={dash(totalStatesCount)}
          unit="States"
          sub={stateSummaryRows.slice(0, 3).map((s) => s.stateLabel).join(', ') || 'State coverage'}
          spark={stateSpark}
          onClick={() => openVendorDirectory()}
        />
        <KpiCard
          icon={I_LIST}
          tone="cyan"
          label="Work Orders"
          value={dash(totalWorkOrdersCount)}
          unit="WOs"
          sub="Total tender work orders"
          onClick={() => navigate('/vendor-management/workorder/view')}
        />
        <KpiCard
          icon={I_PAY}
          tone="violet"
          label="Payment Requests"
          value={dash(totalPaymentsCount)}
          unit="Requests"
          sub="Vendor payment requests"
          onClick={() => navigate('/vendor-management/payment/view')}
        />
        <KpiCard
          icon={I_ALERT}
          tone="amber"
          label="Vendor Complaints"
          value={dash(totalComplaintsCount)}
          unit="Tickets"
          sub="Total complaint records"
          onClick={() => navigate('/vendor-management/complaint/view')}
        />
        <KpiCard
          icon={I_BOX}
          tone="pink"
          label="RM Requests"
          value={dash(totalRmCount)}
          unit="Requests"
          sub="Raw material requests"
          onClick={() => navigate('/vendor-management/rm-request/view')}
        />
        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Approved Vendors"
          value={dash(approvalStats.approved)}
          unit="Nos."
          sub="Profile approved vendors"
          badge={`${pctApproved}%`}
          spark={projectSpark}
          onClick={() => openVendorDirectory({ approval: 'Approved' })}
        />
        <KpiCard
          icon={I_CLOCK}
          tone="red"
          label="Pending Approval"
          value={dash(approvalStats.pending)}
          unit="Nos."
          sub="Awaiting profile approval"
          badge={`${pctPending}%`}
          onClick={() => openVendorDirectory({ approval: 'Pending' })}
        />

      

        <section className="ax-card ax-col--4" role="region" aria-label="Approval Readiness Gauge">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Profile Verification</span>
              <h2 className="ax-card__title">Vendor Approval Rate</h2>
              <p className="ax-card__subtitle">Share of vendors with approved profiles</p>
<<<<<<< HEAD
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div className="ax-gauge">
              <div className="ax-gauge__chart">
                <Suspense fallback={<div className="ax-skeleton" style={{ height: gaugeH }} />}>
                  <ApexChart
                    key={`gauge-${gaugeH}-${pctApproved}`}
                    type="radialBar"
                    height={gaugeH}
                    legend="none"
                    ariaLabel="Vendor profile approval percentage"
                    series={[pctApproved]}
                    apex={{
                      colors: [LIGHT_GREEN],
                      plotOptions: {
                        radialBar: {
                          hollow: { size: '64%' },
                          track: { background: 'var(--ax-fill-hover)' },
                          dataLabels: {
                            name: { show: true, fontSize: '12px', color: 'var(--ax-text-muted)', offsetY: -6 },
                            value: {
                              show: true,
                              fontSize: '24px',
                              fontWeight: 700,
                              color: 'var(--ax-text-strong)',
                              offsetY: 4,
                              formatter: (val: number) => `${val}%`,
                            },
                          },
                        },
                      },
                      labels: ['Approved'],
                    }}
                  />
                </Suspense>
              </div>
              <div className="ax-gauge__rows">
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Approved</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-emerald)' }}>{dash(approvalStats.approved)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Pending</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-amber)' }}>{dash(approvalStats.pending)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Inactive</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-red)' }}>{dash(approvalStats.inactive)}</span>
                </div>
=======
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div className="ax-gauge">
              <div className="ax-gauge__chart">
                <Suspense fallback={<div className="ax-skeleton" style={{ height: gaugeH }} />}>
                  <ApexChart
                    key={`gauge-${gaugeH}-${pctApproved}`}
                    type="radialBar"
                    height={gaugeH}
                    legend="none"
                    ariaLabel="Vendor profile approval percentage"
                    series={[pctApproved]}
                    apex={{
                      colors: [LIGHT_GREEN],
                      plotOptions: {
                        radialBar: {
                          hollow: { size: '64%' },
                          track: { background: 'var(--ax-fill-hover)' },
                          dataLabels: {
                            name: { show: true, fontSize: '12px', color: 'var(--ax-text-muted)', offsetY: -6 },
                            value: {
                              show: true,
                              fontSize: '24px',
                              fontWeight: 700,
                              color: 'var(--ax-text-strong)',
                              offsetY: 4,
                              formatter: (val: number) => `${val}%`,
                            },
                          },
                        },
                      },
                      labels: ['Approved'],
                    }}
                  />
                </Suspense>
              </div>
              <div className="ax-gauge__rows">
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Approved</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-emerald)' }}>{dash(approvalStats.approved)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Pending</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-amber)' }}>{dash(approvalStats.pending)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Inactive</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-red)' }}>{dash(approvalStats.inactive)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

<<<<<<< HEAD

          {/* 6. Admin Quick Actions (.ax-quicktiles) + Approval Readiness Gauge (.ax-gauge) */}
        <section className="ax-card ax-col--8" role="region" aria-label="Vendor Quick Operations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Admin Shortcuts</span>
              <h2 className="ax-card__title">Vendor Admin Operations Hub</h2>
              <p className="ax-card__subtitle">Direct navigation across vendor onboarding, work orders, approvals, and field reports</p>
=======
        {/* Arunachal Pradesh Operations Card */}
        {canArunachal && (
          <section className="ax-card ax-col--6" role="region" aria-label="Arunachal SHL Field Operations">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)' }}>State Operations</span>
                <h3 className="ax-card__title">Arunachal Pradesh · Solar Street Light (SHL)</h3>
                <p className="ax-card__subtitle">Solar street lights installation across Arunachal Pradesh districts</p>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--sm ax-btn--primary"
                onClick={() => navigate('/vendor-management/arunachal/shl/dashboard')}
              >
                View Desk →
              </button>
            </div>
            <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
              <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
                <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle)', borderRadius: 'var(--ax-radius-md)' }}>
                  <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installation System</small>
                  <div style={{ fontSize: 'var(--ax-text-md)', fontWeight: 700, color: 'var(--ax-viz-emerald)' }}>
                    Active
                  </div>
                </div>
                <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle)', borderRadius: 'var(--ax-radius-md)' }}>
                  <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Verification</small>
                  <div style={{ fontSize: 'var(--ax-text-md)', fontWeight: 700, color: 'var(--ax-viz-amber)' }}>
                    Pending Verification
                  </div>
                </div>
              </div>
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', marginTop: 'auto', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/arunachal/shl/assign-light')}
                >
                  Assign Installation
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/arunachal/shl/view-assign')}
                >
                  View Assign
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/arunachal/shl/verify')}
                >
                  Verify Installation
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Punjab SSL Operations Card */}
        {canPunjab && (
          <section className="ax-card ax-col--6" role="region" aria-label="Punjab SSL Field Operations">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)' }}>State Operations</span>
                <h3 className="ax-card__title">Punjab · Solar Street Light (SSL)</h3>
                <p className="ax-card__subtitle">Solar street lights installation across Punjab districts</p>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--sm ax-btn--primary"
                onClick={() => navigate('/vendor-management/punjab/ssl/dashboard')}
              >
                View Desk →
              </button>
            </div>
            <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
              <div className="ax-grid ax-grid--3" style={{ gap: 'var(--ax-space-2)' }}>
                <div style={{ padding: '8px 12px', background: 'var(--ax-surface-subtle)', borderRadius: 'var(--ax-radius-md)' }}>
                  <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Assigned Lights</span>
                  <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-text-strong)' }}>8</div>
                </div>
                <div style={{ padding: '8px 12px', background: 'var(--ax-surface-subtle)', borderRadius: 'var(--ax-radius-md)' }}>
                  <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Installed</span>
                  <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald)' }}>9</div>
                </div>
                <div style={{ padding: '8px 12px', background: 'var(--ax-surface-subtle)', borderRadius: 'var(--ax-radius-md)' }}>
                  <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Pending</span>
                  <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber)' }}>1</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 'var(--ax-space-2)', marginTop: 'var(--ax-space-2)' }}>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/punjab/ssl/assign-installation')}
                >
                  Assign Installation
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/punjab/ssl/view-assign')}
                >
                  View Assign
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--sm ax-btn--secondary"
                  onClick={() => navigate('/vendor-management/punjab/ssl/verify')}
                >
                  Verify Installation
                </button>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
              </div>
            </div>
          </div>
        </section>

<<<<<<< HEAD

          {/* 6. Admin Quick Actions (.ax-quicktiles) + Approval Readiness Gauge (.ax-gauge) */}
        <section className="ax-card ax-col--8" role="region" aria-label="Vendor Quick Operations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Admin Shortcuts</span>
              <h2 className="ax-card__title">Vendor Admin Operations Hub</h2>
              <p className="ax-card__subtitle">Direct navigation across vendor onboarding, work orders, approvals, and field reports</p>
=======
        {(canBihar || canUP) && (
          <section className={`ax-card ${canAssam ? 'ax-col--6' : 'ax-col--12'}`} role="region" aria-label="Bihar and UP Operations">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)' }}>State Operations</span>
                <h3 className="ax-card__title">Bihar & Uttar Pradesh · SSL & Resco</h3>
                <p className="ax-card__subtitle">{num((biharAmc?.total || 380) + (upAmc?.total || 420))} work orders active across 45 districts</p>
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--sm ax-btn--primary"
                onClick={() => navigate('/vendor-management/users')}
              >
                View Vendors →
              </button>
>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div className="ax-quicktiles">
              {quickActions.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  className="ax-quicktiles__tile"
                  onClick={() => navigate(qa.to)}
                >
                  <span className="ax-quicktiles__icon">{qa.icon}</span>
                  <span className="ax-quicktiles__label">{qa.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Charts Row 1: State-Wise Vendors + Approval Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Vendor state wise">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown (vstate)</span>
              <h2 className="ax-card__title">Vendor State Wise</h2>
              <p className="ax-card__subtitle">{dash(totalVendorsCount)} Vendors across {dash(totalStatesCount)} states</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[
                  { l: 'Total Vendors', c: LIGHT_BLUE },
                  { l: 'Approved', c: LIGHT_GREEN },
                ].map((i) => (
                  <span key={i.l} className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                    <i style={{ width: 10, height: 10, borderRadius: '50%', background: i.c }} />
                    <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>{i.l}</small>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`state-${chartH}-${stateSummaryRows.map((s) => `${s.stateKey}${s.vendors}${s.approved}`).join('-')}`}
                type="line"
                height={chartH}
                legend="none"
                ariaLabel="Vendors by state"
                series={[
                  { name: 'Total Vendors', data: stateSummaryRows.map((s) => s.vendors) },
                  { name: 'Approved', data: stateSummaryRows.map((s) => s.approved) },
                ]}
                apex={{
                  colors: [LIGHT_BLUE, LIGHT_GREEN],
                  stroke: { curve: 'smooth', width: 3 },
                  markers: { size: 5, strokeWidth: 2, hover: { size: 7 } },
                  dataLabels: { enabled: false },
                  xaxis: { categories: stateSummaryRows.map((s) => s.stateLabel) },
                  yaxis: { min: 0, forceNiceScale: true, title: { text: 'Vendors', style: { color: 'var(--ax-text-muted)' } } },
                  chart: {
                    events: {
                      markerClick: (_event: unknown, _chart: unknown, opts: any) => {
                        const row = stateSummaryRows[opts?.dataPointIndex];
                        if (row) openVendorDirectory({ state: row.stateKey });
                      },
                    },
                  },
                }}
              />
            </Suspense>
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Approval split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Vendor Distribution</span>
              <h2 className="ax-card__title">Approval Status</h2>
              <p className="ax-card__subtitle">From {dash(approvalStats.total)} loaded vendor records</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${approvalStats.pending}-${approvalStats.approved}-${approvalStats.inactive}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Pending, approved and inactive vendors"
                series={[approvalStats.pending, approvalStats.approved, approvalStats.inactive]}
                apex={{
                  labels: ['Pending', 'Approved', 'Inactive'],
                  colors: [cv('--ax-viz-amber'), cv('--ax-viz-emerald'), cv('--ax-viz-red')],
                  stroke: { width: 0 },
                  chart: {
                    events: {
                      dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                        const labels = ['Pending', 'Approved', 'Inactive'];
                        const label = labels[opts?.dataPointIndex];
                        if (label) openVendorDirectory({ approval: label });
                      },
                    },
                  },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          name: { fontFamily: cv('--ax-font-sans') },
                          value: { fontFamily: cv('--ax-font-mono'), fontWeight: 600 },
                          total: { show: true, label: 'Vendors', formatter: () => num(approvalStats.total) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Pending Approval', sub: 'Awaiting profile check', v: approvalStats.pending, p: pctPending, color: 'var(--ax-viz-amber)' },
                { label: 'Approved', sub: 'Profile verified', v: approvalStats.approved, p: pctApproved, color: 'var(--ax-viz-emerald)' },
                { label: 'Inactive', sub: 'Disabled vendor status', v: approvalStats.inactive, p: pctInactive, color: 'var(--ax-viz-red)' },
              ].map((s) => (
                <li key={s.label} className="ax-list__row" style={{ border: 0, paddingInline: 0 }}>
                  <span className="ax-list__leading"><i style={{ width: 9, height: 9, borderRadius: 3, background: s.color, display: 'inline-block' }} /></span>
                  <span className="ax-list__content">
                    <span className="ax-list__title" style={{ fontWeight: 'var(--ax-weight-medium)' }}>{s.label}</span>
                    <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{s.sub}</span>
                  </span>
                  <span className="ax-list__trailing ax-num" style={{ color: 'var(--ax-text-strong)', fontWeight: 600 }}>{num(s.v)} ({s.p}%)</span>
                </li>
              ))}
            </ul>
          </div>
        </section>


  <section className="ax-card ax-col--4" role="region" aria-label="Vendor Progress">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Lifecycle & Operations</span>
              <h2 className="ax-card__title">Vendor Milestones</h2>
              <p className="ax-card__subtitle">Approval stages & module counts</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-4)' }}>
            {milestones.map((m) => {
              const p = pctOf(m.v, m.of);
              return (
                <div key={m.label}>
                  <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
                    <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)', fontWeight: 500 }}>{m.label}</span>
                    <b className="ax-num" style={{ color: m.color, fontSize: 'var(--ax-text-xs)' }}>{num(m.v)} / {num(m.of)} ({p}%)</b>
                  </div>
                  <div className="ax-progress ax-progress--sm">
                    <div className="ax-progress__track">
                      <div className="ax-progress__fill" style={{ width: `${p}%`, background: m.color }} />
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="ax-divider" style={{ marginBlock: 'var(--ax-space-1)' }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              <button type="button" onClick={() => navigate('/vendor-management/workorder/view')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Work Orders</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-accent)' }}>{dash(totalWorkOrdersCount)}</div>
              </button>
              <button type="button" onClick={() => navigate('/vendor-management/rm-request/view')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>RM Requests</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-cyan)' }}>{dash(totalRmCount)}</div>
              </button>
              <button type="button" onClick={() => navigate('/vendor-management/complaint/view')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Complaints</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-amber)' }}>{dash(totalComplaintsCount)}</div>
              </button>
              <button type="button" onClick={() => navigate('/vendor-management/payment/view')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Payments</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-violet)' }}>{dash(totalPaymentsCount)}</div>
              </button>
            </div>
          </div>
        </section>


        
        {/* 8. Charts Row 2: Project-Wise Vendors + Vendor Milestones */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Project wise vendors">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Module Permissions (projectWiseVendors)</span>
              <h2 className="ax-card__title">Project Wise Vendors</h2>
              <p className="ax-card__subtitle">Top {topChartProjects.length} project modules by assigned vendor count · complete table below</p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">{dash(projectRows.length)} Modules</span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`proj-${chartH}-${topChartProjects.map((p) => `${p.project}${p.vendor_count}`).join('-')}`}
                type="bar"
                height={chartH}
                legend="none"
                ariaLabel="Vendors by project module"
                series={[{ name: 'Assigned Vendors', data: topChartProjects.map((p) => p.vendor_count) }]}
                apex={{
                  colors: [LIGHT_BLUE],
                  plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '40%' } },
                  xaxis: {
                    categories: topChartProjects.map((p) => p.displayName),
                    labels: { style: { fontSize: '11px' }, rotate: -35 },
                  },
                  yaxis: { title: { text: 'Vendors (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                }}
              />
            </Suspense>
          </div>
        </section>

      

        {/* 9. Ranked Insights Row (.ax-ranklist): Top States, Top Project Modules & Vendor Roles */}
        <section className="ax-card ax-col--4" role="region" aria-label="Top vendor states">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Leaderboard</span>
              <h2 className="ax-card__title">Top Vendor States</h2>
              <p className="ax-card__subtitle">Ranked by registered vendors across states</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topStatesRank.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No state data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {topStatesRank.map((s, idx) => {
                  const share = pctOf(s.vendors, totalVendorsCount);
                  return (
                    <li
                      key={s.stateKey}
                      className="ax-ranklist__item ax-ranklist__item--clickable"
                      role="button"
                      tabIndex={0}
                      onClick={() => openVendorDirectory({ state: s.stateKey })}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVendorDirectory({ state: s.stateKey }); } }}
                    >
                      <span className="ax-ranklist__rank">{idx + 1}</span>
                      <span className="ax-ranklist__label">
                        {s.stateLabel}
                        <span className="ax-ranklist__meta">{s.approved} approved · {s.pending} pending</span>
                      </span>
                      <span className="ax-ranklist__value">{num(s.vendors)}</span>
                      <span className="ax-ranklist__bar">
                        <i style={{ width: `${share}%` }} />
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Top project modules">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Most Assigned</span>
              <h2 className="ax-card__title">Top Project Modules</h2>
              <p className="ax-card__subtitle">Highest vendor-assigned project modules</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topProjectsRank.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No project module data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {topProjectsRank.map((p, idx) => (
                  <li key={`${p.project}-${idx}`} className="ax-ranklist__item">
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">
                      {p.displayName}
                      <span className="ax-ranklist__meta" style={{ fontFamily: 'monospace' }}>{p.project}</span>
                    </span>
                    <span className="ax-ranklist__value">{num(p.vendor_count)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(p.vendor_count, maxProjectVendorCount)}%`, background: 'var(--ax-viz-cyan)' }} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Vendor registration categories">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Entity Mix</span>
              <h2 className="ax-card__title">Vendor Categories</h2>
              <p className="ax-card__subtitle">Grouped by registration category</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {registerCategories.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No category data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {registerCategories.slice(0, 6).map((c, idx) => (
                  <li key={c.category} className="ax-ranklist__item">
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">
                      {c.category}
                      <span className="ax-ranklist__meta">{c.approved} approved</span>
                    </span>
                    <span className="ax-ranklist__value">{num(c.count)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(c.count, maxCategoryCount)}%`, background: 'var(--ax-viz-emerald)' }} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* 10. State Summary Table */}
        <section className="ax-card ax-col--12" role="region" aria-label="State summary">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Summary (vstate)</span>
              <h2 className="ax-card__title">State Wise Vendor Summary</h2>
              <p className="ax-card__subtitle">Vendor counts per state from dashboard API merged with profile approval counts</p>
            </div>
            <div className="ax-card__actions">
              <TableExportToolbar
                onCopy={() => copyToClipboard(stateSummaryRows, visibleColumns(stateCols, hiddenStateColumns))}
                onExportCSV={() => exportToCSV(stateSummaryRows, visibleColumns(stateCols, hiddenStateColumns), `Vendor_State_Summary_${stamp}`)}
                onExportExcel={() => exportToExcel(stateSummaryRows, visibleColumns(stateCols, hiddenStateColumns), `Vendor_State_Summary_${stamp}`)}
                onExportPDF={() => exportToPDF(stateSummaryRows, visibleColumns(stateCols, hiddenStateColumns), 'Vendor State Summary')}
                columns={stateToolbarColumns}
                onToggleColumn={(key) =>
                  setHiddenStateColumns((prev) =>
                    prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
                  )
                }
              />
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">State</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Vendors</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Approval</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Inactive</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Share (%)</th>
                </tr>
              </thead>
              <tbody>
                {stateSummaryRows.map((s) => (
                  <tr
                    key={s.stateKey}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openVendorDirectory({ state: s.stateKey })}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVendorDirectory({ state: s.stateKey }); } }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>{s.stateLabel}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 700, color: 'var(--ax-accent)' }}>{num(s.vendors)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald)', fontWeight: 600 }}>{num(s.approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber)' }}>{num(s.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red)' }}>{num(s.inactive)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{pctOf(s.vendors, totalVendorsCount)}%</td>
                  </tr>
                ))}
                {!loading && stateSummaryRows.length === 0 && (
                  <tr><td className="ax-table__td" colSpan={6} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No state data available.</td></tr>
                )}
                {stateSummaryRows.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(totalVendorsCount)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald)' }}>{num(approvalStats.approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber)' }}>{num(approvalStats.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red)' }}>{num(approvalStats.inactive)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">100%</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 11. Project-Wise Vendor Table + Recent Activity & Portal Users Directory */}
        <section className="ax-card ax-col--8" role="region" aria-label="Project wise vendors list">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Module Access Breakdown</span>
              <h2 className="ax-card__title">Project Wise Vendors</h2>
              <p className="ax-card__subtitle">Showing {filteredProjects.length} of {projectRows.length} project modules from dashboard API</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput
                  value={projectQuery}
                  onChange={setProjectQuery}
                  placeholder="Search project module…"
                  ariaLabel="Search project modules"
                />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(filteredProjects, visibleColumns(projectCols, hiddenProjectColumns))}
                  onExportCSV={() => exportToCSV(filteredProjects, visibleColumns(projectCols, hiddenProjectColumns), `Project_Wise_Vendors_${stamp}`)}
                  onExportExcel={() => exportToExcel(filteredProjects, visibleColumns(projectCols, hiddenProjectColumns), `Project_Wise_Vendors_${stamp}`)}
                  onExportPDF={() => exportToPDF(filteredProjects, visibleColumns(projectCols, hiddenProjectColumns), 'Project Wise Vendors')}
                  columns={projectToolbarColumns}
                  onToggleColumn={(key) =>
                    setHiddenProjectColumns((prev) =>
                      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
                    )
                  }
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Project / Module</th>
                  <th className="ax-table__th" scope="col">API Key</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Assigned Vendors</th>
                </tr>
              </thead>
              <tbody>
                {pagedProjects.map((p, idx) => (
                  <tr key={`${p.project}-${idx}`} className="ax-table__row">
                    <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>{p.displayName}</td>
                    <td className="ax-table__td"><span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ax-text-muted)' }}>{p.project}</span></td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-accent)', fontWeight: 700 }}>{num(p.vendor_count)}</td>
                  </tr>
                ))}
                {!loading && pagedProjects.length === 0 && (
                  <tr><td className="ax-table__td" colSpan={4} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No project modules match your search.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[15, 25, 50, 100]}
              />
            </div>
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Recent Operational Activity">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Recent Activity & Users</span>
              <h2 className="ax-card__title">Recent Vendors & Users</h2>
              <p className="ax-card__subtitle">Latest registered vendors & portal user emails</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {recentVendors.length === 0 ? (
              <div style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>{loading ? 'Loading…' : 'No recent registrations.'}</div>
            ) : (
              <ul className="ax-timeline">
                {recentVendors.map(({ v, ts }) => {
                  const tone = v.status === 'Inactive' ? 'danger' : v.profile_approved === 1 ? 'success' : 'warning';
                  const statusLabel = v.status === 'Inactive' ? 'Inactive' : v.profile_approved === 1 ? 'Approved' : 'Pending';
                  const d = new Date(ts);
                  return (
                    <li key={`${v.id}-${ts}`} className={`ax-timeline__item ax-timeline__item--${tone}`}>
                      <span className="ax-timeline__marker">
                        <i style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                      </span>
                      <div className="ax-timeline__content">
                        <p className="ax-timeline__title">
                          <b style={{ color: 'var(--ax-text-strong)' }}>{v.company_name || v.name || `Vendor #${v.id}`}</b>
                        </p>
                        <p style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginBlock: '2px 4px' }}>
                          {v.name} · {formatStateLabel(v.state || '—')} · {statusLabel}
                        </p>
                        <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, fontSize: '11px', color: 'var(--ax-text-subtle)' }}>
                          <span>{v.vendor_id || `ID: ${v.id}`}</span>
                          <span>{fmtDate(d)}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="ax-divider" style={{ marginBlock: 'var(--ax-space-4)' }} />

            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 'var(--ax-space-2)' }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                  <span style={{ display: 'inline-block', width: 16, height: 16, verticalAlign: 'text-bottom', marginRight: 6 }}>{I_USERS}</span>
                  Portal User Emails
                </span>
                <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill">{dash(validUserEmails.length)} Users</span>
              </div>
              <input
                type="search"
                className="ax-input ax-input--sm"
                placeholder="Filter portal emails..."
                value={userEmailQuery}
                onChange={(e) => setUserEmailQuery(e.target.value)}
                style={{ width: '100%', marginBottom: 8, height: 30, fontSize: 12 }}
              />
              <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--ax-border-subtle)', borderRadius: 8, padding: '6px 10px', background: 'var(--ax-surface-subtle)' }}>
                {filteredUserEmails.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', padding: '8px 0' }}>
                    {loading ? 'Loading...' : 'No matching emails.'}
                  </div>
                ) : (
                  filteredUserEmails.map((email) => (
                    <div
                      key={email}
                      style={{
                        fontSize: 12,
                        padding: '4px 0',
                        borderBottom: '1px dashed var(--ax-border-subtle)',
                        color: 'var(--ax-text)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={email}
                    >
                      {email}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default VendorManagementDashboard;
