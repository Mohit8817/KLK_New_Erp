import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useDeferredValue, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../../../common';
import { biharAdminService } from '../bihar-services/biharAdminService';

// Code-split ApexCharts so the dashboard shell renders instantly
const ApexChart = lazy(() => import('../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

const BASE = '/vendor-management/bihar/srt/amc';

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

/* --------- Types & helpers --------- */
export interface DistrictSRTAMCStat {
  district: string;
  site_count: number;
  capacity: number;
  assigned: number;
  not_assigned: number;
  complete: number;
  self: number;
  onsite: number;
  pending: number;
  overall_pending: number;
}

export interface VendorSRTAMCStat {
  key: string;
  name: string;
  site_count: number;
  capacity: number;
  complete: number;
  pending: number;
}

const EMPTY_STATS = {
  site_count: 0,
  sanction_load: 0,
  assigned: 0,
  not_assigned: 0,
  complete: 0,
  self: 0,
  onsite: 0,
  pending: 0,
  amc_total: 0,
  truly_pending: 0,
  overall_pending: 0,
};

const kw = (x: number) => (x ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const resolveVendorName = (v: any): string => {
  const nestedName =
    (v?.vendors && typeof v.vendors === 'object' ? v.vendors.name || v.vendors.vendor_name || v.vendors.company || v.vendors.firm_name : '') ||
    (v?.vendor && typeof v.vendor === 'object' ? v.vendor.name || v.vendor.vendor_name || v.vendor.company || v.vendor.firm_name : '');
  const flatName =
    typeof v?.vendor_name === 'string' && v.vendor_name.trim()
      ? v.vendor_name.trim()
      : typeof v?.name === 'string' && v.name.trim()
      ? v.name.trim()
      : typeof v?.vendor === 'string' && v.vendor.trim() && isNaN(Number(v.vendor))
      ? v.vendor.trim()
      : '';
  const found = String(nestedName || flatName || '').trim();
  if (found) return found;

  const id = v?.amc_assigned_to ?? v?.vendor_id ?? v?.vendors?.id;
  if (id === null || id === undefined || id === '') return 'Not Mapped';
  const s = String(id).trim();
  if (s.toUpperCase() === 'NA') return 'Not Assigned';
  if (s.toLowerCase() === 'self') return 'Self';
  return `Vendor #${s}`;
};

const NumTd = ({ v, color, text }: { v: number | string; color?: string; text?: boolean }) => (
  <td className="ax-table__td ax-table__td--num ax-num" style={{ color, fontWeight: 600 }}>
    {text ? v : num(Number(v) || 0)}
  </td>
);

export function BiharSRTAMCDashboard() {
  const navigate = useNavigate();
  const loadGenRef = useRef(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const [rawStats, setRawStats] = useState(EMPTY_STATS);
  const [selectedAmc, setSelectedAmc] = useState<string>('1');
  const [districtData, setDistrictData] = useState<DistrictSRTAMCStat[]>([]);
  const [vendorData, setVendorData] = useState<VendorSRTAMCStat[]>([]);

  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [vendorTableQuery, setVendorTableQuery] = useState<string>('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const loadDashboardData = useCallback(async () => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setApiError(null);
    try {
      const res: any = await biharAdminService.getSrtAmcDashboard();
      if (gen !== loadGenRef.current) return;
      const d = res?.data ?? res ?? {};
      const s = d.srtdatas ?? {};

      const siteCount = Number(s.site_count) || 0;
      const complete = Number(s.amc_complete) || 0;
      const assigned = Number(s.amc_assigned) || 0;
      const amcTotal = s.amc_total !== undefined ? Number(s.amc_total) || 0 : complete + assigned;
      const trulyPending = s.truly_pending !== undefined ? Number(s.truly_pending) || 0 : Math.max(0, siteCount - amcTotal);
      const overallPending = s.overall_pending !== undefined ? Number(s.overall_pending) || 0 : Math.max(0, siteCount - complete);

      setRawStats({
        site_count: siteCount,
        sanction_load: Number(s.sanction_load) || 0,
        assigned,
        not_assigned: s.not_assigned !== undefined ? Number(s.not_assigned) || 0 : Math.max(0, siteCount - assigned),
        complete,
        self: Number(s.amc_complete_self) || 0,
        onsite: Number(s.amc_complete_onsite) || 0,
        pending: Number(s.amc_pending) || 0,
        amc_total: amcTotal,
        truly_pending: trulyPending,
        overall_pending: overallPending,
      });
      setSelectedAmc(String(d.selectedAmc ?? '1'));

      setDistrictData(
        (Array.isArray(d.districts) ? d.districts : []).map((x: any) => {
          const site = Number(x.site_count) || 0;
          const xAssigned = Number(x.total_assigned ?? x.amc_assigned) || 0;
          return {
            district: String(x.district ?? 'Unknown'),
            site_count: site,
            capacity: Number(x.capacity ?? x.sanction_load) || 0,
            assigned: xAssigned,
            not_assigned: x.not_assigned !== undefined ? Number(x.not_assigned) || 0 : Math.max(0, site - xAssigned),
            complete: Number(x.amc_complete) || 0,
            self: Number(x.amc_complete_self) || 0,
            onsite: Number(x.amc_complete_onsite) || 0,
            pending: Number(x.amc_pending) || 0,
            overall_pending: x.overall_pending !== undefined ? Number(x.overall_pending) || 0 : Math.max(0, site - (Number(x.amc_complete) || 0)),
          };
        })
      );

      setVendorData(
        (Array.isArray(d.vendors) ? d.vendors : []).map((v: any, idx: number) => ({
          key: String(v.amc_assigned_to ?? v.vendors?.id ?? idx),
          name: resolveVendorName(v),
          site_count: Number(v.site_count) || 0,
          capacity: Number(v.capacity) || 0,
          complete: Number(v.amc_complete) || 0,
          pending: Number(v.amc_pending) || 0,
        }))
      );

      setUpdatedAt(new Date());
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.error('[Bihar SRT AMC Dashboard] Error:', err);
      setApiError(err?.message || 'Failed to load SRT AMC dashboard data.');
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const districtOptions = useMemo(
    () => [...new Set(districtData.map((d) => d.district).filter(Boolean))].sort(),
    [districtData]
  );

  const filteredDistricts = useMemo(() => {
    return districtData.filter((d) => {
      const matchDistrict = selectedDistrict === 'All' || d.district === selectedDistrict;
      let matchStatus = true;
      if (selectedStatus === 'Assigned') matchStatus = d.assigned > 0;
      else if (selectedStatus === 'NotAssigned') matchStatus = d.not_assigned > 0;
      else if (selectedStatus === 'Complete') matchStatus = d.complete > 0;
      else if (selectedStatus === 'Pending') matchStatus = d.overall_pending > 0;
      return matchDistrict && matchStatus;
    });
  }, [districtData, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All';

  const stats = useMemo(() => {
    if (!filtersActive) return rawStats;
    const sum = filteredDistricts.reduce(
      (a, d) => ({
        site_count: a.site_count + d.site_count,
        sanction_load: a.sanction_load + d.capacity,
        assigned: a.assigned + d.assigned,
        not_assigned: a.not_assigned + d.not_assigned,
        complete: a.complete + d.complete,
        self: a.self + d.self,
        onsite: a.onsite + d.onsite,
        pending: a.pending + d.pending,
        overall_pending: a.overall_pending + d.overall_pending,
      }),
      {
        site_count: 0,
        sanction_load: 0,
        assigned: 0,
        not_assigned: 0,
        complete: 0,
        self: 0,
        onsite: 0,
        pending: 0,
        overall_pending: 0,
      }
    );
    const amc_total = sum.complete + sum.assigned;
    return {
      ...sum,
      amc_total,
      truly_pending: Math.max(0, sum.site_count - amc_total),
    };
  }, [rawStats, filteredDistricts, filtersActive]);

  // District table
  const deferredQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredDistricts.filter((d) => !q || d.district.toLowerCase().includes(q));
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
  }, [tableQuery, selectedDistrict, selectedStatus, setPage]);

  // Vendor table
  const deferredVendorQuery = useDeferredValue(vendorTableQuery);
  const tableVendors = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    return vendorData.filter((v) => !q || v.name.toLowerCase().includes(q) || v.key.toLowerCase().includes(q));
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
  }, [vendorTableQuery, setVendorPage]);

  // Rates (use site_count for overall AMC completion since self-completed sites are outside amc_assigned)
  const pctAssigned = pctOf(stats.assigned, stats.site_count);
  const pctNotAssigned = pctOf(stats.not_assigned, stats.site_count);
  const pctComplete = pctOf(stats.complete, stats.site_count);
  const pctVendorOnsite = pctOf(stats.onsite, stats.assigned);
  const pctOnsite = pctOf(stats.onsite, stats.complete);
  const pctSelf = pctOf(stats.self, stats.complete);
  const pctOverall = pctOf(stats.overall_pending, stats.site_count);

  const milestones = [
    { label: '1. Total SRT Sites', v: stats.site_count, of: stats.site_count || 1, color: LIGHT_BLUE },
    { label: '2. AMC Total (Complete + Assigned)', v: stats.amc_total, of: stats.site_count || 1, color: LIGHT_CYAN },
    { label: '3. AMC Completed', v: stats.complete, of: stats.site_count || 1, color: LIGHT_GREEN },
    { label: '4. Completed by Self', v: stats.self, of: stats.complete || 1, color: LIGHT_AMBER },
    { label: '5. Completed Onsite', v: stats.onsite, of: stats.complete || 1, color: LIGHT_VIOLET },
    { label: '6. AMC Assigned (Pending)', v: stats.assigned, of: stats.site_count || 1, color: LIGHT_CYAN },
  ];

  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => b.site_count - a.site_count).slice(0, 15),
    [filteredDistricts]
  );

  const sp = (fn: (d: DistrictSRTAMCStat) => number) =>
    filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map(fn) : undefined;
  const siteSpark = sp((d) => d.site_count);
  const assignedSpark = sp((d) => d.assigned);
  const completeSpark = sp((d) => d.complete);
  const pendingSpark = sp((d) => d.overall_pending);
  const completionRateSpark = sp((d) => pctOf(d.complete, d.assigned));
  const assignRateSpark = sp((d) => pctOf(d.assigned, d.site_count));

  const districtCols: ExportColumn<DistrictSRTAMCStat>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Total Sites', accessor: 'site_count' },
    { header: 'Capacity (kW)', accessor: 'capacity' },
    { header: 'AMC Assigned', accessor: 'assigned' },
    { header: 'Not Assigned', accessor: 'not_assigned' },
    { header: 'AMC Complete', accessor: 'complete' },
    { header: 'Complete (Self)', accessor: 'self' },
    { header: 'Complete (Onsite)', accessor: 'onsite' },
    { header: 'AMC Pending', accessor: 'pending' },
    { header: 'Overall Pending', accessor: 'overall_pending' },
  ], []);

  const vendorCols: ExportColumn<VendorSRTAMCStat>[] = useMemo(() => [
    { header: 'Vendor', accessor: 'name' },
    { header: 'Total Sites', accessor: 'site_count' },
    { header: 'Capacity (kW)', accessor: 'capacity' },
    { header: 'AMC Complete', accessor: 'complete' },
    { header: 'AMC Pending', accessor: 'pending' },
  ], []);

  const stamp = new Date().toISOString().slice(0, 10);
  const distFileBase = 'Bihar_SRT_AMC_District_Summary';
  const distFileTitle = 'Bihar SRT AMC District-Wise Status';
  const vendorFileBase = 'Bihar_SRT_AMC_Vendor_Summary';
  const vendorFileTitle = 'Bihar SRT AMC Vendor-Wise Status';

  const go = (path: string) => navigate(`${BASE}/${path}`);

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="Bihar SRT AMC Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Solar Rooftop (SRT) Annual Maintenance Contract · AMC {selectedAmc}
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar' },
          { label: 'SRT AMC' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Bihar
            </span>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadDashboardData} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to={`${BASE}/view-assign`} className="ax-btn ax-btn--secondary ax-btn--sm">
              Assigned Sites
            </Link>
            <Link to={`${BASE}/view-installation-amc`} className="ax-btn ax-btn--secondary ax-btn--sm">
              Completed Sites
            </Link>
            <Link to={`${BASE}/assign-vendor`} className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Assign Site AMC</span>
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

        {/* Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="Bihar SRT AMC Dashboard Filters"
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
                <label htmlFor="srtamc-district-select" style={labelStyle}>District:</label>
                <select
                  id="srtamc-district-select"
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
                <label htmlFor="srtamc-status-select" style={labelStyle}>Status:</label>
                <select
                  id="srtamc-status-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Operations</option>
                  <option value="Assigned">AMC Assigned</option>
                  <option value="NotAssigned">Not Assigned</option>
                  <option value="Complete">AMC Complete</option>
                  <option value="Pending">Overall Pending</option>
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

            <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
              Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(stats.site_count)}</b> Total Sites across <b style={{ color: 'var(--ax-text-strong)' }}>{filteredDistricts.length}</b> {filteredDistricts.length === 1 ? 'District' : 'Districts'}
            </span>
          </div>

          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'nowrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Filter:</span>
            {[
              { key: 'All', label: 'All Operations' },
              { key: 'Assigned', label: 'Assigned' },
              { key: 'NotAssigned', label: 'Not Assigned' },
              { key: 'Complete', label: 'AMC Complete' },
              { key: 'Pending', label: 'Pending' },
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

        {/* Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Bihar SRT AMC Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Bihar Solar Rooftop AMC · AMC {selectedAmc}</p>
              <h2 className="ax-card__title">Welcome to Bihar SRT AMC Dashboard</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? <>AMC overview for <b>{selectedDistrict}</b>: </> : <>AMC overview across <b>{districtOptions.length} districts</b>: </>}
                <b>{num(stats.site_count)} rooftop sites</b> ({kw(stats.sanction_load)} kW), <b>{num(stats.assigned)}</b> assigned to vendors and <b>{num(stats.not_assigned)}</b> still unassigned.
                <b> {num(stats.complete)} ({pctComplete}%)</b> AMC visits completed - <b>{num(stats.onsite)}</b> onsite and <b>{num(stats.self)}</b> by self.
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
                <dt>Total Sites</dt>
                <dd className="ax-num">{num(stats.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>{kw(stats.sanction_load)} kW Capacity</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>AMC Assigned</dt>
                <dd className="ax-num">{num(stats.assigned)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctAssigned}% Assigned</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>AMC Complete</dt>
                <dd className="ax-num">{num(stats.complete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(stats.overall_pending)} Pending</small>
              </div>
            </dl>
          </div>
        </section>

        {/* KPI Cards */}
        <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(stats.site_count)} unit="Sites" sub={`${kw(stats.sanction_load)} kW sanction load`} badge={`AMC ${selectedAmc}`} spark={siteSpark} onClick={() => go('view-assign')} />
        <KpiCard icon={I_DONE} tone="cyan" label="AMC Assigned" value={num(stats.assigned)} unit="Sites" sub="Assigned to vendors" badge={`${pctAssigned}%`} spark={assignedSpark} onClick={() => go('view-assign')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Not Assigned" value={num(stats.not_assigned)} unit="Sites" sub="Awaiting vendor allotment" badge={`${pctNotAssigned}%`} onClick={() => go('assign-vendor')} />
        <KpiCard icon={I_SHIELD} tone="emerald" label="AMC Complete" value={num(stats.complete)} unit="Sites" sub={`Self ${num(stats.self)} · Onsite ${num(stats.onsite)}`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => go('view-installation-amc')} />
        <KpiCard icon={I_BOLT} tone="violet" label="Onsite Complete" value={num(stats.onsite)} unit="Sites" sub="Visited by vendor onsite" badge={`${pctOnsite}%`} onClick={() => go('view-installation-amc')} />
        <KpiCard icon={I_DOC} tone="pink" label="Self Complete" value={num(stats.self)} unit="Sites" sub="Completed by self" badge={`${pctSelf}%`} onClick={() => go('view-installation-amc')} />
        <KpiCard icon={I_X} tone="red" label="AMC Pending" value={num(stats.pending)} unit="Sites" sub="Assigned but pending" onClick={() => go('view-assign')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Overall Pending" value={num(stats.overall_pending)} unit="Sites" sub={`Truly pending ${num(stats.truly_pending)} · Assigned ${num(stats.pending)}`} badge={`${pctOverall}%`} spark={pendingSpark} onClick={() => go('view-assign')} />

        {/* Operations Header */}
        <div className="ax-col--12" style={{ marginTop: 'var(--ax-space-3)', marginBottom: 'var(--ax-space-1)' }}>
          <div className="ax-cluster" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
            <div>
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                Maintenance Performance
              </span>
              <h2 className="ax-card__title" style={{ fontSize: 'var(--ax-text-lg)', margin: 0 }}>
                AMC Throughput & Coverage Health
              </h2>
            </div>
            <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill" style={{ fontSize: 'var(--ax-text-xs)' }}>
              Bihar SRT AMC Portal
            </span>
          </div>
        </div>

        <KpiCard icon={I_PIN} tone="cyan" label="Assignment Rate" value={`${pctAssigned}%`} sub={`${num(stats.assigned)} of ${num(stats.site_count)} sites assigned`} spark={assignRateSpark} onClick={() => go('assign-vendor')} />
        <KpiCard icon={I_DONE} tone="emerald" label="AMC Completion Rate" value={`${pctComplete}%`} sub={`${num(stats.complete)} of ${num(stats.site_count)} total sites done`} badge="Complete" spark={completionRateSpark} onClick={() => go('view-installation-amc')} />
        <KpiCard icon={I_BOLT} tone="violet" label="Vendor Onsite Rate" value={`${pctVendorOnsite}%`} sub={`${num(stats.onsite)} of ${num(stats.assigned)} assigned done`} onClick={() => go('view-installation-amc')} />
        <KpiCard icon={I_SHIELD} tone="accent" label="Capacity Under AMC" value={kw(stats.sanction_load)} unit="kW" sub={`Across ${num(stats.site_count)} rooftop sites`} onClick={() => go('view-assign')} />

        {/* Charts */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise AMC">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise AMC Coverage</h2>
              <p className="ax-card__subtitle">{num(stats.complete)} AMC completed of {num(stats.site_count)} sites across {districtOptions.length} districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[{ l: 'Total Sites', c: LIGHT_BLUE }, { l: 'AMC Assigned', c: LIGHT_CYAN }, { l: 'AMC Complete', c: LIGHT_GREEN }].map((i) => (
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
                  key={`dist-chart-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.complete}-${d.site_count}-${d.assigned}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="District-wise AMC comparison"
                  series={[
                    { name: 'Total Sites', data: chartDistricts.map((d) => d.site_count) },
                    { name: 'AMC Assigned', data: chartDistricts.map((d) => d.assigned) },
                    { name: 'AMC Complete', data: chartDistricts.map((d) => d.complete) },
                  ]}
                  apex={{
                    colors: [LIGHT_BLUE, LIGHT_CYAN, LIGHT_GREEN],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '45%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35, trim: true } },
                    yaxis: { title: { text: 'Rooftop Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>{loading ? 'Loading district data...' : 'No district data returned by server.'}</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="AMC status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">AMC Status Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(stats.site_count)} Rooftop Sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${stats.complete}-${stats.overall_pending}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Completed and pending AMC distribution"
                series={[stats.complete, stats.overall_pending]}
                apex={{
                  labels: ['AMC Complete', 'Overall Pending'],
                  colors: [LIGHT_GREEN, LIGHT_AMBER],
                  stroke: { width: 0 },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          name: { fontFamily: 'var(--ax-font-sans)' },
                          value: { fontFamily: 'var(--ax-font-mono)', fontWeight: 600 },
                          total: { show: true, label: 'Sites', formatter: () => num(stats.site_count) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'AMC Complete', sub: `Self ${num(stats.self)} · Onsite ${num(stats.onsite)}`, v: stats.complete, p: pctOf(stats.complete, stats.site_count), color: LIGHT_GREEN },
                { label: 'Overall Pending', sub: 'AMC not completed yet', v: stats.overall_pending, p: pctOverall, color: LIGHT_AMBER },
                { label: 'Not Assigned', sub: 'No vendor allotted', v: stats.not_assigned, p: pctNotAssigned, color: LIGHT_RED },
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

        {/* District table + Milestones */}
        <section className="ax-card ax-col--8" role="region" aria-label="District wise AMC table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise SRT AMC Status</h2>
              <p className="ax-card__subtitle">Sites, capacity, assignment and AMC completion per district</p>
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
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Capacity (kW)</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">AMC Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Self / Onsite</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">AMC Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Overall Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d, idx) => (
                  <tr key={d.district} className="ax-table__row">
                    <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{d.district}</b></td>
                    <NumTd v={d.site_count} />
                    <NumTd v={kw(d.capacity)} text />
                    <NumTd v={d.assigned} color="var(--ax-viz-cyan, #0891b2)" />
                    <NumTd v={d.complete} color="var(--ax-viz-emerald, #10b981)" />
                    <NumTd v={`${num(d.self)} / ${num(d.onsite)}`} text />
                    <NumTd v={d.pending} color="var(--ax-viz-red, #ef4444)" />
                    <NumTd v={d.overall_pending} color="var(--ax-viz-amber, #f59e0b)" />
                  </tr>
                ))}
                {!loading && pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={9} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableDistricts.length} Districts)</td>
                    <NumTd v={tableDistricts.reduce((a, d) => a + d.site_count, 0)} />
                    <NumTd v={kw(tableDistricts.reduce((a, d) => a + d.capacity, 0))} text />
                    <NumTd v={tableDistricts.reduce((a, d) => a + d.assigned, 0)} color="var(--ax-viz-cyan, #0891b2)" />
                    <NumTd v={tableDistricts.reduce((a, d) => a + d.complete, 0)} color="var(--ax-viz-emerald, #10b981)" />
                    <NumTd v={`${num(tableDistricts.reduce((a, d) => a + d.self, 0))} / ${num(tableDistricts.reduce((a, d) => a + d.onsite, 0))}`} text />
                    <NumTd v={tableDistricts.reduce((a, d) => a + d.pending, 0)} color="var(--ax-viz-red, #ef4444)" />
                    <NumTd v={tableDistricts.reduce((a, d) => a + d.overall_pending, 0)} color="var(--ax-viz-amber, #f59e0b)" />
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

        <section className="ax-card ax-col--4" role="region" aria-label="SRT AMC Milestones and quick actions">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">SRT AMC Milestones</h2>
              <p className="ax-card__subtitle">Progress across AMC stages</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-4)' }}>
            {milestones.map((m) => {
              const p = Math.min(100, Math.max(0, pctOf(m.v, m.of)));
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
              <Link to={`${BASE}/assign-vendor`} className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Assign Site AMC</span><span>+</span>
              </Link>
              <Link to={`${BASE}/view-assign`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>View Assigned SRT Sites</span><span>→</span>
              </Link>
              <Link to={`${BASE}/view-installation-amc`} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>View Completed SRT Sites</span><span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Vendor table */}
        <section className="ax-card ax-col--12" role="region" aria-label="Vendor wise AMC table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Field Partner Analytics</span>
              <h2 className="ax-card__title">Vendor-Wise AMC Breakdown</h2>
              <p className="ax-card__subtitle">Sites, capacity and AMC completion per assigned vendor</p>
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
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Vendor</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Capacity (kW)</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">AMC Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">AMC Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v, idx) => (
                  <tr key={v.key} className="ax-table__row">
                    <td className="ax-table__td">{(vendorCurrentPage - 1) * vendorPageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                      <b>{v.name}</b>
                      {v.key && v.key !== 'none' && !v.name.startsWith('Vendor #') && (
                        <small style={{ display: 'block', fontWeight: 500, fontSize: '11px', color: 'var(--ax-text-muted)' }}>ID: {v.key}</small>
                      )}
                    </td>
                    <NumTd v={v.site_count} />
                    <NumTd v={kw(v.capacity)} text />
                    <NumTd v={v.complete} color="var(--ax-viz-emerald, #10b981)" />
                    <NumTd v={v.pending} color="var(--ax-viz-amber, #f59e0b)" />
                  </tr>
                ))}
                {!loading && pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={6} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendors match the search criteria.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableVendors.length} Vendors)</td>
                    <NumTd v={tableVendors.reduce((a, v) => a + v.site_count, 0)} />
                    <NumTd v={kw(tableVendors.reduce((a, v) => a + v.capacity, 0))} text />
                    <NumTd v={tableVendors.reduce((a, v) => a + v.complete, 0)} color="var(--ax-viz-emerald, #10b981)" />
                    <NumTd v={tableVendors.reduce((a, v) => a + v.pending, 0)} color="var(--ax-viz-amber, #f59e0b)" />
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
                pageSizeOptions={[10, 15, 25, 50, 100]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export const BiharSrtAmcDashboard = BiharSRTAMCDashboard;
export default BiharSRTAMCDashboard;