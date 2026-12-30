import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { DashboardSkeleton } from '../../../../common';
import { mainPortalService } from '../mainPortalService';
import type { MainPortalModuleConfig, MainPortalRecord } from '../mainPortalTypes';
import { DashboardTableSection } from './DashboardTableSection';
import { buildStateTableSections } from './stateTableSections';
import { TABLE_CARD_CSS } from '../mainPortalUi';

const ApexChart = lazy(() =>
  import('../../../charts/ApexChart').then((m) => ({ default: m.ApexChart }))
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
    flex-wrap: wrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: wrap;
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
    flex: 0 0 auto;
    min-width: 0;
    flex-wrap: wrap;
    gap: 6px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 10px !important;
    min-width: max-content;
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
    .solar-erp-page .asw-filter-item {
      width: 100%;
      flex-direction: column;
      align-items: flex-start;
    }
    .solar-erp-page .asw-filter-item select {
      width: 100%;
    }
  }

  ${TABLE_CARD_CSS}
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

const labelStyle = { fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', fontWeight: 500 } as const;

function pickKpiIcon(key: string, label: string): ReactNode {
  const s = `${key} ${label}`.toLowerCase();
  if (/total|site|allocate|target|jk_count/.test(s)) return I_PIN;
  if (/supply|dispatch|material/.test(s)) return /pending|not/.test(s) ? I_PACKAGE : I_TRUCK;
  if (/install|complete/.test(s)) return /pending|not/.test(s) ? I_CLOCK : I_DONE;
  if (/pay|bill|amount|paid|outstanding/.test(s)) return /pending|not|due|outstanding/.test(s) ? I_CLOCK : I_CREDIT;
  if (/inspect|breda|verify|feasible|reject/.test(s)) return /reject/.test(s) ? I_X : /pending|not/.test(s) ? I_CLOCK : I_SHIELD;
  if (/scada|meter|rms|voltage|power|light/.test(s)) return /pending|not/.test(s) ? I_CLOCK : I_BOLT;
  if (/doc|jcr|file|survey|wo|invoice/.test(s)) return /pending|not/.test(s) ? I_CLOCK : I_DOC;
  if (/amc|cmc/.test(s)) return /pending|not/.test(s) ? I_CLOCK : I_AWARD;
  if (/pending|not|await/.test(s)) return I_CLOCK;
  return I_AWARD;
}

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
  const siteCount = Number(d.site_count ?? d.total ?? d.total_site ?? d.light_count ?? d.allocate ?? d.jk_count ?? 0);
  const totalAssigned = Number(
    d.total_assigned ?? d.wo_status_done ?? d.wo_done ?? d.ntp_done ?? d.assigned ?? 0
  );
  const surveyDone = Number(d.survey_done ?? 0);
  const woDone = Number(d.wo_done ?? d.wo_status_done ?? d.total_assigned ?? 0);
  const feasibleYes = Number(d.feasible_yes ?? 0);
  const feasibleNo = Number(d.feasible_no ?? d.site_reject ?? d.site_cancel ?? 0);
  const instComplete = Number(d.count_install ?? d.inst_complete ?? d.installation_done ?? d.total_installed ?? d.total_install ?? d.installed ?? d.complete ?? d.inst_status ?? 0);
  const materialDone = Number(d.count_material_dispatch ?? d.material_dispatch ?? d.material_status_done ?? d.material_done ?? d.material_supplied ?? d.material_supply ?? d.supply_done ?? d.material_status ?? 0);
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
  const dashConfig = config.dashboard;
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      const mainEl = document.querySelector('.ax-main, main');
      if (mainEl && typeof (mainEl as HTMLElement).scrollTo === 'function') {
        (mainEl as HTMLElement).scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    }
  }, [config.key]);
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
  const [selectedBank, setSelectedBank] = useState<string>('all');
  const [selectedReadingYear, setSelectedReadingYear] = useState<string>('2026');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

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
  const isJammuSrt = config.key === 'jammu.dashboard.srt';
  const isJammuSrt70mw = config.key === 'jammu.dashboard.srt70mw';
  const isJammuSwp = config.key === 'jammu.dashboard.swp';
  const isJammuSsl = config.key === 'jammu.dashboard.ssl';
  const isJammuResco = config.key === 'jammu.dashboard.resco';
  const completeStatusKey =
    isGoaSrt || isBiharUla
      ? 'install'
      : isBiharSrt || isJammuSwp || isJammuResco
      ? 'installed'
      : isHimachal || isBiharSsl || isJammuSrt || isJammuSrt70mw || isJammuSsl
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
      : isHimachal || isBiharSsl || isJammuSrt
      ? 'installation-not-done'
      : isPunjabSsl || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp || isJammuSrt70mw || isJammuSsl
      ? 'installation-pending'
      : isAssamSwp || isJammuSwp || isJammuResco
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
      : isHimachal || isPunjabSsl || isArunachalShl || isMaharashtraSwp || isJammuSwp || isJammuSsl
      ? 'inspection-done'
      : isJammuSrt
      ? 'site-inspection-done'
      : isJammuSrt70mw
      ? 'meter-done'
      : isAssamSwp
      ? 'jcr-done'
      : isKarnatakaSwp || isJammuResco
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
      : isHimachal || isJammuSwp || isJammuSsl
      ? 'inspection-not-done'
      : isJammuSrt
      ? 'site-inspection-not-done'
      : isPunjabSsl || isArunachalShl || isMaharashtraSwp
      ? 'inspection-pending'
      : isAssamSwp
      ? 'jcr-pending'
      : isKarnatakaSwp || isJammuResco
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
    if (endpoint && (selectedVolume !== 'all' || (Boolean(dashConfig) && !dashConfig?.skipVolumeParam))) {
      const volParam = isMaharashtraSwp ? 'volume[]' : 'volume';
      endpoint += `${endpoint.includes('?') ? '&' : '?'}${volParam}=${encodeURIComponent(selectedVolume)}`;
    }
    if (endpoint && dashConfig?.extraFilters?.includes('bank') && selectedBank !== 'all') {
      endpoint += `${endpoint.includes('?') ? '&' : '?'}bank=${encodeURIComponent(selectedBank)}`;
    }
    if (endpoint && dashConfig?.extraFilters?.includes('year') && selectedReadingYear) {
      endpoint += `${endpoint.includes('?') ? '&' : '?'}reading_year=${encodeURIComponent(selectedReadingYear)}`;
    }
    const res = await mainPortalService.fetchDashboard(endpoint);
    let listRows = res.rows;
    const hasDashboardBreakdown =
      res.apiConnected &&
      (listRows.length > 0 ||
        Boolean(dashConfig) ||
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
  }, [config.apis.dashboard, config.apis.list, selectedVolume, selectedBank, selectedReadingYear, isMaharashtraSwp, dashConfig]);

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

  const openDrillDown = (
    statusKey: string,
    label?: string,
    district?: string,
    drillMode?: 'district' | 'block' | 'vendor' | 'phase' | 'lot' | 'division' | 'volume' | 'project' | 'wono',
    drillValue?: string
  ) => {
    const baseDashboardRoute = config.route?.startsWith('/main-portal/') ? config.route.replace(/\/+$/, '') : '';
    const targetRoute = baseDashboardRoute ? `${baseDashboardRoute}/status-view` : config.viewRoute || config.quickLinks?.[0]?.to;
    if (targetRoute) {
      const params = new URLSearchParams();
      params.set(
        'status',
        dashConfig || isPunjabSsl || isAssamSwp || isArunachalShl || isKarnatakaSwp || isMaharashtraSwp || isTripuraShl || isGoaSrt || isHimachal || isBiharSrt || isBiharSsl || isBiharUla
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
    if (
      rawPayload?.vendorNames &&
      typeof rawPayload.vendorNames === 'object' &&
      !Array.isArray(rawPayload.vendorNames)
    ) {
      Object.entries(rawPayload.vendorNames).forEach(([id, name]) => {
        if (id && name) map.set(String(id), String(name));
      });
    }
    (rawPayload?.vendors || []).forEach((v: any) => {
      const id = v.inst_vendor !== undefined && v.inst_vendor !== null ? String(v.inst_vendor) : String(v.vendor ?? v.id ?? '');
      if (id && v.name) map.set(id, String(v.name));
    });
    return map;
  }, [rawPayload?.vendorNames, rawPayload?.vendors]);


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
        district: d.district || d.division_name || d.installation_dsitrict || d.f_district || 'Unknown',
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
      : (isGoaSrt || isBiharSrt || isBiharSsl || isBiharUla || isJammuSrt70mw) && Array.isArray(rawPayload?.vendors)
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
      : config.key === 'kashmir.dashboard.srt70mw'
      ? ['1', '2', '3', '4', '5']
      : [];
    return [...new Set(rawVol.map((v: any) => String(v)))].sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b);
    });
  }, [rawPayload?.volumes, rawPayload?.vol, rawPayload?.volumewise, isMaharashtraSwp, config.key]);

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

  const dashMerged = useMemo<Record<string, any>>(
    () => ({
      ...(rawPayload && typeof rawPayload === 'object' ? rawPayload : {}),
      ...(rawPayload?.summary && typeof rawPayload.summary === 'object' ? rawPayload.summary : {}),
      ...(rawPayload?.query && typeof rawPayload.query === 'object' ? rawPayload.query : {}),
      ...(rawPayload?.total_bar && typeof rawPayload.total_bar === 'object' ? rawPayload.total_bar : {}),
    }),
    [rawPayload]
  );

  const banks = useMemo<string[]>(() => {
    const raw = Array.isArray(rawPayload?.banks) ? rawPayload.banks : [];
    return raw.map((b: unknown) => String(b ?? '').trim()).filter(Boolean);
  }, [rawPayload?.banks]);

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
        s.verify_pending ?? s.site_inspection_not_done ?? s.inspection_pending ?? s.inspection_not_done ?? s.jcr_pending ?? s.doc_pending ?? (isTripuraShl ? verifyPendFromDistricts : 0)
      ),
      verify_approved: Number(
        s.verify_approved ?? s.site_inspection_done ?? s.inspection_done ?? s.jcr_done ?? s.doc_submit ?? (isTripuraShl ? verifyDoneFromDistricts : 0)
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
      apeda_billed: Number(
        s.apeda_billed ??
          s.total_billed ??
          rawPayload?.apeda_billed ??
          rawPayload?.billingTotals?.billed ??
          rawPayload?.billingTotals?.total_cost ??
          rawPayload?.apeda?.total_billed ??
          0
      ),
      apeda_invoices: Number(
        s.apeda_invoices ??
          s.total_invoices ??
          rawPayload?.apeda_invoices ??
          rawPayload?.billingTotals?.bills ??
          rawPayload?.apeda?.invoices_count ??
          0
      ),
      apeda_lights: Number(
        s.apeda_lights ??
          s.billed_lights ??
          s.billed_sets ??
          rawPayload?.apeda_lights ??
          rawPayload?.billingTotals?.qty ??
          rawPayload?.billingTotals?.allotted ??
          rawPayload?.apeda?.billed_sets ??
          0
      ),
      apeda_received: Number(
        s.apeda_received ??
          s.actual_received ??
          rawPayload?.apeda_received ??
          rawPayload?.billingTotals?.received ??
          rawPayload?.apeda?.actual_received ??
          0
      ),
      apeda_short: Number(
        s.apeda_short ??
          s.short_payment ??
          rawPayload?.apeda_short ??
          rawPayload?.billingTotals?.shortage ??
          rawPayload?.apeda?.short_payment ??
          0
      ),
      vendor_paid: Number(
        s.vendor_paid ??
          s.total_vendor_paid ??
          rawPayload?.vendor_paid ??
          rawPayload?.vendorTotals?.paid ??
          rawPayload?.vendor_payment?.paid ??
          0
      ),
      vendor_net_payable: Number(
        s.vendor_net_payable ??
          s.net_payable ??
          rawPayload?.vendor_net_payable ??
          rawPayload?.vendorTotals?.net ??
          rawPayload?.vendor_payment?.net_payable ??
          0
      ),
      vendor_due: Number(
        s.vendor_due ??
          s.vendor_balance ??
          rawPayload?.vendor_due ??
          rawPayload?.vendorTotals?.due ??
          rawPayload?.vendor_payment?.due ??
          0
      ),
      vendor_tds: Number(
        s.vendor_tds ??
          s.tds_amount ??
          s.tds ??
          rawPayload?.vendor_tds ??
          rawPayload?.vendorTotals?.tds ??
          rawPayload?.vendor_payment?.tds ??
          0
      ),
    };
  }, [districtwise, rawPayload, isTripuraShl, rows]);

  const srt = useMemo(() => {
    if ((selectedDistrict === 'All' && selectedStatus === 'All') || (Boolean(dashConfig) && districtwise.length === 0)) {
      if (dashConfig) {
        const cfgTotal = dashConfig.totalKey ? Number(dashMerged[dashConfig.totalKey] ?? rawSummary.site_count) : rawSummary.site_count;
        const cfgDone = dashConfig.doneKey ? Number(dashMerged[dashConfig.doneKey] ?? rawSummary.complete) : rawSummary.complete;
        const cfgPending = dashConfig.pendingKey
          ? Number(dashMerged[dashConfig.pendingKey] ?? Math.max(0, cfgTotal - cfgDone))
          : rawSummary.pending;
        return {
          ...rawSummary,
          site_count: Number.isFinite(cfgTotal) ? cfgTotal : rawSummary.site_count,
          complete: Number.isFinite(cfgDone) ? cfgDone : rawSummary.complete,
          pending: Number.isFinite(cfgPending) ? cfgPending : rawSummary.pending,
        };
      }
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
  }, [rawSummary, filteredDistricts, selectedDistrict, selectedStatus, dashConfig, dashMerged]);

  const filtersActive =
    selectedDistrict !== 'All' ||
    selectedStatus !== 'All' ||
    selectedVolume !== 'all' ||
    selectedBank !== 'all';

  const pctComplete = pctOf(srt.complete, srt.site_count);
  const pctPending = pctOf(srt.pending, srt.site_count);
  const pctAssigned = pctOf(srt.site_assigned, srt.site_count);
  const pctMaterialDispatch = pctOf(srt.material_dispatch, srt.site_count);
  const pctVerified = pctOf(srt.verify_approved, srt.complete || 1);
  const pctPay80 = pctOf(srt.inst_pay80_complete, srt.complete || 1);
  const pctPay20 = pctOf(srt.inst_pay20_complete, srt.complete || 1);

  const milestones = dashConfig?.milestones?.length
    ? dashConfig.milestones.map((m) => ({
        label: m.label,
        v: m.getValue(rawPayload, dashMerged),
        of: m.getTotal(rawPayload, dashMerged) || 1,
        color: m.color,
        statusKey: m.statusKey,
      }))
    : dashConfig
    ? [
        { label: '1. Total Sites / Target', v: srt.site_count, of: srt.site_count || 1, color: LIGHT_BLUE },
        { label: '2. Installation Complete', v: srt.complete, of: srt.site_count || 1, color: LIGHT_GREEN, statusKey: dashConfig.kpis.find((k) => k.key === dashConfig.doneKey)?.statusKey },
        ...dashConfig.kpis
          .filter((k) => k.key !== dashConfig.totalKey && k.key !== dashConfig.doneKey && !/pending|not|reject|due|outstanding/i.test(`${k.key} ${k.label}`))
          .slice(0, 5)
          .map((k, idx) => {
            const rawV = Number(String(k.getValue(rawPayload, dashMerged)).replace(/[^0-9.-]/g, '')) || 0;
            const colors = [LIGHT_CYAN, LIGHT_VIOLET, LIGHT_AMBER, LIGHT_PINK, LIGHT_GREEN];
            return {
              label: `${idx + 3}. ${k.label}`,
              v: rawV,
              of: srt.site_count || 1,
              color: colors[idx % colors.length],
              statusKey: k.statusKey,
            };
          }),
      ]
    : isMaharashtraSwp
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

  const tripuraFilteredRows = useMemo(() => {
    if (!isTripuraShl) return [];
    return rows.filter((r) => {
      const distOk = selectedDistrict === 'All' || String(r.district || '').trim().toLowerCase() === selectedDistrict.toLowerCase();
      let stOk = true;
      if (selectedStatus === 'Complete') stOk = String(r.status ?? '').toUpperCase() === 'YES';
      else if (selectedStatus === 'Pending') stOk = String(r.status ?? '').toUpperCase() !== 'YES';
      else if (selectedStatus === 'VerifyApproved') stOk = String(r.y1_1q_cmc ?? '').toUpperCase() === 'YES';
      else if (selectedStatus === 'VerifyPending') stOk = String(r.y1_1q_cmc ?? '').toUpperCase() !== 'YES';
      else if (selectedStatus === 'Pay80Complete') stOk = String(r.pay_90 ?? '').toUpperCase() === 'YES';
      return distOk && stOk;
    });
  }, [isTripuraShl, rows, selectedDistrict, selectedStatus]);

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

  const stamp = new Date().toISOString().slice(0, 10);
  const safeBase = config.key.replace(/[^a-z0-9]+/gi, '_');

  const tablePayload = useMemo(
    () => ({
      ...rawPayload,
      __districts: filteredDistricts,
      __blocks: blockwise,
      __vendors: vendorswise,
      __phases: phasewise,
      __lots: lotwise,
      __volumes: volumewise,
      __tripuraRows: tripuraFilteredRows,
    }),
    [rawPayload, filteredDistricts, blockwise, vendorswise, phasewise, lotwise, volumewise, tripuraFilteredRows]
  );

  const stateTableSections = useMemo(
    () =>
      buildStateTableSections({
        configKey: config.key,
        stateLabel: config.stateLabel,
        totalTodayInstall,
        srt,
        hasPhases: phasewise.length > 0,
        hasLots: !isKarnatakaSwp && lotwise.length > 0,
        completeStatusKey,
        pendingStatusKey,
        verifyApprovedKey,
        verifyPendingKey,
        pay80DoneKey,
        pay80PendKey,
        pay20DoneKey,
        pay20PendKey,
        onNavigate: navigate,
      }),
    [
      config.key,
      config.stateLabel,
      totalTodayInstall,
      srt,
      phasewise.length,
      isKarnatakaSwp,
      lotwise.length,
      completeStatusKey,
      pendingStatusKey,
      verifyApprovedKey,
      verifyPendingKey,
      pay80DoneKey,
      pay80PendKey,
      pay20DoneKey,
      pay20PendKey,
      navigate,
    ]
  );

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

              {dashConfig?.extraFilters?.includes('bank') && banks.length > 0 && (
                <div className="ax-cluster asw-filter-item">
                  <label htmlFor={`${config.key}-bank`} style={labelStyle}>Bank:</label>
                  <select
                    id={`${config.key}-bank`}
                    className="ax-input ax-input--sm"
                    style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px', width: 130 }}
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                  >
                    <option value="all">All Banks</option>
                    {banks.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              )}

              {dashConfig?.extraFilters?.includes('year') && (
                <div className="ax-cluster asw-filter-item">
                  <label htmlFor={`${config.key}-year`} style={labelStyle}>Year:</label>
                  <select
                    id={`${config.key}-year`}
                    className="ax-input ax-input--sm"
                    style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px', width: 110 }}
                    value={selectedReadingYear}
                    onChange={(e) => setSelectedReadingYear(e.target.value)}
                  >
                    {['2026', '2025', '2024', '2023', '2022'].map((y) => (
                      <option key={y} value={y}>Year {y}</option>
                    ))}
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
                  onClick={() => { setSelectedVolume('all'); setSelectedBank('all'); setSelectedDistrict('All'); setSelectedStatus('All'); }}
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
          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'nowrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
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
                {dashConfig?.notice ? (
                  dashConfig.notice(rawPayload, dashMerged)
                ) : isSrtWithMetrics || isBiharUla ? (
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
        {dashConfig?.kpis?.length ? (
          <>
            {dashConfig.kpis.map((k, idx) => (
              <KpiCard
                key={k.key}
                icon={pickKpiIcon(k.key, k.label)}
                tone={k.tone || 'accent'}
                label={k.label}
                value={k.getValue(rawPayload, dashMerged)}
                unit={k.unit}
                sub={k.getSub ? k.getSub(rawPayload, dashMerged) : ''}
                badge={k.getBadge ? k.getBadge(rawPayload, dashMerged) : undefined}
                spark={idx === 0 ? siteSpark : k.key === dashConfig.doneKey ? completeSpark : undefined}
                onClick={
                  k.statusKey
                    ? () => openDrillDown(k.statusKey!, k.label)
                    : k.route
                    ? () => navigate(k.route!)
                    : undefined
                }
              />
            ))}
          </>
        ) : isMaharashtraSwp ? (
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
        ) : isJammuSrt ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)} unit="Sites" sub="Total Jammu SRT sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total Jammu SRT Sites')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installation Done" value={num(dashMerged.installation_done)} unit="Sites" sub="Installations completed" badge={`${pctOf(dashMerged.installation_done, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Installation Pending" value={num(dashMerged.installation_not_done)} unit="Sites" sub="Installations pending" onClick={() => openDrillDown('installation-not-done', 'Installation Pending')} />
            <KpiCard icon={I_DOC} tone="cyan" label="HOC Submitted" value={num(dashMerged.hoc_submit)} unit="Sites" sub="Handover certificate submitted" badge={`${pctOf(dashMerged.hoc_submit, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('hoc-submit', 'HOC Submitted')} />
            <KpiCard icon={I_X} tone="amber" label="HOC Pending" value={num(dashMerged.hoc_not_submit)} unit="Sites" sub="HOC submission pending" onClick={() => openDrillDown('hoc-not-submit', 'HOC Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Site Inspection Done" value={num(dashMerged.site_inspection_done)} unit="Sites" sub="Site inspections completed" badge={`${pctOf(dashMerged.site_inspection_done, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('site-inspection-done', 'Site Inspection Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Site Inspection Pending" value={num(dashMerged.site_inspection_not_done)} unit="Sites" sub="Site inspections pending" onClick={() => openDrillDown('site-inspection-not-done', 'Site Inspection Pending')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Beneficiary Share Done" value={num(dashMerged.beneficery_share_done)} unit="Sites" sub="Beneficiary share received" badge={`${pctOf(dashMerged.beneficery_share_done, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('beneficery-share-done', 'Beneficiary Share Done')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Beneficiary Share Pending" value={num(dashMerged.beneficery_share_pending)} unit="Sites" sub="Beneficiary share pending" onClick={() => openDrillDown('beneficery-share-pending', 'Beneficiary Share Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="UT Share Done" value={num(dashMerged.ut_share_done)} unit="Sites" sub="UT share payment received" badge={`${pctOf(dashMerged.ut_share_done, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('ut-share-done', 'UT Share Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="UT Share Pending" value={num(dashMerged.ut_share_pending)} unit="Sites" sub="UT share payment pending" onClick={() => openDrillDown('ut-share-pending', 'UT Share Pending')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="MNRE Share Done" value={num(dashMerged.mnre_share_done)} unit="Sites" sub="MNRE share payment received" badge={`${pctOf(dashMerged.mnre_share_done, dashMerged.total_count ?? dashMerged.total_site ?? srt.site_count)}%`} onClick={() => openDrillDown('mnre-share-done', 'MNRE Share Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="MNRE Share Pending" value={num(dashMerged.mnre_share_pending)} unit="Sites" sub="MNRE share payment pending" onClick={() => openDrillDown('mnre-share-pending', 'MNRE Share Pending')} />
          </>
        ) : isJammuSrt70mw ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(dashMerged.site_count ?? srt.site_count)} unit="Sites" sub="Total 70MW SRT sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total 70MW SRT Sites')} />
            <KpiCard icon={I_BOLT} tone="cyan" label="Total Capacity" value={num(dashMerged.sanction_load)} unit="kW" sub="Total sanctioned load" onClick={() => openDrillDown('total', 'Total Sanctioned Capacity')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Survey Done" value={num(dashMerged.survey_done)} unit="Sites" sub="Site survey completed" badge={`${pctOf(dashMerged.survey_done, dashMerged.site_count ?? srt.site_count)}%`} onClick={() => openDrillDown('survey-done', 'Survey Done')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Survey Pending" value={num(dashMerged.survey_pending)} unit="Sites" sub="Site survey pending" onClick={() => openDrillDown('survey-pending', 'Survey Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Active Sites" value={num(dashMerged.site_not_cancel)} unit="Sites" sub={`${num(dashMerged.not_cancel_load)} kW active`} badge={`${pctOf(dashMerged.site_not_cancel, dashMerged.site_count ?? srt.site_count)}%`} onClick={() => openDrillDown('not-cancel-site', 'Active Sites')} />
            <KpiCard icon={I_X} tone="red" label="Cancelled Sites" value={num(dashMerged.site_cancel)} unit="Sites" sub={`${num(dashMerged.cancel_load)} kW cancelled`} onClick={() => openDrillDown('cancel-site', 'Cancelled Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Dispatched" value={num(dashMerged.material_dispatch)} unit="Sites" sub={`${num(dashMerged.material_i_date)} kW dispatched`} badge={`${pctOf(dashMerged.material_dispatch, dashMerged.site_not_cancel ?? dashMerged.site_count)}%`} onClick={() => openDrillDown('material-dispatch', 'Material Dispatched')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(dashMerged.material_not_dispatch)} unit="Sites" sub={`${num(dashMerged.material_ni_date)} kW pending`} onClick={() => openDrillDown('material-not-dispatch', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installation Complete" value={num(dashMerged.count_install ?? dashMerged.installation_status_count)} unit="Sites" sub={`${num(dashMerged.installation_status)} kW installed`} badge={`${pctOf(dashMerged.count_install ?? dashMerged.installation_status_count, dashMerged.site_not_cancel ?? dashMerged.site_count)}%`} onClick={() => openDrillDown('installation-done', 'Installation Complete')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Installation Pending" value={num(dashMerged.count_not_install ?? dashMerged.installation_status_not_count)} unit="Sites" sub={`${num(dashMerged.installation_nstatus)} kW pending`} onClick={() => openDrillDown('installation-pending', 'Installation Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Meter Installed" value={num(dashMerged.metering_status)} unit="Sites" sub={`${num(dashMerged.metering_status_capacity)} kW metered`} badge={`${pctOf(dashMerged.metering_status, dashMerged.count_install ?? dashMerged.site_not_cancel)}%`} onClick={() => openDrillDown('meter-done', 'Meter Installed')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Meter Pending" value={num(dashMerged.metering_nstatus)} unit="Sites" sub={`${num(dashMerged.metering_not_status_capacity)} kW pending`} onClick={() => openDrillDown('meter-pending', 'Meter Pending')} />
            <KpiCard icon={I_BOLT} tone="cyan" label="RMS Installed" value={num(dashMerged.rms_status)} unit="Sites" sub={`${num(dashMerged.rms_status_capacity)} kW online`} badge={`${pctOf(dashMerged.rms_status, dashMerged.count_install ?? dashMerged.site_not_cancel)}%`} onClick={() => openDrillDown('rms-done', 'RMS Installed')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="RMS Pending" value={num(dashMerged.rms_nstatus)} unit="Sites" sub={`${num(dashMerged.rms_not_status_capacity)} kW pending`} onClick={() => openDrillDown('rms-pending', 'RMS Pending')} />
            <KpiCard icon={I_DOC} tone="emerald" label="I&C Bill Submitted" value={num(dashMerged.ic_bill_submit)} unit="kW" sub="I&C billing submitted" onClick={() => openDrillDown('bill-submit', 'I&C Bill Submitted')} />
            <KpiCard icon={I_DOC} tone="amber" label="I&C Bill Pending" value={num(dashMerged.ic_bill_nsubmit)} unit="kW" sub="I&C billing pending" onClick={() => openDrillDown('bill-pending', 'I&C Bill Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="70% Payment Done" value={num(dashMerged.payment_70)} unit="kW" sub="70% tranche received" badge={`${pctOf(dashMerged.payment_70, Number(dashMerged.payment_70 || 0) + Number(dashMerged.payment_not_70 || 0))}%`} onClick={() => openDrillDown('payment-70-done', '70% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="70% Payment Pending" value={num(dashMerged.payment_not_70)} unit="kW" sub="70% tranche pending" onClick={() => openDrillDown('payment-70-pending', '70% Payment Pending')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="10% Payment Done" value={num(dashMerged.payment_10)} unit="kW" sub="10% tranche received" badge={`${pctOf(dashMerged.payment_10, Number(dashMerged.payment_10 || 0) + Number(dashMerged.payment_not_10 || 0))}%`} onClick={() => openDrillDown('payment-10-done', '10% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="10% Payment Pending" value={num(dashMerged.payment_not_10)} unit="kW" sub="10% tranche pending" onClick={() => openDrillDown('payment-10-pending', '10% Payment Pending')} />
          </>
        ) : isJammuSwp ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(dashMerged.total_count ?? dashMerged.allocate ?? srt.site_count)} unit="Sites" sub="Total Jammu SWP sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total Jammu SWP Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supplied" value={num(dashMerged.material_supply ?? dashMerged.material_supplied)} unit="Sites" sub="Material supplied" badge={`${pctOf(dashMerged.material_supply ?? dashMerged.material_supplied, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('material-supply', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(dashMerged.material_not_supply ?? dashMerged.not_supplied)} unit="Sites" sub="Material not supplied" onClick={() => openDrillDown('material-not-supply', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed" value={num(dashMerged.total_install ?? dashMerged.total_installed)} unit="Sites" sub="Installations completed" badge={`${pctOf(dashMerged.total_install ?? dashMerged.total_installed, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('installed', 'Installed Sites')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Not Installed" value={num(dashMerged.total_not_install ?? dashMerged.pending_installed)} unit="Sites" sub="Installation pending" onClick={() => openDrillDown('not-installed', 'Not Installed')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Inspection Done" value={num(dashMerged.inspection_done ?? dashMerged.inspect_done)} unit="Sites" sub="Inspections completed" badge={`${pctOf(dashMerged.inspection_done ?? dashMerged.inspect_done, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />
            <KpiCard icon={I_X} tone="amber" label="Inspection Pending" value={num(dashMerged.inspection_not_done ?? dashMerged.pending_inspection)} unit="Sites" sub="Inspection pending" onClick={() => openDrillDown('inspection-not-done', 'Inspection Pending')} />
            <KpiCard icon={I_DOC} tone="cyan" label="File Submitted" value={num(dashMerged.file_submit ?? dashMerged.file_submission)} unit="Sites" sub="Documents submitted" badge={`${pctOf(dashMerged.file_submit ?? dashMerged.file_submission, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('file-submit', 'File Submitted')} />
            <KpiCard icon={I_DOC} tone="amber" label="File Pending" value={num(dashMerged.file_not_submit)} unit="Sites" sub="Documents pending" onClick={() => openDrillDown('file-not-submit', 'File Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="90% Payment Done" value={num(dashMerged.pay90)} unit="Sites" sub="90% tranche received" badge={`${pctOf(dashMerged.pay90, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('pay90', '90% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="90% Payment Pending" value={num(dashMerged.notpay90)} unit="Sites" sub="90% tranche pending" onClick={() => openDrillDown('notpay90', '90% Payment Pending')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="10% Payment Done" value={num(dashMerged.pay10)} unit="Sites" sub="10% tranche received" badge={`${pctOf(dashMerged.pay10, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('pay10', '10% Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="10% Payment Pending" value={num(dashMerged.notpay10)} unit="Sites" sub="10% tranche pending" onClick={() => openDrillDown('notpay10', '10% Payment Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="UT Share Done" value={num(dashMerged.ut_share)} unit="Sites" sub="UT share received" badge={`${pctOf(dashMerged.ut_share, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('ut-share', 'UT Share Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="UT Share Pending" value={num(dashMerged.ut_not_share)} unit="Sites" sub="UT share pending" onClick={() => openDrillDown('ut-not-share', 'UT Share Pending')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Beneficiary Share Done" value={num(dashMerged.beneficiary_share)} unit="Sites" sub="Beneficiary share received" badge={`${pctOf(dashMerged.beneficiary_share, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('beneficiary-share', 'Beneficiary Share Done')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Beneficiary Share Pending" value={num(dashMerged.beneficiary_not_share)} unit="Sites" sub="Beneficiary share pending" onClick={() => openDrillDown('beneficiary-not-share', 'Beneficiary Share Pending')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="MNRE Share Done" value={num(dashMerged.mnre_share)} unit="Sites" sub="MNRE share received" badge={`${pctOf(dashMerged.mnre_share, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('mnre-share', 'MNRE Share Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="MNRE Share Pending" value={num(dashMerged.mnre_not_share)} unit="Sites" sub="MNRE share pending" onClick={() => openDrillDown('mnre-not-share', 'MNRE Share Pending')} />
            <KpiCard icon={I_BOLT} tone="cyan" label="SCADA Uploaded" value={num(dashMerged.scada_data ?? dashMerged.data_upload_scada)} unit="Sites" sub="SCADA telemetry active" badge={`${pctOf(dashMerged.scada_data ?? dashMerged.data_upload_scada, dashMerged.total_count ?? dashMerged.allocate)}%`} onClick={() => openDrillDown('scada-done', 'SCADA Uploaded')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="SCADA Pending" value={num(dashMerged.scada_pending ?? dashMerged.data_pending_scada)} unit="Sites" sub="SCADA upload pending" onClick={() => openDrillDown('scada-pending', 'SCADA Pending')} />
          </>
        ) : isJammuSsl ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total SSL" value={num(dashMerged.total_ssl ?? srt.site_count)} unit="Sites" sub="Total Jammu SSL sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total Jammu SSL Sites')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Supply" value={num(dashMerged.material_supply)} unit="Sites" sub="Material supplied" badge={`${pctOf(dashMerged.material_supply, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('material-supply', 'Material Supplied')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(dashMerged.material_not_supply)} unit="Sites" sub="Material not supplied" onClick={() => openDrillDown('material-not-supply', 'Material Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="Inspection Done" value={num(dashMerged.inspection_done)} unit="Sites" sub="Pre-install inspection done" badge={`${pctOf(dashMerged.inspection_done, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('inspection-done', 'Inspection Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Inspection Pending" value={num(dashMerged.inspection_not_done)} unit="Sites" sub="Inspection pending" onClick={() => openDrillDown('inspection-not-done', 'Inspection Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installation Done" value={num(dashMerged.installation_done)} unit="Sites" sub="Installations completed" badge={`${pctOf(dashMerged.installation_done, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Installation Pending" value={num(dashMerged.installation_pending)} unit="Sites" sub="Installations pending" onClick={() => openDrillDown('installation-pending', 'Installation Pending')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Install Inspected" value={num(dashMerged.installation_inspect)} unit="Sites" sub="Installation inspected" badge={`${pctOf(dashMerged.installation_inspect, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('installation-inspect', 'Installation Inspected')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Install Not Inspected" value={num(dashMerged.installation_not_inspect)} unit="Sites" sub="Installation inspection pending" onClick={() => openDrillDown('installation-not-inspect', 'Installation Not Inspected')} />
            <KpiCard icon={I_DOC} tone="cyan" label="HOC Submitted" value={num(dashMerged.hoc_submit)} unit="Sites" sub="HOC submitted" badge={`${pctOf(dashMerged.hoc_submit, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('hoc-submit', 'HOC Submitted')} />
            <KpiCard icon={I_X} tone="amber" label="HOC Pending" value={num(dashMerged.hoc_pending)} unit="Sites" sub="HOC pending" onClick={() => openDrillDown('hoc-pending', 'HOC Pending')} />
            <KpiCard icon={I_CREDIT} tone="emerald" label="Supply Payment Done" value={num(dashMerged.supply_payment_done)} unit="Sites" sub="Supply payment done" badge={`${pctOf(dashMerged.supply_payment_done, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('supply-payment-done', 'Supply Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Supply Payment Pending" value={num(dashMerged.supply_payment_pending)} unit="Sites" sub="Supply payment pending" onClick={() => openDrillDown('supply-payment-pending', 'Supply Payment Pending')} />
            <KpiCard icon={I_AWARD} tone="emerald" label="Install Payment Done" value={num(dashMerged.installation_payment_done)} unit="Sites" sub="Installation payment done" badge={`${pctOf(dashMerged.installation_payment_done, dashMerged.total_ssl)}%`} onClick={() => openDrillDown('installation-payment-done', 'Installation Payment Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="Install Payment Pending" value={num(dashMerged.installation_payment_pending)} unit="Sites" sub="Installation payment pending" onClick={() => openDrillDown('installation-payment-pending', 'Installation Payment Pending')} />
          </>
        ) : isJammuResco ? (
          <>
            <KpiCard icon={I_PIN} tone="accent" label="Total Sites" value={num(dashMerged.total_site ?? dashMerged.total_resco_sites ?? srt.site_count)} unit="Sites" sub="Total Jammu RESCO sites" spark={siteSpark} onClick={() => openDrillDown('total', 'Total Jammu RESCO Sites')} />
            <KpiCard icon={I_USER_CHECK} tone="emerald" label="Survey Done" value={num(dashMerged.survey_done)} unit="Sites" sub={`${num(dashMerged.survey_load_done)} kW surveyed`} badge={`${pctOf(dashMerged.survey_done, dashMerged.total_site ?? dashMerged.total_resco_sites)}%`} onClick={() => openDrillDown('survey-done', 'Survey Done')} />
            <KpiCard icon={I_USER_X} tone="amber" label="Survey Pending" value={num(dashMerged.survey_pending)} unit="Sites" sub={`${num(dashMerged.survey_load_pending)} kW pending`} onClick={() => openDrillDown('survey-pending', 'Survey Pending')} />
            <KpiCard icon={I_TRUCK} tone="cyan" label="Material Done" value={num(dashMerged.material_done ?? dashMerged.material_d)} unit="Sites" sub={`${num(dashMerged.material_load_done)} kW`} badge={`${pctOf(dashMerged.material_done ?? dashMerged.material_d, dashMerged.total_site ?? dashMerged.total_resco_sites)}%`} onClick={() => openDrillDown('material-done', 'Material Done')} />
            <KpiCard icon={I_PACKAGE} tone="amber" label="Material Pending" value={num(dashMerged.material_pending ?? dashMerged.material_p)} unit="Sites" sub={`${num(dashMerged.material_load_pending)} kW`} onClick={() => openDrillDown('material-pending', 'Material Pending')} />
            <KpiCard icon={I_DONE} tone="emerald" label="Installed" value={num(dashMerged.installed)} unit="Sites" sub={`${num(dashMerged.install_load_done)} kW`} badge={`${pctOf(dashMerged.installed, dashMerged.total_site ?? dashMerged.total_resco_sites)}%`} onClick={() => openDrillDown('installed', 'Installed Sites')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="Not Installed" value={num(dashMerged.not_installed)} unit="Sites" sub={`${num(dashMerged.install_load_pending)} kW`} onClick={() => openDrillDown('not-installed', 'Not Installed')} />
            <KpiCard icon={I_DOC} tone="cyan" label="Doc Submitted" value={num(dashMerged.doc_submit ?? dashMerged.doc_s)} unit="Sites" sub={`${num(dashMerged.doc_load_done)} kW`} badge={`${pctOf(dashMerged.doc_submit ?? dashMerged.doc_s, dashMerged.total_site ?? dashMerged.total_resco_sites)}%`} onClick={() => openDrillDown('doc-submit', 'Documents Submitted')} />
            <KpiCard icon={I_X} tone="amber" label="Doc Pending" value={num(dashMerged.doc_pending ?? dashMerged.doc_p)} unit="Sites" sub={`${num(dashMerged.doc_load_pending)} kW`} onClick={() => openDrillDown('doc-pending', 'Documents Pending')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="1st AMC Done" value={num(dashMerged.amc1_done)} unit="Sites" sub={`${num(dashMerged.amc1_load_done)} kW`} onClick={() => openDrillDown('amc1-done', '1st AMC Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="1st AMC Pending" value={num(dashMerged.amc1_pending)} unit="Sites" sub={`${num(dashMerged.amc1_load_pending)} kW · P:${num(dashMerged.amc1_p)}`} onClick={() => openDrillDown('amc1-pending', '1st AMC Pending')} />
            <KpiCard icon={I_SHIELD} tone="violet" label="2nd AMC Done" value={num(dashMerged.amc2_done)} unit="Sites" sub={`${num(dashMerged.amc2_load_done)} kW`} onClick={() => openDrillDown('amc2-done', '2nd AMC Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="2nd AMC Pending" value={num(dashMerged.amc2_pending)} unit="Sites" sub={`${num(dashMerged.amc2_load_pending)} kW · P:${num(dashMerged.amc2_p)}`} onClick={() => openDrillDown('amc2-pending', '2nd AMC Pending')} />
            <KpiCard icon={I_SHIELD} tone="cyan" label="3rd AMC Done" value={num(dashMerged.amc3_done)} unit="Sites" sub={`${num(dashMerged.amc3_load_done)} kW`} onClick={() => openDrillDown('amc3-done', '3rd AMC Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="3rd AMC Pending" value={num(dashMerged.amc3_pending)} unit="Sites" sub={`${num(dashMerged.amc3_load_pending)} kW · P:${num(dashMerged.amc3_p)}`} onClick={() => openDrillDown('amc3-pending', '3rd AMC Pending')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="4th AMC Done" value={num(dashMerged.amc4_done)} unit="Sites" sub={`${num(dashMerged.amc4_load_done)} kW · D:${num(dashMerged.amc4_d)}`} onClick={() => openDrillDown('amc4-done', '4th AMC Done')} />
            <KpiCard icon={I_CLOCK} tone="amber" label="4th AMC Pending" value={num(dashMerged.amc4_pending)} unit="Sites" sub={`${num(dashMerged.amc4_load_pending)} kW · P:${num(dashMerged.amc4_p)}`} onClick={() => openDrillDown('amc4-pending', '4th AMC Pending')} />
            <KpiCard icon={I_SHIELD} tone="emerald" label="5th AMC Done" value={num(dashMerged.amc5_done)} unit="Sites" sub={`${num(dashMerged.amc5_load_done)} kW · D:${num(dashMerged.amc5_d)}`} onClick={() => openDrillDown('amc5-done', '5th AMC Done')} />
            <KpiCard icon={I_CLOCK} tone="red" label="5th AMC Pending" value={num(dashMerged.amc5_pending)} unit="Sites" sub={`${num(dashMerged.amc5_load_pending)} kW · P:${num(dashMerged.amc5_p)}`} onClick={() => openDrillDown('amc5-pending', '5th AMC Pending')} />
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
              ) : isArunachalShl ? (
                <>
                  <b>Inspection, APEDA &amp; Vendor Summary:</b> {num(srt.wo_status_done)} WO done · {num(srt.material_dispatch)} material done · {num(srt.inspection_done)} inspected ({num(srt.inspection_pending)} pending) · APEDA billed {inr(srt.apeda_billed)} (received {inr(srt.apeda_received)}) · Vendor paid {inr(srt.vendor_paid)} (due {inr(srt.vendor_due)}).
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
        {(() => {
          const cfgBar = dashConfig?.charts?.find((c): c is Extract<typeof c, { type: 'bar' }> => c.type === 'bar');
          const cfgBarRaw = cfgBar && Array.isArray(rawPayload[cfgBar.dataKey]) ? rawPayload[cfgBar.dataKey] : [];
          const cfgBarItems = cfgBar
            ? (cfgBar.filterEmptyLabel ? cfgBarRaw.filter((r: any) => cfgBar.getLabel(r).trim() !== '') : cfgBarRaw).slice(0, cfgBar.maxItems ?? 15)
            : [];
          return (
            <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label={cfgBar ? cfgBar.title : isMaharashtraSwp ? 'Division wise billing and payment progress' : 'District wise installations'}>
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">{isMaharashtraSwp ? 'Division Breakdown' : 'Geographic Breakdown'}</span>
                  <h2 className="ax-card__title">
                    {cfgBar
                      ? cfgBar.title
                      : isSrtWithMetrics || isBiharUla
                      ? 'Site Distribution'
                      : isMaharashtraSwp
                      ? 'Division Wise Scope, Invoicing & 90% Payment'
                      : 'District Wise Installations'}
                  </h2>
                  <p className="ax-card__subtitle">
                    {cfgBar?.subtitle
                      ? cfgBar.subtitle
                      : isMaharashtraSwp
                      ? `Top ${chartDistricts.length} divisions · ${num(srt.site_count)} sites · ${num(srt.invoice_done)} invoiced (${pctOf(srt.invoice_done, srt.site_count)}%) · ${num(srt.inst_pay80_complete)} 90% paid`
                      : `${num(srt.complete)} installed of ${num(srt.site_count)} allocated across ${districtOptions.length} districts`}
                  </p>
                </div>
                <div className="ax-card__actions">
                  <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                    {(cfgBar
                      ? cfgBar.series.map((s) => ({ l: s.label, c: s.color }))
                      : isMaharashtraSwp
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
                {cfgBar ? (
                  cfgBarItems.length > 0 ? (
                    <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                      <ApexChart
                        key={`cfg-bar-${chartH}-${cfgBar.key}-${cfgBarItems.length}-${cfgBarItems.map((r: any) => cfgBar.getLabel(r)).join('|')}`}
                        type="bar"
                        height={chartH}
                        legend="none"
                        ariaLabel={cfgBar.title}
                        series={cfgBar.series.map((s) => ({
                          name: s.label,
                          data: cfgBarItems.map((r: any) => (s.getValue ? s.getValue(r) : Number(r[s.key] || 0))),
                        }))}
                        apex={{
                          colors: cfgBar.series.map((s) => s.color),
                          plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '46%' } },
                          xaxis: { categories: cfgBarItems.map((r: any) => cfgBar.getLabel(r)), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                          yaxis: { title: { text: 'Sites (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                          chart: {
                            events: {
                              dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                                const row = cfgBarItems[opts?.dataPointIndex];
                                const label = row ? cfgBar.getLabel(row) : '';
                                if (label && (config.viewRoute || config.route)) {
                                  if (cfgBar.drillMode === 'project') {
                                    openDrillDown('total', `Project: ${label}`, undefined, 'project', label);
                                  } else if (cfgBar.drillMode === 'phase') {
                                    openDrillDown('total', `Phase: ${label}`, undefined, 'phase', label);
                                  } else {
                                    openDrillDown('total', `District: ${label}`, label);
                                  }
                                }
                              },
                            },
                          },
                        }}
                      />
                    </Suspense>
                  ) : (
                    <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                      <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>No chart data returned by server.</span>
                    </div>
                  )
                ) : chartDistricts.length > 0 ? (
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
          );
        })()}

        {(() => {
          const cfgDonut = dashConfig?.charts?.find((c): c is Extract<typeof c, { type: 'donut' }> => c.type === 'donut');
          const cfgDonutSegments = cfgDonut
            ? cfgDonut.segments.map((seg) => ({
                label: seg.label,
                sub: cfgDonut.title,
                v: seg.getValue(rawPayload, dashMerged),
                p: pctOf(seg.getValue(rawPayload, dashMerged), Number(cfgDonut.getCenterValue(rawPayload, dashMerged)) || srt.site_count || 1),
                color: seg.color,
                key: seg.statusKey || '',
              }))
            : null;
          return (
            <section className="ax-card ax-col--4" role="region" aria-label={cfgDonut ? cfgDonut.title : isMaharashtraSwp ? 'Invoice and 90% payment split' : 'Installation status split'}>
              <div className="ax-card__header">
                <div className="ax-card__titles">
                  <span className="ax-card__eyebrow">{isMaharashtraSwp ? 'Billing & Collection Split' : 'Execution Distribution'}</span>
                  <h2 className="ax-card__title">{cfgDonut ? cfgDonut.title : isSrtWithMetrics || isBiharUla ? 'Work Progress Status' : isMaharashtraSwp ? 'Invoice & 90% Pay Status' : 'Status Breakdown'}</h2>
                  <p className="ax-card__subtitle">
                    {cfgDonut?.subtitle
                      ? cfgDonut.subtitle
                      : isMaharashtraSwp
                      ? `Total ${num(srt.site_count)} Sites · ${pctOf(srt.invoice_done, srt.site_count)}% Invoiced`
                      : `Total ${num(srt.site_count)} Sites`}
                  </p>
                </div>
              </div>
              <div className="ax-card__body" style={{ paddingTop: 0 }}>
                <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
                  <ApexChart
                    key={`donut-${donutH}-${cfgDonut ? cfgDonut.key : ''}-${isMaharashtraSwp ? `${srt.inst_pay80_complete}-${srt.invoice_done}-${srt.invoice_pending}` : `${srt.complete}-${srt.pending}-${srt.verify_reject}`}`}
                    type="donut"
                    height={donutH}
                    legend="none"
                    ariaLabel={cfgDonut ? cfgDonut.title : isMaharashtraSwp ? '90% paid, invoiced awaiting payment and invoice pending distribution' : 'Installed, pending and rejected distribution'}
                    series={
                      cfgDonutSegments
                        ? cfgDonutSegments.map((s) => s.v)
                        : isMaharashtraSwp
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
                      labels: cfgDonutSegments
                        ? cfgDonutSegments.map((s) => s.label)
                        : isMaharashtraSwp
                        ? ['90% Paid', 'Invoiced (Awaiting 90%)', 'Invoice Pending']
                        : isTripuraShl
                        ? ['Status YES', 'Status NO']
                        : [
                            'Installed',
                            'Pending',
                            isSrtWithMetrics || isBiharUla ? 'Cancelled Sites' : isHimachal ? 'Not Supplied' : isPunjabSsl || isBiharSsl ? 'Inspection Pending' : 'Rework Required',
                          ],
                      colors: cfgDonutSegments
                        ? cfgDonutSegments.map((s) => s.color)
                        : isMaharashtraSwp
                        ? [LIGHT_GREEN, LIGHT_VIOLET, LIGHT_AMBER]
                        : isTripuraShl
                        ? [LIGHT_GREEN, LIGHT_AMBER]
                        : [LIGHT_GREEN, LIGHT_AMBER, LIGHT_RED],
                      stroke: { width: 0 },
                      chart: {
                        events: {
                          dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                            if (cfgDonutSegments) {
                              const seg = cfgDonutSegments[opts?.dataPointIndex];
                              if (seg?.key) openDrillDown(seg.key, seg.label);
                              return;
                            }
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
                              total: {
                                show: true,
                                label: cfgDonut ? cfgDonut.centerLabel : 'Sites',
                                formatter: () => num(cfgDonut ? cfgDonut.getCenterValue(rawPayload, dashMerged) : srt.site_count),
                              },
                            },
                          },
                        },
                      },
                    }}
                  />
                </Suspense>
                <ul
                  className="ax-list ax-list--compact"
                  style={{
                    marginTop: 'var(--ax-space-3)',
                    ...((cfgDonutSegments?.length ?? 0) > 4
                      ? { maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }
                      : {}),
                  }}
                >
                  {(cfgDonutSegments
                    ? cfgDonutSegments
                    : isMaharashtraSwp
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
                      style={{ border: 0, paddingInline: 0, cursor: s.key ? 'pointer' : undefined }}
                      onClick={s.key ? () => openDrillDown(s.key, s.label) : undefined}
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
          );
        })()}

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
          (() => {
            const cfgLine = monthlyInstallations.length === 0
              ? dashConfig?.charts?.find((c): c is Extract<typeof c, { type: 'line' }> => c.type === 'line')
              : undefined;
            const cfgLineRaw = cfgLine
              ? (Array.isArray(rawPayload[cfgLine.dataKey]) && rawPayload[cfgLine.dataKey].length > 0
                  ? rawPayload[cfgLine.dataKey]
                  : cfgLine.fallbackDataKey && Array.isArray(rawPayload[cfgLine.fallbackDataKey])
                  ? rawPayload[cfgLine.fallbackDataKey]
                  : [])
              : [];
            const cfgLinePts = cfgLine ? cfgLineRaw.slice(0, cfgLine.maxItems ?? 12) : [];
            return (
              <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label={cfgLine ? cfgLine.title : 'Monthly installation throughput'}>
                <div className="ax-card__header">
                  <div className="ax-card__titles">
                    <span className="ax-card__eyebrow">Monthly Execution</span>
                    <h2 className="ax-card__title">{cfgLine ? cfgLine.title : isSrtWithMetrics || isBiharUla ? 'Monthly Installation Status' : 'Monthly Installation Trend'}</h2>
                    <p className="ax-card__subtitle">{cfgLine?.subtitle || 'Installation pace and throughput across chronological timeline'}</p>
                  </div>
                  <div className="ax-card__actions">
                    <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">
                      {cfgLine ? `${cfgLinePts.length} Periods` : `${monthlyInstallations.length} Months Tracked`}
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
                        accent
                        legend="top"
                        ariaLabel="Monthly installations area chart"
                        series={[{ name: 'Monthly Installed Sites', data: monthlyInstallations.map((m) => m.monthly_installations || 0) }]}
                        apex={{
                          colors: [LIGHT_BLUE],
                          xaxis: { categories: monthlyInstallations.map((m) => m.month_year) },
                          yaxis: { title: { text: 'Installed (Nos.)' } },
                        }}
                      />
                    </Suspense>
                  ) : cfgLine && cfgLinePts.length > 0 ? (
                    <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                      <ApexChart
                        key={`cfg-line-${chartH}-${cfgLine.key}-${cfgLinePts.length}`}
                        type="area"
                        height={chartH}
                        accent
                        legend="top"
                        ariaLabel={cfgLine.title}
                        series={cfgLine.series.map((s) => ({
                          name: s.label,
                          data: cfgLinePts.map((r: any) => (s.getValue ? s.getValue(r) : Number(r[s.key] || 0))),
                        }))}
                        apex={{
                          colors: cfgLine.series.map((s) => s.color),
                          xaxis: { categories: cfgLinePts.map((r: any, idx: number) => cfgLine.getLabel(r, idx)) },
                          yaxis: { title: { text: 'Count' } },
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
            );
          })()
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
              const clickableStatus = (m as { statusKey?: string }).statusKey;
              return (
                <div
                  key={m.label}
                  style={clickableStatus ? { cursor: 'pointer' } : undefined}
                  onClick={clickableStatus ? () => openDrillDown(clickableStatus, m.label) : undefined}
                >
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

        {/* 10. Shared Breakdown Tables (DashboardTableSection / TableTemplate Design) */}
        {(() => {
          const baseTableSections = dashConfig?.tableSections?.length ? dashConfig.tableSections : stateTableSections;
          const renderedTableSections =
            config.state === 'up'
              ? baseTableSections.flatMap((sec) =>
                  sec.tabs.length > 1
                    ? sec.tabs.map((tab) => ({
                        ...sec,
                        id: `${sec.id}-${tab.key}`,
                        tabs: [tab],
                      }))
                    : [sec]
                )
              : baseTableSections;
          return renderedTableSections.map((sec) => (
            <DashboardTableSection
              key={sec.id}
              section={sec}
              payload={tablePayload}
              loading={loading}
              exportBaseName={`${safeBase}_${sec.id}_${stamp}`}
              selectedDistrict={selectedDistrict}
              onDrillDown={openDrillDown}
            />
          ));
        })()}
      </div>
    </div>
  );
}

export default MainPortalDashboardTemplate;
