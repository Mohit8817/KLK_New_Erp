import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  SearchInput,
  TableExportToolbar,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../common';

const ApexChart = lazy(() =>
  import('../../../charts/ApexChart').then((m) => ({ default: m.ApexChart }))
);

type ToneKey = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'pink' | 'red';

const TONE: Record<ToneKey, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink, #ec4899) 14%, transparent)', fg: '#db2777' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 14%, transparent)', fg: '#dc2626' },
};

const svg = (children: ReactNode) => (
  <svg
    style={{ width: 16, height: 16 }}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_PACKAGE = svg(
  <>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </>
);
const I_TRUCK = svg(
  <>
    <rect x="1" y="3" width="15" height="13" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </>
);
const I_CLOCK = svg(
  <>
    <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
    <path d="M12 7v5l3 3" />
  </>
);
const I_DONE = svg(
  <>
    <path d="M7 12l5 5l10 -10" />
    <path d="M2 12l5 5m5 -5l5 -5" />
  </>
);
const I_CREDIT = svg(
  <>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <line x1="7" y1="15" x2="7.01" y2="15" />
    <line x1="11" y1="15" x2="13" y2="15" />
  </>
);
const I_SHIELD = svg(
  <>
    <path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" />
    <path d="M9 12l2 2l4 -4" />
  </>
);
const I_AWARD = svg(
  <>
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </>
);

interface StaticKpiItem {
  key: string;
  label: string;
  value: string;
  unit?: string;
  sub: string;
  badge?: string;
  tone: ToneKey;
  icon: ReactNode;
}

const STATIC_KPIS: StaticKpiItem[] = [
  { key: 'total_capacity', label: 'Total Capacity', value: '8,780', unit: 'MW', sub: 'Total Capacity', tone: 'accent', icon: I_BOLT },
  { key: 'total_quantity', label: 'Total Quantity', value: '61', unit: 'Sites', sub: 'Allocated quantity', tone: 'cyan', icon: I_PACKAGE },
  { key: 'supply_done', label: 'Material Supplied', value: '61', unit: 'Sites', sub: 'Material supply done', badge: '100%', tone: 'emerald', icon: I_TRUCK },
  { key: 'supply_pending', label: 'Material Pending', value: '0', unit: 'Sites', sub: 'Material supply pending', badge: '0%', tone: 'amber', icon: I_CLOCK },
  { key: 'inst_done', label: 'Installation Done', value: '61', unit: 'Sites', sub: 'Installed sites', badge: '100%', tone: 'emerald', icon: I_DONE },
  { key: 'inst_pending', label: 'Installation Pending', value: '0', unit: 'Sites', sub: 'Awaiting installation', badge: '0%', tone: 'amber', icon: I_CLOCK },
  { key: 'pay90_done', label: 'Payment 90% Done', value: '61', unit: 'Sites', sub: '90% received', badge: '100%', tone: 'violet', icon: I_CREDIT },
  { key: 'pay90_pending', label: 'Payment 90% Pending', value: '0', unit: 'Sites', sub: '90% pending', badge: '0%', tone: 'amber', icon: I_CLOCK },
  { key: 'cmc_rec_1', label: 'CMC (2%) Recd · 1st Yr', value: '61', unit: 'Sites', sub: '1st year received', badge: '100%', tone: 'emerald', icon: I_SHIELD },
  { key: 'cmc_rec_2', label: 'CMC (2%) Recd · 2nd Yr', value: '0', unit: 'Sites', sub: '2nd year received', tone: 'emerald', icon: I_SHIELD },
  { key: 'cmc_rec_3', label: 'CMC (2%) Recd · 3rd Yr', value: '0', unit: 'Sites', sub: '3rd year received', tone: 'emerald', icon: I_SHIELD },
  { key: 'cmc_rec_4', label: 'CMC (2%) Recd · 4th Yr', value: '0', unit: 'Sites', sub: '4th year received', tone: 'emerald', icon: I_AWARD },
  { key: 'cmc_rec_5', label: 'CMC (2%) Recd · 5th Yr', value: '0', unit: 'Sites', sub: '5th year received', tone: 'emerald', icon: I_AWARD },
  { key: 'cmc_pen_1', label: 'CMC (2%) Pend · 1st Yr', value: '61', unit: 'Sites', sub: '1st year pending', tone: 'amber', icon: I_CLOCK },
  { key: 'cmc_pen_2', label: 'CMC (2%) Pend · 2nd Yr', value: '0', unit: 'Sites', sub: '2nd year pending', tone: 'amber', icon: I_CLOCK },
  { key: 'cmc_pen_3', label: 'CMC (2%) Pend · 3rd Yr', value: '0', unit: 'Sites', sub: '3rd year pending', tone: 'amber', icon: I_CLOCK },
  { key: 'cmc_pen_4', label: 'CMC (2%) Pend · 4th Yr', value: '0', unit: 'Sites', sub: '4th year pending', tone: 'amber', icon: I_CLOCK },
  { key: 'cmc_pen_5', label: 'CMC (2%) Pend · 5th Yr', value: '0', unit: 'Sites', sub: '5th year pending', tone: 'amber', icon: I_CLOCK },
];

const PROJECT_DETAIL_HEADERS = [
  'Sr. No.',
  'Department',
  'Project',
  'State',
  'District',
  'Block',
  'Latitude',
  'Longitude',
  'Location',
  'Quantity',
  'Status',
  'Luminary No.',
  'Panel No.',
  'Battery No.',
  'Date of Installation',
  'Date of Completion',
  'Project Officer Name',
];

const CMC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'] as const;

const CMC_SUB_HEADERS = [
  '1st Quarter',
  '2nd Quarter',
  '3rd Quarter',
  '4th Quarter',
  '5th Quarter',
  'Date of Visit',
  'CMC Submission Date',
];

const ALL_COLUMN_HEADERS: string[] = [
  ...PROJECT_DETAIL_HEADERS,
  ...CMC_YEARS.flatMap((yr) => CMC_SUB_HEADERS.map((sub) => `${yr} ${sub}`)),
];

const STATIC_ROWS: string[][] = [
  [
    '1',
    '20 MW',
    '19',
    '19',
    '0',
    '19',
    '0',
    '19',
    '0',
    '21,32,292',
    '0',
    '12,37,196',
    '0',
    '0',
    '15,79,300',
    '0',
    '0',
    ...Array.from({ length: CMC_YEARS.length * CMC_SUB_HEADERS.length }, () => '0'),
  ],
];

const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
  }
  .solar-erp-page .ax-page-head { margin-block-end: 10px; }
  .solar-erp-page .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .solar-erp-page .ax-dash-grid { margin-top: 0; }
  .solar-erp-page .ax-card { min-width: 0; }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
  }
  .solar-erp-page .ax-table-grouped {
    border-collapse: collapse;
    width: 100%;
    min-width: 4200px;
  }
  .solar-erp-page .ax-table-grouped thead th {
    background: var(--ax-surface-subtle, #f8fafc);
    color: #334155;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    text-align: center;
    vertical-align: middle;
    border: 1px solid var(--ax-border, #e2e8f0);
    padding: 10px 12px;
    white-space: nowrap;
  }
  .solar-erp-page .ax-table-grouped tbody td {
    border: 1px solid var(--ax-border, #e2e8f0);
    padding: 10px 12px;
    font-size: 12.5px;
    text-align: center;
    white-space: nowrap;
    color: var(--ax-text-strong, #0f172a);
  }
`;

function KpiCard({ icon, tone, label, value, unit, sub, badge }: StaticKpiItem) {
  const t = TONE[tone];
  return (
    <div
      className="ax-card ax-col--2"
      role="region"
      aria-label={label}
      style={{
        borderRadius: 'var(--ax-radius-lg, 12px)',
        background: 'var(--ax-bg-surface, #ffffff)',
        border: '1px solid var(--ax-border, #e2e8f0)',
      }}
    >
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--ax-radius-md, 8px)',
                background: t.bg,
                color: t.fg,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
            </span>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ax-text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {label}
            </span>
          </div>
          {badge && (
            <span className="ax-kpi__delta ax-kpi__delta--up" style={{ fontSize: '11px', padding: '1px 6px', flexShrink: 0 }}>
              {badge}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--ax-font-display)',
                fontSize: '1.35rem',
                fontWeight: 700,
                lineHeight: 1.1,
                color: 'var(--ax-text-strong)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {value}{' '}
              {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
            </div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--ax-text-muted)',
                marginTop: '2px',
                fontWeight: 500,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {sub}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TripuraShlDashboard() {
  const [search, setSearch] = useState('');

  const lastUpdated = useMemo(
    () =>
      new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    []
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return STATIC_ROWS;
    return STATIC_ROWS.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)));
  }, [search]);

  const exportRows = useMemo(
    () =>
      filteredRows.map((row) =>
        Object.fromEntries(ALL_COLUMN_HEADERS.map((h, i) => [h, row[i] ?? '0']))
      ),
    [filteredRows]
  );

  const exportCols = useMemo<ExportColumn<Record<string, string>>[]>(
    () => ALL_COLUMN_HEADERS.map((h) => ({ header: h, accessor: (r) => r[h] ?? '0' })),
    []
  );

  return (
    <div className="ax-page solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="Tripura SHL Dashboard"
        subtitle={`Solar Home Lighting (SHL) / TREDA installations, verification and analytics across Tripura · Last updated ${lastUpdated}`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Tripura', href: '/state/tripura' },
          { label: 'Dashboards' },
          { label: 'SHL Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <Link
              to="/main-portal/tripura/shl/add"
              className="ax-btn ax-btn--primary ax-btn--sm"
              style={{ textDecoration: 'none' }}
            >
              + Add SHL Data
            </Link>
            <Link
              to="/main-portal/tripura/shl/view"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ textDecoration: 'none' }}
            >
              View SHL Data
            </Link>
            <Link
              to="/main-portal/tripura/shl/upload"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ textDecoration: 'none' }}
            >
              Upload SHL Data
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid">
        {/* Executive Welcome Banner (matching Goa SRT Dashboard) */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Tripura SHL Dashboard Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Tripura · Dashboards</p>
              <h2 className="ax-card__title">Welcome to Tripura SHL Dashboard</h2>
              <p className="ax-welcome__lede">
                Tripura SHL overview: <b>8,780 MW</b> total capacity, <b>61</b> total quantity, <b>61</b> material supplied,{' '}
                <b>61 (100%)</b> installed, <b>61</b> payment 90% received, and <b>61</b> 1st year CMC (2%) received /{' '}
                <b>61</b> pending.
              </p>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Capacity</dt>
                <dd className="ax-num">8,780 MW</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  All Volume
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Total Quantity</dt>
                <dd className="ax-num">61</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>
                  Total Allocation
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Sites</dt>
                <dd className="ax-num">61</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  100% Complete
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Payment 90%</dt>
                <dd className="ax-num">61</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  0 Pending
                </small>
              </div>
            </dl>
          </div>
        </section>

        {/* Individual KPI Cards Grid (matching Goa SRT Dashboard KpiCard layout) */}
        {STATIC_KPIS.map((item) => (
          <KpiCard key={item.key} {...item} />
        ))}

        {/* Bar Graph: Stage-Wise Done vs Pending Comparison */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Stage-wise done vs pending chart">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">5-Year CMC &amp; Payment Progress</span>
              <h2 className="ax-card__title">Stage-Wise Done vs Pending Comparison</h2>
              <p className="ax-card__subtitle">
                Static comparison across Material Supply, Installation, 90% Payment &amp; 1st–5th Year CMC (2%)
              </p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
                61 Sites
              </span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: 300 }} />}>
              <ApexChart
                type="bar"
                height={300}
                legend="top"
                ariaLabel="Tripura SHL stage-wise done vs pending bar chart"
                series={[
                  { name: 'Done / Received', data: [61, 61, 61, 61, 0, 0, 0, 0] },
                  { name: 'Pending', data: [0, 0, 0, 61, 0, 0, 0, 0] },
                ]}
                apex={{
                  colors: ['#16a34a', '#d97706'],
                  plotOptions: {
                    bar: {
                      horizontal: false,
                      columnWidth: '52%',
                      borderRadius: 4,
                    },
                  },
                  dataLabels: { enabled: false },
                  stroke: { show: true, width: 2, colors: ['transparent'] },
                  xaxis: {
                    categories: [
                      'Material',
                      'Installed',
                      'Pay 90%',
                      'CMC Y1',
                      'CMC Y2',
                      'CMC Y3',
                      'CMC Y4',
                      'CMC Y5',
                    ],
                  },
                  yaxis: { min: 0, forceNiceScale: true },
                  grid: { strokeDashArray: 4 },
                  tooltip: { y: { formatter: (v: number) => `${v} sites` } },
                }}
              />
            </Suspense>
          </div>
        </section>

        {/* Donut / Pie Chart: Work Progress Status */}
        <section className="ax-card ax-col--4" role="region" aria-label="Status Breakdown donut chart">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">Status Breakdown</h2>
              <p className="ax-card__subtitle">Total 61 Sites · 100% Completed</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: 240 }} />}>
              <ApexChart
                type="donut"
                height={240}
                legend="none"
                ariaLabel="Tripura SHL status breakdown donut chart"
                series={[61, 61, 61, 0]}
                apex={{
                  labels: ['Installed', 'Supplied', 'Pay 90% Done', 'Pending'],
                  colors: ['#16a34a', '#0891b2', '#7c3aed', '#d97706'],
                  stroke: { width: 3, colors: ['#ffffff'] },
                  dataLabels: { enabled: false },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          total: {
                            show: true,
                            label: 'Total Qty',
                            formatter: () => '61',
                          },
                        },
                      },
                    },
                  },
                  tooltip: { y: { formatter: (v: number) => `${v} sites` } },
                }}
              />
            </Suspense>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              {[
                { label: 'Installed', value: '61', color: '#16a34a' },
                { label: 'Material Supplied', value: '61', color: '#0891b2' },
                { label: 'Payment 90% Done', value: '61', color: '#7c3aed' },
                { label: 'Pending', value: '0', color: '#d97706' },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 12.5,
                    color: 'var(--ax-text-strong, #0f172a)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: row.color }} />
                    <span style={{ color: 'var(--ax-text-muted, #64748b)' }}>{row.label}</span>
                  </span>
                  <b className="ax-num">{row.value}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* State Operations Card (matching Goa SRT Dashboard) */}
        <section className="ax-card ax-col--12" role="region" aria-label="State Operations Overview">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>
                State Operations
              </span>
              <h3 className="ax-card__title">Tripura · Tripura SHL Dashboard</h3>
              <p className="ax-card__subtitle">61 installations across All Volume in Tripura</p>
            </div>
            <Link
              to="/main-portal/tripura/shl/view"
              className="ax-btn ax-btn--sm ax-btn--primary"
              style={{ textDecoration: 'none' }}
            >
              View Installation Register →
            </Link>
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed &amp; Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  61 <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>(100%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  0 <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>(0%)</span>
                </div>
              </div>
            </div>

            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
                  Overall Installation Execution Efficiency
                </span>
                <b className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  100%
                </b>
              </div>
              <div className="ax-progress ax-progress--sm">
                <div className="ax-progress__track">
                  <div className="ax-progress__fill" style={{ width: '100%', background: 'var(--ax-viz-emerald, #10b981)' }} />
                </div>
              </div>
            </div>

            <div
              style={{
                paddingTop: 'var(--ax-space-2)',
                borderTop: '1px solid var(--ax-border-subtle, #f1f5f9)',
                fontSize: 'var(--ax-text-xs)',
                color: 'var(--ax-text-muted)',
              }}
            >
              <b>Supply, Payment &amp; CMC:</b> 61 supplied · 61 installed · 61 payment 90% received · 61 1st yr CMC (2%) received · 61 1st yr CMC (2%) pending.
            </div>
          </div>
        </section>

        {/* District Capacity Wise Grouped Table Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="District Capacity Wise">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Capacity Wise</h2>
              <p className="ax-card__subtitle">
                Project details and 1st to 5th Year CMC period breakdown
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search district capacity..."
                  ariaLabel="Search District Capacity Wise"
                />
                <TableExportToolbar
                  onCopy={() => {
                    void copyTableDataToClipboard(exportRows, exportCols);
                  }}
                  onExportCSV={() => exportDataToCSV(exportRows, exportCols, 'Tripura_SHL_District_Capacity_Wise')}
                  onExportExcel={() => exportDataToExcel(exportRows, exportCols, 'Tripura_SHL_District_Capacity_Wise')}
                  onExportPDF={() => printTableData(exportRows, exportCols, 'Tripura SHL - District Capacity Wise')}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="ax-table ax-table--hover ax-table-grouped">
              <thead>
                <tr>
                  <th colSpan={PROJECT_DETAIL_HEADERS.length}>Project Details</th>
                  {CMC_YEARS.map((yr) => (
                    <th key={yr} colSpan={CMC_SUB_HEADERS.length}>
                      {yr} CMC Period
                    </th>
                  ))}
                </tr>
                <tr>
                  {PROJECT_DETAIL_HEADERS.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                  {CMC_YEARS.flatMap((yr) =>
                    CMC_SUB_HEADERS.map((sub) => <th key={`${yr}-${sub}`}>{sub}</th>)
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, rIdx) => (
                  <tr key={rIdx} className="ax-table__row">
                    {row.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        className="ax-num"
                        style={cIdx === 0 ? { fontWeight: 700 } : undefined}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default TripuraShlDashboard;
