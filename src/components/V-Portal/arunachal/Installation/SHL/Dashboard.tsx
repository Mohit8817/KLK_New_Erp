import { lazy, Suspense, useCallback, useEffect, useMemo, useState, useDeferredValue, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../../../../common';
import {
  arunachalShlInstallationService,
  normalizeArunachalDashboardStatus,
  type ArunachalDashboardData,
  type ArunachalDashboardShlSummary,
  type ArunachalDistrictwise,
  type ArunachalMonthlyInstallation,
} from '../../arunachal-services';

// Code-split ApexCharts so Arunachal SHL Dashboard shell renders instantly
const ApexChart = lazy(() => import('../../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

// Palette constants matching Assam & Solar ERP design language
const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

const num = (x: number) => (x ?? 0).toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const escapeHtml = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Responsive chart height hook matching Assam & DleDashboard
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

/* ───────── Responsive page CSS (Exact Assam & DLE Dashboard reference) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
  }
  .solar-erp-page .ax-page-head { margin-block-end: 10px; }
  .solar-erp-page .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .solar-erp-page .ax-dash-grid { margin-top: 0; }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  /* ───── Card header: prioritize title width, condense actions ───── */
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

  /* Search: shrink when space is tight */
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 90px;
    max-width: 260px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }

  /* Export toolbar: compact layout */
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

  /* Tables: responsive scroll container - NO fixed/sticky columns */
  .solar-erp-page .ax-table-wrap,
  .solar-erp-page .ax-table-wrapper {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .solar-erp-page .ax-table { min-width: 850px; }
  .solar-erp-page .ax-welcome__lede { max-width: 820px; }

  /* Filter bar matching Assam & DleDashboard */
  .solar-erp-page .asw-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .asw-filter-item select { width: 165px; }

  /* Interactive KPI cursor & hover */
  .asw-interactive-kpi {
    cursor: pointer;
    transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  }
  .asw-interactive-kpi:hover {
    transform: translateY(-2px);
    box-shadow: var(--ax-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
    border-color: rgba(var(--asw-primary-rgb), 0.35) !important;
  }
  .solar-erp-page .kpi-seg {
    cursor: pointer; border-radius: 4px; padding: 0 2px; transition: background 120ms ease, color 120ms ease;
  }
  .solar-erp-page .kpi-seg:hover { background: rgba(var(--asw-primary-rgb), 0.12); color: var(--asw-primary); text-decoration: underline; }
  .solar-erp-page .kpi-seg:focus-visible { outline: 2px solid var(--asw-primary); outline-offset: 1px; }

  /* ───── Tablet (<=1100px) ───── */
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

  /* ───── Mobile (<=760px): Stack and full width ───── */
  @media (max-width: 760px) {
    .solar-erp-page {
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
    }
    .solar-erp-page .ax-welcome__stats {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .solar-erp-page .ax-grid--2 {
      grid-template-columns: 1fr !important;
    }
    .solar-erp-page .asw-filter-item {
      width: 100%;
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
    }
    .solar-erp-page .asw-filter-item select {
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      max-width: 100%;
      width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      justify-content: flex-start;
      margin-left: 0;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      width: 100%;
      flex-wrap: wrap !important;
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

  /* ───── Small phones (<=490px): Keep compact 2x2 welcome tiles & 2-col KPI cards ───── */
  @media (max-width: 490px) {
    .solar-erp-page .ax-welcome__stats {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .shl-kpi-spark { display: none !important; }
    .solar-erp-page .shl-kpi-val { font-size: 1.15rem !important; }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
  }

  @media (max-width: 350px) {
    .solar-erp-page .ax-welcome__stats {
      grid-template-columns: 1fr !important;
    }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
  }
`;

/* ───────── SVG Icons matching Assam & Solar ERP design language ───────── */
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_X = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></>);
const I_SHIELD = svg(<><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" /></>);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></>);
const I_CREDIT = svg(<><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="7" y1="15" x2="7.01" y2="15" /><line x1="11" y1="15" x2="13" y2="15" /></>);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);

/* ───────── KPI card Component matching Assam & DLE Dashboard ───────── */
interface KpiProps {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'pink' | 'red';
  label: string;
  value?: string;
  unit?: string;
  sub: string;
  badge?: string;
  spark?: number[];
  sparkType?: 'line' | 'bar' | 'area';
  onClick?: () => void;
  pills?: { label: string; count: number | string; onClick?: () => void }[];
}
const TONE: Record<KpiProps['tone'], { bg: string; fg: string; apex: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb', apex: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2', apex: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a', apex: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706', apex: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed', apex: '#7c3aed' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink, #ec4899) 14%, transparent)', fg: '#db2777', apex: '#db2777' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 14%, transparent)', fg: '#dc2626', apex: '#dc2626' },
};

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, sparkType = 'line', onClick, pills }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1;
  const safeSpark = spark;

  return (
    <div
      className={`ax-card ax-col--3 ${onClick ? 'asw-interactive-kpi' : ''}`}
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{
        borderRadius: 'var(--ax-radius-lg, 12px)',
        background: 'var(--ax-bg-surface, #ffffff)',
        border: '1px solid var(--ax-border, #e2e8f0)',
      }}
    >
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span style={{ width: 28, height: 28, borderRadius: 'var(--ax-radius-md, 8px)', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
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
            <div className="shl-kpi-val" style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)', fontVariantNumeric: 'tabular-nums' }}>
              {pills && pills.length > 0
                ? pills.map((seg, i) => (
                    <span key={seg.label}>
                      {i > 0 && <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500, margin: '0 4px' }}>/</span>}
                      <span
                        className={seg.onClick ? 'kpi-seg' : undefined}
                        role={seg.onClick ? 'button' : undefined}
                        tabIndex={seg.onClick ? 0 : undefined}
                        title={seg.onClick ? `View ${seg.label}` : undefined}
                        onClick={seg.onClick ? (e) => { e.stopPropagation(); seg.onClick!(); } : undefined}
                        onKeyDown={seg.onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); seg.onClick!(); } } : undefined}
                      >
                        {seg.count}
                      </span>
                    </span>
                  ))
                : value}{' '}
              {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
          </div>
          {hasSpark && (
            <div className="shl-kpi-spark" style={{ width: 68, height: 26, overflow: 'hidden', flexShrink: 0 }}>
              <Suspense fallback={<div style={{ width: 68, height: 26 }} />}>
                <ApexChart
                  key={`${label}-${safeSpark!.join(',')}-${sparkType}`}
                  type={sparkType}
                  sparkline
                  tooltip={false}
                  height={26}
                  color={t.apex}
                  series={[{ name: label, data: safeSpark! }]}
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

export function Arunachal_Installation_SHL_Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<ArunachalDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  // Filter states
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');

  // Responsive chart heights
  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  // 1. Load Dashboard Data (API 9)
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await arunachalShlInstallationService.getDashboardData();
      setData(res);
      setUpdatedAt(new Date());
    } catch (err: any) {
      console.error('[Arunachal SHL Dashboard] fetch error:', err);
      setApiError(err?.message || 'Failed to fetch dynamic dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // ── Status Drill-down Navigation (APIs 10 & 11 Common Page) ──
  const openDrillDown = (statusKey: string, _label?: string, district?: string) => {
    const normalizedStatus = normalizeArunachalDashboardStatus(statusKey);
    const targetDistrict = district && district !== 'All' ? district : (selectedDistrict !== 'All' ? selectedDistrict : undefined);
    const params = new URLSearchParams();
    params.set('status', normalizedStatus);
    if (targetDistrict) {
      params.set('district', targetDistrict);
    }
    navigate(`/v/arunachal/shl/installation/status-view?${params.toString()}`);
  };

  const districtwise: ArunachalDistrictwise[] = useMemo(() => data?.districtwise || [], [data]);
  const monthlyInstallations: ArunachalMonthlyInstallation[] = useMemo(
    () => data?.district_installation_month || [],
    [data]
  );

  // Safe destructuring of API 9 data (reactive to selectedDistrict)
  const shl: ArunachalDashboardShlSummary = useMemo(() => {
    if (selectedDistrict !== 'All') {
      const match = districtwise.find(
        (d) => (d.district || '').trim().toLowerCase() === selectedDistrict.trim().toLowerCase()
      );
      if (match) {
        return {
          site_count: Number(match.site_count || 0),
          site_assigned: Number(match.site_assigned || 0),
          site_not_assigned: Number(match.site_not_assigned || 0),
          complete: Number(match.complete || 0),
          pending: Number(match.pending || 0),
          verify_pending: Number(match.verify_pending || 0),
          verify_approved: Number(match.verify_approved || 0),
          verify_reject: Number(match.verify_reject || 0),
          claim_applicable: Number(match.claim_applicable || 0),
          claim_raised: Number(match.claim_raised || 0),
          claim_approved: Number(match.claim_approved || match.claim_verify_approved || 0),
          claim_pending: Number(match.claim_pending || match.claim_verify_pending || 0),
          claim_reject: Number(match.claim_reject || match.claim_verify_reject || 0),
          inst_pay_done: Number(match.inst_pay_done || 0),
          inst_pay_pending: Number(match.inst_pay_pending || 0),
        };
      }
    }
    const src = data?.shldatas || data?.ssl;
    return {
      site_count: Number(src?.site_count || 0),
      site_assigned: Number(src?.site_assigned || 0),
      site_not_assigned: Number(src?.site_not_assigned || 0),
      complete: Number(src?.complete || 0),
      pending: Number(src?.pending || 0),
      verify_pending: Number(src?.verify_pending || 0),
      verify_approved: Number(src?.verify_approved || 0),
      verify_reject: Number(src?.verify_reject || 0),
      claim_applicable: Number(src?.claim_applicable || 0),
      claim_raised: Number(src?.claim_raised || 0),
      claim_approved: Number(src?.claim_approved || src?.claim_verify_approved || 0),
      claim_pending: Number(src?.claim_pending || src?.claim_verify_pending || 0),
      claim_reject: Number(src?.claim_reject || src?.claim_verify_reject || 0),
      inst_pay_done: Number(src?.inst_pay_done || 0),
      inst_pay_pending: Number(src?.inst_pay_pending || 0),
    };
  }, [data, selectedDistrict, districtwise]);

  // District options for filter
  const districtOptions = useMemo(
    () => Array.from(new Set(districtwise.map((d) => (d.district || '').trim()).filter(Boolean))).sort(),
    [districtwise]
  );

  // Filtered district rows
  const filteredDistricts = useMemo(() => {
    return districtwise.filter((d) => {
      const matchDistrict = selectedDistrict === 'All' || d.district?.toLowerCase() === selectedDistrict.toLowerCase();
      let matchStatus = true;
      if (selectedStatus === 'Complete') matchStatus = (d.complete || 0) > 0;
      else if (selectedStatus === 'Pending') matchStatus = (d.pending || 0) > 0;
      else if (selectedStatus === 'VerifyApproved') matchStatus = (d.verify_approved || 0) > 0;
      else if (selectedStatus === 'VerifyPending') matchStatus = (d.verify_pending || 0) > 0;
      else if (selectedStatus === 'VerifyReject') matchStatus = (d.verify_reject || 0) > 0;
      else if (selectedStatus === 'ClaimApplicable') matchStatus = (d.claim_applicable || 0) > 0;
      else if (selectedStatus === 'PayDone') matchStatus = (d.inst_pay_done || 0) > 0;
      return matchDistrict && matchStatus;
    });
  }, [districtwise, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All' || Boolean(tableQuery);

  // Table search & pagination matching Assam & DLE Dashboard
  const deferredQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredDistricts.filter(
      (d) => !q || (d.district && d.district.toLowerCase().includes(q))
    );
  }, [filteredDistricts, deferredQuery]);

  const {
    paginatedData: pagedDistricts,
    currentPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: tableDistricts, initialPageSize: 100 });

  useEffect(() => {
    setPage(1);
  }, [tableQuery, selectedDistrict, selectedStatus, setPage]);

  // Percentages & Rates
  const pctComplete = pctOf(shl.complete, shl.site_count);
  const pctPending = pctOf(shl.pending, shl.site_count);
  const pctVerified = pctOf(shl.verify_approved, shl.complete || 1);
  const pctClaimApplicable = pctOf(shl.claim_applicable, shl.complete || 1);
  const pctPaid = pctOf(shl.inst_pay_done, shl.complete || 1);

  // Milestones list matching Assam & DLE Dashboard
  const milestones = [
    { label: '1. Allocated Solar Lights', v: shl.site_count, of: shl.site_count || 1, color: LIGHT_BLUE },
    { label: '2. Equipment Installed & Photos', v: shl.complete, of: shl.site_count || 1, color: LIGHT_GREEN },
    { label: '3. Field Verification Approved', v: shl.verify_approved, of: shl.complete || shl.site_count || 1, color: LIGHT_CYAN },
    { label: '4. Claim Applicable / Raised', v: shl.claim_applicable, of: shl.complete || shl.site_count || 1, color: LIGHT_VIOLET },
    { label: '5. Payment Disbursement Settled', v: shl.inst_pay_done, of: shl.complete || shl.site_count || 1, color: LIGHT_AMBER },
  ];

  // Top 15 districts for bar chart
  const chartDistricts = useMemo(
    () => [...districtwise].sort((a, b) => (b.complete || 0) - (a.complete || 0)).slice(0, 15),
    [districtwise]
  );

  // Sparklines datasets from real district distribution
  const siteSpark = districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.site_count) : undefined;
  const completeSpark = districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.complete) : undefined;
  const pendingSpark = districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.pending) : undefined;
  const verifySpark = districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.verify_approved) : undefined;

  // Export Columns definition for District Table
  const districtCols: ExportColumn<ArunachalDistrictwise>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Total Light', accessor: 'site_count' },
    { header: 'Total Assigned', accessor: 'site_assigned' },
    { header: 'Total Installed', accessor: 'complete' },
    { header: 'Pending Installation', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Verify Reject', accessor: 'verify_reject' },
    { header: 'Claim Raised', accessor: 'claim_raised' },
    { header: 'Claim Approved', accessor: (r) => Number(r.claim_verify_approved ?? r.claim_approved ?? 0) },
    { header: 'Claim Reject', accessor: (r) => Number(r.claim_verify_reject ?? r.claim_reject ?? 0) },
    { header: 'Payment Done', accessor: 'inst_pay_done' },
    { header: 'Payment Pending', accessor: 'inst_pay_pending' },
  ], []);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Arunachal_SHL_District_Overview';
  const fileTitle = 'Arunachal Pradesh SHL District-Wise Installation Performance';

  const getExportValue = <T,>(row: T, column: ExportColumn<T>) =>
    typeof column.accessor === 'function'
      ? (column.accessor as any)(row)
      : (row as Record<string, unknown>)[column.accessor as string];

  const escapeExportValue = (value: unknown) => String(value ?? '');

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
      columns.map((c) => c.header ?? c.label ?? ''),
      ...list.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header ?? c.label ?? '').join('\t'),
      ...list.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      alert('District overview data copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('District overview data copied to clipboard!');
    }
  };

  const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
    if (!list.length || !columns.length) return;
    const body = list.map((row) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c)))));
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

      {/* 1. Page Header (NO refresh button as requested) */}
      <PageHead
        title="Arunachal Pradesh SHL Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Solar Home Light (SHL) Operations, District Analysis & Execution Throughput
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Arunachal Pradesh' },
          { label: 'Installation' },
          { label: 'SHL' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Arunachal Pradesh
            </span>
            <Link to="/v/arunachal/shl/installation/status-view?status=inst-complete" className="ax-btn ax-btn--secondary ax-btn--sm">
              Status Register
            </Link>
            <Link to="/v/arunachal/shl/installation/view-assigned-light" className="ax-btn ax-btn--secondary ax-btn--sm">
              Assigned Batches
            </Link>
            <Link to="/v/arunachal/shl/installation/view-installation" className="ax-btn ax-btn--secondary ax-btn--sm">
              View Installations
            </Link>
            <Link to="/v/arunachal/shl/installation/install-light" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Install Light</span>
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {apiError && (
          <div className="ax-col--12" style={{ padding: '10px 14px', background: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 12%, transparent)', color: 'var(--ax-viz-red, #dc2626)', borderRadius: 'var(--ax-radius-md, 8px)', fontSize: 'var(--ax-text-xs)' }}>
            <b>Error loading dashboard data:</b> {apiError}
          </div>
        )}

        {/* 2. Operations Filter Bar (matching Assam & DLE Dashboard) */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="Arunachal SHL Dashboard Filters"
          style={{ padding: '8px 16px', borderRadius: 'var(--ax-radius-lg, 12px)', border: '1px solid var(--ax-border-subtle, #f1f5f9)', background: 'var(--ax-bg-surface, #ffffff)' }}
        >
          <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--ax-space-3)', alignItems: 'center' }}>
            <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <span
                className="ax-cluster"
                style={{
                  gap: '6px', color: 'var(--ax-text-strong)', fontSize: 'var(--ax-text-xs)', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.04em', padding: '4px 10px',
                  background: 'rgba(37, 99, 235, 0.08)', borderRadius: 'var(--ax-radius-pill, 9999px)',
                  border: '1px solid rgba(37, 99, 235, 0.2)',
                }}
              >
                {ICON_FILTER} Filter Operations
              </span>

              <div className="ax-cluster asw-filter-item">
                <label htmlFor="shl-district-select" style={labelStyle}>District:</label>
                <select
                  id="shl-district-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option value="All">All Districts ({districtOptions.length})</option>
                  {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="ax-cluster asw-filter-item">
                <label htmlFor="shl-status-select" style={labelStyle}>Status:</label>
                <select
                  id="shl-status-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Operations</option>
                  <option value="Complete">Installed Lights</option>
                  <option value="Pending">Pending Installation</option>
                  <option value="VerifyApproved">Verify Approved</option>
                  <option value="VerifyPending">Verify Pending</option>
                  <option value="VerifyReject">Verify Rejected</option>
                  <option value="ClaimApplicable">Claim Applicable</option>
                  <option value="PayDone">Payment Settled</option>
                </select>
              </div>

              {filtersActive && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => { setSelectedDistrict('All'); setSelectedStatus('All'); setTableQuery(''); }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(shl.site_count)}</b> Total Lights across <b style={{ color: 'var(--ax-text-strong)' }}>{districtOptions.length}</b> Districts
              </span>
            </div>
          </div>
        </section>

        {/* 3. Executive Welcome Banner (matching Assam & DLE Dashboard) */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Arunachal SHL Operations Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Arunachal Pradesh Solar Home Light System</p>
              <h2 className="ax-card__title">Welcome to Arunachal Pradesh SHL Operations Dashboard</h2>
              <p className="ax-welcome__lede">
                Arunachal Pradesh SHL execution overview: <b>{num(shl.site_count)} solar home lights</b> allocated across <b>{districtOptions.length} districts</b>.
                <b> {num(shl.complete)} ({pctComplete}%)</b> installed, with <b>{num(shl.verify_approved)}</b> verified approved, <b>{num(shl.claim_applicable)}</b> claim eligible, and <b>{num(shl.inst_pay_done)}</b> payment settlements.
              </p>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Districts</dt>
                <dd className="ax-num">{num(districtOptions.length)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>Arunachal Operational Scope</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Allocated Sites</dt>
                <dd className="ax-num">{num(shl.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>Total Beneficiaries</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Sites</dt>
                <dd className="ax-num">{num(shl.complete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Verify Approved</dt>
                <dd className="ax-num">{num(shl.verify_approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(shl.verify_pending)} In Audit</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. Core KPI Cards (interactive with sparklines matching Assam & DLE Dashboard) */}
        <KpiCard
          icon={I_PIN}
          tone="accent"
          label="Total Lights"
          value={num(shl.site_count)}
          unit="Lights"
          sub="Allocated solar home lights"
          spark={siteSpark}
          onClick={() => openDrillDown('total', 'Total Lights')}
        />

        <KpiCard
          icon={I_BOLT}
          tone="cyan"
          label="Lights Assigned"
          sub="Assigned / Pending"
          badge={`${pctOf(shl.site_assigned, shl.site_count)}%`}
          onClick={() => openDrillDown('site-assigned', 'Assigned Lights')}
          pills={[
            { label: 'Assigned', count: num(shl.site_assigned), onClick: () => openDrillDown('site-assigned', 'Assigned Lights') },
            { label: 'Not Assigned', count: num(shl.site_not_assigned), onClick: () => openDrillDown('site-not-assigned', 'Not Assigned Lights') },
          ]}
        />

        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Installation Status"
          sub="Done / Pending"
          badge={`${pctComplete}%`}
          spark={completeSpark}
          onClick={() => openDrillDown('inst-complete', 'Installation Status')}
          pills={[
            { label: 'Installed', count: num(shl.complete), onClick: () => openDrillDown('inst-complete', 'Installed Lights') },
            { label: 'Install Pending', count: num(shl.pending), onClick: () => openDrillDown('inst-pending', 'Pending Installation') },
          ]}
        />

        <KpiCard
          icon={I_SHIELD}
          tone="cyan"
          label="Verification Status"
          sub="Approved / Pending / Rejected"
          badge={`${pctVerified}%`}
          spark={verifySpark}
          onClick={() => openDrillDown('verify-approve', 'Verification Status')}
          pills={[
            { label: 'Verify Approved', count: num(shl.verify_approved), onClick: () => openDrillDown('verify-approve', 'Verify Approved') },
            { label: 'Verify Pending', count: num(shl.verify_pending), onClick: () => openDrillDown('verify-pending', 'Verification Pending') },
            { label: 'Verify Rejected', count: num(shl.verify_reject), onClick: () => openDrillDown('verify-reject', 'Verification Rejected') },
          ]}
        />

        <KpiCard
          icon={I_DOC}
          tone="violet"
          label="Claim Status"
          sub="Applicable / Raised"
          badge={`${pctClaimApplicable}%`}
          onClick={() => openDrillDown('claim-applicable', 'Claim Status')}
          pills={[
            { label: 'Claim Applicable', count: num(shl.claim_applicable), onClick: () => openDrillDown('claim-applicable', 'Claim Applicable') },
            { label: 'Claims Raised', count: num(shl.claim_raised), onClick: () => openDrillDown('claim-raised', 'Claims Raised') },
          ]}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Claim Verify Status"
          sub="Approved / Pending"
          onClick={() => openDrillDown('claim-approved', 'Claim Verify Status')}
          pills={[
            { label: 'Claims Approved', count: num(shl.claim_verify_approved ?? shl.claim_approved ?? 0), onClick: () => openDrillDown('claim-approved', 'Claims Approved') },
            { label: 'Claims Pending', count: num(shl.claim_verify_pending ?? shl.claim_pending ?? 0), onClick: () => openDrillDown('claim-pending', 'Claims Pending') },
          ]}
        />

        <KpiCard
          icon={I_CREDIT}
          tone="emerald"
          label="Payment Status"
          sub="Done / Pending"
          badge={`${pctPaid}%`}
          onClick={() => openDrillDown('pay-done', 'Payment Status')}
          pills={[
            { label: 'Payment Done', count: num(shl.inst_pay_done), onClick: () => openDrillDown('pay-done', 'Payment Done') },
            { label: 'Payment Pending', count: num(shl.inst_pay_pending), onClick: () => openDrillDown('pay-pending', 'Payment Pending') },
          ]}
        />

        <KpiCard
          icon={I_CREDIT}
          tone="accent"
          label="Payment Amount"
          value={num(Number(data?.payment_amount || 0))}
          unit="₹"
          sub="Done"
          onClick={() => openDrillDown('pay-done', 'Payment Amount')}
        />

        {/* 5. Operational Highlights & Execution Tracker (matching Assam & DLE Section 5) */}
        <div className="ax-col--12" style={{ marginTop: 'var(--ax-space-3)', marginBottom: 'var(--ax-space-1)' }}>
          <div className="ax-cluster" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
            <div>
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                Operations & Quality Performance
              </span>
              <h2 className="ax-card__title" style={{ fontSize: 'var(--ax-text-lg)', margin: 0 }}>
                Execution Throughput & Quality Health
              </h2>
            </div>
            <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill" style={{ fontSize: 'var(--ax-text-xs)' }}>
              Arunachal SHL Vendor Portal
            </span>
          </div>
        </div>

        {/* Operational Highlights Cards */}
        <KpiCard
          icon={I_BOLT}
          tone="emerald"
          label="Execution Rate"
          value={`${pctComplete}%`}
          sub={`${num(shl.complete)} of ${num(shl.site_count)} lights installed`}
          badge="Installed"
          spark={completeSpark}
          onClick={() => openDrillDown('inst-complete', 'Completed Lights')}
        />

        <KpiCard
          icon={I_SHIELD}
          tone="cyan"
          label="Audit Pass Rate"
          value={`${pctOf(shl.verify_approved, (shl.verify_approved + shl.verify_reject) || 1)}%`}
          sub={`${num(shl.verify_approved)} Passed · ${num(shl.verify_reject)} Rejected`}
          spark={verifySpark}
          onClick={() => openDrillDown('verify-approve', 'Approved Audits')}
        />

        <KpiCard
          icon={I_DOC}
          tone="violet"
          label="Claim Applicable Rate"
          value={`${pctClaimApplicable}%`}
          sub={`${num(shl.claim_applicable)} eligible to raise claim`}
          spark={districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.claim_applicable) : undefined}
          onClick={() => openDrillDown('claim-applicable', 'Claim Applicable Lights')}
        />

        <KpiCard
          icon={I_CREDIT}
          tone="accent"
          label="Payment Settlement"
          value={`${pctPaid}%`}
          sub={`${num(shl.inst_pay_done)} lights disbursed`}
          spark={districtwise.length > 1 ? districtwise.slice(0, 10).map((d) => d.inst_pay_done) : undefined}
          onClick={() => openDrillDown('pay-done', 'Settled Claims')}
        />

        {/* State Operations Executive Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="Arunachal SHL Operations Overview">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>State Operations</span>
              <h3 className="ax-card__title">Arunachal Pradesh · Solar Home Light (SHL) Operations</h3>
              <p className="ax-card__subtitle">{num(shl.complete)} solar home lights installed across {districtOptions.length} districts in Arunachal Pradesh</p>
            </div>
            <Link to="/v/arunachal/shl/installation/view-installation" className="ax-btn ax-btn--sm ax-btn--primary">
              View Installation Register →
            </Link>
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed & Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {num(shl.complete)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctComplete}%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {num(shl.pending)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctPending}%)</span>
                </div>
              </div>
            </div>

            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Overall Installation Execution Efficiency</span>
                <b className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {pctComplete}%
                </b>
              </div>
              <div className="ax-progress ax-progress--sm">
                <div className="ax-progress__track">
                  <div className="ax-progress__fill" style={{ width: `${pctComplete}%`, background: 'var(--ax-viz-emerald, #10b981)' }} />
                </div>
              </div>
            </div>

            <div style={{ paddingTop: 'var(--ax-space-2)', borderTop: '1px solid var(--ax-border-subtle, #f1f5f9)', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
              <b>Verification & Compliance:</b> {num(shl.verify_approved)} lights approved by auditor ({pctVerified}%) · {num(shl.claim_applicable)} lights eligible for claim disbursement · {num(shl.inst_pay_done)} payment disbursements confirmed.
            </div>
          </div>
        </section>

        {/* 6. Charts: District Wise Installations + Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Installations</h2>
              <p className="ax-card__subtitle">{num(shl.complete)} installed of {num(shl.site_count)} allocated across {districtOptions.length} districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[
                  { l: 'Installed Lights', c: LIGHT_GREEN },
                  { l: 'Allocated Lights', c: LIGHT_BLUE },
                ].map((i) => (
                  <span key={i.l} className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                    <i style={{ width: 10, height: 10, borderRadius: 2, background: i.c, display: 'inline-block' }} />
                    <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>{i.l}</small>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`dist-chart-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.complete}-${d.site_count}`).join('-')}`}
                type="bar"
                height={chartH}
                legend="none"
                ariaLabel="District-wise installation comparison"
                series={[
                  { name: 'Installed Lights', data: chartDistricts.map((d) => d.complete || 0) },
                  { name: 'Allocated Lights', data: chartDistricts.map((d) => d.site_count || 0) },
                ]}
                apex={{
                  colors: [LIGHT_GREEN, LIGHT_BLUE],
                  plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '35%' } },
                  xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                  yaxis: { title: { text: 'Solar Lights (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  chart: {
                    events: {
                      dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                        const dist = chartDistricts[opts?.dataPointIndex]?.district;
                        if (dist) openDrillDown('inst-complete', 'Completed Installations', dist);
                      },
                    },
                  },
                }}
              />
            </Suspense>
          </div>
        </section>

        {/* Status Distribution Donut Chart */}
        <section className="ax-card ax-col--4" role="region" aria-label="Installation status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">Status Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(shl.site_count)} Solar Home Lights</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${shl.complete}-${shl.pending}-${shl.verify_reject}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Installed, pending and rejected distribution"
                series={[shl.complete, shl.pending, shl.verify_reject]}
                apex={{
                  labels: ['Installed', 'Pending', 'Rework Required'],
                  colors: [LIGHT_GREEN, LIGHT_AMBER, LIGHT_RED],
                  stroke: { width: 0 },
                  chart: {
                    events: {
                      dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                        const labels = ['inst-complete', 'inst-pending', 'verify-reject'];
                        const key = labels[opts?.dataPointIndex];
                        if (key) openDrillDown(key, 'Sites Drilldown');
                      },
                    },
                  },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          name: { fontFamily: 'var(--ax-font-sans)' },
                          value: { fontFamily: 'var(--ax-font-mono)', fontWeight: 600 },
                          total: { show: true, label: 'Lights', formatter: () => num(shl.site_count) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Installed', sub: 'Completed lights', v: shl.complete, p: pctComplete, color: LIGHT_GREEN, key: 'inst-complete' },
                { label: 'Pending', sub: 'Awaiting execution', v: shl.pending, p: pctPending, color: LIGHT_AMBER, key: 'inst-pending' },
                { label: 'Rework Required', sub: 'Audit rejected', v: shl.verify_reject, p: pctOf(shl.verify_reject, shl.site_count), color: LIGHT_RED, key: 'verify-reject' },
              ].map((s) => (
                <li
                  key={s.label}
                  className="ax-list__row"
                  style={{ border: 0, paddingInline: 0, cursor: 'pointer' }}
                  onClick={() => openDrillDown(s.key, s.label)}
                >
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

        {/* 7. Monthly Installation Throughput + Milestones */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Monthly installation throughput">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Monthly Execution</span>
              <h2 className="ax-card__title">Monthly Installation Trend</h2>
              <p className="ax-card__subtitle">Installation pace and throughput across recent months</p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
                {monthlyInstallations.length} Months Tracked
              </span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyInstallations.length === 0 ? (
              <div
                style={{
                  height: chartH,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--ax-text-muted)',
                  fontSize: 'var(--ax-text-sm)',
                  border: '1px dashed var(--ax-border, #e2e8f0)',
                  borderRadius: 'var(--ax-radius-md, 8px)',
                  padding: '24px',
                  textAlign: 'center',
                }}
              >
                <span style={{ fontSize: '24px', marginBottom: '8px' }}>📊</span>
                <p style={{ margin: 0, fontWeight: 500 }}>No monthly installation timeline recorded yet</p>
                <p style={{ margin: '4px 0 0 0', fontSize: 'var(--ax-text-xs)' }}>
                  Monthly installation trend will appear here as field installations progress.
                </p>
              </div>
            ) : (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`monthly-${chartH}-${monthlyInstallations.map((m) => `${m.month_year}-${m.monthly_installations}`).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  ariaLabel="Monthly installations area chart"
                  series={[
                    {
                      name: 'Monthly Installed Lights',
                      data: monthlyInstallations.map((m) => m.monthly_installations),
                    },
                  ]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    stroke: { curve: 'smooth', width: 2 },
                    fill: {
                      type: 'gradient',
                      gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 90, 100] },
                    },
                    markers: { size: 4, strokeWidth: 0, hover: { size: 6 } },
                    xaxis: {
                      categories: monthlyInstallations.map((m) => m.month_year),
                    },
                    yaxis: { title: { text: 'Installed (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  }}
                />
              </Suspense>
            )}
          </div>
        </section>

        {/* SHL Workflow Milestones */}
        <section className="ax-card ax-col--4" role="region" aria-label="SHL Workflow Milestones">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">SHL Milestones</h2>
              <p className="ax-card__subtitle">Progress across installation stages</p>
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
          </div>
        </section>

        {/* 8. District Wise Detailed Table (All columns scrollable, table export toolbar, and pagination) */}
        <section className="ax-card ax-col--8" role="region" aria-label="District wise summary table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise SHL Summary</h2>
              <p className="ax-card__subtitle">Allocated, installed, verification & payment metrics per district</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput
                  value={tableQuery}
                  onChange={setTableQuery}
                  placeholder="Search district…"
                  ariaLabel="Search districts"
                />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableDistricts, districtCols)}
                  onExportCSV={() => exportToCSV(tableDistricts, districtCols, `${fileBase}_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableDistricts, districtCols, `${fileBase}_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableDistricts, districtCols, fileTitle)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Light</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Raised</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d, idx) => (
                  <tr
                    key={d.district}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDrillDown('inst-complete', 'District Installations', d.district)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('inst-complete', 'District Installations', d.district); } }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td ax-num" style={{ color: 'var(--ax-text-muted)' }}>
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                      <b>{d.district}</b>
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ fontWeight: 600, cursor: 'pointer' }}
                      title={`View all lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('total', 'Total Lights', d.district); }}
                    >
                      {num(d.site_count || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--asw-primary)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View assigned lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('site-assigned', 'Assigned Lights', d.district); }}
                    >
                      {num(d.site_assigned || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View installed lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('inst-complete', 'Installed Lights', d.district); }}
                    >
                      {num(d.complete || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View pending installation in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('inst-pending', 'Pending Installation', d.district); }}
                    >
                      {num(d.pending || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View verify approved lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('verify-approve', 'Verify Approved Lights', d.district); }}
                    >
                      {num(d.verify_approved || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View verify pending lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('verify-pending', 'Verify Pending Lights', d.district); }}
                    >
                      {num(d.verify_pending || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View verify rejected lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('verify-reject', 'Verify Rejected Lights', d.district); }}
                    >
                      {num(d.verify_reject || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View claim raised lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('claim-raised', 'Claim Raised Lights', d.district); }}
                    >
                      {num(d.claim_raised || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View claim approved lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('claim-approved', 'Claim Approved Lights', d.district); }}
                    >
                      {num(Number(d.claim_verify_approved ?? d.claim_approved ?? 0))}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View claim rejected lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('claim-reject', 'Claim Rejected Lights', d.district); }}
                    >
                      {num(Number(d.claim_verify_reject ?? d.claim_reject ?? 0))}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View payment done lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('pay-done', 'Payment Done Lights', d.district); }}
                    >
                      {num(d.inst_pay_done || 0)}
                    </td>
                    <td
                      className="ax-table__td ax-table__td--num ax-num"
                      style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                      title={`View payment pending lights in ${d.district}`}
                      onClick={(e) => { e.stopPropagation(); openDrillDown('pay-pending', 'Payment Pending Lights', d.district); }}
                    >
                      {num(d.inst_pay_pending || 0)}
                    </td>
                  </tr>
                ))}
                {!loading && pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={14} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" colSpan={2} style={{ color: 'var(--ax-text-strong)' }}>Total (All Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ cursor: 'pointer' }} title="View all lights" onClick={() => openDrillDown('total', 'Total Lights')}>{num(shl.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', cursor: 'pointer' }} title="View assigned lights" onClick={() => openDrillDown('site-assigned', 'Total Assigned Lights')}>{num(shl.site_assigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} title="View installed lights" onClick={() => openDrillDown('inst-complete', 'Total Installed Lights')}>{num(shl.complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} title="View pending lights" onClick={() => openDrillDown('inst-pending', 'Total Pending Installation')}>{num(shl.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', cursor: 'pointer' }} title="View verify approved lights" onClick={() => openDrillDown('verify-approve', 'Total Verify Approved')}>{num(shl.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} title="View verify pending lights" onClick={() => openDrillDown('verify-pending', 'Total Verify Pending')}>{num(shl.verify_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', cursor: 'pointer' }} title="View verify rejected lights" onClick={() => openDrillDown('verify-reject', 'Total Verify Reject')}>{num(shl.verify_reject)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', cursor: 'pointer' }} title="View claim raised lights" onClick={() => openDrillDown('claim-raised', 'Total Claim Raised')}>{num(shl.claim_raised)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} title="View claim approved lights" onClick={() => openDrillDown('claim-approved', 'Total Claim Approved')}>{num(shl.claim_verify_approved ?? shl.claim_approved ?? 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', cursor: 'pointer' }} title="View claim rejected lights" onClick={() => openDrillDown('claim-reject', 'Total Claim Reject')}>{num(shl.claim_verify_reject ?? shl.claim_reject ?? 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} title="View payment done lights" onClick={() => openDrillDown('pay-done', 'Total Payment Done')}>{num(shl.inst_pay_done)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} title="View payment pending lights" onClick={() => openDrillDown('pay-pending', 'Total Payment Pending')}>{num(shl.inst_pay_pending)}</td>
                  </tr>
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
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </div>
        </section>

        {/* 9. District Quick-Access & Recent Activity */}
        <section className="ax-card ax-col--4" role="region" aria-label="District Status & Quick Navigation">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">District Operations</span>
              <h2 className="ax-card__title">District Quick Access</h2>
              <p className="ax-card__subtitle">Installation progress by district</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 'var(--ax-space-2)' }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                  Top Execution Districts
                </span>
                <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill">{num(shl.complete)} Installed</span>
              </div>
              <div className="ax-statgroup ax-statgroup--stack" style={{ gap: 'var(--ax-space-2)' }}>
                {districtwise.slice(0, 8).map((d) => (
                  <button
                    key={d.district}
                    type="button"
                    className="ax-cluster"
                    onClick={() => openDrillDown('inst-complete', 'District Installations', d.district)}
                    style={{ width: '100%', justifyContent: 'space-between', fontSize: 'var(--ax-text-xs)', border: 0, background: 'transparent', padding: '6px 0', cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid var(--ax-border-subtle, #f1f5f9)' }}
                  >
                    <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500 }}>{d.district}</span>
                    <b className="ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>
                      {num(d.complete || 0)} / {num(d.site_count || 0)} ({pctOf(d.complete || 0, d.site_count || 1)}%)
                    </b>
                  </button>
                ))}
                {districtwise.length === 0 && <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading districts…' : 'No district data.'}</span>}
              </div>
            </div>

            <div className="ax-divider" style={{ marginBlock: 'var(--ax-space-4)' }} />

            {/* Quick Actions Links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
                Quick Module Actions
              </span>
              <Link to="/v/arunachal/shl/installation/view-assigned-light" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Accept Assigned Lights</span>
                <span>→</span>
              </Link>
              <Link to="/v/arunachal/shl/installation/install-light" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Record New Installation</span>
                <span>+</span>
              </Link>
              <Link to="/v/arunachal/shl/installation/view-installation" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>View Installation Register</span>
                <span>📑</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Arunachal_Installation_SHL_Dashboard;
