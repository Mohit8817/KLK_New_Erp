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
const inr = (x: number | string | undefined | null) => {
  const n = Number(x ?? 0);
  return `₹${(Number.isFinite(n) ? n : 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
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
  value: ReactNode;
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
  sanction_load?: number;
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
  survey_done: number;
  survey_pending: number;
  wo_done: number;
  wo_pending: number;
  feasible_yes: number;
  feasible_no: number;
  doc_done: number;
  doc_pending: number;
  jcr_done: number;
  jcr_pending: number;
  scada_done: number;
  scada_pending: number;
  inspection_done: number;
  inspection_pending: number;
  supply_done?: number;
  supply_not_done?: number;
  supply_payment_done?: number;
  supply_payment_not_done?: number;
  installation_payment_done?: number;
  installation_payment_not_done?: number;
  performance_equity_done?: number;
  performance_equity_not_done?: number;
  site_pending?: number;
  ntp_done?: number;
  ntp_pending?: number;
  invoice_done?: number;
  invoice_pending?: number;
  payment45_done?: number;
  payment45_pending?: number;
  scada_7days_done?: number;
  scada_7days_pending?: number;
  scada_90days_done?: number;
  scada_90days_pending?: number;
  goa_material_payment?: number;
  metering_status?: number;
  rms_status?: number;
  abc_format?: number;
  geo_image_status?: number;
  insurance?: number;
  ic_bill_submit?: number;
  bill_i_no?: number;
  ic_payment?: number;
  site_cancel?: number;
  amc_1st_2_done?: number;
  amc_2nd_2_done?: number;
  amc_3rd_2_done?: number;
  amc_4th_2_done?: number;
  amc_5th_2_done?: number;
  ssl_wo_recieved?: number;
  ssl_inst_inspect?: number;
  pay_40?: number;
  pay_5?: number;
  pay_25?: number;
  amc_1st_6?: number;
  amc_2nd_6?: number;
  amc_3rd_6?: number;
  amc_4th_6?: number;
  amc_5th_6?: number;
  raw?: Record<string, any>;
}

interface BlockSummaryRow extends DistrictSummaryRow {
  block: string;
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

interface LotSummaryRow extends DistrictSummaryRow {
  lot: string;
}

interface VolumeSummaryRow extends DistrictSummaryRow {
  volume: string;
}

function mapBreakdownMetrics(d: any, separateScada = false) {
  const siteCount = Number(d.site_count ?? d.total ?? d.total_site ?? d.light_count ?? 0);
  const totalAssigned = Number(
    d.total_assigned ?? d.wo_status_done ?? d.wo_done ?? d.ntp_done ?? d.assigned ?? 0
  );
  const surveyDone = Number(d.survey_done ?? 0);
  const woDone = Number(d.wo_done ?? d.wo_status_done ?? d.total_assigned ?? 0);
  const feasibleYes = Number(d.feasible_yes ?? 0);
  const feasibleNo = Number(d.feasible_no ?? d.site_reject ?? d.site_cancel ?? 0);
  const instComplete = Number(d.count_install ?? d.inst_complete ?? d.installation_done ?? d.installed ?? d.complete ?? d.inst_status ?? 0);
  const materialDone = Number(d.count_material_dispatch ?? d.material_dispatch ?? d.material_status_done ?? d.material_done ?? d.supply_done ?? d.material_status ?? 0);
  const docDone = Number(d.doc_done ?? d.inst_doc_complete ?? d.inst_doc_done ?? d.doc_submit ?? 0);
  const jcrDone = Number(d.jcr_done ?? 0);
  const inspectionDone = Number(d.inspection_done ?? d.verify_approved ?? 0);
  const supplyDone = Number(d.supply_done ?? materialDone);
  const supplyNotDone = Number(d.supply_not_done ?? d.material_pending ?? Math.max(0, siteCount - supplyDone));
  const supplyPayDone = Number(d.supply_payment_done ?? 0);
  const supplyPayNotDone = Number(d.supply_payment_not_done ?? 0);
  const instPayDone = Number(d.installation_payment_done ?? 0);
  const instPayNotDone = Number(d.installation_payment_not_done ?? d.installation_payment_pending ?? 0);
  const perfEquityDone = Number(d.performance_equity_done ?? 0);
  const perfEquityNotDone = Number(d.performance_equity_not_done ?? 0);
  const pay90Done = Number(
    d.inst_pay80_complete ?? d.pay90_done ?? d.payment90_done ?? d.payment_90_done ?? d.pole_status_done ?? 0
  );
  const pay10Done = Number(
    d.inst_pay20_complete ?? d.pay10_done ?? d.payment10_done ?? d.payment_10_done ?? (separateScada ? 0 : d.scada_done) ?? 0
  );
  const scadaDone = Number(d.scada_done ?? 0);

  return {
    site_count: siteCount,
    sanction_load: Number(d.sanction_load ?? 0),
    total_assigned: totalAssigned,
    site_not_assigned: Math.max(0, siteCount - totalAssigned),
    material_dispatch: materialDone,
    material_pending: Number(d.count_material_not_dispatch ?? d.material_pending ?? d.material_status_pending ?? d.supply_not_done ?? Math.max(0, siteCount - materialDone)),
    inst_complete: instComplete,
    inst_pending: Number(d.count_not_install ?? d.inst_pending ?? d.installation_pending ?? d.installation_not_done ?? d.not_installed ?? d.pending ?? Math.max(0, siteCount - instComplete)),
    verify_approved: Number(d.verify_approved ?? d.inspection_done ?? d.jcr_done ?? d.doc_submit ?? 0),
    verify_pending: Number(d.verify_pending ?? d.inspection_pending ?? d.inspection_not_done ?? d.jcr_pending ?? d.doc_pending ?? 0),
    verify_reject: Number(d.verify_reject ?? d.feasible_no ?? d.site_reject ?? d.site_cancel ?? 0),
    inst_pay80_complete: pay90Done,
    inst_pay20_complete: pay10Done,
    inst_pay80_pending: Number(
      d.inst_pay80_pending ?? d.pay90_pending ?? d.payment90_pending ?? d.payment_90_pending ?? d.pole_status_pending ?? Math.max(0, siteCount - pay90Done)
    ),
    inst_pay20_pending: Number(
      d.inst_pay20_pending ?? d.pay10_pending ?? d.payment10_pending ?? d.payment_10_pending ?? (separateScada ? undefined : d.scada_pending) ?? Math.max(0, siteCount - pay10Done)
    ),
    survey_done: surveyDone,
    survey_pending: Number(d.survey_pending ?? Math.max(0, siteCount - surveyDone)),
    wo_done: woDone,
    wo_pending: Number(d.wo_pending ?? d.wo_status_pending ?? Math.max(0, siteCount - woDone)),
    feasible_yes: feasibleYes,
    feasible_no: feasibleNo,
    doc_done: docDone,
    doc_pending: Number(d.doc_pending ?? d.inst_doc_pending ?? Math.max(0, siteCount - docDone)),
    jcr_done: jcrDone,
    jcr_pending: Number(d.jcr_pending ?? Math.max(0, siteCount - jcrDone)),
    scada_done: scadaDone,
    scada_pending: Number(d.scada_pending ?? Math.max(0, siteCount - scadaDone)),
    inspection_done: inspectionDone,
    inspection_pending: Number(d.inspection_pending ?? d.inspection_not_done ?? d.verify_pending ?? Math.max(0, siteCount - inspectionDone)),
    supply_done: supplyDone,
    supply_not_done: supplyNotDone,
    supply_payment_done: supplyPayDone,
    supply_payment_not_done: supplyPayNotDone,
    installation_payment_done: instPayDone,
    installation_payment_not_done: instPayNotDone,
    performance_equity_done: perfEquityDone,
    performance_equity_not_done: perfEquityNotDone,
    site_pending: Number(d.site_pending ?? Math.max(0, siteCount - feasibleYes - feasibleNo)),
    ntp_done: Number(d.ntp_done ?? 0),
    ntp_pending: Number(d.ntp_pending ?? Math.max(0, siteCount - Number(d.ntp_done ?? 0))),
    invoice_done: Number(d.invoice_done ?? 0),
    invoice_pending: Number(d.invoice_pending ?? Math.max(0, siteCount - Number(d.invoice_done ?? 0))),
    payment45_done: Number(d.payment45_done ?? 0),
    payment45_pending: Number(d.payment45_pending ?? 0),
    scada_7days_done: Number(d.scada_7days_done ?? 0),
    scada_7days_pending: Number(d.scada_7days_pending ?? Math.max(0, siteCount - Number(d.scada_7days_done ?? 0))),
    scada_90days_done: Number(d.scada_90days_done ?? 0),
    scada_90days_pending: Number(d.scada_90days_pending ?? Math.max(0, siteCount - Number(d.scada_90days_done ?? 0))),
    goa_material_payment: Number(d.count_material_payment ?? d.material_payment ?? 0),
    metering_status: Number(d.metering_status ?? 0),
    rms_status: Number(d.rms_status ?? 0),
    abc_format: Number(d.abc_format ?? 0),
    geo_image_status: Number(d.geo_image_status ?? 0),
    insurance: Number(d.insurance ?? 0),
    ic_bill_submit: Number(d.ic_bill_submit ?? 0),
    bill_i_no: Number(d.bill_i_no ?? 0),
    ic_payment: Number(d.ic_payment ?? 0),
    site_cancel: Number(d.site_cancel ?? 0),
    amc_1st_2_done: Number(d.amc_1st_2_done ?? 0),
    amc_2nd_2_done: Number(d.amc_2nd_2_done ?? 0),
    amc_3rd_2_done: Number(d.amc_3rd_2_done ?? 0),
    amc_4th_2_done: Number(d.amc_4th_2_done ?? 0),
    amc_5th_2_done: Number(d.amc_5th_2_done ?? 0),
    ssl_wo_recieved: Number(d.wo_recieved ?? 0),
    ssl_wo_not_recieved: Number(d.wo_not_recieved ?? Math.max(0, siteCount - Number(d.wo_recieved ?? 0))),
    ssl_inst_inspect: Number(d.installation_inspect ?? 0),
    ssl_inst_not_inspect: Number(d.installation_not_inspect ?? Math.max(0, siteCount - Number(d.installation_inspect ?? 0))),
    pay_40: Number(d.pay_40 ?? 0),
    pay_not_40: Number(d.pay_not_40 ?? Math.max(0, siteCount - Number(d.pay_40 ?? 0))),
    pay_5: Number(d.pay_5 ?? 0),
    pay_not_5: Number(d.pay_not_5 ?? Math.max(0, siteCount - Number(d.pay_5 ?? 0))),
    pay_25: Number(d.pay_25 ?? 0),
    pay_not_25: Number(d.pay_not_25 ?? Math.max(0, siteCount - Number(d.pay_25 ?? 0))),
    amc_1st_6: Number(d.amc_1st_6 ?? 0),
    amc_not_1st_6: Number(d.amc_not_1st_6 ?? Math.max(0, siteCount - Number(d.amc_1st_6 ?? 0))),
    amc_2nd_6: Number(d.amc_2nd_6 ?? 0),
    amc_not_2nd_6: Number(d.amc_not_2nd_6 ?? Math.max(0, siteCount - Number(d.amc_2nd_6 ?? 0))),
    amc_3rd_6: Number(d.amc_3rd_6 ?? 0),
    amc_not_3rd_6: Number(d.amc_not_3rd_6 ?? Math.max(0, siteCount - Number(d.amc_3rd_6 ?? 0))),
    amc_4th_6: Number(d.amc_4th_6 ?? 0),
    amc_not_4th_6: Number(d.amc_not_4th_6 ?? Math.max(0, siteCount - Number(d.amc_4th_6 ?? 0))),
    amc_5th_6: Number(d.amc_5th_6 ?? 0),
    amc_not_5th_6: Number(d.amc_not_5th_6 ?? Math.max(0, siteCount - Number(d.amc_5th_6 ?? 0))),
  };
}

function findSummaryObject(raw: any): Record<string, any> {
  if (!raw || typeof raw !== 'object') return {};
  if (raw.query && typeof raw.query === 'object' && !Array.isArray(raw.query)) return raw.query;
  if (raw.ssl && typeof raw.ssl === 'object' && !Array.isArray(raw.ssl)) return raw.ssl;
  if (raw.shl && typeof raw.shl === 'object' && !Array.isArray(raw.shl)) return raw.shl;
  if (raw.shldatas && typeof raw.shldatas === 'object' && !Array.isArray(raw.shldatas)) return raw.shldatas;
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
  const [errorStatus, setErrorStatus] = useState<number | undefined>(undefined);
  const [actionMsg, setActionMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [zipDownloading, setZipDownloading] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const [selectedVolume, setSelectedVolume] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');
  const [blockTableQuery, setBlockTableQuery] = useState<string>('');
  const [vendorTableQuery, setVendorTableQuery] = useState<string>('');
  const [phaseTableQuery, setPhaseTableQuery] = useState<string>('');
  const [lotTableQuery, setLotTableQuery] = useState<string>('');
  const [volumeTableQuery, setVolumeTableQuery] = useState<string>('');
  const [tripuraTableQuery, setTripuraTableQuery] = useState<string>('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const isPunjabSsl = config.key === 'punjab.dashboard.ssl';
  const isAssamSwp = config.key === 'assam.dashboard.swp';
  const isArunachalShl = config.key === 'arunachal.dashboard.shl';
  const isKarnatakaSwp = config.key === 'karnataka.dashboard.swp';
  const isMaharashtraSwp = config.key === 'maharashtra.dashboard.swp';
  const isTripuraShl = config.key === 'tripura.dashboard.shl';
  const isGoaSrt = config.key === 'goa.dashboard.srt';
  const isBiharSrt = config.key === 'bihar.dashboard.srt';
  const isBiharSsl = config.key === 'bihar.dashboard.ssl';
  const isBiharUla = config.key === 'bihar.dashboard.ula';
  const isSrtWithMetrics = isGoaSrt || isBiharSrt;
  const srtStatusKey = (goaKey: string, biharKey: string) => (isBiharSrt ? biharKey : goaKey);
  const isHimachalSsl = config.key === 'himachal.dashboard.ssl';
  const isHimachalShl = config.key === 'himachal.dashboard.shl';
  const isHimachal = isHimachalSsl || isHimachalShl;
  const isUpSsl = config.key === 'up.dashboard.ssl';
  const isUpKusumB = config.key === 'up.dashboard.kusum-b';
  const isUpKusumC = config.key === 'up.dashboard.kusum-c';
  const isUpResco = config.key === 'up.dashboard.resco';
  const completeStatusKey =
    isGoaSrt || isBiharUla
      ? 'install'
      : isBiharSrt
      ? 'installed'
      : isHimachal || isBiharSsl
      ? 'installation-done'
      : isPunjabSsl || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp
      ? 'installation-done'
      : isAssamSwp
      ? 'installed'
      : isTripuraShl
      ? 'status-yes'
      : 'complete';
  const pendingStatusKey =
    isGoaSrt || isBiharUla
      ? 'not-install'
      : isBiharSrt
      ? 'not-installed'
      : isHimachal || isBiharSsl
      ? 'installation-not-done'
      : isPunjabSsl || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp
      ? 'installation-pending'
      : isAssamSwp
      ? 'not-installed'
      : isTripuraShl
      ? 'status-no'
      : 'pending';
  const verifyApprovedKey =
    isGoaSrt || isBiharUla
      ? 'meter-install'
      : isBiharSrt
      ? 'metering-done'
      : isBiharSsl
      ? 'installation-inspection-done'
      : isHimachal || isPunjabSsl || isArunachalShl || isMaharashtraSwp
      ? 'inspection-done'
      : isAssamSwp
      ? 'jcr-done'
      : isKarnatakaSwp
      ? 'doc-submit'
      : isTripuraShl
      ? 'y1-cmc-done'
      : 'verify-approved';
  const verifyPendingKey =
    isGoaSrt || isBiharUla
      ? 'meter-not-install'
      : isBiharSrt
      ? 'metering-pending'
      : isBiharSsl
      ? 'installation-inspection-not-done'
      : isHimachal
      ? 'inspection-not-done'
      : isPunjabSsl || isArunachalShl || isMaharashtraSwp
      ? 'inspection-pending'
      : isAssamSwp
      ? 'jcr-pending'
      : isKarnatakaSwp
      ? 'doc-pending'
      : isTripuraShl
      ? 'y1-cmc-pending'
      : 'verify-pending';
  const pay80DoneKey = isHimachalSsl
    ? 'on-supply-payment-done'
    : isHimachalShl
    ? 'installation-payment-done'
    : isPunjabSsl
    ? 'pole-done'
    : isAssamSwp || isTripuraShl
    ? 'pay90-done'
    : isMaharashtraSwp
    ? 'payment-90-done'
    : isKarnatakaSwp
    ? 'payment90-done'
    : 'inst-pay80-complete';
  const pay80PendKey = isHimachalSsl
    ? 'on-supply-payment-pending'
    : isHimachalShl
    ? 'installation-payment-pending'
    : isPunjabSsl
    ? 'pole-pending'
    : isAssamSwp || isTripuraShl
    ? 'pay90-pending'
    : isMaharashtraSwp
    ? 'payment-90-pending'
    : isKarnatakaSwp
    ? 'payment90-pending'
    : 'inst-pay80-pending';
  const pay20DoneKey = isHimachalSsl
    ? 'installation-payment-done'
    : isAssamSwp
    ? 'pay10-done'
    : isMaharashtraSwp
    ? 'payment-10-done'
    : isKarnatakaSwp
    ? 'payment10-done'
    : 'inst-pay20-complete';
  const pay20PendKey = isHimachalSsl
    ? 'installation-payment-pending'
    : isAssamSwp
    ? 'pay10-pending'
    : isMaharashtraSwp
    ? 'payment-10-pending'
    : isKarnatakaSwp
    ? 'payment10-pending'
    : 'inst-pay20-pending';

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    let endpoint = config.apis.dashboard || config.apis.list;
    if (endpoint && selectedVolume !== 'all') {
      const volParam = isMaharashtraSwp ? 'volume[]' : 'volume';
      endpoint += `${endpoint.includes('?') ? '&' : '?'}${volParam}=${encodeURIComponent(selectedVolume)}`;
    }
    const res = await mainPortalService.fetchDashboard(endpoint);
    let listRows = res.rows;
    const hasDashboardBreakdown =
      res.apiConnected &&
      (listRows.length > 0 ||
        Array.isArray(res.summary?.districtwise) ||
        Array.isArray(res.summary?.divisionwise) ||
        Array.isArray(res.summary?.districts) ||
        Array.isArray(res.summary?.vendorswise) ||
        Array.isArray(res.summary?.vendors) ||
        Array.isArray(res.summary?.phasewise) ||
        Array.isArray(res.summary?.phases) ||
        Array.isArray(res.summary?.volumewise) ||
        Boolean(res.summary?.swp || res.summary?.shl || res.summary?.ssl || res.summary?.query));
    if (!hasDashboardBreakdown && res.apiConnected && config.apis.list && config.apis.list !== endpoint) {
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
    setErrorStatus(res.errorStatus);
    setUpdatedAt(new Date());
    setLoading(false);
  }, [config.apis.dashboard, config.apis.list, selectedVolume, isMaharashtraSwp]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleDownloadAllImages = async () => {
    const ep = config.apis.actions?.downloadAllImages;
    if (!ep || typeof ep !== 'string') return;
    setZipDownloading(true);
    setActionMsg(null);
    try {
      await mainPortalService.downloadFile(ep, `${config.state}_Images.zip`);
      setActionMsg({ type: 'success', text: 'Images ZIP downloaded successfully.' });
    } catch (err: any) {
      setActionMsg({ type: 'error', text: err?.message || 'Unable to download images ZIP.' });
    } finally {
      setZipDownloading(false);
    }
  };

  const [sslBlockTab, setSslBlockTab] = useState<'progress' | 'pendencies'>('progress');
  const [sslPhaseTab, setSslPhaseTab] = useState<'progress' | 'pendencies'>('progress');

  const openDrillDown = (
    statusKey: string,
    label?: string,
    district?: string,
    drillMode?: 'district' | 'block' | 'vendor' | 'phase' | 'lot' | 'division' | 'volume',
    drillValue?: string
  ) => {
    const baseDashboardRoute = config.route?.startsWith('/main-portal/') ? config.route.replace(/\/+$/, '') : '';
    const targetRoute = baseDashboardRoute ? `${baseDashboardRoute}/status-view` : config.viewRoute || config.quickLinks?.[0]?.to;
    if (targetRoute) {
      const params = new URLSearchParams();
      params.set(
        'status',
        isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp || isTripuraShl || isGoaSrt || isHimachal || isBiharSrt || isBiharSsl || isBiharUla
          ? statusKey || 'total'
          : (statusKey || 'total').replace(/-/g, '_')
      );
      if (label) params.set('label', label);
      if (selectedVolume && selectedVolume !== 'all') params.set('volume', selectedVolume);
      const fallbackMode = isMaharashtraSwp ? 'division' : 'district';
      const effMode = drillMode || (district && district !== 'All' ? fallbackMode : selectedDistrict !== 'All' ? fallbackMode : undefined);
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

  // Normalized Districtwise data (uses backend districtwise[] / districts[] or aggregates from flat rows[])
  const districtwise: DistrictSummaryRow[] = useMemo(() => {
    const rawDistrictList = Array.isArray(rawPayload?.districtwise)
      ? rawPayload.districtwise
      : Array.isArray(rawPayload?.divisionwise)
      ? rawPayload.divisionwise
      : Array.isArray(rawPayload?.districts)
      ? rawPayload.districts
      : [];
    if (rawDistrictList.length > 0) {
      return rawDistrictList.map((d: any) => ({
        district: d.district || d.division_name || 'Unknown',
        ...mapBreakdownMetrics(d, isAssamSwp),
        raw: d,
      }));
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
            survey_done: 0,
            survey_pending: 0,
            wo_done: 0,
            wo_pending: 0,
            feasible_yes: 0,
            feasible_no: 0,
            doc_done: 0,
            doc_pending: 0,
            jcr_done: 0,
            jcr_pending: 0,
            scada_done: 0,
            scada_pending: 0,
            inspection_done: 0,
            inspection_pending: 0,
          });
        }
        const entry = grouped.get(dist)!;
        entry.site_count += 1;
        const st = String(r.status ?? r.inst_status ?? '').toLowerCase();
        if (['1', 'yes', 'completed', 'approved', 'installed', 'install'].includes(st)) entry.inst_complete += 1;
        else entry.inst_pending += 1;
        if (Number(r.wo_status ?? 0) === 1 || r.project_officer || r.vendor_name || r.assigned_to || r.inst_vendor || r.vendors?.name) {
          entry.total_assigned += 1;
        } else {
          entry.site_not_assigned += 1;
        }
        if (Number(r.wo_status ?? 0) === 1) entry.wo_done += 1;
        else entry.wo_pending += 1;
        if (Number(r.survey_status ?? 0) === 1) entry.survey_done += 1;
        else entry.survey_pending += 1;
        if (Number(r.feasible_status ?? 0) === 1) entry.feasible_yes += 1;
        else entry.feasible_no += 1;
        if (Number(r.inst_doc_status ?? 0) === 1) entry.doc_done += 1;
        else entry.doc_pending += 1;
        if (Number(r.jcr_status ?? 0) === 1) entry.jcr_done += 1;
        else entry.jcr_pending += 1;
        if (Number(r.scada_upload ?? 0) === 1) entry.scada_done += 1;
        else entry.scada_pending += 1;
        if (Number(r.pay10_status ?? 0) === 1) entry.inst_pay20_complete += 1;
        else entry.inst_pay20_pending += 1;
        if (
          r.luminiary_no ||
          r.panel_no ||
          r.battery_no ||
          Number(r.material ?? r.material_status ?? r.material_supply ?? 0) === 1
        ) {
          entry.material_dispatch += 1;
        } else {
          entry.material_pending += 1;
        }
        if (
          String(r.pay_90 ?? '').toUpperCase() === 'YES' ||
          Number(r.pay90_status ?? r.payment90_done ?? r.invoice_90_payment ?? 0) === 1
        ) {
          entry.inst_pay80_complete += 1;
        } else {
          entry.inst_pay80_pending += 1;
        }
        if (String(r.y1_1q_cmc ?? '').toUpperCase() === 'YES' || Number(r.inspection_status ?? r.jcr_status ?? 0) === 1) {
          entry.verify_approved += 1;
          entry.inspection_done += 1;
        } else {
          entry.verify_pending += 1;
          entry.inspection_pending += 1;
        }
      });
      return Array.from(grouped.values());
    }

    return [];
  }, [rawPayload?.districtwise, rawPayload?.divisionwise, rawPayload?.districts, rows, isAssamSwp]);

  const vendorswise: VendorSummaryRow[] = useMemo(() => {
    const rawVendors = Array.isArray(rawPayload?.vendorswise)
      ? rawPayload.vendorswise
      : Array.isArray(rawPayload?.vendorwise)
      ? rawPayload.vendorwise
      : (isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla) && Array.isArray(rawPayload?.vendors)
      ? rawPayload.vendors
      : [];
    return rawVendors.map((v: any) => {
      const vId = String(v.inst_vendor ?? v.vendor_id ?? v.vendor ?? v.installed_by ?? v.firm ?? v.vendors?.id ?? '');
      const metrics = mapBreakdownMetrics(v, isAssamSwp);
      return {
        inst_vendor: vId,
        district: vId,
        name:
          vendorMap.get(vId) ||
          v.vendors?.name ||
          v.vendor_name ||
          v.firm ||
          v.name ||
          (vId === 'NA' || !vId ? 'NA' : isAssamSwp || isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla || isMaharashtraSwp ? vId : `Vendor #${vId}`),
        today_install: todayInstallMap.get(vId) ?? Number(v.today_install || 0),
        ...metrics,
        raw: v,
        total_assigned: Number(
          v.total_assigned ?? v.wo_status_done ?? v.wo_done ?? v.ntp_done ?? metrics.site_count
        ),
      };
    });
  }, [rawPayload?.vendorswise, rawPayload?.vendorwise, rawPayload?.vendors, vendorMap, todayInstallMap, isAssamSwp, isGoaSrt, isBiharSrt, isBiharSsl, isBiharUla, isMaharashtraSwp]);

  const phasewise: PhaseSummaryRow[] = useMemo(() => {
    const rawPhases = Array.isArray(rawPayload?.phasewise)
      ? rawPayload.phasewise
      : Array.isArray(rawPayload?.phases)
      ? rawPayload.phases
      : [];
    if (rawPhases.length > 0) {
      return rawPhases.map((p: any) => {
        const metrics = mapBreakdownMetrics(p, isAssamSwp);
        return {
          phase: String(p.phase ?? 'N/A'),
          district: String(p.phase ?? 'N/A'),
          ...metrics,
          total_assigned: Number(
            p.total_assigned ?? p.wo_status_done ?? p.wo_done ?? p.ntp_done ?? metrics.site_count
          ),
        };
      });
    }
    if (isArunachalShl && rows.length > 0) {
      const grouped = new Map<string, PhaseSummaryRow>();
      rows.forEach((r) => {
        const ph = String(r.phase || 'N/A').trim() || 'N/A';
        if (!grouped.has(ph)) {
          grouped.set(ph, {
            phase: ph,
            district: ph,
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
            survey_done: 0,
            survey_pending: 0,
            wo_done: 0,
            wo_pending: 0,
            feasible_yes: 0,
            feasible_no: 0,
            doc_done: 0,
            doc_pending: 0,
            jcr_done: 0,
            jcr_pending: 0,
            scada_done: 0,
            scada_pending: 0,
            inspection_done: 0,
            inspection_pending: 0,
          });
        }
        const entry = grouped.get(ph)!;
        entry.site_count += 1;
        if (Number(r.wo_status ?? 0) === 1) entry.wo_done += 1;
        else entry.wo_pending += 1;
        if (Number(r.material_status ?? 0) === 1) entry.material_dispatch += 1;
        else entry.material_pending += 1;
        if (Number(r.inst_status ?? 0) === 1) entry.inst_complete += 1;
        else entry.inst_pending += 1;
        if (Number(r.inspection_status ?? 0) === 1) {
          entry.inspection_done += 1;
          entry.verify_approved += 1;
        } else {
          entry.inspection_pending += 1;
          entry.verify_pending += 1;
        }
      });
      return Array.from(grouped.values());
    }
    return [];
  }, [rawPayload?.phasewise, rawPayload?.phases, isAssamSwp, isArunachalShl, rows]);

  const lotwise: LotSummaryRow[] = useMemo(() => {
    if (!Array.isArray(rawPayload?.lotwise)) return [];
    return rawPayload.lotwise.map((l: any) => {
      const metrics = mapBreakdownMetrics(l);
      return {
        lot: String(l.lot ?? 'N/A'),
        district: String(l.lot ?? 'N/A'),
        ...metrics,
        total_assigned: Number(
          l.total_assigned ?? l.wo_status_done ?? l.wo_done ?? l.ntp_done ?? metrics.site_count
        ),
      };
    });
  }, [rawPayload?.lotwise]);

  const blockwise: BlockSummaryRow[] = useMemo(() => {
    const rawBlocks = Array.isArray(rawPayload?.blocks)
      ? rawPayload.blocks
      : Array.isArray(rawPayload?.block)
      ? rawPayload.block
      : [];
    if (rawBlocks.length === 0) return [];
    return rawBlocks.map((b: any) => ({
      block: String(b.block || 'Unknown'),
      district: String(b.block || 'Unknown'),
      ...mapBreakdownMetrics(b, false),
      raw: b,
    }));
  }, [rawPayload?.blocks, rawPayload?.block]);

  const volumewise: VolumeSummaryRow[] = useMemo(() => {
    if (!Array.isArray(rawPayload?.volumewise)) return [];
    return rawPayload.volumewise.map((v: any) => ({
      volume: String(v.volume ?? 'N/A'),
      district: String(v.volume ?? 'N/A'),
      ...mapBreakdownMetrics(v, false),
      raw: v,
    }));
  }, [rawPayload?.volumewise]);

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
    const rawVol = Array.isArray(rawPayload?.volumes)
      ? rawPayload.volumes
      : Array.isArray(rawPayload?.vol)
      ? rawPayload.vol
      : Array.isArray(rawPayload?.volumewise) && rawPayload.volumewise.length > 0
      ? rawPayload.volumewise.map((v: any) => v.volume)
      : isMaharashtraSwp
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']
      : [];
    return [...new Set(rawVol.map((v: any) => String(v)))].sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
  }, [rawPayload?.volumes, rawPayload?.vol, rawPayload?.volumewise, isMaharashtraSwp]);

  const goaQuery = useMemo(() => {
    const baseQuery = (rawPayload?.query && typeof rawPayload.query === 'object' ? rawPayload.query : {}) as Record<string, any>;
    if (!(isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla) || (selectedDistrict === 'All' && selectedStatus === 'All')) {
      return baseQuery;
    }
    const agg: Record<string, number> = {};
    filteredDistricts.forEach((d) => {
      if (!d.raw) return;
      Object.entries(d.raw).forEach(([k, val]) => {
        if (k === 'district' || k === 'phase' || k === 'vendor' || k === 'vendors' || k === 'block' || k === 'installed_by') return;
        const n = Number(val);
        if (!Number.isNaN(n)) agg[k] = (agg[k] || 0) + n;
      });
    });
    return agg;
  }, [rawPayload?.query, isGoaSrt, isBiharSrt, isBiharSsl, isBiharUla, selectedDistrict, selectedStatus, filteredDistricts]);

  const rawSummary = useMemo(() => {
    const s = findSummaryObject(rawPayload);
    const totalFromDistricts = districtwise.reduce((a, d) => a + d.site_count, 0);
    const completeFromDistricts = districtwise.reduce((a, d) => a + d.inst_complete, 0);
    const pendingFromDistricts = districtwise.reduce((a, d) => a + d.inst_pending, 0);
    const assignedFromDistricts = districtwise.reduce((a, d) => a + d.total_assigned, 0);
    const matDoneFromDistricts = districtwise.reduce((a, d) => a + d.material_dispatch, 0);
    const matPendFromDistricts = districtwise.reduce((a, d) => a + d.material_pending, 0);
    const pay80DoneFromDistricts = districtwise.reduce((a, d) => a + d.inst_pay80_complete, 0);
    const pay80PendFromDistricts = districtwise.reduce((a, d) => a + d.inst_pay80_pending, 0);
    const verifyDoneFromDistricts = districtwise.reduce((a, d) => a + d.verify_approved, 0);
    const verifyPendFromDistricts = districtwise.reduce((a, d) => a + d.verify_pending, 0);

    const siteCount = Number(s.site_count ?? s.total ?? s.total_count ?? totalFromDistricts ?? 0);
    const complete = Number(
      s.count_install ?? s.complete ?? s.installation_done ?? s.installed ?? s.completed ?? s.approved ?? completeFromDistricts ?? 0
    );
    const pending = Number(
      s.count_not_install ?? s.pending ?? s.installation_pending ?? s.installation_not_done ?? s.not_installed ?? pendingFromDistricts ?? Math.max(0, siteCount - complete)
    );
    const assigned = Number(
      s.site_assigned ?? s.wo_status_done ?? s.wo_done ?? s.ntp_done ?? s.assigned ?? assignedFromDistricts ?? 0
    );
    const totalQty = isTripuraShl ? rows.reduce((acc, r) => acc + Number(r.qty || 0), 0) : 0;

    return {
      site_count: siteCount,
      total_qty: totalQty,
      material_dispatch: Number(
        s.count_material_dispatch ?? s.material_dispatch ?? s.material_status_done ?? s.material_done ?? s.supply_done ?? (isTripuraShl ? matDoneFromDistricts : 0)
      ),
      material_pending: Number(
        s.count_material_not_dispatch ?? s.material_pending ?? s.material_status_pending ?? s.supply_not_done ?? (isTripuraShl ? matPendFromDistricts : 0)
      ),
      site_assigned: assigned,
      site_not_assigned: Number(
        s.site_not_assigned ?? s.wo_status_pending ?? s.wo_pending ?? s.ntp_pending ?? Math.max(0, siteCount - assigned)
      ),
      complete,
      pending,
      verify_pending: Number(
        s.verify_pending ?? s.inspection_pending ?? s.inspection_not_done ?? s.jcr_pending ?? s.doc_pending ?? (isTripuraShl ? verifyPendFromDistricts : 0)
      ),
      verify_approved: Number(
        s.verify_approved ?? s.inspection_done ?? s.jcr_done ?? s.doc_submit ?? (isTripuraShl ? verifyDoneFromDistricts : 0)
      ),
      verify_reject: Number(s.verify_reject ?? s.feasible_no ?? s.site_reject ?? 0),
      claim_applicable: Number(s.claim_applicable ?? s.feasible_yes ?? s.pole_status_done ?? 0),
      claim_raised: Number(s.claim_raised ?? s.survey_done ?? s.pole_status_pending ?? 0),
      inst_doc_complete: Number(s.inst_doc_complete ?? s.doc_done ?? s.doc_submit ?? 0),
      inst_doc_pending: Number(s.inst_doc_pending ?? s.doc_pending ?? 0),
      inst_pay80_complete: Number(
        s.inst_pay80_complete ?? s.pay90_done ?? s.payment90_done ?? s.payment_90_done ?? s.pole_status_done ?? (isTripuraShl ? pay80DoneFromDistricts : 0)
      ),
      inst_pay20_complete: Number(s.inst_pay20_complete ?? s.pay10_done ?? s.payment10_done ?? s.payment_10_done ?? s.scada_done ?? 0),
      inst_pay80_pending: Number(
        s.inst_pay80_pending ?? s.pay90_pending ?? s.payment90_pending ?? s.payment_90_pending ?? s.pole_status_pending ?? (isTripuraShl ? pay80PendFromDistricts : 0)
      ),
      inst_pay20_pending: Number(s.inst_pay20_pending ?? s.pay10_pending ?? s.payment10_pending ?? s.payment_10_pending ?? s.scada_pending ?? 0),
      wo_status_done: Number(s.wo_status_done ?? s.wo_done ?? 0),
      wo_status_pending: Number(s.wo_status_pending ?? s.wo_pending ?? 0),
      pole_status_done: Number(s.pole_status_done ?? 0),
      pole_status_pending: Number(s.pole_status_pending ?? 0),
      inspection_done: Number(s.inspection_done ?? 0),
      inspection_pending: Number(s.inspection_pending ?? s.inspection_not_done ?? 0),
      supply_done: Number(s.supply_done ?? 0),
      supply_not_done: Number(s.supply_not_done ?? 0),
      supply_payment_done: Number(s.supply_payment_done ?? 0),
      supply_payment_not_done: Number(s.supply_payment_not_done ?? 0),
      installation_payment_done: Number(s.installation_payment_done ?? 0),
      installation_payment_not_done: Number(s.installation_payment_not_done ?? s.installation_payment_pending ?? 0),
      performance_equity_done: Number(s.performance_equity_done ?? 0),
      performance_equity_not_done: Number(s.performance_equity_not_done ?? 0),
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
      apeda_billed: Number(s.apeda_billed ?? s.total_billed ?? rawPayload?.apeda_billed ?? rawPayload?.apeda?.total_billed ?? 0),
      apeda_invoices: Number(s.apeda_invoices ?? s.total_invoices ?? rawPayload?.apeda_invoices ?? rawPayload?.apeda?.invoices_count ?? 0),
      apeda_lights: Number(s.apeda_lights ?? s.billed_lights ?? s.billed_sets ?? rawPayload?.apeda_lights ?? rawPayload?.apeda?.billed_sets ?? 0),
      apeda_received: Number(s.apeda_received ?? s.actual_received ?? rawPayload?.apeda_received ?? rawPayload?.apeda?.actual_received ?? 0),
      apeda_short: Number(s.apeda_short ?? s.short_payment ?? rawPayload?.apeda_short ?? rawPayload?.apeda?.short_payment ?? 0),
      vendor_paid: Number(s.vendor_paid ?? s.total_vendor_paid ?? rawPayload?.vendor_paid ?? rawPayload?.vendor_payment?.paid ?? 0),
      vendor_net_payable: Number(s.vendor_net_payable ?? s.net_payable ?? rawPayload?.vendor_net_payable ?? rawPayload?.vendor_payment?.net_payable ?? 0),
      vendor_due: Number(s.vendor_due ?? s.vendor_balance ?? rawPayload?.vendor_due ?? rawPayload?.vendor_payment?.due ?? 0),
      vendor_tds: Number(s.vendor_tds ?? s.tds_amount ?? s.tds ?? rawPayload?.vendor_tds ?? rawPayload?.vendor_payment?.tds ?? 0),
    };
  }, [districtwise, rawPayload, isTripuraShl, rows]);

  const srt = useMemo(() => {
    if (selectedDistrict === 'All' && selectedStatus === 'All') {
      return rawSummary;
    }
    if (filteredDistricts.length === 0) {
      return {
        ...rawSummary,
        site_count: 0,
        total_qty: isTripuraShl
          ? rows
              .filter((r) => selectedDistrict === 'All' || String(r.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase())
              .reduce((acc, r) => acc + Number(r.qty || 0), 0)
          : 0,
        material_dispatch: 0,
        material_pending: 0,
        site_assigned: 0,
        site_not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        inst_doc_complete: 0,
        inst_doc_pending: 0,
        inst_pay80_complete: 0,
        inst_pay20_complete: 0,
        inst_pay80_pending: 0,
        inst_pay20_pending: 0,
        wo_status_done: 0,
        wo_status_pending: 0,
        pole_status_done: 0,
        pole_status_pending: 0,
        inspection_done: 0,
        inspection_pending: 0,
        invoice_done: 0,
        invoice_pending: 0,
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
        inst_doc_complete: acc.inst_doc_complete + d.doc_done,
        inst_doc_pending: acc.inst_doc_pending + d.doc_pending,
        inst_pay80_complete: acc.inst_pay80_complete + d.inst_pay80_complete,
        inst_pay20_complete: acc.inst_pay20_complete + d.inst_pay20_complete,
        inst_pay80_pending: acc.inst_pay80_pending + d.inst_pay80_pending,
        inst_pay20_pending: acc.inst_pay20_pending + d.inst_pay20_pending,
        wo_status_done: acc.wo_status_done + d.wo_done,
        wo_status_pending: acc.wo_status_pending + d.wo_pending,
        pole_status_done: acc.pole_status_done + Number(d.raw?.pole_status_done ?? d.inst_pay80_complete ?? 0),
        pole_status_pending: acc.pole_status_pending + Number(d.raw?.pole_status_pending ?? d.inst_pay80_pending ?? 0),
        survey_done: acc.survey_done + d.survey_done,
        survey_pending: acc.survey_pending + d.survey_pending,
        feasible_yes: acc.feasible_yes + d.feasible_yes,
        feasible_no: acc.feasible_no + d.feasible_no,
        jcr_done: acc.jcr_done + d.jcr_done,
        jcr_pending: acc.jcr_pending + d.jcr_pending,
        scada_done: acc.scada_done + d.scada_done,
        scada_pending: acc.scada_pending + d.scada_pending,
        site_pending: acc.site_pending + Number(d.site_pending ?? 0),
        ntp_done: acc.ntp_done + Number(d.ntp_done ?? 0),
        ntp_pending: acc.ntp_pending + Number(d.ntp_pending ?? 0),
        invoice_done: acc.invoice_done + Number(d.invoice_done ?? 0),
        invoice_pending: acc.invoice_pending + Number(d.invoice_pending ?? 0),
        payment45_done: acc.payment45_done + Number(d.payment45_done ?? 0),
        payment45_pending: acc.payment45_pending + Number(d.payment45_pending ?? 0),
        scada_7days_done: acc.scada_7days_done + Number(d.scada_7days_done ?? 0),
        scada_7days_pending: acc.scada_7days_pending + Number(d.scada_7days_pending ?? 0),
        scada_90days_done: acc.scada_90days_done + Number(d.scada_90days_done ?? 0),
        scada_90days_pending: acc.scada_90days_pending + Number(d.scada_90days_pending ?? 0),
        inspection_done: acc.inspection_done + d.inspection_done,
        inspection_pending: acc.inspection_pending + d.inspection_pending,
        supply_done: acc.supply_done + (d.supply_done ?? 0),
        supply_not_done: acc.supply_not_done + (d.supply_not_done ?? 0),
        supply_payment_done: acc.supply_payment_done + (d.supply_payment_done ?? 0),
        supply_payment_not_done: acc.supply_payment_not_done + (d.supply_payment_not_done ?? 0),
        installation_payment_done: acc.installation_payment_done + (d.installation_payment_done ?? 0),
        installation_payment_not_done: acc.installation_payment_not_done + (d.installation_payment_not_done ?? 0),
        performance_equity_done: acc.performance_equity_done + (d.performance_equity_done ?? 0),
        performance_equity_not_done: acc.performance_equity_not_done + (d.performance_equity_not_done ?? 0),
      }),
      {
        ...rawSummary,
        site_count: 0,
        total_qty: isTripuraShl
          ? rows
              .filter((r) => selectedDistrict === 'All' || String(r.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase())
              .reduce((acc, r) => acc + Number(r.qty || 0), 0)
          : 0,
        material_dispatch: 0,
        material_pending: 0,
        site_assigned: 0,
        site_not_assigned: 0,
        complete: 0,
        pending: 0,
        verify_pending: 0,
        verify_approved: 0,
        verify_reject: 0,
        inst_doc_complete: 0,
        inst_doc_pending: 0,
        inst_pay80_complete: 0,
        inst_pay20_complete: 0,
        inst_pay80_pending: 0,
        inst_pay20_pending: 0,
        wo_status_done: 0,
        wo_status_pending: 0,
        survey_done: 0,
        survey_pending: 0,
        feasible_yes: 0,
        feasible_no: 0,
        jcr_done: 0,
        jcr_pending: 0,
        scada_done: 0,
        scada_pending: 0,
        site_pending: 0,
        ntp_done: 0,
        ntp_pending: 0,
        invoice_done: 0,
        invoice_pending: 0,
        payment45_done: 0,
        payment45_pending: 0,
        scada_7days_done: 0,
        scada_7days_pending: 0,
        scada_90days_done: 0,
        scada_90days_pending: 0,
        inspection_done: 0,
        inspection_pending: 0,
        supply_done: 0,
        supply_not_done: 0,
        supply_payment_done: 0,
        supply_payment_not_done: 0,
        installation_payment_done: 0,
        installation_payment_not_done: 0,
        performance_equity_done: 0,
        performance_equity_not_done: 0,
      }
    );
  }, [rawSummary, filteredDistricts, selectedDistrict, selectedStatus]);

  const filtersActive = selectedDistrict !== 'All' || selectedStatus !== 'All';

  const deferredQuery = useDeferredValue(tableQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredDistricts.filter((d) => !q || d.district.toLowerCase().includes(q));
  }, [filteredDistricts, deferredQuery]);

  const deferredBlockQuery = useDeferredValue(blockTableQuery);
  const tableBlocks = useMemo(() => {
    const q = deferredBlockQuery.trim().toLowerCase();
    return blockwise.filter((b) => !q || b.block.toLowerCase().includes(q));
  }, [blockwise, deferredBlockQuery]);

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

  const milestones = isMaharashtraSwp
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Work Order Done', v: srt.wo_status_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Material Done', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '4. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '5. Inspection Done', v: srt.inspection_done, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '6. Invoice Done', v: srt.invoice_done, of: srt.site_count || 1, color: LIGHT_PINK },
        { label: '7. 90% Payment Done', v: srt.inst_pay80_complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '8. 10% Payment Done', v: srt.inst_pay20_complete, of: srt.site_count || 1, color: LIGHT_BLUE },
      ]
    : isKarnatakaSwp
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Survey Done', v: srt.survey_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. NTP Collected', v: srt.ntp_done, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '4. Site Accepted', v: srt.feasible_yes, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '5. Material Done', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '6. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '7. Docs Submitted', v: srt.inst_doc_complete, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '8. Invoice Done', v: srt.invoice_done, of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : isArunachalShl
    ? [
        { label: '1. Allocated Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Work Order Done', v: srt.wo_status_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Material Done', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '4. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '5. Inspection Done', v: srt.inspection_done, of: srt.complete || srt.site_count || 1, color: LIGHT_VIOLET },
      ]
    : isTripuraShl
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Equipment Mapped', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '3. Status YES', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '4. Y1 Q1 CMC Done', v: srt.verify_approved, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '5. 90% Payment Done', v: srt.inst_pay80_complete, of: srt.site_count || 1, color: LIGHT_CYAN },
      ]
    : isSrtWithMetrics
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Feasible Sites', v: Number(goaQuery.site_not_cancel ?? 0), of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '3. Material Dispatched', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '4. Material Payment', v: Number(goaQuery.count_material_payment ?? 0), of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '5. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '6. Metering Done', v: Number(goaQuery.metering_status ?? 0), of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '7. RMS Active', v: Number(goaQuery.rms_status ?? 0), of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: isBiharSrt ? '8. I & C Paid (Sites/kW)' : '8. Agreement & NDC', v: Number(isBiharSrt ? goaQuery.ic_payment ?? 0 : goaQuery.ndc ?? 0), of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : isBiharSsl
    ? [
        { label: '1. Total Lights', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. WO Received', v: Number(goaQuery.wo_recieved ?? 0), of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Supply Done', v: srt.supply_done, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '4. Material Inspected', v: srt.inspection_done, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '5. Installed Lights', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '6. BREDA Inspected', v: Number(goaQuery.installation_inspect ?? 0), of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '7. 40% Paid', v: Number(goaQuery.pay_40 ?? 0), of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '8. 25% Paid', v: Number(goaQuery.pay_25 ?? 0), of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : isBiharUla
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Feasible Sites', v: Number(goaQuery.site_not_cancel ?? 0), of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '3. Material Dispatched', v: Number(goaQuery.material_dispatch ?? srt.material_dispatch ?? 0), of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '4. Material Payment', v: Number(goaQuery.count_material_payment ?? 0), of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '5. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '6. Metering Done', v: Number(goaQuery.metering_status ?? 0), of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '7. RMS Working', v: Number(goaQuery.rms_status ?? 0), of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : isHimachalSsl
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Material Supply Done', v: srt.supply_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Installation Done', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '4. Inspection Done', v: srt.inspection_done, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '5. Supply Payment Done', v: srt.supply_payment_done, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '6. Installation Payment Done', v: srt.installation_payment_done, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '7. Performance Equity Done', v: srt.performance_equity_done, of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : isHimachalShl
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Material Supply Done', v: srt.supply_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Installation Done', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '4. Inspection Done', v: srt.inspection_done, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '5. Installation Payment Done', v: srt.installation_payment_done, of: srt.site_count || 1, color: LIGHT_AMBER },
      ]
    : isPunjabSsl
    ? [
        { label: '1. Total Sites', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Work Order Done', v: srt.wo_status_done, of: srt.site_count || 1, color: LIGHT_CYAN },
        { label: '3. Material Done', v: srt.material_dispatch, of: srt.site_count || 1, color: LIGHT_AMBER },
        { label: '4. Pole Done', v: srt.pole_status_done, of: srt.site_count || 1, color: LIGHT_VIOLET },
        { label: '5. Installed Sites', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN },
        { label: '6. Inspection Done', v: srt.inspection_done, of: srt.site_count || 1, color: LIGHT_PINK },
      ]
    : [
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

  const deferredPhaseQuery = useDeferredValue(phaseTableQuery);
  const tablePhases = useMemo(() => {
    const q = deferredPhaseQuery.trim().toLowerCase();
    return phasewise.filter((p) => !q || p.phase.toLowerCase().includes(q));
  }, [phasewise, deferredPhaseQuery]);

  const {
    paged: pagedPhases,
    curPage: phaseCurrentPage,
    pageSize: phasePageSize,
    totalItems: phaseTotalItems,
    setPage: setPhasePage,
    setPageSize: setPhasePageSize,
  } = usePagination({ data: tablePhases, initialPageSize: 25 });

  useEffect(() => {
    setPhasePage(1);
  }, [phaseTableQuery, setPhasePage]);

  const [upKusumTab, setUpKusumTab] = useState<'vendor' | 'district' | 'phase' | 'kc'>('vendor');
  const [upRescoOpsTab, setUpRescoOpsTab] = useState<'district' | 'finance' | 'vendor' | 'phase'>('district');
  const [upRescoBillingTab, setUpRescoBillingTab] = useState<
    'district_readings' | 'site_readings' | 'monthly_billing' | 'site_yearly' | 'bank_comparison' | 'district_collection'
  >('district_readings');

  const upMergedQuery = useMemo<Record<string, any>>(
    () => ({
      ...(rawPayload && typeof rawPayload === 'object' ? rawPayload : {}),
      ...(rawPayload?.query && typeof rawPayload.query === 'object' ? rawPayload.query : {}),
      ...(rawPayload?.total_bar && typeof rawPayload.total_bar === 'object' ? rawPayload.total_bar : {}),
    }),
    [rawPayload]
  );

  const upSslRawDistricts = useMemo<any[]>(
    () => (Array.isArray(rawPayload?.districts) ? rawPayload.districts : []),
    [rawPayload?.districts]
  );
  const upSslFilteredDistricts = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return upSslRawDistricts.filter((r) => !q || String(r.district || '').toLowerCase().includes(q));
  }, [upSslRawDistricts, deferredQuery]);
  const upSslPag = usePagination({ data: upSslFilteredDistricts, initialPageSize: 25 });

  const upKusumRawRows = useMemo<any[]>(() => {
    if (upKusumTab === 'vendor') {
      return Array.isArray(rawPayload?.vendorwise)
        ? rawPayload.vendorwise
        : Array.isArray(rawPayload?.vendors)
        ? rawPayload.vendors
        : [];
    }
    if (upKusumTab === 'district') {
      return Array.isArray(rawPayload?.districtwise)
        ? rawPayload.districtwise
        : Array.isArray(rawPayload?.districts)
        ? rawPayload.districts
        : [];
    }
    if (upKusumTab === 'phase') {
      return Array.isArray(rawPayload?.phasewise)
        ? rawPayload.phasewise
        : Array.isArray(rawPayload?.phases)
        ? rawPayload.phases
        : [];
    }
    return Array.isArray(rawPayload?.kcwise) ? rawPayload.kcwise : [];
  }, [rawPayload, upKusumTab]);
  const upKusumFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return upKusumRawRows;
    return upKusumRawRows.filter((r) =>
      String(
        r.c_contractor_name ?? r.vendor_name ?? r.vendor ?? r.f_district ?? r.installation_dsitrict ?? r.district ?? r.phase ?? r.kc_wise ?? ''
      )
        .toLowerCase()
        .includes(q)
    );
  }, [upKusumRawRows, deferredQuery]);
  const upKusumPag = usePagination({ data: upKusumFiltered, initialPageSize: 25 });

  const upRescoOpsSource = useMemo<any[]>(() => {
    if (upRescoOpsTab === 'finance') return Array.isArray(rawPayload?.financewise) ? rawPayload.financewise : [];
    if (upRescoOpsTab === 'vendor') return Array.isArray(rawPayload?.vendorwise) ? rawPayload.vendorwise : [];
    if (upRescoOpsTab === 'phase') return Array.isArray(rawPayload?.phasewise) ? rawPayload.phasewise : [];
    return Array.isArray(rawPayload?.districtwise) ? rawPayload.districtwise : [];
  }, [rawPayload, upRescoOpsTab]);
  const upRescoOpsFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return upRescoOpsSource;
    return upRescoOpsSource.filter((r) =>
      String(r.finance_by ?? r.district ?? r.vendor_name ?? r.inst_vendor ?? r.phase ?? '')
        .toLowerCase()
        .includes(q)
    );
  }, [upRescoOpsSource, deferredQuery]);
  const upRescoOpsPag = usePagination({ data: upRescoOpsFiltered, initialPageSize: 25 });

  const upRescoBillingSource = useMemo<any[]>(() => {
    if (upRescoBillingTab === 'site_readings') {
      return Array.isArray(rawPayload?.sitewise_bill_readings) ? rawPayload.sitewise_bill_readings : [];
    }
    if (upRescoBillingTab === 'monthly_billing') {
      return Array.isArray(rawPayload?.months) ? rawPayload.months : [];
    }
    if (upRescoBillingTab === 'site_yearly') {
      return Array.isArray(rawPayload?.sitewise_yearly_readings) ? rawPayload.sitewise_yearly_readings : [];
    }
    if (upRescoBillingTab === 'bank_comparison') {
      return Array.isArray(rawPayload?.bankwise) ? rawPayload.bankwise : [];
    }
    if (upRescoBillingTab === 'district_collection') {
      return Array.isArray(rawPayload?.billing_districtwise) ? rawPayload.billing_districtwise : [];
    }
    return Array.isArray(rawPayload?.districtwise_bill_readings) ? rawPayload.districtwise_bill_readings : [];
  }, [rawPayload, upRescoBillingTab]);
  const upRescoBillingFiltered = useMemo(() => {
    const q = deferredVendorQuery.trim().toLowerCase();
    if (!q) return upRescoBillingSource;
    return upRescoBillingSource.filter((r) =>
      Object.values(r).some((v) => v !== null && v !== undefined && String(v).toLowerCase().includes(q))
    );
  }, [upRescoBillingSource, deferredVendorQuery]);
  const upRescoBillingPag = usePagination({ data: upRescoBillingFiltered, initialPageSize: 25 });

  const deferredLotQuery = useDeferredValue(lotTableQuery);
  const tableLots = useMemo(() => {
    const q = deferredLotQuery.trim().toLowerCase();
    return lotwise.filter((l) => !q || l.lot.toLowerCase().includes(q));
  }, [lotwise, deferredLotQuery]);

  const makeKarnatakaExportCols = <T extends DistrictSummaryRow>(groupLabel: string, groupAccessor: keyof T | ((r: any) => string)): ExportColumn<any>[] => [
    { header: groupLabel, accessor: groupAccessor as any },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'Survey Done', accessor: 'survey_done' },
    { header: 'Survey Pending', accessor: 'survey_pending' },
    { header: 'NTP Collect', accessor: 'ntp_done' },
    { header: 'NTP Pending', accessor: 'ntp_pending' },
    { header: 'Site Accept', accessor: 'feasible_yes' },
    { header: 'Site Pending', accessor: (r: any) => Number(r.site_pending ?? 0) },
    { header: 'Site Reject', accessor: 'feasible_no' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installation Done', accessor: 'inst_complete' },
    { header: 'Installation Pending', accessor: 'inst_pending' },
    { header: 'DOC Submit', accessor: 'doc_done' },
    { header: 'DOC Pending', accessor: 'doc_pending' },
    { header: 'Invoice Status Done', accessor: (r: any) => Number(r.invoice_done ?? 0) },
    { header: 'Invoice Status Pending', accessor: (r: any) => Number(r.invoice_pending ?? 0) },
    { header: 'Payment-90% Done', accessor: 'inst_pay80_complete' },
    { header: 'Payment-90% Pending', accessor: 'inst_pay80_pending' },
    { header: 'Payment-45% Done', accessor: (r: any) => Number(r.payment45_done ?? 0) },
    { header: 'Payment-45% Pending', accessor: (r: any) => Number(r.payment45_pending ?? 0) },
    { header: 'Payment-10% Done', accessor: 'inst_pay20_complete' },
    { header: 'Payment-10% Pending', accessor: 'inst_pay20_pending' },
    { header: 'Scada-7Days Done', accessor: (r: any) => Number(r.scada_7days_done ?? 0) },
    { header: 'Scada-7Days Pending', accessor: (r: any) => Number(r.scada_7days_pending ?? 0) },
    { header: 'Scada-90Days Done', accessor: (r: any) => Number(r.scada_90days_done ?? 0) },
    { header: 'Scada-90Days Pending', accessor: (r: any) => Number(r.scada_90days_pending ?? 0) },
  ];

  const kaDistrictCols = useMemo(() => makeKarnatakaExportCols<DistrictSummaryRow>('District', 'district'), []);
  const kaVendorCols = useMemo(() => makeKarnatakaExportCols<VendorSummaryRow>('Vendor', 'name'), []);
  const kaPhaseCols = useMemo(() => makeKarnatakaExportCols<PhaseSummaryRow>('Phase', 'phase'), []);
  const kaLotCols = useMemo(() => makeKarnatakaExportCols<LotSummaryRow>('Lot', 'lot'), []);

  const deferredVolumeQuery = useDeferredValue(volumeTableQuery);
  const tableVolumes = useMemo(() => {
    const q = deferredVolumeQuery.trim().toLowerCase();
    return volumewise.filter((v) => !q || v.volume.toLowerCase().includes(q));
  }, [volumewise, deferredVolumeQuery]);

  const deferredTripuraQuery = useDeferredValue(tripuraTableQuery);
  const tableTripuraRows = useMemo(() => {
    if (!isTripuraShl) return [];
    const q = deferredTripuraQuery.trim().toLowerCase();
    return rows.filter((r) => {
      const distOk = selectedDistrict === 'All' || String(r.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase();
      let stOk = true;
      if (selectedStatus === 'Complete') stOk = String(r.status ?? '').toUpperCase() === 'YES';
      else if (selectedStatus === 'Pending') stOk = String(r.status ?? '').toUpperCase() !== 'YES';
      else if (selectedStatus === 'VerifyApproved') stOk = String(r.y1_1q_cmc ?? '').toUpperCase() === 'YES';
      else if (selectedStatus === 'VerifyPending') stOk = String(r.y1_1q_cmc ?? '').toUpperCase() !== 'YES';
      else if (selectedStatus === 'Pay80Complete') stOk = String(r.pay_90 ?? '').toUpperCase() === 'YES';
      const searchOk =
        !q ||
        [r.department, r.project, r.district, r.block, r.location, r.luminiary_no, r.panel_no, r.battery_no, r.project_officer]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      return distOk && stOk && searchOk;
    });
  }, [isTripuraShl, rows, selectedDistrict, selectedStatus, deferredTripuraQuery]);

  const {
    paged: pagedTripuraRows,
    curPage: tripuraCurrentPage,
    pageSize: tripuraPageSize,
    totalItems: tripuraTotalItems,
    setPage: setTripuraPage,
    setPageSize: setTripuraPageSize,
  } = usePagination({ data: tableTripuraRows, initialPageSize: 50 });

  useEffect(() => {
    setTripuraPage(1);
  }, [tripuraTableQuery, selectedDistrict, selectedStatus, setTripuraPage]);

  const trPayStats = useMemo(() => {
    if (!isTripuraShl) {
      return { pay1Done: 0, pay1Pend: 0, pay2Done: 0, pay2Pend: 0, pay3Done: 0, pay3Pend: 0, pay4Done: 0, pay4Pend: 0, pay5Done: 0, pay5Pend: 0 };
    }
    const scoped = selectedDistrict === 'All'
      ? rows
      : rows.filter((r) => String(r.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase());
    const countYes = (key: string) => scoped.filter((r) => String(r[key] ?? '').trim().toUpperCase() === 'YES').length;
    const totalScoped = scoped.length;
    const pay1Done = countYes('pay1_2');
    const pay2Done = countYes('pay2_2');
    const pay3Done = countYes('pay3_2');
    const pay4Done = countYes('pay4_2');
    const pay5Done = countYes('pay5_2');
    return {
      pay1Done,
      pay1Pend: Math.max(0, totalScoped - pay1Done),
      pay2Done,
      pay2Pend: Math.max(0, totalScoped - pay2Done),
      pay3Done,
      pay3Pend: Math.max(0, totalScoped - pay3Done),
      pay4Done,
      pay4Pend: Math.max(0, totalScoped - pay4Done),
      pay5Done,
      pay5Pend: Math.max(0, totalScoped - pay5Done),
    };
  }, [isTripuraShl, rows, selectedDistrict]);

  const trCapacityCols: ExportColumn<MainPortalRecord>[] = useMemo(() => {
    const yrOrds = ['1st', '2nd', '3rd', '4th', '5th'];
    return [
      { header: 'Department', accessor: (r) => r.department || '' },
      { header: 'Project', accessor: (r) => r.project || '' },
      { header: 'State', accessor: (r) => String(r.state || 'TRIPURA').toUpperCase() },
      { header: 'District', accessor: (r) => r.district || '' },
      { header: 'Block', accessor: (r) => r.block || '' },
      { header: 'Latitude', accessor: (r) => r.latitude ?? '' },
      { header: 'Longitude', accessor: (r) => r.longitude ?? '' },
      { header: 'Location', accessor: (r) => r.location || '' },
      { header: 'Quantity', accessor: (r) => r.qty ?? 0 },
      { header: 'Status', accessor: (r) => r.status || '' },
      { header: 'Luminary No.', accessor: (r) => r.luminiary_no || '' },
      { header: 'Panel No.', accessor: (r) => r.panel_no || '' },
      { header: 'Battery No.', accessor: (r) => r.battery_no || '' },
      { header: 'Date of Installation', accessor: (r) => r.installation_date || '' },
      { header: 'Date of Completion', accessor: (r) => r.completion_date || '' },
      { header: 'Project Officer Name', accessor: (r) => r.project_officer || '' },
      ...[1, 2, 3, 4, 5].flatMap((yr) => {
        const ord = yrOrds[yr - 1];
        return [
          { header: `${ord} Yr Q1`, accessor: (r: MainPortalRecord) => r[`y${yr}_1q_cmc`] || '' },
          { header: `${ord} Yr Q2`, accessor: (r: MainPortalRecord) => r[`y${yr}_2q_cmc`] || '' },
          { header: `${ord} Yr Q3`, accessor: (r: MainPortalRecord) => r[`y${yr}_3q_cmc`] || '' },
          { header: `${ord} Yr Q4`, accessor: (r: MainPortalRecord) => r[`y${yr}_4q_cmc`] || '' },
          { header: `${ord} Yr Date of Visit`, accessor: (r: MainPortalRecord) => r[`y${yr}_date_of_visit`] || '' },
          { header: `${ord} Yr CMC Sub Date`, accessor: (r: MainPortalRecord) => r[`y${yr}_cmc_submission_date`] || '' },
        ];
      }),
    ];
  }, []);

  const makeMaharashtraExportCols = <T extends DistrictSummaryRow>(groupLabel: string, groupAccessor: keyof T | ((r: any) => string)): ExportColumn<any>[] => [
    { header: groupLabel, accessor: groupAccessor as any },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'WO Done', accessor: 'wo_done' },
    { header: 'WO Pending', accessor: 'wo_pending' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installation Done', accessor: 'inst_complete' },
    { header: 'Installation Pending', accessor: 'inst_pending' },
    { header: 'Inspection Done', accessor: 'inspection_done' },
    { header: 'Inspection Pending', accessor: 'inspection_pending' },
    { header: 'Invoice Done', accessor: (r: any) => Number(r.invoice_done ?? 0) },
    { header: 'Invoice Pending', accessor: (r: any) => Number(r.invoice_pending ?? 0) },
    { header: '90% Payment Done', accessor: 'inst_pay80_complete' },
    { header: '90% Payment Pending', accessor: 'inst_pay80_pending' },
    { header: '10% Payment Done', accessor: 'inst_pay20_complete' },
    { header: '10% Payment Pending', accessor: 'inst_pay20_pending' },
  ];

  const mhDivisionCols = useMemo(() => makeMaharashtraExportCols<DistrictSummaryRow>('Division', 'district'), []);
  const mhFirmCols = useMemo(() => makeMaharashtraExportCols<VendorSummaryRow>('Firm', 'name'), []);
  const mhPhaseCols = useMemo(() => makeMaharashtraExportCols<PhaseSummaryRow>('Phase', 'phase'), []);
  const mhVolumeCols = useMemo(() => makeMaharashtraExportCols<VolumeSummaryRow>('Volume', 'volume'), []);

  const assamPhaseCols: ExportColumn<PhaseSummaryRow>[] = useMemo(() => [
    { header: 'Phase', accessor: 'phase' },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'Survey Done', accessor: 'survey_done' },
    { header: 'Survey Pending', accessor: 'survey_pending' },
    { header: 'WO Done', accessor: 'wo_done' },
    { header: 'WO Pending', accessor: 'wo_pending' },
    { header: 'Feasible Yes', accessor: 'feasible_yes' },
    { header: 'Feasible No', accessor: 'feasible_no' },
    { header: 'Installed', accessor: 'inst_complete' },
    { header: 'Not Installed', accessor: 'inst_pending' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'DOC Done', accessor: 'doc_done' },
    { header: 'DOC Pending', accessor: 'doc_pending' },
    { header: 'JCR Done', accessor: 'jcr_done' },
    { header: 'JCR Pending', accessor: 'jcr_pending' },
    { header: 'Payment90% Done', accessor: 'inst_pay80_complete' },
    { header: 'Payment90% Pending', accessor: 'inst_pay80_pending' },
    { header: 'Payment10% Done', accessor: 'inst_pay20_complete' },
    { header: 'Payment10% Pending', accessor: 'inst_pay20_pending' },
    { header: 'Scada Done', accessor: 'scada_done' },
    { header: 'Scada Pending', accessor: 'scada_pending' },
  ], []);

  const arunachalDistrictCols: ExportColumn<DistrictSummaryRow>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'WO Done', accessor: 'wo_done' },
    { header: 'WO Pending', accessor: 'wo_pending' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installation Done', accessor: 'inst_complete' },
    { header: 'Installation Pending', accessor: 'inst_pending' },
    { header: 'Inspection Done', accessor: 'inspection_done' },
    { header: 'Inspection Pending', accessor: 'inspection_pending' },
  ], []);

  const arunachalPhaseCols: ExportColumn<PhaseSummaryRow>[] = useMemo(() => [
    { header: 'Phase', accessor: 'phase' },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'WO Done', accessor: 'wo_done' },
    { header: 'WO Pending', accessor: 'wo_pending' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installation Done', accessor: 'inst_complete' },
    { header: 'Installation Pending', accessor: 'inst_pending' },
    { header: 'Inspection Done', accessor: 'inspection_done' },
    { header: 'Inspection Pending', accessor: 'inspection_pending' },
  ], []);

  const arunachalVendorCols: ExportColumn<VendorSummaryRow>[] = useMemo(() => [
    { header: 'Vendor', accessor: 'name' },
    { header: 'Total Site', accessor: 'site_count' },
    { header: 'WO Done', accessor: 'wo_done' },
    { header: 'WO Pending', accessor: 'wo_pending' },
    { header: 'Material Done', accessor: 'material_dispatch' },
    { header: 'Material Pending', accessor: 'material_pending' },
    { header: 'Installation Done', accessor: 'inst_complete' },
    { header: 'Installation Pending', accessor: 'inst_pending' },
    { header: 'Inspection Done', accessor: 'inspection_done' },
    { header: 'Inspection Pending', accessor: 'inspection_pending' },
  ], []);

  const makeSslExportCols = <T extends DistrictSummaryRow>(
    labelHeader: string,
    labelAccessor: keyof T & string
  ): ExportColumn<T>[] => [
    { header: labelHeader, accessor: labelAccessor },
    { header: 'Total Sites', accessor: 'site_count' },
    { header: 'WO Received', accessor: (r) => r.ssl_wo_recieved ?? 0 },
    { header: 'Supply Done', accessor: 'supply_done' },
    { header: 'Material Inspected', accessor: 'inspection_done' },
    { header: 'Installed', accessor: 'inst_complete' },
    { header: 'Inst Pending', accessor: 'inst_pending' },
    { header: 'BREDA Inspected', accessor: (r) => r.ssl_inst_inspect ?? 0 },
    { header: '40% Paid', accessor: (r) => r.pay_40 ?? 0 },
    { header: '5% Paid', accessor: (r) => r.pay_5 ?? 0 },
    { header: '25% Paid', accessor: (r) => r.pay_25 ?? 0 },
    { header: '1st AMC 6M', accessor: (r) => r.amc_1st_6 ?? 0 },
    { header: '2nd AMC 6M', accessor: (r) => r.amc_2nd_6 ?? 0 },
    { header: '3rd AMC 6M', accessor: (r) => r.amc_3rd_6 ?? 0 },
    { header: '4th AMC 6M', accessor: (r) => r.amc_4th_6 ?? 0 },
    { header: '5th AMC 6M', accessor: (r) => r.amc_5th_6 ?? 0 },
  ];

  const makeUlaExportCols = <T extends DistrictSummaryRow>(
    labelHeader: string,
    labelAccessor: keyof T & string
  ): ExportColumn<T>[] => [
    { header: labelHeader, accessor: labelAccessor },
    { header: 'Sites', accessor: 'site_count' },
    { header: 'Sanction Load (kW)', accessor: (r) => r.sanction_load ?? 0 },
    { header: 'Material', accessor: 'material_dispatch' },
    { header: 'Material Payment', accessor: (r) => r.goa_material_payment ?? 0 },
    { header: 'Installed', accessor: 'inst_complete' },
    { header: 'I & C Bill', accessor: (r) => r.ic_bill_submit ?? 0 },
    { header: 'Metering', accessor: (r) => r.metering_status ?? 0 },
    { header: 'RMS', accessor: (r) => r.rms_status ?? 0 },
    { header: 'ABC Format', accessor: (r) => r.abc_format ?? 0 },
    { header: 'Geo Image', accessor: (r) => r.geo_image_status ?? 0 },
    { header: 'Insurance', accessor: (r) => r.insurance ?? 0 },
    { header: 'Bill Invoice', accessor: (r) => r.bill_i_no ?? 0 },
  ];

  const makeGoaExportCols = <T extends DistrictSummaryRow>(
    labelHeader: string,
    labelAccessor: keyof T & string
  ): ExportColumn<T>[] => [
    { header: labelHeader, accessor: labelAccessor },
    { header: 'Sites', accessor: 'site_count' },
    { header: 'Total Capacity', accessor: (r) => r.sanction_load ?? 0 },
    { header: 'Material', accessor: 'material_dispatch' },
    { header: 'Payment', accessor: (r) => r.goa_material_payment ?? 0 },
    { header: 'Install', accessor: 'inst_complete' },
    { header: 'Metter', accessor: (r) => r.metering_status ?? 0 },
    { header: 'RMS', accessor: (r) => r.rms_status ?? 0 },
    { header: 'ABC', accessor: (r) => r.abc_format ?? 0 },
    { header: 'Photo', accessor: (r) => r.geo_image_status ?? 0 },
    { header: 'Insurance', accessor: (r) => r.insurance ?? 0 },
    { header: 'I & C Bill Submitted', accessor: (r) => r.ic_bill_submit ?? 0 },
    { header: 'Bill Invoice', accessor: (r) => r.bill_i_no ?? 0 },
    { header: 'Bill Payment', accessor: (r) => r.ic_payment ?? 0 },
    { header: 'AMC 1st Done', accessor: (r) => r.amc_1st_2_done ?? 0 },
    { header: 'AMC 2nd Done', accessor: (r) => r.amc_2nd_2_done ?? 0 },
    { header: 'AMC 3rd Done', accessor: (r) => r.amc_3rd_2_done ?? 0 },
    { header: 'AMC 4th Done', accessor: (r) => r.amc_4th_2_done ?? 0 },
    { header: 'AMC 5th Done', accessor: (r) => r.amc_5th_2_done ?? 0 },
  ];

  const goaPhaseCols = useMemo(() => makeGoaExportCols<PhaseSummaryRow>('Phase', 'phase'), []);
  const goaDistrictCols = useMemo(() => makeGoaExportCols<DistrictSummaryRow>('District', 'district'), []);
  const goaVendorCols = useMemo(() => makeGoaExportCols<VendorSummaryRow>('Vendor', 'name'), []);

  const districtCols: ExportColumn<DistrictSummaryRow>[] = useMemo(() => {
    if (isHimachal) {
      const base: ExportColumn<DistrictSummaryRow>[] = [
        { header: 'District', accessor: 'district' },
        { header: 'Total Sites', accessor: 'site_count' },
        { header: 'Supply Done', accessor: 'supply_done' },
        { header: 'Supply Not Done', accessor: 'supply_not_done' },
        { header: 'Installation Done', accessor: 'inst_complete' },
        { header: 'Installation Not Done', accessor: 'inst_pending' },
        { header: 'Inspection Done', accessor: 'inspection_done' },
        { header: 'Inspection Not Done', accessor: 'inspection_pending' },
      ];
      if (isHimachalSsl) {
        return [
          ...base,
          { header: 'Supply Payment Done', accessor: 'supply_payment_done' },
          { header: 'Supply Payment Pending', accessor: 'supply_payment_not_done' },
          { header: 'Inst Payment Done', accessor: 'installation_payment_done' },
          { header: 'Inst Payment Pending', accessor: 'installation_payment_not_done' },
          { header: 'Perf Equity Done', accessor: 'performance_equity_done' },
          { header: 'Perf Equity Pending', accessor: 'performance_equity_not_done' },
        ];
      }
      return [
        ...base,
        { header: 'Inst Payment Done', accessor: 'installation_payment_done' },
        { header: 'Inst Payment Pending', accessor: 'installation_payment_not_done' },
      ];
    }
    if (isAssamSwp) {
      return [
        { header: 'District', accessor: 'district' },
        { header: 'Total Site', accessor: 'site_count' },
        { header: 'Survey Done', accessor: 'survey_done' },
        { header: 'Survey Pending', accessor: 'survey_pending' },
        { header: 'WO Done', accessor: 'wo_done' },
        { header: 'WO Pending', accessor: 'wo_pending' },
        { header: 'Feasible Yes', accessor: 'feasible_yes' },
        { header: 'Feasible No', accessor: 'feasible_no' },
        { header: 'Installed', accessor: 'inst_complete' },
        { header: 'Not Installed', accessor: 'inst_pending' },
        { header: 'Material Done', accessor: 'material_dispatch' },
        { header: 'Material Pending', accessor: 'material_pending' },
        { header: 'DOC Done', accessor: 'doc_done' },
        { header: 'DOC Pending', accessor: 'doc_pending' },
        { header: 'JCR Done', accessor: 'jcr_done' },
        { header: 'JCR Pending', accessor: 'jcr_pending' },
        { header: 'Payment90% Done', accessor: 'inst_pay80_complete' },
        { header: 'Payment90% Pending', accessor: 'inst_pay80_pending' },
        { header: 'Payment10% Done', accessor: 'inst_pay20_complete' },
        { header: 'Payment10% Pending', accessor: 'inst_pay20_pending' },
        { header: 'Scada Done', accessor: 'scada_done' },
        { header: 'Scada Pending', accessor: 'scada_pending' },
      ];
    }
    if (isPunjabSsl) {
      return [
        { header: 'District', accessor: 'district' },
        { header: 'Total Sites', accessor: 'site_count' },
        { header: 'WO Done', accessor: 'wo_done' },
        { header: 'WO Pending', accessor: 'wo_pending' },
        { header: 'Material Done', accessor: 'material_dispatch' },
        { header: 'Material Pending', accessor: 'material_pending' },
        { header: 'Pole Done', accessor: 'inst_pay80_complete' },
        { header: 'Pole Pending', accessor: 'inst_pay80_pending' },
        { header: 'Installed', accessor: 'inst_complete' },
        { header: 'Install Pending', accessor: 'inst_pending' },
        { header: 'Inspection Done', accessor: 'inspection_done' },
        { header: 'Inspection Pending', accessor: 'inspection_pending' },
      ];
    }
    return [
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
    ];
  }, [isAssamSwp, isHimachal, isHimachalSsl, isPunjabSsl]);

  const hpBlockCols: ExportColumn<BlockSummaryRow>[] = useMemo(
    () => [
      { header: 'Block', accessor: 'block' },
      { header: 'Total Sites', accessor: 'site_count' },
      { header: 'Supply Done', accessor: 'supply_done' },
      { header: 'Supply Not Done', accessor: 'supply_not_done' },
      { header: 'Installation Done', accessor: 'inst_complete' },
      { header: 'Installation Not Done', accessor: 'inst_pending' },
      { header: 'Inspection Done', accessor: 'inspection_done' },
      { header: 'Inspection Not Done', accessor: 'inspection_pending' },
      { header: 'Inst Payment Done', accessor: 'installation_payment_done' },
      { header: 'Inst Payment Pending', accessor: 'installation_payment_not_done' },
    ],
    []
  );

  const vendorCols: ExportColumn<VendorSummaryRow>[] = useMemo(() => {
    if (isAssamSwp) {
      return [
        { header: 'Vendor', accessor: 'name' },
        { header: 'Total Site', accessor: 'site_count' },
        { header: 'Survey Done', accessor: 'survey_done' },
        { header: 'Survey Pending', accessor: 'survey_pending' },
        { header: 'WO Done', accessor: 'wo_done' },
        { header: 'WO Pending', accessor: 'wo_pending' },
        { header: 'Feasible Yes', accessor: 'feasible_yes' },
        { header: 'Feasible No', accessor: 'feasible_no' },
        { header: 'Installed', accessor: 'inst_complete' },
        { header: 'Not Installed', accessor: 'inst_pending' },
        { header: 'Material Done', accessor: 'material_dispatch' },
        { header: 'Material Pending', accessor: 'material_pending' },
        { header: 'DOC Done', accessor: 'doc_done' },
        { header: 'DOC Pending', accessor: 'doc_pending' },
        { header: 'JCR Done', accessor: 'jcr_done' },
        { header: 'JCR Pending', accessor: 'jcr_pending' },
        { header: 'Payment90% Done', accessor: 'inst_pay80_complete' },
        { header: 'Payment90% Pending', accessor: 'inst_pay80_pending' },
        { header: 'Payment10% Done', accessor: 'inst_pay20_complete' },
        { header: 'Payment10% Pending', accessor: 'inst_pay20_pending' },
        { header: 'Scada Done', accessor: 'scada_done' },
        { header: 'Scada Pending', accessor: 'scada_pending' },
      ];
    }
    if (isPunjabSsl) {
      return [
        { header: 'Vendor', accessor: 'name' },
        { header: 'Total Sites', accessor: 'site_count' },
        { header: 'WO Done', accessor: 'wo_done' },
        { header: 'WO Pending', accessor: 'wo_pending' },
        { header: 'Material Done', accessor: 'material_dispatch' },
        { header: 'Material Pending', accessor: 'material_pending' },
        { header: 'Pole Done', accessor: 'inst_pay80_complete' },
        { header: 'Pole Pending', accessor: 'inst_pay80_pending' },
        { header: 'Installed', accessor: 'inst_complete' },
        { header: 'Install Pending', accessor: 'inst_pending' },
        { header: 'Inspection Done', accessor: 'inspection_done' },
        { header: 'Inspection Pending', accessor: 'inspection_pending' },
      ];
    }
    return [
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
    ];
  }, [isAssamSwp, isPunjabSsl]);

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
            {typeof config.apis.actions?.downloadAllImages === 'string' && (
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => void handleDownloadAllImages()}
                disabled={zipDownloading}
              >
                {zipDownloading ? 'Downloading ZIP...' : 'Download All Images (ZIP)'}
              </button>
            )}
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadDashboardData()}>
              Refresh
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {actionMsg && (
          <div
            className="ax-col--12"
            style={{
              padding: '10px 14px',
              background: actionMsg.type === 'error' ? '#fef2f2' : '#ecfdf5',
              border: `1px solid ${actionMsg.type === 'error' ? '#fecaca' : '#a7f3d0'}`,
              color: actionMsg.type === 'error' ? '#991b1b' : '#065f46',
              borderRadius: 'var(--ax-radius-md, 8px)',
              fontSize: 'var(--ax-text-xs)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span>{actionMsg.text}</span>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setActionMsg(null)}>
              Dismiss
            </button>
          </div>
        )}
        {!apiConnected && (
          <div
            className="ax-col--12"
            style={{
              padding: '10px 14px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              borderRadius: 'var(--ax-radius-md, 8px)',
              fontSize: 'var(--ax-text-xs)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span>
              <b>{errorStatus === 401 ? 'Authentication Required:' : 'API Error:'}</b>{' '}
              {notice || `Unable to fetch live data from ${config.apis.dashboard || config.apis.list}.`}
            </span>
            <div style={{ display: 'inline-flex', gap: 8 }}>
              {errorStatus === 401 && (
                <Link to="/login" className="ax-btn ax-btn--primary ax-btn--xs" style={{ textDecoration: 'none' }}>
                  Log In
                </Link>
              )}
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => void loadDashboardData()}>
                Retry
              </button>
            </div>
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
                <label htmlFor={`${config.key}-district`} style={labelStyle}>{isMaharashtraSwp ? 'Division:' : 'District:'}</label>
                <select
                  id={`${config.key}-district`}
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option value="All">{isMaharashtraSwp ? `All Divisions (${districtOptions.length})` : `All Districts (${districtOptions.length})`}</option>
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
                {isSrtWithMetrics || isBiharUla ? (
                  <>
                    {selectedDistrict !== 'All' ? `Execution overview for ` : `${config.stateLabel} ${isBiharUla ? 'ULA' : 'SRT'} execution overview: `}
                    {selectedDistrict !== 'All' && <b>{selectedDistrict}: </b>}
                    <b>{num(srt.site_count)} sites</b> ({num(goaQuery.sanction_load)} kW)
                    {selectedDistrict === 'All' && <> across <b>{districtOptions.length} districts</b></>}.
                    <b> {num(srt.complete)} ({pctComplete}%)</b> installed, <b>{num(goaQuery.metering_status)}</b> metered,{' '}
                    <b>{num(goaQuery.rms_status)}</b> RMS active{isSrtWithMetrics ? <>, and <b>{num(goaQuery.ic_payment)} kW</b> I&amp;C paid</> : null}.
                  </>
                ) : isBiharSsl ? (
                  <>
                    {selectedDistrict !== 'All' ? `Execution overview for ` : `${config.stateLabel} SSL execution overview: `}
                    {selectedDistrict !== 'All' && <b>{selectedDistrict}: </b>}
                    <b>{num(srt.site_count)} lights</b> across <b>{districtOptions.length} districts</b> and <b>{blockwise.length} blocks</b>.
                    <b> {num(goaQuery.wo_recieved)}</b> WO received, <b>{num(srt.supply_done)}</b> supplied, <b>{num(srt.complete)} ({pctComplete}%)</b> installed, and <b>{num(goaQuery.installation_inspect)}</b> BREDA inspected.
                  </>
                ) : isHimachal ? (
                  <>
                    {selectedDistrict !== 'All' ? `Execution overview for ` : `${config.stateLabel} execution overview: `}
                    {selectedDistrict !== 'All' && <b>{selectedDistrict}: </b>}
                    <b>{num(srt.site_count)} sites</b>
                    {selectedDistrict === 'All' && (
                      <> across <b>{districtOptions.length} districts</b>{isHimachalShl ? <> and <b>{blockwise.length} blocks</b></> : null}</>
                    )}.
                    <b> {num(srt.supply_done)}</b> supplied, <b>{num(srt.complete)} ({pctComplete}%)</b> installed,{' '}
                    <b>{num(srt.inspection_done)}</b> inspected, and <b>{num(srt.installation_payment_done)}</b> inst. payments done.
                  </>
                ) : isMaharashtraSwp ? (
                  <>
                    Maharashtra SWP overview: <b>{num(srt.site_count)} sites</b> across <b>{districtOptions.length} divisions</b>.
                    <b> {num(srt.wo_status_done)}</b> work orders done, <b>{num(srt.complete)} ({pctComplete}%)</b> installed,{' '}
                    <b>{num(srt.inspection_done)}</b> inspected, and <b>{num(srt.invoice_done)}</b> invoiced.
                  </>
                ) : selectedDistrict !== 'All' ? (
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
                <dt>{selectedDistrict !== 'All' ? (isMaharashtraSwp ? 'Division' : 'District') : isMaharashtraSwp ? 'Total Divisions' : 'Total Districts'}</dt>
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
                <dt>{isSrtWithMetrics || isBiharUla ? 'Meter Installed' : isBiharSsl ? 'BREDA Inspected' : isHimachal ? 'Inspection Done' : 'Verify Approved'}</dt>
                <dd className="ax-num">{isSrtWithMetrics || isBiharUla ? num(goaQuery.metering_status) : isBiharSsl ? num(goaQuery.installation_inspect) : isHimachal ? num(srt.inspection_done) : num(srt.verify_approved)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>
                  {isSrtWithMetrics || isBiharUla ? `${num(goaQuery.rms_status)} RMS Working` : isBiharSsl ? `${num(goaQuery.installation_not_inspect)} Pending` : isHimachal ? `${num(srt.inspection_pending)} Pending` : `${num(srt.verify_pending)} In Audit`}
                </small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4-6. State-Aware KPI Cards Grid */}
        {isMaharashtraSwp ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Maharashtra SWP allocation" spark={siteSpark} onClick={() => openDrillDown('total', 'All Maharashtra SWP Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="cyan" label="WO Done" value={num(srt.wo_status_done)} unit="Sites" sub={`${num(srt.wo_status_pending)} WO pending`} badge={`${pctOf(srt.wo_status_done, srt.site_count)}%`} onClick={() => openDrillDown('wo-done', 'Work Order Done')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} material pending`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Done')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub={`${num(srt.pending)} install pending`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Inspection Done" value={num(srt.inspection_done)} unit="Sites" sub={`${num(srt.inspection_pending)} inspection pending`} badge={`${pctOf(srt.inspection_done, srt.site_count)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />
            <KpiCard icon={I_DOC} tone="emerald" label="Invoice Done" value={num(srt.invoice_done)} unit="Sites" sub={`${num(srt.invoice_pending)} invoice pending`} badge={`${pctOf(srt.invoice_done, srt.site_count)}%`} onClick={() => openDrillDown('invoice-done', 'Invoice Done')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="90% Payment Done" value={num(srt.inst_pay80_complete)} unit="Sites" sub={`${num(srt.inst_pay80_pending)} 90% pending`} badge={`${pctOf(srt.inst_pay80_complete, srt.site_count)}%`} onClick={() => openDrillDown('payment-90-done', '90% Payment Done')} />
            <KpiCard icon={I_CREDIT} tone="amber" label="10% Payment Done" value={num(srt.inst_pay20_complete)} unit="Sites" sub={`${num(srt.inst_pay20_pending)} 10% pending`} badge={`${pctOf(srt.inst_pay20_complete, srt.site_count)}%`} onClick={() => openDrillDown('payment-10-done', '10% Payment Done')} />
          </>
        ) : isKarnatakaSwp ? (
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
            <KpiCard icon={I_CREDIT} tone="violet" label="Pay 45% Done" value={num(srt.payment45_done)} unit="Sites" sub={`${num(srt.payment45_pending)} 45% pending`} onClick={() => openDrillDown('payment45-done', '45% Payment Done')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Pay 90% Done" value={num(srt.inst_pay80_complete)} unit="Sites" sub={`${num(srt.inst_pay80_pending)} 90% pending`} badge={`${pctOf(srt.inst_pay80_complete, srt.site_count)}%`} onClick={() => openDrillDown('payment90-done', '90% Payment Done')} />
            <KpiCard icon={I_CREDIT} tone="amber" label="Pay 10% Done" value={num(srt.inst_pay20_complete)} unit="Sites" sub={`${num(srt.inst_pay20_pending)} 10% pending`} onClick={() => openDrillDown('payment10-done', 'Payment 10% Done')} />
          </>
        ) : isTripuraShl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub={`${districtOptions.length} Districts tracked`} spark={siteSpark} onClick={() => openDrillDown('total', 'All Tripura TREDA Sites')} />
            <KpiCard icon={I_PACKAGE} tone="cyan" label="Total Capacity / Qty" value={num(srt.total_qty)} unit="Qty" sub="Sum of TREDA quantities" onClick={() => openDrillDown('total', 'All Tripura TREDA Sites')} />
            <KpiCard icon={I_TRUCK} tone="emerald" label="Material Supplied" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(srt.material_pending)} pending supply`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown('material-done', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub="Equipment awaiting mapping" onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Total Installed (YES)" value={num(srt.complete)} unit="Sites" sub={`${num(srt.pending)} install pending`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('status-yes', 'Installed (Status YES)')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending (NO)" value={num(srt.pending)} unit="Sites" sub="Awaiting installation" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('status-no', 'Install Pending (Status NO)')} />

            <KpiCard icon={I_CREDIT} tone="emerald" label="Payment 90% Received" value={num(srt.inst_pay80_complete)} unit="Sites" sub={`${num(srt.inst_pay80_pending)} 90% pending`} badge={`${pctOf(srt.inst_pay80_complete, srt.site_count)}%`} onClick={() => openDrillDown('pay90-done', 'Payment 90% Received')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Payment 90% Pending" value={num(srt.inst_pay80_pending)} unit="Sites" sub="90% tranche pending" onClick={() => openDrillDown('pay90-pending', 'Payment 90% Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Y1 Q1 CMC Done" value={num(srt.verify_approved)} unit="Sites" sub={`${num(srt.verify_pending)} Y1 Q1 pending`} badge={`${pctOf(srt.verify_approved, srt.site_count)}%`} onClick={() => openDrillDown('y1-cmc-done', 'Y1 Q1 CMC Done')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="1st Yr CMC (2%) Paid" value={num(trPayStats.pay1Done)} unit="Sites" sub={`${num(trPayStats.pay1Pend)} pending`} onClick={() => openDrillDown('pay1-done', '1st Year CMC (2%) Paid')} />
            <KpiCard icon={I_AWARD} tone="cyan" label="2nd Yr CMC (2%) Paid" value={num(trPayStats.pay2Done)} unit="Sites" sub={`${num(trPayStats.pay2Pend)} pending`} onClick={() => openDrillDown('pay2-done', '2nd Year CMC (2%) Paid')} />
            <KpiCard icon={I_AWARD} tone="violet" label="3rd Yr CMC (2%) Paid" value={num(trPayStats.pay3Done)} unit="Sites" sub={`${num(trPayStats.pay3Pend)} pending`} onClick={() => openDrillDown('pay3-done', '3rd Year CMC (2%) Paid')} />
            <KpiCard icon={I_AWARD} tone="pink" label="4th Yr CMC (2%) Paid" value={num(trPayStats.pay4Done)} unit="Sites" sub={`${num(trPayStats.pay4Pend)} pending`} onClick={() => openDrillDown('pay4-done', '4th Year CMC (2%) Paid')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="5th Yr CMC (2%) Paid" value={num(trPayStats.pay5Done)} unit="Sites" sub={`${num(trPayStats.pay5Pend)} pending`} onClick={() => openDrillDown('pay5-done', '5th Year CMC (2%) Paid')} />
          </>
        ) : isArunachalShl ? (
          <>
            <KpiCard
              icon={I_PIN}
              tone="accent"
              label="Total Sites"
              value={num(srt.site_count)}
              unit="Sites"
              sub="Total Arunachal SHL sites"
              spark={siteSpark}
              onClick={() => openDrillDown('total', 'All Arunachal SHL Sites')}
            />
            <KpiCard
              icon={I_USER_CHECK}
              tone="emerald"
              label="WO Done"
              value={num(srt.wo_status_done)}
              unit="Sites"
              sub={`${num(srt.wo_status_pending)} WO pending`}
              badge={`${pctOf(srt.wo_status_done, srt.site_count)}%`}
              onClick={() => openDrillDown('wo-done', 'Work Order Done')}
            />
            <KpiCard
              icon={I_CLOCK}
              tone="amber"
              label="WO Pending"
              value={num(srt.wo_status_pending)}
              unit="Sites"
              sub="Work order awaiting issue"
              onClick={() => openDrillDown('wo-pending', 'Work Order Pending')}
            />
            <KpiCard
              icon={I_TRUCK}
              tone="cyan"
              label="Material Done"
              value={num(srt.material_dispatch)}
              unit="Sites"
              sub={`${num(srt.material_pending)} material pending`}
              badge={`${pctMaterialDispatch}%`}
              onClick={() => openDrillDown('material-done', 'Material Done')}
            />
            <KpiCard
              icon={I_PACKAGE}
              tone="amber"
              label="Material Pending"
              value={num(srt.material_pending)}
              unit="Sites"
              sub="Material dispatch pending"
              onClick={() => openDrillDown('material-pending', 'Material Pending')}
            />
            <KpiCard
              icon={I_DONE}
              tone="emerald"
              label="Installed Sites"
              value={num(srt.complete)}
              unit="Sites"
              sub={`${num(srt.pending)} install pending`}
              badge={`${pctComplete}%`}
              spark={completeSpark}
              onClick={() => openDrillDown('installation-done', 'Installation Done')}
            />

            <KpiCard
              icon={I_CLOCK}
              tone="amber"
              label="Install Pending"
              value={num(srt.pending)}
              unit="Sites"
              sub="Installation awaiting"
              badge={`${pctPending}%`}
              spark={pendingSpark}
              onClick={() => openDrillDown('installation-pending', 'Installation Pending')}
            />
            <KpiCard
              icon={I_SHIELD}
              tone="violet"
              label="Inspection Done"
              value={num(srt.inspection_done)}
              unit="Sites"
              sub={`${num(srt.inspection_pending)} inspection pending`}
              badge={`${pctOf(srt.inspection_done, srt.site_count)}%`}
              onClick={() => openDrillDown('inspection-done', 'Inspection Done')}
            />
            <KpiCard
              icon={I_X}
              tone="red"
              label="Inspection Pending"
              value={num(srt.inspection_pending)}
              unit="Sites"
              sub="Awaiting QA inspection"
              onClick={() => openDrillDown('inspection-pending', 'Inspection Pending')}
            />
            <KpiCard
              icon={I_DOC}
              tone="accent"
              label="APEDA Billed"
              value={inr(srt.apeda_billed)}
              sub={`${num(srt.apeda_invoices)} invoices · ${num(srt.apeda_lights)} lights`}
              onClick={() => navigate('/main-portal/arunachal/shl/apeda-billing')}
            />
            <KpiCard
              icon={I_CREDIT}
              tone="cyan"
              label="APEDA Received"
              value={inr(srt.apeda_received)}
              sub={`Short ${inr(srt.apeda_short)}`}
              onClick={() => navigate('/main-portal/arunachal/shl/apeda-billing')}
            />
            <KpiCard
              icon={I_AWARD}
              tone="emerald"
              label="Vendor Paid"
              value={inr(srt.vendor_paid)}
              sub={`Net payable ${inr(srt.vendor_net_payable)}`}
              onClick={() => navigate('/main-portal/arunachal/shl/vendor-payment')}
            />
            <KpiCard
              icon={I_CLOCK}
              tone="amber"
              label="Vendor Due"
              value={inr(srt.vendor_due)}
              sub={`TDS ${inr(srt.vendor_tds)}`}
              onClick={() => navigate('/main-portal/arunachal/shl/vendor-payment')}
            />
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
        ) : isSrtWithMetrics ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub={`${num(goaQuery.sanction_load)} kW Sanctioned`} spark={siteSpark} onClick={() => openDrillDown('total', `All ${config.stateLabel} SRT Sites`)} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="Feasible Sites" value={num(goaQuery.site_not_cancel ?? srt.site_count)} unit="Sites" sub={`${num(goaQuery.not_cancel_load)} kW`} onClick={() => openDrillDown(srtStatusKey('feasible-site', 'not-cancel-site'), 'Feasible Sites')} />
            <KpiCard icon={I_X} tone="red" label="Cancel Sites" value={num(goaQuery.site_cancel)} unit="Sites" sub={`${num(goaQuery.cancel_load)} kW cancelled`} onClick={() => openDrillDown('cancel-site', 'Cancelled Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Dispatched" value={num(srt.material_dispatch)} unit="Sites" sub={`${num(goaQuery.material_i_date)} kW dispatched`} badge={`${pctMaterialDispatch}%`} onClick={() => openDrillDown(srtStatusKey('dispatched', 'material-dispatch'), 'Material Dispatched')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(srt.material_pending)} unit="Sites" sub={`${num(goaQuery.material_ni_date)} kW pending`} onClick={() => openDrillDown(srtStatusKey('not-dispatched', 'material-not-dispatch'), 'Material Not Dispatched')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Material Paid" value={num(goaQuery.count_material_payment)} unit="Sites" sub={`${num(goaQuery.material_payment)} kW`} onClick={() => openDrillDown('material-payment', 'Material Payment Done')} />

            <KpiCard icon={I_CLOCK} tone="amber" label="Mat. Pay Pending" value={num(goaQuery.count_material_npayment)} unit="Sites" sub={`${num(goaQuery.material_npayment)} kW`} onClick={() => openDrillDown(srtStatusKey('not-material-payment', 'material-not-payment'), 'Material Payment Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub={`${num(goaQuery.installation_status)} kW installed`} badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown(srtStatusKey('install', 'installed'), 'Installed Sites')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Not Installed" value={num(srt.pending)} unit="Sites" sub={`${num(goaQuery.installation_nstatus)} kW pending`} badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown(srtStatusKey('not-install', 'not-installed'), 'Not Installed Sites')} />
            <KpiCard icon={I_BOLT} tone="violet" label="Meter Installed" value={num(goaQuery.metering_status)} unit="Sites" sub={`${num(goaQuery.metering_load)} kW`} onClick={() => openDrillDown(srtStatusKey('meter-install', 'metering-done'), 'Meter Installed')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Meter Pending" value={num(goaQuery.metering_nstatus)} unit="Sites" sub={`${num(goaQuery.metering_nload)} kW`} onClick={() => openDrillDown(srtStatusKey('meter-not-install', 'metering-pending'), 'Meter Not Installed')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="RMS Working" value={num(goaQuery.rms_status)} unit="Sites" sub={`${num(goaQuery.rms_load)} kW`} onClick={() => openDrillDown(srtStatusKey('rms-working', 'rms-done'), 'RMS Working')} />

            <KpiCard icon={I_X} tone="amber" label="RMS Pending" value={num(goaQuery.rms_nstatus)} unit="Sites" sub={`${num(goaQuery.rms_nload)} kW`} onClick={() => openDrillDown(srtStatusKey('not-rms-working', 'rms-pending'), 'RMS Not Working')} />
            <KpiCard icon={I_DOC} tone="accent" label="I & C Bill Submitted" value={num(goaQuery.ic_bill_submit)} unit="kW" sub={`${num(goaQuery.ic_bill_nsubmit)} kW pending`} onClick={() => openDrillDown('ic-bill-submit', 'I & C Bill Submitted')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="I & C Payment Done" value={num(goaQuery.ic_payment)} unit="kW" sub={`${num(goaQuery.ic_npayment)} kW pending`} onClick={() => openDrillDown('ic-payment', 'I & C Payment Done')} />
            {isGoaSrt && (
              <>
                <KpiCard icon={I_AWARD} tone="cyan" label="Pay From Center" value={num(goaQuery.pay_from_center)} unit="Sites" sub={`${num(goaQuery.npay_from_center)} pending`} onClick={() => openDrillDown('pay-from-center', 'Pay From Center')} />
                <KpiCard icon={I_AWARD} tone="violet" label="Pay From State" value={num(goaQuery.pay_from_state)} unit="Sites" sub={`${num(goaQuery.npay_from_state)} pending`} onClick={() => openDrillDown('pay-from-state', 'Pay From State')} />
                <KpiCard icon={I_USER_CHECK} tone="emerald" label="Agreement & NDC" value={num(goaQuery.ndc)} unit="Sites" sub={`${num(goaQuery.nndc)} pending`} onClick={() => openDrillDown('ndc', 'NDC Complete')} />
                <KpiCard icon={I_DOC} tone="pink" label="Cheque Received" value={num(goaQuery.check_received_status)} unit="Sites" sub={`${num(goaQuery.ncheck_received_status)} pending`} onClick={() => openDrillDown('check-received-status', 'Cheque Received')} />
                <KpiCard icon={I_BOLT} tone="accent" label="Load Enhancement" value={num(goaQuery.load_enhancement)} unit="Sites" sub={`${num(goaQuery.load_enhancement_capacity)} kW`} onClick={() => openDrillDown('load-enhancement', 'Load Enhancement')} />
              </>
            )}
            {isBiharSrt && (
              <>
                <KpiCard icon={I_DOC} tone="cyan" label="ABC Format" value={num(goaQuery.abc_format)} unit="Sites" sub="ABC formatted sites" onClick={() => openDrillDown('abc-format', 'ABC Format Complete')} />
                <KpiCard icon={I_PIN} tone="violet" label="Geo Images" value={num(goaQuery.geo_image_status)} unit="Sites" sub="Geotagged sites" onClick={() => openDrillDown('geo-image', 'Geo Image Complete')} />
                <KpiCard icon={I_SHIELD} tone="emerald" label="Insurance" value={num(goaQuery.insurance)} unit="Sites" sub="Insured sites" onClick={() => openDrillDown('insurance', 'Insurance Complete')} />
              </>
            )}
            <KpiCard icon={I_DONE} tone="emerald" label="AMC 1st Done" value={num(goaQuery.amc_1st_2_done)} unit="Sites" sub={`${num(goaQuery.amc_1st_2_pending)} pending`} onClick={() => openDrillDown(srtStatusKey('amc-1st-done', 'amc-1st-2-done'), 'AMC 1st Done')} />
            <KpiCard icon={I_DONE} tone="cyan" label="AMC 2nd Done" value={num(goaQuery.amc_2nd_2_done)} unit="Sites" sub={`${num(goaQuery.amc_2nd_2_pending)} pending`} onClick={() => openDrillDown(srtStatusKey('amc-2nd-done', 'amc-2nd-2-done'), 'AMC 2nd Done')} />
            <KpiCard icon={I_DONE} tone="violet" label="AMC 3rd Done" value={num(goaQuery.amc_3rd_2_done)} unit="Sites" sub={`${num(goaQuery.amc_3rd_2_pending)} pending`} onClick={() => openDrillDown(srtStatusKey('amc-3rd-done', 'amc-3rd-2-done'), 'AMC 3rd Done')} />
            <KpiCard icon={I_DONE} tone="pink" label="AMC 4th Done" value={num(goaQuery.amc_4th_2_done)} unit="Sites" sub={`${num(goaQuery.amc_4th_2_pending)} pending`} onClick={() => openDrillDown(srtStatusKey('amc-4th-done', 'amc-4th-2-done'), 'AMC 4th Done')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="AMC 5th Done" value={num(goaQuery.amc_5th_2_done)} unit="Sites" sub={`${num(goaQuery.amc_5th_2_pending)} pending`} onClick={() => openDrillDown(srtStatusKey('amc-5th-done', 'amc-5th-2-done'), 'AMC 5th Done')} />
          </>
        ) : isBiharSsl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Target" value={num(srt.site_count)} unit="Targets" sub="Active Targets" spark={siteSpark} onClick={() => openDrillDown('total', 'All Bihar SSL Targets')} />
            <KpiCard icon={I_DOC} tone="cyan" label="WO Received" value={num(goaQuery.wo_recieved)} unit="Targets" sub={`${num(goaQuery.wo_not_recieved)} WO pending`} onClick={() => openDrillDown('work-order-recieved', 'Work Order Received')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="WO Pending" value={num(goaQuery.wo_not_recieved)} unit="Targets" sub="Work order awaiting" onClick={() => openDrillDown('work-order-not-recieved', 'Work Order Pending')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(srt.supply_done)} unit="Targets" sub={`${num(srt.supply_not_done)} supply pending`} onClick={() => openDrillDown('supplied', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Supply Pending" value={num(srt.supply_not_done)} unit="Targets" sub="Supply awaiting" onClick={() => openDrillDown('not-supplied', 'Supply Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Material Inspected" value={num(srt.inspection_done)} unit="Targets" sub={`${num(srt.inspection_pending)} pending`} onClick={() => openDrillDown('inspection-done', 'Material Inspected')} />

            <KpiCard icon={I_CLOCK} tone="amber" label="Inspect Pending" value={num(srt.inspection_pending)} unit="Targets" sub="Material inspection pending" onClick={() => openDrillDown('inspection-not-done', 'Material Inspect Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Targets" value={num(srt.complete)} unit="Targets" sub={`${num(srt.pending)} install pending`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installed Targets')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(srt.pending)} unit="Targets" sub="Installation pending" spark={pendingSpark} onClick={() => openDrillDown('installation-not-done', 'Installation Pending')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="BREDA Inspected" value={num(goaQuery.installation_inspect)} unit="Targets" sub={`${num(goaQuery.installation_not_inspect)} pending`} onClick={() => openDrillDown('installation-inspection-done', 'BREDA Inspected')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="BREDA Pending" value={num(goaQuery.installation_not_inspect)} unit="Targets" sub="BREDA inspection pending" onClick={() => openDrillDown('installation-inspection-not-done', 'BREDA Inspect Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="40% Pay Done" value={num(goaQuery.pay_40)} unit="Targets" sub={`${num(goaQuery.pay_not_40)} pending`} onClick={() => openDrillDown('payment-40', '40% Payment Done')} />

            <KpiCard icon={I_CLOCK} tone="amber" label="40% Pay Pending" value={num(goaQuery.pay_not_40)} unit="Targets" sub="40% tranche pending" onClick={() => openDrillDown('payment-not-40', '40% Payment Pending')} />
            <KpiCard icon={I_CREDIT} tone="cyan" label="5% Pay Done" value={num(goaQuery.pay_5)} unit="Targets" sub={`${num(goaQuery.pay_not_5)} pending`} onClick={() => openDrillDown('payment-5', '5% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="5% Pay Pending" value={num(goaQuery.pay_not_5)} unit="Targets" sub="5% tranche pending" onClick={() => openDrillDown('payment-not-5', '5% Payment Pending')} />
            <KpiCard icon={I_CREDIT} tone="violet" label="25% Pay Done" value={num(goaQuery.pay_25)} unit="Targets" sub={`${num(goaQuery.pay_not_25)} pending`} onClick={() => openDrillDown('payment-25', '25% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="25% Pay Pending" value={num(goaQuery.pay_not_25)} unit="Targets" sub="25% tranche pending" onClick={() => openDrillDown('payment-not-25', '25% Payment Pending')} />

            <KpiCard icon={I_AWARD} tone="emerald" label="AMC 1st Done" value={num(goaQuery.amc_1st_6)} unit="Targets" sub={`${num(goaQuery.amc_not_1st_6)} pending`} onClick={() => openDrillDown('amc-1st-6', 'AMC 1st Done')} />
            <KpiCard icon={I_AWARD} tone="cyan" label="AMC 2nd Done" value={num(goaQuery.amc_2nd_6)} unit="Targets" sub={`${num(goaQuery.amc_not_2nd_6)} pending`} onClick={() => openDrillDown('amc-2nd-6', 'AMC 2nd Done')} />
            <KpiCard icon={I_AWARD} tone="violet" label="AMC 3rd Done" value={num(goaQuery.amc_3rd_6)} unit="Targets" sub={`${num(goaQuery.amc_not_3rd_6)} pending`} onClick={() => openDrillDown('amc-3rd-6', 'AMC 3rd Done')} />
            <KpiCard icon={I_AWARD} tone="pink" label="AMC 4th Done" value={num(goaQuery.amc_4th_6)} unit="Targets" sub={`${num(goaQuery.amc_not_4th_6)} pending`} onClick={() => openDrillDown('amc-4th-6', 'AMC 4th Done')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="AMC 5th Done" value={num(goaQuery.amc_5th_6)} unit="Targets" sub={`${num(goaQuery.amc_not_5th_6)} pending`} onClick={() => openDrillDown('amc-5th-6', 'AMC 5th Done')} />
          </>
        ) : isBiharUla ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub={`${num(goaQuery.sanction_load)} kW Active`} spark={siteSpark} onClick={() => openDrillDown('total', 'All Bihar ULA Sites')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="Feasible Sites" value={num(goaQuery.site_not_cancel ?? srt.site_count)} unit="Sites" sub={`${num(goaQuery.not_cancel_load)} kW`} onClick={() => openDrillDown('feasible-site', 'Feasible Sites')} />
            <KpiCard icon={I_X} tone="red" label="Cancel Sites" value={num(goaQuery.site_cancel)} unit="Sites" sub={`${num(goaQuery.cancel_load)} kW cancelled`} onClick={() => openDrillDown('cancel-site', 'Cancelled Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Dispatched" value={num(goaQuery.material_dispatch ?? srt.material_dispatch)} unit="Sites" sub="Dispatched sites" onClick={() => openDrillDown('dispatched', 'Material Dispatched')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(goaQuery.material_not_dispatch ?? srt.material_pending)} unit="Sites" sub="Dispatch pending" onClick={() => openDrillDown('not-dispatched', 'Material Pending')} />

            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(srt.complete)} unit="Sites" sub={`${num(goaQuery.inst_status)} kW installed`} spark={completeSpark} onClick={() => openDrillDown('install', 'Installed Sites')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Not Installed" value={num(srt.pending)} unit="Sites" sub={`${num(goaQuery.inst_nstatus)} kW pending`} spark={pendingSpark} onClick={() => openDrillDown('not-install', 'Not Installed')} />
            <KpiCard icon={I_BOLT} tone="violet" label="Meter Installed" value={num(goaQuery.metering_status)} unit="Nos." sub="Meter installed" onClick={() => openDrillDown('meter-install', 'Meter Installed')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Meter Pending" value={num(goaQuery.metering_nstatus)} unit="Nos." sub="Meter pending" onClick={() => openDrillDown('meter-not-install', 'Meter Pending')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="RMS Working" value={num(goaQuery.rms_status)} unit="Nos." sub="RMS working" onClick={() => openDrillDown('rms-working', 'RMS Working')} />

            <KpiCard icon={I_X} tone="amber" label="RMS Pending" value={num(goaQuery.rms_nstatus)} unit="Nos." sub="RMS pending" onClick={() => openDrillDown('not-rms-working', 'RMS Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Material Paid" value={num(goaQuery.count_material_payment)} unit="Sites" sub={`${num(goaQuery.material_payment)} kW`} onClick={() => openDrillDown('material-payment', 'Material Paid')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Mat. Pay Pending" value={num(goaQuery.count_material_npayment)} unit="Sites" sub={`${num(goaQuery.material_npayment)} kW`} onClick={() => openDrillDown('not-material-payment', 'Material Payment Pending')} />
          </>
        ) : isHimachalSsl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Himachal SSL sites" spark={siteSpark} onClick={() => openDrillDown('total', 'All Himachal SSL Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Supplied" value={num(srt.supply_done)} unit="Sites" sub="Material supplied" badge={`${pctOf(srt.supply_done, srt.site_count)}%`} onClick={() => openDrillDown('supplied', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Not Supplied" value={num(srt.supply_not_done)} unit="Sites" sub="Material supply pending" onClick={() => openDrillDown('not-supplied', 'Material Not Supplied')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installation Done" value={num(srt.complete)} unit="Sites" sub="SSL installed" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Installation Not Done" value={num(srt.pending)} unit="Sites" sub="Installation pending" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('installation-not-done', 'Installation Not Done')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Inspection Done" value={num(srt.inspection_done)} unit="Sites" sub="QA inspected" badge={`${pctOf(srt.inspection_done, srt.site_count)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />

            <KpiCard icon={I_X} tone="red" label="Inspection Not Done" value={num(srt.inspection_pending)} unit="Sites" sub="Inspection pending" onClick={() => openDrillDown('inspection-not-done', 'Inspection Not Done')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Supply Pay Done" value={num(srt.supply_payment_done)} unit="Sites" sub="On supply payment done" badge={`${pctOf(srt.supply_payment_done, srt.site_count)}%`} onClick={() => openDrillDown('on-supply-payment-done', 'On Supply Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Supply Pay Pending" value={num(srt.supply_payment_not_done)} unit="Sites" sub="On supply payment pending" onClick={() => openDrillDown('on-supply-payment-pending', 'On Supply Payment Pending')} />
            <KpiCard icon={I_CREDIT} tone="cyan" label="Install Pay Done" value={num(srt.installation_payment_done)} unit="Sites" sub="Installation payment done" badge={`${pctOf(srt.installation_payment_done, srt.site_count)}%`} onClick={() => openDrillDown('installation-payment-done', 'Installation Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pay Pending" value={num(srt.installation_payment_not_done)} unit="Sites" sub="Installation payment pending" onClick={() => openDrillDown('installation-payment-pending', 'Installation Payment Pending')} />
            <KpiCard icon={I_AWARD} tone="pink" label="Perf. Equity Done" value={num(srt.performance_equity_done)} unit="Sites" sub={`${num(srt.performance_equity_not_done)} equity pending`} badge={`${pctOf(srt.performance_equity_done, srt.site_count)}%`} onClick={() => openDrillDown('performance-equity-done', 'Performance Equity Done')} />
          </>
        ) : isHimachalShl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(srt.site_count)} unit="Sites" sub="Total Himachal SHL sites" spark={siteSpark} onClick={() => openDrillDown('total', 'All Himachal SHL Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Supplied" value={num(srt.supply_done)} unit="Sites" sub="Material supplied" badge={`${pctOf(srt.supply_done, srt.site_count)}%`} onClick={() => openDrillDown('supplied', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Not Supplied" value={num(srt.supply_not_done)} unit="Sites" sub="Material supply pending" onClick={() => openDrillDown('not-supplied', 'Material Not Supplied')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installation Done" value={num(srt.complete)} unit="Sites" sub="Home lights installed" badge={`${pctComplete}%`} spark={completeSpark} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Installation Not Done" value={num(srt.pending)} unit="Sites" sub="Installation pending" badge={`${pctPending}%`} spark={pendingSpark} onClick={() => openDrillDown('installation-not-done', 'Installation Not Done')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Inspection Done" value={num(srt.inspection_done)} unit="Sites" sub="QA inspected" badge={`${pctOf(srt.inspection_done, srt.site_count)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />

            <KpiCard icon={I_X} tone="red" label="Inspection Not Done" value={num(srt.inspection_pending)} unit="Sites" sub="Inspection pending" onClick={() => openDrillDown('inspection-not-done', 'Inspection Not Done')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Install Pay Done" value={num(srt.installation_payment_done)} unit="Sites" sub="Installation payment done" badge={`${pctOf(srt.installation_payment_done, srt.site_count)}%`} onClick={() => openDrillDown('installation-payment-done', 'Installation Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pay Pending" value={num(srt.installation_payment_not_done)} unit="Sites" sub="Installation payment pending" onClick={() => openDrillDown('installation-payment-pending', 'Installation Payment Pending')} />
            <KpiCard icon={I_AWARD} tone="cyan" label="Districts & Blocks" value={num(districtOptions.length)} unit="Districts" sub={`${num(blockwise.length)} Blocks tracked`} onClick={() => openDrillDown('total', 'All Himachal SHL Sites')} />
          </>
        ) : isUpSsl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Target" value={num(upMergedQuery.site_count)} unit="Sites" sub="All UP SSL Sites" onClick={() => navigate('/main-portal/up/ssl/view')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(upMergedQuery.supply_done)} unit="Sites" sub={`${num(upMergedQuery.supply_not_done)} supply pending`} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Supply Pending" value={num(upMergedQuery.supply_not_done)} unit="Sites" sub="Material supply awaiting" />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed Sites" value={num(upMergedQuery.installation_done)} unit="Sites" sub={`${num(upMergedQuery.installation_not_done)} install pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(upMergedQuery.installation_not_done)} unit="Sites" sub="Installation awaiting" />
            <KpiCard icon={I_CREDIT} tone="violet" label="85% Pay Received" value={num(upMergedQuery.pay_85)} unit="Sites" sub={`${num(upMergedQuery.pay_not_85)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="85% Pay Pending" value={num(upMergedQuery.pay_not_85)} unit="Sites" sub="85% payment awaiting" />
            <KpiCard icon={I_AWARD} tone="emerald" label="AMC Visits Done" value={num(upMergedQuery.amc_visit)} unit="Sites" sub={`${num(upMergedQuery.amc_pending)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="AMC Visits Pending" value={num(upMergedQuery.amc_pending)} unit="Sites" sub="AMC visits awaiting" />
          </>
        ) : isUpKusumB ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(upMergedQuery.jk_count ?? upMergedQuery.allocate ?? upMergedQuery.site_count)} unit="Sites" sub="All Kusum B Sites" onClick={() => navigate('/main-portal/up/swp/kusum-b/view')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(upMergedQuery.material_supply ?? upMergedQuery.material_supplied)} unit="Sites" sub={`${num(upMergedQuery.material_not_supply ?? upMergedQuery.not_supplied)} pending`} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Supply Pending" value={num(upMergedQuery.material_not_supply ?? upMergedQuery.not_supplied)} unit="Sites" sub="Material supply pending" />
            <KpiCard icon={I_DONE} tone="emerald" label="Total Installed" value={num(upMergedQuery.total_install ?? upMergedQuery.total_installed)} unit="Sites" sub={`${num(upMergedQuery.total_not_install ?? upMergedQuery.pending_installed)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(upMergedQuery.total_not_install ?? upMergedQuery.pending_installed)} unit="Sites" sub="Installation awaiting" />
            <KpiCard icon={I_DOC} tone="violet" label="JCR Submitted" value={num(upMergedQuery.file_submit)} unit="Sites" sub={`${num(upMergedQuery.file_not_submit)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="JCR Pending" value={num(upMergedQuery.file_not_submit)} unit="Sites" sub="JCR awaiting" />
            <KpiCard icon={I_CREDIT} tone="emerald" label="40% Pay Done" value={num(upMergedQuery.pay40)} unit="Sites" sub={`${num(upMergedQuery.notpay40)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="40% Pay Pending" value={num(upMergedQuery.notpay40)} unit="Sites" sub="40% tranche pending" />
            <KpiCard icon={I_CREDIT} tone="cyan" label="35% Pay Done" value={num(upMergedQuery.pay35)} unit="Sites" sub={`${num(upMergedQuery.notpay35)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="35% Pay Pending" value={num(upMergedQuery.notpay35)} unit="Sites" sub="35% tranche pending" />
            <KpiCard icon={I_CREDIT} tone="emerald" label="15% Pay Done" value={num(upMergedQuery.pay15)} unit="Sites" sub={`${num(upMergedQuery.notpay15)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="15% Pay Pending" value={num(upMergedQuery.notpay15)} unit="Sites" sub="15% tranche pending" />
            <KpiCard icon={I_CREDIT} tone="violet" label="10% Pay Done" value={num(upMergedQuery.pay10)} unit="Sites" sub={`${num(upMergedQuery.notpay10)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="10% Pay Pending" value={num(upMergedQuery.notpay10)} unit="Sites" sub="10% tranche pending" />
            <KpiCard icon={I_BOLT} tone="accent" label="SCADA Done" value={num(upMergedQuery.scada_data ?? upMergedQuery.data_upload_scada)} unit="Sites" sub={`${num(upMergedQuery.scada_pending ?? upMergedQuery.data_pending_scada)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="SCADA Pending" value={num(upMergedQuery.scada_pending ?? upMergedQuery.data_pending_scada)} unit="Sites" sub="SCADA upload awaiting" />
          </>
        ) : isUpKusumC ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Allocate" value={num(upMergedQuery.allocate)} unit="Sites" sub="Total Allocated" onClick={() => navigate('/main-portal/up/swp/kusum-c/view')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(upMergedQuery.material_supplied)} unit="Sites" sub={`${num(upMergedQuery.not_supplied)} pending`} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Supply Pending" value={num(upMergedQuery.not_supplied)} unit="Sites" sub="Material supply pending" />
            <KpiCard icon={I_DONE} tone="emerald" label="Total Installed" value={num(upMergedQuery.total_installed)} unit="Sites" sub={`${num(upMergedQuery.pending_installed)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Install Pending" value={num(upMergedQuery.pending_installed)} unit="Sites" sub="Installation pending" />
            <KpiCard icon={I_DOC} tone="violet" label="Docs Submitted" value={num(upMergedQuery.file_submit)} unit="Sites" sub={`${num(upMergedQuery.file_not_submit)} pending`} />
            <KpiCard icon={I_BOLT} tone="cyan" label="Net Metering Done" value={num(upMergedQuery.net_metering_slip_done)} unit="Sites" sub={`${num(upMergedQuery.net_metering_slip_pending)} pending`} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="Sealing Slip Done" value={num(upMergedQuery.sealing_slip_done)} unit="Sites" sub={`${num(upMergedQuery.sealing_slip_pending)} pending`} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="BOS Done" value={num(upMergedQuery.mt_bos_done)} unit="Sites" sub={`${num(upMergedQuery.mt_bos_pending)} pending`} />
            <KpiCard icon={I_BOLT} tone="violet" label="VFD Done" value={num(upMergedQuery.vfd_done)} unit="Sites" sub={`${num(upMergedQuery.vfd_pending)} pending`} />
            <KpiCard icon={I_BOLT} tone="cyan" label="Inverter Done" value={num(upMergedQuery.mt_inverter_done)} unit="Sites" sub={`${num(upMergedQuery.mt_inverter_pending)} pending`} />
            <KpiCard icon={I_SHIELD} tone="amber" label="Structure Done" value={num(upMergedQuery.mt_structure_done)} unit="Sites" sub={`${num(upMergedQuery.mt_structure_pending)} pending`} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="70% Pay Done" value={num(upMergedQuery.pay1)} unit="Sites" sub={`${num(upMergedQuery.notpay1)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="70% Pay Pending" value={num(upMergedQuery.notpay1)} unit="Sites" sub="70% payment awaiting" />
            <KpiCard icon={I_CREDIT} tone="accent" label="15% Pay Done" value={num(upMergedQuery.pay2)} unit="Sites" sub={`${num(upMergedQuery.notpay2)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="15% Pay Pending" value={num(upMergedQuery.notpay2)} unit="Sites" sub="15% payment awaiting" />
          </>
        ) : isUpResco ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(rawPayload?.total_resco_sites ?? upMergedQuery.total_site)} unit="Sites" sub="All Volume Total Sites" onClick={() => navigate('/main-portal/up/srt/resco/view')} />
            <KpiCard icon={I_DOC} tone="cyan" label="Survey Done" value={num(upMergedQuery.survey_done)} unit="Sites" sub={`${num(upMergedQuery.survey_load_done)} KW Survey Done`} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed" value={num(upMergedQuery.installed)} unit="Sites" sub={`${num(upMergedQuery.install_load_done)} KW Installed`} />
            <KpiCard icon={I_BOLT} tone="violet" label="Workable Site" value={num(rawPayload?.workableSites)} unit="Sites" sub={`${num(upMergedQuery.install_load_done)} KW Ready`} />
            <KpiCard icon={I_AWARD} tone="emerald" label="Commissioned" value={num(upMergedQuery.commissioned_done)} unit="Sites" sub={`${num(upMergedQuery.commissioned_done_capacity)} KW of Installed`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Handover Pending" value={num(upMergedQuery.doc_pending)} unit="Sites" sub={`${num(upMergedQuery.doc_load_pending)} KW of Installed`} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(upMergedQuery.material_done)} unit="Sites" sub={`${num(upMergedQuery.material_pending)} pending`} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(upMergedQuery.material_pending)} unit="Sites" sub="Supply awaiting" />
            <KpiCard icon={I_DOC} tone="violet" label="DOC Submitted" value={num(upMergedQuery.doc_submit)} unit="Sites" sub={`${num(upMergedQuery.doc_pending)} pending`} />
            <KpiCard icon={I_CLOCK} tone="amber" label="DOC Pending" value={num(upMergedQuery.doc_pending)} unit="Sites" sub="DOC awaiting" />
            <KpiCard icon={I_CREDIT} tone="accent" label="Total Billed" value={inr(rawPayload?.total_amount)} sub={`${num(rawPayload?.sites_billed)} Sites billed`} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Payment Received" value={inr(rawPayload?.total_paid)} sub="Collected amount" />
            <KpiCard icon={I_CLOCK} tone="amber" label="Outstanding" value={inr(Math.max(0, num(rawPayload?.total_amount) - num(rawPayload?.total_paid)))} sub="Billed, not yet paid" />
            <KpiCard icon={I_SHIELD} tone="cyan" label="Bills Verified" value={num(rawPayload?.total_resco_bill_generate)} unit="Bills" sub={`Monthly: ${num(rawPayload?.monthly_resco_bill_generate)}`} />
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
              {isSrtWithMetrics || isBiharUla ? (
                <>
                  <b>Verification &amp; Compliance:</b> {num(goaQuery.metering_status)} sites metered ({num(goaQuery.metering_load ?? goaQuery.sanction_load)} kW) · {num(goaQuery.rms_status)} RMS working{isSrtWithMetrics ? <> · {num(goaQuery.ic_bill_submit)} kW I&amp;C billed and {num(goaQuery.ic_payment)} kW paid</> : null}.
                </>
              ) : isBiharSsl ? (
                <>
                  <b>WO, Supply, BREDA &amp; Billing:</b> {num(goaQuery.wo_recieved)} WO received · {num(srt.supply_done)} supplied · {num(goaQuery.installation_inspect)} BREDA inspected · {num(goaQuery.pay_40)} 40% paid · {num(goaQuery.pay_25)} 25% paid.
                </>
              ) : isHimachal ? (
                <>
                  <b>Supply, Inspection &amp; Payment:</b> {num(srt.supply_done)} supplied · {num(srt.inspection_done)} inspected · {num(srt.installation_payment_done)} installation payments done
                  {isHimachalSsl && <> · {num(srt.supply_payment_done)} supply payments · {num(srt.performance_equity_done)} equity done</>}.
                </>
              ) : isMaharashtraSwp ? (
                <>
                  <b>Inspection, Invoice &amp; Payment:</b> {num(srt.inspection_done)} inspected · {num(srt.invoice_done)} invoiced ({num(srt.invoice_pending)} pending) · {num(srt.inst_pay80_complete)} 90% payments settled · {num(srt.inst_pay20_complete)} 10% payments settled.
                </>
              ) : isPunjabSsl ? (
                <>
                  <b>WO, Material, Pole &amp; Inspection:</b> {num(srt.wo_status_done)} WO done ({num(srt.wo_status_pending)} pending) · {num(srt.material_dispatch)} material done · {num(srt.pole_status_done)} poles done · {num(srt.inspection_done)} inspected ({num(srt.inspection_pending)} pending).
                </>
              ) : isTripuraShl ? (
                <>
                  <b>Quantity, CMC &amp; Payment:</b> {num(srt.total_qty)} units · {num(srt.material_dispatch)} equipment mapped · {num(srt.verify_approved)} Y1 Q1 CMC done · {num(srt.inst_pay80_complete)} 90% paid ({num(srt.inst_pay80_pending)} pending).
                </>
              ) : (
                <>
                  <b>Verification &amp; Compliance:</b> {num(srt.verify_approved)} sites approved by auditor ({pctVerified}%) · {num(srt.claim_raised)} claims raised · {num(srt.inst_pay80_complete)} 80% payments and {num(srt.inst_pay20_complete)} 20% payments settled.
                </>
              )}
            </div>
          </div>
        </section>

        {/* 8. Charts: District/Division Wise Progress + Status/Billing Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label={isMaharashtraSwp ? 'Division wise billing and payment progress' : 'District wise installations'}>
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">{isMaharashtraSwp ? 'Division Breakdown' : 'Geographic Breakdown'}</span>
              <h2 className="ax-card__title">
                {isSrtWithMetrics || isBiharUla
                  ? 'Site Distribution'
                  : isMaharashtraSwp
                  ? 'Division Wise Scope, Invoicing & 90% Payment'
                  : 'District Wise Installations'}
              </h2>
              <p className="ax-card__subtitle">
                {isMaharashtraSwp
                  ? `Top ${chartDistricts.length} divisions · ${num(srt.site_count)} sites · ${num(srt.invoice_done)} invoiced (${pctOf(srt.invoice_done, srt.site_count)}%) · ${num(srt.inst_pay80_complete)} 90% paid`
                  : `${num(srt.complete)} installed of ${num(srt.site_count)} allocated across ${districtOptions.length} districts`}
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                {(isMaharashtraSwp
                  ? [
                      { l: 'Total Sites', c: LIGHT_BLUE },
                      { l: 'Invoiced Done', c: LIGHT_VIOLET },
                      { l: '90% Paid', c: LIGHT_GREEN },
                    ]
                  : [
                      { l: 'Installed Sites', c: LIGHT_GREEN },
                      { l: 'Allocated Sites', c: LIGHT_BLUE },
                    ]
                ).map((i) => (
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
                  key={`dist-chart-${chartH}-${isMaharashtraSwp ? 'mh' : 'std'}-${chartDistricts.map((d) => `${d.district}-${d.inst_complete}-${d.invoice_done ?? 0}-${d.inst_pay80_complete}-${d.site_count}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel={isMaharashtraSwp ? 'Division-wise scope, invoice and 90% payment comparison' : 'District-wise installation comparison'}
                  series={
                    isMaharashtraSwp
                      ? [
                          { name: 'Total Sites', data: chartDistricts.map((d) => d.site_count || 0) },
                          { name: 'Invoiced Done', data: chartDistricts.map((d) => d.invoice_done || 0) },
                          { name: '90% Paid', data: chartDistricts.map((d) => d.inst_pay80_complete || 0) },
                        ]
                      : [
                          { name: 'Installed Sites', data: chartDistricts.map((d) => d.inst_complete || 0) },
                          { name: 'Allocated Sites', data: chartDistricts.map((d) => d.site_count || 0) },
                        ]
                  }
                  apex={{
                    colors: isMaharashtraSwp ? [LIGHT_BLUE, LIGHT_VIOLET, LIGHT_GREEN] : [LIGHT_GREEN, LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: isMaharashtraSwp ? '52%' : '35%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                    yaxis: { title: { text: 'Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const dist = chartDistricts[opts?.dataPointIndex]?.district;
                          if (!dist) return;
                          if (isMaharashtraSwp) {
                            const seriesIdx = opts?.seriesIndex ?? 0;
                            const st = seriesIdx === 1 ? 'invoice-done' : seriesIdx === 2 ? 'payment-90-done' : 'total';
                            const lbl = seriesIdx === 1 ? 'Invoice Done' : seriesIdx === 2 ? '90% Payment Done' : 'All Sites';
                            openDrillDown(st, lbl, dist);
                          } else {
                            openDrillDown(completeStatusKey, 'Completed Installations', dist);
                          }
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>No {isMaharashtraSwp ? 'division' : 'district'} data returned by server.</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label={isMaharashtraSwp ? 'Invoice and 90% payment split' : 'Installation status split'}>
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">{isMaharashtraSwp ? 'Billing & Collection Split' : 'Execution Distribution'}</span>
              <h2 className="ax-card__title">{isSrtWithMetrics || isBiharUla ? 'Work Progress Status' : isMaharashtraSwp ? 'Invoice & 90% Pay Status' : 'Status Breakdown'}</h2>
              <p className="ax-card__subtitle">
                {isMaharashtraSwp
                  ? `Total ${num(srt.site_count)} Sites · ${pctOf(srt.invoice_done, srt.site_count)}% Invoiced`
                  : `Total ${num(srt.site_count)} Sites`}
              </p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`donut-${donutH}-${isMaharashtraSwp ? `${srt.inst_pay80_complete}-${srt.invoice_done}-${srt.invoice_pending}` : `${srt.complete}-${srt.pending}-${srt.verify_reject}`}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel={isMaharashtraSwp ? '90% paid, invoiced awaiting payment and invoice pending distribution' : 'Installed, pending and rejected distribution'}
                series={
                  isMaharashtraSwp
                    ? [
                        srt.inst_pay80_complete,
                        Math.max(0, srt.invoice_done - srt.inst_pay80_complete),
                        srt.invoice_pending,
                      ]
                    : isTripuraShl
                    ? [srt.complete, srt.pending]
                    : [
                        srt.complete,
                        srt.pending,
                        isSrtWithMetrics || isBiharUla ? Number(goaQuery.site_cancel ?? 0) : isHimachal ? srt.supply_not_done : isPunjabSsl ? srt.inspection_pending : isBiharSsl ? Number(goaQuery.installation_not_inspect ?? 0) : srt.verify_reject,
                      ]
                }
                apex={{
                  labels: isMaharashtraSwp
                    ? ['90% Paid', 'Invoiced (Awaiting 90%)', 'Invoice Pending']
                    : isTripuraShl
                    ? ['Status YES', 'Status NO']
                    : [
                        'Installed',
                        'Pending',
                        isSrtWithMetrics || isBiharUla ? 'Cancelled Sites' : isHimachal ? 'Not Supplied' : isPunjabSsl || isBiharSsl ? 'Inspection Pending' : 'Rework Required',
                      ],
                  colors: isMaharashtraSwp ? [LIGHT_GREEN, LIGHT_VIOLET, LIGHT_AMBER] : isTripuraShl ? [LIGHT_GREEN, LIGHT_AMBER] : [LIGHT_GREEN, LIGHT_AMBER, LIGHT_RED],
                  stroke: { width: 0 },
                  chart: {
                    events: {
                      dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                        if (isMaharashtraSwp) {
                          const mhKeys = ['payment-90-done', 'invoice-done', 'invoice-pending'];
                          const key = mhKeys[opts?.dataPointIndex];
                          if (key) openDrillDown(key, 'Billing & Payment Drilldown');
                          return;
                        }
                        const rejectKey = isSrtWithMetrics || isBiharUla
                          ? 'cancel-site'
                          : isBiharSsl
                          ? 'installation-inspection-not-done'
                          : isHimachal
                          ? 'not-supplied'
                          : isKarnatakaSwp
                          ? 'site-reject'
                          : isArunachalShl || isPunjabSsl
                          ? 'inspection-pending'
                          : isTripuraShl
                          ? 'pay90-pending'
                          : 'verify-reject';
                        const labels = [completeStatusKey, pendingStatusKey, rejectKey];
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
              {(isMaharashtraSwp
                ? [
                    {
                      label: '90% Paid',
                      sub: '90% payment settled',
                      v: srt.inst_pay80_complete,
                      p: pctOf(srt.inst_pay80_complete, srt.site_count),
                      color: LIGHT_GREEN,
                      key: 'payment-90-done',
                    },
                    {
                      label: 'Invoiced (Awaiting 90%)',
                      sub: `${num(srt.invoice_done)} total invoiced`,
                      v: Math.max(0, srt.invoice_done - srt.inst_pay80_complete),
                      p: pctOf(Math.max(0, srt.invoice_done - srt.inst_pay80_complete), srt.site_count),
                      color: LIGHT_VIOLET,
                      key: 'invoice-done',
                    },
                    {
                      label: 'Invoice Pending',
                      sub: 'Billing pending',
                      v: srt.invoice_pending,
                      p: pctOf(srt.invoice_pending, srt.site_count),
                      color: LIGHT_AMBER,
                      key: 'invoice-pending',
                    },
                  ]
                : isTripuraShl
                ? [
                    { label: 'Status YES', sub: 'Active / Completed TREDA sites', v: srt.complete, p: pctComplete, color: LIGHT_GREEN, key: 'status-yes' },
                    { label: 'Status NO', sub: 'Pending TREDA sites', v: srt.pending, p: pctPending, color: LIGHT_AMBER, key: 'status-no' },
                  ]
                : [
                    { label: 'Installed', sub: 'Completed sites', v: srt.complete, p: pctComplete, color: LIGHT_GREEN, key: completeStatusKey },
                    { label: 'Pending', sub: 'Awaiting execution', v: srt.pending, p: pctPending, color: LIGHT_AMBER, key: pendingStatusKey },
                    {
                      label: isSrtWithMetrics || isBiharUla ? 'Cancel Sites' : isHimachal ? 'Not Supplied' : isKarnatakaSwp ? 'Site Rejected' : isArunachalShl || isPunjabSsl || isBiharSsl ? 'Inspection Pending' : 'Rework Required',
                      sub: isSrtWithMetrics || isBiharUla ? 'Cancelled sites' : isHimachal ? 'Supply pending' : isKarnatakaSwp ? 'Feasible rejected' : isPunjabSsl || isArunachalShl || isBiharSsl ? 'Awaiting inspection' : 'Audit / QA',
                      v: isSrtWithMetrics || isBiharUla ? Number(goaQuery.site_cancel ?? 0) : isHimachal ? srt.supply_not_done : isPunjabSsl ? srt.inspection_pending : isBiharSsl ? Number(goaQuery.installation_not_inspect ?? 0) : srt.verify_reject,
                      p: pctOf(isSrtWithMetrics || isBiharUla ? Number(goaQuery.site_cancel ?? 0) : isHimachal ? srt.supply_not_done : isPunjabSsl ? srt.inspection_pending : isBiharSsl ? Number(goaQuery.installation_not_inspect ?? 0) : srt.verify_reject, srt.site_count),
                      color: LIGHT_RED,
                      key: isSrtWithMetrics || isBiharUla ? 'cancel-site' : isBiharSsl ? 'installation-inspection-not-done' : isHimachal ? 'not-supplied' : isKarnatakaSwp ? 'site-reject' : isArunachalShl || isPunjabSsl ? 'inspection-pending' : 'verify-reject',
                    },
                  ]
              ).map((s) => (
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

        {/* 9. Stage-Wise Funnel (Maharashtra) / Monthly Installation Throughput + Milestones */}
        {isMaharashtraSwp ? (
          <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Maharashtra stage-wise done vs pending funnel">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Stage Funnel Overview</span>
                <h2 className="ax-card__title">Stage-Wise Done vs Pending Comparison</h2>
                <p className="ax-card__subtitle">Live completion &amp; pending balance across all 7 operational stages (click any bar to drill down)</p>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                  {[
                    { l: 'Done', c: LIGHT_GREEN },
                    { l: 'Pending', c: LIGHT_AMBER },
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
                  key={`mh-funnel-${chartH}-${srt.wo_status_done}-${srt.material_dispatch}-${srt.complete}-${srt.inspection_done}-${srt.invoice_done}-${srt.inst_pay80_complete}-${srt.inst_pay20_complete}`}
                  type="bar"
                  height={chartH}
                  stacked
                  legend="none"
                  ariaLabel="Stage-wise done vs pending stacked bar chart"
                  series={[
                    {
                      name: 'Done',
                      data: [
                        srt.wo_status_done,
                        srt.material_dispatch,
                        srt.complete,
                        srt.inspection_done,
                        srt.invoice_done,
                        srt.inst_pay80_complete,
                        srt.inst_pay20_complete,
                      ],
                    },
                    {
                      name: 'Pending',
                      data: [
                        srt.wo_status_pending,
                        srt.material_pending,
                        srt.pending,
                        srt.inspection_pending,
                        srt.invoice_pending,
                        srt.inst_pay80_pending,
                        srt.inst_pay20_pending,
                      ],
                    },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_AMBER],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '46%' } },
                    xaxis: {
                      categories: ['Work Order', 'Material', 'Installation', 'Inspection', 'Invoice', '90% Payment', '10% Payment'],
                      labels: { style: { fontSize: '11px' } },
                    },
                    yaxis: { title: { text: 'Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const stagePairs = [
                            ['wo-done', 'wo-pending', 'Work Order'],
                            ['material-done', 'material-pending', 'Material'],
                            ['installation-done', 'installation-pending', 'Installation'],
                            ['inspection-done', 'inspection-pending', 'Inspection'],
                            ['invoice-done', 'invoice-pending', 'Invoice'],
                            ['payment-90-done', 'payment-90-pending', '90% Payment'],
                            ['payment-10-done', 'payment-10-pending', '10% Payment'],
                          ];
                          const idx = opts?.dataPointIndex ?? -1;
                          const seriesIdx = opts?.seriesIndex ?? 0;
                          if (idx < 0 || idx >= stagePairs.length) return;
                          const [doneKey, pendKey, title] = stagePairs[idx];
                          openDrillDown(seriesIdx === 1 ? pendKey : doneKey, `${title} ${seriesIdx === 1 ? 'Pending' : 'Done'}`);
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            </div>
          </section>
        ) : isPunjabSsl ? (
          <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Punjab SSL stage-wise done vs pending funnel">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Stage Funnel Overview</span>
                <h2 className="ax-card__title">Punjab SSL Stage-Wise Done vs Pending</h2>
                <p className="ax-card__subtitle">Live Work Order, Material, Pole, Installation &amp; Inspection completion (click any bar to filter records)</p>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                  {[
                    { l: 'Done', c: LIGHT_GREEN },
                    { l: 'Pending', c: LIGHT_AMBER },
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
                  key={`pb-funnel-${chartH}-${srt.wo_status_done}-${srt.material_dispatch}-${srt.pole_status_done}-${srt.complete}-${srt.inspection_done}`}
                  type="bar"
                  height={chartH}
                  stacked
                  legend="none"
                  ariaLabel="Punjab SSL stage-wise done vs pending chart"
                  series={[
                    {
                      name: 'Done',
                      data: [
                        srt.wo_status_done,
                        srt.material_dispatch,
                        srt.pole_status_done,
                        srt.complete,
                        srt.inspection_done,
                      ],
                    },
                    {
                      name: 'Pending',
                      data: [
                        srt.wo_status_pending,
                        srt.material_pending,
                        srt.pole_status_pending,
                        srt.pending,
                        srt.inspection_pending,
                      ],
                    },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_AMBER],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '42%' } },
                    xaxis: {
                      categories: ['Work Order', 'Material', 'Pole', 'Installation', 'Inspection'],
                      labels: { style: { fontSize: '11px' } },
                    },
                    yaxis: { title: { text: 'Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const stagePairs = [
                            ['wo-done', 'wo-pending', 'Work Order'],
                            ['material-done', 'material-pending', 'Material'],
                            ['pole-done', 'pole-pending', 'Pole'],
                            ['installation-done', 'installation-pending', 'Installation'],
                            ['inspection-done', 'inspection-pending', 'Inspection'],
                          ];
                          const idx = opts?.dataPointIndex ?? -1;
                          const seriesIdx = opts?.seriesIndex ?? 0;
                          if (idx < 0 || idx >= stagePairs.length) return;
                          const [doneKey, pendKey, title] = stagePairs[idx];
                          openDrillDown(seriesIdx === 1 ? pendKey : doneKey, `${title} ${seriesIdx === 1 ? 'Pending' : 'Done'}`);
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            </div>
          </section>
        ) : isTripuraShl ? (
          <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Tripura TREDA CMC and payment completion chart">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">5-Year CMC &amp; Payment Progress</span>
                <h2 className="ax-card__title">TREDA CMC &amp; Tranche Completion</h2>
                <p className="ax-card__subtitle">Live YES counts across Status, Y1–Y5 CMC Q1 milestones, 90% &amp; 2% payment tranches</p>
              </div>
              <div className="ax-card__actions">
                <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
                  {num(srt.site_count)} Sites
                </span>
              </div>
            </div>
            <div className="ax-card__body" style={{ paddingTop: 0 }}>
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`tr-cmc-${chartH}-${rows.length}-${srt.complete}-${srt.inst_pay80_complete}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="Tripura TREDA CMC and payment completion bar chart"
                  series={[
                    {
                      name: 'YES Count',
                      data: [
                        srt.complete,
                        rows.filter((r) => String(r.y1_1q_cmc ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.y2_1q_cmc ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.y3_1q_cmc ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.y4_1q_cmc ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.y5_1q_cmc ?? '').toUpperCase() === 'YES').length,
                        srt.inst_pay80_complete,
                        rows.filter((r) => String(r.pay1_2 ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.pay2_2 ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.pay3_2 ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.pay4_2 ?? '').toUpperCase() === 'YES').length,
                        rows.filter((r) => String(r.pay5_2 ?? '').toUpperCase() === 'YES').length,
                      ],
                    },
                  ]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '48%' } },
                    xaxis: {
                      categories: ['Status YES', 'Y1 CMC', 'Y2 CMC', 'Y3 CMC', 'Y4 CMC', 'Y5 CMC', 'Pay 90%', '1st 2%', '2nd 2%', '3rd 2%', '4th 2%', '5th 2%'],
                      labels: { style: { fontSize: '11px' } },
                    },
                    yaxis: { title: { text: 'Sites (YES)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const idx = opts?.dataPointIndex ?? -1;
                          if (idx === 0) openDrillDown('status-yes', 'Status YES');
                          else if (idx === 1) openDrillDown('y1-cmc-done', 'Y1 Q1 CMC Done');
                          else if (idx === 6) openDrillDown('pay90-done', '90% Payment Done');
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            </div>
          </section>
        ) : (
          <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Monthly installation throughput">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Monthly Execution</span>
                <h2 className="ax-card__title">{isSrtWithMetrics || isBiharUla ? 'Monthly Installation Status' : 'Monthly Installation Trend'}</h2>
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
        )}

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

        {/* 9B. Maharashtra SWP: Firm, Phase & Volume Wise Analytics Charts */}
        {isMaharashtraSwp && (
          <>
            <section className="ax-card ax-card--chart ax-col--4" role="region" aria-label="Firm wise billing and 90% payment chart">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Firm Comparison</span>
                  <h2 className="ax-card__title">Firm Wise Billing &amp; 90% Pay</h2>
                  <p className="ax-card__subtitle">{vendorswise.length} firms · Total vs Invoiced vs 90% Paid</p>
                </div>
              </div>
              <div className="ax-card__body" style={{ paddingTop: 0 }}>
                {vendorswise.length > 0 ? (
                  <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
                    <ApexChart
                      key={`mh-firm-${donutH}-${vendorswise.map((v) => `${v.name}-${v.site_count}-${v.invoice_done ?? 0}-${v.inst_pay80_complete}`).join('-')}`}
                      type="bar"
                      height={donutH}
                      legend="top"
                      ariaLabel="Firm wise scope, invoice and 90% payment chart"
                      series={[
                        { name: 'Total Sites', data: vendorswise.map((v) => v.site_count || 0) },
                        { name: 'Invoiced', data: vendorswise.map((v) => v.invoice_done || 0) },
                        { name: '90% Paid', data: vendorswise.map((v) => v.inst_pay80_complete || 0) },
                      ]}
                      apex={{
                        colors: [LIGHT_BLUE, LIGHT_VIOLET, LIGHT_GREEN],
                        plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '48%' } },
                        xaxis: { categories: vendorswise.map((v) => v.name), labels: { style: { fontSize: '11px' } } },
                        yaxis: { title: { text: 'Sites', style: { color: 'var(--ax-text-muted)' } } },
                        chart: {
                          events: {
                            dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                              const firm = vendorswise[opts?.dataPointIndex]?.name;
                              if (!firm) return;
                              const sIdx = opts?.seriesIndex ?? 0;
                              const st = sIdx === 1 ? 'invoice-done' : sIdx === 2 ? 'payment-90-done' : 'total';
                              openDrillDown(st, `${firm} Sites`, undefined, 'vendor', firm);
                            },
                          },
                        },
                      }}
                    />
                  </Suspense>
                ) : (
                  <div style={{ height: donutH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                    No firm summary available.
                  </div>
                )}
              </div>
            </section>

            <section className="ax-card ax-card--chart ax-col--4" role="region" aria-label="Phase wise billing and 90% payment chart">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Phase Comparison</span>
                  <h2 className="ax-card__title">Phase Wise Billing &amp; 90% Pay</h2>
                  <p className="ax-card__subtitle">{phasewise.length} phases · Total vs Invoiced vs 90% Paid</p>
                </div>
              </div>
              <div className="ax-card__body" style={{ paddingTop: 0 }}>
                {phasewise.length > 0 ? (
                  <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
                    <ApexChart
                      key={`mh-phase-${donutH}-${phasewise.map((p) => `${p.phase}-${p.site_count}-${p.invoice_done ?? 0}-${p.inst_pay80_complete}`).join('-')}`}
                      type="bar"
                      height={donutH}
                      legend="top"
                      ariaLabel="Phase wise scope, invoice and 90% payment chart"
                      series={[
                        { name: 'Total Sites', data: phasewise.map((p) => p.site_count || 0) },
                        { name: 'Invoiced', data: phasewise.map((p) => p.invoice_done || 0) },
                        { name: '90% Paid', data: phasewise.map((p) => p.inst_pay80_complete || 0) },
                      ]}
                      apex={{
                        colors: [LIGHT_BLUE, LIGHT_VIOLET, LIGHT_GREEN],
                        plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '52%' } },
                        xaxis: { categories: phasewise.map((p) => p.phase), labels: { style: { fontSize: '11px' } } },
                        yaxis: { title: { text: 'Sites', style: { color: 'var(--ax-text-muted)' } } },
                        chart: {
                          events: {
                            dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                              const ph = phasewise[opts?.dataPointIndex]?.phase;
                              if (!ph) return;
                              const sIdx = opts?.seriesIndex ?? 0;
                              const st = sIdx === 1 ? 'invoice-done' : sIdx === 2 ? 'payment-90-done' : 'total';
                              openDrillDown(st, `Phase ${ph}`, undefined, 'phase', ph);
                            },
                          },
                        },
                      }}
                    />
                  </Suspense>
                ) : (
                  <div style={{ height: donutH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                    No phase summary available.
                  </div>
                )}
              </div>
            </section>

            <section className="ax-card ax-card--chart ax-col--4" role="region" aria-label="Volume wise billing and 90% payment chart">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Volume Comparison</span>
                  <h2 className="ax-card__title">Volume Wise Billing &amp; 90% Pay</h2>
                  <p className="ax-card__subtitle">{volumewise.length} volumes · Total vs Invoiced vs 90% Paid</p>
                </div>
              </div>
              <div className="ax-card__body" style={{ paddingTop: 0 }}>
                {volumewise.length > 0 ? (
                  <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
                    <ApexChart
                      key={`mh-vol-${donutH}-${volumewise.map((v) => `${v.volume}-${v.site_count}-${v.invoice_done ?? 0}-${v.inst_pay80_complete}`).join('-')}`}
                      type="bar"
                      height={donutH}
                      legend="top"
                      ariaLabel="Volume wise scope, invoice and 90% payment chart"
                      series={[
                        { name: 'Total Sites', data: volumewise.map((v) => v.site_count || 0) },
                        { name: 'Invoiced', data: volumewise.map((v) => v.invoice_done || 0) },
                        { name: '90% Paid', data: volumewise.map((v) => v.inst_pay80_complete || 0) },
                      ]}
                      apex={{
                        colors: [LIGHT_BLUE, LIGHT_VIOLET, LIGHT_GREEN],
                        plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '52%' } },
                        xaxis: { categories: volumewise.map((v) => `Vol ${v.volume}`), labels: { style: { fontSize: '11px' } } },
                        yaxis: { title: { text: 'Sites', style: { color: 'var(--ax-text-muted)' } } },
                        chart: {
                          events: {
                            dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                              const volVal = volumewise[opts?.dataPointIndex]?.volume;
                              if (!volVal) return;
                              const sIdx = opts?.seriesIndex ?? 0;
                              const st = sIdx === 1 ? 'invoice-done' : sIdx === 2 ? 'payment-90-done' : 'total';
                              openDrillDown(st, `Volume ${volVal}`, undefined, 'volume', String(volVal));
                            },
                          },
                        },
                      }}
                    />
                  </Suspense>
                ) : (
                  <div style={{ height: donutH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                    No volume summary available.
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* 10. Assam SWP: 23-Column Phase-Wise, District-Wise & Vendor-Wise Tables */}
        {isAssamSwp ? (
          <>
            {/* 10A. Phase-Wise Summary Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Assam SWP Phase wise summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Phase Breakdown</span>
                  <h2 className="ax-card__title">Phase Wise Summary ({phasewise.length} Phases)</h2>
                  <p className="ax-card__subtitle">Survey, WO, Feasibility, Installation, Material, DOC, JCR, Payment &amp; SCADA counts per phase</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={phaseTableQuery} onChange={setPhaseTableQuery} placeholder="Search phase…" ariaLabel="Search phases" />
                    <TableExportToolbar
                      onCopy={() => { void copyToClipboard(tablePhases, assamPhaseCols); }}
                      onExportCSV={() => exportToCSV(tablePhases, assamPhaseCols, `${safeBase}_Phases_${stamp}`)}
                      onExportExcel={() => exportToExcel(tablePhases, assamPhaseCols, `${safeBase}_Phases_${stamp}`)}
                      onExportPDF={() => exportToPDF(tablePhases, assamPhaseCols, `${config.title} — Phase Summary`)}
                    />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 2200 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      <th className="ax-table__th" scope="col">Phase</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible Yes</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible No</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Not Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tablePhases.map((p, idx) => (
                      <tr
                        key={p.phase}
                        className="ax-table__row"
                        role="button"
                        tabIndex={0}
                        onClick={() => openDrillDown('installed', `Phase ${p.phase}`, undefined, 'phase', p.phase)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="ax-table__td ax-num">{idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{p.phase}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Phase ${p.phase}`, undefined, 'phase', p.phase); }}>{num(p.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-done', `Phase ${p.phase} — Survey Done`, undefined, 'phase', p.phase); }}>{num(p.survey_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-pending', `Phase ${p.phase} — Survey Pending`, undefined, 'phase', p.phase); }}>{num(p.survey_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-done', `Phase ${p.phase} — WO Done`, undefined, 'phase', p.phase); }}>{num(p.wo_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', `Phase ${p.phase} — WO Pending`, undefined, 'phase', p.phase); }}>{num(p.wo_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-yes', `Phase ${p.phase} — Feasible Yes`, undefined, 'phase', p.phase); }}>{num(p.feasible_yes)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-no', `Phase ${p.phase} — Feasible No`, undefined, 'phase', p.phase); }}>{num(p.feasible_no)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installed', `Phase ${p.phase} — Installed`, undefined, 'phase', p.phase); }}>{num(p.inst_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('not-installed', `Phase ${p.phase} — Not Installed`, undefined, 'phase', p.phase); }}>{num(p.inst_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-done', `Phase ${p.phase} — Material Done`, undefined, 'phase', p.phase); }}>{num(p.material_dispatch)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', `Phase ${p.phase} — Material Pending`, undefined, 'phase', p.phase); }}>{num(p.material_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-done', `Phase ${p.phase} — DOC Done`, undefined, 'phase', p.phase); }}>{num(p.doc_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-pending', `Phase ${p.phase} — DOC Pending`, undefined, 'phase', p.phase); }}>{num(p.doc_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-done', `Phase ${p.phase} — JCR Done`, undefined, 'phase', p.phase); }}>{num(p.jcr_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-pending', `Phase ${p.phase} — JCR Pending`, undefined, 'phase', p.phase); }}>{num(p.jcr_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-done', `Phase ${p.phase} — Payment90% Done`, undefined, 'phase', p.phase); }}>{num(p.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-pending', `Phase ${p.phase} — Payment90% Pending`, undefined, 'phase', p.phase); }}>{num(p.inst_pay80_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-done', `Phase ${p.phase} — Payment10% Done`, undefined, 'phase', p.phase); }}>{num(p.inst_pay20_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-pending', `Phase ${p.phase} — Payment10% Pending`, undefined, 'phase', p.phase); }}>{num(p.inst_pay20_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-done', `Phase ${p.phase} — Scada Done`, undefined, 'phase', p.phase); }}>{num(p.scada_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-pending', `Phase ${p.phase} — Scada Pending`, undefined, 'phase', p.phase); }}>{num(p.scada_pending)}</td>
                      </tr>
                    ))}
                    {tablePhases.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={23} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No phase summary rows returned by backend.
                        </td>
                      </tr>
                    )}
                    {tablePhases.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                        <td className="ax-table__td" colSpan={2} style={{ color: 'var(--ax-text-strong)' }}>Total ({tablePhases.length} Phases)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tablePhases.reduce((a, r) => a + r.survey_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.survey_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE }}>{num(tablePhases.reduce((a, r) => a + r.wo_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tablePhases.reduce((a, r) => a + r.feasible_yes, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED }}>{num(tablePhases.reduce((a, r) => a + r.feasible_no, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tablePhases.reduce((a, r) => a + r.inst_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tablePhases.reduce((a, r) => a + r.material_dispatch, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tablePhases.reduce((a, r) => a + r.doc_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.doc_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tablePhases.reduce((a, r) => a + r.jcr_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.jcr_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tablePhases.reduce((a, r) => a + r.inst_pay80_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.inst_pay80_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tablePhases.reduce((a, r) => a + r.inst_pay20_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.inst_pay20_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(tablePhases.reduce((a, r) => a + r.scada_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tablePhases.reduce((a, r) => a + r.scada_pending, 0))}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 10B. District-Wise Summary Table (Assam 23 Columns) */}
            <section className="ax-card ax-col--12" role="region" aria-label="Assam SWP District wise summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Geographic Breakdown</span>
                  <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
                  <p className="ax-card__subtitle">Survey, WO, Feasibility, Installation, Material, DOC, JCR, Payment &amp; SCADA counts per district</p>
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
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 2200 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      <th className="ax-table__th" scope="col">District</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible Yes</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible No</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Not Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Pending</th>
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
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{d.district}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', 'Total Sites', d.district); }}>{num(d.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-done', 'Survey Done', d.district); }}>{num(d.survey_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-pending', 'Survey Pending', d.district); }}>{num(d.survey_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-done', 'WO Done', d.district); }}>{num(d.wo_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', 'WO Pending', d.district); }}>{num(d.wo_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-yes', 'Feasible Yes', d.district); }}>{num(d.feasible_yes)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-no', 'Feasible No', d.district); }}>{num(d.feasible_no)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installed', 'Installed Sites', d.district); }}>{num(d.inst_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('not-installed', 'Not Installed', d.district); }}>{num(d.inst_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-done', 'Material Done', d.district); }}>{num(d.material_dispatch)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', 'Material Pending', d.district); }}>{num(d.material_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-done', 'DOC Done', d.district); }}>{num(d.doc_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-pending', 'DOC Pending', d.district); }}>{num(d.doc_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-done', 'JCR Done', d.district); }}>{num(d.jcr_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-pending', 'JCR Pending', d.district); }}>{num(d.jcr_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-done', 'Payment90% Done', d.district); }}>{num(d.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-pending', 'Payment90% Pending', d.district); }}>{num(d.inst_pay80_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-done', 'Payment10% Done', d.district); }}>{num(d.inst_pay20_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-pending', 'Payment10% Pending', d.district); }}>{num(d.inst_pay20_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-done', 'Scada Done', d.district); }}>{num(d.scada_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-pending', 'Scada Pending', d.district); }}>{num(d.scada_pending)}</td>
                      </tr>
                    ))}
                    {pagedDistricts.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={23} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No districts match the filter criteria.
                        </td>
                      </tr>
                    )}
                    {pagedDistricts.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                        <td className="ax-table__td" colSpan={2} style={{ color: 'var(--ax-text-strong)' }}>Total ({tableDistricts.length} Districts)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableDistricts.reduce((a, r) => a + r.survey_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.survey_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE }}>{num(tableDistricts.reduce((a, r) => a + r.wo_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableDistricts.reduce((a, r) => a + r.feasible_yes, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED }}>{num(tableDistricts.reduce((a, r) => a + r.feasible_no, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableDistricts.reduce((a, r) => a + r.inst_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableDistricts.reduce((a, r) => a + r.material_dispatch, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tableDistricts.reduce((a, r) => a + r.doc_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.doc_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableDistricts.reduce((a, r) => a + r.jcr_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.jcr_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableDistricts.reduce((a, r) => a + r.inst_pay80_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.inst_pay80_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tableDistricts.reduce((a, r) => a + r.inst_pay20_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.inst_pay20_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(tableDistricts.reduce((a, r) => a + r.scada_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableDistricts.reduce((a, r) => a + r.scada_pending, 0))}</td>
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

            {/* 10C. Vendor-Wise Summary Table (Assam 23 Columns) */}
            <section className="ax-card ax-col--12" role="region" aria-label="Assam SWP Vendor wise performance table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Field Partner Analytics</span>
                  <h2 className="ax-card__title">Vendor Wise Summary ({vendorswise.length} Partners)</h2>
                  <p className="ax-card__subtitle">Survey, WO, Feasibility, Installation, Material, DOC, JCR, Payment &amp; SCADA counts per vendor</p>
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
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 2200 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      <th className="ax-table__th" scope="col">Vendor</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Survey Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible Yes</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Feasible No</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Not Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">DOC Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">JCR Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment90% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Payment10% Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Scada Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedVendors.map((v, idx) => {
                      const vendorVal = String(v.inst_vendor || v.name);
                      return (
                        <tr
                          key={`${vendorVal}-${idx}`}
                          className="ax-table__row"
                          role="button"
                          tabIndex={0}
                          onClick={() => openDrillDown('installed', `Vendor: ${v.name}`, undefined, 'vendor', vendorVal)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="ax-table__td ax-num">{(vendorCurrentPage - 1) * vendorPageSize + idx + 1}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{v.name}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Vendor: ${v.name} — Total`, undefined, 'vendor', vendorVal); }}>{num(v.site_count)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-done', `Vendor: ${v.name} — Survey Done`, undefined, 'vendor', vendorVal); }}>{num(v.survey_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('survey-pending', `Vendor: ${v.name} — Survey Pending`, undefined, 'vendor', vendorVal); }}>{num(v.survey_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-done', `Vendor: ${v.name} — WO Done`, undefined, 'vendor', vendorVal); }}>{num(v.wo_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', `Vendor: ${v.name} — WO Pending`, undefined, 'vendor', vendorVal); }}>{num(v.wo_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-yes', `Vendor: ${v.name} — Feasible Yes`, undefined, 'vendor', vendorVal); }}>{num(v.feasible_yes)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('feasible-no', `Vendor: ${v.name} — Feasible No`, undefined, 'vendor', vendorVal); }}>{num(v.feasible_no)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installed', `Vendor: ${v.name} — Installed`, undefined, 'vendor', vendorVal); }}>{num(v.inst_complete)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('not-installed', `Vendor: ${v.name} — Not Installed`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-done', `Vendor: ${v.name} — Material Done`, undefined, 'vendor', vendorVal); }}>{num(v.material_dispatch)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', `Vendor: ${v.name} — Material Pending`, undefined, 'vendor', vendorVal); }}>{num(v.material_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-done', `Vendor: ${v.name} — DOC Done`, undefined, 'vendor', vendorVal); }}>{num(v.doc_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('doc-pending', `Vendor: ${v.name} — DOC Pending`, undefined, 'vendor', vendorVal); }}>{num(v.doc_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-done', `Vendor: ${v.name} — JCR Done`, undefined, 'vendor', vendorVal); }}>{num(v.jcr_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('jcr-pending', `Vendor: ${v.name} — JCR Pending`, undefined, 'vendor', vendorVal); }}>{num(v.jcr_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-done', `Vendor: ${v.name} — Payment90% Done`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_complete)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-pending', `Vendor: ${v.name} — Payment90% Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-done', `Vendor: ${v.name} — Payment10% Done`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay20_complete)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay10-pending', `Vendor: ${v.name} — Payment10% Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay20_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-done', `Vendor: ${v.name} — Scada Done`, undefined, 'vendor', vendorVal); }}>{num(v.scada_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('scada-pending', `Vendor: ${v.name} — Scada Pending`, undefined, 'vendor', vendorVal); }}>{num(v.scada_pending)}</td>
                        </tr>
                      );
                    })}
                    {pagedVendors.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={23} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No vendors match the search criteria.
                        </td>
                      </tr>
                    )}
                    {pagedVendors.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                        <td className="ax-table__td" colSpan={2} style={{ color: 'var(--ax-text-strong)' }}>Total ({tableVendors.length} Vendors)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableVendors.reduce((a, r) => a + r.survey_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.survey_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE }}>{num(tableVendors.reduce((a, r) => a + r.wo_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableVendors.reduce((a, r) => a + r.feasible_yes, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_RED }}>{num(tableVendors.reduce((a, r) => a + r.feasible_no, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableVendors.reduce((a, r) => a + r.inst_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableVendors.reduce((a, r) => a + r.material_dispatch, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tableVendors.reduce((a, r) => a + r.doc_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.doc_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(tableVendors.reduce((a, r) => a + r.jcr_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.jcr_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(tableVendors.reduce((a, r) => a + r.inst_pay80_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.inst_pay80_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(tableVendors.reduce((a, r) => a + r.inst_pay20_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.inst_pay20_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(tableVendors.reduce((a, r) => a + r.scada_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(tableVendors.reduce((a, r) => a + r.scada_pending, 0))}</td>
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
          </>
        ) : isArunachalShl ? (
          <>
            {/* 10A. District Wise Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Arunachal SHL District summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Geographic Breakdown</span>
                  <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
                  <p className="ax-card__subtitle">Click any Done or Pending count to drill down into site status details</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search district…" ariaLabel="Search districts" />
                    <TableExportToolbar
                      onCopy={() => { void copyToClipboard(tableDistricts, arunachalDistrictCols); }}
                      onExportCSV={() => exportToCSV(tableDistricts, arunachalDistrictCols, `${safeBase}_Districts_${stamp}`)}
                      onExportExcel={() => exportToExcel(tableDistricts, arunachalDistrictCols, `${safeBase}_Districts_${stamp}`)}
                      onExportPDF={() => exportToPDF(tableDistricts, arunachalDistrictCols, `${config.title} — District Summary`)}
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
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installation Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Inspection Done/Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedDistricts.map((d, idx) => (
                      <tr key={d.district} className="ax-table__row" onClick={() => openDrillDown('total', d.district, d.district)} style={{ cursor: 'pointer' }}>
                        <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{d.district}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${d.district} — Total Sites`, d.district); }}>{num(d.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('wo-done', `${d.district} — WO Done`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(d.wo_done)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('wo-pending', `${d.district} — WO Pending`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(d.wo_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('material-done', `${d.district} — Material Done`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_CYAN, fontWeight: 700, cursor: 'pointer' }}>{num(d.material_dispatch)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('material-pending', `${d.district} — Material Pending`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(d.material_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('installation-done', `${d.district} — Installed`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(d.inst_complete)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('installation-pending', `${d.district} — Install Pending`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(d.inst_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('inspection-done', `${d.district} — Inspection Done`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_VIOLET, fontWeight: 700, cursor: 'pointer' }}>{num(d.inspection_done)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('inspection-pending', `${d.district} — Inspection Pending`, d.district)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_RED, fontWeight: 700, cursor: 'pointer' }}>{num(d.inspection_pending)}</button>
                        </td>
                      </tr>
                    ))}
                    {pagedDistricts.length === 0 && (
                      <tr><td className="ax-table__td" colSpan={7} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No districts found.</td></tr>
                    )}
                    {pagedDistricts.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                        <td className="ax-table__td" colSpan={2}>Total ({filteredDistricts.length} Districts)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.wo_done, 0))} / {num(tableDistricts.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.material_dispatch, 0))} / {num(tableDistricts.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.inst_complete, 0))} / {num(tableDistricts.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableDistricts.reduce((a, r) => a + r.inspection_done, 0))} / {num(tableDistricts.reduce((a, r) => a + r.inspection_pending, 0))}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                </div>
              </div>
            </section>

            {/* 10B. Phase Wise Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Arunachal SHL Phase summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Phase Breakdown</span>
                  <h2 className="ax-card__title">Phase Wise Summary ({phasewise.length} Phases)</h2>
                  <p className="ax-card__subtitle">Click any Done or Pending count to view phase-wise records</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={phaseTableQuery} onChange={setPhaseTableQuery} placeholder="Search phase…" ariaLabel="Search phases" />
                    <TableExportToolbar
                      onCopy={() => { void copyToClipboard(tablePhases, arunachalPhaseCols); }}
                      onExportCSV={() => exportToCSV(tablePhases, arunachalPhaseCols, `${safeBase}_Phases_${stamp}`)}
                      onExportExcel={() => exportToExcel(tablePhases, arunachalPhaseCols, `${safeBase}_Phases_${stamp}`)}
                      onExportPDF={() => exportToPDF(tablePhases, arunachalPhaseCols, `${config.title} — Phase Summary`)}
                    />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover">
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      <th className="ax-table__th" scope="col">Phase</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installation Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Inspection Done/Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tablePhases.map((p, idx) => (
                      <tr key={p.phase} className="ax-table__row" onClick={() => openDrillDown('total', `Phase ${p.phase}`, undefined, 'phase', p.phase)} style={{ cursor: 'pointer' }}>
                        <td className="ax-table__td ax-num">{idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{p.phase}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Phase ${p.phase}`, undefined, 'phase', p.phase); }}>{num(p.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('wo-done', `Phase ${p.phase} — WO Done`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(p.wo_done)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('wo-pending', `Phase ${p.phase} — WO Pending`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(p.wo_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('material-done', `Phase ${p.phase} — Material Done`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_CYAN, fontWeight: 700, cursor: 'pointer' }}>{num(p.material_dispatch)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('material-pending', `Phase ${p.phase} — Material Pending`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(p.material_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('installation-done', `Phase ${p.phase} — Installed`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(p.inst_complete)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('installation-pending', `Phase ${p.phase} — Install Pending`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(p.inst_pending)}</button>
                        </td>
                        <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openDrillDown('inspection-done', `Phase ${p.phase} — Inspection Done`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_VIOLET, fontWeight: 700, cursor: 'pointer' }}>{num(p.inspection_done)}</button>
                          {' / '}
                          <button type="button" onClick={() => openDrillDown('inspection-pending', `Phase ${p.phase} — Inspection Pending`, undefined, 'phase', p.phase)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_RED, fontWeight: 700, cursor: 'pointer' }}>{num(p.inspection_pending)}</button>
                        </td>
                      </tr>
                    ))}
                    {tablePhases.length === 0 && (
                      <tr><td className="ax-table__td" colSpan={7} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No phase summary rows returned by backend.</td></tr>
                    )}
                    {tablePhases.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                        <td className="ax-table__td" colSpan={2}>Total ({tablePhases.length} Phases)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.wo_done, 0))} / {num(tablePhases.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.material_dispatch, 0))} / {num(tablePhases.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.inst_complete, 0))} / {num(tablePhases.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tablePhases.reduce((a, r) => a + r.inspection_done, 0))} / {num(tablePhases.reduce((a, r) => a + r.inspection_pending, 0))}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 10C. Vendor Wise Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Arunachal SHL Vendor summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Field Partner Analytics</span>
                  <h2 className="ax-card__title">Vendor Wise Summary ({vendorswise.length} Vendors)</h2>
                  <p className="ax-card__subtitle">Click any Done or Pending count to view vendor-wise records</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={vendorTableQuery} onChange={setVendorTableQuery} placeholder="Search vendor…" ariaLabel="Search vendors" />
                    <TableExportToolbar
                      onCopy={() => { void copyToClipboard(tableVendors, arunachalVendorCols); }}
                      onExportCSV={() => exportToCSV(tableVendors, arunachalVendorCols, `${safeBase}_Vendors_${stamp}`)}
                      onExportExcel={() => exportToExcel(tableVendors, arunachalVendorCols, `${safeBase}_Vendors_${stamp}`)}
                      onExportPDF={() => exportToPDF(tableVendors, arunachalVendorCols, `${config.title} — Vendor Summary`)}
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
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Material Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installation Done/Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Inspection Done/Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedVendors.map((v, idx) => {
                      const vendorVal = String(v.inst_vendor || v.name);
                      return (
                        <tr key={String(v.inst_vendor || idx)} className="ax-table__row" onClick={() => openDrillDown('total', `Vendor: ${v.name}`, undefined, 'vendor', vendorVal)} style={{ cursor: 'pointer' }}>
                          <td className="ax-table__td ax-num">{(vendorCurrentPage - 1) * vendorPageSize + idx + 1}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{v.name}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Vendor: ${v.name} — Total`, undefined, 'vendor', vendorVal); }}>{num(v.site_count)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                            <button type="button" onClick={() => openDrillDown('wo-done', `Vendor: ${v.name} — WO Done`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(v.wo_done)}</button>
                            {' / '}
                            <button type="button" onClick={() => openDrillDown('wo-pending', `Vendor: ${v.name} — WO Pending`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(v.wo_pending)}</button>
                          </td>
                          <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                            <button type="button" onClick={() => openDrillDown('material-done', `Vendor: ${v.name} — Material Done`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_CYAN, fontWeight: 700, cursor: 'pointer' }}>{num(v.material_dispatch)}</button>
                            {' / '}
                            <button type="button" onClick={() => openDrillDown('material-pending', `Vendor: ${v.name} — Material Pending`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(v.material_pending)}</button>
                          </td>
                          <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                            <button type="button" onClick={() => openDrillDown('installation-done', `Vendor: ${v.name} — Installed`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_GREEN, fontWeight: 700, cursor: 'pointer' }}>{num(v.inst_complete)}</button>
                            {' / '}
                            <button type="button" onClick={() => openDrillDown('installation-pending', `Vendor: ${v.name} — Pending`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_AMBER, fontWeight: 700, cursor: 'pointer' }}>{num(v.inst_pending)}</button>
                          </td>
                          <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                            <button type="button" onClick={() => openDrillDown('inspection-done', `Vendor: ${v.name} — Inspection Done`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_VIOLET, fontWeight: 700, cursor: 'pointer' }}>{num(v.inspection_done)}</button>
                            {' / '}
                            <button type="button" onClick={() => openDrillDown('inspection-pending', `Vendor: ${v.name} — Inspection Pending`, undefined, 'vendor', vendorVal)} style={{ background: 'none', border: 'none', padding: 0, color: LIGHT_RED, fontWeight: 700, cursor: 'pointer' }}>{num(v.inspection_pending)}</button>
                          </td>
                        </tr>
                      );
                    })}
                    {pagedVendors.length === 0 && (
                      <tr><td className="ax-table__td" colSpan={7} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>No vendor summary rows returned by backend.</td></tr>
                    )}
                    {pagedVendors.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                        <td className="ax-table__td" colSpan={2}>Total ({vendorswise.length} Vendors)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.site_count, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.wo_done, 0))} / {num(tableVendors.reduce((a, r) => a + r.wo_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.material_dispatch, 0))} / {num(tableVendors.reduce((a, r) => a + r.material_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.inst_complete, 0))} / {num(tableVendors.reduce((a, r) => a + r.inst_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(tableVendors.reduce((a, r) => a + r.inspection_done, 0))} / {num(tableVendors.reduce((a, r) => a + r.inspection_pending, 0))}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={vendorCurrentPage} totalItems={vendorTotalItems} pageSize={vendorPageSize} onPageChange={setVendorPage} onPageSizeChange={setVendorPageSize} pageSizeOptions={[10, 15, 25, 50, 100]} />
                </div>
              </div>
            </section>
          </>
        ) : isSrtWithMetrics ? (
          <>
            {([
              {
                key: 'phase',
                eyebrow: 'Phase Breakdown',
                title: `Phase Wise (${tablePhases.length} Phases)`,
                subtitle: 'Phase-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
                colLabel: 'Phase',
                searchVal: phaseTableQuery,
                onSearch: setPhaseTableQuery,
                searchPlaceholder: 'Search phase…',
                rows: pagedPhases as (DistrictSummaryRow & { phase?: string; name?: string })[],
                exportCols: goaPhaseCols as ExportColumn<any>[],
                exportName: `${safeBase}_Phase_Wise_${stamp}`,
                exportTitle: `${config.title} — Phase Wise`,
                drillMode: 'phase' as const,
                getLabel: (r: any) => String(r.phase || 'N/A'),
                getDrillValue: (r: any) => String(r.phase || 'N/A'),
                offset: (phaseCurrentPage - 1) * phasePageSize,
              },
              {
                key: 'district',
                eyebrow: 'District Breakdown',
                title: `District Wise (${filteredDistricts.length} Districts)`,
                subtitle: 'District-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
                colLabel: 'District',
                searchVal: tableQuery,
                onSearch: setTableQuery,
                searchPlaceholder: 'Search district…',
                rows: pagedDistricts as (DistrictSummaryRow & { phase?: string; name?: string })[],
                exportCols: goaDistrictCols as ExportColumn<any>[],
                exportName: `${safeBase}_District_Wise_${stamp}`,
                exportTitle: `${config.title} — District Wise`,
                drillMode: 'district' as const,
                getLabel: (r: any) => String(r.district || 'Unknown'),
                getDrillValue: (r: any) => String(r.district || 'Unknown'),
                offset: (currentPage - 1) * pageSize,
              },
              {
                key: 'vendor',
                eyebrow: 'Vendor Breakdown',
                title: `Vendor Wise (${vendorswise.length} Vendors)`,
                subtitle: 'Vendor-wise Sites, Capacity, Material, Payment, Install, Metering, RMS, Billing & AMC summary',
                colLabel: 'Vendor',
                searchVal: vendorTableQuery,
                onSearch: setVendorTableQuery,
                searchPlaceholder: 'Search vendor…',
                rows: pagedVendors as (DistrictSummaryRow & { phase?: string; name?: string; inst_vendor?: string })[],
                exportCols: goaVendorCols as ExportColumn<any>[],
                exportName: `${safeBase}_Vendor_Wise_${stamp}`,
                exportTitle: `${config.title} — Vendor Wise`,
                drillMode: 'vendor' as const,
                getLabel: (r: any) => String(r.name || 'NA'),
                getDrillValue: (r: any) => String(r.inst_vendor || r.name || 'NA'),
                offset: (vendorCurrentPage - 1) * vendorPageSize,
              },
            ]).map((tbl) => (
              <section key={tbl.key} className="ax-card ax-col--12" role="region" aria-label={`${config.stateLabel} SRT ${tbl.colLabel} wise summary`}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">{tbl.eyebrow}</span>
                    <h2 className="ax-card__title">{tbl.title}</h2>
                    <p className="ax-card__subtitle">{tbl.subtitle}</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      <SearchInput value={tbl.searchVal} onChange={tbl.onSearch} placeholder={tbl.searchPlaceholder} ariaLabel={tbl.searchPlaceholder} />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(tbl.rows, tbl.exportCols); }}
                        onExportCSV={() => exportToCSV(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportExcel={() => exportToExcel(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportPDF={() => exportToPDF(tbl.rows, tbl.exportCols, tbl.exportTitle)}
                      />
                    </div>
                  </div>
                </div>
                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1850 }}>
                    <thead className="ax-table__head">
                      <tr>
                        <th className="ax-table__th" scope="col">Sr. No.</th>
                        <th className="ax-table__th" scope="col">{tbl.colLabel}</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Sites</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Total Capacity</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Material</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Payment</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Install</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Metter</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">RMS</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">ABC</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Photo</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Insurance</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">I &amp; C Bill Submitted</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Bill Invoice</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Bill Payment</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">AMC 1st Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">AMC 2nd Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">AMC 3rd Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">AMC 4th Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">AMC 5th Done</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((r, idx) => {
                        const rowLabel = tbl.getLabel(r);
                        const dVal = tbl.getDrillValue(r);
                        const drillCell = (stKey: string, desc: string, val: ReactNode, color?: string) => (
                          <td
                            className="ax-table__td ax-table__td--num ax-num"
                            style={{ color: color || 'var(--ax-text-strong)', fontWeight: 600 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrillDown(stKey, `${rowLabel} — ${desc}`, undefined, tbl.drillMode, dVal);
                            }}
                          >
                            {val}
                          </td>
                        );
                        return (
                          <tr
                            key={`${tbl.key}-${dVal}-${idx}`}
                            className="ax-table__row"
                            style={{ cursor: 'pointer' }}
                            onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}
                          >
                            <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                            {drillCell('total', 'Sites', num(r.site_count), 'var(--asw-primary)')}
                            {drillCell('total', 'Total Capacity', `${num(r.sanction_load)} kW`)}
                            {drillCell(srtStatusKey('dispatched', 'material-dispatch'), 'Material', num(r.material_dispatch), LIGHT_CYAN)}
                            {drillCell('material-payment', 'Material Payment', num(r.goa_material_payment), LIGHT_GREEN)}
                            {drillCell(srtStatusKey('install', 'installed'), 'Install', num(r.inst_complete), LIGHT_GREEN)}
                            {drillCell(srtStatusKey('meter-install', 'metering-done'), 'Meter Installed', num(r.metering_status), LIGHT_VIOLET)}
                            {drillCell(srtStatusKey('rms-working', 'rms-done'), 'RMS Working', num(r.rms_status), LIGHT_CYAN)}
                            {drillCell(srtStatusKey('total', 'abc-format'), 'ABC Format', num(r.abc_format))}
                            {drillCell(srtStatusKey('total', 'geo-image'), 'Geo Tag Photo', num(r.geo_image_status))}
                            {drillCell(srtStatusKey('total', 'insurance'), 'Insurance', num(r.insurance))}
                            {drillCell('ic-bill-submit', 'I & C Bill Submitted', num(r.ic_bill_submit), LIGHT_PINK)}
                            {drillCell('total', 'Bill Invoice', num(r.bill_i_no))}
                            {drillCell('ic-payment', 'Bill Payment', num(r.ic_payment), LIGHT_GREEN)}
                            {drillCell(srtStatusKey('amc-1st-done', 'amc-1st-2-done'), 'AMC 1st Done', num(r.amc_1st_2_done), LIGHT_GREEN)}
                            {drillCell(srtStatusKey('amc-2nd-done', 'amc-2nd-2-done'), 'AMC 2nd Done', num(r.amc_2nd_2_done), LIGHT_CYAN)}
                            {drillCell(srtStatusKey('amc-3rd-done', 'amc-3rd-2-done'), 'AMC 3rd Done', num(r.amc_3rd_2_done), LIGHT_VIOLET)}
                            {drillCell(srtStatusKey('amc-4th-done', 'amc-4th-2-done'), 'AMC 4th Done', num(r.amc_4th_2_done), LIGHT_AMBER)}
                            {drillCell(srtStatusKey('amc-5th-done', 'amc-5th-2-done'), 'AMC 5th Done', num(r.amc_5th_2_done), LIGHT_GREEN)}
                          </tr>
                        );
                      })}
                      {tbl.rows.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={20} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No {tbl.colLabel.toLowerCase()} records returned by server.
                          </td>
                        </tr>
                      )}
                      {tbl.rows.length > 0 && (
                        <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                          <td className="ax-table__td" colSpan={2}>Total ({tbl.rows.length})</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.site_count || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.sanction_load || 0), 0))} kW</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.material_dispatch || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.goa_material_payment || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.inst_complete || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.metering_status || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.rms_status || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.abc_format || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.geo_image_status || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.insurance || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.ic_bill_submit || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.bill_i_no || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.ic_payment || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.amc_1st_2_done || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.amc_2nd_2_done || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.amc_3rd_2_done || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.amc_4th_2_done || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(tbl.rows.reduce((a, x) => a + (x.amc_5th_2_done || 0), 0))}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {tbl.key === 'phase' && (
                  <div className="ax-card__footer" style={footerStyle}>
                    <div className="ula-pagination-left">
                      <Pagination currentPage={phaseCurrentPage} totalItems={phaseTotalItems} pageSize={phasePageSize} onPageChange={setPhasePage} onPageSizeChange={setPhasePageSize} pageSizeOptions={[10, 25, 50, 100]} />
                    </div>
                  </div>
                )}
                {tbl.key === 'district' && (
                  <div className="ax-card__footer" style={footerStyle}>
                    <div className="ula-pagination-left">
                      <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                    </div>
                  </div>
                )}
                {tbl.key === 'vendor' && (
                  <div className="ax-card__footer" style={footerStyle}>
                    <div className="ula-pagination-left">
                      <Pagination currentPage={vendorCurrentPage} totalItems={vendorTotalItems} pageSize={vendorPageSize} onPageChange={setVendorPage} onPageSizeChange={setVendorPageSize} pageSizeOptions={[10, 15, 25, 50, 100]} />
                    </div>
                  </div>
                )}
              </section>
            ))}
          </>
        ) : isBiharSsl ? (
          <>
            {([
              {
                key: 'district',
                eyebrow: 'District Breakdown',
                title: `District Wise (${filteredDistricts.length} Districts)`,
                subtitle: 'District-wise WO, Supply, Inspection, Installation, BREDA, Payments & 5-Yr AMC summary',
                colLabel: 'District',
                searchVal: tableQuery,
                onSearch: setTableQuery,
                searchPlaceholder: 'Search district…',
                rows: pagedDistricts as (DistrictSummaryRow & { block?: string; phase?: string; name?: string })[],
                exportCols: makeSslExportCols<DistrictSummaryRow>('District', 'district') as ExportColumn<any>[],
                exportName: `${safeBase}_District_Wise_${stamp}`,
                drillMode: 'district' as const,
                getLabel: (r: any) => String(r.district || 'Unknown'),
                getDrillValue: (r: any) => String(r.district || 'Unknown'),
                offset: (currentPage - 1) * pageSize,
              },
              {
                key: 'block',
                eyebrow: 'Block Breakdown',
                title: `Block Wise (${blockwise.length} Blocks)`,
                subtitle: 'Block-wise Bihar SSL execution & payment summary',
                colLabel: 'Block',
                searchVal: blockTableQuery,
                onSearch: setBlockTableQuery,
                searchPlaceholder: 'Search block…',
                rows: blockwise as (DistrictSummaryRow & { block?: string })[],
                exportCols: makeSslExportCols<BlockSummaryRow>('Block', 'block') as ExportColumn<any>[],
                exportName: `${safeBase}_Block_Wise_${stamp}`,
                drillMode: 'block' as const,
                getLabel: (r: any) => String(r.block || 'Unknown'),
                getDrillValue: (r: any) => String(r.block || 'Unknown'),
                offset: 0,
              },
              {
                key: 'phase',
                eyebrow: 'Phase Breakdown',
                title: `Phase Wise (${tablePhases.length} Phases)`,
                subtitle: 'Phase-wise Bihar SSL execution & payment summary',
                colLabel: 'Phase',
                searchVal: phaseTableQuery,
                onSearch: setPhaseTableQuery,
                searchPlaceholder: 'Search phase…',
                rows: tablePhases as (DistrictSummaryRow & { phase?: string })[],
                exportCols: makeSslExportCols<PhaseSummaryRow>('Phase', 'phase') as ExportColumn<any>[],
                exportName: `${safeBase}_Phase_Wise_${stamp}`,
                drillMode: 'phase' as const,
                getLabel: (r: any) => String(r.phase || 'N/A'),
                getDrillValue: (r: any) => String(r.phase || 'N/A'),
                offset: 0,
              },
              {
                key: 'vendor',
                eyebrow: 'Vendor Breakdown',
                title: `Vendor Wise (${vendorswise.length} Vendors)`,
                subtitle: 'Vendor-wise Bihar SSL installation & billing summary',
                colLabel: 'Vendor',
                searchVal: vendorTableQuery,
                onSearch: setVendorTableQuery,
                searchPlaceholder: 'Search vendor…',
                rows: pagedVendors as (DistrictSummaryRow & { inst_vendor?: string; name?: string })[],
                exportCols: makeSslExportCols<VendorSummaryRow>('Vendor', 'name') as ExportColumn<any>[],
                exportName: `${safeBase}_Vendor_Wise_${stamp}`,
                drillMode: 'vendor' as const,
                getLabel: (r: any) => String(r.name || 'NA'),
                getDrillValue: (r: any) => String(r.inst_vendor || r.name || 'NA'),
                offset: (vendorCurrentPage - 1) * vendorPageSize,
              },
            ]).map((tbl) => (
              <section key={tbl.key} className="ax-card ax-col--12" role="region" aria-label={`Bihar SSL ${tbl.colLabel} wise summary`}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">{tbl.eyebrow}</span>
                    <h2 className="ax-card__title">{tbl.title}</h2>
                    <p className="ax-card__subtitle">{tbl.subtitle}</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      {tbl.key === 'block' && (
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            type="button"
                            className={`ax-btn ax-btn--sm ${sslBlockTab === 'progress' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                            onClick={() => setSslBlockTab('progress')}
                          >
                            Block Wise Progress
                          </button>
                          <button
                            type="button"
                            className={`ax-btn ax-btn--sm ${sslBlockTab === 'pendencies' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                            onClick={() => setSslBlockTab('pendencies')}
                          >
                            Block Wise Pendencies
                          </button>
                        </div>
                      )}
                      {tbl.key === 'phase' && (
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            type="button"
                            className={`ax-btn ax-btn--sm ${sslPhaseTab === 'progress' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                            onClick={() => setSslPhaseTab('progress')}
                          >
                            Phase Wise Progress
                          </button>
                          <button
                            type="button"
                            className={`ax-btn ax-btn--sm ${sslPhaseTab === 'pendencies' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                            onClick={() => setSslPhaseTab('pendencies')}
                          >
                            Phase Wise Pendencies
                          </button>
                        </div>
                      )}
                      <SearchInput value={tbl.searchVal} onChange={tbl.onSearch} placeholder={tbl.searchPlaceholder} ariaLabel={tbl.searchPlaceholder} />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(tbl.rows, tbl.exportCols); }}
                        onExportCSV={() => exportToCSV(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportExcel={() => exportToExcel(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportPDF={() => exportToPDF(tbl.rows, tbl.exportCols, `${config.title} — ${tbl.colLabel} Wise`)}
                      />
                    </div>
                  </div>
                </div>
                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1650 }}>
                    <thead className="ax-table__head">
                      {tbl.key === 'block' && sslBlockTab === 'progress' ? (
                        <tr>
                          <th className="ax-table__th">Sr. No.</th>
                          <th className="ax-table__th">Block</th>
                          <th className="ax-table__th ax-table__th--num">Total Target</th>
                          <th className="ax-table__th ax-table__th--num">Work Order Received</th>
                          <th className="ax-table__th ax-table__th--num">Total supply</th>
                          <th className="ax-table__th ax-table__th--num">40% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">5% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">25% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 1st Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 2nd Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 3rd Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 4th Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 5th Received</th>
                        </tr>
                      ) : tbl.key === 'block' && sslBlockTab === 'pendencies' ? (
                        <tr>
                          <th className="ax-table__th">Sr. No.</th>
                          <th className="ax-table__th">Block</th>
                          <th className="ax-table__th ax-table__th--num">Total Target</th>
                          <th className="ax-table__th ax-table__th--num">Work Order Pending</th>
                          <th className="ax-table__th ax-table__th--num">Total Supply Pending</th>
                          <th className="ax-table__th ax-table__th--num">40% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">5% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">25% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 1st Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 2nd Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 3rd Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 4th Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 5th Pending</th>
                        </tr>
                      ) : tbl.key === 'phase' && sslPhaseTab === 'progress' ? (
                        <tr>
                          <th className="ax-table__th">Sr. No.</th>
                          <th className="ax-table__th">Phase</th>
                          <th className="ax-table__th ax-table__th--num">Total Target</th>
                          <th className="ax-table__th ax-table__th--num">Work Order Received</th>
                          <th className="ax-table__th ax-table__th--num">Total supply</th>
                          <th className="ax-table__th ax-table__th--num">Installation Done</th>
                          <th className="ax-table__th ax-table__th--num">Installation Inspection Done</th>
                          <th className="ax-table__th ax-table__th--num">40% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">5% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">25% Payment Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 1st Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 2nd Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 3rd Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 4th Received</th>
                          <th className="ax-table__th ax-table__th--num">AMC 5th Received</th>
                        </tr>
                      ) : tbl.key === 'phase' && sslPhaseTab === 'pendencies' ? (
                        <tr>
                          <th className="ax-table__th">Sr. No.</th>
                          <th className="ax-table__th">Phase</th>
                          <th className="ax-table__th ax-table__th--num">Total Target</th>
                          <th className="ax-table__th ax-table__th--num">Work Order Pending</th>
                          <th className="ax-table__th ax-table__th--num">Total Supply Pending</th>
                          <th className="ax-table__th ax-table__th--num">Installation Pending</th>
                          <th className="ax-table__th ax-table__th--num">Installation Inspection Pending</th>
                          <th className="ax-table__th ax-table__th--num">40% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">5% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">25% Payment Received Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 1st Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 2nd Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 3rd Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 4th Pending</th>
                          <th className="ax-table__th ax-table__th--num">AMC 5th Pending</th>
                        </tr>
                      ) : (
                        <tr>
                          <th className="ax-table__th">Sr. No.</th>
                          <th className="ax-table__th">{tbl.colLabel}</th>
                          <th className="ax-table__th ax-table__th--num">Lights</th>
                          <th className="ax-table__th ax-table__th--num">WO Received</th>
                          <th className="ax-table__th ax-table__th--num">Supply Done</th>
                          <th className="ax-table__th ax-table__th--num">Mat. Inspected</th>
                          <th className="ax-table__th ax-table__th--num">Installed</th>
                          <th className="ax-table__th ax-table__th--num">Not Installed</th>
                          <th className="ax-table__th ax-table__th--num">BREDA Inspected</th>
                          <th className="ax-table__th ax-table__th--num">40% Paid</th>
                          <th className="ax-table__th ax-table__th--num">5% Paid</th>
                          <th className="ax-table__th ax-table__th--num">25% Paid</th>
                          <th className="ax-table__th ax-table__th--num">1st AMC 6M</th>
                          <th className="ax-table__th ax-table__th--num">2nd AMC 6M</th>
                          <th className="ax-table__th ax-table__th--num">3rd AMC 6M</th>
                          <th className="ax-table__th ax-table__th--num">4th AMC 6M</th>
                          <th className="ax-table__th ax-table__th--num">5th AMC 6M</th>
                        </tr>
                      )}
                    </thead>
                    <tbody>
                      {tbl.rows.map((r, idx) => {
                        const rowLabel = tbl.getLabel(r);
                        const dVal = tbl.getDrillValue(r);
                        const dc = (stKey: string, desc: string, val: ReactNode, color?: string) => (
                          <td
                            className="ax-table__td ax-table__td--num ax-num"
                            style={{ color: color || 'var(--ax-text-strong)', fontWeight: 600 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrillDown(stKey, `${rowLabel} — ${desc}`, undefined, tbl.drillMode, dVal);
                            }}
                          >
                            {val}
                          </td>
                        );
                        if (tbl.key === 'block' && sslBlockTab === 'progress') {
                          return (
                            <tr key={`${tbl.key}-${dVal}-${idx}`} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}>
                              <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                              <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                              {dc('total', 'Total Target', num(r.site_count), 'var(--asw-primary)')}
                              {dc('work-order-recieved', 'Work Order Received', num(r.ssl_wo_recieved), LIGHT_CYAN)}
                              {dc('supplied', 'Total supply', num(r.supply_done), LIGHT_BLUE)}
                              {dc('payment-40', '40% Payment Received', num(r.pay_40), LIGHT_CYAN)}
                              {dc('payment-5', '5% Payment Received', num(r.pay_5), LIGHT_BLUE)}
                              {dc('payment-25', '25% Payment Received', num(r.pay_25), LIGHT_VIOLET)}
                              {dc('amc-1st-6', 'AMC 1st Received', num(r.amc_1st_6), LIGHT_GREEN)}
                              {dc('amc-2nd-6', 'AMC 2nd Received', num(r.amc_2nd_6), LIGHT_CYAN)}
                              {dc('amc-3rd-6', 'AMC 3rd Received', num(r.amc_3rd_6), LIGHT_VIOLET)}
                              {dc('amc-4th-6', 'AMC 4th Received', num(r.amc_4th_6), LIGHT_AMBER)}
                              {dc('amc-5th-6', 'AMC 5th Received', num(r.amc_5th_6), LIGHT_GREEN)}
                            </tr>
                          );
                        }
                        if (tbl.key === 'block' && sslBlockTab === 'pendencies') {
                          return (
                            <tr key={`${tbl.key}-${dVal}-${idx}`} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}>
                              <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                              <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                              {dc('total', 'Total Target', num(r.site_count), 'var(--asw-primary)')}
                              {dc('work-order-not-recieved', 'Work Order Pending', num(r.ssl_wo_not_recieved), LIGHT_AMBER)}
                              {dc('not-supplied', 'Total Supply Pending', num(r.supply_not_done), LIGHT_AMBER)}
                              {dc('payment-not-40', '40% Payment Received Pending', num(r.pay_not_40), LIGHT_RED)}
                              {dc('payment-not-5', '5% Payment Received Pending', num(r.pay_not_5), LIGHT_RED)}
                              {dc('payment-not-25', '25% Payment Received Pending', num(r.pay_not_25), LIGHT_RED)}
                              {dc('amc-not-1st-6', 'AMC 1st Pending', num(r.amc_not_1st_6), LIGHT_AMBER)}
                              {dc('amc-not-2nd-6', 'AMC 2nd Pending', num(r.amc_not_2nd_6), LIGHT_AMBER)}
                              {dc('amc-not-3rd-6', 'AMC 3rd Pending', num(r.amc_not_3rd_6), LIGHT_AMBER)}
                              {dc('amc-not-4th-6', 'AMC 4th Pending', num(r.amc_not_4th_6), LIGHT_AMBER)}
                              {dc('amc-not-5th-6', 'AMC 5th Pending', num(r.amc_not_5th_6), LIGHT_AMBER)}
                            </tr>
                          );
                        }
                        if (tbl.key === 'phase' && sslPhaseTab === 'progress') {
                          return (
                            <tr key={`${tbl.key}-${dVal}-${idx}`} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}>
                              <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                              <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                              {dc('total', 'Total Target', num(r.site_count), 'var(--asw-primary)')}
                              {dc('work-order-recieved', 'Work Order Received', num(r.ssl_wo_recieved), LIGHT_CYAN)}
                              {dc('supplied', 'Total supply', num(r.supply_done), LIGHT_BLUE)}
                              {dc('installation-done', 'Installation Done', num(r.inst_complete), LIGHT_GREEN)}
                              {dc('installation-inspection-done', 'Installation Inspection Done', num(r.ssl_inst_inspect), LIGHT_GREEN)}
                              {dc('payment-40', '40% Payment Received', num(r.pay_40), LIGHT_CYAN)}
                              {dc('payment-5', '5% Payment Received', num(r.pay_5), LIGHT_BLUE)}
                              {dc('payment-25', '25% Payment Received', num(r.pay_25), LIGHT_VIOLET)}
                              {dc('amc-1st-6', 'AMC 1st Received', num(r.amc_1st_6), LIGHT_GREEN)}
                              {dc('amc-2nd-6', 'AMC 2nd Received', num(r.amc_2nd_6), LIGHT_CYAN)}
                              {dc('amc-3rd-6', 'AMC 3rd Received', num(r.amc_3rd_6), LIGHT_VIOLET)}
                              {dc('amc-4th-6', 'AMC 4th Received', num(r.amc_4th_6), LIGHT_AMBER)}
                              {dc('amc-5th-6', 'AMC 5th Received', num(r.amc_5th_6), LIGHT_GREEN)}
                            </tr>
                          );
                        }
                        if (tbl.key === 'phase' && sslPhaseTab === 'pendencies') {
                          return (
                            <tr key={`${tbl.key}-${dVal}-${idx}`} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}>
                              <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                              <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                              {dc('total', 'Total Target', num(r.site_count), 'var(--asw-primary)')}
                              {dc('work-order-not-recieved', 'Work Order Pending', num(r.ssl_wo_not_recieved), LIGHT_AMBER)}
                              {dc('not-supplied', 'Total Supply Pending', num(r.supply_not_done), LIGHT_AMBER)}
                              {dc('installation-not-done', 'Installation Pending', num(r.inst_pending), LIGHT_AMBER)}
                              {dc('installation-inspection-not-done', 'Installation Inspection Pending', num(r.ssl_inst_not_inspect), LIGHT_AMBER)}
                              {dc('payment-not-40', '40% Payment Received Pending', num(r.pay_not_40), LIGHT_RED)}
                              {dc('payment-not-5', '5% Payment Received Pending', num(r.pay_not_5), LIGHT_RED)}
                              {dc('payment-not-25', '25% Payment Received Pending', num(r.pay_not_25), LIGHT_RED)}
                              {dc('amc-not-1st-6', 'AMC 1st Pending', num(r.amc_not_1st_6), LIGHT_AMBER)}
                              {dc('amc-not-2nd-6', 'AMC 2nd Pending', num(r.amc_not_2nd_6), LIGHT_AMBER)}
                              {dc('amc-not-3rd-6', 'AMC 3rd Pending', num(r.amc_not_3rd_6), LIGHT_AMBER)}
                              {dc('amc-not-4th-6', 'AMC 4th Pending', num(r.amc_not_4th_6), LIGHT_AMBER)}
                              {dc('amc-not-5th-6', 'AMC 5th Pending', num(r.amc_not_5th_6), LIGHT_AMBER)}
                            </tr>
                          );
                        }
                        return (
                          <tr
                            key={`${tbl.key}-${dVal}-${idx}`}
                            className="ax-table__row"
                            style={{ cursor: 'pointer' }}
                            onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}
                          >
                            <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                            {dc('total', 'Total Lights', num(r.site_count), 'var(--asw-primary)')}
                            {dc('work-order-recieved', 'WO Received', num(r.ssl_wo_recieved), LIGHT_CYAN)}
                            {dc('supplied', 'Supply Done', num(r.supply_done), LIGHT_BLUE)}
                            {dc('inspection-done', 'Material Inspected', num(r.inspection_done), LIGHT_VIOLET)}
                            {dc('installation-done', 'Installed', num(r.inst_complete), LIGHT_GREEN)}
                            {dc('installation-not-done', 'Not Installed', num(r.inst_pending), LIGHT_AMBER)}
                            {dc('installation-inspection-done', 'BREDA Inspected', num(r.ssl_inst_inspect), LIGHT_GREEN)}
                            {dc('payment-40', '40% Paid', num(r.pay_40), LIGHT_CYAN)}
                            {dc('payment-5', '5% Paid', num(r.pay_5), LIGHT_BLUE)}
                            {dc('payment-25', '25% Paid', num(r.pay_25), LIGHT_VIOLET)}
                            {dc('amc-1st-6', '1st AMC 6M', num(r.amc_1st_6), LIGHT_GREEN)}
                            {dc('amc-2nd-6', '2nd AMC 6M', num(r.amc_2nd_6), LIGHT_CYAN)}
                            {dc('amc-3rd-6', '3rd AMC 6M', num(r.amc_3rd_6), LIGHT_VIOLET)}
                            {dc('amc-4th-6', '4th AMC 6M', num(r.amc_4th_6), LIGHT_AMBER)}
                            {dc('amc-5th-6', '5th AMC 6M', num(r.amc_5th_6), LIGHT_GREEN)}
                          </tr>
                        );
                      })}
                      {tbl.rows.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={17} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No {tbl.colLabel.toLowerCase()} records returned by server.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </>
        ) : isBiharUla ? (
          <>
            {([
              {
                key: 'district',
                eyebrow: 'District Breakdown',
                title: `District Wise (${filteredDistricts.length} Districts)`,
                subtitle: 'District-wise Bihar ULA sites, capacity, material, install, metering, RMS & billing summary',
                colLabel: 'District',
                searchVal: tableQuery,
                onSearch: setTableQuery,
                searchPlaceholder: 'Search district…',
                rows: pagedDistricts as (DistrictSummaryRow & { block?: string; phase?: string; name?: string })[],
                exportCols: makeUlaExportCols<DistrictSummaryRow>('District', 'district') as ExportColumn<any>[],
                exportName: `${safeBase}_District_Wise_${stamp}`,
                drillMode: 'district' as const,
                getLabel: (r: any) => String(r.district || 'Unknown'),
                getDrillValue: (r: any) => String(r.district || 'Unknown'),
                offset: (currentPage - 1) * pageSize,
              },
              {
                key: 'block',
                eyebrow: 'Block Breakdown',
                title: `Block Wise (${blockwise.length} Blocks)`,
                subtitle: 'Block-wise Bihar ULA site progress summary',
                colLabel: 'Block',
                searchVal: blockTableQuery,
                onSearch: setBlockTableQuery,
                searchPlaceholder: 'Search block…',
                rows: blockwise as (DistrictSummaryRow & { block?: string })[],
                exportCols: makeUlaExportCols<BlockSummaryRow>('Block', 'block') as ExportColumn<any>[],
                exportName: `${safeBase}_Block_Wise_${stamp}`,
                drillMode: 'block' as const,
                getLabel: (r: any) => String(r.block || 'Unknown'),
                getDrillValue: (r: any) => String(r.block || 'Unknown'),
                offset: 0,
              },
              {
                key: 'phase',
                eyebrow: 'Phase Breakdown',
                title: `Phase Wise (${tablePhases.length} Phases)`,
                subtitle: 'Phase-wise Bihar ULA site progress summary',
                colLabel: 'Phase',
                searchVal: phaseTableQuery,
                onSearch: setPhaseTableQuery,
                searchPlaceholder: 'Search phase…',
                rows: tablePhases as (DistrictSummaryRow & { phase?: string })[],
                exportCols: makeUlaExportCols<PhaseSummaryRow>('Phase', 'phase') as ExportColumn<any>[],
                exportName: `${safeBase}_Phase_Wise_${stamp}`,
                drillMode: 'phase' as const,
                getLabel: (r: any) => String(r.phase || 'N/A'),
                getDrillValue: (r: any) => String(r.phase || 'N/A'),
                offset: 0,
              },
              {
                key: 'vendor',
                eyebrow: 'Vendor Breakdown',
                title: `Vendor Wise (${vendorswise.length} Vendors)`,
                subtitle: 'Vendor-wise Bihar ULA site progress summary',
                colLabel: 'Vendor',
                searchVal: vendorTableQuery,
                onSearch: setVendorTableQuery,
                searchPlaceholder: 'Search vendor…',
                rows: pagedVendors as (DistrictSummaryRow & { inst_vendor?: string; name?: string })[],
                exportCols: makeUlaExportCols<VendorSummaryRow>('Vendor', 'name') as ExportColumn<any>[],
                exportName: `${safeBase}_Vendor_Wise_${stamp}`,
                drillMode: 'vendor' as const,
                getLabel: (r: any) => String(r.name || 'NA'),
                getDrillValue: (r: any) => String(r.inst_vendor || r.name || 'NA'),
                offset: (vendorCurrentPage - 1) * vendorPageSize,
              },
            ]).map((tbl) => (
              <section key={tbl.key} className="ax-card ax-col--12" role="region" aria-label={`Bihar ULA ${tbl.colLabel} wise summary`}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">{tbl.eyebrow}</span>
                    <h2 className="ax-card__title">{tbl.title}</h2>
                    <p className="ax-card__subtitle">{tbl.subtitle}</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      <SearchInput value={tbl.searchVal} onChange={tbl.onSearch} placeholder={tbl.searchPlaceholder} ariaLabel={tbl.searchPlaceholder} />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(tbl.rows, tbl.exportCols); }}
                        onExportCSV={() => exportToCSV(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportExcel={() => exportToExcel(tbl.rows, tbl.exportCols, tbl.exportName)}
                        onExportPDF={() => exportToPDF(tbl.rows, tbl.exportCols, `${config.title} — ${tbl.colLabel} Wise`)}
                      />
                    </div>
                  </div>
                </div>
                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1500 }}>
                    <thead className="ax-table__head">
                      <tr>
                        <th className="ax-table__th">Sr. No.</th>
                        <th className="ax-table__th">{tbl.colLabel}</th>
                        <th className="ax-table__th ax-table__th--num">Sites</th>
                        <th className="ax-table__th ax-table__th--num">Total Capacity</th>
                        <th className="ax-table__th ax-table__th--num">Material</th>
                        <th className="ax-table__th ax-table__th--num">Payment</th>
                        <th className="ax-table__th ax-table__th--num">Install</th>
                        <th className="ax-table__th ax-table__th--num">Metter</th>
                        <th className="ax-table__th ax-table__th--num">RMS</th>
                        <th className="ax-table__th ax-table__th--num">ABC</th>
                        <th className="ax-table__th ax-table__th--num">Photo</th>
                        <th className="ax-table__th ax-table__th--num">Insurance</th>
                        <th className="ax-table__th ax-table__th--num">I &amp; C Bill Submitted</th>
                        <th className="ax-table__th ax-table__th--num">Bill Invoice</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((r, idx) => {
                        const rowLabel = tbl.getLabel(r);
                        const dVal = tbl.getDrillValue(r);
                        const dc = (stKey: string, desc: string, val: ReactNode, color?: string) => (
                          <td
                            className="ax-table__td ax-table__td--num ax-num"
                            style={{ color: color || 'var(--ax-text-strong)', fontWeight: 600 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrillDown(stKey, `${rowLabel} — ${desc}`, undefined, tbl.drillMode, dVal);
                            }}
                          >
                            {val}
                          </td>
                        );
                        return (
                          <tr
                            key={`${tbl.key}-${dVal}-${idx}`}
                            className="ax-table__row"
                            style={{ cursor: 'pointer' }}
                            onClick={() => openDrillDown('total', `${tbl.colLabel}: ${rowLabel}`, undefined, tbl.drillMode, dVal)}
                          >
                            <td className="ax-table__td ax-num">{tbl.offset + idx + 1}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowLabel}</td>
                            {dc('total', 'Sites', num(r.site_count), 'var(--asw-primary)')}
                            {dc('total', 'Total Capacity', `${num(r.sanction_load)} kW`)}
                            {dc('dispatched', 'Material', num(r.material_dispatch), LIGHT_CYAN)}
                            {dc('material-payment', 'Payment', num(r.goa_material_payment), LIGHT_GREEN)}
                            {dc('install', 'Install', num(r.inst_complete), LIGHT_GREEN)}
                            {dc('meter-install', 'Metter', num(r.metering_status), LIGHT_VIOLET)}
                            {dc('rms-working', 'RMS', num(r.rms_status), LIGHT_CYAN)}
                            {dc('total', 'ABC', num(r.abc_format))}
                            {dc('total', 'Photo', num(r.geo_image_status))}
                            {dc('total', 'Insurance', num(r.insurance))}
                            {dc('ic-bill-submit', 'I & C Bill Submitted', num(r.ic_bill_submit), LIGHT_PINK)}
                            {dc('total', 'Bill Invoice', num(r.bill_i_no))}
                          </tr>
                        );
                      })}
                      {tbl.rows.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={14} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No {tbl.colLabel.toLowerCase()} records returned by server.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </>
        ) : isHimachal ? (
          <>
            {/* Himachal District-Wise Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Himachal district wise summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Geographic Breakdown</span>
                  <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
                  <p className="ax-card__subtitle">Click any district row or metric count to open filtered Himachal {isHimachalSsl ? 'SSL' : 'SHL'} records</p>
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
                      <th className="ax-table__th" scope="col">Sr. No.</th>
                      <th className="ax-table__th" scope="col">District</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Supply Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Supply Pending</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Not Installed</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Inspected</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Not Inspected</th>
                      {isHimachalSsl && (
                        <>
                          <th className="ax-table__th ax-table__th--num" scope="col">Supply Pay Done</th>
                          <th className="ax-table__th ax-table__th--num" scope="col">Supply Pay Pend</th>
                        </>
                      )}
                      <th className="ax-table__th ax-table__th--num" scope="col">Inst Pay Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Inst Pay Pend</th>
                      {isHimachalSsl && (
                        <>
                          <th className="ax-table__th ax-table__th--num" scope="col">Perf Equity Done</th>
                          <th className="ax-table__th ax-table__th--num" scope="col">Perf Equity Pend</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedDistricts.map((d, idx) => (
                      <tr
                        key={d.district}
                        className="ax-table__row"
                        role="button"
                        tabIndex={0}
                        onClick={() => openDrillDown('total', `District: ${d.district}`, d.district, 'district', d.district)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openDrillDown('total', `District: ${d.district}`, d.district, 'district', d.district);
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{d.district}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${d.district} — Total`, d.district, 'district', d.district); }}>{num(d.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supplied', `${d.district} — Supplied`, d.district, 'district', d.district); }}>{num(d.supply_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('not-supplied', `${d.district} — Not Supplied`, d.district, 'district', d.district); }}>{num(d.supply_not_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-done', `${d.district} — Installed`, d.district, 'district', d.district); }}>{num(d.inst_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-not-done', `${d.district} — Not Installed`, d.district, 'district', d.district); }}>{num(d.inst_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('inspection-done', `${d.district} — Inspection Done`, d.district, 'district', d.district); }}>{num(d.inspection_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('inspection-not-done', `${d.district} — Inspection Pending`, d.district, 'district', d.district); }}>{num(d.inspection_pending)}</td>
                        {isHimachalSsl && (
                          <>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('on-supply-payment-done', `${d.district} — Supply Payment Done`, d.district, 'district', d.district); }}>{num(d.supply_payment_done)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('on-supply-payment-pending', `${d.district} — Supply Payment Pending`, d.district, 'district', d.district); }}>{num(d.supply_payment_not_done)}</td>
                          </>
                        )}
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-payment-done', `${d.district} — Inst Payment Done`, d.district, 'district', d.district); }}>{num(d.installation_payment_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-payment-pending', `${d.district} — Inst Payment Pending`, d.district, 'district', d.district); }}>{num(d.installation_payment_not_done)}</td>
                        {isHimachalSsl && (
                          <>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('performance-equity-done', `${d.district} — Performance Equity Done`, d.district, 'district', d.district); }}>{num(d.performance_equity_done)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('performance-equity-pending', `${d.district} — Performance Equity Pending`, d.district, 'district', d.district); }}>{num(d.performance_equity_not_done)}</td>
                          </>
                        )}
                      </tr>
                    ))}
                    {pagedDistricts.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={isHimachalSsl ? 15 : 11} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No districts match the filter criteria.
                        </td>
                      </tr>
                    )}
                    {pagedDistricts.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                        <td className="ax-table__td" colSpan={2}>Total ({filteredDistricts.length} Districts)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(srt.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(srt.supply_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.supply_not_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(srt.inspection_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inspection_pending)}</td>
                        {isHimachalSsl && (
                          <>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.supply_payment_done)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.supply_payment_not_done)}</td>
                          </>
                        )}
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.installation_payment_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.installation_payment_not_done)}</td>
                        {isHimachalSsl && (
                          <>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(srt.performance_equity_done)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.performance_equity_not_done)}</td>
                          </>
                        )}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                </div>
              </div>
            </section>

            {/* Himachal SHL Block-Wise Breakdown Table */}
            {isHimachalShl && (
              <section className="ax-card ax-col--12" role="region" aria-label="Himachal SHL block wise summary table">
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">Block Breakdown</span>
                    <h2 className="ax-card__title">Block Wise Summary ({tableBlocks.length} Blocks)</h2>
                    <p className="ax-card__subtitle">Click any block row or metric count to open filtered SHL records via blockwise API</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      <SearchInput value={blockTableQuery} onChange={setBlockTableQuery} placeholder="Search block…" ariaLabel="Search blocks" />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(tableBlocks, hpBlockCols); }}
                        onExportCSV={() => exportToCSV(tableBlocks, hpBlockCols, `${safeBase}_Blocks_${stamp}`)}
                        onExportExcel={() => exportToExcel(tableBlocks, hpBlockCols, `${safeBase}_Blocks_${stamp}`)}
                        onExportPDF={() => exportToPDF(tableBlocks, hpBlockCols, `${config.title} — Block Summary`)}
                      />
                    </div>
                  </div>
                </div>

                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover">
                    <thead className="ax-table__head">
                      <tr>
                        <th className="ax-table__th" scope="col">Sr. No.</th>
                        <th className="ax-table__th" scope="col">Block</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Supply Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Supply Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Not Installed</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Inspected</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Not Inspected</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Inst Pay Done</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Inst Pay Pend</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableBlocks.map((b, idx) => (
                        <tr
                          key={b.block}
                          className="ax-table__row"
                          role="button"
                          tabIndex={0}
                          onClick={() => openDrillDown('total', `Block: ${b.block}`, undefined, 'block', b.block)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openDrillDown('total', `Block: ${b.block}`, undefined, 'block', b.block);
                            }
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="ax-table__td">{idx + 1}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{b.block}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Block ${b.block} — Total`, undefined, 'block', b.block); }}>{num(b.site_count)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supplied', `Block ${b.block} — Supplied`, undefined, 'block', b.block); }}>{num(b.supply_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('not-supplied', `Block ${b.block} — Not Supplied`, undefined, 'block', b.block); }}>{num(b.supply_not_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-done', `Block ${b.block} — Installed`, undefined, 'block', b.block); }}>{num(b.inst_complete)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-not-done', `Block ${b.block} — Not Installed`, undefined, 'block', b.block); }}>{num(b.inst_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('inspection-done', `Block ${b.block} — Inspected`, undefined, 'block', b.block); }}>{num(b.inspection_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('inspection-not-done', `Block ${b.block} — Inspection Pending`, undefined, 'block', b.block); }}>{num(b.inspection_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-payment-done', `Block ${b.block} — Inst Pay Done`, undefined, 'block', b.block); }}>{num(b.installation_payment_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-payment-pending', `Block ${b.block} — Inst Pay Pending`, undefined, 'block', b.block); }}>{num(b.installation_payment_not_done)}</td>
                        </tr>
                      ))}
                      {tableBlocks.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={11} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No blocks match the search criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        ) : isKarnatakaSwp ? (
          <>
            {(
              [
                {
                  key: 'district',
                  eyebrow: 'Geographic Breakdown',
                  title: `District Wise Summary (${filteredDistricts.length} Districts)`,
                  subtitle: 'Click any count to open live Karnataka SWP district drill-down',
                  firstColHeader: 'District',
                  searchVal: tableQuery,
                  onSearch: setTableQuery,
                  searchPlaceholder: 'Search district…',
                  rowsList: pagedDistricts,
                  allRowsList: tableDistricts,
                  offset: (currentPage - 1) * pageSize,
                  cols: kaDistrictCols,
                  exportName: `${safeBase}_Districts_${stamp}`,
                  exportTitle: `${config.title} — District Summary`,
                  mode: 'district' as const,
                  getKey: (r: DistrictSummaryRow) => r.district,
                  getName: (r: DistrictSummaryRow) => r.district,
                  getDrillVal: (r: DistrictSummaryRow) => r.district,
                  footer: (
                    <div className="ax-card__footer" style={footerStyle}>
                      <div className="ula-pagination-left">
                        <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'vendor',
                  eyebrow: 'Execution Partners',
                  title: `Vendor Wise Summary (${vendorswise.length} Vendors)`,
                  subtitle: 'Click any metric to view vendor-wise Karnataka SWP records',
                  firstColHeader: 'Vendor',
                  searchVal: vendorTableQuery,
                  onSearch: setVendorTableQuery,
                  searchPlaceholder: 'Search vendor…',
                  rowsList: pagedVendors,
                  allRowsList: tableVendors,
                  offset: (vendorCurrentPage - 1) * vendorPageSize,
                  cols: kaVendorCols,
                  exportName: `${safeBase}_Vendors_${stamp}`,
                  exportTitle: `${config.title} — Vendor Summary`,
                  mode: 'vendor' as const,
                  getKey: (r: VendorSummaryRow) => r.inst_vendor || r.name,
                  getName: (r: VendorSummaryRow) => r.name,
                  getDrillVal: (r: VendorSummaryRow) => r.inst_vendor || r.district,
                  footer: (
                    <div className="ax-card__footer" style={footerStyle}>
                      <div className="ula-pagination-left">
                        <Pagination currentPage={vendorCurrentPage} totalItems={vendorTotalItems} pageSize={vendorPageSize} onPageChange={setVendorPage} onPageSizeChange={setVendorPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'phase',
                  eyebrow: 'Phase Breakdown',
                  title: `Phase Wise Summary (${phasewise.length} Phases)`,
                  subtitle: 'Click any metric to view phase-wise Karnataka SWP records',
                  firstColHeader: 'Phase',
                  searchVal: phaseTableQuery,
                  onSearch: setPhaseTableQuery,
                  searchPlaceholder: 'Search phase…',
                  rowsList: tablePhases,
                  allRowsList: tablePhases,
                  offset: 0,
                  cols: kaPhaseCols,
                  exportName: `${safeBase}_Phases_${stamp}`,
                  exportTitle: `${config.title} — Phase Summary`,
                  mode: 'phase' as const,
                  getKey: (r: PhaseSummaryRow) => r.phase,
                  getName: (r: PhaseSummaryRow) => `Phase ${r.phase}`,
                  getDrillVal: (r: PhaseSummaryRow) => r.phase,
                  footer: null,
                },
                {
                  key: 'lot',
                  eyebrow: 'Lot Breakdown',
                  title: `Lot Wise Summary (${lotwise.length} Lots)`,
                  subtitle: 'Click any metric to view lot-wise Karnataka SWP records',
                  firstColHeader: 'Lot',
                  searchVal: lotTableQuery,
                  onSearch: setLotTableQuery,
                  searchPlaceholder: 'Search lot…',
                  rowsList: tableLots,
                  allRowsList: tableLots,
                  offset: 0,
                  cols: kaLotCols,
                  exportName: `${safeBase}_Lots_${stamp}`,
                  exportTitle: `${config.title} — Lot Summary`,
                  mode: 'lot' as const,
                  getKey: (r: LotSummaryRow) => r.lot,
                  getName: (r: LotSummaryRow) => `Lot ${r.lot}`,
                  getDrillVal: (r: LotSummaryRow) => r.lot,
                  footer: null,
                },
              ] as const
            ).map((sec) => (
              <section key={sec.key} className="ax-card ax-col--12" role="region" aria-label={sec.title}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">{sec.eyebrow}</span>
                    <h2 className="ax-card__title">{sec.title}</h2>
                    <p className="ax-card__subtitle">{sec.subtitle}</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      <SearchInput value={sec.searchVal} onChange={sec.onSearch} placeholder={sec.searchPlaceholder} ariaLabel={sec.searchPlaceholder} />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(sec.allRowsList as any[], sec.cols); }}
                        onExportCSV={() => exportToCSV(sec.allRowsList as any[], sec.cols, sec.exportName)}
                        onExportExcel={() => exportToExcel(sec.allRowsList as any[], sec.cols, sec.exportName)}
                        onExportPDF={() => exportToPDF(sec.allRowsList as any[], sec.cols, sec.exportTitle)}
                      />
                    </div>
                  </div>
                </div>
                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover">
                    <thead className="ax-table__head">
                      <tr>
                        <th className="ax-table__th" scope="col">Sr. No.</th>
                        <th className="ax-table__th" scope="col">{sec.firstColHeader}</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Survey Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">NTP Collect/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Site Accept/Pending/Reject</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Material Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Installation Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">DOC Submit/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Invoice Status Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Payment-90% Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Payment-45% Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Payment-10% Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Scada-7Days Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Scada-90Days Done/Pending</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(sec.rowsList as any[]).map((r, idx) => {
                        const drillVal = (sec.getDrillVal as any)(r);
                        const rowName = (sec.getName as any)(r);
                        const btnStyle = (color: string) => ({
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color,
                          fontWeight: 700,
                          cursor: 'pointer',
                        });
                        return (
                          <tr
                            key={(sec.getKey as any)(r) + '-' + idx}
                            className="ax-table__row"
                            onClick={() => openDrillDown('total', `${rowName} — Total Sites`, undefined, sec.mode, drillVal)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td className="ax-table__td ax-num">{sec.offset + idx + 1}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowName}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${rowName} — Total Sites`, undefined, sec.mode, drillVal); }}>{num(r.site_count)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('survey-done', `${rowName} — Survey Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.survey_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('survey-pending', `${rowName} — Survey Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.survey_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('ntp-collect', `${rowName} — NTP Collect`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.ntp_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('ntp-pending', `${rowName} — NTP Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.ntp_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('site-accept', `${rowName} — Site Accept`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.feasible_yes)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('site-pending', `${rowName} — Site Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.site_pending)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('site-reject', `${rowName} — Site Reject`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_RED)}>{num(r.feasible_no)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('material-done', `${rowName} — Material Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_CYAN)}>{num(r.material_dispatch)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('material-pending', `${rowName} — Material Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.material_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('installation-done', `${rowName} — Installed`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.inst_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('installation-pending', `${rowName} — Install Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('doc-submit', `${rowName} — DOC Submit`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_VIOLET)}>{num(r.doc_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('doc-pending', `${rowName} — DOC Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.doc_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('invoice-done', `${rowName} — Invoice Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.invoice_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('invoice-pending', `${rowName} — Invoice Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.invoice_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('payment90-done', `${rowName} — Payment 90% Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.inst_pay80_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('payment90-pending', `${rowName} — Payment 90% Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pay80_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('payment45-done', `${rowName} — Payment 45% Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_VIOLET)}>{num(r.payment45_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('payment45-pending', `${rowName} — Payment 45% Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.payment45_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('payment10-done', `${rowName} — Payment 10% Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_CYAN)}>{num(r.inst_pay20_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('payment10-pending', `${rowName} — Payment 10% Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pay20_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('scada7days-done', `${rowName} — SCADA 7D Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_BLUE)}>{num(r.scada_7days_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('scada7days-pending', `${rowName} — SCADA 7D Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.scada_7days_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('scada90days-done', `${rowName} — SCADA 90D Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_PINK)}>{num(r.scada_90days_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('scada90days-pending', `${rowName} — SCADA 90D Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.scada_90days_pending)}</button>
                            </td>
                          </tr>
                        );
                      })}
                      {sec.rowsList.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={15} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No {sec.firstColHeader.toLowerCase()} records match the search criteria.
                          </td>
                        </tr>
                      )}
                      {sec.rowsList.length > 0 && (
                        <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                          <td className="ax-table__td" colSpan={2}>Total ({sec.allRowsList.length})</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.site_count || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.survey_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.survey_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.ntp_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.ntp_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.feasible_yes || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.site_pending || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.feasible_no || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.material_dispatch || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.material_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.doc_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.doc_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.invoice_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.invoice_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay80_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay80_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.payment45_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.payment45_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay20_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay20_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.scada_7days_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.scada_7days_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.scada_90days_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.scada_90days_pending || 0), 0))}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {sec.footer}
              </section>
            ))}
          </>
        ) : isMaharashtraSwp ? (
          <>
            {(
              [
                {
                  key: 'division',
                  eyebrow: 'Division Breakdown',
                  title: `Division Wise Summary (${filteredDistricts.length} Divisions)`,
                  subtitle: 'Click any count to open live Maharashtra SWP divisionwise drill-down',
                  firstColHeader: 'Division',
                  searchVal: tableQuery,
                  onSearch: setTableQuery,
                  searchPlaceholder: 'Search division…',
                  rowsList: pagedDistricts,
                  allRowsList: tableDistricts,
                  offset: (currentPage - 1) * pageSize,
                  cols: mhDivisionCols,
                  exportName: `${safeBase}_Divisions_${stamp}`,
                  exportTitle: `${config.title} — Division Summary`,
                  mode: 'division' as const,
                  getKey: (r: DistrictSummaryRow) => r.district,
                  getName: (r: DistrictSummaryRow) => r.district,
                  getDrillVal: (r: DistrictSummaryRow) => r.district,
                  footer: (
                    <div className="ax-card__footer" style={footerStyle}>
                      <div className="ula-pagination-left">
                        <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'firm',
                  eyebrow: 'Execution Firms',
                  title: `Firm Wise Summary (${vendorswise.length} Firms)`,
                  subtitle: 'Click any metric to view firm-wise Maharashtra SWP records',
                  firstColHeader: 'Firm',
                  searchVal: vendorTableQuery,
                  onSearch: setVendorTableQuery,
                  searchPlaceholder: 'Search firm…',
                  rowsList: pagedVendors,
                  allRowsList: tableVendors,
                  offset: (vendorCurrentPage - 1) * vendorPageSize,
                  cols: mhFirmCols,
                  exportName: `${safeBase}_Firms_${stamp}`,
                  exportTitle: `${config.title} — Firm Summary`,
                  mode: 'vendor' as const,
                  getKey: (r: VendorSummaryRow) => r.inst_vendor || r.name,
                  getName: (r: VendorSummaryRow) => r.name,
                  getDrillVal: (r: VendorSummaryRow) => r.inst_vendor || r.name,
                  footer: (
                    <div className="ax-card__footer" style={footerStyle}>
                      <div className="ula-pagination-left">
                        <Pagination currentPage={vendorCurrentPage} totalItems={vendorTotalItems} pageSize={vendorPageSize} onPageChange={setVendorPage} onPageSizeChange={setVendorPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'phase',
                  eyebrow: 'Phase Breakdown',
                  title: `Phase Wise Summary (${phasewise.length} Phases)`,
                  subtitle: 'Click any metric to view phase-wise Maharashtra SWP records',
                  firstColHeader: 'Phase',
                  searchVal: phaseTableQuery,
                  onSearch: setPhaseTableQuery,
                  searchPlaceholder: 'Search phase…',
                  rowsList: tablePhases,
                  allRowsList: tablePhases,
                  offset: 0,
                  cols: mhPhaseCols,
                  exportName: `${safeBase}_Phases_${stamp}`,
                  exportTitle: `${config.title} — Phase Summary`,
                  mode: 'phase' as const,
                  getKey: (r: PhaseSummaryRow) => r.phase,
                  getName: (r: PhaseSummaryRow) => `Phase ${r.phase}`,
                  getDrillVal: (r: PhaseSummaryRow) => r.phase,
                  footer: null,
                },
                {
                  key: 'volume',
                  eyebrow: 'Volume Breakdown',
                  title: `Volume Wise Summary (${volumewise.length} Volumes)`,
                  subtitle: 'Click any metric to view volume-wise Maharashtra SWP records',
                  firstColHeader: 'Volume',
                  searchVal: volumeTableQuery,
                  onSearch: setVolumeTableQuery,
                  searchPlaceholder: 'Search volume…',
                  rowsList: tableVolumes,
                  allRowsList: tableVolumes,
                  offset: 0,
                  cols: mhVolumeCols,
                  exportName: `${safeBase}_Volumes_${stamp}`,
                  exportTitle: `${config.title} — Volume Summary`,
                  mode: 'volume' as const,
                  getKey: (r: VolumeSummaryRow) => r.volume,
                  getName: (r: VolumeSummaryRow) => `Volume ${r.volume}`,
                  getDrillVal: (r: VolumeSummaryRow) => r.volume,
                  footer: null,
                },
              ] as const
            ).map((sec) => (
              <section key={sec.key} className="ax-card ax-col--12" role="region" aria-label={sec.title}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">{sec.eyebrow}</span>
                    <h2 className="ax-card__title">{sec.title}</h2>
                    <p className="ax-card__subtitle">{sec.subtitle}</p>
                  </div>
                  <div className="ax-card__actions">
                    <div className="ax-cluster" style={actionsRowStyle}>
                      <SearchInput value={sec.searchVal} onChange={sec.onSearch} placeholder={sec.searchPlaceholder} ariaLabel={sec.searchPlaceholder} />
                      <TableExportToolbar
                        onCopy={() => { void copyToClipboard(sec.allRowsList as any[], sec.cols); }}
                        onExportCSV={() => exportToCSV(sec.allRowsList as any[], sec.cols, sec.exportName)}
                        onExportExcel={() => exportToExcel(sec.allRowsList as any[], sec.cols, sec.exportName)}
                        onExportPDF={() => exportToPDF(sec.allRowsList as any[], sec.cols, sec.exportTitle)}
                      />
                    </div>
                  </div>
                </div>
                <div className="ax-table-wrap">
                  <table className="ax-table ax-table--hover">
                    <thead className="ax-table__head">
                      <tr>
                        <th className="ax-table__th" scope="col">Sr. No.</th>
                        <th className="ax-table__th" scope="col">{sec.firstColHeader}</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Total Site</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">WO Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Material Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Installation Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Inspection Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">Invoice Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">90% Pay Done/Pending</th>
                        <th className="ax-table__th ax-table__th--num" scope="col">10% Pay Done/Pending</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(sec.rowsList as any[]).map((r, idx) => {
                        const drillVal = (sec.getDrillVal as any)(r);
                        const rowName = (sec.getName as any)(r);
                        const btnStyle = (color: string) => ({
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color,
                          fontWeight: 700,
                          cursor: 'pointer',
                        });
                        return (
                          <tr
                            key={(sec.getKey as any)(r) + '-' + idx}
                            className="ax-table__row"
                            onClick={() => openDrillDown('total', `${rowName} — Total Sites`, undefined, sec.mode, drillVal)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td className="ax-table__td ax-num">{sec.offset + idx + 1}</td>
                            <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{rowName}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${rowName} — Total Sites`, undefined, sec.mode, drillVal); }}>{num(r.site_count)}</td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('wo-done', `${rowName} — WO Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.wo_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('wo-pending', `${rowName} — WO Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.wo_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('material-done', `${rowName} — Material Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_CYAN)}>{num(r.material_dispatch)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('material-pending', `${rowName} — Material Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.material_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('installation-done', `${rowName} — Installed`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.inst_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('installation-pending', `${rowName} — Install Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('inspection-done', `${rowName} — Inspection Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_VIOLET)}>{num(r.inspection_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('inspection-pending', `${rowName} — Inspection Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inspection_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('invoice-done', `${rowName} — Invoice Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.invoice_done)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('invoice-pending', `${rowName} — Invoice Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.invoice_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('payment-90-done', `${rowName} — 90% Payment Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_GREEN)}>{num(r.inst_pay80_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('payment-90-pending', `${rowName} — 90% Payment Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pay80_pending)}</button>
                            </td>
                            <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => openDrillDown('payment-10-done', `${rowName} — 10% Payment Done`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_CYAN)}>{num(r.inst_pay20_complete)}</button>
                              {' / '}
                              <button type="button" onClick={() => openDrillDown('payment-10-pending', `${rowName} — 10% Payment Pending`, undefined, sec.mode, drillVal)} style={btnStyle(LIGHT_AMBER)}>{num(r.inst_pay20_pending)}</button>
                            </td>
                          </tr>
                        );
                      })}
                      {sec.rowsList.length === 0 && (
                        <tr>
                          <td className="ax-table__td" colSpan={10} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                            No {sec.firstColHeader.toLowerCase()} records match the search criteria.
                          </td>
                        </tr>
                      )}
                      {sec.rowsList.length > 0 && (
                        <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                          <td className="ax-table__td" colSpan={2}>Total ({sec.allRowsList.length})</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.site_count || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.wo_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.wo_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.material_dispatch || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.material_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inspection_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inspection_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.invoice_done || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.invoice_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay80_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay80_pending || 0), 0))}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay20_complete || 0), 0))} / {num((sec.allRowsList as any[]).reduce((a, r) => a + Number(r.inst_pay20_pending || 0), 0))}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {sec.footer}
              </section>
            ))}
          </>
        ) : isTripuraShl ? (
          <>
            {/* 10A. Tripura District Wise Summary */}
            <section className="ax-card ax-col--12" role="region" aria-label="Tripura district wise summary table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Geographic Breakdown</span>
                  <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
                  <p className="ax-card__subtitle">Status YES/NO, Equipment Mapped, 1st Year Q1 CMC &amp; 90% Payment summary from live TREDA records</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search district…" ariaLabel="Search districts" />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover">
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" scope="col">District</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Total Sites</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Status YES</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Status NO</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Equipment Mapped</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Y1 Q1 CMC Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Y1 Q1 CMC Pend</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pay 90% Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pay 90% Pend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedDistricts.map((d) => (
                      <tr
                        key={d.district}
                        className="ax-table__row"
                        role="button"
                        tabIndex={0}
                        onClick={() => openDrillDown('total', `District: ${d.district}`, d.district)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDrillDown('total', `District: ${d.district}`, d.district); } }}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{d.district}</b></td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', 'Total Sites', d.district); }}>{num(d.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('status-yes', 'Status YES', d.district); }}>{num(d.inst_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('status-no', 'Status NO', d.district); }}>{num(d.inst_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }}>{num(d.material_dispatch)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('y1-cmc-done', 'Y1 Q1 CMC Done', d.district); }}>{num(d.verify_approved)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('y1-cmc-pending', 'Y1 Q1 CMC Pending', d.district); }}>{num(d.verify_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-done', '90% Payment Done', d.district); }}>{num(d.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pay90-pending', '90% Payment Pending', d.district); }}>{num(d.inst_pay80_pending)}</td>
                      </tr>
                    ))}
                    {pagedDistricts.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={9} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No districts match the filter criteria.
                        </td>
                      </tr>
                    )}
                    {pagedDistricts.length > 0 && (
                      <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                        <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({filteredDistricts.length} Districts)</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(srt.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(srt.material_dispatch)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(srt.verify_approved)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.verify_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inst_pay80_pending)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                </div>
              </div>
            </section>

            {/* 10B. District Capacity Wise — Project Details & 5-Year CMC Table */}
            <section className="ax-card ax-col--12" role="region" aria-label="Tripura District Capacity Wise table">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">District Capacity Wise</span>
                  <h2 className="ax-card__title">District Capacity Wise ({tableTripuraRows.length} Records)</h2>
                  <p className="ax-card__subtitle">Project Details &amp; 1st to 5th Year CMC Period records from /tripura/treda/view</p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    <SearchInput value={tripuraTableQuery} onChange={setTripuraTableQuery} placeholder="Search project, district, luminary…" ariaLabel="Search Tripura records" />
                    <TableExportToolbar
                      onCopy={() => { void copyToClipboard(tableTripuraRows, trCapacityCols); }}
                      onExportCSV={() => exportToCSV(tableTripuraRows, trCapacityCols, `${safeBase}_District_Capacity_Wise_${stamp}`)}
                      onExportExcel={() => exportToExcel(tableTripuraRows, trCapacityCols, `${safeBase}_District_Capacity_Wise_${stamp}`)}
                      onExportPDF={() => exportToPDF(tableTripuraRows, trCapacityCols, `${config.title} — District Capacity Wise`)}
                    />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 4600 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th" colSpan={17} style={{ textAlign: 'center', borderBottom: '1px solid var(--ax-border-subtle, #e2e8f0)', background: 'rgba(37, 99, 235, 0.06)' }}>
                        Project Details
                      </th>
                      {['1st Year CMC Period', '2nd Year CMC Period', '3rd Year CMC Period', '4th Year CMC Period', '5th Year CMC Period'].map((yrTitle) => (
                        <th key={yrTitle} className="ax-table__th" colSpan={6} style={{ textAlign: 'center', borderBottom: '1px solid var(--ax-border-subtle, #e2e8f0)', borderLeft: '1px solid var(--ax-border-subtle, #e2e8f0)', background: 'rgba(16, 185, 129, 0.06)' }}>
                          {yrTitle}
                        </th>
                      ))}
                    </tr>
                    <tr>
                      <th className="ax-table__th">Sr. No.</th>
                      <th className="ax-table__th">Department</th>
                      <th className="ax-table__th">Project</th>
                      <th className="ax-table__th">State</th>
                      <th className="ax-table__th">District</th>
                      <th className="ax-table__th">Block</th>
                      <th className="ax-table__th">Latitude</th>
                      <th className="ax-table__th">Longitude</th>
                      <th className="ax-table__th">Location</th>
                      <th className="ax-table__th ax-table__th--num">Quantity</th>
                      <th className="ax-table__th">Status</th>
                      <th className="ax-table__th">Luminary No.</th>
                      <th className="ax-table__th">Panel No.</th>
                      <th className="ax-table__th">Battery No.</th>
                      <th className="ax-table__th">Date of Installation</th>
                      <th className="ax-table__th">Date of Completion</th>
                      <th className="ax-table__th">Project Officer Name</th>
                      {[1, 2, 3, 4, 5].flatMap((yr) => [
                        <th key={`${yr}-q1`} className="ax-table__th">1st Quarter</th>,
                        <th key={`${yr}-q2`} className="ax-table__th">2nd Quarter</th>,
                        <th key={`${yr}-q3`} className="ax-table__th">3rd Quarter</th>,
                        <th key={`${yr}-q4`} className="ax-table__th">4th Quarter</th>,
                        <th key={`${yr}-dv`} className="ax-table__th">Date of Visit</th>,
                        <th key={`${yr}-sd`} className="ax-table__th">CMC Submission Date</th>,
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTripuraRows.map((r, i) => {
                      const ynBadge = (v: unknown) => {
                        const up = String(v ?? '').trim().toUpperCase();
                        if (up === 'YES') return <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>;
                        if (up === 'NO') return <span className="ax-badge ax-badge--soft ax-badge--warning">NO</span>;
                        return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;
                      };
                      return (
                        <tr
                          key={r.id ?? i}
                          className="ax-table__row"
                          onClick={() => navigate(`/main-portal/tripura/shl/add?edit=${encodeURIComponent(String(r.id))}`)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{(tripuraCurrentPage - 1) * tripuraPageSize + i + 1}</td>
                          <td className="ax-table__td">{r.department || '—'}</td>
                          <td className="ax-table__td">{r.project || '—'}</td>
                          <td className="ax-table__td">{String(r.state || 'TRIPURA').toUpperCase()}</td>
                          <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.district || '—'}</td>
                          <td className="ax-table__td">{r.block || '—'}</td>
                          <td className="ax-table__td ax-num">{r.latitude ?? '—'}</td>
                          <td className="ax-table__td ax-num">{r.longitude ?? '—'}</td>
                          <td className="ax-table__td">{r.location || '—'}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{r.qty ?? '—'}</td>
                          <td className="ax-table__td">{ynBadge(r.status)}</td>
                          <td className="ax-table__td ax-num">{r.luminiary_no || '—'}</td>
                          <td className="ax-table__td ax-num">{r.panel_no || '—'}</td>
                          <td className="ax-table__td ax-num">{r.battery_no || '—'}</td>
                          <td className="ax-table__td">{r.installation_date || '—'}</td>
                          <td className="ax-table__td">{r.completion_date || '—'}</td>
                          <td className="ax-table__td">{r.project_officer || '—'}</td>
                          {[1, 2, 3, 4, 5].flatMap((yr) => [
                            <td key={`${yr}-q1`} className="ax-table__td">{ynBadge(r[`y${yr}_1q_cmc`])}</td>,
                            <td key={`${yr}-q2`} className="ax-table__td">{ynBadge(r[`y${yr}_2q_cmc`])}</td>,
                            <td key={`${yr}-q3`} className="ax-table__td">{ynBadge(r[`y${yr}_3q_cmc`])}</td>,
                            <td key={`${yr}-q4`} className="ax-table__td">{ynBadge(r[`y${yr}_4q_cmc`])}</td>,
                            <td key={`${yr}-dv`} className="ax-table__td">{r[`y${yr}_date_of_visit`] || '—'}</td>,
                            <td key={`${yr}-sd`} className="ax-table__td">{r[`y${yr}_cmc_submission_date`] || '—'}</td>,
                          ])}
                        </tr>
                      );
                    })}
                    {pagedTripuraRows.length === 0 && (
                      <tr>
                        <td className="ax-table__td" colSpan={47} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                          No Tripura TREDA records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={tripuraCurrentPage} totalItems={tripuraTotalItems} pageSize={tripuraPageSize} onPageChange={setTripuraPage} onPageSizeChange={setTripuraPageSize} pageSizeOptions={[10, 25, 50, 100]} />
                </div>
              </div>
            </section>
          </>
        ) : isUpSsl ? (
          <section className="ax-card ax-col--12" role="region" aria-label="UP SSL District Breakdown">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">District Breakdown</span>
                <h2 className="ax-card__title">
                  {sslPhaseTab === 'progress' ? 'District Wise Progress' : 'District Wise Pendences'} ({upSslFilteredDistricts.length} Districts)
                </h2>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  <button
                    type="button"
                    className={`ax-btn ax-btn--sm ${sslPhaseTab === 'progress' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                    onClick={() => { setSslPhaseTab('progress'); upSslPag.setPage(1); }}
                  >
                    District Wise Progress
                  </button>
                  <button
                    type="button"
                    className={`ax-btn ax-btn--sm ${sslPhaseTab === 'pendencies' ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                    onClick={() => { setSslPhaseTab('pendencies'); upSslPag.setPage(1); }}
                  >
                    District Wise Pendences
                  </button>
                  <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search district…" ariaLabel="Search district" />
                </div>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th ax-table__th--num">Total Target</th>
                    <th className="ax-table__th ax-table__th--num">Total supply</th>
                    <th className="ax-table__th ax-table__th--num">Total Installed</th>
                    <th className="ax-table__th ax-table__th--num">85% Payment Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC 1st Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC 2nd Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC 3rd Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC 4th Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC 5th Recieved</th>
                    <th className="ax-table__th ax-table__th--num">AMC Visit Done</th>
                  </tr>
                </thead>
                <tbody>
                  {upSslPag.paged.map((r: any, idx: number) => {
                    const isProg = sslPhaseTab === 'progress';
                    return (
                      <tr key={idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{(upSslPag.curPage - 1) * upSslPag.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>{r.district || 'Unknown'}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.site_count)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.supply_done : r.supply_not_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.installation_done : r.installation_not_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.pay_85 : r.pay_not_85)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc1 : r.amc_not_1)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc2 : r.amc_not_2)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc3 : r.amc_not_3)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc4 : r.amc_not_4)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc5 : r.amc_not_5)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(isProg ? r.amc_visit : r.amc_pending)}</td>
                      </tr>
                    );
                  })}
                  {upSslPag.paged.length === 0 && (
                    <tr><td colSpan={12} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>No UP SSL district records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="ax-card__footer" style={footerStyle}>
              <div className="ula-pagination-left">
                <Pagination currentPage={upSslPag.curPage} totalItems={upSslPag.totalItems} pageSize={upSslPag.pageSize} onPageChange={upSslPag.setPage} onPageSizeChange={upSslPag.setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
              </div>
            </div>
          </section>
        ) : isUpKusumB ? (
          <section className="ax-card ax-col--12" role="region" aria-label="UP Kusum B Bifurcation">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Bifurcation</span>
                <h2 className="ax-card__title">
                  {upKusumTab === 'vendor' ? 'Vendor' : upKusumTab === 'district' ? 'District' : 'Phase'} Wise Bifurcation ({upKusumFiltered.length})
                </h2>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  {(['vendor', 'district', 'phase'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`ax-btn ax-btn--sm ${upKusumTab === t ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                      onClick={() => { setUpKusumTab(t); upKusumPag.setPage(1); }}
                    >
                      {t === 'vendor' ? 'Vendor Wise' : t === 'district' ? 'District Wise' : 'Phase Wise'}
                    </button>
                  ))}
                  <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search…" ariaLabel="Search Kusum B" />
                </div>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">{upKusumTab === 'vendor' ? 'Vendor' : upKusumTab === 'district' ? 'District' : 'Phase'}</th>
                    <th className="ax-table__th ax-table__th--num">Total allocation</th>
                    <th className="ax-table__th ax-table__th--num">Material Supplied</th>
                    <th className="ax-table__th ax-table__th--num">Pending Supplied</th>
                    <th className="ax-table__th ax-table__th--num">Total Installed</th>
                    <th className="ax-table__th ax-table__th--num">Pending Installation</th>
                    <th className="ax-table__th ax-table__th--num">Inspection Done</th>
                    <th className="ax-table__th ax-table__th--num">Inspection Pending</th>
                    <th className="ax-table__th ax-table__th--num">40 %Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">40% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">35% Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">35% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">15% Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">15% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">10 %Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">10% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">Data Upload Scada</th>
                    <th className="ax-table__th ax-table__th--num">Data Pending Scada</th>
                  </tr>
                </thead>
                <tbody>
                  {upKusumPag.paged.map((r: any, idx: number) => (
                    <tr key={idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(upKusumPag.curPage - 1) * upKusumPag.pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700 }}>
                        {String(upKusumTab === 'vendor' ? r.vendor_name ?? r.vendor ?? 'NA' : upKusumTab === 'district' ? r.installation_dsitrict ?? r.district ?? 'NA' : r.phase ?? 'NA')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.allocate ?? r.site_count)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_supplied)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.not_supplied)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_installed)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pending_installed)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.inspect_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pending_inspection)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay40)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay40)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay35)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay35)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay15)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay15)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay10)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay10)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.data_upload_scada)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.data_pending_scada)}</td>
                    </tr>
                  ))}
                  {upKusumPag.paged.length === 0 && (
                    <tr><td colSpan={19} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>No UP Kusum B records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="ax-card__footer" style={footerStyle}>
              <div className="ula-pagination-left">
                <Pagination currentPage={upKusumPag.curPage} totalItems={upKusumPag.totalItems} pageSize={upKusumPag.pageSize} onPageChange={upKusumPag.setPage} onPageSizeChange={upKusumPag.setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
              </div>
            </div>
          </section>
        ) : isUpKusumC ? (
          <section className="ax-card ax-col--12" role="region" aria-label="UP Kusum C Bifurcation">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Bifurcation</span>
                <h2 className="ax-card__title">
                  {upKusumTab === 'kc' ? 'Data Bifurcation KC Wise' : `${upKusumTab === 'vendor' ? 'Vendor' : upKusumTab === 'district' ? 'District' : 'Phase'} Wise Bifurcation`} ({upKusumFiltered.length})
                </h2>
              </div>
              <div className="ax-card__actions">
                <div className="ax-cluster" style={actionsRowStyle}>
                  {(['vendor', 'district', 'phase', 'kc'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`ax-btn ax-btn--sm ${upKusumTab === t ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                      onClick={() => { setUpKusumTab(t); upKusumPag.setPage(1); }}
                    >
                      {t === 'vendor' ? 'Vendor Wise' : t === 'district' ? 'District Wise' : t === 'phase' ? 'Phase Wise' : 'KC Wise'}
                    </button>
                  ))}
                  <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search…" ariaLabel="Search Kusum C" />
                </div>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">{upKusumTab === 'vendor' ? 'Vendor' : upKusumTab === 'district' ? 'District' : upKusumTab === 'phase' ? 'Phase' : 'KC Wise'}</th>
                    <th className="ax-table__th ax-table__th--num">Total Sites</th>
                    <th className="ax-table__th ax-table__th--num">Material Supplied</th>
                    <th className="ax-table__th ax-table__th--num">Pending Supplied</th>
                    <th className="ax-table__th ax-table__th--num">Total Installed</th>
                    <th className="ax-table__th ax-table__th--num">Pending Installation</th>
                    <th className="ax-table__th ax-table__th--num">Inspection Done</th>
                    <th className="ax-table__th ax-table__th--num">Inspection Pending</th>
                    {upKusumTab === 'kc' && (
                      <>
                        <th className="ax-table__th ax-table__th--num">Net Metering Slip Done</th>
                        <th className="ax-table__th ax-table__th--num">Net Metering Slip Pending</th>
                        <th className="ax-table__th ax-table__th--num">Sealing Slip Done</th>
                        <th className="ax-table__th ax-table__th--num">Sealing Slip Pending</th>
                      </>
                    )}
                    <th className="ax-table__th ax-table__th--num">BOS Done</th>
                    <th className="ax-table__th ax-table__th--num">BOS Pending</th>
                    <th className="ax-table__th ax-table__th--num">VFD Done</th>
                    <th className="ax-table__th ax-table__th--num">VFD Pending</th>
                    <th className="ax-table__th ax-table__th--num">Inverter Done</th>
                    <th className="ax-table__th ax-table__th--num">Inverter Pending</th>
                    <th className="ax-table__th ax-table__th--num">Structure Done</th>
                    <th className="ax-table__th ax-table__th--num">Structure Pending</th>
                    <th className="ax-table__th ax-table__th--num">70% Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">70% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">15% Payment Done</th>
                    <th className="ax-table__th ax-table__th--num">15% Payment Pending</th>
                    <th className="ax-table__th ax-table__th--num">AMC-1 Done</th>
                    <th className="ax-table__th ax-table__th--num">AMC-1 Pending</th>
                    <th className="ax-table__th ax-table__th--num">AMC-2 Done</th>
                    <th className="ax-table__th ax-table__th--num">AMC-2 Pending</th>
                    <th className="ax-table__th ax-table__th--num">AMC-3 Done</th>
                    <th className="ax-table__th ax-table__th--num">AMC-3 Pending</th>
                    <th className="ax-table__th ax-table__th--num">AMC-4 Done</th>
                    <th className="ax-table__th ax-table__th--num">AMC-4 Pending</th>
                    <th className="ax-table__th ax-table__th--num">AMC-5 Done</th>
                    <th className="ax-table__th ax-table__th--num">AMC-5 Pending</th>
                  </tr>
                </thead>
                <tbody>
                  {upKusumPag.paged.map((r: any, idx: number) => (
                    <tr key={idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(upKusumPag.curPage - 1) * upKusumPag.pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700 }}>
                        {String(upKusumTab === 'vendor' ? r.c_contractor_name ?? 'NA' : upKusumTab === 'district' ? r.f_district || 'NA' : upKusumTab === 'phase' ? r.phase || 'NA' : r.kc_wise || 'NA')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.allocate)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_supplied)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.not_supplied)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_installed)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pending_installed)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.inspect_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pending_inspection)}</td>
                      {upKusumTab === 'kc' && (
                        <>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(r.net_metering_slip_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(r.net_metering_slip_pending)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(r.sealing_slip_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{num(r.sealing_slip_pending)}</td>
                        </>
                      )}
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_bos_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_bos_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.vfd_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.vfd_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_inverter_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_inverter_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_structure_done)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.mt_structure_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay1)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay1)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay2)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay2)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay3)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay3)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay4)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay4)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay5)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay5)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay6)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay6)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.pay7)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(r.notpay7)}</td>
                    </tr>
                  ))}
                  {upKusumPag.paged.length === 0 && (
                    <tr><td colSpan={34} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>No UP Kusum C records found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="ax-card__footer" style={footerStyle}>
              <div className="ula-pagination-left">
                <Pagination currentPage={upKusumPag.curPage} totalItems={upKusumPag.totalItems} pageSize={upKusumPag.pageSize} onPageChange={upKusumPag.setPage} onPageSizeChange={upKusumPag.setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
              </div>
            </div>
          </section>
        ) : isUpResco ? (
          <>
            <section className="ax-card ax-col--12" role="region" aria-label="UP Resco Operations">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Operations Breakdown</span>
                  <h2 className="ax-card__title">
                    {upRescoOpsTab === 'district' ? 'District Wise' : upRescoOpsTab === 'finance' ? 'Finance Wise' : upRescoOpsTab === 'vendor' ? 'Vendor Wise' : 'Phase Wise'} ({upRescoOpsFiltered.length})
                  </h2>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    {(['district', 'finance', 'vendor', 'phase'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`ax-btn ax-btn--sm ${upRescoOpsTab === t ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                        onClick={() => { setUpRescoOpsTab(t); upRescoOpsPag.setPage(1); }}
                      >
                        {t.charAt(0).toUpperCase() + t.slice(1)} Wise
                      </button>
                    ))}
                    <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search…" ariaLabel="Search Resco" />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th">Sr. No.</th>
                      <th className="ax-table__th">{upRescoOpsTab === 'finance' ? 'Finance By' : upRescoOpsTab === 'vendor' ? 'Vendor Name' : upRescoOpsTab === 'phase' ? 'Phase' : 'District'}</th>
                      <th className="ax-table__th ax-table__th--num">Installed</th>
                      <th className="ax-table__th ax-table__th--num">Material Supplied</th>
                      <th className="ax-table__th ax-table__th--num">Material Pending</th>
                      <th className="ax-table__th ax-table__th--num">DOC Submit</th>
                      <th className="ax-table__th ax-table__th--num">DOC Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upRescoOpsPag.paged.map((r: any, idx: number) => (
                      <tr key={idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{(upRescoOpsPag.curPage - 1) * upRescoOpsPag.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>{String(r.finance_by ?? r.district ?? r.vendor_name ?? r.inst_vendor ?? r.phase ?? 'NA')}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.installed)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.doc_submit)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.doc_pending)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={upRescoOpsPag.curPage} totalItems={upRescoOpsPag.totalItems} pageSize={upRescoOpsPag.pageSize} onPageChange={upRescoOpsPag.setPage} onPageSizeChange={upRescoOpsPag.setPageSize} pageSizeOptions={[10, 25, 50]} />
                </div>
              </div>
            </section>

            <section className="ax-card ax-col--12" role="region" aria-label="UP Resco Billing">
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">Billing &amp; Readings</span>
                  <h2 className="ax-card__title">Resco Billing Summary ({upRescoBillingFiltered.length})</h2>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={actionsRowStyle}>
                    {(
                      [
                        { k: 'district_readings', l: 'District Bill Readings' },
                        { k: 'site_readings', l: 'Site Bill Readings' },
                        { k: 'monthly_billing', l: 'Monthly Billing' },
                        { k: 'bank_comparison', l: 'Funding Bank' },
                        { k: 'district_collection', l: 'District Collection' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.k}
                        type="button"
                        className={`ax-btn ax-btn--sm ${upRescoBillingTab === t.k ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                        onClick={() => { setUpRescoBillingTab(t.k); upRescoBillingPag.setPage(1); }}
                      >
                        {t.l}
                      </button>
                    ))}
                    <SearchInput value={vendorTableQuery} onChange={setVendorTableQuery} placeholder="Search billing…" ariaLabel="Search Resco billing" />
                  </div>
                </div>
              </div>
              <div className="ax-table-wrap">
                <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th">Sr. No.</th>
                      <th className="ax-table__th">{upRescoBillingTab === 'site_readings' ? 'Site' : upRescoBillingTab === 'monthly_billing' ? 'Month' : upRescoBillingTab === 'bank_comparison' ? 'Bank' : 'District'}</th>
                      <th className="ax-table__th ax-table__th--num">Installed / Sites</th>
                      <th className="ax-table__th ax-table__th--num">Bills</th>
                      <th className="ax-table__th ax-table__th--num">Readings</th>
                      <th className="ax-table__th ax-table__th--num">Generated</th>
                      <th className="ax-table__th ax-table__th--num">Amount / Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upRescoBillingPag.paged.map((r: any, idx: number) => (
                      <tr key={idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{(upRescoBillingPag.curPage - 1) * upRescoBillingPag.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>{String(r.site_name ?? r.label ?? r.finance_by ?? r.district ?? '—')}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_site ?? r.installed_sites ?? r.sites)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_bills ?? r.bills)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_readings ?? r.readings)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_generated_reading ?? r.generated)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(r.total_reading_amount ?? r.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
                <div className="ula-pagination-left">
                  <Pagination currentPage={upRescoBillingPag.curPage} totalItems={upRescoBillingPag.totalItems} pageSize={upRescoBillingPag.pageSize} onPageChange={upRescoBillingPag.setPage} onPageSizeChange={upRescoBillingPag.setPageSize} pageSizeOptions={[10, 25, 50]} />
                </div>
              </div>
            </section>
          </>
        ) : (
        <>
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
                  <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp ? 'NTP Done' : isArunachalShl || isPunjabSsl || isAssamSwp ? 'WO Done' : 'Assigned'}</th>
                  {isPunjabSsl && <th className="ax-table__th ax-table__th--num" scope="col">WO Pending</th>}
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Material Done' : 'Dispatched'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Material Pending' : 'Mat. Pending'}</th>
                  {isPunjabSsl && (
                    <>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pole Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pole Pending</th>
                    </>
                  )}
                  <th className="ax-table__th ax-table__th--num" scope="col">{isTripuraShl ? 'Status YES' : 'Installed'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isTripuraShl ? 'Status NO' : isPunjabSsl ? 'Install Pending' : 'Pending'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp ? 'Docs Submit' : isArunachalShl || isPunjabSsl ? 'Inspect Done' : isTripuraShl ? 'Y1 CMC Done' : 'Verify Approved'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp ? 'Docs Pending' : isArunachalShl || isPunjabSsl ? 'Inspect Pend' : isTripuraShl ? 'Y1 CMC Pend' : 'Verify Pending'}</th>
                  {!isPunjabSsl && (
                    <>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp || isTripuraShl ? 'Pay 90% Done' : 'Pay 80% Done'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp || isTripuraShl ? 'Pay 90% Pend' : 'Pay 80% Pending'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 10% Done' : 'Pay 20% Done'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 10% Pend' : 'Pay 20% Pending'}</th>
                    </>
                  )}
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
                    {isPunjabSsl && (
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', 'WO Pending', d.district); }}>{num(d.wo_pending)}</td>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? 'material-done' : 'material-dispatch', 'Material Done', d.district); }}>{num(d.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', 'Material Pending', d.district); }}>{num(d.material_pending)}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-done', 'Pole Done', d.district); }}>{num(d.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-pending', 'Pole Pending', d.district); }}>{num(d.inst_pay80_pending)}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(completeStatusKey, 'Installed Sites', d.district); }}>{num(d.inst_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pendingStatusKey, 'Pending Sites', d.district); }}>{num(d.inst_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyApprovedKey, 'Verify / Inspection Done', d.district); }}>{num(d.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyPendingKey, 'Verify / Inspection Pending', d.district); }}>{num(d.verify_pending)}</td>
                    {!isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80DoneKey, 'Pay Settled', d.district); }}>{num(d.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80PendKey, 'Pay Pending', d.district); }}>{num(d.inst_pay80_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20DoneKey, 'Pay 20% / SCADA Done', d.district); }}>{num(d.inst_pay20_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20PendKey, 'Pay 20% / SCADA Pending', d.district); }}>{num(d.inst_pay20_pending)}</td>
                      </>
                    )}
                  </tr>
                ))}
                {pagedDistricts.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={isPunjabSsl ? 12 : 13} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No districts match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedDistricts.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({filteredDistricts.length} Districts)</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(srt.site_count)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)' }}>{num(isPunjabSsl ? srt.wo_status_done : srt.site_assigned)}</td>
                    {isPunjabSsl && <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.wo_status_pending)}</td>}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(srt.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.material_pending)}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(srt.pole_status_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.pole_status_pending)}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(isPunjabSsl ? srt.inspection_done : srt.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(isPunjabSsl ? srt.inspection_pending : srt.verify_pending)}</td>
                    {!isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(srt.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inst_pay80_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(srt.inst_pay20_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(srt.inst_pay20_pending)}</td>
                      </>
                    )}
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
                  {!isPunjabSsl && <th className="ax-table__th ax-table__th--num" scope="col">Today Installed</th>}
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Total Sites' : 'Allocated Sites'}</th>
                  {isPunjabSsl && (
                    <>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">WO Pending</th>
                    </>
                  )}
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Material Done' : 'Dispatched'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Material Pending' : 'Mat. Pending'}</th>
                  {isPunjabSsl && (
                    <>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pole Done</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">Pole Pending</th>
                    </>
                  )}
                  <th className="ax-table__th ax-table__th--num" scope="col">Installed</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isPunjabSsl ? 'Install Pending' : 'Pending'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp ? 'Docs Submit' : isArunachalShl || isPunjabSsl ? 'Inspect Done' : 'Verify Approved'}</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp ? 'Docs Pending' : isArunachalShl || isPunjabSsl ? 'Inspect Pend' : 'Verify Pending'}</th>
                  {!isPunjabSsl && (
                    <>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 90% Done' : 'Pay 80% Done'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 90% Pend' : 'Pay 80% Pending'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 10% Done' : 'Pay 20% Done'}</th>
                      <th className="ax-table__th ax-table__th--num" scope="col">{isKarnatakaSwp || isAssamSwp ? 'Pay 10% Pend' : 'Pay 20% Pending'}</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {pagedVendors.map((v) => {
                  const vendorVal = String(v.inst_vendor || v.name);
                  const matDoneKey = isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? 'material-done' : 'material-dispatch';
                  return (
                  <tr
                    key={String(v.inst_vendor)}
                    className="ax-table__row"
                    role="button"
                    tabIndex={0}
                    onClick={() => openDrillDown(completeStatusKey, `Vendor: ${v.name}`, undefined, 'vendor', vendorVal)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openDrillDown(completeStatusKey, `Vendor: ${v.name}`, undefined, 'vendor', vendorVal);
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}><b>{v.name}</b></td>
                    {!isPunjabSsl && <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK, fontWeight: 600 }}>{num(v.today_install)}</td>}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Vendor: ${v.name} — Total`, undefined, 'vendor', vendorVal); }}>{num(v.site_count)}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-done', `Vendor: ${v.name} — WO Done`, undefined, 'vendor', vendorVal); }}>{num(v.wo_done)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', `Vendor: ${v.name} — WO Pending`, undefined, 'vendor', vendorVal); }}>{num(v.wo_pending)}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(matDoneKey, `Vendor: ${v.name} — Material Done`, undefined, 'vendor', vendorVal); }}>{num(v.material_dispatch)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', `Vendor: ${v.name} — Material Pending`, undefined, 'vendor', vendorVal); }}>{num(v.material_pending)}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-done', `Vendor: ${v.name} — Pole Done`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-pending', `Vendor: ${v.name} — Pole Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_pending)}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(completeStatusKey, `Vendor: ${v.name} — Installed`, undefined, 'vendor', vendorVal); }}>{num(v.inst_complete)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pendingStatusKey, `Vendor: ${v.name} — Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyApprovedKey, `Vendor: ${v.name} — Verified`, undefined, 'vendor', vendorVal); }}>{num(v.verify_approved)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyPendingKey, `Vendor: ${v.name} — Verify Pending`, undefined, 'vendor', vendorVal); }}>{num(v.verify_pending)}</td>
                    {!isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80DoneKey, `Vendor: ${v.name} — Pay Done`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80PendKey, `Vendor: ${v.name} — Pay Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay80_pending)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20DoneKey, `Vendor: ${v.name} — Final Pay Done`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay20_complete)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay20PendKey, `Vendor: ${v.name} — Final Pay Pending`, undefined, 'vendor', vendorVal); }}>{num(v.inst_pay20_pending)}</td>
                      </>
                    )}
                  </tr>
                  );
                })}
                {pagedVendors.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={isPunjabSsl ? 12 : 13} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No vendors match the search criteria.
                    </td>
                  </tr>
                )}
                {pagedVendors.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({vendorswise.length} Vendors)</td>
                    {!isPunjabSsl && <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_PINK }}>{num(totalTodayInstall)}</td>}
                    <td className="ax-table__td ax-table__td--num ax-num">{num(vendorswise.reduce((a, v) => a + v.site_count, 0))}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)' }}>{num(vendorswise.reduce((a, v) => a + v.wo_done, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.wo_pending, 0))}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(vendorswise.reduce((a, v) => a + v.material_dispatch, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.material_pending, 0))}</td>
                    {isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_pending, 0))}</td>
                      </>
                    )}
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(vendorswise.reduce((a, v) => a + v.inst_complete, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pending, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN }}>{num(vendorswise.reduce((a, v) => a + v.verify_approved, 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.verify_pending, 0))}</td>
                    {!isPunjabSsl && (
                      <>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay80_pending, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay20_complete, 0))}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER }}>{num(vendorswise.reduce((a, v) => a + v.inst_pay20_pending, 0))}</td>
                      </>
                    )}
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
                    {isPunjabSsl && (
                      <>
                        <th className="ax-table__th ax-table__th--num">WO Done</th>
                        <th className="ax-table__th ax-table__th--num">WO Pending</th>
                      </>
                    )}
                    <th className="ax-table__th ax-table__th--num">Material Done</th>
                    <th className="ax-table__th ax-table__th--num">Material Pending</th>
                    {isPunjabSsl && (
                      <>
                        <th className="ax-table__th ax-table__th--num">Pole Done</th>
                        <th className="ax-table__th ax-table__th--num">Pole Pending</th>
                      </>
                    )}
                    <th className="ax-table__th ax-table__th--num">Installed</th>
                    <th className="ax-table__th ax-table__th--num">{isPunjabSsl ? 'Install Pending' : 'Pending'}</th>
                    <th className="ax-table__th ax-table__th--num">{isPunjabSsl ? 'Inspect Done' : 'Verified / JCR'}</th>
                    {isPunjabSsl && <th className="ax-table__th ax-table__th--num">Inspect Pending</th>}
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
                      {isPunjabSsl && (
                        <>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: 'var(--asw-primary)', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-done', `Phase ${p.phase} — WO Done`, undefined, 'phase', p.phase); }}>{num(p.wo_done)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('wo-pending', `Phase ${p.phase} — WO Pending`, undefined, 'phase', p.phase); }}>{num(p.wo_pending)}</td>
                        </>
                      )}
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp ? 'material-done' : 'material-dispatch', `Phase ${p.phase} — Material Done`, undefined, 'phase', p.phase); }}>{num(p.material_dispatch)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', `Phase ${p.phase} — Material Pending`, undefined, 'phase', p.phase); }}>{num(p.material_pending)}</td>
                      {isPunjabSsl && (
                        <>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-done', `Phase ${p.phase} — Pole Done`, undefined, 'phase', p.phase); }}>{num(p.inst_pay80_complete)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('pole-pending', `Phase ${p.phase} — Pole Pending`, undefined, 'phase', p.phase); }}>{num(p.inst_pay80_pending)}</td>
                        </>
                      )}
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(completeStatusKey, `Phase ${p.phase} — Installed`, undefined, 'phase', p.phase); }}>{num(p.inst_complete)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pendingStatusKey, `Phase ${p.phase} — Pending`, undefined, 'phase', p.phase); }}>{num(p.inst_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyApprovedKey, `Phase ${p.phase} — Verified`, undefined, 'phase', p.phase); }}>{num(p.verify_approved)}</td>
                      {isPunjabSsl && (
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyPendingKey, `Phase ${p.phase} — Inspect Pending`, undefined, 'phase', p.phase); }}>{num(p.verify_pending)}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        </>
        )}

        {/* 13. Lot-Wise Breakdown Table (for non-Karnataka portals returning lotwise) */}
        {!isKarnatakaSwp && lotwise.length > 0 && (
          <section className="ax-card ax-col--12" role="region" aria-label="Lot wise summary table">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Lot Analytics</span>
                <h2 className="ax-card__title">Lot-Wise Breakdown ({lotwise.length} Lots)</h2>
                <p className="ax-card__subtitle">Click any lot row or count to view lotwise SWP records</p>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover">
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Lot</th>
                    <th className="ax-table__th ax-table__th--num">Total Sites</th>
                    <th className="ax-table__th ax-table__th--num">Material Done</th>
                    <th className="ax-table__th ax-table__th--num">Material Pending</th>
                    <th className="ax-table__th ax-table__th--num">Installed</th>
                    <th className="ax-table__th ax-table__th--num">Pending</th>
                    <th className="ax-table__th ax-table__th--num">Docs Submitted</th>
                    <th className="ax-table__th ax-table__th--num">Pay 90% Done</th>
                  </tr>
                </thead>
                <tbody>
                  {lotwise.map((l) => (
                    <tr
                      key={l.lot}
                      className="ax-table__row"
                      role="button"
                      tabIndex={0}
                      onClick={() => openDrillDown(completeStatusKey, `Lot ${l.lot}`, undefined, 'lot', l.lot)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>Lot {l.lot}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('total', `Lot ${l.lot}`, undefined, 'lot', l.lot); }}>{num(l.site_count)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_CYAN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-done', `Lot ${l.lot} — Material Done`, undefined, 'lot', l.lot); }}>{num(l.material_dispatch)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('material-pending', `Lot ${l.lot} — Material Pending`, undefined, 'lot', l.lot); }}>{num(l.material_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(completeStatusKey, `Lot ${l.lot} — Installed`, undefined, 'lot', l.lot); }}>{num(l.inst_complete)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_AMBER, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pendingStatusKey, `Lot ${l.lot} — Pending`, undefined, 'lot', l.lot); }}>{num(l.inst_pending)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_VIOLET, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(verifyApprovedKey, `Lot ${l.lot} — Docs Submitted`, undefined, 'lot', l.lot); }}>{num(l.verify_approved)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown(pay80DoneKey, `Lot ${l.lot} — Pay 90% Done`, undefined, 'lot', l.lot); }}>{num(l.inst_pay80_complete)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default MainPortalDashboardTemplate;
