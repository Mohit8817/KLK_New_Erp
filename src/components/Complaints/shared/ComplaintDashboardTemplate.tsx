import {
  lazy,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import {
<<<<<<< HEAD
  DashboardSkeleton,
=======
<<<<<<< HEAD
  DashboardSkeleton,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  Pagination,
  usePagination,
  TableExportToolbar,
  type ExportColumn,
} from '../../../common';
import { SearchInput } from '../../../common/search/SearchInput';
import {
  exportRowsCSV,
  copyRowsToClipboard,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Vendor-Management/up/Installation/upInstallationShared';
import { complaintPortalService } from './complaintPortalService';
import { pickRowValue } from './ComplaintTableTemplate';
import type { ComplaintModuleConfig, ComplaintRecord } from './complaintTypes';

const ApexChart = lazy(() =>
  import('../../charts/ApexChart').then((m) => ({ default: m.ApexChart }))
);

const LIGHT_BLUE = '#2f7df2';
const LIGHT_GREEN = '#10b981';

const cv = (n: string) =>
  typeof document !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue(n).trim()
    : '';
const num = (x: number) => x.toLocaleString('en-IN');
const fmtTime = (d: Date) =>
  d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

const useChartHeight = (desktop: number, mobile: number) => {
  const pick = () =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? mobile : desktop;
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
  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
    <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
  </svg>
);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" />
  </svg>
);
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_USERS = svg(<><path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /><path d="M21 21v-2a4 4 0 0 0 -3 -3.85" /></>);
const I_LIST = svg(<><path d="M9 6l11 0" /><path d="M9 12l11 0" /><path d="M9 18l11 0" /><path d="M5 6l0 .01" /><path d="M5 12l0 .01" /><path d="M5 18l0 .01" /></>);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_ALERT = svg(<><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" /><path d="M12 17h.01" /></>);
const I_PLUS = svg(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
const I_ASSIGN = svg(<><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" /><path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" /><path d="M9 12l2 2l4 -4" /></>);
const I_MODULES = svg(<><path d="M4 4h6v6h-6z" /><path d="M14 4h6v6h-6z" /><path d="M4 14h6v6h-6z" /><path d="M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /></>);
const I_X = svg(<><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6" /><path d="M9 9l6 6" /></>);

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

type CloserBucket = 'approved' | 'pending' | 'rejected';

function getCloserBucket(r: ComplaintRecord): CloserBucket {
<<<<<<< HEAD
  const st = String(r.closer_approved ?? r.status ?? r.complaint_status ?? r.close_status ?? '0')
=======
<<<<<<< HEAD
  const st = String(r.closer_approved ?? r.status ?? r.complaint_status ?? r.close_status ?? '0')
=======
  const st = String(r.closer_approved ?? r.close_status ?? r.status ?? r.complaint_status ?? '0')
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    .toLowerCase()
    .trim();
  if (st === '1' || st === 'approved' || st === 'resolved' || st === 'closed') return 'approved';
  if (st === '2' || st === 'rejected') return 'rejected';
  return 'pending';
}

function isRowAssigned(r: ComplaintRecord): boolean {
<<<<<<< HEAD
  const v = r.assign_to ?? r.assigned_to ?? r.assign ?? r.vendor_name ?? r.assigned_vendor;
=======
  const v = r.assign_to ?? r.assigned_to ?? r.vendor_name ?? r.assigned_vendor;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  return Boolean(v !== undefined && v !== null && String(v).trim() !== '');
}

function parseMonthKey(raw: unknown): string | null {
  if (!raw) return null;
  const s = String(raw).trim();
  const iso = s.match(/^(\d{4})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}`;
  const dmy = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}`;
  return null;
}

interface DistrictSummaryRow {
  district: string;
  total: number;
  open: number;
  approved: number;
  rejected: number;
}

interface BreakdownSummaryData {
  key: string;
  title: string;
  labelColumnHeader: string;
  hasOpenClose: boolean;
  rowsData: Array<{
    name: string;
    total: number;
    open: number;
    closed: number;
  }>;
}

function BreakdownSummaryCard({
  bd,
  colClass,
  totalStats,
  exportFileBase,
  dashboardTitle,
  stamp,
}: {
  bd: BreakdownSummaryData;
  colClass: string;
  totalStats: number;
  exportFileBase: string;
  dashboardTitle: string;
  stamp: string;
}) {
  const {
    paged,
    curPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: bd.rowsData, initialPageSize: 10 });

  const exportCols: ExportColumn<(typeof bd.rowsData)[number]>[] = [
    { header: bd.labelColumnHeader, accessor: 'name' },
    { header: 'Total Complaints', accessor: 'total' },
    ...(bd.hasOpenClose
      ? [
          { header: 'Open', accessor: 'open' as const },
          { header: 'Closed', accessor: 'closed' as const },
        ]
      : []),
  ];

  return (
    <section className={`ax-card ${colClass}`} role="region" aria-label={bd.title}>
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">Geographic Breakdown</span>
          <h2 className="ax-card__title">{bd.title}</h2>
          <p className="ax-card__subtitle">
            {bd.rowsData.length} entries from live dashboard API
          </p>
        </div>
        <div className="ax-card__actions">
          <TableExportToolbar
            onCopy={() => copyRowsToClipboard(bd.rowsData, exportCols)}
            onExportCSV={() =>
              exportRowsCSV(bd.rowsData, exportCols, `${exportFileBase}_${bd.key}_${stamp}`)
            }
            onExportExcel={() =>
              exportRowsExcel(bd.rowsData, exportCols, `${exportFileBase}_${bd.key}_${stamp}`)
            }
            onExportPDF={() =>
              exportRowsPDF(bd.rowsData, exportCols, `${dashboardTitle} — ${bd.title}`)
            }
          />
        </div>
      </div>
      <div className="ax-table-wrap">
        <table className="ax-table ax-table--hover">
          <thead className="ax-table__head">
            <tr>
              <th className="ax-table__th" scope="col">{bd.labelColumnHeader}</th>
              <th className="ax-table__th ax-table__th--num" scope="col">Total</th>
              {bd.hasOpenClose && (
                <>
                  <th className="ax-table__th ax-table__th--num" scope="col">Open</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Closed</th>
                </>
              )}
              <th className="ax-table__th ax-table__th--num" scope="col">Share (%)</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((row) => (
              <tr key={row.name} className="ax-table__row">
                <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                  {row.name}
                </td>
                <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 700, color: 'var(--ax-accent)' }}>
                  {num(row.total)}
                </td>
                {bd.hasOpenClose && (
                  <>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber)' }}>
                      {num(row.open)}
                    </td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald)', fontWeight: 600 }}>
                      {num(row.closed)}
                    </td>
                  </>
                )}
                <td className="ax-table__td ax-table__td--num ax-num">{pctOf(row.total, totalStats)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ax-card__footer" style={footerStyle}>
        <div className="ula-pagination-left">
          <Pagination
            currentPage={curPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[10, 25, 50, 100]}
          />
        </div>
      </div>
    </section>
  );
}

export interface ComplaintDashboardTemplateProps {
  config: ComplaintModuleConfig;
}

export function ComplaintDashboardTemplate({ config }: ComplaintDashboardTemplateProps) {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ComplaintRecord[]>([]);
  const [summary, setSummary] = useState<Record<string, any>>({});
  const [breakdowns, setBreakdowns] = useState<Record<string, ComplaintRecord[]>>({});
  const [vendorsMap, setVendorsMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'open' | 'assigned' | 'approved' | 'rejected'>('All');
  const [registerQuery, setRegisterQuery] = useState('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);
  const gaugeH = useChartHeight(210, 190);

  useEffect(() => {
    setSelectedDistrict('All');
    setStatusFilter('All');
    setRegisterQuery('');
  }, [config.id]);

  const load = useCallback(async () => {
    setLoading(true);
    setErrors([]);
    const errs: string[] = [];

    const hasDash = Boolean(config.api.dashboard);
    const hasList = Boolean(config.api.list && config.api.list !== config.api.dashboard);

    const [dashRes, listRes] = await Promise.allSettled([
      hasDash ? complaintPortalService.fetchComplaintList(config.api.dashboard) : Promise.resolve(null),
      hasList ? complaintPortalService.fetchComplaintList(config.api.list) : Promise.resolve(null),
    ]);

    if (dashRes.status === 'rejected') {
      errs.push(dashRes.reason?.message || 'Failed to load dashboard API');
    }
    if (listRes.status === 'rejected') {
      errs.push(listRes.reason?.message || 'Failed to load complaints list API');
    }

    const dashVal = dashRes.status === 'fulfilled' ? dashRes.value : null;
    const listVal = listRes.status === 'fulfilled' ? listRes.value : null;

    const mergedRows = listVal?.rows?.length ? listVal.rows : dashVal?.rows || [];
    const mergedSummary = { ...(listVal?.summary || {}), ...(dashVal?.summary || {}) };
    const mergedBreakdowns = { ...(listVal?.breakdowns || {}), ...(dashVal?.breakdowns || {}) };

    const vMap: Record<string, string> = { '0': 'Self', '1': 'Onsite' };
    (listVal?.vendors || []).forEach((v) => {
      vMap[v.value] = v.label;
    });

    setRows(mergedRows);
    setSummary(mergedSummary);
    setBreakdowns(mergedBreakdowns);
    setVendorsMap(vMap);
    setErrors(errs);
    setUpdatedAt(new Date());
    setLoading(false);
  }, [config.api.dashboard, config.api.list]);

  useEffect(() => {
    load();
  }, [load]);

  /* ───────── Derived Metrics Strictly from Live API Data ───────── */
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  const hasApiDistrictBreakdown = useMemo(
    () =>
      Object.entries(breakdowns).some(
        ([k, list]) => (k.startsWith('district_') || k === 'districts') && Array.isArray(list) && list.length > 0
      ),
    [breakdowns]
  );

  const hasApiSummary = useMemo(
    () => summary.total_complaint !== undefined || summary.total !== undefined,
    [summary]
  );

<<<<<<< HEAD
  const districtSummaryRows = useMemo<DistrictSummaryRow[]>(() => {
    const map = new Map<string, DistrictSummaryRow>();

    // Seed from API dashboard district breakdown if available (e.g. district_srt, district_ssl)
    if (hasApiDistrictBreakdown) {
      Object.entries(breakdowns).forEach(([k, list]) => {
        if (!k.startsWith('district_') && k !== 'districts') return;
        list.forEach((item) => {
          const dName = pickRowValue(item, ['district', 'name'], '') || 'Not Specified';
          const tot =
            Number(pickRowValue(item, ['total', 'total_complaint', 'total_complaints', 'count'], '0')) || 0;
          const op =
            Number(pickRowValue(item, ['open', 'open_complaint', 'open_count', 'pending'], '0')) || 0;
          const cl =
            Number(pickRowValue(item, ['closed', 'close_complaint', 'close_count', 'resolved'], '0')) || 0;
          map.set(dName, { district: dName, total: tot, open: op, approved: cl, rejected: 0 });
        });
=======
  const districtSummaryRows = useMemo<DistrictSummaryRow[]>(() => {
    const map = new Map<string, DistrictSummaryRow>();

    // Seed from API dashboard district breakdown if available (e.g. district_srt, district_ssl)
    if (hasApiDistrictBreakdown) {
      Object.entries(breakdowns).forEach(([k, list]) => {
        if (!k.startsWith('district_') && k !== 'districts') return;
        list.forEach((item) => {
          const dName = pickRowValue(item, ['district', 'name'], '') || 'Not Specified';
          const tot =
            Number(pickRowValue(item, ['total', 'total_complaint', 'total_complaints', 'count'], '0')) || 0;
          const op =
            Number(pickRowValue(item, ['open', 'open_complaint', 'open_count', 'pending'], '0')) || 0;
          const cl =
            Number(pickRowValue(item, ['closed', 'close_complaint', 'close_count', 'resolved'], '0')) || 0;
          map.set(dName, { district: dName, total: tot, open: op, approved: cl, rejected: 0 });
        });
      });

      // Supplement per-district rejected counts from live rows without overwriting API totals
      rows.forEach((r) => {
        if (getCloserBucket(r) !== 'rejected') return;
        const dName = pickRowValue(r, ['district', 'f_district'], 'Unknown');
        const existing = map.get(dName);
        if (existing) existing.rejected += 1;
      });
    } else if (rows.length > 0) {
      // Aggregate from live complaint rows only when dashboard API lacks district breakdown
=======
  const districtSummaryRows = useMemo<DistrictSummaryRow[]>(() => {
    const map = new Map<string, DistrictSummaryRow>();

    // Seed from API dashboard district breakdown if available
    Object.entries(breakdowns).forEach(([k, list]) => {
      if (!k.startsWith('district_')) return;
      list.forEach((item) => {
        const dName = pickRowValue(item, ['district', 'name'], '');
        if (!dName) return;
        const tot = Number(pickRowValue(item, ['total', 'total_complaint', 'count'], '0')) || 0;
        const op = Number(pickRowValue(item, ['open', 'open_count', 'pending'], '0')) || 0;
        const cl = Number(pickRowValue(item, ['closed', 'close_count', 'resolved'], '0')) || 0;
        map.set(dName, { district: dName, total: tot, open: op, approved: cl, rejected: 0 });
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      });

<<<<<<< HEAD
      // Supplement per-district rejected counts from live rows without overwriting API totals
      rows.forEach((r) => {
        if (getCloserBucket(r) !== 'rejected') return;
        const dName = pickRowValue(r, ['district', 'f_district'], 'Unknown');
        const existing = map.get(dName);
        if (existing) existing.rejected += 1;
      });
    } else if (rows.length > 0) {
      // Aggregate from live complaint rows only when dashboard API lacks district breakdown
=======
    // Aggregate from live complaint rows
    if (rows.length > 0) {
      map.clear();
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      rows.forEach((r) => {
        const dName = pickRowValue(r, ['district', 'f_district'], 'Unknown');
        const entry = map.get(dName) || { district: dName, total: 0, open: 0, approved: 0, rejected: 0 };
        entry.total += 1;
        const b = getCloserBucket(r);
        if (b === 'approved') entry.approved += 1;
        else if (b === 'rejected') entry.rejected += 1;
        else entry.open += 1;
        map.set(dName, entry);
      });
    }

    const all = [...map.values()].sort((a, b) => b.total - a.total || a.district.localeCompare(b.district));
    if (selectedDistrict === 'All') return all;
    return all.filter((r) => r.district === selectedDistrict);
<<<<<<< HEAD
  }, [breakdowns, hasApiDistrictBreakdown, rows, selectedDistrict]);
=======
<<<<<<< HEAD
  }, [breakdowns, hasApiDistrictBreakdown, rows, selectedDistrict]);
=======
  }, [breakdowns, rows, selectedDistrict]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => {
      const d = pickRowValue(r, ['district', 'f_district'], '');
      if (d) set.add(d);
    });
    Object.entries(breakdowns).forEach(([k, list]) => {
<<<<<<< HEAD
      if (!k.startsWith('district_') && k !== 'districts') return;
=======
      if (!k.startsWith('district_')) return;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      list.forEach((item) => {
        const d = pickRowValue(item, ['district', 'name'], '');
        if (d) set.add(d);
      });
    });
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [breakdowns, rows]);

  const scopedRows = useMemo(() => {
    if (selectedDistrict === 'All') return rows;
    return rows.filter((r) => pickRowValue(r, ['district', 'f_district'], '') === selectedDistrict);
  }, [rows, selectedDistrict]);

  const stats = useMemo(() => {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    const useRootApiSummary = selectedDistrict === 'All' && hasApiSummary;
    const selectedApiDist =
      selectedDistrict !== 'All' && hasApiDistrictBreakdown ? districtSummaryRows[0] : undefined;

    const total = useRootApiSummary
<<<<<<< HEAD
=======
      ? Number(summary.total_complaint ?? summary.total ?? 0)
      : selectedApiDist
      ? selectedApiDist.total
      : scopedRows.length || Number(summary.total_complaint ?? 0);

    const approved = useRootApiSummary
      ? Number(summary.close_complaint ?? summary.closed ?? 0)
      : selectedApiDist
      ? selectedApiDist.approved
      : scopedRows.filter((r) => getCloserBucket(r) === 'approved').length;

    const open = useRootApiSummary
      ? Number(summary.open_complaint ?? summary.open ?? 0)
      : selectedApiDist
      ? selectedApiDist.open
      : scopedRows.filter((r) => getCloserBucket(r) !== 'approved').length;

    const rejected = scopedRows.filter((r) => getCloserBucket(r) === 'rejected').length;
    const assigned = scopedRows.filter((r) => isRowAssigned(r) && getCloserBucket(r) !== 'approved').length;
    const unassigned = Math.max(0, open - assigned);
    const pending =
      useRootApiSummary || selectedApiDist
        ? Math.max(0, open - (scopedRows.length > 0 ? Math.min(rejected, open) : 0))
        : scopedRows.filter((r) => getCloserBucket(r) === 'pending').length;

    return { total, open, assigned, unassigned, pending, approved, rejected };
  }, [districtSummaryRows, hasApiDistrictBreakdown, hasApiSummary, scopedRows, selectedDistrict, summary]);
=======
    const useApiSummary = selectedDistrict === 'All' && rows.length === 0;
    const total = useApiSummary
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      ? Number(summary.total_complaint ?? summary.total ?? 0)
      : selectedApiDist
      ? selectedApiDist.total
      : scopedRows.length || Number(summary.total_complaint ?? 0);

    const approved = useRootApiSummary
      ? Number(summary.close_complaint ?? summary.closed ?? 0)
      : selectedApiDist
      ? selectedApiDist.approved
      : scopedRows.filter((r) => getCloserBucket(r) === 'approved').length;

    const open = useRootApiSummary
      ? Number(summary.open_complaint ?? summary.open ?? 0)
      : selectedApiDist
      ? selectedApiDist.open
      : scopedRows.filter((r) => getCloserBucket(r) !== 'approved').length;

    const rejected = scopedRows.filter((r) => getCloserBucket(r) === 'rejected').length;
    const assigned = scopedRows.filter((r) => isRowAssigned(r) && getCloserBucket(r) !== 'approved').length;
    const unassigned = Math.max(0, open - assigned);
    const pending =
      useRootApiSummary || selectedApiDist
        ? Math.max(0, open - (scopedRows.length > 0 ? Math.min(rejected, open) : 0))
        : scopedRows.filter((r) => getCloserBucket(r) === 'pending').length;

    return { total, open, assigned, unassigned, pending, approved, rejected };
<<<<<<< HEAD
  }, [districtSummaryRows, hasApiDistrictBreakdown, hasApiSummary, scopedRows, selectedDistrict, summary]);
=======
  }, [rows.length, scopedRows, selectedDistrict, summary]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  const deferredQuery = useDeferredValue(registerQuery);
  const filteredRegisterRows = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return scopedRows
      .filter((r) => {
        if (statusFilter === 'All') return true;
        const b = getCloserBucket(r);
        if (statusFilter === 'open') return b !== 'approved';
        if (statusFilter === 'assigned') return isRowAssigned(r) && b !== 'approved';
        if (statusFilter === 'approved') return b === 'approved';
        if (statusFilter === 'rejected') return b === 'rejected';
        return true;
      })
      .filter((r) => {
        if (!q) return true;
        return Object.values(r).some(
          (v) => v !== null && v !== undefined && typeof v !== 'object' && String(v).toLowerCase().includes(q)
        );
      });
  }, [deferredQuery, scopedRows, statusFilter]);

  const {
    paged: pagedRows,
    curPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: filteredRegisterRows, initialPageSize: 15 });

  useEffect(() => {
    setPage(1);
  }, [config.id, selectedDistrict, statusFilter, registerQuery, setPage]);

  const {
    paged: pagedDistrictRows,
    curPage: districtCurPage,
    pageSize: districtPageSize,
    totalItems: districtTotalItems,
    setPage: setDistrictPage,
    setPageSize: setDistrictPageSize,
  } = usePagination({ data: districtSummaryRows, initialPageSize: 10 });

  useEffect(() => {
    setDistrictPage(1);
  }, [config.id, selectedDistrict, setDistrictPage]);

  // Monthly counts for Bar chart
  const monthlyRows = useMemo(() => {
    const map = new Map<string, number>();
    scopedRows.forEach((r) => {
      const m = parseMonthKey(r.complaint_date ?? r.created_date ?? r.created_at);
      if (m) map.set(m, (map.get(m) || 0) + 1);
    });
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-12);
  }, [scopedRows]);

<<<<<<< HEAD
  // Village / Block / Panchayat hotspot breakdown (prefer API breakdown when viewing All districts)
  const topVillages = useMemo(() => {
    const apiLocEntries = Object.entries(breakdowns).filter(
      ([k, list]) =>
        Array.isArray(list) &&
        list.length > 0 &&
        (k.startsWith('village_') ||
          k.startsWith('block_') ||
          k.startsWith('panchyat_') ||
          k.startsWith('panchayat_') ||
          k.startsWith('taluka_') ||
          k.startsWith('tehsil_') ||
          k === 'blocks')
    );

    if (selectedDistrict === 'All' && apiLocEntries.length > 0) {
      // Pick the primary non-district breakdown (avoid double-counting block + panchayat in top-6 list)
      const [, list] = apiLocEntries[0];
      const map = new Map<string, number>();
      list.forEach((item) => {
        const vName =
          pickRowValue(item, ['village', 'block', 'panchyat', 'panchayat', 'taluka', 'tehsil', 'name'], '') ||
          'Not Specified';
        const cnt =
          Number(pickRowValue(item, ['total', 'total_complaint', 'total_complaints', 'count'], '0')) || 0;
=======
<<<<<<< HEAD
  // Village / Block / Panchayat hotspot breakdown (prefer API breakdown when viewing All districts)
  const topVillages = useMemo(() => {
    const apiLocEntries = Object.entries(breakdowns).filter(
      ([k, list]) =>
        Array.isArray(list) &&
        list.length > 0 &&
        (k.startsWith('village_') ||
          k.startsWith('block_') ||
          k.startsWith('panchyat_') ||
          k.startsWith('panchayat_') ||
          k.startsWith('taluka_') ||
          k.startsWith('tehsil_') ||
          k === 'blocks')
    );

    if (selectedDistrict === 'All' && apiLocEntries.length > 0) {
      // Pick the primary non-district breakdown (avoid double-counting block + panchayat in top-6 list)
      const [, list] = apiLocEntries[0];
      const map = new Map<string, number>();
      list.forEach((item) => {
        const vName =
          pickRowValue(item, ['village', 'block', 'panchyat', 'panchayat', 'taluka', 'tehsil', 'name'], '') ||
          'Not Specified';
        const cnt =
          Number(pickRowValue(item, ['total', 'total_complaint', 'total_complaints', 'count'], '0')) || 0;
        map.set(vName, (map.get(vName) || 0) + cnt);
      });
      return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    }

    const map = new Map<string, number>();
    scopedRows.forEach((r) => {
      const vName = pickRowValue(r, ['village', 'block', 'panchyat', 'panchayat', 'taluka', 'tehsil', 'location'], '');
      if (vName) map.set(vName, (map.get(vName) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [breakdowns, scopedRows, selectedDistrict]);

  // Additional API breakdowns configured on module (e.g. block_ssl, panchyat_ssl, taluka_swp, village_swp)
  const extraBreakdownTables = useMemo(() => {
    const configured = config.dashboard.breakdowns || [];
    return configured
      .filter((bd) => !bd.key.startsWith('district_') && bd.key !== 'districts')
      .map((bd) => {
        const rawList = Array.isArray(breakdowns[bd.key]) ? breakdowns[bd.key] : [];
        const hasOpenClose = rawList.some(
          (item) =>
            item.open_complaint !== undefined ||
            item.open !== undefined ||
            item.close_complaint !== undefined ||
            item.closed !== undefined
        );
        const rowsData = rawList
          .map((item) => {
            const name = pickRowValue(item, bd.labelKeys, '') || 'Not Specified';
            const total = Number(pickRowValue(item, bd.countKeys, '0')) || 0;
            const openCount = Number(pickRowValue(item, ['open_complaint', 'open', 'open_count', 'pending'], '0')) || 0;
            const closeCount =
              Number(pickRowValue(item, ['close_complaint', 'closed', 'close_count', 'resolved'], '0')) || 0;
            return { name, total, open: openCount, closed: closeCount };
          })
          .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
        return { ...bd, hasOpenClose, rowsData };
      })
      .filter((bd) => bd.rowsData.length > 0);
  }, [breakdowns, config.dashboard.breakdowns]);
=======
  // Village breakdown (from API village_* or rows)
  const topVillages = useMemo(() => {
    const map = new Map<string, number>();
    Object.entries(breakdowns).forEach(([k, list]) => {
      if (!k.startsWith('village_')) return;
      list.forEach((item) => {
        const vName = pickRowValue(item, ['village', 'name'], '');
        if (!vName) return;
        const cnt = Number(pickRowValue(item, ['total', 'total_complaint', 'count'], '0')) || 0;
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        map.set(vName, (map.get(vName) || 0) + cnt);
      });
      return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    }

    const map = new Map<string, number>();
    scopedRows.forEach((r) => {
      const vName = pickRowValue(r, ['village', 'block', 'panchyat', 'panchayat', 'taluka', 'tehsil', 'location'], '');
      if (vName) map.set(vName, (map.get(vName) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
<<<<<<< HEAD
  }, [breakdowns, scopedRows, selectedDistrict]);

  // Additional API breakdowns configured on module (e.g. block_ssl, panchyat_ssl, taluka_swp, village_swp)
  const extraBreakdownTables = useMemo(() => {
    const configured = config.dashboard.breakdowns || [];
    return configured
      .filter((bd) => !bd.key.startsWith('district_') && bd.key !== 'districts')
      .map((bd) => {
        const rawList = Array.isArray(breakdowns[bd.key]) ? breakdowns[bd.key] : [];
        const hasOpenClose = rawList.some(
          (item) =>
            item.open_complaint !== undefined ||
            item.open !== undefined ||
            item.close_complaint !== undefined ||
            item.closed !== undefined
        );
        const rowsData = rawList
          .map((item) => {
            const name = pickRowValue(item, bd.labelKeys, '') || 'Not Specified';
            const total = Number(pickRowValue(item, bd.countKeys, '0')) || 0;
            const openCount = Number(pickRowValue(item, ['open_complaint', 'open', 'open_count', 'pending'], '0')) || 0;
            const closeCount =
              Number(pickRowValue(item, ['close_complaint', 'closed', 'close_count', 'resolved'], '0')) || 0;
            return { name, total, open: openCount, closed: closeCount };
          })
          .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
        return { ...bd, hasOpenClose, rowsData };
      })
      .filter((bd) => bd.rowsData.length > 0);
  }, [breakdowns, config.dashboard.breakdowns]);
=======
  }, [breakdowns, scopedRows]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  // Top Assigned Vendors
  const topVendors = useMemo(() => {
    const map = new Map<string, number>();
    scopedRows.forEach((r) => {
<<<<<<< HEAD
      const raw = r.assign_to ?? r.assigned_to ?? r.assign ?? r.vendor_name ?? r.assigned_vendor;
=======
      const raw = r.assign_to ?? r.assigned_to ?? r.vendor_name ?? r.assigned_vendor;
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      if (raw === undefined || raw === null || String(raw).trim() === '') return;
      const key = String(raw).trim();
      const label = vendorsMap[key] || key;
      map.set(label, (map.get(label) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [scopedRows, vendorsMap]);

  // Recent 6 complaints for timeline
  const recentComplaints = useMemo(() => scopedRows.slice(0, 6), [scopedRows]);

  const pctApproved = pctOf(stats.approved, stats.total);
  const pctPending = pctOf(stats.pending, stats.total);
  const pctRejected = pctOf(stats.rejected, stats.total);

  const districtSpark = districtSummaryRows.map((d) => d.total);
  const topDistrictsRank = districtSummaryRows.slice(0, 6);
  const maxVillageCount = topVillages[0]?.[1] || 1;
  const maxVendorCount = topVendors[0]?.[1] || 1;

  const dash = (v: number) => (loading && !rows.length && !Object.keys(summary).length ? '…' : num(v));

  const milestones = [
    { label: '1. Total Complaints', v: stats.total, of: stats.total, color: 'var(--ax-accent)' },
    { label: '2. Assigned to Vendor', v: stats.assigned, of: stats.total, color: 'var(--ax-viz-cyan)' },
    { label: '3. Resolved / Approved', v: stats.approved, of: stats.total, color: 'var(--ax-viz-emerald)' },
    { label: '4. Rejected / Escalated', v: stats.rejected, of: stats.total, color: 'var(--ax-viz-red)' },
  ];

  const quickActions = [
    { label: 'Add Complaint', icon: I_PLUS, onClick: () => navigate(config.routes.add) },
    { label: 'View Register', icon: I_LIST, onClick: () => navigate(config.routes.view) },
    ...(config.routes.viewAll
      ? [{ label: 'View All SSL', icon: I_MODULES, onClick: () => navigate(config.routes.viewAll!) }]
      : []),
    { label: 'Open Tickets', icon: I_ALERT, onClick: () => setStatusFilter('open') },
    { label: 'Assigned Tickets', icon: I_ASSIGN, onClick: () => setStatusFilter('assigned') },
    { label: 'Resolved Tickets', icon: I_DONE, onClick: () => setStatusFilter('approved') },
    { label: 'Rejected Tickets', icon: I_X, onClick: () => setStatusFilter('rejected') },
    { label: 'All Portals', icon: I_PIN, onClick: () => navigate('/complaint-dashboard') },
  ];

  // Export columns for District Summary & Register
  const districtCols: ExportColumn<DistrictSummaryRow>[] = [
    { header: 'District', accessor: 'district' },
    { header: 'Total Complaints', accessor: 'total' },
    { header: 'Open', accessor: 'open' },
    { header: 'Approved / Closed', accessor: 'approved' },
    { header: 'Rejected', accessor: 'rejected' },
  ];

  const registerPreviewCols = useMemo(
    () =>
      config.table.columns
        .filter((c) => c.kind !== 'image' && c.kind !== 'assignSelect' && c.kind !== 'badge')
        .slice(0, 6),
    [config.table.columns]
  );

  const registerExportCols: ExportColumn<ComplaintRecord>[] = useMemo(
    () => [
      ...registerPreviewCols.map((c) => ({
        header: c.header,
        accessor: (row: ComplaintRecord) => {
          const keys = c.keys && c.keys.length > 0 ? c.keys : [c.key];
          return pickRowValue(row, keys, '');
        },
      })),
      {
        header: 'Closer Status',
        accessor: (row: ComplaintRecord) => {
          const b = getCloserBucket(row);
          return b === 'approved' ? 'Approved' : b === 'rejected' ? 'Rejected' : 'Pending';
        },
      },
    ],
    [registerPreviewCols]
  );

  const stamp = new Date().toISOString().slice(0, 10);

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  if (
    loading &&
    rows.length === 0 &&
    Object.keys(summary).length === 0 &&
    Object.keys(breakdowns).length === 0
  ) {
    return <DashboardSkeleton />;
  }

<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* 1. Page Header */}
      <PageHead
        title={config.dashboard.title}
        breadcrumbs={[...config.breadcrumbsBase, { label: 'Dashboard' }]}
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            {config.stateLabel} · {config.categoryLabel} · Live API metrics
            {updatedAt ? ` · last updated ${fmtTime(updatedAt)}` : ''}
          </span>
        }
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> Districts: {dash(districtOptions.length)}
            </span>
            <Link to={config.routes.add} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Complaint
            </Link>
            <Link to={config.routes.view} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Register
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
          aria-label="Complaint Dashboard Filters"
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
                {ICON_FILTER} Filter by District
              </span>

              <div className="ax-cluster dle-filter-item" style={{ gap: '6px', alignItems: 'center' }}>
                <label htmlFor="cmp-district-select" style={labelStyle}>District:</label>
                <select
                  id="cmp-district-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option value="All">All Districts ({districtOptions.length})</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {(selectedDistrict !== 'All' || statusFilter !== 'All') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => { setSelectedDistrict('All'); setStatusFilter('All'); }}
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{dash(stats.total)}</b> Complaints across{' '}
                <b style={{ color: 'var(--ax-text-strong)' }}>{dash(districtSummaryRows.length)}</b> Districts ·{' '}
                <b style={{ color: 'var(--ax-viz-emerald)' }}>{dash(stats.approved)}</b> Resolved
              </span>
            </div>
          </div>
        </section>

        {/* 3. Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Complaint Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">
                Complaint Management System · {config.stateLabel}
              </p>
              <h2 className="ax-welcome__title">{config.dashboard.title}</h2>
              <p className="ax-welcome__lede">
                Live {config.categoryLabel.toLowerCase()} overview: <b>{dash(stats.total)} Total Complaints</b> across{' '}
                <b>{dash(districtOptions.length)} districts</b>, <b>{dash(stats.open)} Open</b>,{' '}
                <b>{dash(stats.assigned)} Assigned</b>, and <b>{dash(stats.approved)} Resolved</b>.
              </p>
              <div className="ax-welcome__actions">
                <Link to={config.routes.view} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  View Complaints
                </Link>
                <Link to={config.routes.add} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  Add Complaint
                </Link>
                {config.routes.viewAll && (
                  <Link to={config.routes.viewAll} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                    View All Complaints
                  </Link>
                )}
              </div>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Complaints</dt>
                <dd className="ax-num">{dash(stats.total)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-accent)' }}>{dash(districtOptions.length)} Districts</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Open Tickets</dt>
                <dd className="ax-num">{dash(stats.open)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber)' }}>Active queue</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Resolved / Closed</dt>
                <dd className="ax-num">{dash(stats.approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald)' }}>{pctApproved}% rate</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Assigned</dt>
                <dd className="ax-num">{dash(stats.assigned)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-violet)' }}>With vendor / self</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. 8 KPI Cards */}
        <KpiCard
          icon={I_LIST}
          tone="accent"
          label="Total Complaints"
          value={dash(stats.total)}
          unit="Nos."
          sub={selectedDistrict === 'All' ? 'All registered tickets' : `Filtered by ${selectedDistrict}`}
          spark={districtSpark}
          onClick={() => setStatusFilter('All')}
        />
        <KpiCard
          icon={I_ALERT}
          tone="red"
          label="Open Complaints"
          value={dash(stats.open)}
          unit="Nos."
          sub="Awaiting closure"
          badge={`${pctOf(stats.open, stats.total)}%`}
          onClick={() => setStatusFilter('open')}
        />
        <KpiCard
          icon={I_ASSIGN}
          tone="cyan"
          label="Assigned Complaints"
          value={dash(stats.assigned)}
          unit="Nos."
          sub="Assigned to Self / Vendor"
          onClick={() => setStatusFilter('assigned')}
        />
        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Unassigned"
          value={dash(stats.unassigned)}
          unit="Nos."
          sub="Needs vendor assignment"
          onClick={() => setStatusFilter('open')}
        />
        <KpiCard
          icon={I_USERS}
          tone="violet"
          label="Pending Approval"
          value={dash(stats.pending)}
          unit="Nos."
          sub="Closer status = 0"
          badge={`${pctPending}%`}
          onClick={() => setStatusFilter('open')}
        />
        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Resolved / Approved"
          value={dash(stats.approved)}
          unit="Nos."
          sub="Closer status = 1"
          badge={`${pctApproved}%`}
          spark={districtSpark}
          onClick={() => setStatusFilter('approved')}
        />
        <KpiCard
          icon={I_X}
          tone="pink"
          label="Rejected"
          value={dash(stats.rejected)}
          unit="Nos."
          sub="Closer status = 2"
          badge={`${pctRejected}%`}
          onClick={() => setStatusFilter('rejected')}
        />
        <KpiCard
          icon={I_PIN}
          tone="accent"
          label="Districts Covered"
          value={dash(districtSummaryRows.length)}
          unit="Districts"
          sub={districtSummaryRows.slice(0, 3).map((d) => d.district).join(', ') || 'Geographic spread'}
          onClick={() => navigate(config.routes.view)}
        />

        {/* 5. Gauge (4 col) + Quick Operations Hub (8 col) */}
        <section className="ax-card ax-col--4" role="region" aria-label="Resolution Rate Gauge">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Resolution Health</span>
              <h2 className="ax-card__title">Complaint Resolution Rate</h2>
              <p className="ax-card__subtitle">Share of complaints approved &amp; closed</p>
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
                    ariaLabel="Complaint resolution percentage"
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
                      labels: ['Resolved'],
                    }}
                  />
                </Suspense>
              </div>
              <div className="ax-gauge__rows">
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Approved (1)</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-emerald)' }}>{dash(stats.approved)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Pending (0)</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-amber)' }}>{dash(stats.pending)}</span>
                </div>
                <div className="ax-gauge__row">
                  <span className="ax-gauge__row-label">Rejected (2)</span>
                  <span className="ax-gauge__row-value" style={{ color: 'var(--ax-viz-red)' }}>{dash(stats.rejected)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="ax-card ax-col--8" role="region" aria-label="Complaint Quick Operations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Quick Shortcuts</span>
              <h2 className="ax-card__title">Complaint Operations Hub</h2>
              <p className="ax-card__subtitle">Direct navigation across registration, vendor assignment, closer approval, and ticket registers</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div className="ax-quicktiles">
              {quickActions.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  className="ax-quicktiles__tile"
                  onClick={qa.onClick}
                >
                  <span className="ax-quicktiles__icon">{qa.icon}</span>
                  <span className="ax-quicktiles__label">{qa.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Charts Row 1: District Wise Line Chart (8 col) + Status Split Donut (4 col) */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise complaints">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Complaints</h2>
              <p className="ax-card__subtitle">{dash(stats.total)} Complaints across {dash(districtSummaryRows.length)} districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[
                  { l: 'Total', c: LIGHT_BLUE },
                  { l: 'Resolved', c: LIGHT_GREEN },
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
                key={`dist-line-${chartH}-${districtSummaryRows.map((d) => `${d.district}${d.total}${d.approved}`).join('-')}`}
                type="line"
                height={chartH}
                legend="none"
                ariaLabel="Complaints by district"
                series={[
                  { name: 'Total Complaints', data: districtSummaryRows.slice(0, 15).map((d) => d.total) },
                  { name: 'Resolved', data: districtSummaryRows.slice(0, 15).map((d) => d.approved) },
                ]}
                apex={{
                  colors: [LIGHT_BLUE, LIGHT_GREEN],
                  stroke: { curve: 'smooth', width: 3 },
                  markers: { size: 5, strokeWidth: 2, hover: { size: 7 } },
                  dataLabels: { enabled: false },
                  xaxis: { categories: districtSummaryRows.slice(0, 15).map((d) => d.district) },
                  yaxis: { min: 0, forceNiceScale: true, title: { text: 'Complaints', style: { color: 'var(--ax-text-muted)' } } },
                  chart: {
                    events: {
                      markerClick: (_event: unknown, _chart: unknown, opts: any) => {
                        const row = districtSummaryRows[opts?.dataPointIndex];
                        if (row) setSelectedDistrict(row.district);
                      },
                    },
                  },
                }}
              />
            </Suspense>
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Ticket Distribution</span>
              <h2 className="ax-card__title">Closer Status Split</h2>
              <p className="ax-card__subtitle">From {dash(stats.total)} complaint records</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${stats.pending}-${stats.approved}-${stats.rejected}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Pending, approved and rejected complaints"
                series={[stats.pending || stats.open, stats.approved, stats.rejected]}
                apex={{
                  labels: ['Pending', 'Approved', 'Rejected'],
                  colors: [cv('--ax-viz-amber') || '#f59e0b', cv('--ax-viz-emerald') || '#10b981', cv('--ax-viz-red') || '#ef4444'],
                  stroke: { width: 0 },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          total: { show: true, label: 'Total', formatter: () => num(stats.total) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Pending (0)', sub: 'Awaiting closure / approval', v: stats.pending || stats.open, p: pctOf(stats.pending || stats.open, stats.total), color: 'var(--ax-viz-amber)' },
                { label: 'Approved (1)', sub: 'Resolved & verified', v: stats.approved, p: pctApproved, color: 'var(--ax-viz-emerald)' },
                { label: 'Rejected (2)', sub: 'Returned for action', v: stats.rejected, p: pctRejected, color: 'var(--ax-viz-red)' },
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

        {/* 7. Charts Row 2: Milestones (4 col) + Monthly Trend Bar Chart (8 col) */}
        <section className="ax-card ax-col--4" role="region" aria-label="Complaint Progress">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Lifecycle &amp; Operations</span>
              <h2 className="ax-card__title">Complaint Milestones</h2>
              <p className="ax-card__subtitle">Assignment &amp; closer stage counts</p>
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
              <button type="button" onClick={() => setStatusFilter('open')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Open</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-amber)' }}>{dash(stats.open)}</div>
              </button>
              <button type="button" onClick={() => setStatusFilter('assigned')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Assigned</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-cyan)' }}>{dash(stats.assigned)}</div>
              </button>
              <button type="button" onClick={() => setStatusFilter('approved')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Approved</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-emerald)' }}>{dash(stats.approved)}</div>
              </button>
              <button type="button" onClick={() => setStatusFilter('rejected')} className="ax-card" style={{ padding: '10px 12px', textAlign: 'left', border: '1px solid var(--ax-border-subtle)', background: 'var(--ax-surface-subtle)', cursor: 'pointer', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)' }}>Rejected</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--ax-viz-red)' }}>{dash(stats.rejected)}</div>
              </button>
            </div>
          </div>
        </section>

        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Monthly complaint trend">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Trend Analysis</span>
              <h2 className="ax-card__title">Monthly Complaint Volume</h2>
              <p className="ax-card__subtitle">Complaint registrations grouped by month</p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">{monthlyRows.length} Months</span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`monthly-${chartH}-${monthlyRows.map(([m, c]) => `${m}${c}`).join('-')}`}
                type="bar"
                height={chartH}
                legend="none"
                ariaLabel="Complaints by month"
                series={[{ name: 'Complaints', data: monthlyRows.map(([, c]) => c) }]}
                apex={{
                  colors: [LIGHT_BLUE],
                  plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '40%' } },
                  xaxis: {
                    categories: monthlyRows.map(([m]) => m),
                    labels: { style: { fontSize: '11px' } },
                  },
                  yaxis: { min: 0, forceNiceScale: true, title: { text: 'Tickets (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                }}
              />
            </Suspense>
          </div>
        </section>

        {/* 8. Ranked Insights Row (3x ax-col--4) */}
        <section className="ax-card ax-col--4" role="region" aria-label="Top districts">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Leaderboard</span>
              <h2 className="ax-card__title">Top Complaint Districts</h2>
              <p className="ax-card__subtitle">Ranked by registered tickets</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topDistrictsRank.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No district data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {topDistrictsRank.map((d, idx) => (
                  <li
                    key={d.district}
                    className="ax-ranklist__item ax-ranklist__item--clickable"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDistrict(d.district)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedDistrict(d.district); } }}
                  >
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">
                      {d.district}
                      <span className="ax-ranklist__meta">{d.approved} resolved · {d.open} open</span>
                    </span>
                    <span className="ax-ranklist__value">{num(d.total)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(d.total, stats.total)}%` }} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Top locations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Hotspots</span>
              <h2 className="ax-card__title">Top Villages / Blocks</h2>
              <p className="ax-card__subtitle">Highest ticket concentration</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topVillages.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No village/block data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {topVillages.map(([name, cnt], idx) => (
                  <li key={name} className="ax-ranklist__item">
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">{name}</span>
                    <span className="ax-ranklist__value">{num(cnt)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(cnt, maxVillageCount)}%`, background: 'var(--ax-viz-cyan)' }} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Top assigned vendors">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workload Mix</span>
              <h2 className="ax-card__title">Top Assigned Vendors</h2>
              <p className="ax-card__subtitle">Tickets assigned per vendor / self</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topVendors.length === 0 ? (
              <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading…' : 'No vendor assignment data.'}</div>
            ) : (
              <ol className="ax-ranklist">
                {topVendors.map(([name, cnt], idx) => (
                  <li key={name} className="ax-ranklist__item">
                    <span className="ax-ranklist__rank">{idx + 1}</span>
                    <span className="ax-ranklist__label">{name}</span>
                    <span className="ax-ranklist__value">{num(cnt)}</span>
                    <span className="ax-ranklist__bar">
                      <i style={{ width: `${pctOf(cnt, maxVendorCount)}%`, background: 'var(--ax-viz-emerald)' }} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* 9. District Summary Table */}
        <section className="ax-card ax-col--12" role="region" aria-label="District summary">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Summary</span>
              <h2 className="ax-card__title">District Wise Complaint Summary</h2>
              <p className="ax-card__subtitle">Ticket breakdown by district from live API data</p>
            </div>
            <div className="ax-card__actions">
              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(districtSummaryRows, districtCols)}
                onExportCSV={() => exportRowsCSV(districtSummaryRows, districtCols, `${config.table.exportFileBase}_District_Summary_${stamp}`)}
                onExportExcel={() => exportRowsExcel(districtSummaryRows, districtCols, `${config.table.exportFileBase}_District_Summary_${stamp}`)}
                onExportPDF={() => exportRowsPDF(districtSummaryRows, districtCols, `${config.dashboard.title} — District Summary`)}
              />
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Complaints</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Open</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Approved / Closed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Rejected</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Share (%)</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistrictRows.map((d) => (
                  <tr
                    key={d.district}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDistrict(d.district)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedDistrict(d.district); } }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>{d.district}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 700, color: 'var(--ax-accent)' }}>{num(d.total)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber)' }}>{num(d.open)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald)', fontWeight: 600 }}>{num(d.approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red)' }}>{num(d.rejected)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{pctOf(d.total, stats.total)}%</td>
                  </tr>
                ))}
                {!loading && districtSummaryRows.length === 0 && (
                  <tr><td className="ax-table__td" colSpan={6} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No district data available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={districtCurPage}
                totalItems={districtTotalItems}
                pageSize={districtPageSize}
                onPageChange={setDistrictPage}
                onPageSizeChange={setDistrictPageSize}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </div>
        </section>

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        {/* 9b. Additional API Breakdown Tables (e.g. Block SSL, Panchayat SSL, Village / Taluka) */}
        {extraBreakdownTables.map((bd, bdIdx) => {
          const isEvenCount = extraBreakdownTables.length % 2 === 0;
          const colClass = isEvenCount || bdIdx < extraBreakdownTables.length - 1 ? 'ax-col--6' : 'ax-col--12';
          return (
            <BreakdownSummaryCard
              key={`${config.id}-${bd.key}`}
              bd={bd}
              colClass={colClass}
              totalStats={stats.total}
              exportFileBase={config.table.exportFileBase}
              dashboardTitle={config.dashboard.title}
              stamp={stamp}
            />
          );
        })}

<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        {/* 10. Complaint Register (8 col) + Recent Complaints Timeline (4 col) */}
        <section className="ax-card ax-col--8" role="region" aria-label="Complaint Register">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Ticket Register</span>
              <h2 className="ax-card__title">
                {config.categoryLabel}s{statusFilter !== 'All' ? ` · ${statusFilter.toUpperCase()}` : ''}
              </h2>
              <p className="ax-card__subtitle">Showing {filteredRegisterRows.length} of {scopedRows.length} records</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput
                  value={registerQuery}
                  onChange={setRegisterQuery}
                  placeholder="Search ticket, district, name…"
                  ariaLabel="Search complaints"
                />
                <TableExportToolbar
                  onCopy={() => copyRowsToClipboard(filteredRegisterRows, registerExportCols)}
                  onExportCSV={() => exportRowsCSV(filteredRegisterRows, registerExportCols, `${config.table.exportFileBase}_${stamp}`)}
                  onExportExcel={() => exportRowsExcel(filteredRegisterRows, registerExportCols, `${config.table.exportFileBase}_${stamp}`)}
                  onExportPDF={() => exportRowsPDF(filteredRegisterRows, registerExportCols, config.dashboard.title)}
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  {registerPreviewCols.map((col) => (
                    <th key={col.key} className="ax-table__th">{col.header}</th>
                  ))}
                  <th className="ax-table__th">Closer Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedRows.map((row, idx) => {
                  const b = getCloserBucket(row);
                  const tone = b === 'approved' ? 'success' : b === 'rejected' ? 'danger' : 'warning';
                  const lbl = b === 'approved' ? 'Approved' : b === 'rejected' ? 'Rejected' : 'Pending';
                  return (
                    <tr
                      key={row.id ?? row.complaint_id ?? idx}
                      className="ax-table__row"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(config.routes.view)}
                    >
                      <td className="ax-table__td">{(curPage - 1) * pageSize + idx + 1}</td>
                      {registerPreviewCols.map((col) => {
                        const keys = col.keys && col.keys.length > 0 ? col.keys : [col.key];
                        const val = pickRowValue(row, keys, col.fallback ?? '—');
<<<<<<< HEAD
                        const isCompact = col.key === 'site_name' || col.key === 'location' || col.kind === 'clamp';
                        return (
                          <td key={col.key} className="ax-table__td" style={col.kind === 'accent' ? { fontWeight: 700, color: 'var(--ax-accent)' } : undefined}>
                            {isCompact ? (
                              <span
                                title={val === '—' ? undefined : val}
                                style={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  whiteSpace: 'normal',
                                  maxWidth: 210,
                                  lineHeight: 1.35,
                                  wordBreak: 'break-word',
                                }}
                              >
                                {val}
                              </span>
                            ) : (
                              val
                            )}
=======
<<<<<<< HEAD
                        const isCompact = col.key === 'site_name' || col.key === 'location' || col.kind === 'clamp';
                        return (
                          <td key={col.key} className="ax-table__td" style={col.kind === 'accent' ? { fontWeight: 700, color: 'var(--ax-accent)' } : undefined}>
                            {isCompact ? (
                              <span
                                title={val === '—' ? undefined : val}
                                style={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  whiteSpace: 'normal',
                                  maxWidth: 210,
                                  lineHeight: 1.35,
                                  wordBreak: 'break-word',
                                }}
                              >
                                {val}
                              </span>
                            ) : (
                              val
                            )}
=======
                        return (
                          <td key={col.key} className="ax-table__td" style={col.kind === 'accent' ? { fontWeight: 700, color: 'var(--ax-accent)' } : undefined}>
                            {val}
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                          </td>
                        );
                      })}
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--${tone}`}>{lbl}</span>
                      </td>
                    </tr>
                  );
                })}
                {!loading && pagedRows.length === 0 && (
                  <tr><td className="ax-table__td" colSpan={registerPreviewCols.length + 2} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No complaint records match your filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={curPage}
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
              <span className="ax-card__eyebrow">Recent Activity</span>
              <h2 className="ax-card__title">Recent Complaints</h2>
              <p className="ax-card__subtitle">Latest logged {config.categoryLabel.toLowerCase()} tickets</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {recentComplaints.length === 0 ? (
              <div style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>{loading ? 'Loading…' : 'No recent complaints.'}</div>
            ) : (
              <ul className="ax-timeline">
                {recentComplaints.map((r, i) => {
                  const b = getCloserBucket(r);
                  const tone = b === 'approved' ? 'success' : b === 'rejected' ? 'danger' : 'warning';
                  const statusLabel = b === 'approved' ? 'Approved' : b === 'rejected' ? 'Rejected' : 'Pending';
                  const title = pickRowValue(r, ['beneficiary_name', 'farmer_name', 'site_name', 'name', 'customer_name'], `Complaint #${r.complaint_id || r.id || i + 1}`);
                  const dist = pickRowValue(r, ['district', 'f_district'], '—');
                  const cId = pickRowValue(r, ['complaint_id', 'id'], String(i + 1));
                  const cDate = pickRowValue(r, ['complaint_date', 'created_date', 'created_at'], '—');
                  return (
                    <li key={`${cId}-${i}`} className={`ax-timeline__item ax-timeline__item--${tone}`}>
                      <span className="ax-timeline__marker">
                        <i style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                      </span>
                      <div className="ax-timeline__content">
                        <p className="ax-timeline__title">
                          <b style={{ color: 'var(--ax-text-strong)' }}>{title}</b>
                        </p>
                        <p style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginBlock: '2px 4px' }}>
                          {dist} · {statusLabel}
                        </p>
                        <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, fontSize: '11px', color: 'var(--ax-text-subtle)' }}>
                          <span>#{cId}</span>
                          <span>{cDate}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default ComplaintDashboardTemplate;
