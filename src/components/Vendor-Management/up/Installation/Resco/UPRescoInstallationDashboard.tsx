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
  upRescoAdminService,
  type UpRescoDashboardData,
} from '../../up-services';

// Code-split ApexCharts so UP Resco Dashboard shell renders instantly
const ApexChart = lazy(() => import('../../../../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

// Palette constants matching Solar ERP design language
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

// Responsive chart height hook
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

/* --------- Responsive page CSS (Exact DLE Dashboard & Solar ERP reference) --------- */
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
  .solar-erp-page .kpi-seg,
  .solar-erp-page .kpi-seg-label {
    cursor: pointer;
    border-radius: 4px;
    padding: 0 3px;
    margin: 0 -2px;
    transition: background 120ms ease, color 120ms ease;
  }
  .solar-erp-page .kpi-seg:hover,
  .solar-erp-page .kpi-seg-label:hover {
    background: rgba(37, 99, 235, 0.12);
    color: #2563eb;
    text-decoration: underline;
  }
  .solar-erp-page .kpi-seg:focus-visible,
  .solar-erp-page .kpi-seg-label:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 1px;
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

/* --------- SVG Icons matching Solar ERP design language --------- */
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
interface KpiSegment {
  value: string;
  label: string;
  onClick: () => void;
}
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
  segments?: KpiSegment[];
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

function KpiCard({ icon, tone, label, value, unit, sub, badge, spark, sparkType = 'line', onClick, segments }: KpiProps) {
  const t = TONE[tone];
  const hasSpark = Array.isArray(spark) && spark.length > 1;
  const hasSegments = Array.isArray(segments) && segments.length > 0;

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
              {hasSegments ? (
                segments!.map((seg, i) => (
                  <span key={`${seg.label}-${i}`}>
                    {i > 0 && <span style={{ color: 'var(--ax-text-muted)', fontWeight: 500 }}> / </span>}
                    <span
                      className="kpi-seg"
                      role="button"
                      tabIndex={0}
                      title={`View ${seg.label} (${seg.value})`}
                      onClick={(e) => { e.stopPropagation(); seg.onClick(); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); seg.onClick(); } }}
                    >
                      {seg.value}
                    </span>
                  </span>
                ))
              ) : (
                value
              )}{' '}
              {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {hasSegments ? (
                segments!.map((seg, i) => (
                  <span key={`lbl-${seg.label}-${i}`}>
                    {i > 0 && ' / '}
                    <span
                      className="kpi-seg-label"
                      role="button"
                      tabIndex={0}
                      title={`View ${seg.label}`}
                      onClick={(e) => { e.stopPropagation(); seg.onClick(); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); seg.onClick(); } }}
                    >
                      {seg.label}
                    </span>
                  </span>
                ))
              ) : (
                sub
              )}
            </div>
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

export interface RescoDistrictWiseDetail {
  district: string;
  site_count: number;
  assigned?: number;
  not_assigned?: number;
  complete: number;
  pending: number;
  verify_approved: number;
  verify_pending: number;
  verify_reject?: number;
  verify_rejected?: number;
  doc_approved: number;
  doc_pending: number;
  doc_reject?: number;
  doc_rejected?: number;
  inst_claim_raised?: number;
  claim_raised?: number;
  inst_claim_approved?: number;
  claim_approved?: number;
  inst_pay_complete?: number;
  paid?: number;
  inst_pay_partially?: number;
  inst_pay_pending?: number;
  payment_pending?: number;
  [key: string]: any;
}

export interface RescoVendorWiseRow {
  inst_vendor: number | string;
  vendor_name?: string;
  name?: string;
  site_count: number;
  complete: number;
  pending: number;
  verify_approved: number;
  verify_pending: number;
  verify_reject?: number;
  doc_approved: number;
  doc_pending: number;
  doc_reject?: number;
  inst_claim_raised?: number;
  inst_claim_approved?: number;
  inst_claim_reject?: number;
  inst_pay_complete?: number;
  inst_pay_partially?: number;
  inst_pay_pending?: number;
  [key: string]: any;
}

// Normalized status mapping for UP Resco status register navigation
function normalizeUpRescoStatus(key: string): string {
  const m: Record<string, string> = {
    total: 'total-resco-sites',
    'total-resco-sites': 'total-resco-sites',
    complete: 'installed',
    installed: 'installed',
    pending: 'pending',
    assigned: 'assigned',
    'not-assigned': 'not-assigned',
    not_assigned: 'not-assigned',
    'verify-approved': 'verify-approved',
    verify_approved: 'verify-approved',
    'verify-pending': 'verify-pending',
    verify_pending: 'verify-pending',
    'verify-reject': 'verify-rejected',
    'verify-rejected': 'verify-rejected',
    verify_reject: 'verify-rejected',
    'doc-approved': 'document-approved',
    'document-approved': 'document-approved',
    doc_approved: 'document-approved',
    'doc-pending': 'document-pending',
    'document-pending': 'document-pending',
    doc_pending: 'document-pending',
    'doc-reject': 'document-rejected',
    'document-rejected': 'document-rejected',
    doc_reject: 'document-rejected',
    'claim-raised': 'claim-pending',
    'claim-pending': 'claim-pending',
    claim_raised: 'claim-pending',
    'claim-approved': 'claim-approved',
    claim_approved: 'claim-approved',
    'claim-reject': 'claim-rejected',
    'claim-rejected': 'claim-rejected',
    claim_reject: 'claim-rejected',
    'claim1-pending': 'claim1-pending',
    'claim1-approved': 'claim1-approved',
    'claim1-rejected': 'claim1-rejected',
    'claim2-pending': 'claim2-pending',
    'claim2-approved': 'claim2-approved',
    'claim2-rejected': 'claim2-rejected',
    'pay-complete': 'inst-pay1-complete',
    'inst-pay1-complete': 'inst-pay1-complete',
    'pay-partially': 'inst-pay1-partially',
    'inst-pay1-partially': 'inst-pay1-partially',
    'pay-pending': 'inst-pay1-pending',
    'inst-pay1-pending': 'inst-pay1-pending',
    'inst-pay2-complete': 'inst-pay2-complete',
    'inst-pay2-partially': 'inst-pay2-partially',
    'inst-pay2-pending': 'inst-pay2-pending',
    'inst-pay3-complete': 'inst-pay3-complete',
    'inst-pay3-partially': 'inst-pay3-partially',
    'inst-pay3-pending': 'inst-pay3-pending',
  };
  return m[key] || key;
}

export function UPRescoInstallationDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<UpRescoDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  // Filter states: Volume dropdown (Requested by user!), District dropdown, Status dropdown
  const [selectedVolume, setSelectedVolume] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [vendorQuery, setVendorQuery] = useState<string>('');

  // Chart heights
  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  // 1. Load Dashboard Data for UP Resco (supports volume parameter)
  const loadDashboardData = useCallback(async (volumeParam?: string) => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await upRescoAdminService.getDashboard(
        volumeParam && volumeParam !== 'all' ? volumeParam : undefined
      );
      setData(res);
      setUpdatedAt(new Date());
    } catch (err: any) {
      console.error('UP Resco Dashboard fetch error:', err);
      setApiError(err?.message || 'Failed to fetch dynamic UP Resco dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData(selectedVolume);
  }, [loadDashboardData, selectedVolume]);

  // Available volumes derived from server data + defaults
  const volumeOptions = useMemo(() => {
    const defaultVols = ['1', '10', '3', '5', '7', '8'];
    const set = new Set<string>(defaultVols);
    if (Array.isArray(data?.vol)) {
      data.vol.forEach((v) => {
        if (v) set.add(String(v));
      });
    }
    return Array.from(set).sort((a, b) => {
      const na = parseInt(a, 10);
      const nb = parseInt(b, 10);
      if (!isNaN(na) && !isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
  }, [data?.vol]);

  // Vendor Lookup Map
  const vendorMap = useMemo(() => {
    const map = new Map<string, string>();
    (data?.vendors || []).forEach((v) => {
      const id = v.inst_vendor ?? v.vendor;
      if (id !== undefined) {
        map.set(String(id), v.name || '-');
      }
    });
    return map;
  }, [data?.vendors]);

  const getVendorName = useCallback(
    (vendorId: string | number) => {
      const key = String(vendorId ?? '');
      return vendorMap.get(key) || '-';
    },
    [vendorMap]
  );

  // -- Status Drill-down Navigation (Includes Volume, District, Vendor) --
  const openDrillDown = (statusKey: string, _label?: string, district?: string, vendor?: string | number) => {
    const normalizedStatus = normalizeUpRescoStatus(statusKey);
    const targetDistrict = district && district !== 'All' ? district : (selectedDistrict !== 'All' ? selectedDistrict : undefined);
    const params = new URLSearchParams();
    params.set('status', normalizedStatus);
    if (selectedVolume && selectedVolume !== 'all') {
      params.set('volume', selectedVolume);
    }
    if (targetDistrict) {
      params.set('district', targetDistrict);
      params.set('mode', 'district');
      params.set('value', targetDistrict);
    }
    if (vendor) {
      params.set('vendor', String(vendor));
      params.set('mode', 'vendor');
      params.set('value', String(vendor));
    }
    navigate(`/vendor-management/up/resco/installation/status-view?${params.toString()}`);
  };

  const districtwise: RescoDistrictWiseDetail[] = useMemo(() => {
    return (data?.districtwise || []).map((d: any) => ({
      district: String(d.district || d.district_name || 'Unassigned').trim(),
      site_count: Number(d.site_count ?? d.total ?? 0),
      assigned: Number(d.assigned ?? 0),
      not_assigned: Number(d.not_assigned ?? Math.max(0, (Number(d.site_count ?? d.total ?? 0)) - (Number(d.assigned ?? 0)))),
      complete: Number(d.complete ?? d.installed ?? 0),
      pending: Number(d.pending ?? Math.max(0, (Number(d.assigned || d.site_count || 0)) - (Number(d.complete ?? d.installed ?? 0)))),
      verify_approved: Number(d.verify_approved ?? 0),
      verify_pending: Number(d.verify_pending ?? 0),
      verify_reject: Number(d.verify_reject ?? d.verify_rejected ?? 0),
      doc_approved: Number(d.doc_approved ?? d.document_approved ?? 0),
      doc_pending: Number(d.doc_pending ?? d.document_pending ?? 0),
      doc_reject: Number(d.doc_reject ?? d.document_rejected ?? 0),
      inst_claim_raised: Number(d.inst_claim_raised ?? d.claim_raised ?? d.inst_claim1_pending ?? 0),
      inst_claim_approved: Number(d.inst_claim_approved ?? d.claim_approved ?? d.inst_claim1_approved ?? 0),
      inst_claim1_approved: Number(d.inst_claim1_approved ?? d.claim1_approved ?? d.claim_approved ?? 0),
      inst_claim1_pending: Number(d.inst_claim1_pending ?? d.claim1_pending ?? d.claim_pending ?? 0),
      inst_claim1_reject: Number(d.inst_claim1_reject ?? d.claim1_reject ?? d.claim_reject ?? 0),
      inst_claim2_approved: Number(d.inst_claim2_approved ?? d.claim2_approved ?? 0),
      inst_claim2_pending: Number(d.inst_claim2_pending ?? d.claim2_pending ?? 0),
      inst_claim2_reject: Number(d.inst_claim2_reject ?? d.claim2_reject ?? 0),
      inst_claim3_approved: Number(d.inst_claim3_approved ?? d.claim3_approved ?? 0),
      inst_claim3_pending: Number(d.inst_claim3_pending ?? d.claim3_pending ?? 0),
      inst_claim3_reject: Number(d.inst_claim3_reject ?? d.claim3_reject ?? 0),
      inst_pay_complete: Number(d.inst_pay_complete ?? d.paid ?? d.inst_pay1_complete ?? 0),
      inst_pay_partially: Number(d.inst_pay_partially ?? d.inst_pay1_partially ?? 0),
      inst_pay_pending: Number(d.inst_pay_pending ?? d.payment_pending ?? d.inst_pay1_pending ?? 0),
      inst_pay1_complete: Number(d.inst_pay1_complete ?? d.pay1_complete ?? d.inst_pay_complete ?? 0),
      inst_pay1_partially: Number(d.inst_pay1_partially ?? d.pay1_partially ?? 0),
      inst_pay1_pending: Number(d.inst_pay1_pending ?? d.pay1_pending ?? 0),
      inst_pay2_complete: Number(d.inst_pay2_complete ?? d.pay2_complete ?? 0),
      inst_pay2_partially: Number(d.inst_pay2_partially ?? d.pay2_partially ?? 0),
      inst_pay2_pending: Number(d.inst_pay2_pending ?? d.pay2_pending ?? 0),
      inst_pay3_complete: Number(d.inst_pay3_complete ?? d.pay3_complete ?? 0),
      inst_pay3_partially: Number(d.inst_pay3_partially ?? d.pay3_partially ?? 0),
      inst_pay3_pending: Number(d.inst_pay3_pending ?? d.pay3_pending ?? 0),
    }));
  }, [data?.districtwise]);

  const vendorwises: RescoVendorWiseRow[] = useMemo(() => {
    const rawList = (data?.vendorwises || (data as any)?.vendorswise || (data as any)?.vendorwise || []) as any[];
    return rawList.map((v) => {
      const vid = String(v.inst_vendor ?? v.vendor ?? v.id ?? '');
      return {
        inst_vendor: vid,
        vendor_name: v.vendors?.name || v.vendor_name || v.name || getVendorName(vid),
        site_count: Number(v.site_count ?? v.total ?? v.assigned ?? 0),
        complete: Number(v.complete ?? v.installed ?? v.inst_complete ?? 0),
        pending: Number(v.pending ?? 0),
        verify_approved: Number(v.verify_approved ?? 0),
        verify_pending: Number(v.verify_pending ?? 0),
        verify_reject: Number(v.verify_reject ?? v.verify_rejected ?? 0),
        doc_approved: Number(v.doc_approved ?? v.document_approved ?? 0),
        doc_pending: Number(v.doc_pending ?? v.document_pending ?? 0),
        doc_reject: Number(v.doc_reject ?? v.document_rejected ?? 0),
        inst_claim_raised: Number(v.inst_claim_raised ?? v.claim_raised ?? 0),
        inst_claim_approved: Number(v.inst_claim_approved ?? v.claim_approved ?? 0),
        inst_claim1_approved: Number(v.inst_claim1_approved ?? v.claim1_approved ?? v.claim_approved ?? 0),
        inst_claim1_pending: Number(v.inst_claim1_pending ?? v.claim1_pending ?? v.claim_pending ?? 0),
        inst_claim1_reject: Number(v.inst_claim1_reject ?? v.claim1_reject ?? v.claim_reject ?? 0),
        inst_claim2_approved: Number(v.inst_claim2_approved ?? v.claim2_approved ?? 0),
        inst_claim2_pending: Number(v.inst_claim2_pending ?? v.claim2_pending ?? 0),
        inst_claim2_reject: Number(v.inst_claim2_reject ?? v.claim2_reject ?? 0),
        inst_claim3_approved: Number(v.inst_claim3_approved ?? v.claim3_approved ?? 0),
        inst_claim3_pending: Number(v.inst_claim3_pending ?? v.claim3_pending ?? 0),
        inst_claim3_reject: Number(v.inst_claim3_reject ?? v.claim3_reject ?? 0),
        inst_pay_complete: Number(v.inst_pay_complete ?? v.paid ?? 0),
        inst_pay_partially: Number(v.inst_pay_partially ?? 0),
        inst_pay_pending: Number(v.inst_pay_pending ?? 0),
        inst_pay1_complete: Number(v.inst_pay1_complete ?? v.pay1_complete ?? v.inst_pay_complete ?? 0),
        inst_pay1_partially: Number(v.inst_pay1_partially ?? v.pay1_partially ?? 0),
        inst_pay1_pending: Number(v.inst_pay1_pending ?? v.pay1_pending ?? 0),
        inst_pay2_complete: Number(v.inst_pay2_complete ?? v.pay2_complete ?? 0),
        inst_pay2_partially: Number(v.inst_pay2_partially ?? v.pay2_partially ?? 0),
        inst_pay2_pending: Number(v.inst_pay2_pending ?? v.pay2_pending ?? 0),
        inst_pay3_complete: Number(v.inst_pay3_complete ?? v.pay3_complete ?? 0),
        inst_pay3_partially: Number(v.inst_pay3_partially ?? v.pay3_partially ?? 0),
        inst_pay3_pending: Number(v.inst_pay3_pending ?? v.pay3_pending ?? 0),
      };
    });
  }, [data, getVendorName]);

  const districtInstall = useMemo(() => data?.district_install || [], [data]);

  const monthlyInstallations = useMemo(() => {
    const raw = data?.vendor_installation_month || (data as any)?.monthly_installations || [];
    return [...raw].sort((a: any, b: any) => (a.month_year || '').localeCompare(b.month_year || ''));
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

  // Raw Resco Totals from server
  const rawResco = useMemo(() => {
    const r = data?.resco;
    const totalSites = Number(r?.site_count ?? 0);
    const assigned = Number(r?.assigned ?? 0);
    const notAssigned = Number(r?.not_assigned ?? Math.max(0, totalSites - assigned));
    const complete = Number(r?.complete ?? 0);
    const pending = Number(r?.pending ?? Math.max(0, assigned - complete));

    const claimRaised =
      Number(r?.inst_claim1_pending ?? 0) +
      Number(r?.inst_claim1_approved ?? 0) +
      Number(r?.inst_claim2_pending ?? 0) +
      Number(r?.inst_claim2_approved ?? 0) +
      Number(r?.inst_claim3_pending ?? 0) +
      Number(r?.inst_claim3_approved ?? 0);

    const claimApproved =
      Number(r?.inst_claim1_approved ?? 0) +
      Number(r?.inst_claim2_approved ?? 0) +
      Number(r?.inst_claim3_approved ?? 0);

    const claimReject =
      Number(r?.inst_claim1_reject ?? 0) +
      Number(r?.inst_claim2_reject ?? 0) +
      Number(r?.inst_claim3_reject ?? 0);

    const payComplete =
      Number(r?.inst_pay1_complete ?? 0) +
      Number(r?.inst_pay2_complete ?? 0) +
      Number(r?.inst_pay3_complete ?? 0);

    const payPartially =
      Number(r?.inst_pay1_partially ?? 0) +
      Number(r?.inst_pay2_partially ?? 0) +
      Number(r?.inst_pay3_partially ?? 0);

    const payPending =
      Number(r?.inst_pay1_pending ?? 0) +
      Number(r?.inst_pay2_pending ?? 0) +
      Number(r?.inst_pay3_pending ?? 0);

    return {
      site_count: totalSites,
      assigned,
      not_assigned: notAssigned,
      complete,
      pending,
      verify_approved: Number(r?.verify_approved ?? 0),
      verify_pending: Number(r?.verify_pending ?? 0),
      verify_reject: Number(r?.verify_rejected ?? r?.verify_reject ?? 0),
      doc_approved: Number(r?.doc_approved ?? r?.document_approved ?? 0),
      doc_pending: Number(r?.doc_pending ?? r?.document_pending ?? 0),
      doc_reject: Number(r?.doc_reject ?? r?.document_rejected ?? 0),
      inst_claim_raised: claimRaised,
      inst_claim_approved: claimApproved,
      inst_claim_reject: claimReject,
      inst_claim1_pending: Number(r?.inst_claim1_pending ?? 0),
      inst_claim1_approved: Number(r?.inst_claim1_approved ?? 0),
      inst_claim1_reject: Number(r?.inst_claim1_reject ?? 0),
      inst_claim2_pending: Number(r?.inst_claim2_pending ?? 0),
      inst_claim2_approved: Number(r?.inst_claim2_approved ?? 0),
      inst_claim2_reject: Number(r?.inst_claim2_reject ?? 0),
      inst_claim3_pending: Number(r?.inst_claim3_pending ?? 0),
      inst_claim3_approved: Number(r?.inst_claim3_approved ?? 0),
      inst_claim3_reject: Number(r?.inst_claim3_reject ?? 0),
      inst_pay_complete: payComplete,
      inst_pay_partially: payPartially,
      inst_pay_pending: payPending,
      inst_pay1_complete: Number(r?.inst_pay1_complete ?? 0),
      inst_pay1_partially: Number(r?.inst_pay1_partially ?? 0),
      inst_pay1_pending: Number(r?.inst_pay1_pending ?? 0),
      inst_pay2_complete: Number(r?.inst_pay2_complete ?? 0),
      inst_pay2_partially: Number(r?.inst_pay2_partially ?? 0),
      inst_pay2_pending: Number(r?.inst_pay2_pending ?? 0),
      inst_pay3_complete: Number(r?.inst_pay3_complete ?? 0),
      inst_pay3_partially: Number(r?.inst_pay3_partially ?? 0),
      inst_pay3_pending: Number(r?.inst_pay3_pending ?? 0),
    };
  }, [data?.resco]);

  // Dynamic metrics: aggregates from filteredDistricts when district or status filter is active
  const resco = useMemo(() => {
    if (selectedDistrict === 'All' && selectedStatus === 'All') {
      return rawResco;
    }
    if (filteredDistricts.length === 0) {
      return {
        ...rawResco,
        site_count: 0,
        assigned: 0,
        not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_approved: 0,
        verify_pending: 0,
        verify_reject: 0,
        doc_approved: 0,
        doc_pending: 0,
        doc_reject: 0,
        inst_claim_raised: 0,
        inst_claim_approved: 0,
        inst_claim_reject: 0,
        inst_claim1_pending: 0,
        inst_claim1_approved: 0,
        inst_claim1_reject: 0,
        inst_claim2_pending: 0,
        inst_claim2_approved: 0,
        inst_claim2_reject: 0,
        inst_claim3_pending: 0,
        inst_claim3_approved: 0,
        inst_claim3_reject: 0,
        inst_pay_complete: 0,
        inst_pay_partially: 0,
        inst_pay_pending: 0,
        inst_pay1_complete: 0,
        inst_pay1_partially: 0,
        inst_pay1_pending: 0,
        inst_pay2_complete: 0,
        inst_pay2_partially: 0,
        inst_pay2_pending: 0,
        inst_pay3_complete: 0,
        inst_pay3_partially: 0,
        inst_pay3_pending: 0,
      };
    }
    return filteredDistricts.reduce(
      (acc, d) => ({
        ...acc,
        site_count: acc.site_count + (Number(d.site_count) || 0),
        assigned: acc.assigned + (Number(d.assigned) || 0),
        not_assigned: acc.not_assigned + (Number(d.not_assigned) || 0),
        complete: acc.complete + (Number(d.complete) || 0),
        pending: acc.pending + (Number(d.pending) || 0),
        verify_approved: acc.verify_approved + (Number(d.verify_approved) || 0),
        verify_pending: acc.verify_pending + (Number(d.verify_pending) || 0),
        verify_reject: acc.verify_reject + (Number(d.verify_reject) || 0),
        doc_approved: acc.doc_approved + (Number(d.doc_approved) || 0),
        doc_pending: acc.doc_pending + (Number(d.doc_pending) || 0),
        doc_reject: acc.doc_reject + (Number(d.doc_reject) || 0),
        inst_claim_raised: acc.inst_claim_raised + (Number(d.inst_claim_raised) || 0),
        inst_claim_approved: acc.inst_claim_approved + (Number(d.inst_claim_approved) || 0),
        inst_claim_reject: acc.inst_claim_reject + (Number(d.doc_reject) || 0),
        inst_claim1_approved: acc.inst_claim1_approved + (Number(d.inst_claim1_approved) || 0),
        inst_claim1_pending: acc.inst_claim1_pending + (Number(d.inst_claim1_pending) || 0),
        inst_claim1_reject: acc.inst_claim1_reject + (Number(d.inst_claim1_reject) || 0),
        inst_claim2_approved: acc.inst_claim2_approved + (Number(d.inst_claim2_approved) || 0),
        inst_claim2_pending: acc.inst_claim2_pending + (Number(d.inst_claim2_pending) || 0),
        inst_claim2_reject: acc.inst_claim2_reject + (Number(d.inst_claim2_reject) || 0),
        inst_claim3_approved: acc.inst_claim3_approved + (Number(d.inst_claim3_approved) || 0),
        inst_claim3_pending: acc.inst_claim3_pending + (Number(d.inst_claim3_pending) || 0),
        inst_claim3_reject: acc.inst_claim3_reject + (Number(d.inst_claim3_reject) || 0),
        inst_pay_complete: acc.inst_pay_complete + (Number(d.inst_pay_complete) || 0),
        inst_pay_partially: acc.inst_pay_partially + (Number(d.inst_pay_partially) || 0),
        inst_pay_pending: acc.inst_pay_pending + (Number(d.inst_pay_pending) || 0),
        inst_pay1_complete: acc.inst_pay1_complete + (Number(d.inst_pay1_complete) || 0),
        inst_pay1_partially: acc.inst_pay1_partially + (Number(d.inst_pay1_partially) || 0),
        inst_pay1_pending: acc.inst_pay1_pending + (Number(d.inst_pay1_pending) || 0),
        inst_pay2_complete: acc.inst_pay2_complete + (Number(d.inst_pay2_complete) || 0),
        inst_pay2_partially: acc.inst_pay2_partially + (Number(d.inst_pay2_partially) || 0),
        inst_pay2_pending: acc.inst_pay2_pending + (Number(d.inst_pay2_pending) || 0),
        inst_pay3_complete: acc.inst_pay3_complete + (Number(d.inst_pay3_complete) || 0),
        inst_pay3_partially: acc.inst_pay3_partially + (Number(d.inst_pay3_partially) || 0),
        inst_pay3_pending: acc.inst_pay3_pending + (Number(d.inst_pay3_pending) || 0),
      }),
      { ...rawResco, site_count: 0, assigned: 0, not_assigned: 0, complete: 0, pending: 0, verify_approved: 0, verify_pending: 0, verify_reject: 0, doc_approved: 0, doc_pending: 0, doc_reject: 0, inst_claim_raised: 0, inst_claim_approved: 0, inst_claim_reject: 0, inst_claim1_pending: 0, inst_claim1_approved: 0, inst_claim1_reject: 0, inst_claim2_pending: 0, inst_claim2_approved: 0, inst_claim2_reject: 0, inst_claim3_pending: 0, inst_claim3_approved: 0, inst_claim3_reject: 0, inst_pay_complete: 0, inst_pay_partially: 0, inst_pay_pending: 0, inst_pay1_complete: 0, inst_pay1_partially: 0, inst_pay1_pending: 0, inst_pay2_complete: 0, inst_pay2_partially: 0, inst_pay2_pending: 0, inst_pay3_complete: 0, inst_pay3_partially: 0, inst_pay3_pending: 0 }
    );
  }, [rawResco, filteredDistricts, selectedDistrict, selectedStatus]);

  const filtersActive = selectedVolume !== 'all' || selectedDistrict !== 'All' || selectedStatus !== 'All';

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
  }, [tableQuery, selectedDistrict, selectedStatus, selectedVolume, setPage]);

  // Table search & pagination for Vendors
  const deferredVendorQuery = useDeferredValue(vendorQuery);
  const tableVendors = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    return vendorwises.filter((v) => {
      if (!q) return true;
      const vName = (v.vendors?.name || v.vendor_name || getVendorName(v.inst_vendor)).toLowerCase();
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

  // Rates & percentages
  const pctComplete = pctOf(resco.complete, resco.site_count);
  const pctPending = pctOf(resco.pending, resco.site_count);
  const pctVerified = pctOf(resco.verify_approved, resco.complete || 1);
  const pctDocApproved = pctOf(resco.doc_approved, resco.complete || 1);
  const pctPaid = pctOf(resco.inst_pay_complete, resco.complete || 1);

  // Milestones list matching Solar ERP Resco lifecycle
  const milestones = [
    { label: '1. Allocated Rooftop Solar Sites', v: resco.site_count, of: resco.site_count || 1, color: LIGHT_BLUE },
    { label: '2. Equipment Installed & Photos', v: resco.complete, of: resco.site_count || 1, color: LIGHT_GREEN },
    { label: '3. Field Verification Approved', v: resco.verify_approved, of: resco.complete || resco.site_count || 1, color: LIGHT_CYAN },
    { label: '4. Compliance Documents Approved', v: resco.doc_approved, of: resco.complete || resco.site_count || 1, color: LIGHT_VIOLET },
    { label: '5. Payment Disbursement Settled', v: resco.inst_pay_complete, of: resco.complete || resco.site_count || 1, color: LIGHT_AMBER },
  ];

  // Top districts for bar chart
  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => (Number(b.complete) || 0) - (Number(a.complete) || 0)).slice(0, 15),
    [filteredDistricts]
  );

  // Sparklines datasets
  const siteSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.site_count || 0) : undefined;
  const completeSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.complete || 0) : undefined;
  const pendingSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.pending || 0) : undefined;
  const verifySpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => d.verify_approved || 0) : undefined;
  const docClearedSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => pctOf(d.doc_approved, d.complete || 1)) : undefined;
  const claimSpark = filteredDistricts.length > 1 ? filteredDistricts.slice(0, 10).map((d) => pctOf(d.inst_pay_complete, d.complete || 1)) : undefined;

  // Export Columns definition for District Table
  const districtCols: ExportColumn<RescoDistrictWiseDetail>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Total Sites', accessor: 'site_count' },
    { header: 'Total Assigned', accessor: (d) => d.assigned ?? 0 },
    { header: 'Total Installed', accessor: 'complete' },
    { header: 'Pending Installation', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Verify Reject', accessor: (d) => d.verify_reject ?? 0 },
    { header: 'Document Approved', accessor: 'doc_approved' },
    { header: 'Document Pending', accessor: 'doc_pending' },
    { header: 'Document Reject', accessor: (d) => d.doc_reject ?? 0 },
    { header: 'Claim 1 Approved', accessor: (d) => d.inst_claim1_approved ?? 0 },
    { header: 'Claim 1 Pending', accessor: (d) => d.inst_claim1_pending ?? 0 },
    { header: 'Claim 1 Reject', accessor: (d) => d.inst_claim1_reject ?? 0 },
    { header: 'Claim 2 Approved', accessor: (d) => d.inst_claim2_approved ?? 0 },
    { header: 'Claim 2 Pending', accessor: (d) => d.inst_claim2_pending ?? 0 },
    { header: 'Claim 2 Reject', accessor: (d) => d.inst_claim2_reject ?? 0 },
    { header: 'Claim 3 Approved', accessor: (d) => d.inst_claim3_approved ?? 0 },
    { header: 'Claim 3 Pending', accessor: (d) => d.inst_claim3_pending ?? 0 },
    { header: 'Claim 3 Reject', accessor: (d) => d.inst_claim3_reject ?? 0 },
    { header: 'Pay1 Complete', accessor: (d) => d.inst_pay1_complete ?? 0 },
    { header: 'Pay1 Partially', accessor: (d) => d.inst_pay1_partially ?? 0 },
    { header: 'Pay1 Pending', accessor: (d) => d.inst_pay1_pending ?? 0 },
    { header: 'Pay2 Complete', accessor: (d) => d.inst_pay2_complete ?? 0 },
    { header: 'Pay2 Partially', accessor: (d) => d.inst_pay2_partially ?? 0 },
    { header: 'Pay2 Pending', accessor: (d) => d.inst_pay2_pending ?? 0 },
    { header: 'Pay3 Complete', accessor: (d) => d.inst_pay3_complete ?? 0 },
    { header: 'Pay3 Partially', accessor: (d) => d.inst_pay3_partially ?? 0 },
    { header: 'Pay3 Pending', accessor: (d) => d.inst_pay3_pending ?? 0 },
  ], []);

  // Export Columns definition for Vendor Performance Table
  const vendorCols: ExportColumn<RescoVendorWiseRow>[] = useMemo(() => [
    { header: 'Vendor', accessor: (v) => v.vendors?.name || v.vendor_name || getVendorName(v.inst_vendor) },
    { header: 'Total Assigned', accessor: 'site_count' },
    { header: 'Total Installed', accessor: 'complete' },
    { header: 'Pending Installation', accessor: 'pending' },
    { header: 'Verify Approved', accessor: 'verify_approved' },
    { header: 'Verify Pending', accessor: 'verify_pending' },
    { header: 'Verify Reject', accessor: (v) => v.verify_reject ?? 0 },
    { header: 'Document Approved', accessor: 'doc_approved' },
    { header: 'Document Pending', accessor: 'doc_pending' },
    { header: 'Document Reject', accessor: (v) => v.doc_reject ?? 0 },
    { header: 'Claim 1 Approved', accessor: (v) => v.inst_claim1_approved ?? 0 },
    { header: 'Claim 1 Pending', accessor: (v) => v.inst_claim1_pending ?? 0 },
    { header: 'Claim 1 Reject', accessor: (v) => v.inst_claim1_reject ?? 0 },
    { header: 'Claim 2 Approved', accessor: (v) => v.inst_claim2_approved ?? 0 },
    { header: 'Claim 2 Pending', accessor: (v) => v.inst_claim2_pending ?? 0 },
    { header: 'Claim 2 Reject', accessor: (v) => v.inst_claim2_reject ?? 0 },
    { header: 'Claim 3 Approved', accessor: (v) => v.inst_claim3_approved ?? 0 },
    { header: 'Claim 3 Pending', accessor: (v) => v.inst_claim3_pending ?? 0 },
    { header: 'Claim 3 Reject', accessor: (v) => v.inst_claim3_reject ?? 0 },
    { header: 'Pay1 Complete', accessor: (v) => v.inst_pay1_complete ?? 0 },
    { header: 'Pay1 Partially', accessor: (v) => v.inst_pay1_partially ?? 0 },
    { header: 'Pay1 Pending', accessor: (v) => v.inst_pay1_pending ?? 0 },
    { header: 'Pay2 Complete', accessor: (v) => v.inst_pay2_complete ?? 0 },
    { header: 'Pay2 Partially', accessor: (v) => v.inst_pay2_partially ?? 0 },
    { header: 'Pay2 Pending', accessor: (v) => v.inst_pay2_pending ?? 0 },
    { header: 'Pay3 Complete', accessor: (v) => v.inst_pay3_complete ?? 0 },
    { header: 'Pay3 Partially', accessor: (v) => v.inst_pay3_partially ?? 0 },
    { header: 'Pay3 Pending', accessor: (v) => v.inst_pay3_pending ?? 0 },
  ], [getVendorName]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_Resco_${selectedVolume !== 'all' ? `Vol${selectedVolume}_` : ''}District_Overview`;
  const fileTitle = `UP Resco District-Wise Installation Performance${selectedVolume !== 'all' ? ` (Volume ${selectedVolume})` : ''}`;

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
        title="UP Resco Installation Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Uttar Pradesh Resco Rooftop Solar Installation Operations, District Analysis & Execution Throughput
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Installation' },
          { label: 'Resco' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Uttar Pradesh
            </span>
            <Link
              to={`/vendor-management/up/resco/installation/status-view?status=total-resco-sites${selectedVolume !== 'all' ? `&volume=${selectedVolume}` : ''}`}
              className="ax-btn ax-btn--primary ax-btn--sm"
            >
              Status Register
            </Link>
            <Link to="/vendor-management/up/resco/installation/view-assign" className="ax-btn ax-btn--primary ax-btn--sm">
              Assigned Requests
            </Link>
            <Link
              to={`/vendor-management/up/resco/installation/status-view?status=installed${selectedVolume !== 'all' ? `&volume=${selectedVolume}` : ''}`}
              className="ax-btn ax-btn--primary ax-btn--sm"
            >
              View Installations
            </Link>
            <Link to="/vendor-management/up/resco/installation/assign" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Assign Installation</span>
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

        {/* 2. Operations Filter Bar with Volume Dropdown, District Dropdown & Status Dropdown */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          role="region"
          aria-label="UP Resco Operations Dashboard Filters"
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

              {/* Volume Dropdown Filter (Requested in prompt) */}
              <div className="ax-cluster asw-filter-item">
                <label htmlFor="resco-volume-select" style={labelStyle}>Volume:</label>
                <select
                  id="resco-volume-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedVolume}
                  onChange={(e) => setSelectedVolume(e.target.value)}
                >
                  <option value="all">All Volumes</option>
                  {volumeOptions.map((v) => (
                    <option key={v} value={v}>Volume {v}</option>
                  ))}
                </select>
              </div>

              {/* District Dropdown Filter */}
              <div className="ax-cluster asw-filter-item">
                <label htmlFor="resco-district-select" style={labelStyle}>District:</label>
                <select
                  id="resco-district-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option value="All">All Districts ({districtOptions.length})</option>
                  {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* Status Dropdown Filter */}
              <div className="ax-cluster asw-filter-item">
                <label htmlFor="resco-status-select" style={labelStyle}>Status:</label>
                <select
                  id="resco-status-select"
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
                  onClick={() => { setSelectedVolume('all'); setSelectedDistrict('All'); setSelectedStatus('All'); setTableQuery(''); }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(resco.site_count)}</b> Total Sites across <b style={{ color: 'var(--ax-text-strong)' }}>{filteredDistricts.length}</b> {filteredDistricts.length === 1 ? 'District' : 'Districts'}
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
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="UP Resco Operations Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Uttar Pradesh Resco Rooftop Solar Program</p>
              <h2 className="ax-card__title">Welcome to UP Resco Installation Operations Dashboard</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? (
                  <>
                    UP Resco rooftop solar execution overview for <b>{selectedDistrict}</b>{selectedVolume !== 'all' ? ` (Volume ${selectedVolume})` : ''}: <b>{num(resco.site_count)} rooftop solar sites</b> allocated.
                    <b> {num(resco.complete)} ({pctComplete}%)</b> installed, with <b>{num(resco.verify_approved)}</b> verified approved, <b>{num(resco.doc_approved)}</b> documentation cleared, and <b>{num(resco.inst_pay_complete)}</b> payment settlements.
                  </>
                ) : (
                  <>
                    UP Resco rooftop solar execution overview{selectedVolume !== 'all' ? ` for Volume ${selectedVolume}` : ''}: <b>{num(resco.site_count)} rooftop solar sites</b> allocated across <b>{districtOptions.length} districts</b>.
                    <b> {num(resco.complete)} ({pctComplete}%)</b> installed, with <b>{num(resco.verify_approved)}</b> verified approved, <b>{num(resco.doc_approved)}</b> documentation cleared, and <b>{num(resco.inst_pay_complete)}</b> payment settlements.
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
                  {selectedDistrict !== 'All' ? 'Active Filter Scope' : selectedVolume !== 'all' ? `Volume ${selectedVolume} Scope` : 'UP Operational Scope'}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Allocated Sites</dt>
                <dd className="ax-num">{num(resco.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>Total Rooftop Sites</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed Sites</dt>
                <dd className="ax-num">{num(resco.complete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{pctComplete}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Verify Approved</dt>
                <dd className="ax-num">{num(resco.verify_approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(resco.verify_pending)} In Audit</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. Core KPI Cards: 5 Single Installation Cards + 8 Multi-Status Cards (13 Cards Total) */}
        <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(resco.site_count)} unit="Sites" sub="Total Resco sites" spark={siteSpark} onClick={() => openDrillDown('total-resco-sites', 'Total Sites')} />
        <KpiCard icon={I_USER} tone="cyan" label="Assigned Sites" value={num(resco.assigned)} unit="Sites" sub="Site Assignment Status" onClick={() => openDrillDown('assigned', 'Assigned Sites')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Not Assigned" value={num(resco.not_assigned)} unit="Sites" sub="Site Assignment Status" onClick={() => openDrillDown('not-assigned', 'Not Assigned Sites')} />
        <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(resco.complete)} unit="Sites" sub="Installation Status" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installed', 'Installed Sites')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Pending Installation" value={num(resco.pending)} unit="Sites" sub="Installation Status" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('pending', 'Pending Installation')} />

        {[
          {
            title: 'Verification Status',
            tone: 'cyan' as const,
            icon: I_SHIELD,
            items: [
              { label: 'Approved', val: resco.verify_approved, key: 'verify-approved', color: '#10b981' },
              { label: 'Pending', val: resco.verify_pending, key: 'verify-pending', color: '#f59e0b' },
              { label: 'Rejected', val: resco.verify_reject, key: 'verify-rejected', color: '#ef4444' },
            ],
          },
          {
            title: 'Documents Status',
            tone: 'violet' as const,
            icon: I_DOC,
            items: [
              { label: 'Approved', val: resco.doc_approved, key: 'document-approved', color: '#10b981' },
              { label: 'Pending', val: resco.doc_pending, key: 'document-pending', color: '#f59e0b' },
              { label: 'Rejected', val: resco.doc_reject, key: 'document-rejected', color: '#ef4444' },
            ],
          },
          {
            title: 'Claim 1st Status',
            tone: 'accent' as const,
            icon: I_DOC,
            items: [
              { label: 'Pending', val: resco.inst_claim1_pending, key: 'claim-pending', color: '#f59e0b' },
              { label: 'Approved', val: resco.inst_claim1_approved, key: 'claim-approved', color: '#10b981' },
              { label: 'Rejected', val: resco.inst_claim1_reject, key: 'claim-rejected', color: '#ef4444' },
            ],
          },
          {
            title: 'Claim 2nd Status',
            tone: 'cyan' as const,
            icon: I_DOC,
            items: [
              { label: 'Pending', val: resco.inst_claim2_pending, key: 'claim1-pending', color: '#f59e0b' },
              { label: 'Approved', val: resco.inst_claim2_approved, key: 'claim1-approved', color: '#10b981' },
              { label: 'Rejected', val: resco.inst_claim2_reject, key: 'claim1-rejected', color: '#ef4444' },
            ],
          },
          {
            title: 'Claim 3rd Status',
            tone: 'violet' as const,
            icon: I_DOC,
            items: [
              { label: 'Pending', val: resco.inst_claim3_pending, key: 'claim2-pending', color: '#f59e0b' },
              { label: 'Approved', val: resco.inst_claim3_approved, key: 'claim2-approved', color: '#10b981' },
              { label: 'Reject', val: resco.inst_claim3_reject, key: 'claim2-rejected', color: '#ef4444' },
            ],
          },
          {
            title: 'Payment 1st Status',
            tone: 'emerald' as const,
            icon: I_CREDIT,
            items: [
              { label: 'Complete', val: resco.inst_pay1_complete, key: 'inst-pay1-complete', color: '#10b981' },
              { label: 'Partially', val: resco.inst_pay1_partially, key: 'inst-pay1-partially', color: '#0891b2' },
              { label: 'Pending', val: resco.inst_pay1_pending, key: 'inst-pay1-pending', color: '#f59e0b' },
            ],
          },
          {
            title: 'Payment 2nd Status',
            tone: 'emerald' as const,
            icon: I_CREDIT,
            items: [
              { label: 'Complete', val: resco.inst_pay2_complete, key: 'inst-pay2-complete', color: '#10b981' },
              { label: 'Partially', val: resco.inst_pay2_partially, key: 'inst-pay2-partially', color: '#0891b2' },
              { label: 'Pending', val: resco.inst_pay2_pending, key: 'inst-pay2-pending', color: '#f59e0b' },
            ],
          },
          {
            title: 'Payment 3rd Status',
            tone: 'emerald' as const,
            icon: I_CREDIT,
            items: [
              { label: 'Complete', val: resco.inst_pay3_complete, key: 'inst-pay3-complete', color: '#10b981' },
              { label: 'Partially', val: resco.inst_pay3_partially, key: 'inst-pay3-partially', color: '#0891b2' },
              { label: 'Pending', val: resco.inst_pay3_pending, key: 'inst-pay3-pending', color: '#f59e0b' },
            ],
          },
        ].map((grp) => (
          <KpiCard
            key={grp.title}
            icon={grp.icon}
            tone={grp.tone}
            label={grp.title}
            value={grp.items.map((it) => num(it.val)).join(' / ')}
            sub={grp.items.map((it) => it.label).join(' / ')}
            onClick={() => openDrillDown(grp.items[0].key, `${grp.title} - ${grp.items[0].label}`)}
            segments={grp.items.map((it) => ({
              value: num(it.val),
              label: it.label,
              onClick: () => openDrillDown(it.key, `${grp.title} - ${it.label}`),
            }))}
          />
        ))}

        {/* State Operations Executive Card */}
        <section className="ax-card ax-col--12" role="region" aria-label="UP Resco Operations Overview">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow" style={{ color: 'var(--asw-primary)' }}>State Operations</span>
              <h3 className="ax-card__title">Uttar Pradesh · Resco Rooftop Solar Operations</h3>
              <p className="ax-card__subtitle">{num(resco.complete)} rooftop installations completed across {districtOptions.length} districts in Uttar Pradesh</p>
            </div>
            <Link
              to={`/vendor-management/up/resco/installation/status-view?status=installed${selectedVolume !== 'all' ? `&volume=${selectedVolume}` : ''}`}
              className="ax-btn ax-btn--sm ax-btn--primary"
            >
              View Installation Register ?
            </Link>
          </div>
          <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
            <div className="ax-grid ax-grid--2" style={{ gap: 'var(--ax-space-2)' }}>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Installed & Operational</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {num(resco.complete)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctComplete}%)</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 'var(--ax-radius-md, 8px)' }}>
                <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Pending Execution</small>
                <div style={{ fontSize: 'var(--ax-text-lg)', fontWeight: 700, color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {num(resco.pending)} <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>({pctPending}%)</span>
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
              <b>Verification & Compliance Summary:</b> {num(resco.assigned)} assigned ({num(resco.not_assigned)} unassigned) · {num(resco.verify_approved)} verified approved ({num(resco.verify_pending)} QA pending, {num(resco.verify_reject)} rejected) · {num(resco.doc_approved)} handover docs approved ({num(resco.doc_pending)} pending) · {num(resco.inst_claim_raised)} claims raised · {num(resco.inst_pay_complete)} payments settled ({num(resco.inst_pay_partially)} partial, {num(resco.inst_pay_pending)} pending).
            </div>
          </div>
        </section>

        {/* 6. Charts: District Wise Installations + Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise installations">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Installations</h2>
              <p className="ax-card__subtitle">{num(resco.complete)} installed of {num(resco.site_count)} allocated across {districtOptions.length} districts</p>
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
                    yaxis: { title: { text: 'Solar Installations (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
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
              <p className="ax-card__subtitle">Total {num(resco.site_count)} Rooftop Solar Sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${resco.complete}-${resco.pending}-${resco.verify_reject}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Installed, pending and rejected distribution"
                series={[resco.complete, resco.pending, resco.verify_reject]}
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
                          total: { show: true, label: 'Sites', formatter: () => num(resco.site_count) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
              {[
                { label: 'Installed', sub: 'Completed rooftop sites', v: resco.complete, p: pctComplete, color: LIGHT_GREEN, key: 'complete' },
                { label: 'Pending', sub: 'Awaiting execution', v: resco.pending, p: pctPending, color: LIGHT_AMBER, key: 'pending' },
                { label: 'Rework Required', sub: 'Audit rejected', v: resco.verify_reject, p: pctOf(resco.verify_reject, resco.site_count), color: LIGHT_RED, key: 'verify-reject' },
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
                  key={`monthly-${chartH}-${monthlyInstallations.map((m: any) => `${m.month_year}-${m.monthly_installations}`).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  ariaLabel="Monthly installations area chart"
                  series={[
                    {
                      name: 'Monthly Installed Sites',
                      data: monthlyInstallations.map((m: any) => m.monthly_installations || 0),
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
                      categories: monthlyInstallations.map((m: any) => m.month_year),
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

        {/* Resco Workflow Milestones */}
        <section className="ax-card ax-col--4" role="region" aria-label="Resco Workflow Milestones">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Workflow Lifecycle</span>
              <h2 className="ax-card__title">Resco Milestones</h2>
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
              <h2 className="ax-card__title">District Wise Resco Summary (Complete Response Data)</h2>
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
            <table className="ax-table ax-table--hover" style={{ minWidth: 2600, whiteSpace: 'nowrap' }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Assigned</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Verify Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Document Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedDistricts.map((d, idx) => (
                  <tr
                    key={d.district}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDrillDown('installed', 'District Installations', d.district)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('installed', 'District Installations', d.district); } }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{d.district}</b></td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total-resco-sites', 'Total Sites', d.district); }}>{num(d.site_count || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('assigned', 'Total Assigned', d.district); }}>{num(d.assigned || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installed', 'Total Installed', d.district); }}>{num(d.complete || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pending', 'Pending Installation', d.district); }}>{num(d.pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('verify-approved', 'Verify Approved', d.district); }}>{num(d.verify_approved || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('verify-pending', 'Verify Pending', d.district); }}>{num(d.verify_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('verify-rejected', 'Verify Reject', d.district); }}>{num(d.verify_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('document-approved', 'Document Approved', d.district); }}>{num(d.doc_approved || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('document-pending', 'Document Pending', d.district); }}>{num(d.doc_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('document-rejected', 'Document Reject', d.district); }}>{num(d.doc_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_claim1_approved || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_claim1_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.inst_claim1_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_claim2_approved || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_claim2_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.inst_claim2_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_claim3_approved || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_claim3_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(d.inst_claim3_reject || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_pay1_complete || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(d.inst_pay1_partially || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_pay1_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_pay2_complete || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(d.inst_pay2_partially || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_pay2_pending || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(d.inst_pay3_complete || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(d.inst_pay3_partially || 0)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(d.inst_pay3_pending || 0)}</td>
                  </tr>
                ))}
                {!loading && pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={30} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableDistricts.length} Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, d) => a + (Number(d.site_count) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.assigned) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.verify_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.verify_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.verify_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.doc_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.doc_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.doc_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim1_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim1_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim1_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim2_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim2_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim2_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim3_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim3_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_claim3_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay1_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay1_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay1_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay2_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay2_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay2_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay3_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay3_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableDistricts.reduce((a, d) => a + (Number(d.inst_pay3_pending) || 0), 0))}</td>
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

        {/* 9. Vendor-Wise Performance Table */}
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
                  onExportCSV={() => exportToCSV(tableVendors, vendorCols, `UP_Resco_Vendor_Performance_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableVendors, vendorCols, `UP_Resco_Vendor_Performance_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableVendors, vendorCols, 'UP Resco Vendor-Wise Performance')}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ minWidth: 2500, whiteSpace: 'nowrap' }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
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
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 1 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 2 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Approved</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Claim 3 Reject</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay1 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay2 Pending</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Complete</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Partially</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Pay3 Pending</th>
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v, idx) => {
                  const vName = v.vendors?.name || v.vendor_name || getVendorName(v.inst_vendor);
                  return (
                    <tr
                      key={String(v.inst_vendor)}
                      className="ax-table__row"
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrillDown('installed', 'Vendor Installations', undefined, v.inst_vendor)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('installed', 'Vendor Installations', undefined, v.inst_vendor); } }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ax-table__td">{(currentVendorPage - 1) * vendorPageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{vName}</b></td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{num(v.site_count || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.complete || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.verify_approved || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.verify_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.verify_reject || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.doc_approved || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.doc_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.doc_reject || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_claim1_approved || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_claim1_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.inst_claim1_reject || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_claim2_approved || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_claim2_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.inst_claim2_reject || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_claim3_approved || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_claim3_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)', fontWeight: 600 }}>{num(v.inst_claim3_reject || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_pay1_complete || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(v.inst_pay1_partially || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_pay1_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_pay2_complete || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(v.inst_pay2_partially || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_pay2_pending || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)', fontWeight: 600 }}>{num(v.inst_pay3_complete || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)', fontWeight: 600 }}>{num(v.inst_pay3_partially || 0)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)', fontWeight: 600 }}>{num(v.inst_pay3_pending || 0)}</td>
                    </tr>
                  );
                })}
                {!loading && pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={29} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendor performance records match your search.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableVendors.length} Vendors)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((s, v) => s + (Number(v.site_count) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.verify_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.verify_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.verify_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.doc_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.doc_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.doc_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim1_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim1_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim1_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim2_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim2_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim2_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim3_approved) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim3_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-red, #ef4444)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_claim3_reject) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay1_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay1_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay1_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay2_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay2_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay2_pending) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-emerald, #10b981)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay3_complete) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-cyan, #0891b2)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay3_partially) || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(tableVendors.reduce((s, v) => s + (Number(v.inst_pay3_pending) || 0), 0))}</td>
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

        {/* 10. District Quick-Access (Leaderboard) */}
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
                <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill">{num(resco.complete)} Installed</span>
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
                      const matched = districtwise.find((x) => x.district.toLowerCase() === (d.district || '').toLowerCase());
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
              <Link to="/vendor-management/up/resco/installation/assign" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Assign New Work Order</span>
                <span>+</span>
              </Link>
              <Link to="/vendor-management/up/resco/installation/view-assign" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>View Assigned Work Orders</span>
                <span>?</span>
              </Link>
              <Link
                to={`/vendor-management/up/resco/installation/status-view?status=installed${selectedVolume !== 'all' ? `&volume=${selectedVolume}` : ''}`}
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{ justifyContent: 'space-between', padding: '10px 14px' }}
              >
                <span>Review Master Installation Registry</span>
                <span>??</span>
              </Link>
              <Link to="/vendor-management/up/resco/installation/view-claim" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>Submit & Disburse Payment Claim</span>
                <span>?</span>
              </Link>
              <Link to="/vendor-management/up/resco/installation/view-payment" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between', padding: '10px 14px' }}>
                <span>View Disbursed Payments & Invoices</span>
                <span>??</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default UPRescoInstallationDashboard;
