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
  DashboardSkeleton,
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../../common';
import { mainPortalService } from './mainPortalService';
import type { MainPortalModuleConfig, MainPortalRecord } from './mainPortalTypes';

const ApexChart = lazy(() =>
  import('../../charts/ApexChart').then((m) => ({ default: m.ApexChart }))
);

const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';
const LIGHT_PINK = '#db2777';

const num = (x: number | string | undefined | null) => Number(x || 0).toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

/* ───────── Responsive page CSS (Exact Solar ERP reference) ───────── */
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
  .solar-erp-page .ax-table { min-width: 950px; }
  .solar-erp-page .ax-welcome__lede { max-width: 820px; }

  .solar-erp-page .asw-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .asw-filter-item select { width: 165px; }

  .asw-interactive-kpi {
    cursor: pointer;
    transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  }
  .asw-interactive-kpi:hover {
    transform: translateY(-2px);
    box-shadow: var(--ax-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
    border-color: rgba(var(--asw-primary-rgb), 0.35) !important;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-col--8,
    .solar-erp-page .ax-col--6,
    .solar-erp-page .ax-col--4 {
      flex: 0 0 100% !important;
      max-width: 100% !important;
    }
  }

  @media (max-width: 640px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 1 1 auto;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions {
      margin-left: 0;
      width: 100%;
      flex-wrap: wrap;
      justify-content: stretch;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      width: 100%;
      flex-wrap: wrap !important;
      justify-content: space-between;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 auto;
      justify-content: flex-end;
    }
    .solar-erp-page .asw-filter-item {
      width: 100%;
      flex-direction: column;
      align-items: flex-start;
    }
    .solar-erp-page .asw-filter-item select {
      width: 100%;
    }
  }
`;

/* ───────── SVG Icons matching Solar ERP design language ───────── */
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_USER_CHECK = svg(<><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M16 11l2 2l4 -4" /></>);
const I_USER_X = svg(<><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /><path d="M17 9l4 4m0 -4l-4 4" /></>);
const I_TRUCK = svg(<><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>);
const I_PACKAGE = svg(<><line x1="16.5" y1="9.4" x2="7.5" y2="4.21" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></>);
const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_X = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></>);
const I_SHIELD = svg(<><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" /></>);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></>);
const I_CREDIT = svg(<><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="7" y1="15" x2="7.01" y2="15" /><line x1="11" y1="15" x2="13" y2="15" /></>);
const I_AWARD = svg(<><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></>);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);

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
  colSpan?: 'ax-col--2' | 'ax-col--3' | 'ax-col--4';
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

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, sparkType = 'line', onClick, colSpan = 'ax-col--2' }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1;

  return (
    <div
      className={`ax-card ${colSpan} ${onClick ? 'asw-interactive-kpi' : ''}`}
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
            <div style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)', fontVariantNumeric: 'tabular-nums' }}>
              {value} {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</div>
          </div>
          {hasSpark && (
            <div style={{ width: 56, height: 24, overflow: 'hidden', flexShrink: 0 }}>
              <Suspense fallback={<div style={{ width: 56, height: 24 }} />}>
                <ApexChart
                  key={`${label}-${spark!.join(',')}-${sparkType}`}
                  type={sparkType}
                  sparkline
                  tooltip={false}
                  height={24}
                  color={t.apex}
                  series={[{ name: label, data: spark! }]}
                  style={{ minHeight: 24, width: 56 }}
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

interface DistrictSummaryRow {
  district: string;
  site_count: number;
  total_assigned: number;
  site_not_assigned: number;
  material_dispatch: number;
  material_pending: number;
  inst_complete: number;
  inst_pending: number;
  verify_approved: number;
  verify_pending: number;
  verify_reject: number;
  inst_pay80_complete: number;
  inst_pay20_complete: number;
  inst_pay80_pending: number;
  inst_pay20_pending: number;
}

interface VendorSummaryRow extends DistrictSummaryRow {
  inst_vendor: string;
  name: string;
  today_install: number;
}

interface MonthlyItem {
  month_year: string;
  monthly_installations: number;
}

interface PhaseSummaryRow extends DistrictSummaryRow {
  phase: string;
}

function findSummaryObject(raw: any): Record<string, any> {
  if (!raw || typeof raw !== 'object') return {};
  if (raw.ssl && typeof raw.ssl === 'object' && !Array.isArray(raw.ssl)) return raw.ssl;
  if (raw.shl && typeof raw.shl === 'object' && !Array.isArray(raw.shl)) return raw.shl;
  if (raw.swp && typeof raw.swp === 'object' && !Array.isArray(raw.swp)) return raw.swp;
  if (raw.site_count !== undefined || raw.complete !== undefined || raw.total !== undefined) return raw;
  const knownKeys = ['summary', 'counts', 'stats', 'overview'];
  for (const k of knownKeys) {
    if (raw[k] && typeof raw[k] === 'object' && !Array.isArray(raw[k])) return raw[k];
  }
  for (const val of Object.values(raw)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const v = val as Record<string, any>;
      if (v.site_count !== undefined || v.complete !== undefined || v.inst_complete !== undefined || v.total !== undefined) {
        return v;
      }
    }
  }
  if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
    return findSummaryObject(raw.data);
  }
  return raw;
}

export function MainPortalDashboardTemplate({ config }: { config: MainPortalModuleConfig }) {
  const navigate = useNavigate();
  const [rawPayload, setRawPayload] = useState<Record<string, any>>({});
  const [rows, setRows] = useState<MainPortalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [notice, setNotice] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const [selectedVolume, setSelectedVolume] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [vendorTableQuery, setVendorTableQuery] = useState<string>('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const isPunjabSsl = config.key === 'punjab.dashboard.ssl';
  const isAssamSwp = config.key === 'assam.dashboard.swp';
  const isArunachalShl = config.key === 'arunachal.dashboard.shl';
  const isKarnatakaSwp = config.key === 'karnataka.dashboard.swp';
  const completeStatusKey = isPunjabSsl || isArunachalShl || isKarnatakaSwp ? 'installation-done' : isAssamSwp ? 'installed' : 'complete';
  const pendingStatusKey = isPunjabSsl || isArunachalShl || isKarnatakaSwp ? 'installation-pending' : isAssamSwp ? 'not-installed' : 'pending';
  const verifyApprovedKey = isPunjabSsl || isArunachalShl ? 'inspection-done' : isAssamSwp ? 'jcr-done' : isKarnatakaSwp ? 'doc-submit' : 'verify-approved';
  const verifyPendingKey = isPunjabSsl || isArunachalShl ? 'inspection-pending' : isAssamSwp ? 'jcr-pending' : isKarnatakaSwp ? 'doc-pending' : 'verify-pending';
  const pay80DoneKey = isAssamSwp ? 'pay90-done' : 'inst-pay80-complete';
  const pay80PendKey = isAssamSwp ? 'pay90-pending' : 'inst-pay80-pending';
  const pay20DoneKey = isAssamSwp ? 'pay10-done' : 'inst-pay20-complete';
  const pay20PendKey = isAssamSwp ? 'pay10-pending' : 'inst-pay20-pending';

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    let endpoint = config.apis.dashboard || config.apis.list;
    if (endpoint && selectedVolume !== 'all') {
      endpoint += `${endpoint.includes('?') ? '&' : '?'}volume=${encodeURIComponent(selectedVolume)}`;
    }
    const res = await mainPortalService.fetchDashboard(endpoint);
    let listRows = res.rows;
    if (!listRows.length && config.apis.list && config.apis.list !== endpoint) {
      let listEp = config.apis.list;
      if (selectedVolume !== 'all') {
        listEp += `${listEp.includes('?') ? '&' : '?'}volume=${encodeURIComponent(selectedVolume)}`;
      }
      const listRes = await mainPortalService.fetchList(listEp);
      listRows = listRes.rows;
    }
    setRawPayload(res.summary || {});
    setRows(listRows);
    setApiConnected(res.apiConnected);
    setNotice(res.notice || '');
    setUpdatedAt(new Date());
    setLoading(false);
  }, [config.apis.dashboard, config.apis.list, selectedVolume]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const openDrillDown = (
    statusKey: string,
    label?: string,
    district?: string,
    drillMode?: 'district' | 'vendor' | 'phase',
    drillValue?: string
  ) => {
    const baseDashboardRoute = config.route?.startsWith('/main-portal/') ? config.route.replace(/\/+$/, '') : '';
    const targetRoute = baseDashboardRoute ? `${baseDashboardRoute}/status-view` : config.viewRoute || config.quickLinks?.[0]?.to;
    if (targetRoute) {
      const params = new URLSearchParams();
      params.set('status', (isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? statusKey || 'total' : (statusKey || 'total').replace(/-/g, '_')));
      if (label) params.set('label', label);
      if (selectedVolume && selectedVolume !== 'all') params.set('volume', selectedVolume);
      const effMode = drillMode || (district && district !== 'All' ? 'district' : selectedDistrict !== 'All' ? 'district' : undefined);
      const effValue =
        drillValue ||
        (district && district !== 'All' ? district : selectedDistrict !== 'All' ? selectedDistrict : '');
      if (effMode && effValue) {
        params.set('mode', effMode);
        params.set('value', effValue);
      }
      navigate(`${targetRoute}?${params.toString()}`);
      return;
    }
    if (statusKey === 'complete') setSelectedStatus('Complete');
    else if (statusKey === 'pending') setSelectedStatus('Pending');
    else if (statusKey === 'verify-approved') setSelectedStatus('VerifyApproved');
    else if (statusKey === 'verify-pending') setSelectedStatus('VerifyPending');
    else if (statusKey === 'verify-reject') setSelectedStatus('VerifyReject');
    else if (statusKey === 'material-dispatch') setSelectedStatus('MaterialDispatch');
    else if (statusKey === 'material-pending') setSelectedStatus('MaterialPending');
    else if (statusKey === 'inst-pay80-complete') setSelectedStatus('Pay80Complete');
    else if (statusKey === 'inst-pay20-complete') setSelectedStatus('Pay20Complete');
    else setSelectedStatus('All');
    if (district) setSelectedDistrict(district);
  };

  const vendorMap = useMemo(() => {
    const map = new Map<string, string>();
    (rawPayload?.vendors || []).forEach((v: any) => {
      const id = v.inst_vendor !== undefined && v.inst_vendor !== null ? String(v.inst_vendor) : String(v.vendor ?? v.id ?? '');
      if (id && v.name) map.set(id, String(v.name));
    });
    return map;
  }, [rawPayload?.vendors]);

  const todayInstallMap = useMemo(() => {
    const map = new Map<string, number>();
    (rawPayload?.vendor_today_installation || []).forEach((t: any) => {
      map.set(String(t.inst_vendor ?? t.vendor_id ?? ''), Number(t.today_install || 0));
    });
    return map;
  }, [rawPayload?.vendor_today_installation]);

  const totalTodayInstall = useMemo(() => {
    if (Array.isArray(rawPayload?.vendor_today_installation)) {
      return rawPayload.vendor_today_installation.reduce((acc: number, t: any) => acc + Number(t.today_install || 0), 0);
    }
    return Number(rawPayload?.today_install || 0);
  }, [rawPayload]);

  // Normalized Districtwise data (uses backend districtwise[] or aggregates from flat rows[])
  const districtwise: DistrictSummaryRow[] = useMemo(() => {
    if (Array.isArray(rawPayload?.districtwise) && rawPayload.districtwise.length > 0) {
      return rawPayload.districtwise.map((d: any) => {
        const siteCount = Number(d.site_count ?? d.total ?? 0);
        const totalAssigned = Number(d.total_assigned ?? d.wo_status_done ?? d.wo_done ?? d.assigned ?? 0);
        return {
          district: d.district || 'Unknown',
          site_count: siteCount,
          total_assigned: totalAssigned,
          site_not_assigned: Math.max(0, siteCount - totalAssigned),
          material_dispatch: Number(d.material_dispatch ?? d.material_status_done ?? d.material_done ?? 0),
          material_pending: Number(d.material_pending ?? d.material_status_pending ?? 0),
          inst_complete: Number(d.inst_complete ?? d.installation_done ?? d.installed ?? d.complete ?? 0),
          inst_pending: Number(d.inst_pending ?? d.installation_pending ?? d.not_installed ?? d.pending ?? 0),
          verify_approved: Number(d.verify_approved ?? d.inspection_done ?? d.jcr_done ?? 0),
          verify_pending: Number(d.verify_pending ?? d.inspection_pending ?? d.jcr_pending ?? 0),
          verify_reject: Number(d.verify_reject ?? d.feasible_no ?? 0),
          inst_pay80_complete: Number(d.inst_pay80_complete ?? d.pay90_done ?? d.pole_status_done ?? 0),
          inst_pay20_complete: Number(d.inst_pay20_complete ?? d.pay10_done ?? d.scada_done ?? 0),
          inst_pay80_pending: Number(d.inst_pay80_pending ?? d.pay90_pending ?? d.pole_status_pending ?? 0),
          inst_pay20_pending: Number(d.inst_pay20_pending ?? d.pay10_pending ?? d.scada_pending ?? 0),
        };
      });
    }

    if (rows.length > 0) {
      const grouped = new Map<string, DistrictSummaryRow>();
      rows.forEach((r) => {
        const dist = String(r.district || 'General').trim() || 'General';
        if (!grouped.has(dist)) {
          grouped.set(dist, {
            district: dist,
            site_count: 0,
            total_assigned: 0,
            site_not_assigned: 0,
            material_dispatch: 0,
            material_pending: 0,
            inst_complete: 0,
            inst_pending: 0,
            verify_approved: 0,
            verify_pending: 0,
            verify_reject: 0,
            inst_pay80_complete: 0,
            inst_pay20_complete: 0,
            inst_pay80_pending: 0,
            inst_pay20_pending: 0,
          });
        }
        const entry = grouped.get(dist)!;
        entry.site_count += 1;
        const st = String(r.status ?? r.inst_status ?? '').toLowerCase();
        if (['1', 'yes', 'completed', 'approved', 'installed'].includes(st)) entry.inst_complete += 1;
        else entry.inst_pending += 1;
        if (r.vendor_name || r.assigned_to || r.inst_vendor) entry.total_assigned += 1;
        else entry.site_not_assigned += 1;
      });
      return Array.from(grouped.values());
    }

    return [];
  }, [rawPayload?.districtwise, rows]);

  const vendorswise: VendorSummaryRow[] = useMemo(() => {
    const rawVendors = Array.isArray(rawPayload?.vendorswise)
      ? rawPayload.vendorswise
      : Array.isArray(rawPayload?.vendorwise)
      ? rawPayload.vendorwise
      : [];
    return rawVendors.map((v: any) => {
      const vId = String(v.inst_vendor ?? v.vendor_id ?? '');
      const siteCount = Number(v.site_count ?? v.total ?? 0);
      const totalAssigned = Number(v.total_assigned ?? v.wo_status_done ?? v.wo_done ?? siteCount);
      return {
        inst_vendor: vId,
        district: vId,
        name: vendorMap.get(vId) || v.name || (vId === 'NA' ? 'Unknown' : isAssamSwp ? vId : `Vendor #${vId}`),
        today_install: todayInstallMap.get(vId) ?? Number(v.today_install || 0),
        site_count: siteCount,
        total_assigned: totalAssigned,
        site_not_assigned: Math.max(0, siteCount - totalAssigned),
        material_dispatch: Number(v.material_dispatch ?? v.material_status_done ?? v.material_done ?? 0),
        material_pending: Number(v.material_pending ?? v.material_status_pending ?? 0),
        inst_complete: Number(v.inst_complete ?? v.installation_done ?? v.installed ?? 0),
        inst_pending: Number(v.inst_pending ?? v.installation_pending ?? v.not_installed ?? 0),
        verify_approved: Number(v.verify_approved ?? v.inspection_done ?? v.jcr_done ?? 0),
        verify_pending: Number(v.verify_pending ?? v.inspection_pending ?? v.jcr_pending ?? 0),
        verify_reject: Number(v.verify_reject ?? v.feasible_no ?? 0),
        inst_pay80_complete: Number(v.inst_pay80_complete ?? v.pay90_done ?? v.pole_status_done ?? 0),
        inst_pay20_complete: Number(v.inst_pay20_complete ?? v.pay10_done ?? v.scada_done ?? 0),
        inst_pay80_pending: Number(v.inst_pay80_pending ?? v.pay90_pending ?? v.pole_status_pending ?? 0),
        inst_pay20_pending: Number(v.inst_pay20_pending ?? v.pay10_pending ?? v.scada_pending ?? 0),
      };
    });
  }, [rawPayload?.vendorswise, rawPayload?.vendorwise, vendorMap, todayInstallMap, isAssamSwp]);

  const phasewise: PhaseSummaryRow[] = useMemo(() => {
    if (!Array.isArray(rawPayload?.phasewise)) return [];
    return rawPayload.phasewise.map((p: any) => {
      const siteCount = Number(p.site_count ?? p.total ?? 0);
      const totalAssigned = Number(p.total_assigned ?? p.wo_status_done ?? p.wo_done ?? siteCount);
      return {
        phase: String(p.phase || 'N/A'),
        district: String(p.phase || 'N/A'),
        site_count: siteCount,
        total_assigned: totalAssigned,
        site_not_assigned: Math.max(0, siteCount - totalAssigned),
        material_dispatch: Number(p.material_dispatch ?? p.material_status_done ?? p.material_done ?? 0),
        material_pending: Number(p.material_pending ?? p.material_status_pending ?? 0),
        inst_complete: Number(p.inst_complete ?? p.installation_done ?? p.installed ?? 0),
        inst_pending: Number(p.inst_pending ?? p.installation_pending ?? p.not_installed ?? 0),
        verify_approved: Number(p.verify_approved ?? p.inspection_done ?? p.jcr_done ?? 0),
        verify_pending: Number(p.verify_pending ?? p.inspection_pending ?? p.jcr_pending ?? 0),
        verify_reject: Number(p.verify_reject ?? p.feasible_no ?? 0),
        inst_pay80_complete: Number(p.inst_pay80_complete ?? p.pay90_done ?? p.pole_status_done ?? 0),
        inst_pay20_complete: Number(p.inst_pay20_complete ?? p.pay10_done ?? p.scada_done ?? 0),
        inst_pay80_pending: Number(p.inst_pay80_pending ?? p.pay90_pending ?? p.pole_status_pending ?? 0),
        inst_pay20_pending: Number(p.inst_pay20_pending ?? p.pay10_pending ?? p.scada_pending ?? 0),
      };
    });
  }, [rawPayload?.phasewise]);

  const monthlyInstallations: MonthlyItem[] = useMemo(() => {
    const rawList = Array.isArray(rawPayload?.monthly_installations)
      ? rawPayload.monthly_installations
      : Array.isArray(rawPayload?.vendor_installation_month)
      ? rawPayload.vendor_installation_month
      : Array.isArray(rawPayload?.monthly_trend)
      ? rawPayload.monthly_trend
      : [];
    const mapped = rawList.map((m: any) => ({
      month_year: String(m.month_year || m.month || ''),
      monthly_installations: Number(m.monthly_installations ?? m.total ?? m.count ?? 0),
    }));
    // Assam monthly_installations is already oldest first with month name ("October 2026"); preserve order if 'month' is present
    if (Array.isArray(rawPayload?.monthly_installations)) return mapped;
    return mapped.sort((a: MonthlyItem, b: MonthlyItem) => a.month_year.localeCompare(b.month_year));
  }, [rawPayload]);

  const districtOptions = useMemo(
    () => [...new Set(districtwise.map((d) => d.district).filter(Boolean))].sort(),
    [districtwise]
  );

  const filteredDistricts = useMemo(() => {
    return districtwise.filter((d) => {
      const matchDistrict = selectedDistrict === 'All' || d.district.toLowerCase() === selectedDistrict.toLowerCase();
      let matchStatus = true;
      if (selectedStatus === 'Complete') matchStatus = (d.inst_complete || 0) > 0;
      else if (selectedStatus === 'Pending') matchStatus = (d.inst_pending || 0) > 0;
      else if (selectedStatus === 'VerifyApproved') matchStatus = (d.verify_approved || 0) > 0;
      else if (selectedStatus === 'VerifyPending') matchStatus = (d.verify_pending || 0) > 0;
      else if (selectedStatus === 'VerifyReject') matchStatus = (d.verify_reject || 0) > 0;
      else if (selectedStatus === 'MaterialDispatch') matchStatus = (d.material_dispatch || 0) > 0;
      else if (selectedStatus === 'MaterialPending') matchStatus = (d.material_pending || 0) > 0;
      else if (selectedStatus === 'Pay80Complete') matchStatus = (d.inst_pay80_complete || 0) > 0;
      else if (selectedStatus === 'Pay20Complete') matchStatus = (d.inst_pay20_complete || 0) > 0;
      return matchDistrict && matchStatus;
    });
  }, [districtwise, selectedDistrict, selectedStatus]);

  const volumeOptions = useMemo(() => {
    if (!Array.isArray(rawPayload?.volumes)) return [];
    return rawPayload.volumes.map((v: any) => String(v));
  }, [rawPayload?.volumes]);

  const rawSummary = useMemo(() => {
    const s = findSummaryObject(rawPayload);
    const totalFromDistricts = districtwise.reduce((a, d) => a + d.site_count, 0);
    const completeFromDistricts = districtwise.reduce((a, d) => a + d.inst_complete, 0);
    const pendingFromDistricts = districtwise.reduce((a, d) => a + d.inst_pending, 0);
    const assignedFromDistricts = districtwise.reduce((a, d) => a + d.total_assigned, 0);

    const siteCount = Number(s.site_count ?? s.total ?? s.total_count ?? totalFromDistricts ?? 0);
    const complete = Number(s.complete ?? s.installation_done ?? s.installed ?? s.completed ?? s.approved ?? completeFromDistricts ?? 0);
    const pending = Number(s.pending ?? s.installation_pending ?? s.not_installed ?? pendingFromDistricts ?? Math.max(0, siteCount - complete));
    const assigned = Number(s.site_assigned ?? s.wo_status_done ?? s.wo_done ?? s.assigned ?? assignedFromDistricts ?? 0);

    return {
      site_count: siteCount,
      material_dispatch: Number(s.material_dispatch ?? s.material_status_done ?? s.material_done ?? 0),
      material_pending: Number(s.material_pending ?? s.material_status_pending ?? 0),
      site_assigned: assigned,
      site_not_assigned: Number(s.site_not_assigned ?? s.wo_status_pending ?? s.wo_pending ?? Math.max(0, siteCount - assigned)),
      complete,
      pending,
      verify_pending: Number(s.verify_pending ?? s.inspection_pending ?? s.jcr_pending ?? 0),
      verify_approved: Number(s.verify_approved ?? s.inspection_done ?? s.jcr_done ?? 0),
      verify_reject: Number(s.verify_reject ?? s.feasible_no ?? 0),
      claim_applicable: Number(s.claim_applicable ?? s.feasible_yes ?? s.pole_status_done ?? 0),
      claim_raised: Number(s.claim_raised ?? s.survey_done ?? s.pole_status_pending ?? 0),
      inst_doc_complete: Number(s.inst_doc_complete ?? s.doc_done ?? s.doc_submit ?? 0),
      inst_doc_pending: Number(s.inst_doc_pending ?? s.doc_pending ?? 0),
      inst_pay80_complete: Number(s.inst_pay80_complete ?? s.pay90_done ?? s.payment90_done ?? s.pole_status_done ?? 0),
      inst_pay20_complete: Number(s.inst_pay20_complete ?? s.pay10_done ?? s.payment10_done ?? s.scada_done ?? 0),
      inst_pay80_pending: Number(s.inst_pay80_pending ?? s.pay90_pending ?? s.payment90_pending ?? s.pole_status_pending ?? 0),
      inst_pay20_pending: Number(s.inst_pay20_pending ?? s.pay10_pending ?? s.payment10_pending ?? s.scada_pending ?? 0),
      wo_status_done: Number(s.wo_status_done ?? s.wo_done ?? 0),
      wo_status_pending: Number(s.wo_status_pending ?? s.wo_pending ?? 0),
      pole_status_done: Number(s.pole_status_done ?? 0),
      pole_status_pending: Number(s.pole_status_pending ?? 0),
      inspection_done: Number(s.inspection_done ?? 0),
      inspection_pending: Number(s.inspection_pending ?? 0),
      survey_done: Number(s.survey_done ?? 0),
      survey_pending: Number(s.survey_pending ?? 0),
      feasible_yes: Number(s.feasible_yes ?? s.site_accept ?? 0),
      feasible_no: Number(s.feasible_no ?? s.site_reject ?? 0),
      site_pending: Number(s.site_pending ?? 0),
      ntp_done: Number(s.ntp_done ?? 0),
      ntp_pending: Number(s.ntp_pending ?? 0),
      scada_done: Number(s.scada_done ?? 0),
      scada_pending: Number(s.scada_pending ?? 0),
      scada_7days_done: Number(s.scada_7days_done ?? 0),
      scada_7days_pending: Number(s.scada_7days_pending ?? 0),
      scada_90days_done: Number(s.scada_90days_done ?? 0),
      scada_90days_pending: Number(s.scada_90days_pending ?? 0),
      invoice_done: Number(s.invoice_done ?? 0),
      invoice_pending: Number(s.invoice_pending ?? 0),
      payment45_done: Number(s.payment45_done ?? 0),
      payment45_pending: Number(s.payment45_pending ?? 0),
      jcr_done: Number(s.jcr_done ?? 0),
      jcr_pending: Number(s.jcr_pending ?? 0),
    };
  }, [districtwise, rawPayload]);

  const srt = useMemo(() => {
    if (selectedDistrict === 'All' && selectedStatus === 'All') {
      return rawSummary;
    }
    if (filteredDistricts.length === 0) {
      return {
        ...rawSummary,
        site_count: 0,
        material_dispatch: 0,
        material_pending: 0,
        site_assigned: 0,
        site_not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        inst_pay80_complete: 0,
        inst_pay20_complete: 0,
        inst_pay80_pending: 0,
        inst_pay20_pending: 0,
      };
    }
    return filteredDistricts.reduce(
      (acc, d) => ({
        ...rawSummary,
        site_count: acc.site_count + d.site_count,
        material_dispatch: acc.material_dispatch + d.material_dispatch,
        material_pending: acc.material_pending + d.material_pending,
        site_assigned: acc.site_assigned + d.total_assigned,
        site_not_assigned: acc.site_not_assigned + d.site_not_assigned,
        complete: acc.complete + d.inst_complete,
        pending: acc.pending + d.inst_pending,
        verify_pending: acc.verify_pending + d.verify_pending,
        verify_approved: acc.verify_approved + d.verify_approved,
        verify_reject: acc.verify_reject + d.verify_reject,
        claim_applicable: rawSummary.claim_applicable,
        claim_raised: rawSummary.claim_raised,
        inst_doc_complete: rawSummary.inst_doc_complete,
        inst_doc_pending: rawSummary.inst_doc_pending,
        inst_pay80_complete: acc.inst_pay80_complete + d.inst_pay80_complete,
        inst_pay20_complete: acc.inst_pay20_complete + d.inst_pay20_complete,
        inst_pay80_pending: acc.inst_pay80_pending + d.inst_pay80_pending,
        inst_pay20_pending: acc.inst_pay20_pending + d.inst_pay20_pending,
      }),
      { ...rawSummary, site_count: 0, material_dispatch: 0, material_pending: 0, site_assigned: 0, site_not_assigned: 0, complete: 0, pending: 0, verify_pending: 0, verify_approved: 0, verify_reject: 0, inst_pay80_complete: 0, inst_pay20_complete: 0, inst_pay80_pending: 0, inst_pay20_pending: 0 }
    );
  }, [rawSummary, filteredDistricts, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All';

  const deferredQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredDistricts.filter((d) => !q || d.district.toLowerCase().includes(q));
  }, [filteredDistricts, deferredQuery]);

  const {
    paged: pagedDistricts,
    curPage: currentPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: tableDistricts, initialPageSize: 100 });

  useEffect(() => {
    setPage(1);
  }, [tableQuery, selectedDistrict, selectedStatus, setPage]);

  const deferredVendorQuery = useDeferredValue(vendorTableQuery);
  const tableVendors = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    return vendorswise.filter((v) => !q || v.name.toLowerCase().includes(q));
  }, [vendorswise, deferredVendorQuery]);

  const {
    paged: pagedVendors,
    curPage: vendorCurrentPage,
    pageSize: vendorPageSize,
    totalItems: vendorTotalItems,
    setPage: setVendorPage,
    setPageSize: setVendorPageSize,
  } = usePagination({ data: tableVendors, initialPageSize: 100 });

  useEffect(() => {
    setVendorPage(1);
  }, [vendorTableQuery, setVendorPage]);

  const pctComplete = pctOf(srt.complete, srt.site_count);
  const pctPending = pctOf(srt.pending, srt.site_count);
  const pctAssigned = pctOf(srt.site_assigned, srt.site_count);
  const pctMaterialDispatch = pctOf(srt.material_dispatch, srt.site_count);
  const pctVerified = pctOf(srt.verify_approved, srt.complete || 1);
  const pctPay80 = pctOf(srt.inst_pay80_complete, srt.complete || 1);
  const pctPay20 = pctOf(srt.inst_pay20_complete, srt.complete || 1);

  const milestones = [
    { label: '1. Allocated Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
    { label: '2. Assigned Sites', v: srt.site_assigned, of: srt.site_count || 1, color: LIGHT_CYAN },
    { label: '3. Material Dispatched to Sites', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
    { label: '4. Equipment Installed & Live', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
    { label: '5. Field Verification Approved', v: srt.verify_approved, of: srt.complete || srt.site_count || 1, color: LIGHT_VIOLET },
    { label: '6. Installation Claims Raised', v: srt.claim_raised, of: srt.complete || srt.site_count || 1, color: LIGHT_PINK },
    { label: '7. Payment 80% Disbursed', v: srt.inst_pay80_complete, of: srt.complete || srt.site_count || 1, color: LIGHT_GREEN },
    { label: '8. Payment 20% Disbursed', v: srt.inst_pay20_complete, of: srt.complete || srt.site_count || 1, color: LIGHT_BLUE },
  ];

  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => (b.inst_complete || 0) - (a.inst_complete || 0)).slice(0, 15),
    [filteredDistricts]
  );

  const siteSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.site_count || 0) : undefined;
  const completeSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.inst_complete || 0) : undefined;
  const pendingSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.inst_pending || 0) : undefined;
  const verifySpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.verify_approved || 0) : undefined;

  const districtCols: ExportColumn<DistrictSummaryRow>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Allocated Sites', accessor: 'site_count' },
    { header: 'Assigned Sites', accessor: 'total_assigned' },
    { header: 'Material Dispatched', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installed Sites', accessor: 'inst_complete' },
    { header: 'Pending Sites', accessor: 'inst_pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Payment 80% Done', accessor: 'inst_pay80_complete' },
    { header: 'Payment 80% Pending', accessor: 'inst_pay80_pending' },
    { header: 'Payment 20% Done', accessor: 'inst_pay20_complete' },
    { header: 'Payment 20% Pending', accessor: 'inst_pay20_pending' },
  ], []);

  const vendorCols: ExportColumn<VendorSummaryRow>[] = useMemo(() => [
    { header: 'Vendor Name', accessor: 'name' },
    { header: 'Today Installed', accessor: 'today_install' },
    { header: 'Allocated Sites', accessor: 'site_count' },
    { header: 'Material Dispatched', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installed Sites', accessor: 'inst_complete' },
    { header: 'Pending Sites', accessor: 'inst_pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Payment 80% Done', accessor: 'inst_pay80_complete' },
    { header: 'Payment 80% Pending', accessor: 'inst_pay80_pending' },
    { header: 'Payment 20% Done', accessor: 'inst_pay20_complete' },
    { header: 'Payment 20% Pending', accessor: 'inst_pay20_pending' },
  ], []);

  const stamp = new Date().toISOString().slice(0, 10);
  const safeBase = config.key.replace(/[^a-z0-9]+/gi, '_');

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
      columns.map((c) => c.header),
      ...list.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c))).join('\t')),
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

  if (loading) {
    return (
      <div className="solar-erp-page">
        <style>{PAGE_CSS}</style>
        <PageHead title={config.title} subtitle={config.subtitle} breadcrumbs={config.breadcrumbs} />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* 1. Page Header */}
      <PageHead
        title={config.title}
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            {config.subtitle}
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={config.breadcrumbs}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: {config.stateLabel}
            </span>
            {config.quickLinks?.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className={`ax-btn ${q.tone === 'primary' ? 'ax-btn--primary' : 'ax-btn--secondary'} ax-btn--sm`}
                style={{ textDecoration: 'none' }}
              >
                {q.label}
              </Link>
            ))}
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadDashboardData()}>
              Refresh
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {!apiConnected && (
          <div
            className="ax-col--12"
            style={{
              padding: '10px 14px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              color: '#1e40af',
              borderRadius: 'var(--ax-radius-md, 8px)',
              fontSize: 'var(--ax-text-xs)',
            }}
          >
            <b>API Ready Mode:</b> Waiting for live backend response from <code>{config.apis.dashboard || config.apis.list}</code>
            {notice ? ` (${notice})` : ''}. Update URLs anytime in <code>Main_Portal_APIS</code>.
          </div>
        )}

        {/* 2. Operations Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label={`${config.title} Filters`}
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
                  <label htmlFor={`${config.key}-volume`} style={labelStyle}>Volume:</label>
                  <select
                    id={`${config.key}-volume`}
                    className="ax-input ax-input--sm"
                    style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px', width: 130 }}
                    value={selectedVolume}
                    onChange={(e) => setSelectedVolume(e.target.value)}
                  >
                    <option value="all">All Volumes ({volumeOptions.length})</option>
                    {volumeOptions.map((v) => <option key={v} value={v}>Volume {v}</option>)}
                  </select>
                </div>
              )}

              <div className="ax-cluster asw-filter-item">
                <label htmlFor={`${config.key}-district`} style={labelStyle}>District:</label>
                <select
                  id={`${config.key}-district`}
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
                <label htmlFor={`${config.key}-status`} style={labelStyle}>Status:</label>
                <select
                  id={`${config.key}-status`}
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Operations</option>
                  <option value="Complete">Installed Sites</option>
                  <option value="Pending">Pending Installation</option>
                  <option value="VerifyApproved">Verify Approved</option>
                  <option value="VerifyPending">Verification Pending</option>
                  <option value="VerifyReject">Verification Rejected</option>
                  <option value="MaterialDispatch">Material Dispatched</option>
                  <option value="MaterialPending">Material Pending</option>
                  <option value="Pay80Complete">Payment 80% Settled</option>
                  <option value="Pay20Complete">Payment 20% Settled</option>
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
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(srt.site_count)}</b> Total Sites across <b style={{ color: 'var(--ax-text-strong)' }}>{filteredDistricts.length}</b> {filteredDistricts.length === 1 ? 'District' : 'Districts'}
              </span>
            </div>
          </div>

          {/* Quick Filter Status Tabs */}
          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'wrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Filter:</span>
            {[
              { key: 'All', label: 'All Operations' },
              { key: 'Complete', label: 'Installed' },
              { key: 'Pending', label: 'Pending' },
              { key: 'VerifyApproved', label: 'Verify Approved' },
              { key: 'VerifyPending', label: 'In Audit' },
              { key: 'MaterialDispatch', label: 'Material Dispatched' },
              { key: 'Pay80Complete', label: 'Payment 80%' },
              { key: 'Pay20Complete', label: 'Payment 20%' },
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

        {/* 3. Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label={`${config.title} Overview`}>
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">{config.stateLabel} · {config.category}</p>
              <h2 className="ax-card__title">Welcome to {config.title}</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? (
                  <>
                    Execution overview for <b>{selectedDistrict}</b>: <b>{num(srt.site_count)} sites</b> allocated.
                    <b> {num(srt.complete)} ({pctComplete}%)</b> installed, with <b>{num(srt.verify_approved)}</b> verified approved, <b>{num(srt.claim_raised)}</b> claims raised, and <b>{num(srt.inst_pay80_complete)}</b> 80% payments settled.
                  </>
                ) : (
                  <>
                    {config.stateLabel} execution overview: <b>{num(srt.site_count)} sites</b> allocated across <b>{districtOptions.length} districts</b>.
                    <b> {num(srt.complete)} ({pctComplete}%)</b> installed, with <b>{num(srt.verify_approved)}</b> verified approved, <b>{num(srt.claim_raised)}</b> claims raised, and <b>{num(srt.inst_pay80_complete)}</b> 80% payments settled.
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
                  {selectedDistrict !== 'All' ? 'Active Filter Scope' : `${config.stateLabel} Scope`}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Allocated Sites</dt>
                <dd className="ax-num">{num(srt.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>Total Allocation</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Sites</dt>
                <dd className="ax-num">{num(srt.complete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Verify Approved</dt>
                <dd className="ax-num">{num(srt.verify_approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(srt.verify_pending)} In Audit</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4-6. State-Aware KPI Cards Grid */}
        {isKarnatakaSwp ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Karnataka SWP allocation" spark={siteSpark} onClick={() => openDrillDown('total', 'All Karnataka SWP Sites')} />
            <KpiCard icon={I_DOC} tone="cyan" label="Survey Done" value={num(srt.survey_done)} unit="Sites" sub={`${num(srt.survey_pending)} survey pending`} badge={`${pctOf(srt.survey_done, srt.site_count)}%`} onClick={() => openDrillDown('survey-done', 'Survey Done')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="NTP Done" value={num(srt.ntp_done)} unit="Sites" sub={`${num(srt.ntp_pending)} NTP pending`} badge={`${pctOf(srt.ntp_done, srt.site_count)}%`} onClick={() => openDrillDown('ntp-collect', 'NTP Collected')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="Site Accept" value={num(srt.feasible_yes)} unit="Sites" sub={`${num(srt.feasible_no)} rejected · ${num(srt.site_pending)} pending`} badge={`${pctOf(srt.feasible_yes, srt.site_count)}%`} onClick={() => openDrillDown('site-accept', 'Site Accepted')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} material pending`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Done')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub={`${num(srt.pending)} install pending`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />

            <KpiCard icon={I_BOLT} tone="violet" label="SCADA 7D Done" value={num(srt.scada_7days_done)} unit="Sites" sub={`${num(srt.scada_7days_pending)} 7D pending`} badge={`${pctOf(srt.scada_7days_done, srt.site_count)}%`} onClick={() => openDrillDown('scada7days-done', 'SCADA 7 Days Done')} />
            <KpiCard icon={I_BOLT} tone="pink" label="SCADA 90D Done" value={num(srt.scada_90days_done)} unit="Sites" sub={`${num(srt.scada_90days_pending)} 90D pending`} badge={`${pctOf(srt.scada_90days_done, srt.site_count)}%`} onClick={() => openDrillDown('scada90days-done', 'SCADA 90 Days Done')} />
            <KpiCard icon={I_DOC} tone="cyan" label="Docs Submitted" value={num(srt.inst_doc_complete)} unit="Sites" sub={`${num(srt.inst_doc_pending)} doc pending`} badge={`${pctOf(srt.inst_doc_complete, srt.site_count)}%`} onClick={() => openDrillDown('doc-submit', 'Documents Submitted')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="Invoice Done" value={num(srt.invoice_done)} unit="Sites" sub={`${num(srt.invoice_pending)} invoice pending`} badge={`${pctOf(srt.invoice_done, srt.site_count)}%`} onClick={() => openDrillDown('invoice-done', 'Invoice Done')} />
            <KpiCard icon={I_CREDIT} tone="violet" label="Pay 45 / 90 Done" value={num(srt.payment45_done + srt.inst_pay80_complete)} unit="Sites" sub={`45%: ${num(srt.payment45_done)} · 90%: ${num(srt.inst_pay80_complete)}`} onClick={() => openDrillDown('payment90-done', 'Payment 90% Done')} />
            <KpiCard icon={I_CREDIT} tone="amber" label="Pay 10% Done" value={num(srt.inst_pay20_complete)} unit="Sites" sub={`${num(srt.inst_pay20_pending)} 10% pending`} onClick={() => openDrillDown('payment10-done', 'Payment 10% Done')} />
          </>
        ) : isArunachalShl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Arunachal SHL allocation" onClick={() => openDrillDown('total', 'All Arunachal SHL Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="WO Done" value={num(srt.wo_status_done)} unit="Sites" sub={`${num(srt.wo_status_pending)} WO pending`} badge={`${pctOf(srt.wo_status_done, srt.site_count)}%`} onClick={() => openDrillDown('wo-done', 'Work Order Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="WO Pending" value={num(srt.wo_status_pending)} unit="Sites" sub="Work order awaiting issue" onClick={() => openDrillDown('wo-pending', 'Work Order Pending')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} material pending`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Done')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub="Material dispatch pending" onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub="SHL installation complete" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />

            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(srt.pending)} unit="Sites" sub="Installation awaiting" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('installation-pending', 'Installation Pending')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="Inspection Done" value={num(srt.inspection_done)} unit="Sites" sub="Final inspection complete" badge={`${pctOf(srt.inspection_done, srt.site_count)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />
            <KpiCard icon={I_X} tone="red" label="Inspection Pending" value={num(srt.inspection_pending)} unit="Sites" sub="Awaiting QA inspection" onClick={() => openDrillDown('inspection-pending', 'Inspection Pending')} />
            <KpiCard icon={I_AWARD} tone="pink" label="Phase / Districts" value={num(phasewise.length || districtOptions.length)} unit="Active" sub={`${districtOptions.length} Districts tracked`} onClick={() => openDrillDown('total', 'All Sites')} />
          </>
        ) : isPunjabSsl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Punjab SSL allocation" onClick={() => openDrillDown('total', 'All Punjab SSL Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="WO Done" value={num(srt.wo_status_done)} unit="Sites" sub={`${num(srt.wo_status_pending)} WO pending`} badge={`${pctOf(srt.wo_status_done, srt.site_count)}%`} onClick={() => openDrillDown('wo-done', 'Work Order Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="WO Pending" value={num(srt.wo_status_pending)} unit="Sites" sub="Work order awaiting issue" onClick={() => openDrillDown('wo-pending', 'Work Order Pending')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} material pending`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Done')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub="Material dispatch pending" onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_BOLT} tone="violet" label="Pole Done" value={num(srt.pole_status_done)} unit="Sites" sub={`${num(srt.pole_status_pending)} pole pending`} badge={`${pctOf(srt.pole_status_done, srt.site_count)}%`} onClick={() => openDrillDown('pole-done', 'Pole Done')} />

            <KpiCard icon={I_CLOCK} tone="amber" label="Pole Pending" value={num(srt.pole_status_pending)} unit="Sites" sub="Pole erection pending" onClick={() => openDrillDown('pole-pending', 'Pole Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub="SSL installation complete" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(srt.pending)} unit="Sites" sub="Installation awaiting" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('installation-pending', 'Installation Pending')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="Inspection Done" value={num(srt.inspection_done)} unit="Sites" sub="Final inspection complete" badge={`${pctOf(srt.inspection_done, srt.site_count)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />
            <KpiCard icon={I_X} tone="red" label="Inspection Pending" value={num(srt.inspection_pending)} unit="Sites" sub="Awaiting QA inspection" onClick={() => openDrillDown('inspection-pending', 'Inspection Pending')} />
            <KpiCard icon={I_AWARD} tone="pink" label="Phase / Volumes" value={num(phasewise.length || volumeOptions.length)} unit="Active" sub={`${districtOptions.length} Districts tracked`} onClick={() => openDrillDown('total', 'All Sites')} />
          </>
        ) : isAssamSwp ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Assam SWP sites" spark={siteSpark} onClick={() => openDrillDown('total', 'All Assam SWP Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="WO Done" value={num(srt.wo_status_done)} unit="Sites" sub={`${num(srt.wo_status_pending)} WO pending`} badge={`${pctOf(srt.wo_status_done, srt.site_count)}%`} onClick={() => openDrillDown('wo-done', 'Work Order Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="WO Pending" value={num(srt.wo_status_pending)} unit="Sites" sub="Work order pending" onClick={() => openDrillDown('wo-pending', 'Work Order Pending')} />
            <KpiCard icon={I_DOC} tone="cyan" label="Survey Done" value={num(srt.survey_done)} unit="Sites" sub={`${num(srt.survey_pending)} survey pending`} badge={`${pctOf(srt.survey_done, srt.site_count)}%`} onClick={() => openDrillDown('survey-done', 'Survey Done')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="Feasible Yes" value={num(srt.feasible_yes)} unit="Sites" sub={`${num(srt.feasible_no)} non-feasible`} badge={`${pctOf(srt.feasible_yes, srt.site_count)}%`} onClick={() => openDrillDown('feasible-yes', 'Feasible Sites')} />
            <KpiCard icon={I_X} tone="red" label="Feasible No" value={num(srt.feasible_no)} unit="Sites" sub="Non-feasible sites" onClick={() => openDrillDown('feasible-no', 'Non-Feasible Sites')} />

            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} pending`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Supply Done')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub="Material supply awaiting" onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub="SWP pump installed" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installed', 'Installed Sites')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Not Installed" value={num(srt.pending)} unit="Sites" sub="Installation pending" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('not-installed', 'Not Installed')} />
            <KpiCard icon={I_DOC} tone="violet" label="Docs Done" value={num(srt.inst_doc_complete)} unit="Sites" sub={`${num(srt.inst_doc_pending)} doc pending`} onClick={() => openDrillDown('doc-done', 'Documents Done')} />
            <KpiCard icon={I_AWARD} tone="cyan" label="JCR Done" value={num(srt.jcr_done)} unit="Sites" sub={`${num(srt.jcr_pending)} JCR pending`} onClick={() => openDrillDown('jcr-done', 'JCR Done')} />

            <KpiCard icon={I_BOLT} tone="pink" label="SCADA Done" value={num(srt.scada_done)} unit="Sites" sub={`${num(srt.scada_pending)} SCADA pending`} badge={`${pctOf(srt.scada_done, srt.site_count)}%`} onClick={() => openDrillDown('scada-done', 'SCADA Uploaded')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Pay 90% Done" value={num(srt.inst_pay80_complete)} unit="Sites" sub={`${num(srt.inst_pay80_pending)} 90% pending`} badge={`${pctOf(srt.inst_pay80_complete, srt.site_count)}%`} onClick={() => openDrillDown('pay90-done', '90% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Pay 90% Pending" value={num(srt.inst_pay80_pending)} unit="Sites" sub="90% tranche pending" onClick={() => openDrillDown('pay90-pending', '90% Payment Pending')} />
            <KpiCard icon={I_CREDIT} tone="violet" label="Pay 10% Done" value={num(srt.inst_pay20_complete)} unit="Sites" sub={`${num(srt.inst_pay20_pending)} 10% pending`} badge={`${pctOf(srt.inst_pay20_complete, srt.site_count)}%`} onClick={() => openDrillDown('pay10-done', '10% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Pay 10% Pending" value={num(srt.inst_pay20_pending)} unit="Sites" sub="10% tranche pending" onClick={() => openDrillDown('pay10-pending', '10% Payment Pending')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Docs Pending" value={num(srt.inst_doc_pending)} unit="Sites" sub="Documentation awaiting" onClick={() => openDrillDown('doc-pending', 'Documents Pending')} />
          </>
        ) : (
          <>
            {/* 4. KPI SECTION 1: SITE ALLOCATION & LOGISTICS */}
            <KpiCard icon={I_PIN} tone="accent" label="Total Allocated Sites" value={num(srt.site_count)} unit="Sites" sub="Total allocated sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total Allocated Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Assigned Sites" value={num(srt.site_assigned)} unit="Sites" sub="Assigned to field vendors" badge={`${pctAssigned}%`} onClick={() => openDrillDown('site-assigned', 'Assigned Sites')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Unassigned Sites" value={num(srt.site_not_assigned)} unit="Sites" sub="Pending vendor allocation" badge={`${pctOf(srt.site_not_assigned, srt.site_count)}%`} onClick={() => openDrillDown('site-not-assigned', 'Unassigned Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Dispatched" value={num(srt.material_dispatch)} unit="Sites" sub="Solar equipment dispatched" badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-dispatch', 'Material Dispatched')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub="Dispatch awaiting release" badge={`${pctOf(srt.material_pending, srt.site_count)}%`} onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_BOLT} tone="pink" label="Today's Installed" value={num(totalTodayInstall)} unit="Sites" sub="Installations logged today" onClick={() => openDrillDown('complete', "Today's Installations")} />

            {/* 5. KPI SECTION 2: INSTALLATION & AUDIT */}
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub="Solar equipment mounted" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('complete', 'Completed Installations')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Pending Installation" value={num(srt.pending)} unit="Sites" sub="Awaiting field execution" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('pending', 'Pending Installations')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="Verify Approved" value={num(srt.verify_approved)} unit="Sites" sub={`${num(srt.verify_pending)} audit in progress`} badge={`${pctVerified}%`} spark={verifySpark} onClick={() => openDrillDown('verify-approved', 'Verified Approved')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Verification Pending" value={num(srt.verify_pending)} unit="Sites" sub="Field audit pending review" onClick={() => openDrillDown('verify-pending', 'Verification Pending')} />
            <KpiCard icon={I_X} tone="red" label="Verification Rejected" value={num(srt.verify_reject)} unit="Sites" sub="Requires vendor rework" onClick={() => openDrillDown('verify-reject', 'Verification Rejected')} />
            <KpiCard icon={I_DOC} tone="violet" label="Documents Complete" value={num(srt.inst_doc_complete)} unit="Sites" sub={`${num(srt.inst_doc_pending)} doc pending`} onClick={() => openDrillDown('inst-doc-complete', 'Documents Complete')} />

            {/* 6. KPI SECTION 3: CLAIMS & 80/20 PAYMENTS */}
            <KpiCard icon={I_AWARD} tone="accent" label="Claims Applicable" value={num(srt.claim_applicable)} unit="Sites" sub="Eligible for claim raising" onClick={() => openDrillDown('claim-applicable', 'Claims Applicable')} />
            <KpiCard icon={I_DOC} tone="pink" label="Claims Raised" value={num(srt.claim_raised)} unit="Sites" sub="Invoices submitted by vendors" onClick={() => openDrillDown('claim-raised', 'Claims Raised')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Payment 80% Settled" value={num(srt.inst_pay80_complete)} unit="Sites" sub={`${num(srt.inst_pay80_pending)} 80% pending`} badge={`${pctPay80}%`} onClick={() => openDrillDown('inst-pay80-complete', 'Payment 80% Settled')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Payment 80% Pending" value={num(srt.inst_pay80_pending)} unit="Sites" sub="80% tranche in clearance" onClick={() => openDrillDown('inst-pay80-pending', 'Payment 80% Pending')} />
            <KpiCard icon={I_CREDIT} tone="violet" label="Payment 20% Settled" value={num(srt.inst_pay20_complete)} unit="Sites" sub={`${num(srt.inst_pay20_pending)} 20% pending`} badge={`${pctPay20}%`} onClick={() => openDrillDown('inst-pay20-complete', 'Payment 20% Settled')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Payment 20% Pending" value={num(srt.inst_pay20_pending)} unit="Sites" sub="20% tranche in clearance" onClick={() => openDrillDown('inst-pay20-pending', 'Payment 20% Pending')} />
          </>
        )}

        {/* 7. State Operations Executive Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="State Operations Overview">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>State Operations</span>
              <h3 className="ax-card__title">{config.stateLabel} · {config.title}</h3>
              <p className="ax-card__subtitle">{num(srt.complete)} installations across {districtOptions.length} districts in {config.stateLabel}</p>
            </div>
            {(config.viewRoute || config.quickLinks?.[0]?.to) && (
              <Link to={config.viewRoute || config.quickLinks![0].to} className="ax-btn ax-btn--sm ax-btn--primary" style={{ textDecoration: 'none' }}>
                View Installation Register →
              </Link>
            )}
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed & Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {num(srt.complete)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctComplete}%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {num(srt.pending)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctPending}%)</span>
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
              <b>Verification & Compliance:</b> {num(srt.verify_approved)} sites approved by auditor ({pctVerified}%) · {num(srt.claim_raised)} claims raised · {num(srt.inst_pay80_complete)} 80% payments and {num(srt.inst_pay20_complete)} 20% payments settled.
            </div>
          </div>
        </section>

        {/* 8. Charts: District Wise Installations + Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Installations</h2>
              <p className="ax-card__subtitle">{num(srt.complete)} installed of {num(srt.site_count)} allocated across {districtOptions.length} districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {[
                  { l: 'Installed Sites', c: LIGHT_GREEN },
                  { l: 'Allocated Sites', c: LIGHT_BLUE },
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
            {chartDistricts.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`dist-chart-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.inst_complete}-${d.site_count}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="District-wise installation comparison"
                  series={[
                    { name: 'Installed Sites', data: chartDistricts.map((d) => d.inst_complete || 0) },
                    { name: 'Allocated Sites', data: chartDistricts.map((d) => d.site_count || 0) },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '35%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                    yaxis: { title: { text: 'Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const dist = chartDistricts[opts?.dataPointIndex]?.district;
                          if (dist) openDrillDown('complete', 'Completed Installations', dist);
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>No district data returned by server.</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Installation status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">Status Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(srt.site_count)} Sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${srt.complete}-${srt.pending}-${srt.verify_reject}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Installed, pending and rejected distribution"
                series={[srt.complete, srt.pending, srt.verify_reject]}
                apex={{
                  labels: ['Installed', 'Pending', 'Rework Required'],
                  colors: [LIGHT_GREEN, LIGHT_AMBER, LIGHT_RED],
                  stroke: { width: 0 },
                  chart: {
                    events: {
                      dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                        const labels = ['complete', 'pending', 'verify-reject'];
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
                          total: { show: true, label: 'Sites', formatter: () => num(srt.site_count) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Installed', sub: 'Completed sites', v: srt.complete, p: pctComplete, color: LIGHT_GREEN, key: 'complete' },
                { label: 'Pending', sub: 'Awaiting execution', v: srt.pending, p: pctPending, color: LIGHT_AMBER, key: 'pending' },
                { label: 'Rework Required', sub: 'Audit rejected', v: srt.verify_reject, p: pctOf(srt.verify_reject, srt.site_count), color: LIGHT_RED, key: 'verify-reject' },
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

        {/* 9. Monthly Installation Throughput + Milestones */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Monthly installation throughput">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Monthly Execution</span>
              <h2 className="ax-card__title">Monthly Installation Trend</h2>
              <p className="ax-card__subtitle">Installation pace and throughput across chronological timeline</p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
                {monthlyInstallations.length} Months Tracked
              </span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyInstallations.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`monthly-${chartH}-${monthlyInstallations.map((m) => `${m.month_year}-${m.monthly_installations}`).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  ariaLabel="Monthly installations area chart"
                  series={[{ name: 'Monthly Installed Sites', data: monthlyInstallations.map((m) => m.monthly_installations || 0) }]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    stroke: { curve: 'smooth', width: 2 },
                    fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 90, 100] } },
                    markers: { size: 4, strokeWidth: 0, hover: { size: 6 } },
                    xaxis: { categories: monthlyInstallations.map((m) => m.month_year), labels: { style: { fontSize: '11px' } } },
                    yaxis: { title: { text: 'Installed (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.4 }}>
                  <path d="M3 3v18h18" />
                  <path d="m19 9-5 5-4-4-3 3" />
                </svg>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>No monthly installation timeline data returned by server.</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Workflow Milestones">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">Execution Milestones</h2>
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

        {/* 10. District Wise Detailed Table */}
        <section className="ax-card ax-col--12" role="region" aria-label="District wise summary table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
              <p className="ax-card__subtitle">Allocated, assigned, dispatched, installed, verification & payment metrics per district</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search district…" ariaLabel="Search districts" />
                <TableExportToolbar
                  onCopy={() => { void copyToClipboard(tableDistricts, districtCols); }}
                  onExportCSV={() => exportToCSV(tableDistricts, districtCols, `${safeBase}_Districts_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableDistricts, districtCols, `${safeBase}_Districts_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableDistricts, districtCols, `${config.title} — District Summary`)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Allocated</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Dispatched</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Mat. Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 80% Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 80% Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 20% Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 20% Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d) => (
                  <tr
                    key={d.district}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDrillDown(completeStatusKey, 'District Installations', d.district)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown(completeStatusKey, 'District Installations', d.district); } }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{d.district}</b></td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', 'Allocated Sites', d.district); }}>{num(d.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(isPunjabSsl || isAssamSwp || isArunachalShl ? 'wo-done' : isKarnatakaSwp ? 'ntp-collect' : 'site-assigned', isKarnatakaSwp ? 'NTP Done' : 'Assigned / WO Done', d.district); }}>{num(d.total_assigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? 'material-done' : 'material-dispatch', 'Material Done', d.district); }}>{num(d.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', 'Material Pending', d.district); }}>{num(d.material_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(completeStatusKey, 'Installed Sites', d.district); }}>{num(d.inst_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pendingStatusKey, 'Pending Sites', d.district); }}>{num(d.inst_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyApprovedKey, 'Verify / Inspection Done', d.district); }}>{num(d.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyPendingKey, 'Verify / Inspection Pending', d.district); }}>{num(d.verify_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80DoneKey, isPunjabSsl ? 'Pole Done' : 'Pay Settled', d.district); }}>{num(d.inst_pay80_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80PendKey, isPunjabSsl ? 'Pole Pending' : 'Pay Pending', d.district); }}>{num(d.inst_pay80_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20DoneKey, 'Pay 20% / SCADA Done', d.district); }}>{num(d.inst_pay20_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20PendKey, 'Pay 20% / SCADA Pending', d.district); }}>{num(d.inst_pay20_pending)}</td>
                  </tr>
                ))}
                {pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={13} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({filteredDistricts.length} Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(srt.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)' }}>{num(srt.site_assigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(srt.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.material_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(srt.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.verify_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.inst_pay80_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inst_pay80_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(srt.inst_pay20_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inst_pay20_pending)}</td>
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
                pageSizeOptions={[10, 25, 50, 100, 200]}
              />
            </div>
          </div>
        </section>

        {/* 11. Vendor-Wise Detailed Analytics Table */}
        <section className="ax-card ax-col--12" role="region" aria-label="Vendor wise performance table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Field Partner Analytics</span>
              <h2 className="ax-card__title">Vendor-Wise Installation & Payment Breakdown ({vendorswise.length} Partners)</h2>
              <p className="ax-card__subtitle">Field partner throughput, material dispatch, verification and payment clearance</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={vendorTableQuery} onChange={setVendorTableQuery} placeholder="Search vendor name…" ariaLabel="Search vendors" />
                <TableExportToolbar
                  onCopy={() => { void copyToClipboard(tableVendors, vendorCols); }}
                  onExportCSV={() => exportToCSV(tableVendors, vendorCols, `${safeBase}_Vendors_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableVendors, vendorCols, `${safeBase}_Vendors_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableVendors, vendorCols, `${config.title} — Vendor Breakdown`)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Vendor Name</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Today Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Allocated Sites</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Dispatched</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Mat. Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 80% Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 80% Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 20% Done</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay 20% Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v) => (
                  <tr
                    key={String(v.inst_vendor)}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDrillDown(completeStatusKey, `Vendor: ${v.name}`, undefined, 'vendor', String(v.inst_vendor || v.name))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openDrillDown(completeStatusKey, `Vendor: ${v.name}`, undefined, 'vendor', String(v.inst_vendor || v.name));
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{v.name}</b></td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }}>{num(v.today_install)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{num(v.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }}>{num(v.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(v.material_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }}>{num(v.inst_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(v.inst_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }}>{num(v.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(v.verify_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }}>{num(v.inst_pay80_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(v.inst_pay80_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }}>{num(v.inst_pay20_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(v.inst_pay20_pending)}</td>
                  </tr>
                ))}
                {pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={13} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendors match the search criteria.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({vendorswise.length} Vendors)</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(totalTodayInstall)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(vendorswise.reduce((a, v) => a + v.site_count, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(vendorswise.reduce((a, v) => a + v.material_dispatch, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.material_pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(vendorswise.reduce((a, v) => a + v.inst_complete, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(vendorswise.reduce((a, v) => a + v.verify_approved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.verify_pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_complete, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay20_complete, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay20_pending, 0))}</td>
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

        {/* 12. Phase-Wise Breakdown Table (returned by Punjab SSL & Assam SWP APIs) */}
        {phasewise.length > 0 && (
          <section className="ax-card ax-col--12" role="region" aria-label="Phase wise summary table">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Phase Analytics</span>
                <h2 className="ax-card__title">Phase-Wise Breakdown ({phasewise.length} Phases)</h2>
                <p className="ax-card__subtitle">Click any phase row or count to view filtered records</p>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover">
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Phase</th>
                    <th className="ax-table__th ax-table__th--num">Total Sites</th>
                    <th className="ax-table__th ax-table__th--num">Material Done</th>
                    <th className="ax-table__th ax-table__th--num">Material Pending</th>
                    <th className="ax-table__th ax-table__th--num">Installed</th>
                    <th className="ax-table__th ax-table__th--num">Pending</th>
                    <th className="ax-table__th ax-table__th--num">Verified / JCR</th>
                  </tr>
                </thead>
                <tbody>
                  {phasewise.map((p) => (
                    <tr
                      key={p.phase}
                      className="ax-table__row"
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrillDown(completeStatusKey, `Phase ${p.phase}`, undefined, 'phase', p.phase)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{p.phase}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Phase ${p.phase}`, undefined, 'phase', p.phase); }}>{num(p.site_count)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }}>{num(p.material_dispatch)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(p.material_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }}>{num(p.inst_complete)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }}>{num(p.inst_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }}>{num(p.verify_approved)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <footer style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--ax-border, #e2e8f0)', textAlign: 'center', color: 'var(--ax-text-muted)', fontSize: 13 }}>
        Copyright © ETS NETWORKS. All rights reserved.
      </footer>
    </div>
  );
}

export default MainPortalDashboardTemplate;
