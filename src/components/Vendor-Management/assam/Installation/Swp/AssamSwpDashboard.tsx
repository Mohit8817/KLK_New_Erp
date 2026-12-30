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
  assamAdminService,
  normalizeAssamDashboardStatus,
  type AssamSwpDashboardResponse,
  type DistrictWiseDetail,
  type DistrictMonthItem,
  type DistrictInstallItem,
  type VendorItem,
} from '../../assam-services';

// Code-split ApexCharts so Assam SWP Dashboard shell renders instantly
const ApexChart = lazy(() => import('../../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

// Palette constants matching DLE & Solar ERP design language
const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

const num = (x: number | string | undefined | null) => {
  const n = Number(x);
  return isNaN(n) ? '0' : n.toLocaleString('en-IN');
};

const pctOf = (a: number | string | undefined | null, b: number | string | undefined | null) => {
  const numA = Number(a) || 0;
  const numB = Number(b) || 0;
  return numB ? Math.round((numA / numB) * 1000) / 10 : 0;
};

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Responsive chart height hook matching DleDashboard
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

/* --------- Responsive page CSS (Exact DLE Dashboard & Solar ERP reference, all columns scrollable) --------- */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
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

  /* ----- Card header (desktop): prioritize title width, condense actions ----- */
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
  .solar-erp-page .ax-table { min-width: 900px; }
  .solar-erp-page .ax-welcome__lede { max-width: 860px; }

  /* Filter bar matching DleDashboard */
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

  /* ----- Tablet (<=1100px) ----- */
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

  /* ----- Mobile (<=760px): Stack and full width ----- */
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
    .solar-erp-page .ax-grid--2 {
      grid-template-columns: 1fr !important;
    }
    .solar-erp-page .asw-filter-item { width: 100%; justify-content: space-between; }
    .solar-erp-page .asw-filter-item select { flex: 1; width: auto; max-width: 100%; }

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

  /* ----- Small phones (<=490px) ----- */
  @media (max-width: 490px) {
    .solar-erp-page .ax-welcome__stats {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
  }
  @media (max-width: 350px) {
    .solar-erp-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
  }
`;

/* --------- SVG Icons matching DLE & Solar ERP design language --------- */
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_X = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></>);
const I_SHIELD = svg(<><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" /></>);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></>);
const I_CREDIT = svg(<><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="7" y1="15" x2="7.01" y2="15" /><line x1="11" y1="15" x2="13" y2="15" /></>);
const I_USER = svg(<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);

/* --------- KPI card Component matching DLE Dashboard --------- */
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

export interface VendorWiseRow {
  inst_vendor: number | string;
  site_count: number;
  complete: number;
  pending: number;
  verify_pending: number;
  verify_approved: number;
  verify_reject: number;
  doc_approved: number;
  doc_pending: number;
  doc_reject: number;
  inst_claim_raised: number;
  inst_claim_approved: number;
  inst_claim_reject: number;
  inst_pay_complete: number;
  inst_pay_partially: number;
  inst_pay_pending: number;
  [key: string]: any;
}

export function AssamSwpDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<AssamSwpDashboardResponse | any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  // Vendor metadata mapping
  const [vendorsList, setVendorsList] = useState<VendorItem[]>([]);

  // Filter states
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [vendorQuery, setVendorQuery] = useState<string>('');

  // Chart heights
  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  // 1. Load Dashboard Data (API 14) + Vendor Master Map
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [res, formRes] = await Promise.allSettled([
        assamAdminService.getDashboard(),
        assamAdminService.getAssignFormData(),
      ]);

      if (res.status === 'fulfilled') {
        setData(res.value);
        setUpdatedAt(new Date());
      } else {
        throw res.reason;
      }

      if (formRes.status === 'fulfilled' && Array.isArray(formRes.value?.vendors)) {
        setVendorsList(formRes.value.vendors);
      }
    } catch (err: any) {
      console.error('Assam Dashboard fetch error:', err);
      setApiError(err?.message || 'Failed to fetch dynamic dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Vendor Lookup Map
  const vendorMap = useMemo(() => {
    const map = new Map<string, string>();
    vendorsList.forEach((v) => {
      map.set(String(v.id), v.name);
    });
    return map;
  }, [vendorsList]);

  const getVendorName = useCallback(
    (vendorId: string | number) => {
      const key = String(vendorId ?? '');
      return vendorMap.get(key) || `Vendor #${key}`;
    },
    [vendorMap]
  );

  // -- Status Drill-down Navigation --
  const openDrillDown = (statusKey: string, _label?: string, district?: string, vendor?: string | number) => {
    const normalizedStatus = normalizeAssamDashboardStatus(statusKey);
    const targetDistrict = district && district !== 'All' ? district : (selectedDistrict !== 'All' ? selectedDistrict : undefined);
    const params = new URLSearchParams();
    params.set('status', normalizedStatus);
    if (targetDistrict) {
      params.set('district', targetDistrict);
    }
    if (vendor) {
      params.set('vendor', String(vendor));
    }
    navigate(`/vendor-management/assam/swp/status-view?${params.toString()}`);
  };

  const districtwise: DistrictWiseDetail[] = useMemo(() => data?.districtwise || [], [data]);
  const vendorwises: VendorWiseRow[] = useMemo(
    () => (data?.vendorwises || data?.vendorswise || data?.vendorwise || []) as VendorWiseRow[],
    [data]
  );
  const districtInstall: DistrictInstallItem[] = useMemo(() => data?.district_install || [], [data]);
  const monthlyInstallations: DistrictMonthItem[] = useMemo(() => {
    const raw = data?.district_installation_month || data?.monthly_installations || [];
    // Sort chronological (oldest to newest) for a clean trend chart
    return [...raw].sort((a, b) => (a.month_year || '').localeCompare(b.month_year || ''));
  }, [data]);

  // District options for filter
  const districtOptions = useMemo(
    () => [...new Set(districtwise.map((d) => d.district).filter(Boolean))].sort(),
    [districtwise]
  );

  // Filtered district rows based on selectedDistrict and selectedStatus
  const filteredDistricts = useMemo(() => {
    return districtwise.filter((d) => {
      const matchDistrict = selectedDistrict === 'All' || d.district.toLowerCase() === selectedDistrict.toLowerCase();
      let matchStatus = true;
      if (selectedStatus === 'Complete') matchStatus = (d.complete || 0) > 0;
      else if (selectedStatus === 'Pending') matchStatus = (d.pending || 0) > 0;
      else if (selectedStatus === 'Assigned') matchStatus = (Number(d.assigned) || 0) > 0;
      else if (selectedStatus === 'NotAssigned') matchStatus = (Number(d.not_assigned) || 0) > 0;
      else if (selectedStatus === 'VerifyApproved') matchStatus = (d.verify_approved || 0) > 0;
      else if (selectedStatus === 'VerifyPending') matchStatus = (d.verify_pending || 0) > 0;
      else if (selectedStatus === 'VerifyReject') matchStatus = (d.verify_reject || 0) > 0;
      else if (selectedStatus === 'DocApproved') matchStatus = (d.doc_approved || 0) > 0;
      else if (selectedStatus === 'DocPending') matchStatus = (d.doc_pending || 0) > 0;
      else if (selectedStatus === 'DocReject') matchStatus = (d.doc_reject || 0) > 0;
      else if (selectedStatus === 'ClaimRaised') matchStatus = (d.inst_claim_raised || 0) > 0;
      else if (selectedStatus === 'ClaimApproved') matchStatus = (d.inst_claim_approved || 0) > 0;
      else if (selectedStatus === 'PayComplete') matchStatus = (d.inst_pay_complete || 0) > 0;
      else if (selectedStatus === 'PayPending') matchStatus = (d.inst_pay_pending || 0) > 0;
      else if (selectedStatus === 'PayPartially') matchStatus = (d.inst_pay_partially || 0) > 0;
      return matchDistrict && matchStatus;
    });
  }, [districtwise, selectedDistrict, selectedStatus]);

  const rawSwp = useMemo(() => data?.swp || {
    site_count: 0,
    assigned: 0,
    not_assigned: 0,
    complete: 0,
    pending: 0,
    verify_pending: 0,
    verify_approved: 0,
    verify_reject: 0,
    doc_approved: 0,
    doc_pending: 0,
    doc_reject: 0,
    inst_claim_raised: 0,
    inst_claim_approved: 0,
    inst_claim_reject: 0,
    inst_pay_complete: 0,
    inst_pay_partially: 0,
    inst_pay_pending: 0,
  }, [data]);

  // Dynamic swp metrics: aggregates from filteredDistricts when any filter is selected
  const swp = useMemo(() => {
    if (selectedDistrict === 'All' && selectedStatus === 'All') {
      return rawSwp;
    }
    if (filteredDistricts.length === 0) {
      return {
        site_count: 0,
        assigned: 0,
        not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        doc_approved: 0,
        doc_pending: 0,
        doc_reject: 0,
        inst_claim_raised: 0,
        inst_claim_approved: 0,
        inst_claim_reject: 0,
        inst_pay_complete: 0,
        inst_pay_partially: 0,
        inst_pay_pending: 0,
      };
    }
    return filteredDistricts.reduce(
      (acc, d) => ({
        site_count: acc.site_count + (Number(d.site_count) || 0),
        assigned: acc.assigned + (Number(d.assigned) || 0),
        not_assigned: acc.not_assigned + (Number(d.not_assigned) || 0),
        complete: acc.complete + (Number(d.complete) || 0),
        pending: acc.pending + (Number(d.pending) || 0),
        verify_pending: acc.verify_pending + (Number(d.verify_pending) || 0),
        verify_approved: acc.verify_approved + (Number(d.verify_approved) || 0),
        verify_reject: acc.verify_reject + (Number(d.verify_reject) || 0),
        doc_approved: acc.doc_approved + (Number(d.doc_approved) || 0),
        doc_pending: acc.doc_pending + (Number(d.doc_pending) || 0),
        doc_reject: acc.doc_reject + (Number(d.doc_reject) || 0),
        inst_claim_raised: acc.inst_claim_raised + (Number(d.inst_claim_raised) || 0),
        inst_claim_approved: acc.inst_claim_approved + (Number(d.inst_claim_approved) || 0),
        inst_claim_reject: acc.inst_claim_reject + (Number(d.inst_claim_reject) || 0),
        inst_pay_complete: acc.inst_pay_complete + (Number(d.inst_pay_complete) || 0),
        inst_pay_partially: acc.inst_pay_partially + (Number(d.inst_pay_partially) || 0),
        inst_pay_pending: acc.inst_pay_pending + (Number(d.inst_pay_pending) || 0),
      }),
      {
        site_count: 0,
        assigned: 0,
        not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        doc_approved: 0,
        doc_pending: 0,
        doc_reject: 0,
        inst_claim_raised: 0,
        inst_claim_approved: 0,
        inst_claim_reject: 0,
        inst_pay_complete: 0,
        inst_pay_partially: 0,
        inst_pay_pending: 0,
      }
    );
  }, [rawSwp, filteredDistricts, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All';

  // Table search & pagination for Districts
  const deferredDistrictQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredDistrictQuery.trim().toLowerCase();
    return filteredDistricts.filter(
      (d) => !q || d.district.toLowerCase().includes(q)
    );
  }, [filteredDistricts, deferredDistrictQuery]);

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

  // Table search & pagination for Vendors
  const deferredVendorQuery = useDeferredValue(vendorQuery);
  const tableVendors = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    return vendorwises.filter((v) => {
      if (!q) return true;
      const vName = getVendorName(v.inst_vendor).toLowerCase();
      const vId = String(v.inst_vendor || '').toLowerCase();
      return vName.includes(q) || vId.includes(q);
    });
  }, [vendorwises, deferredVendorQuery, getVendorName]);

  const {
    paginatedData: pagedVendors,
    currentPage: currentVendorPage,
    pageSize: vendorPageSize,
    totalItems: totalVendorItems,
    setPage: setVendorPage,
    setPageSize: setVendorPageSize,
  } = usePagination({ data: tableVendors, initialPageSize: 15 });

  useEffect(() => {
    setVendorPage(1);
  }, [vendorQuery, setVendorPage]);

  // Percentages & Rates matching user specification exactly
  const pctComplete = pctOf(swp.complete, swp.site_count);
  const pctPending = pctOf(swp.pending, swp.site_count);
  const pctVerified = pctOf(swp.verify_approved, swp.complete || 1);
  const pctDocApproved = pctOf(swp.doc_approved, swp.complete || 1);
  const pctPaid = pctOf(swp.inst_pay_complete, swp.complete || 1);

  // Milestones list matching DLE Dashboard
  const milestones = [
    { label: '1. Allocated Solar Pump Sites', v: swp.site_count, of: swp.site_count || 1, color: LIGHT_BLUE },
    { label: '2. Equipment Installed & Photos', v: swp.complete, of: swp.site_count || 1, color: LIGHT_GREEN },
    { label: '3. Field Verification Approved', v: swp.verify_approved, of: swp.complete || swp.site_count || 1, color: LIGHT_CYAN },
    { label: '4. Compliance Documents Approved', v: swp.doc_approved, of: swp.complete || swp.site_count || 1, color: LIGHT_VIOLET },
    { label: '5. Payment Disbursement Settled', v: swp.inst_pay_complete, of: swp.complete || swp.site_count || 1, color: LIGHT_AMBER },
  ];

  // Top districts for bar chart matching filters
  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => (Number(b.complete) || 0) - (Number(a.complete) || 0)).slice(0, 15),
    [filteredDistricts]
  );

  // Sparklines datasets derived ONLY from real filtered data
  const siteSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.site_count || 0) : undefined;
  const completeSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.complete || 0) : undefined;
  const pendingSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.pending || 0) : undefined;
  const verifySpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.verify_approved || 0) : undefined;

  const docClearedSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => pctOf(d.doc_approved, d.complete || 1)) : undefined;
  const claimSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => pctOf(d.inst_pay_complete, d.complete || 1)) : undefined;

  // Export Columns definition for District Table (All response fields)
  const districtCols: ExportColumn<DistrictWiseDetail>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Allocated Sites', accessor: 'site_count' },
    { header: 'Assigned Sites', accessor: (d) => d.assigned ?? 0 },
    { header: 'Not Assigned', accessor: (d) => d.not_assigned ?? 0 },
    { header: 'Installed Sites', accessor: 'complete' },
    { header: 'Pending Sites', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Verify Rejected', accessor: 'verify_reject' },
    { header: 'Doc Approved', accessor: 'doc_approved' },
    { header: 'Doc Pending', accessor: 'doc_pending' },
    { header: 'Doc Rejected', accessor: 'doc_reject' },
    { header: 'Claims Raised', accessor: 'inst_claim_raised' },
    { header: 'Claims Approved', accessor: 'inst_claim_approved' },
    { header: 'Payment Settled', accessor: 'inst_pay_complete' },
    { header: 'Partially Paid', accessor: 'inst_pay_partially' },
    { header: 'Payment Pending', accessor: 'inst_pay_pending' },
  ], []);

  // Export Columns definition for Vendor Performance Table
  const vendorCols: ExportColumn<VendorWiseRow>[] = useMemo(() => [
    { header: 'Vendor Name', accessor: (v) => getVendorName(v.inst_vendor) },
    { header: 'Vendor ID', accessor: 'inst_vendor' },
    { header: 'Allocated Sites', accessor: 'site_count' },
    { header: 'Installed Sites', accessor: 'complete' },
    { header: 'Pending Sites', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Doc Approved', accessor: 'doc_approved' },
    { header: 'Claims Raised', accessor: 'inst_claim_raised' },
    { header: 'Payment Settled', accessor: 'inst_pay_complete' },
  ], [getVendorName]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Assam_SWP_District_Overview';
  const fileTitle = 'Assam SWP District-Wise Installation Performance';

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

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[], msg = 'Data copied to clipboard!') => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row) => columns.map((c) => escapeExportValue(getExportValue(row, c))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      alert(msg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert(msg);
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

      {/* 1. Page Header */}
      <PageHead
        title="Assam SWP Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Solar Water Pump (SWP) Operations, District Analysis & Execution Throughput
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Assam' },
          { label: 'Installation' },
          { label: 'SWP' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Assam
            </span>
            <Link to="/vendor-management/assam/swp/status-view?status=complete" className="ax-btn ax-btn--primary ax-btn--sm">
              Status Register
            </Link>
            <Link to="/vendor-management/assam/swp/request" className="ax-btn ax-btn--primary ax-btn--sm">
              Assigned Requests
            </Link>
            <Link to="/vendor-management/assam/swp/view" className="ax-btn ax-btn--primary ax-btn--sm">
              View Installations
            </Link>
            <Link to="/vendor-management/assam/swp/site" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Add SWP Site</span>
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

        {/* 2. Operations Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="Assam SWP Dashboard Filters"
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
                <label htmlFor="asw-district-select" style={labelStyle}>District:</label>
                <select
                  id="asw-district-select"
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
                <label htmlFor="asw-status-select" style={labelStyle}>Status:</label>
                <select
                  id="asw-status-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Operations</option>
                  <option value="Complete">Installed Sites</option>
                  <option value="Pending">Pending Installation</option>
                  <option value="Assigned">Assigned to Vendors</option>
                  <option value="NotAssigned">Unassigned Sites</option>
                  <option value="VerifyApproved">Verify Approved</option>
                  <option value="VerifyPending">Verification Pending</option>
                  <option value="VerifyReject">Verification Rejected</option>
                  <option value="DocApproved">Document Approved</option>
                  <option value="DocPending">Document Pending</option>
                  <option value="DocReject">Document Rejected</option>
                  <option value="ClaimRaised">Claim Raised</option>
                  <option value="ClaimApproved">Claim Approved</option>
                  <option value="PayComplete">Payment Settled</option>
                  <option value="PayPending">Payment Pending</option>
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
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(swp.site_count)}</b> Total Sites across <b style={{ color: 'var(--ax-text-strong)' }}>{filteredDistricts.length}</b> {filteredDistricts.length === 1 ? 'District' : 'Districts'}
              </span>
            </div>
          </div>

          {/* Quick Filter Status Tabs */}
          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'nowrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Filter:</span>
            {[
              { key: 'All', label: 'All Operations' },
              { key: 'Complete', label: 'Installed' },
              { key: 'Pending', label: 'Pending' },
              { key: 'VerifyApproved', label: 'Verify Approved' },
              { key: 'VerifyPending', label: 'In Audit' },
              { key: 'DocApproved', label: 'Doc Approved' },
              { key: 'PayComplete', label: 'Payment Settled' },
            ].map((p) => {
              const isActive = selectedStatus === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedStatus(p.key)}
                  className={`ax-btn ax-btn--xs ${isActive ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                  style={{
                    height: 24,
                    fontSize: '11px',
                    padding: '0 8px',
                    borderRadius: 12,
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Assam SWP Operations Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Assam Solar Water Pump System</p>
              <h2 className="ax-card__title">Welcome to Assam SWP Operations Dashboard</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? (
                  <>
                    Assam SWP execution overview for <b>{selectedDistrict}</b>: <b>{num(swp.site_count)} solar pump sites</b> allocated.
                    <b> {num(swp.complete)} ({pctComplete}%)</b> installed, with <b>{num(swp.verify_approved)}</b> verified approved, <b>{num(swp.doc_approved)}</b> documentation cleared, and <b>{num(swp.inst_pay_complete)}</b> payment settlements.
                  </>
                ) : (
                  <>
                    Assam SWP execution overview: <b>{num(swp.site_count)} solar pump sites</b> allocated across <b>{districtOptions.length} districts</b>.
                    <b> {num(swp.complete)} ({pctComplete}%)</b> installed, with <b>{num(swp.verify_approved)}</b> verified approved, <b>{num(swp.doc_approved)}</b> documentation cleared, and <b>{num(swp.inst_pay_complete)}</b> payment settlements.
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
                  {selectedDistrict !== 'All' ? 'Active Filter Scope' : 'Assam Operational Scope'}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Allocated Sites</dt>
                <dd className="ax-num">{num(swp.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>Total Beneficiaries</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Sites</dt>
                <dd className="ax-num">{num(swp.complete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Verify Approved</dt>
                <dd className="ax-num">{num(swp.verify_approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(swp.verify_pending)} In Audit</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. Core 8 KPI Cards (Exact user specification) */}
        {/* 4. KPI SECTION 1: SITES, INSTALLATION & VERIFICATION */}
        <KpiCard
          icon={I_PIN}
          tone="accent"
          label="Total Sites"
          value={num(swp.site_count)}
          unit="Sites"
          sub="Total solar pump sites"
          spark={siteSpark}
          onClick={() => openDrillDown('total', 'Total Sites')}
        />

        <KpiCard
          icon={I_USER}
          tone="cyan"
          label="Assigned Sites"
          value={num(swp.assigned || 0)}
          unit="Sites"
          sub="Assigned to vendors"
          badge={`${pctOf(swp.assigned || 0, swp.site_count || 1)}%`}
          onClick={() => openDrillDown('assigned', 'Assigned Sites')}
        />

        <KpiCard
          icon={I_USER}
          tone="amber"
          label="Not Assigned Sites"
          value={num(swp.not_assigned || 0)}
          unit="Sites"
          sub="Pending vendor assignment"
          onClick={() => openDrillDown('not-assigned', 'Not Assigned Sites')}
        />

        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Installed Sites"
          value={num(swp.complete)}
          unit="Sites"
          sub="Equipment & photos uploaded"
          badge={`${pctComplete}%`}
          spark={completeSpark}
          onClick={() => openDrillDown('complete', 'Installed Sites')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Pending Installation"
          value={num(swp.pending)}
          unit="Sites"
          sub="Awaiting field execution"
          badge={`${pctPending}%`}
          spark={pendingSpark}
          onClick={() => openDrillDown('pending', 'Pending Installations')}
        />

        <KpiCard
          icon={I_SHIELD}
          tone="cyan"
          label="Verify Approved"
          value={num(swp.verify_approved)}
          unit="Sites"
          sub="Field audit approved"
          badge={`${pctVerified}%`}
          spark={verifySpark}
          onClick={() => openDrillDown('verify-approved', 'Verify Approved Sites')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Verify Pending"
          value={num(swp.verify_pending)}
          unit="Sites"
          sub="Field audit pending"
          onClick={() => openDrillDown('verify-pending', 'Verify Pending Sites')}
        />

        <KpiCard
          icon={I_X}
          tone="red"
          label="Verify Reject"
          value={num(swp.verify_reject)}
          unit="Sites"
          sub="Requires vendor rework"
          onClick={() => openDrillDown('verify-reject', 'Verify Rejected Sites')}
        />

        <KpiCard
          icon={I_DOC}
          tone="violet"
          label="Document Approved"
          value={num(swp.doc_approved)}
          unit="Sites"
          sub="Compliance docs approved"
          badge={`${pctDocApproved}%`}
          spark={docClearedSpark}
          onClick={() => openDrillDown('doc-approved', 'Document Approved Sites')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Document Pending"
          value={num(swp.doc_pending)}
          unit="Sites"
          sub="Compliance docs pending"
          onClick={() => openDrillDown('doc-pending', 'Document Pending Sites')}
        />

        <KpiCard
          icon={I_X}
          tone="red"
          label="Document Reject"
          value={num((swp as any).doc_reject || 0)}
          unit="Sites"
          sub="Compliance docs rejected"
          onClick={() => openDrillDown('doc-reject', 'Document Rejected Sites')}
        />

        <KpiCard
          icon={I_CREDIT}
          tone="cyan"
          label="Claim Raised"
          value={num(swp.inst_claim_raised || 0)}
          unit="Claims"
          sub="Installation claims raised"
          onClick={() => openDrillDown('inst-claim-raised', 'Claim Raised Sites')}
        />

        <KpiCard
          icon={I_DONE}
          tone="emerald"
          label="Claim Approved"
          value={num(swp.inst_claim_approved || 0)}
          unit="Claims"
          sub="Installation claims approved"
          onClick={() => openDrillDown('inst-claim-approved', 'Claim Approved Sites')}
        />

        <KpiCard
          icon={I_X}
          tone="red"
          label="Claim Reject"
          value={num(swp.inst_claim_reject || 0)}
          unit="Claims"
          sub="Installation claims rejected"
          onClick={() => openDrillDown('inst-claim-reject', 'Claim Rejected Sites')}
        />

        <KpiCard
          icon={I_CREDIT}
          tone="emerald"
          label="Payment Complete"
          value={num(swp.inst_pay_complete || 0)}
          unit="Sites"
          sub="Full payment settled"
          badge={`${pctPaid}%`}
          spark={claimSpark}
          onClick={() => openDrillDown('inst-pay-complete', 'Payment Complete Sites')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="violet"
          label="Payment Partially"
          value={num(swp.inst_pay_partially || 0)}
          unit="Sites"
          sub="Partial payment settled"
          onClick={() => openDrillDown('inst-pay-partially', 'Payment Partially Settled Sites')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="Payment Pending"
          value={num(swp.inst_pay_pending || 0)}
          unit="Sites"
          sub="Payment awaiting settlement"
          onClick={() => openDrillDown('inst-pay-pending', 'Payment Pending Sites')}
        />

        {/* State Operations Executive Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="Assam SWP Operations Overview">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>State Operations</span>
              <h3 className="ax-card__title">Assam · Solar Water Pump (SWP) Operations</h3>
              <p className="ax-card__subtitle">{num(swp.complete)} pumps installed across {districtOptions.length} districts in Assam</p>
            </div>
            <Link to="/vendor-management/assam/swp/view" className="ax-btn ax-btn--sm ax-btn--primary">
              View Installation Register ?
            </Link>
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed & Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {num(swp.complete)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctComplete}%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {num(swp.pending)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctPending}%)</span>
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
              <b>Verification & Compliance Summary:</b> {num(swp.assigned)} assigned ({num(swp.not_assigned)} unassigned) · {num(swp.verify_approved)} verified approved ({num(swp.verify_pending)} QA pending, {num(swp.verify_reject)} rejected) · {num(swp.doc_approved)} handover docs approved ({num(swp.doc_pending)} pending) · {num(swp.inst_claim_raised)} claims raised · {num(swp.inst_pay_complete)} payments settled ({num(swp.inst_pay_partially)} partial, {num(swp.inst_pay_pending)} pending).
            </div>
          </div>
        </section>

        {/* 6. Charts: District Wise Installations + Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Installations</h2>
              <p className="ax-card__subtitle">{num(swp.complete)} installed of {num(swp.site_count)} allocated across {districtOptions.length} districts</p>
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
                  key={`dist-chart-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.complete}-${d.site_count}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="District-wise installation comparison"
                  series={[
                    { name: 'Installed Sites', data: chartDistricts.map((d) => d.complete || 0) },
                    { name: 'Allocated Sites', data: chartDistricts.map((d) => d.site_count || 0) },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '35%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                    yaxis: { title: { text: 'Solar Pumps (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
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

        {/* Status Distribution Donut Chart */}
        <section className="ax-card ax-col--4" role="region" aria-label="Installation status split">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Distribution</span>
              <h2 className="ax-card__title">Status Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(swp.site_count)} Solar Pumps</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${swp.complete}-${swp.pending}-${swp.verify_reject}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Installed, pending and rejected distribution"
                series={[swp.complete, swp.pending, swp.verify_reject]}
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
                          total: { show: true, label: 'Pumps', formatter: () => num(swp.site_count) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Installed', sub: 'Completed sites', v: swp.complete, p: pctComplete, color: LIGHT_GREEN, key: 'complete' },
                { label: 'Pending', sub: 'Awaiting execution', v: swp.pending, p: pctPending, color: LIGHT_AMBER, key: 'pending' },
                { label: 'Rework Required', sub: 'Audit rejected', v: swp.verify_reject, p: pctOf(swp.verify_reject, swp.site_count), color: LIGHT_RED, key: 'verify-reject' },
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
            {monthlyInstallations.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`monthly-${chartH}-${monthlyInstallations.map((m) => `${m.month_year}-${m.monthly_installations}`).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  ariaLabel="Monthly installations area chart"
                  series={[
                    {
                      name: 'Monthly Installed Sites',
                      data: monthlyInstallations.map((m) => m.monthly_installations || 0),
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

        {/* SWP Workflow Milestones */}
        <section className="ax-card ax-col--4" role="region" aria-label="SWP Workflow Milestones">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">SWP Milestones</h2>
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

        {/* 8. District Wise Detailed Table (Full Response Data) */}
        <section className="ax-card ax-col--12" role="region" aria-label="District wise summary table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise SWP Summary (Complete Response Data)</h2>
              <p className="ax-card__subtitle">Allocated, assigned, verification, document compliance & claim disbursement metrics across all districts</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput
                  value={tableQuery}
                  onChange={setTableQuery}
                  placeholder="Search district..."
                  ariaLabel="Search districts"
                />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableDistricts, districtCols, 'District summary data copied to clipboard!')}
                  onExportCSV={() => exportToCSV(tableDistricts, districtCols, `${fileBase}_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableDistricts, districtCols, `${fileBase}_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableDistricts, districtCols, fileTitle)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 1600, whiteSpace: 'nowrap' }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col" style={{ width: 64 }}>Sr. No.</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Not Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Raised</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Pending</th>
                  <th className="ax-table__th" scope="col" style={{ width: 140 }}>Progress</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d, idx) => {
                  const pct = pctOf(d.complete, d.site_count);
                  return (
                    <tr
                      key={d.district}
                      className="ax-table__row"
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrillDown('complete', 'District Installations', d.district)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('complete', 'District Installations', d.district); } }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                        <b>{d.district}</b>
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ fontWeight: 600, cursor: 'pointer' }}
                        title={`View all allocated sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('total', 'Total Sites', d.district); }}
                      >
                        {num(d.site_count || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View assigned sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('assigned', 'Assigned Sites', d.district); }}
                      >
                        {num((d as any).assigned || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-text-muted)', fontWeight: 500, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('not-assigned', 'Not Assigned Sites', d.district); }}
                      >
                        {num((d as any).not_assigned || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View completed sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('complete', 'Installed Sites', d.district); }}
                      >
                        {num(d.complete || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View pending sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('pending', 'Pending Sites', d.district); }}
                      >
                        {num(d.pending || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View verify approved sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('verify-approved', 'Verify Approved Sites', d.district); }}
                      >
                        {num(d.verify_approved || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View verify pending sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('verify-pending', 'Verify Pending Sites', d.district); }}
                      >
                        {num(d.verify_pending || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View verify rejected sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('verify-reject', 'Verify Rejected Sites', d.district); }}
                      >
                        {num(d.verify_reject || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View doc approved sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('doc-approved', 'Doc Approved Sites', d.district); }}
                      >
                        {num(d.doc_approved || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-text-muted)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('doc-pending', 'Doc Pending Sites', d.district); }}
                      >
                        {num(d.doc_pending || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('doc-reject', 'Doc Rejected Sites', d.district); }}
                      >
                        {num((d as any).doc_reject || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--asw-primary)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View claim raised in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-claim-raised', 'Claim Raised', d.district); }}
                      >
                        {num(d.inst_claim_raised || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-claim-approved', 'Claim Approved', d.district); }}
                      >
                        {num(d.inst_claim_approved || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-claim-reject', 'Claim Rejected', d.district); }}
                      >
                        {num((d as any).inst_claim_reject || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600, cursor: 'pointer' }}
                        title={`View payment settled sites in ${d.district}`}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-pay-complete', 'Payment Complete Sites', d.district); }}
                      >
                        {num(d.inst_pay_complete || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-pay-partially', 'Payment Partially Settled Sites', d.district); }}
                      >
                        {num((d as any).inst_pay_partially || 0)}
                      </td>
                      <td
                        className="ax-table__td ax-table__td--num ax-num"
                        style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={(e) => { e.stopPropagation(); openDrillDown('inst-pay-pending', 'Payment Pending Sites', d.district); }}
                      >
                        {num(d.inst_pay_pending || 0)}
                      </td>
                      <td className="ax-table__td">
                        <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'nowrap', alignItems: 'center' }}>
                          <div className="ax-progress ax-progress--sm" style={{ minWidth: 60, width: 60 }}>
                            <div className="ax-progress__track">
                              <div className="ax-progress__fill" style={{ width: `${pct}%`, background: pct >= 90 ? 'var(--ax-viz-emerald, #10b981)' : 'var(--asw-primary)' }} />
                            </div>
                          </div>
                          <span className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', minWidth: 36 }}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={20} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td">—</td>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total (All Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ cursor: 'pointer' }} title="View all allocated sites" onClick={() => openDrillDown('total', 'Total Sites')}>{num(swp.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', cursor: 'pointer' }} title="View all assigned sites" onClick={() => openDrillDown('assigned', 'Total Assigned Sites')}>{num(swp.assigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-text-muted)', cursor: 'pointer' }} onClick={() => openDrillDown('not-assigned', 'Not Assigned Sites')}>{num(swp.not_assigned)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} title="View completed sites" onClick={() => openDrillDown('complete', 'Total Installed Sites')}>{num(swp.complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} title="View pending sites" onClick={() => openDrillDown('pending', 'Total Pending Sites')}>{num(swp.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', cursor: 'pointer' }} title="View verify approved sites" onClick={() => openDrillDown('verify-approved', 'Total Verify Approved Sites')}>{num(swp.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} title="View verify pending sites" onClick={() => openDrillDown('verify-pending', 'Total Verify Pending Sites')}>{num(swp.verify_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', cursor: 'pointer' }} title="View verify rejected sites" onClick={() => openDrillDown('verify-reject', 'Total Verify Rejected Sites')}>{num(swp.verify_reject)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', cursor: 'pointer' }} title="View doc approved sites" onClick={() => openDrillDown('doc-approved', 'Total Doc Approved Sites')}>{num(swp.doc_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-text-muted)', cursor: 'pointer' }} onClick={() => openDrillDown('doc-pending', 'Total Doc Pending Sites')}>{num(swp.doc_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', cursor: 'pointer' }} onClick={() => openDrillDown('doc-reject', 'Total Doc Rejected Sites')}>{num((swp as any).doc_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', cursor: 'pointer' }} title="View claim raised" onClick={() => openDrillDown('inst-claim-raised', 'Total Claims Raised')}>{num(swp.inst_claim_raised)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} onClick={() => openDrillDown('inst-claim-approved', 'Total Claims Approved')}>{num(swp.inst_claim_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', cursor: 'pointer' }} onClick={() => openDrillDown('inst-claim-reject', 'Total Claims Rejected')}>{num(swp.inst_claim_reject)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', cursor: 'pointer' }} title="View payment settled sites" onClick={() => openDrillDown('inst-pay-complete', 'Total Payment Complete Sites')}>{num(swp.inst_pay_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', cursor: 'pointer' }} onClick={() => openDrillDown('inst-pay-partially', 'Total Payment Partially Sites')}>{num(swp.inst_pay_partially)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', cursor: 'pointer' }} onClick={() => openDrillDown('inst-pay-pending', 'Total Payment Pending Sites')}>{num(swp.inst_pay_pending)}</td>
                    <td className="ax-table__td">
                      <b className="ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}%</b>
                    </td>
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

        {/* 9. Vendor-Wise Performance Table (API Response "vendorwises") */}
        <section className="ax-card ax-col--12" role="region" aria-label="Vendor Wise Performance">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Contractor & Vendor Execution</span>
              <h2 className="ax-card__title">Vendor-Wise Installation Performance</h2>
              <p className="ax-card__subtitle">Field throughput, audit approvals, compliance documentation and claim status per vendor contractor</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput
                  value={vendorQuery}
                  onChange={setVendorQuery}
                  placeholder="Search vendor..."
                  ariaLabel="Search vendors"
                />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableVendors, vendorCols, 'Vendor performance data copied to clipboard!')}
                  onExportCSV={() => exportToCSV(tableVendors, vendorCols, `Assam_SWP_Vendor_Performance_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableVendors, vendorCols, `Assam_SWP_Vendor_Performance_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableVendors, vendorCols, 'Assam SWP Vendor-Wise Performance')}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 1200, whiteSpace: 'nowrap' }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col" style={{ width: 64 }}>Sr. No.</th>
                  <th className="ax-table__th" scope="col">Vendor</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Raised</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Payment Pending</th>
                  <th className="ax-table__th" scope="col" style={{ width: 140 }}>Progress</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v, idx) => {
                  const pct = pctOf(v.complete, v.site_count);
                  const vName = getVendorName(v.inst_vendor);
                  return (
                    <tr
                      key={String(v.inst_vendor)}
                      className="ax-table__row"
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrillDown('complete', 'Vendor Installations', undefined, v.inst_vendor)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('complete', 'Vendor Installations', undefined, v.inst_vendor); } }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ax-table__td ax-num">{(currentVendorPage - 1) * vendorPageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <b>{vName}</b>
                          <small style={{ color: 'var(--ax-text-muted)', fontSize: '11px' }}>ID: #{v.inst_vendor}</small>
                        </div>
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>
                        {num(v.site_count || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>
                        {num(v.complete || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>
                        {num(v.pending || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>
                        {num(v.verify_approved || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>
                        {num(v.verify_pending || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600 }}>
                        {num((v as any).verify_reject || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600 }}>
                        {num(v.doc_approved || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-text-muted)', fontWeight: 600 }}>
                        {num(v.doc_pending || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600 }}>
                        {num((v as any).doc_reject || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', fontWeight: 600 }}>
                        {num(v.inst_claim_raised || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>
                        {num((v as any).inst_claim_approved || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)', fontWeight: 600 }}>
                        {num((v as any).inst_claim_reject || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>
                        {num(v.inst_pay_complete || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)', fontWeight: 600 }}>
                        {num((v as any).inst_pay_partially || 0)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>
                        {num((v as any).inst_pay_pending || 0)}
                      </td>
                      <td className="ax-table__td">
                        <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'nowrap', alignItems: 'center' }}>
                          <div className="ax-progress ax-progress--sm" style={{ minWidth: 60, width: 60 }}>
                            <div className="ax-progress__track">
                              <div className="ax-progress__fill" style={{ width: `${pct}%`, background: pct >= 90 ? 'var(--ax-viz-emerald, #10b981)' : 'var(--asw-primary)' }} />
                            </div>
                          </div>
                          <span className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', minWidth: 36 }}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={18} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendor performance records match your search.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td">—</td>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total (All Vendors)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(vendorwises.reduce((s, v) => s + (Number(v.site_count) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.verify_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.verify_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).verify_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.doc_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-text-muted)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.doc_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).doc_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.inst_claim_raised) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).inst_claim_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #dc2626)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).inst_claim_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(vendorwises.reduce((s, v) => s + (Number(v.inst_pay_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-violet, #7c3aed)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).inst_pay_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(vendorwises.reduce((s, v) => s + (Number((v as any).inst_pay_pending) || 0), 0))}</td>
                    <td className="ax-table__td">
                      <b className="ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>
                        {pctOf(vendorwises.reduce((s, v) => s + (Number(v.complete) || 0), 0), vendorwises.reduce((s, v) => s + (Number(v.site_count) || 0), 1))}%
                      </b>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentVendorPage}
                totalItems={totalVendorItems}
                pageSize={vendorPageSize}
                onPageChange={setVendorPage}
                onPageSizeChange={setVendorPageSize}
                pageSizeOptions={[5, 10, 25, 50]}
              />
            </div>
          </div>
        </section>

        {/* 10. District Quick-Access & Quick Actions */}
        <section className="ax-card ax-col--6" role="region" aria-label="District Status & Quick Navigation">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">District Operations</span>
              <h2 className="ax-card__title">Top Execution Districts (Leaderboard)</h2>
              <p className="ax-card__subtitle">Highest installation completion across districts</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div>
              <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 'var(--ax-space-2)' }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                  Installation Ranking
                </span>
                <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill">{num(swp.complete)} Installed</span>
              </div>
              <div className="ax-statgroup ax-statgroup--stack" style={{ gap: 'var(--ax-space-2)' }}>
                {(() => {
                  const items = districtInstall.length > 0 ? districtInstall : filteredDistricts;
                  return items
                    .slice()
                    .sort((a: any, b: any) => (Number(b.inst_complete || b.complete) || 0) - (Number(a.inst_complete || a.complete) || 0))
                    .slice(0, 10)
                    .map((d: any) => {
                      const completeVal = Number(d.inst_complete ?? d.complete) || 0;
                      const matched = districtwise.find((x) => x.district.toLowerCase() === d.district.toLowerCase());
                      const totalVal = matched?.site_count || completeVal;
                      const pct = pctOf(completeVal, totalVal);
                      return (
                        <button
                          key={d.district}
                          type="button"
                          className="ax-cluster"
                          onClick={() => openDrillDown('complete', 'District Installations', d.district)}
                          style={{
                            width: '100%',
                            justifyContent: 'space-between',
                            fontSize: 'var(--ax-text-xs)',
                            border: 0,
                            background: 'transparent',
                            padding: '6px 0',
                            cursor: 'pointer',
                            textAlign: 'left',
                            borderBottom: '1px solid var(--ax-border-subtle, #f1f5f9)',
                          }}
                        >
                          <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500 }}>{d.district}</span>
                          <b className="ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>
                            {num(completeVal)} / {num(totalVal)} ({pct}%)
                          </b>
                        </button>
                      );
                    });
                })()}
                {districtwise.length === 0 && <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{loading ? 'Loading districts...' : 'No district data.'}</span>}
              </div>
            </div>
          </div>
        </section>

        {/* 11. Quick Module Actions */}
        <section className="ax-card ax-col--6" role="region" aria-label="Quick Module Actions">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflows & Portals</span>
              <h2 className="ax-card__title">Quick Module Actions</h2>
              <p className="ax-card__subtitle">Shortcuts to manage site assignments, audits and vendor disbursements</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to="/vendor-management/assam/swp/request" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Accept Assigned Requests</span>
                <span>?</span>
              </Link>
              <Link to="/vendor-management/assam/swp/site" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Record New Installation</span>
                <span>+</span>
              </Link>
              <Link to="/vendor-management/assam/swp/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Review Master Installation Registry</span>
                <span>??</span>
              </Link>
              <Link to="/vendor-management/assam/swp/payment" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Submit & Disburse Payment Claim</span>
                <span>?</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export const AssamDashboard = AssamSwpDashboard;
export default AssamSwpDashboard;
