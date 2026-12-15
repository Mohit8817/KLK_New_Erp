<<<<<<< HEAD
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, useDeferredValue, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
=======
<<<<<<< HEAD
import { lazy, Suspense, useEffect, useMemo, useState, useDeferredValue } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
=======
﻿import { lazy, Suspense, useEffect, useMemo, useState, useDeferredValue } from 'react';
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
import { useNavigate, Link } from 'react-router-dom';
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
import { PageHead } from '../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../common';
import { useAuth } from '../../context/AuthContext';
import { vendorCommonService, type VendorDashboardData } from './common-services/vendorCommonService';

// Code-split ApexCharts so V-Portal Dashboard shell renders instantly
const ApexChart = lazy(() => import('../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

// Palette constants matching Assam SWP Dashboard & Solar ERP design language
const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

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

/* ───────── Responsive page CSS (Exact Assam SWP Dashboard reference) ───────── */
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
  .solar-erp-page .ax-table { min-width: 720px; }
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
    .solar-erp-page .ax-col--4 { grid-column: span 12; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center;
    }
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
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 11px; height: 28px; padding: 0 6px !important; }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }
`;

/* ───────── Icons ───────── */
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_SHIELD = svg(<><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" /></>);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></>);
const I_ALERT = svg(<><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>);
const ICON_FILTER = (
  <svg style={{ width: 14, height: 14 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" /></svg>
);

/* ───────── KPI Card (Matching Assam SWP Dashboard) ───────── */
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

interface StateProjectRow {
  state: string;
  projectCount: number;
  projects: string[];
}

const STATE_ROUTE_MAP: Record<string, string> = {
  'Assam:SWP': '/v/assam/installation/swp/dashboard',
  'Jammu:SWP': '/v/jammu/installation/swp/dashboard',
  'Jammu:SSL': '/v/jammu/installation/ssl/dashboard',
  'Jammu:SRT70MW': '/v/jammu/installation/srt70mw/dashboard',
  'Up:SWP': '/v/up/installation/swp/dashboard',
  'Up:SSL': '/v/up/installation/ssl/dashboard',
  'Up:RESCO': '/v/up/installation/resco/dashboard',
  'Up:KUSUMB': '/v/up/installation/kusumb/dashboard',
  'Up:ONGRID': '/v/up/installation/ongrid/dashboard',
  'Up:OFFGRID': '/v/up/installation/offgrid/dashboard',
  'Up:POWERPACK': '/v/up/installation/powerpack/dashboard',
  'Up:SSL18W': '/v/up/installation/ssl18w/dashboard',
  'Karnataka:SWP': '/v/karnataka/installation/swp/dashboard',
  'Kashmir:SWP': '/v/kashmir/installation/swp/dashboard',
  'Kashmir:SRT70MW': '/v/kashmir/installation/srt70mw/dashboard',
  'Bihar:SSL': '/v/bihar/installation/ssl/dashboard',
  'Bihar:SRT': '/v/bihar/installation/srt/dashboard',
  'Bihar:ULA': '/v/bihar/installation/ula/dashboard',
  'Punjab:SSL': '/v/punjab/installation/ssl/dashboard',
  'Goa:SRT': '/v/goa/installation/srt/dashboard',
  'Jk:RESCO': '/v/jammu/installation/resco/dashboard',
  'Arunachal:SHL': '/v/arunachal/installation/shl/dashboard',
};

<<<<<<< HEAD
const EMPTY_DASHBOARD: VendorDashboardData = {
  data: [],
  totalStates: 0,
  totalProjects: 0,
  assignedProjects: 0,
  stateLabels: [],
  stateCounts: [],
  stateProjectMap: {},
  barStateLabels: [],
  barInstallationCounts: [],
  totalComplaintCount: 0,
  closedComplaintCount: 0,
  openComplaintCount: 0,
=======
const INITIAL_WORK_ORDERS: WorkOrder[] = [
  { id: 'WO-8821', site: '70MW SRT Central Sub-station', state: 'Jammu & Kashmir', district: 'JAMMU', module: 'Installation (70MW)', technician: 'Ramesh Sharma', status: 'In Progress', date: '17-10-2026', to: '/jammu/installation/srt-70mw/dashboard' },
  { id: 'WO-8820', site: 'SSL Solar Feeder Line 4', state: 'Uttar Pradesh', district: 'LUCKNOW', module: 'AMC Maintenance', technician: 'Vikas Maurya', status: 'Verified', date: '17-10-2026', to: '/up/amc/ssl/view-assign-light' },
  { id: 'WO-8819', site: 'SWP Pump Station Block C', state: 'Assam', district: 'KAMRUP', module: 'Installation (SWP)', technician: 'Barun Das', status: 'Commissioned', date: '16-10-2026', to: '/assam/swp/dashboard' },
  { id: 'WO-8818', site: 'Kusum C Solar Farm Unit 2', state: 'Uttar Pradesh', district: 'VARANASI', module: 'Installation (Kusum C)', technician: 'Sunil Verma', status: 'Pending Survey', date: '16-10-2026', to: '/up/installation/kusum-c/dashboard' },
  { id: 'WO-8817', site: 'Resco Site Phase-3', state: 'Jammu & Kashmir', district: 'SRINAGAR', module: 'Survey (Resco)', technician: 'Anil Kumar', status: 'Verified', date: '15-10-2026', to: '/jammu/survey/resco/view-survey' },
  { id: 'WO-8816', site: 'SSL High Mast 18W', state: 'Uttar Pradesh', district: 'KANPUR', module: 'AMC (18W)', technician: 'Pradeep Yadav', status: 'Commissioned', date: '15-10-2026', to: '/up/amc/ssl-18w/view-assign-light' },
  { id: 'WO-8815', site: 'SRLM SRT Cluster 9', state: 'Uttar Pradesh', district: 'AYODHYA', module: 'Complaints', technician: 'Deepak Singh', status: 'In Progress', date: '14-10-2026', to: '/up/complaint/srlmsrt/add-complaint' },
  { id: 'WO-8814', site: 'SWP Agriculture Feeder 2', state: 'Assam', district: 'DIBRUGARH', module: 'Installation (SWP)', technician: 'Manoj Bora', status: 'Verified', date: '14-10-2026', to: '/assam/swp/installation-site' },
  { id: 'WO-8813', site: '70MW SRT Field Unit 11', state: 'Jammu & Kashmir', district: 'UDHAMPUR', module: 'Expenses', technician: 'Rajeev Raina', status: 'Resolved', date: '13-10-2026', to: '/jammu/installation-expenses/srt-70mw/view-expenses' },
  { id: 'WO-8812', site: 'Resco Commercial Rooftop', state: 'Uttar Pradesh', district: 'AGRA', module: 'Survey (Resco)', technician: 'Mahesh Pandey', status: 'Commissioned', date: '12-10-2026', to: '/up/survey/resco/view-resco' },
];

const ALL_STATE_SUMMARIES: StateOverview[] = [
  { state: 'Uttar Pradesh', totalSites: 1120, activeInstallations: 580, surveysDone: 340, amcUnits: 240, complaints: 28 },
  { state: 'Bihar', totalSites: 940, activeInstallations: 480, surveysDone: 310, amcUnits: 210, complaints: 16 },
  { state: 'Punjab', totalSites: 860, activeInstallations: 430, surveysDone: 210, amcUnits: 160, complaints: 8 },
  { state: 'Jammu & Kashmir', totalSites: 980, activeInstallations: 520, surveysDone: 310, amcUnits: 190, complaints: 14 },
  { state: 'Assam', totalSites: 745, activeInstallations: 320, surveysDone: 242, amcUnits: 103, complaints: 6 },
<<<<<<< HEAD
  { state: 'Karnataka', totalSites: 680, activeInstallations: 290, surveysDone: 180, amcUnits: 95, complaints: 7 },
  { state: 'Goa', totalSites: 420, activeInstallations: 190, surveysDone: 130, amcUnits: 80, complaints: 4 },
  { state: 'Arunachal Pradesh', totalSites: 510, activeInstallations: 240, surveysDone: 150, amcUnits: 70, complaints: 5 },
  { state: 'Kashmir', totalSites: 590, activeInstallations: 270, surveysDone: 190, amcUnits: 110, complaints: 9 },
];

const STATE_OPTIONS: { code: string; name: string; label: string }[] = [
  { code: 'up', name: 'Uttar Pradesh', label: 'Uttar Pradesh (UP)' },
  { code: 'bihar', name: 'Bihar', label: 'Bihar' },
  { code: 'jammu', name: 'Jammu & Kashmir', label: 'Jammu & Kashmir (J&K)' },
  { code: 'kashmir', name: 'Kashmir', label: 'Kashmir' },
  { code: 'assam', name: 'Assam', label: 'Assam' },
  { code: 'karnataka', name: 'Karnataka', label: 'Karnataka' },
  { code: 'punjab', name: 'Punjab', label: 'Punjab' },
  { code: 'arunachal', name: 'Arunachal Pradesh', label: 'Arunachal Pradesh' },
  { code: 'goa', name: 'Goa', label: 'Goa' },
=======
  { state: 'Karnataka', totalSites: 685, activeInstallations: 290, surveysDone: 195, amcUnits: 88, complaints: 4 },
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
];

const STATUS_BADGE: Record<WorkOrder['status'], string> = {
  'In Progress': 'ax-badge--info',
  Verified: 'ax-badge--success',
  Commissioned: 'ax-badge--success',
  'Pending Survey': 'ax-badge--warning',
  Resolved: 'ax-badge--neutral',
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
};

export function VPortalDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [dashboard, setDashboard] = useState<VendorDashboardData>(EMPTY_DASHBOARD);

  // Filter states
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<string>('All');
  const [tableQuery, setTableQuery] = useState<string>('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await vendorCommonService.getVendorDashboard();
      setDashboard(res);
      setUpdatedAt(new Date());
    } catch (err: any) {
      console.error('[VPortalDashboard] Fetch failed:', err);
      setApiError(err?.message || 'Failed to fetch vendor dashboard from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Build normalized rows from stateProjectMap & barStateLabels / barInstallationCounts
  const stateRows: StateProjectRow[] = useMemo(() => {
    const mapEntries = Object.entries(dashboard.stateProjectMap || {});
    if (mapEntries.length > 0) {
      return mapEntries.map(([state, projMap]) => {
        const projects = Object.entries(projMap || {})
          .filter(([, enabled]) => Boolean(enabled))
          .map(([k]) => k);
        const barIdx = dashboard.barStateLabels.findIndex((s) => s.toLowerCase() === state.toLowerCase());
        const count = barIdx >= 0 ? dashboard.barInstallationCounts[barIdx] ?? projects.length : projects.length;
        return { state, projectCount: count, projects };
      });
    }
    return dashboard.barStateLabels.map((state, idx) => ({
      state,
      projectCount: dashboard.barInstallationCounts[idx] ?? 0,
      projects: [],
    }));
  }, [dashboard]);

  const stateOptions = useMemo(
    () => stateRows.map((r) => r.state).filter(Boolean).sort(),
    [stateRows]
  );

  const projectOptions = useMemo(() => {
    const set = new Set<string>();
    stateRows.forEach((r) => r.projects.forEach((p) => set.add(p)));
    return Array.from(set).sort();
  }, [stateRows]);

  const filteredStates = useMemo(() => {
    return stateRows.filter((r) => {
      const matchState = selectedState === 'All' || r.state.toLowerCase() === selectedState.toLowerCase();
      const matchProject = selectedProject === 'All' || r.projects.includes(selectedProject);
      return matchState && matchProject;
    });
  }, [stateRows, selectedState, selectedProject]);

  const filtersActive = selectedState !== 'All' || selectedProject !== 'All';

  const deferredQuery = useDeferredValue(tableQuery);
  const tableRows = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return filteredStates.filter(
      (r) =>
        !q ||
        r.state.toLowerCase().includes(q) ||
        r.projects.some((p) => p.toLowerCase().includes(q))
    );
  }, [filteredStates, deferredQuery]);

  const {
    paginatedData: pagedStates,
    currentPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: tableRows, initialPageSize: 100 });

  useEffect(() => {
    setPage(1);
  }, [tableQuery, selectedState, selectedProject, setPage]);

  // Project category breakdown for donut chart
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    filteredStates.forEach((r) => {
      r.projects.forEach((p) => {
        if (selectedProject !== 'All' && p !== selectedProject) return;
        counts.set(p, (counts.get(p) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredStates, selectedProject]);

  const topCategories = useMemo(() => categoryCounts.slice(0, 5), [categoryCounts]);
  const donutColors = [LIGHT_BLUE, LIGHT_GREEN, LIGHT_CYAN, LIGHT_AMBER, LIGHT_VIOLET];

  // Computed metrics (respect filters when active)
  const visibleStateCount = filtersActive ? filteredStates.length : (dashboard.totalStates || stateRows.length);
  const visibleProjectCount = filtersActive
    ? filteredStates.reduce((sum, r) => sum + (selectedProject === 'All' ? r.projectCount : 1), 0)
    : (dashboard.totalProjects || stateRows.reduce((sum, r) => sum + r.projectCount, 0));

  const totalComplaints = dashboard.totalComplaintCount;
  const openComplaints = dashboard.openComplaintCount;
  const closedComplaints = dashboard.closedComplaintCount;
  const resolutionRate = pctOf(closedComplaints, totalComplaints || 1);
  const assignmentRate = pctOf(dashboard.assignedProjects, visibleProjectCount || 1);

  const chartStates = useMemo(
    () => [...filteredStates].sort((a, b) => b.projectCount - a.projectCount).slice(0, 15),
    [filteredStates]
  );

  const countSpark = filteredStates.length > 1 ? filteredStates.slice(0, 10).map((r) => r.projectCount) : undefined;

  const exportCols: ExportColumn<StateProjectRow>[] = useMemo(() => [
    { header: 'State', accessor: 'state' },
    { header: 'Active Modules', accessor: 'projectCount' },
    { header: 'Projects', accessor: (r: StateProjectRow) => r.projects.join(', ') || '-' },
    { header: 'Share %', accessor: (r: StateProjectRow) => `${pctOf(r.projectCount, visibleProjectCount || 1)}%` },
  ], [visibleProjectCount]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Vendor_Portal_State_Projects';
  const fileTitle = 'Vendor Portal State-Wise Project Allocation';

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
      alert('State project data copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('State project data copied to clipboard!');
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

  const milestones = [
    { label: '1. Active States Coverage', v: visibleStateCount, of: dashboard.totalStates || visibleStateCount || 1, color: LIGHT_BLUE },
    { label: '2. Project Modules Enabled', v: visibleProjectCount, of: dashboard.totalProjects || visibleProjectCount || 1, color: LIGHT_GREEN },
    { label: '3. Assigned Projects', v: dashboard.assignedProjects, of: dashboard.totalProjects || 1, color: LIGHT_CYAN },
    { label: '4. Closed Complaints', v: closedComplaints, of: totalComplaints || 1, color: LIGHT_VIOLET },
    { label: '5. Open Complaints', v: openComplaints, of: totalComplaints || 1, color: LIGHT_AMBER },
  ];

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* 1. Page Header */}
      <PageHead
        title="Vendor Portal Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Multi-State Solar Operations, Project Coverage & Complaint Overview
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'Home', href: '/v-dashboard' },
          { label: 'Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> Scope: {num(visibleStateCount)} States
            </span>
            <Link to="/v/complaints" className="ax-btn ax-btn--secondary ax-btn--sm">
              Complaints
            </Link>
            <Link to="/v/progress/view" className="ax-btn ax-btn--secondary ax-btn--sm">
              View Progress
            </Link>
            <Link to="/v/progress/add" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Add Progress</span>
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
          aria-label="Vendor Portal Dashboard Filters"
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
                <label htmlFor="vp-state-select" style={labelStyle}>State:</label>
<<<<<<< HEAD
                <select
                  id="vp-state-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                >
                  <option value="All">All States ({stateOptions.length})</option>
                  {stateOptions.map((s) => <option key={s} value={s}>{s}</option>)}
=======
                <select id="vp-state-select" className="ax-input ax-input--sm" style={selectStyle} value={selectedState} onChange={(e) => setSelectedState(e.target.value)}>
<<<<<<< HEAD
                  <option value="All">All States ({visibleStateOptions.length})</option>
                  {visibleStateOptions.map((opt) => (
                    <option key={opt.code} value={opt.name}>{opt.label}</option>
                  ))}
=======
                  <option value="All">All States (3)</option>
                  <option value="Uttar Pradesh">Uttar Pradesh (UP)</option>
                  <option value="Jammu & Kashmir">Jammu &amp; Kashmir (J&amp;K)</option>
                  <option value="Assam">Assam</option>
                  <option value="Karnataka">Karnataka</option>
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
                </select>
              </div>

              <div className="ax-cluster asw-filter-item">
                <label htmlFor="vp-project-select" style={labelStyle}>Project:</label>
                <select
                  id="vp-project-select"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                >
                  <option value="All">All Projects ({projectOptions.length})</option>
                  {projectOptions.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              {filtersActive && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => { setSelectedState('All'); setSelectedProject('All'); setTableQuery(''); }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
                Showing <b style={{ color: 'var(--ax-text-strong)' }}>{num(visibleProjectCount)}</b> Projects across <b style={{ color: 'var(--ax-text-strong)' }}>{num(visibleStateCount)}</b> {visibleStateCount === 1 ? 'State' : 'States'}
              </span>
            </div>
          </div>

<<<<<<< HEAD
          {/* Quick Filter Project Pills */}
          <div className="ax-cluster ax-quick-filter-strip" style={{ gap: 6, flexWrap: 'wrap', width: '100%', marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--ax-border, #e2e8f0)' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ax-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quick Filter:</span>
            {['All', ...projectOptions].map((key) => {
              const isActive = selectedProject === key;
              return (
=======
        <WelcomeBanner
          ariaLabel="Vendor Overview"
          eyebrow="Vendor Management System (V-Portal) · State Hub"
          title="Welcome to Vendor Portal Dashboard"
          lede={
            <>
              Vendor overview for <b>{vendorDisplayName}</b>: <b>{num(totalSites)} sites</b> across <b>{visibleStateOptions.length} states</b> and <b>24 districts</b>.
              <b> {num(activeInstall)} (50%)</b> active installations with <b>{num(verifiedSurveys)}</b> field surveys completed.
            </>
          }
          stats={[
            { label: 'Total States', value: String(visibleStateOptions.length), sub: 'Active Permissions', color: 'var(--ax-viz-emerald)' },
            { label: 'Total Sites', value: num(totalSites), sub: 'Authorized Work Orders', color: 'var(--ax-accent)' },
            { label: 'Active Installs', value: num(activeInstall), sub: 'In Field Progress', color: 'var(--ax-viz-cyan)' },
            { label: 'Open Issues', value: num(openComplaints), sub: 'Claims & Complaints', color: 'var(--ax-viz-red)' },
          ]}
        />

       

        <KpiCard icon={I_PIN} tone="accent" label="Total States" value={String(visibleStateOptions.length)} sub={visibleStateOptions.map((s) => s.code.toUpperCase()).join(', ')}
          spark={[1, 2, 2, 3, 3, 3]} onClick={() => setSelectedState('All')} />
        <KpiCard icon={I_USERS} tone="cyan" label="Total Vendor Sites" value={num(totalSites)} unit="Sites" sub="Authorized projects"
          spark={[240, 480, 890, 1420, 2100, 2845]} onClick={() => setSelectedModule('All')} />
        <KpiCard icon={I_BOLT} tone="emerald" label="Active Installations" value={num(activeInstall)} unit="Units" sub="Solar installations active"
          badge="+18% SLA" spark={[120, 280, 540, 890, 1200, 1420]} onClick={() => setSelectedModule('Installation')} />
        <KpiCard icon={I_DONE} tone="cyan" label="Field Surveys Done" value={num(verifiedSurveys)} unit="Surveys" sub="Verified survey records"
          badge="94% Rate" spark={[80, 190, 340, 560, 780, 892]} onClick={() => setSelectedModule('Survey')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="AMC Maintenance" value={num(amcTotal)} unit="Lights" sub="Active maintenance SLA"
          badge="100% SLA" spark={[40, 90, 180, 290, 410, 533]} onClick={() => setSelectedModule('AMC')} />
        <KpiCard icon={I_LIST} tone="accent" label="Today Dispatched" value="28" unit="Orders" sub="New work orders today"
          spark={[4, 8, 12, 18, 22, 28]} />
        <KpiCard icon={I_X} tone="red" label="Open Complaints" value={num(openComplaints)} unit="Issues" sub="Pending field claims"
          badge="-6 Resolved" spark={[65, 58, 54, 50, 48]} onClick={() => setSelectedModule('Complaints')} />
        <KpiCard icon={I_PIN} tone="violet" label="Contractor Districts" value="24" sub="Active execution zones"
          spark={[10, 14, 18, 20, 22, 24]} />

<<<<<<< HEAD
        {/* State chart (8) + status donut (4) */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="State wise work order distribution">
          <div className="ax-card__header">
=======
        <KpiCard
          icon={I_DONE}
          tone="cyan"
          label="Field Surveys Done"
          value={verifiedSurveys.toLocaleString('en-IN')}
          unit="Surveys"
          sub="Verified survey records"
          badge="94% Rate"
          spark={[80, 190, 340, 560, 780, 892]}
          onClick={() => setSelectedModule('Survey')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="amber"
          label="AMC Maintenance"
          value={amcTotal.toLocaleString('en-IN')}
          unit="Lights"
          sub="Active maintenance SLA"
          badge="100% SLA"
          spark={[40, 90, 180, 290, 410, 533]}
          onClick={() => setSelectedModule('AMC')}
        />

        <KpiCard
          icon={I_LIST}
          tone="accent"
          label="Today Dispatched"
          value="28"
          unit="Orders"
          sub="New work orders today"
          spark={[4, 8, 12, 18, 22, 28]}
        />

        <KpiCard
          icon={I_X}
          tone="red"
          label="Open Complaints"
          value={openComplaints.toLocaleString('en-IN')}
          unit="Issues"
          sub="Pending field claims"
          badge="-6 Resolved"
          spark={[65, 58, 54, 50, 48]}
          onClick={() => setSelectedModule('Complaints')}
        />

        <KpiCard
          icon={I_PIN}
          tone="violet"
          label="Contractor Districts"
          value="24"
          sub="Active execution zones"
          spark={[10, 14, 18, 20, 22, 24]}
        />

        {/* 5. Integrated Regional Operations & State Portals Section */}
        <div className="ax-col--12" style={{ marginTop: 'var(--ax-space-3)', marginBottom: 'var(--ax-space-1)' }}>
          <div className="ax-cluster" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
            <div>
              <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                Integrated Regional Operations & State Portals
              </span>
              <h2 className="ax-card__title" style={{ fontSize: 'var(--ax-text-lg)', margin: 0 }}>
                State-Wise Operations & Project Workflows
              </h2>
            </div>
            <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill" style={{ fontSize: 'var(--ax-text-xs)' }}>
              Contractor Mode: <b>Direct State Access</b>
            </span>
          </div>
        </div>

        {/* State Operation Workflow Cards (Exact DLE Card Layout) */}
        {STATE_SUMMARIES.map((st) => (
          <div key={st.state} className="ax-card ax-col--4" style={{ borderRadius: 'var(--ax-radius-lg)', background: 'var(--ax-bg-surface)' }}>
            <div className="ax-card__header" style={{ padding: '14px 16px 10px 16px', borderBottom: '1px solid var(--ax-border-subtle)' }}>
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow" style={{ color: 'var(--ax-accent)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                  Regional Operations
                </span>
                <h3 className="ax-card__title" style={{ fontSize: '15px', margin: 0 }}>
                  {st.state}
                </h3>
              </div>
              <span className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill" style={{ fontSize: '11px', fontWeight: 700 }}>
                {st.totalSites.toLocaleString('en-IN')} Sites
              </span>
            </div>

            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: 'var(--ax-text-muted)' }}>Active Installations:</span>
                <strong style={{ color: 'var(--ax-viz-emerald)' }}>{st.activeInstallations}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: 'var(--ax-text-muted)' }}>Verified Surveys:</span>
                <strong style={{ color: 'var(--ax-viz-cyan)' }}>{st.surveysDone}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: 'var(--ax-text-muted)' }}>AMC Maintenance:</span>
                <strong style={{ color: 'var(--ax-viz-amber)' }}>{st.amcUnits}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span style={{ color: 'var(--ax-text-muted)' }}>Open Complaints:</span>
                <strong style={{ color: 'var(--ax-viz-red)' }}>{st.complaints}</strong>
              </div>

              {/* Progress bar */}
              <div style={{ marginTop: '4px' }}>
                <div style={{ height: '6px', background: 'var(--ax-border-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.round((st.activeInstallations / st.totalSites) * 100)}%`,
                    height: '100%',
                    background: 'var(--ax-accent)',
                    borderRadius: '3px',
                  }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--ax-text-subtle)', marginTop: '4px' }}>
                  <span>Execution Progress</span>
                  <span>{Math.round((st.activeInstallations / st.totalSites) * 100)}%</span>
                </div>
              </div>
            </div>

            <div className="ax-card__footer" style={{ padding: '10px 16px', borderTop: '1px solid var(--ax-border-subtle)', background: '#f8fafc' }}>
              <button
                type="button"
                className="ax-btn ax-btn--ghost ax-btn--sm"
                style={{ width: '100%', justifyContent: 'center', fontWeight: 600, fontSize: '12px', color: 'var(--ax-accent)' }}
                onClick={() => {
                  setSelectedState(st.state);
                  if (st.state === 'Uttar Pradesh') navigate('/up/survey/ssl/view-data');
                  else if (st.state === 'Punjab') navigate('/v/punjab/ssl/installation/dashboard');
                  else if (st.state === 'Jammu & Kashmir') navigate('/jammu/installation/srt-70mw/dashboard');
                  else navigate('/assam/swp/dashboard');
                }}
              >
                Open {st.state} Modules →
              </button>
            </div>
          </div>
        ))}

        {/* 6. Charts Section: State Distribution & Status Donut */}
        <div className="ax-card ax-col--6" style={{ borderRadius: 'var(--ax-radius-lg)', background: 'var(--ax-bg-surface)' }}>
          <div className="ax-card__header" style={{ padding: '14px 18px', borderBottom: '1px solid var(--ax-border-subtle)' }}>
>>>>>>> 70f527ba60f555fe6ad1fa61874f359bd66bf9d7
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Distribution Analytics</span>
              <h2 className="ax-card__title">State-Wise Work Order Distribution</h2>
              <p className="ax-card__subtitle">{num(visibleStateSummaries.reduce((a, s) => a + s.totalSites, 0))} sites across {visibleStateSummaries.length} states</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, minHeight: chartH }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
              <ApexChart
                key={`state-${chartH}`}
                type="bar"
                height={chartH}
                legend="none"
                ariaLabel="Total sites per state"
                series={[{ name: 'Total Sites', data: visibleStateSummaries.map((s) => s.totalSites) }]}
                apex={{
                  colors: [LIGHT_BLUE, LIGHT_GREEN, LIGHT_AMBER, '#ef6a6a', '#a78bfa', '#38bdf8', '#fb923c', '#4ade80', '#f43f5e'],
                  plotOptions: { bar: { borderRadius: 6, columnWidth: '45%', distributed: true } },
                  dataLabels: { enabled: false },
                  xaxis: { categories: visibleStateSummaries.map((s) => s.state), labels: { style: { fontSize: '11px' } } },
                  yaxis: { min: 0, forceNiceScale: true, labels: { style: { fontSize: '11px' } } },
                  legend: { show: false },
                }}
              />
            </Suspense>
          </div>
        </section>

        <StatusDonutCard
          eyebrow="Status Breakdown"
          title="Operations Status Overview"
          totalLabel="Items"
          total={donutTotal}
          labels={['Active Install', 'Surveys Done', 'AMC Lights', 'Complaints']}
          series={donutSeries}
          colors={[LIGHT_GREEN, LIGHT_BLUE, LIGHT_AMBER, '#ef6a6a']}
          donutH={donutH}
          items={[
            { label: 'Active Install', sub: 'Solar installations active', v: donutSeries[0], color: LIGHT_GREEN },
            { label: 'Surveys Done', sub: 'Verified survey records', v: donutSeries[1], color: LIGHT_BLUE },
            { label: 'AMC Lights', sub: 'Maintenance SLA', v: donutSeries[2], color: LIGHT_AMBER },
            { label: 'Complaints', sub: 'Pending field claims', v: donutSeries[3], color: '#ef6a6a' },
          ]}
        />

        {/* State portals */}
        <div className="ax-col--12">
          <div className="ax-cluster" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--ax-space-2)' }}>
            <h4 style={sectionHeadStyle}>Integrated Regional Operations &amp; State Portals</h4>
            <span className="ax-badge ax-badge--soft ax-badge--neutral ax-badge--pill">Contractor Mode: <b>Direct State Access</b></span>
          </div>
        </div>

        {visibleStateSummaries.map((st) => {
          const pct = Math.round((st.activeInstallations / st.totalSites) * 100);
          return (
            <section key={st.state} className="ax-card ax-col--3" role="region" aria-label={`${st.state} operations`}>
              <div className="ax-card__header">
                <div className="ax-card__titles" style={{ minWidth: 0 }}>
                  <span className="ax-card__eyebrow">Regional Operations</span>
                  <h2 className="ax-card__title">{st.state}</h2>
                </div>
                <span className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{num(st.totalSites)} Sites</span>
              </div>
              <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
                {[
                  { l: 'Active Installations', v: st.activeInstallations, c: 'var(--ax-viz-emerald)' },
                  { l: 'Verified Surveys', v: st.surveysDone, c: 'var(--ax-viz-cyan)' },
                  { l: 'AMC Maintenance', v: st.amcUnits, c: 'var(--ax-viz-amber)' },
                  { l: 'Open Complaints', v: st.complaints, c: 'var(--ax-viz-red)' },
                ].map((r) => (
                  <div key={r.l} className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                    <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>{r.l}</span>
                    <b className="ax-num" style={{ color: r.c }}>{num(r.v)}</b>
                  </div>
                ))}
                <div>
                  <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Execution Progress</span>
                    <span className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{pct}%</span>
                  </div>
                  <div className="ax-progress ax-progress--sm"><div className="ax-progress__track"><div className="ax-progress__fill" style={{ width: `${pct}%`, background: 'var(--ax-accent)' }} /></div></div>
                </div>
              </div>
              <div className="ax-card__footer" style={footerStyle}>
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedProject(key)}
                  className={`ax-btn ax-btn--xs ${isActive ? 'ax-btn--primary' : 'ax-btn--secondary'}`}
                  style={{
                    height: 24,
                    fontSize: '11px',
                    padding: '0 8px',
                    borderRadius: 12,
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {key === 'All' ? 'All Projects' : key}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Vendor Portal Operations Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">KLK Solar ERP · Vendor Portal</p>
              <h2 className="ax-card__title">Welcome back, {user?.name || 'Vendor Partner'}</h2>
              <p className="ax-welcome__lede">
                {selectedState !== 'All' ? (
                  <>
                    Vendor Portal overview for <b>{selectedState}</b>: <b>{num(visibleProjectCount)} project modules</b> active
                    {selectedProject !== 'All' ? <> under <b>{selectedProject}</b></> : null}, with <b>{num(dashboard.assignedProjects)}</b> assigned projects and <b>{num(totalComplaints)}</b> total complaints.
                  </>
                ) : (
                  <>
                    Vendor Portal execution overview: <b>{num(visibleProjectCount)} project modules</b> active across <b>{num(visibleStateCount)} states</b>.
                    <b> {num(dashboard.assignedProjects)}</b> assigned projects, <b>{num(openComplaints)}</b> open complaints, and <b>{num(closedComplaints)}</b> closed complaints.
                  </>
                )}
              </p>
            </div>

            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>{selectedState !== 'All' ? 'Selected State' : 'Total States'}</dt>
                <dd className="ax-num" style={{ fontSize: selectedState !== 'All' ? '1.1rem' : undefined }}>
                  {selectedState !== 'All' ? selectedState : num(visibleStateCount)}
                </dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>
                  {selectedState !== 'All' ? 'Active Filter Scope' : 'Operational Footprint'}
                </small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Total Projects</dt>
                <dd className="ax-num">{num(visibleProjectCount)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--asw-primary)' }}>Active State Modules</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Assigned Projects</dt>
                <dd className="ax-num">{num(dashboard.assignedProjects)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald, #10b981)' }}>{assignmentRate}% Assigned</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Complaints</dt>
                <dd className="ax-num">{num(totalComplaints)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-amber, #f59e0b)' }}>{num(openComplaints)} Open · {num(closedComplaints)} Closed</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4. Core KPI Cards */}
        <KpiCard
          icon={I_PIN}
          tone="accent"
          label="Total States"
          value={num(visibleStateCount)}
          unit="States"
          sub="Active operational regions"
          spark={countSpark}
        />

        <KpiCard
          icon={I_BOLT}
          tone="emerald"
          label="Total Projects"
          value={num(visibleProjectCount)}
          unit="Projects"
          sub="State × project modules"
          spark={countSpark}
        />

        <KpiCard
          icon={I_DONE}
          tone="cyan"
          label="Assigned Projects"
          value={num(dashboard.assignedProjects)}
          unit="Projects"
          sub="Currently assigned to vendor"
          badge={`${assignmentRate}%`}
        />

        <KpiCard
          icon={I_DOC}
          tone="violet"
          label="Active State Labels"
          value={num(dashboard.stateLabels.length || visibleProjectCount)}
          unit="Modules"
          sub="Configured portal modules"
        />

        <KpiCard
          icon={I_ALERT}
          tone="amber"
          label="Total Complaints"
          value={num(totalComplaints)}
          unit="Tickets"
          sub={`${num(openComplaints)} Open · ${num(closedComplaints)} Closed`}
          onClick={() => navigate('/v/complaints')}
        />

        <KpiCard
          icon={I_CLOCK}
          tone="red"
          label="Open Complaints"
          value={num(openComplaints)}
          unit="Pending"
          sub="Awaiting resolution"
          onClick={() => navigate('/v/complaints')}
        />

        <KpiCard
          icon={I_SHIELD}
          tone="emerald"
          label="Closed Complaints"
          value={num(closedComplaints)}
          unit="Resolved"
          sub="Completed complaint tickets"
          badge={`${resolutionRate}%`}
          onClick={() => navigate('/v/complaints')}
        />

        <KpiCard
          icon={I_BOLT}
          tone="cyan"
          label="Project Categories"
          value={num(categoryCounts.length)}
          unit="Types"
          sub="SWP, SSL, SRT, RESCO, SHL"
        />

        {/* 5. Charts Section (Bar + Donut) */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="State wise project distribution">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">State-Wise Project Modules</h2>
              <p className="ax-card__subtitle">{num(visibleProjectCount)} active project modules across {num(visibleStateCount)} states</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
                <span className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                  <i style={{ width: 10, height: 10, borderRadius: 2, background: LIGHT_BLUE, display: 'inline-block' }} />
                  <small style={{ color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-xs)' }}>Active Projects</small>
                </span>
              </div>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {chartStates.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`vp-state-chart-${chartH}-${chartStates.map((s) => `${s.state}-${s.projectCount}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="none"
                  ariaLabel="State-wise active project modules"
                  series={[
                    { name: 'Active Projects', data: chartStates.map((s) => s.projectCount) },
                  ]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '40%' } },
                    xaxis: {
                      categories: chartStates.map((s) => s.state),
                      labels: { style: { fontSize: '11px' }, rotate: -35 },
                    },
                    yaxis: {
                      title: { text: 'Project Modules (Nos.)', style: { color: 'var(--ax-text-muted)' } },
                    },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)', gap: 8 }}>
                <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>{loading ? 'Loading vendor dashboard...' : 'No state project data available.'}</span>
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Project category distribution">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Module Distribution</span>
              <h2 className="ax-card__title">Category Breakdown</h2>
              <p className="ax-card__subtitle">Total {num(visibleProjectCount)} Active Modules</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {topCategories.length > 0 ? (
              <>
                <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
                  <ApexChart
                    key={`vp-donut-${donutH}-${topCategories.map((c) => `${c.name}-${c.count}`).join('-')}`}
                    type="donut"
                    height={donutH}
                    legend="none"
                    ariaLabel="Project category distribution"
                    series={topCategories.map((c) => c.count)}
                    apex={{
                      labels: topCategories.map((c) => c.name),
                      colors: donutColors.slice(0, topCategories.length),
                      stroke: { width: 0 },
                      plotOptions: {
                        pie: {
                          donut: {
                            size: '72%',
                            labels: {
                              show: true,
                              name: { fontFamily: 'var(--ax-font-sans)' },
                              value: { fontFamily: 'var(--ax-font-mono)', fontWeight: 600 },
                              total: { show: true, label: 'Modules', formatter: () => num(visibleProjectCount) },
                            },
                          },
                        },
                      },
                    }}
                  />
                </Suspense>
                <ul className="ax-list ax-list--compact" style={{ marginTop: 'var(--ax-space-3)' }}>
                  {topCategories.map((c, idx) => (
                    <li key={c.name} className="ax-list__row" style={{ border: 0, paddingInline: 0 }}>
                      <span className="ax-list__leading">
                        <i style={{ width: 9, height: 9, borderRadius: 3, background: donutColors[idx % donutColors.length], display: 'inline-block' }} />
                      </span>
                      <span className="ax-list__content">
                        <span className="ax-list__title" style={{ fontWeight: 'var(--ax-weight-medium)' }}>{c.name}</span>
                        <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>Active states</span>
                      </span>
                      <span className="ax-list__trailing ax-num" style={{ color: 'var(--ax-text-strong)', fontWeight: 600 }}>
                        {num(c.count)} ({pctOf(c.count, visibleProjectCount || 1)}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div style={{ height: donutH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                {loading ? 'Loading categories...' : 'No category data available.'}
              </div>
            )}
          </div>
        </section>

        {/* 6. State-Wise Active Projects Register + Portal Milestones */}
        <section className="ax-card ax-col--8" role="region" aria-label="State wise active projects table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">State-Wise Project Matrix</h2>
              <p className="ax-card__subtitle">Active solar project modules enabled per state</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <SearchInput value={tableQuery} onChange={setTableQuery} placeholder="Search state or project..." ariaLabel="Search states" />
                <TableExportToolbar
                  onCopy={() => copyToClipboard(tableRows, exportCols)}
                  onExportCSV={() => exportToCSV(tableRows, exportCols, `${fileBase}_${stamp}`)}
                  onExportExcel={() => exportToExcel(tableRows, exportCols, `${fileBase}_${stamp}`)}
                  onExportPDF={() => exportToPDF(tableRows, exportCols, fileTitle)}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">State</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Projects Count</th>
                  <th className="ax-table__th" scope="col">Enabled Modules</th>
                  <th className="ax-table__th ax-table__th--num" scope="col">Share</th>
                </tr>
              </thead>
              <tbody>
                {pagedStates.map((row, idx) => (
                  <tr key={row.state} className="ax-table__row">
                    <td className="ax-table__td">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 'var(--ax-weight-semibold)', color: 'var(--ax-text-strong)' }}>
                      <b>{row.state}</b>
                    </td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE, fontWeight: 700 }}>
                      {num(row.projectCount)}
                    </td>
                    <td className="ax-table__td">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {row.projects.length > 0 ? row.projects.map((proj) => {
                          const route = STATE_ROUTE_MAP[`${row.state}:${proj}`];
                          return route ? (
                            <Link
                              key={proj}
                              to={route}
                              className="ax-badge ax-badge--soft ax-badge--info"
                              style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}
                              title={`Open ${row.state} ${proj} Dashboard`}
                            >
                              {proj} ↗
                            </Link>
                          ) : (
                            <span
                              key={proj}
                              className="ax-badge ax-badge--soft ax-badge--neutral"
                              style={{ padding: '3px 8px', fontSize: 11, fontWeight: 600 }}
                            >
                              {proj}
                            </span>
                          );
                        }) : <span style={{ color: 'var(--ax-text-muted)' }}>—</span>}
                      </div>
                    </td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN, fontWeight: 600 }}>
                      {pctOf(row.projectCount, visibleProjectCount || 1)}%
                    </td>
                  </tr>
                ))}
                {!loading && pagedStates.length === 0 && (
                  <tr>
                    <td className="ax-table__td" colSpan={5} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                      No states match the filter criteria.
                    </td>
                  </tr>
                )}
                {pagedStates.length > 0 && (
                  <tr className="ax-table__row" style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 'var(--ax-weight-bold)' }}>
                    <td className="ax-table__td" />
                    <td className="ax-table__td" style={{ color: 'var(--ax-text-strong)' }}>Total ({tableRows.length} States)</td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_BLUE }}>
                      {num(tableRows.reduce((a, r) => a + r.projectCount, 0))}
                    </td>
                    <td className="ax-table__td" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>
                      {num(dashboard.stateLabels.length || visibleProjectCount)} State-Project Modules
                    </td>
                    <td className="ax-table__td ax-table__td--num ax-num" style={{ color: LIGHT_GREEN }}>100%</td>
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

        <section className="ax-card ax-col--4" role="region" aria-label="Vendor Portal milestones and quick actions">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Operational Summary</span>
              <h2 className="ax-card__title">Portal Milestones</h2>
              <p className="ax-card__subtitle">Coverage & complaint resolution health</p>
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
                Quick Portal Actions
              </span>
              <Link to="/v/progress/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Add Daily Progress</span><span>+</span>
              </Link>
              <Link to="/v/progress/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>View Progress Reports</span><span>→</span>
              </Link>
              <Link to="/v/complaints" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Manage Complaints</span><span>→</span>
              </Link>
              <Link to="/v/users" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ justifyContent: 'space-between' }}>
                <span>Manage Sub-Users</span><span>→</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default VPortalDashboard;
