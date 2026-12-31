import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService } from '../../bihar-services/biharAdminService';

// Code-split ApexCharts so the dashboard shell renders instantly
const ApexChart = lazy(() => import('../../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

const BASE = '/vendor-management/bihar/ssl/installation';

const num = (x: number) => (x ?? 0).toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

/* --------- Responsive page CSS (same as Karnataka SWP dashboard) --------- */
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
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 90px; max-width: 260px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  .solar-erp-page .ax-table-wrap,
  .solar-erp-page .ax-table-wrapper {
    width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;
  }
  .solar-erp-page .ax-table { min-width: 850px; }
  .solar-erp-page .ax-welcome__lede { max-width: 820px; }

  .solar-erp-page .asw-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .asw-filter-item select { width: 165px; }

  .asw-interactive-kpi { cursor: pointer; transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease; }
  .asw-interactive-kpi:hover {
    transform: translateY(-2px);
    box-shadow: var(--ax-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
    border-color: rgba(var(--asw-primary-rgb), 0.35) !important;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-col--8,
    .solar-erp-page .ax-col--6,
    .solar-erp-page .ax-col--4 { grid-column: span 12; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 200px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; box-sizing: border-box; }
    .solar-erp-page .ax-welcome__stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .solar-erp-page .ax-grid--2 { grid-template-columns: 1fr !important; }
    .solar-erp-page .asw-filter-item { width: 100%; justify-content: space-between; }
    .solar-erp-page .asw-filter-item select { flex: 1; width: auto; max-width: 100%; }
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
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-welcome__stats { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 11px; height: 28px; padding: 0 6px !important; }
  }
  @media (max-width: 350px) {
    .solar-erp-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
  }
`;

/* --------- Icons --------- */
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

/* --------- KPI Card --------- */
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
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb', apex: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2', apex: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a', apex: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706', apex: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed', apex: '#7c3aed' },
  pink: { bg: 'color-mix(in oklab, var(--ax-viz-pink, #ec4899) 14%, transparent)', fg: '#db2777', apex: '#db2777' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 14%, transparent)', fg: '#dc2626', apex: '#dc2626' },
};

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, sparkType = 'line', onClick }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1;
  return (
    <div
      className={`ax-card ax-col--3 ${onClick ? 'asw-interactive-kpi' : ''}`}
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{ borderRadius: 'var(--ax-radius-lg, 12px)', background: 'var(--ax-bg-surface, #ffffff)', border: '1px solid var(--ax-border, #e2e8f0)' }}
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
            <span className="ax-kpi__delta ax-kpi__delta--up" style={{ fontSize: '11px', padding: '1px 6px', flexShrink: 0 }}>{badge}</span>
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
                  apex={{ yaxis: { min: 0, forceNiceScale: true }, plotOptions: { bar: { columnWidth: '60%', borderRadius: 2 } } }}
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

/* --------- Export helpers --------- */
const getExportValue = <T,>(row: T, column: ExportColumn<T>) =>
  typeof column.accessor === 'function'
    ? (column.accessor as any)(row)
    : (row as Record<string, unknown>)[column.accessor as string];
const str = (v: unknown) => String(v ?? '');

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
  const out = [columns.map((c) => c.header), ...list.map((row) => columns.map((c) => str(getExportValue(row, c))))];
  const csv = out.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
};

const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
  if (!list.length || !columns.length) return;
  const t = [
    columns.map((c) => c.header).join('\t'),
    ...list.map((row) => columns.map((c) => str(getExportValue(row, c))).join('\t')),
  ].join('\n');
  try {
    await navigator.clipboard.writeText(t);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  alert('Data copied to clipboard!');
};

const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
  if (!list.length || !columns.length) return;
  const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(str(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row) => `<tr>${columns.map((c) => `<td>${escapeHtml(str(getExportValue(row, c)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
  downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
};

const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
  if (!list.length || !columns.length) return;
  const body = list.map((row) => columns.map((c) => escapeHtml(str(getExportValue(row, c)))));
  const w = window.open('', '_blank', 'width=1200,height=800');
  if (!w) return;
  w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
    table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:6px 8px;text-align:left;vertical-align:top}
    th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
  </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(str(c.header))}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
  w.document.close();
  w.focus();
};

/* --------- Types --------- */
export interface DistrictSSLStat {
  district: string;
  volume: string;
  totalLights: number;
  totalAssigned: number;
  completed: number;
  pending: number;
  approved: number;
  verifyPending: number;
  rejected: number;
  cmsPending: number;
  claimRaised: number;
  claimApproved: number;
  claimRejected: number;
  paymentDone: number;
  paymentPending: number;
}

export interface VendorSSLStat {
  vendorId: string;
  vendor: string;
  todayInstall: number;
  totalAllocation: number;
  completed: number;
  pending: number;
  approved: number;
  verifyPending: number;
  rejected: number;
  cmsPending: number;
  claimRaised: number;
  claimApproved: number;
  claimRejected: number;
  paymentDone: number;
  paymentPending: number;
}

export interface MonthlyInstallStat {
  monthYear: string;
  label: string;
  count: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatMonthLabel = (ym: string) => {
  const m = /^(\d{4})-(\d{2})$/.exec(String(ym ?? '').trim());
  if (!m) return String(ym ?? '-');
  const idx = Number(m[2]) - 1;
  return `${MONTH_NAMES[idx] ?? m[2]} ${m[1]}`;
};

const EMPTY_STATS = {
  totalLights: 0,
  assignedLights: 0,
  notAssignedLights: 0,
  completeLights: 0,
  pendingLights: 0,
  approveLights: 0,
  verifyPending: 0,
  rejectLights: 0,
  cmsPending: 0,
  claimApplicable: 0,
  claimRaised: 0,
  claimApproved: 0,
  claimPending: 0,
  claimRejected: 0,
  paymentDone: 0,
  paymentPending: 0,
  paymentAmount: 0,
  todayInstall: 0,
};

const nVal = (v: unknown) => {
  const x = Number(v ?? 0);
  return Number.isFinite(x) ? x : 0;
};

const hasOwnNum = (obj: any, key: string) =>
  obj && typeof obj === 'object' && obj[key] !== undefined && obj[key] !== null && obj[key] !== '';

const pickNum = (obj: any, ...keys: string[]) => {
  if (!obj || typeof obj !== 'object') return 0;
  for (const k of keys) {
    if (hasOwnNum(obj, k)) return nVal(obj[k]);
  }
  return 0;
};

const getOptionalNum = (obj: any, ...keys: string[]): number | undefined => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) {
    if (hasOwnNum(obj, k)) return nVal(obj[k]);
  }
  return undefined;
};

export function BiharSSLInstallationDashboard() {
  const navigate = useNavigate();
  const loadGenRef = useRef(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const [rawStats, setRawStats] = useState(EMPTY_STATS);
  const [districtData, setDistrictData] = useState<DistrictSSLStat[]>([]);
  const [vendorData, setVendorData] = useState<VendorSSLStat[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyInstallStat[]>([]);
  const [volumeOptions, setVolumeOptions] = useState<string[]>([]);

  // Filters
  const [selectedVolume, setSelectedVolume] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [vendorTableQuery, setVendorTableQuery] = useState<string>('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);
  const monthChartH = useChartHeight(280, 240);

  // 1. Load dashboard data from /admin/bihar/ssl/installation/dashboard?volume=...
  const loadDashboardData = useCallback(async (volume: string) => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setApiError(null);
    try {
      const res: any = await biharAdminService.getSslDashboard(volume);
      if (gen !== loadGenRef.current) return;

      const root = res?.data ?? res ?? {};
      const ssl = root?.ssl ?? root;

      if (Array.isArray(root?.vol) && root.vol.length > 0) {
        const vols = Array.from(new Set(root.vol.map((v: any) => String(v).trim()).filter(Boolean)));
        setVolumeOptions((prev) => Array.from(new Set([...prev, ...vols])).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)));
      }

      const rawTodayList: any[] = Array.isArray(root?.vendor_today_installation)
        ? root.vendor_today_installation
        : [];
      const todayMap = new Map<string, number>();
      let todayTotal = 0;
      rawTodayList.forEach((t: any) => {
        const id = String(t?.installation_vendor ?? t?.vendor_id ?? '').trim();
        const cnt = pickNum(t, 'today_install', 'today_installation', 'count');
        if (id) todayMap.set(id, (todayMap.get(id) ?? 0) + cnt);
        todayTotal += cnt;
      });

      const total = pickNum(ssl, 'site_count', 'total_light', 'total_lights', 'totalsite', 'totalSites', 'total');
      const assigned = pickNum(ssl, 'site_assigned', 'total_assigned', 'assigned');
      const explicitNotAssigned = getOptionalNum(ssl, 'site_not_assigned', 'not_assigned', 'assign_pending');
      const notAssigned = explicitNotAssigned !== undefined ? explicitNotAssigned : Math.max(0, total - assigned);
      const completed = pickNum(ssl, 'complete', 'inst_complete', 'installed', 'total_installed');
      const explicitPending = getOptionalNum(ssl, 'pending', 'inst_pending', 'pending_installation');
      const pending = explicitPending !== undefined ? explicitPending : Math.max(0, (assigned || total) - completed);
      const approved = pickNum(ssl, 'verify_approved', 'inst_verify_approved', 'approvedsite', 'approved');
      const vPending = pickNum(ssl, 'verify_pending', 'inst_verify_pending', 'verifypending');
      const rejected = pickNum(ssl, 'verify_reject', 'inst_verify_reject', 'rejectsite', 'rejected');
      const cmsPending = pickNum(ssl, 'cms_upload_pending', 'cms_pending', 'cms_approve_pending');
      const claimApp = pickNum(ssl, 'claim_applicable', 'claimedapplicable', 'claim_eligible');
      const claimRaised = pickNum(ssl, 'claim_raised', 'claims_submitted');
      const claimApproved = pickNum(ssl, 'claim_verify_approved', 'claim_approved');
      const explicitClaimPending = getOptionalNum(ssl, 'claim_verify_pending', 'claim_pending');
      const claimRejected = pickNum(ssl, 'claim_verify_reject', 'claim_reject', 'claim_rejected');
      const claimPending = explicitClaimPending !== undefined ? explicitClaimPending : Math.max(0, claimRaised - claimApproved - claimRejected);
      const payDone = pickNum(ssl, 'inst_pay_done', 'payment_done', 'paymentsitecount', 'paid');
      const payPending = pickNum(ssl, 'inst_pay_pending', 'payment_pending');
      const explicitPayAmount = getOptionalNum(root, 'payment_amount');
      const payAmount = explicitPayAmount !== undefined ? explicitPayAmount : pickNum(ssl, 'payment_amount', 'total_payment_amount');

      setRawStats({
        totalLights: total,
        assignedLights: assigned,
        notAssignedLights: notAssigned,
        completeLights: completed,
        pendingLights: pending,
        approveLights: approved,
        verifyPending: vPending,
        rejectLights: rejected,
        cmsPending,
        claimApplicable: claimApp,
        claimRaised,
        claimApproved,
        claimPending,
        claimRejected,
        paymentDone: payDone,
        paymentPending: payPending,
        paymentAmount: payAmount,
        todayInstall: todayTotal,
      });

      const rawDistricts: any[] = Array.isArray(root?.districtwise)
        ? root.districtwise
        : Array.isArray(root?.districts)
        ? root.districts
        : [];
      setDistrictData(
        rawDistricts.map((d: any) => {
          const dTotal = pickNum(d, 'total_light', 'total_lights', 'site_count', 'totalLights');
          const dAssigned = hasOwnNum(d, 'total_assigned')
            ? nVal(d.total_assigned)
            : pickNum(d, 'site_assigned', 'assigned');
          return {
            district: String(d.district || d.name || 'Unknown').trim(),
            volume: d.volume ? String(d.volume) : '-',
            totalLights: dTotal,
            totalAssigned: dAssigned,
            completed: pickNum(d, 'inst_complete', 'complete', 'completed', 'total_installed'),
            pending: pickNum(d, 'inst_pending', 'pending', 'pending_installation'),
            approved: pickNum(d, 'verify_approved', 'approved'),
            verifyPending: pickNum(d, 'verify_pending'),
            rejected: pickNum(d, 'verify_reject', 'verify_rejected', 'rejected'),
            cmsPending: pickNum(d, 'cms_approve_pending', 'cms_pending', 'cms_upload_pending'),
            claimRaised: pickNum(d, 'claim_raised'),
            claimApproved: pickNum(d, 'claim_approved', 'claim_verify_approved'),
            claimRejected: pickNum(d, 'claim_reject', 'claim_verify_reject', 'claim_rejected'),
            paymentDone: pickNum(d, 'payment_done', 'inst_pay_done'),
            paymentPending: pickNum(d, 'payment_pending', 'inst_pay_pending'),
          };
        })
      );

      // Build vendor name lookup from root.vendors ([{ installation_vendor, vendor, name }])
      const vendorNameMap = new Map<string, string>();
      if (Array.isArray(root?.vendors)) {
        root.vendors.forEach((vn: any) => {
          const id = String(vn?.installation_vendor ?? vn?.vendor_id ?? vn?.id ?? '').trim();
          const name = typeof vn?.name === 'string' && vn.name.trim()
            ? vn.name.trim()
            : typeof vn?.vendor_name === 'string' && vn.vendor_name.trim()
            ? vn.vendor_name.trim()
            : '';
          if (id && name) vendorNameMap.set(id, name);
        });
      }

      // Live API returns `vendorswise` (with `s`); keep fallback for `vendorwise`
      const rawVendors: any[] = Array.isArray(root?.vendorswise)
        ? root.vendorswise
        : Array.isArray(root?.vendorwise)
        ? root.vendorwise
        : [];
      setVendorData(
        rawVendors.map((v: any, idx: number) => {
          const vendorId = String(v?.installation_vendor ?? v?.vendor_id ?? v?.id ?? '').trim();
          const mappedName = vendorId ? vendorNameMap.get(vendorId) : undefined;
          const explicitName =
            typeof v?.vendor_name === 'string' && v.vendor_name.trim()
              ? v.vendor_name.trim()
              : typeof v?.name === 'string' && v.name.trim()
              ? v.name.trim()
              : typeof v?.vendor === 'string' && v.vendor.trim()
              ? v.vendor.trim()
              : '';
          const displayName = mappedName || explicitName || (vendorId ? `Vendor #${vendorId}` : `Vendor #${idx + 1}`);
          const todayInstall = vendorId
            ? todayMap.get(vendorId) ?? pickNum(v, 'today_install')
            : pickNum(v, 'today_install');
          return {
            vendorId: vendorId || String(idx + 1),
            vendor: displayName,
            todayInstall,
            totalAllocation: pickNum(v, 'site_count', 'total_allocation', 'total_assigned', 'total_light', 'assigned'),
            completed: pickNum(v, 'inst_complete', 'complete', 'completed', 'total_installed'),
            pending: pickNum(v, 'inst_pending', 'pending', 'pending_installation'),
            approved: pickNum(v, 'verify_approved', 'approved'),
            verifyPending: pickNum(v, 'verify_pending'),
            rejected: pickNum(v, 'verify_reject', 'verify_rejected', 'rejected'),
            cmsPending: pickNum(v, 'cms_approve_pending', 'cms_pending', 'cms_upload_pending'),
            claimRaised: pickNum(v, 'claim_raised'),
            claimApproved: pickNum(v, 'claim_approved', 'claim_verify_approved'),
            claimRejected: pickNum(v, 'claim_reject', 'claim_verify_reject', 'claim_rejected'),
            paymentDone: pickNum(v, 'payment_done', 'inst_pay_done'),
            paymentPending: pickNum(v, 'payment_pending', 'inst_pay_pending'),
          };
        })
      );

      // Monthly installation trend sorted chronologically ascending
      const rawMonthly: any[] = Array.isArray(root?.vendor_installation_month)
        ? root.vendor_installation_month
        : [];
      setMonthlyData(
        rawMonthly
          .map((m: any) => {
            const monthYear = String(m?.month_year ?? m?.month ?? '').trim();
            return {
              monthYear,
              label: formatMonthLabel(monthYear),
              count: pickNum(m, 'monthly_installations', 'count', 'total'),
            };
          })
          .filter((m) => m.monthYear)
          .sort((a, b) => a.monthYear.localeCompare(b.monthYear))
      );

      setUpdatedAt(new Date());
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.error('[Bihar SSL Installation Dashboard] Error:', err);
      setApiError(err?.message || 'Failed to fetch live SSL installation analytics.');
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData(selectedVolume);
  }, [loadDashboardData, selectedVolume]);

  const districtOptions = useMemo(
    () => [...new Set(districtData.map((d) => d.district).filter(Boolean))].sort(),
    [districtData]
  );

  const filteredDistricts = useMemo(() => {
    return districtData.filter((d) => {
      const matchDistrict = selectedDistrict === 'All' || d.district.toLowerCase() === selectedDistrict.toLowerCase();
      let matchStatus = true;
      if (selectedStatus === 'Complete') matchStatus = d.completed > 0;
      else if (selectedStatus === 'Pending') matchStatus = d.pending > 0;
      else if (selectedStatus === 'Approved') matchStatus = d.approved > 0;
      else if (selectedStatus === 'Rejected') matchStatus = d.rejected > 0;
      return matchDistrict && matchStatus;
    });
  }, [districtData, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All';

  // When district/status filter is active, sum all per-district metrics returned in districtwise.
  // claim_applicable, payment_amount, and todayInstall are only provided at state/volume level.
  const stats = useMemo(() => {
    if (!filtersActive) return rawStats;
    const sum = filteredDistricts.reduce(
      (a, d) => ({
        totalLights: a.totalLights + d.totalLights,
        assignedLights: a.assignedLights + d.totalAssigned,
        completeLights: a.completeLights + d.completed,
        pendingLights: a.pendingLights + d.pending,
        approveLights: a.approveLights + d.approved,
        verifyPending: a.verifyPending + d.verifyPending,
        rejectLights: a.rejectLights + d.rejected,
        cmsPending: a.cmsPending + d.cmsPending,
        claimRaised: a.claimRaised + d.claimRaised,
        claimApproved: a.claimApproved + d.claimApproved,
        claimRejected: a.claimRejected + d.claimRejected,
        paymentDone: a.paymentDone + d.paymentDone,
        paymentPending: a.paymentPending + d.paymentPending,
      }),
      {
        totalLights: 0,
        assignedLights: 0,
        completeLights: 0,
        pendingLights: 0,
        approveLights: 0,
        verifyPending: 0,
        rejectLights: 0,
        cmsPending: 0,
        claimRaised: 0,
        claimApproved: 0,
        claimRejected: 0,
        paymentDone: 0,
        paymentPending: 0,
      }
    );
    return {
      ...rawStats,
      ...sum,
      notAssignedLights: Math.max(0, sum.totalLights - sum.assignedLights),
      claimPending: Math.max(0, sum.claimRaised - sum.claimApproved - sum.claimRejected),
    };
  }, [rawStats, filteredDistricts, filtersActive]);

  // District table
  const deferredQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredDistricts.filter((d) => !q || d.district.toLowerCase().includes(q) || d.volume.toLowerCase().includes(q));
  }, [filteredDistricts, deferredQuery]);

  const {
    paginatedData: pagedDistricts,
    currentPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: tableDistricts, initialPageSize: 15 });

  useEffect(() => {
    setPage(1);
  }, [tableQuery, selectedDistrict, selectedStatus, selectedVolume, setPage]);

  // Vendor table
  const deferredVendorQuery = useDeferredValue(vendorTableQuery);
  const tableVendors = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    return vendorData.filter((v) => !q || v.vendor.toLowerCase().includes(q) || v.vendorId.toLowerCase().includes(q));
  }, [vendorData, deferredVendorQuery]);

  const {
    paginatedData: pagedVendors,
    currentPage: vendorCurrentPage,
    pageSize: vendorPageSize,
    totalItems: vendorTotalItems,
    setPage: setVendorPage,
    setPageSize: setVendorPageSize,
  } = usePagination({ data: tableVendors, initialPageSize: 15 });

  useEffect(() => {
    setVendorPage(1);
  }, [vendorTableQuery, selectedVolume, setVendorPage]);

  // Percentages
  const pctComplete = pctOf(stats.completeLights, stats.totalLights);
  const pctAssigned = pctOf(stats.assignedLights, stats.totalLights);
  const pctPending = pctOf(stats.pendingLights, stats.totalLights);
  const pctApproved = pctOf(stats.approveLights, stats.completeLights || 1);
  const pctClaimRaised = pctOf(stats.claimRaised, stats.completeLights || 1);
  const pctClaimApproved = pctOf(stats.claimApproved, stats.claimRaised || 1);
  const pctPaidOfApproved = pctOf(stats.paymentDone, stats.claimApproved || 1);

  const milestones = [
    { label: '1. Total Allocated Lights', v: stats.totalLights, of: stats.totalLights || 1, color: LIGHT_BLUE },
    { label: '2. Sites Assigned', v: stats.assignedLights, of: stats.totalLights || 1, color: LIGHT_CYAN },
    { label: '3. Lights Installed', v: stats.completeLights, of: stats.assignedLights || stats.totalLights || 1, color: LIGHT_GREEN },
    { label: '4. Verification Approved', v: stats.approveLights, of: stats.completeLights || 1, color: LIGHT_CYAN },
    { label: '5. Claims Raised', v: stats.claimRaised, of: stats.completeLights || 1, color: LIGHT_VIOLET },
    { label: '6. Claims Approved', v: stats.claimApproved, of: stats.claimRaised || 1, color: LIGHT_GREEN },
    { label: '7. Payment Done', v: stats.paymentDone, of: stats.claimApproved || 1, color: LIGHT_AMBER },
  ];

  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => b.completed - a.completed).slice(0, 15),
    [filteredDistricts]
  );

  const sp = (fn: (d: DistrictSSLStat) => number) =>
    filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map(fn) : undefined;
  const totalSpark = sp((d) => d.totalLights);
  const assignedSpark = sp((d) => d.totalAssigned);
  const completeSpark = sp((d) => d.completed);
  const pendingSpark = sp((d) => d.pending);
  const approvedSpark = sp((d) => d.approved);
  const claimRaisedSpark = sp((d) => d.claimRaised);
  const payDoneSpark = sp((d) => d.paymentDone);
  const execRateSpark = sp((d) => pctOf(d.completed, d.totalLights));
  const auditPassSpark = sp((d) => pctOf(d.approved, d.approved + d.rejected || 1));

  const districtCols: ExportColumn<DistrictSSLStat>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Total Light', accessor: 'totalLights' },
    { header: 'Total Assigned', accessor: 'totalAssigned' },
    { header: 'Total Installed', accessor: 'completed' },
    { header: 'Pending Installation', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'approved' },
    { header: 'Verify Pending', accessor: 'verifyPending' },
    { header: 'Verify Reject', accessor: 'rejected' },
    { header: 'CMS Pending', accessor: 'cmsPending' },
    { header: 'Claim Raised', accessor: 'claimRaised' },
    { header: 'Claim Approved', accessor: 'claimApproved' },
    { header: 'Claim Reject', accessor: 'claimRejected' },
    { header: 'Payment Done', accessor: 'paymentDone' },
    { header: 'Payment Pending', accessor: 'paymentPending' },
  ], []);

  const vendorCols: ExportColumn<VendorSSLStat>[] = useMemo(() => [
    { header: 'Vendor ID', accessor: 'vendorId' },
    { header: 'Vendor', accessor: 'vendor' },
    { header: 'Today Install', accessor: 'todayInstall' },
    { header: 'Total Allocation', accessor: 'totalAllocation' },
    { header: 'Total Installed', accessor: 'completed' },
    { header: 'Pending Installation', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'approved' },
    { header: 'Verify Pending', accessor: 'verifyPending' },
    { header: 'Verify Reject', accessor: 'rejected' },
    { header: 'CMS Pending', accessor: 'cmsPending' },
    { header: 'Claim Raised', accessor: 'claimRaised' },
    { header: 'Claim Approved', accessor: 'claimApproved' },
    { header: 'Claim Reject', accessor: 'claimRejected' },
    { header: 'Payment Done', accessor: 'paymentDone' },
    { header: 'Payment Pending', accessor: 'paymentPending' },
  ], []);

  const stamp = new Date().toISOString().slice(0, 10);
  const distFileBase = 'Bihar_SSL_District_Summary';
  const distFileTitle = 'Bihar SSL District Installation Summary';
  const vendorFileBase = 'Bihar_SSL_Vendor_Performance';
  const vendorFileTitle = 'Bihar SSL Vendor Allotment & Performance';

  const go = (path: string) => navigate(`${BASE}/${path}`);

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* 1. Page Header */}
      <PageHead
        title="Bihar SSL Installation Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Solar Street Light (SSL) Operations, District Analysis & Execution Throughput
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar' },
          { label: 'Installation' },
          { label: 'SSL' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Bihar
            </span>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => loadDashboardData(selectedVolume)} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to={`${BASE}/view-assign`} className="ax-btn ax-btn--secondary ax-btn--sm">
              Assigned Lights
            </Link>
            <Link to={`${BASE}/verify`} className="ax-btn ax-btn--secondary ax-btn--sm">
              Verify Lights
            </Link>
            <Link to={`${BASE}/assign`} className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Assign Light</span>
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

        {/* 2. Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="Bihar SSL Dashboard Filters"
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

              {volumeOptions.length > 0 && (
                <div className="ax-cluster asw-filter-item">
                  <label htmlFor="ssl-volume-select" style={labelStyle}>Volume:</label>
                  <select
                    id="ssl-volume-select"
                    className="ax-input ax-input--sm"
                    style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                    value={selectedVolume}
                    onChange={(e) => setSelectedVolume(e.target.value)}
                  >
                    <option value="all">All Volumes ({volumeOptions.length})</option>
                    {volumeOptions.map((vol) => (
                      <option key={vol} value={vol}>Volume {vol}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="ax-cluster asw-filter-item">
                <label htmlFor="ssl-district-select" style={labelStyle}>District:</label>
                <select
                  id="ssl-district-select"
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
                <label htmlFor="ssl-status-select" style={labelStyle}>Status:</label>
                <select
                  id="ssl-status-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Operations</option>
                  <option value="Complete">Installed Lights</option>
                  <option value="Pending">Pending Installation</option>
                  <option value="Approved">Verify Approved</option>
                  <option value="Rejected">Verification Rejected</option>
                </select>
              </div>

              {(filtersActive || selectedVolume !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => { setSelectedVolume('all'); setSelectedDistrict('All'); setSelectedStatus('All'); setTableQuery(''); }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(stats.totalLights)}</b> Total Lights across <b style={{ color: 'var(--ax-text-strong)' }}>{filteredDistricts.length}</b> {filteredDistricts.length === 1 ? 'District' : 'Districts'}
              </span>
            </div>
          </div>

          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'nowrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Filter:</span>
            {[
              { key: 'All', label: 'All Operations' },
              { key: 'Complete', label: 'Installed' },
              { key: 'Pending', label: 'Pending' },
              { key: 'Approved', label: 'Verify Approved' },
              { key: 'Rejected', label: 'Rejected' },
            ].map((p) => {
              const isActive = selectedStatus === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedStatus(p.key)}
                  className={`ax-btn ax-btn--xs ${isActive ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                  style={{ height: 24, fontSize: '11px', padding: '0 8px', borderRadius: 12, fontWeight: isActive ? 700 : 500 }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Bihar SSL Operations Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Bihar Solar Street Light System</p>
              <h2 className="ax-card__title">Welcome to Bihar SSL Installation Dashboard</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? (
                  <>
                    Bihar SSL execution overview for <b>{selectedDistrict}</b>{selectedVolume !== 'all' ? ` (Volume ${selectedVolume})` : ''}: <b>{num(stats.totalLights)} street lights</b> allocated.
                    <b> {num(stats.completeLights)} ({pctComplete}%)</b> installed, <b>{num(stats.approveLights)}</b> verified approved, <b>{num(stats.claimRaised)}</b> claims raised, and <b>{num(stats.paymentDone)}</b> payment settlements.
                  </>
                ) : (
                  <>
                    Bihar SSL execution overview{selectedVolume !== 'all' ? ` (Volume ${selectedVolume})` : ''}: <b>{num(stats.totalLights)} street lights</b> allocated across <b>{districtOptions.length} districts</b>.
                    <b> {num(stats.completeLights)} ({pctComplete}%)</b> installed, <b>{num(stats.approveLights)}</b> verified approved, <b>{num(stats.claimRaised)}</b> claims raised, and <b>{num(stats.paymentDone)}</b> payment settlements.
                  </>
                )}
              </p>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>{selectedDistrict !== 'All' ? 'District' : 'Total Districts'}</dt>
                <dd className="ax-num" style={{ fontSize: selectedDistrict !== 'All' ? '1.1rem' : undefined }}>
                  {selectedDistrict !== 'All' ? selectedDistrict : num(districtOptions.length)}
                </dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {selectedDistrict !== 'All' ? 'Active Filter Scope' : 'Bihar Operational Scope'}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Allocated Lights</dt>
                <dd className="ax-num">{num(stats.totalLights)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>
                  {selectedVolume !== 'all' ? `Volume ${selectedVolume}` : 'Scope across Bihar'}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Lights</dt>
                <dd className="ax-num">{num(stats.completeLights)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Today&apos;s Install</dt>
                <dd className="ax-num">{num(rawStats.todayInstall)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-cyan, #0891b2)' }}>
                  {filtersActive ? 'State total today' : 'Across all vendors'}
                </small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. Core KPI Cards — Single Metric per Card (16 cards = 4 rows x 4) */}
        <KpiCard icon={I_PIN} tone="accent" label="Total Lights" value={num(stats.totalLights)} unit="Lights" sub={selectedDistrict !== 'All' ? `${selectedDistrict} total` : 'Total site count'} spark={totalSpark} onClick={() => go('view-assign')} />
        <KpiCard icon={I_PIN} tone="cyan" label="Site Assigned" value={num(stats.assignedLights)} unit="Lights" sub={`${pctAssigned}% of total lights`} spark={assignedSpark} onClick={() => go('view-assign')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Not Assigned" value={num(stats.notAssignedLights)} unit="Lights" sub={`${pctOf(stats.notAssignedLights, stats.totalLights)}% unassigned`} onClick={() => go('assign')} />
        <KpiCard icon={I_DONE} tone="emerald" label="Installed Lights" value={num(stats.completeLights)} unit="Lights" sub={`${pctComplete}% of total lights`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => go('verify')} />

        <KpiCard icon={I_CLOCK} tone="amber" label="Pending Installation" value={num(stats.pendingLights)} unit="Lights" sub={`${pctPending}% awaiting install`} badge={`${pctPending}%`} spark={pendingSpark} onClick={() => go('verify')} />
        <KpiCard icon={I_SHIELD} tone="emerald" label="Verify Approved" value={num(stats.approveLights)} unit="Lights" sub={`${pctApproved}% of installed`} badge={`${pctApproved}%`} spark={approvedSpark} onClick={() => go('verify')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Verify Pending" value={num(stats.verifyPending)} unit="Lights" sub="Awaiting verification" onClick={() => go('verify')} />
        <KpiCard icon={I_X} tone="red" label="Verify Rejected" value={num(stats.rejectLights)} unit="Lights" sub="Audit rejected lights" onClick={() => go('verify')} />

        <KpiCard icon={I_CLOCK} tone="violet" label="CMS Upload Pending" value={num(stats.cmsPending)} unit="Lights" sub="Awaiting CMS upload" onClick={() => go('verify')} />
        <KpiCard icon={I_DOC} tone="accent" label="Claim Applicable" value={num(rawStats.claimApplicable)} unit="Lights" sub={filtersActive ? 'State total eligible' : 'Eligible for claim'} onClick={() => go('claim-request')} />
        <KpiCard icon={I_DOC} tone="violet" label="Claim Raised" value={num(stats.claimRaised)} unit="Claims" sub={`${pctClaimRaised}% of installed`} badge={`${pctClaimRaised}%`} spark={claimRaisedSpark} onClick={() => go('claim-request')} />
        <KpiCard icon={I_SHIELD} tone="emerald" label="Claim Approved" value={num(stats.claimApproved)} unit="Claims" sub={`${pctClaimApproved}% of raised`} onClick={() => go('claim-request')} />

        <KpiCard icon={I_CLOCK} tone="amber" label="Claim Pending" value={num(stats.claimPending)} unit="Claims" sub="Awaiting claim approval" onClick={() => go('claim-request')} />
        <KpiCard icon={I_CREDIT} tone="emerald" label="Payment Done" value={num(stats.paymentDone)} unit="Lights" sub={`${pctPaidOfApproved}% of approved`} badge={`${pctPaidOfApproved}%`} spark={payDoneSpark} onClick={() => go('payment-request')} />
        <KpiCard icon={I_CREDIT} tone="red" label="Payment Pending" value={num(stats.paymentPending)} unit="Lights" sub="Approved, awaiting pay" onClick={() => go('payment-request')} />
        <KpiCard icon={I_CREDIT} tone="accent" label="Payment Amount" value={`₹ ${num(rawStats.paymentAmount)}`} sub={filtersActive ? 'State total disbursed' : 'Total amount disbursed'} onClick={() => go('payment-request')} />

        {/* 5. Operations header */}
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
              Bihar SSL Vendor Portal
            </span>
          </div>
        </div>

        <KpiCard icon={I_BOLT} tone="emerald" label="Execution Rate" value={`${pctComplete}%`} sub={`${num(stats.completeLights)} of ${num(stats.totalLights)} lights installed`} badge="Installed" spark={execRateSpark} onClick={() => go('verify')} />
        <KpiCard icon={I_SHIELD} tone="cyan" label="Audit Pass Rate" value={`${pctOf(stats.approveLights, stats.approveLights + stats.rejectLights || 1)}%`} sub={`${num(stats.approveLights)} Passed · ${num(stats.rejectLights)} Rejected`} spark={auditPassSpark} onClick={() => go('verify')} />
        <KpiCard icon={I_DOC} tone="violet" label="Claim Rate" value={`${pctClaimRaised}%`} sub={`${num(stats.claimRaised)} claims raised`} onClick={() => go('claim-request')} />
        <KpiCard icon={I_CREDIT} tone="accent" label="Payment Disbursement" value={`${pctPaidOfApproved}%`} sub={`${num(stats.paymentDone)} of ${num(stats.claimApproved)} approved`} onClick={() => go('payment-request')} />

        {/* State Operations Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="Bihar SSL Operations Summary">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>State Operations</span>
              <h3 className="ax-card__title">Bihar · Solar Street Light (SSL) Operations</h3>
              <p className="ax-card__subtitle">{num(stats.completeLights)} street lights installed across {filteredDistricts.length} {filteredDistricts.length === 1 ? 'district' : 'districts'} in Bihar</p>
            </div>
            <Link to={`${BASE}/verify`} className="ax-btn ax-btn--sm ax-btn--primary">
              View Installation Register →
            </Link>
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed & Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {num(stats.completeLights)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctComplete}%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {num(stats.pendingLights)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctPending}%)</span>
                </div>
              </div>
            </div>

            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Overall Installation Execution Efficiency</span>
                <b className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}%</b>
              </div>
              <div className="ax-progress ax-progress--sm">
                <div className="ax-progress__track">
                  <div className="ax-progress__fill" style={{ width: `${pctComplete}%`, background: 'var(--ax-viz-emerald, #10b981)' }} />
                </div>
              </div>
            </div>

            <div style={{ paddingTop: 'var(--ax-space-2)', borderTop: '1px solid var(--ax-border-subtle, #f1f5f9)', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
              <b>Verification & Compliance:</b> {num(stats.approveLights)} lights approved ({pctApproved}%) · {num(stats.claimRaised)} claims raised · {num(stats.paymentDone)} payment settlements confirmed.
            </div>
          </div>
        </section>

        {/* 6. Monthly Installation Trend */}
        <section className="ax-card ax-card--chart ax-col--12" role="region" aria-label="Monthly installations trend">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Time Series</span>
              <h2 className="ax-card__title">Monthly Installations Trend</h2>
              <p className="ax-card__subtitle">
                {monthlyData.length > 0
                  ? `${num(monthlyData.reduce((a, m) => a + m.count, 0))} installations across ${monthlyData.length} months (${monthlyData[0].label} – ${monthlyData[monthlyData.length - 1].label})`
                  : 'Monthly installation throughput from server'}
              </p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyData.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: monthChartH }} />}>
                <ApexChart
                  key={`month-chart-${monthChartH}-${monthlyData.map((m) => `${m.monthYear}-${m.count}`).join('-')}`}
                  type="bar"
                  height={monthChartH}
                  legend="none"
                  ariaLabel="Monthly SSL installations"
                  series={[{ name: 'Monthly Installations', data: monthlyData.map((m) => m.count) }]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '45%', dataLabels: { position: 'top' } } },
                    dataLabels: { enabled: true, style: { fontSize: '10px', colors: [LIGHT_BLUE] }, offsetY: -18 },
                    grid: { padding: { top: 20 } },
                    xaxis: { categories: monthlyData.map((m) => m.label), labels: { style: { fontSize: '11px' } } },
                    yaxis: { forceNiceScale: true, title: { text: 'Installations (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: monthChartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>{loading ? 'Loading monthly trend...' : 'No monthly installation data returned by server.'}</span>
              </div>
            )}
          </div>
        </section>

        {/* 6. Charts */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Installations</h2>
              <p className="ax-card__subtitle">{num(stats.completeLights)} installed of {num(stats.totalLights)} allocated across {districtOptions.length} districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[{ l: 'Installed Lights', c: LIGHT_GREEN }, { l: 'Allocated Lights', c: LIGHT_BLUE }].map((i) => (
                  <span key={i.l} className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                    <i style={{ width: 10, height: 10, borderRadius: 2, background: i.c, display: 'inline-block' }} />
                    <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>{i.l}</small>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {chartDistricts.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`dist-chart-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.completed}-${d.totalLights}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="District-wise installation comparison"
                  series={[
                    { name: 'Installed Lights', data: chartDistricts.map((d) => d.completed) },
                    { name: 'Allocated Lights', data: chartDistricts.map((d) => d.totalLights) },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '35%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                    yaxis: { title: { text: 'Street Lights (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>{loading ? 'Loading district data...' : 'No district data returned by server.'}</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Installation status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">Status Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(stats.totalLights)} Street Lights</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${stats.completeLights}-${stats.pendingLights}-${stats.rejectLights}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Installed, pending and rejected distribution"
                series={[stats.completeLights, stats.pendingLights, stats.rejectLights]}
                apex={{
                  labels: ['Installed', 'Pending', 'Rework Required'],
                  colors: [LIGHT_GREEN, LIGHT_AMBER, LIGHT_RED],
                  stroke: { width: 0 },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          name: { fontFamily: 'var(--ax-font-sans)' },
                          value: { fontFamily: 'var(--ax-font-mono)', fontWeight: 600 },
                          total: { show: true, label: 'Lights', formatter: () => num(stats.totalLights) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Installed', sub: 'Completed lights', v: stats.completeLights, p: pctComplete, color: LIGHT_GREEN },
                { label: 'Pending', sub: 'Awaiting execution', v: stats.pendingLights, p: pctPending, color: LIGHT_AMBER },
                { label: 'Rework Required', sub: 'Audit rejected', v: stats.rejectLights, p: pctOf(stats.rejectLights, stats.totalLights), color: LIGHT_RED },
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

        {/* 7. Vendor Wise Bifurcation */}
        <section className="ax-card ax-col--12" role="region" aria-label="Vendor Wise Bifurcation">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Performance Section</span>
              <h2 className="ax-card__title">Vendor Wise Bifurcation</h2>
              <p className="ax-card__subtitle">
                Vendor-wise allocation, installation, verification, CMS, claim & payment metrics
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={vendorTableQuery} onChange={setVendorTableQuery} placeholder="Search vendor..." ariaLabel="Search vendors" />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableVendors, vendorCols)}
                  onExportCSV={() => exportToCSV(tableVendors, vendorCols, `${vendorFileBase}_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableVendors, vendorCols, `${vendorFileBase}_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableVendors, vendorCols, vendorFileTitle)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Vendor</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Today Install</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Allocation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">CMS Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Raised</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v, idx) => (
                  <tr key={`${v.vendorId}-${idx}`} className="ax-table__row">
                    <td className="ax-table__td">{(vendorCurrentPage - 1) * vendorPageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                      <b>{v.vendor}</b>
                      {v.vendor !== `Vendor #${v.vendorId}` && (
                        <small style={{ display: 'block', fontWeight: 500, fontSize: '11px', color: 'var(--ax-text-muted)' }}>ID: {v.vendorId}</small>
                      )}
                    </td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(v.todayInstall)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{num(v.totalAllocation)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.completed)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.verifyPending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.rejected)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600 }}>{num(v.cmsPending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(v.claimRaised)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.claimApproved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.claimRejected)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.paymentDone)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.paymentPending)}</td>
                  </tr>
                ))}
                {!loading && pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={15} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendors match the search criteria.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableVendors.length} Vendors)</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableVendors.reduce((a, v) => a + v.todayInstall, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, v) => a + v.totalAllocation, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((a, v) => a + v.completed, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((a, v) => a + v.pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((a, v) => a + v.approved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((a, v) => a + v.verifyPending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((a, v) => a + v.rejected, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)' }}>{num(tableVendors.reduce((a, v) => a + v.cmsPending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableVendors.reduce((a, v) => a + v.claimRaised, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((a, v) => a + v.claimApproved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((a, v) => a + v.claimRejected, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((a, v) => a + v.paymentDone, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((a, v) => a + v.paymentPending, 0))}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={vendorCurrentPage}
                totalItems={vendorTotalItems}
                pageSize={vendorPageSize}
                onPageChange={setVendorPage}
                onPageSizeChange={setVendorPageSize}
                pageSizeOptions={[10, 15, 25, 50, 100, 200]}
              />
            </div>
          </div>
        </section>

        {/* 8. District Wise Bifurcation */}
        <section className="ax-card ax-col--12" role="region" aria-label="District Wise Bifurcation">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Bifurcation</h2>
              <p className="ax-card__subtitle">
                District-wise light allocation, installation, verification, CMS, claim & payment metrics
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search district..." ariaLabel="Search districts" />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableDistricts, districtCols)}
                  onExportCSV={() => exportToCSV(tableDistricts, districtCols, `${distFileBase}_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableDistricts, districtCols, `${distFileBase}_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableDistricts, districtCols, distFileTitle)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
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
                  <th className="ax-table__th ax-table__th--num" scope="col">CMS Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Raised</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d, idx) => (
                  <tr key={`${d.district}-${idx}`} className="ax-table__row">
                    <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{d.district}</b></td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{num(d.totalLights)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-accent, #2563eb)', fontWeight: 600 }}>{num(d.totalAssigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.completed)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.verifyPending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.rejected)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600 }}>{num(d.cmsPending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(d.claimRaised)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.claimApproved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.claimRejected)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.paymentDone)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.paymentPending)}</td>
                  </tr>
                ))}
                {!loading && pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={15} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableDistricts.length} Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, d) => a + d.totalLights, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-accent, #2563eb)' }}>{num(tableDistricts.reduce((a, d) => a + d.totalAssigned, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + d.completed, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + d.pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + d.approved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + d.verifyPending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + d.rejected, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)' }}>{num(tableDistricts.reduce((a, d) => a + d.cmsPending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableDistricts.reduce((a, d) => a + d.claimRaised, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + d.claimApproved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + d.claimRejected, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + d.paymentDone, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + d.paymentPending, 0))}</td>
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
                pageSizeOptions={[10, 15, 25, 50, 100, 200]}
              />
            </div>
          </div>
        </section>

        <section className="ax-card ax-col--12" role="region" aria-label="SSL Workflow Milestones and quick actions">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">SSL Milestones</h2>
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

            <div className="ax-divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
                Quick Module Actions
              </span>
              <Link to={`${BASE}/view-assign`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>View Assigned SSL</span><span>→</span>
              </Link>
              <Link to={`${BASE}/assign`} className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Assign New Light</span><span>+</span>
              </Link>
              <Link to={`${BASE}/verify`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Verify Lights</span><span>→</span>
              </Link>
              <Link to={`${BASE}/claim-request`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Review Claim Requests</span><span>→</span>
              </Link>
              <Link to={`${BASE}/payment-request`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Review Payment Requests</span><span>→</span>
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export const BiharSslInstallationDashboard = BiharSSLInstallationDashboard;
export default BiharSSLInstallationDashboard;