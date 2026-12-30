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
import { mainPortalService } from '../../shared/mainPortalService';
import { DELHI_MAIN_APIS } from '../../Main_Portal_APIS/Delhi_Main_API';
import { DashboardTableSection } from '../../shared/common_dashboard/DashboardTableSection';
import { TABLE_CARD_CSS } from '../../shared/mainPortalUi';
import type { MainPortalDashboardTableSectionDef } from '../../shared/mainPortalTypes';

const ApexChart = lazy(() =>
  import('../../../charts/ApexChart').then((m) => ({ default: m.ApexChart }))
);

const LIGHT_BLUE = '#2563eb';
const LIGHT_GREEN = '#10b981';
const LIGHT_CYAN = '#0891b2';
const LIGHT_AMBER = '#f59e0b';
const LIGHT_VIOLET = '#7c3aed';
const LIGHT_RED = '#ef4444';

const num = (x: unknown) => Number(x || 0).toLocaleString('en-IN');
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

const PAGE_CSS = `
  .dl-survey-dash {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
  }
  .dl-survey-dash .ax-page-head { margin-block-end: 10px; }
  .dl-survey-dash .ax-page-head .ax-breadcrumb { margin-block-end: 4px; }
  .dl-survey-dash .ax-dash-grid { margin-top: 0; }
  .dl-survey-dash .ax-card { min-width: 0; }
  .dl-survey-dash .ax-card__footer { width: 100%; box-sizing: border-box; }
  .dl-survey-dash .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .dl-survey-dash .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }
  .dl-survey-dash .ax-card__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .dl-survey-dash .ax-card__titles { flex: 1 1 220px; min-width: 200px; max-width: 100%; }
  .dl-survey-dash .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
  }
  .dl-survey-dash .ax-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .dl-survey-dash .ax-table { min-width: 720px; }
  .dl-survey-dash .asw-interactive-kpi {
    cursor: pointer;
    transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
  }
  .dl-survey-dash .asw-interactive-kpi:hover {
    transform: translateY(-2px);
    box-shadow: var(--ax-shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
    border-color: rgba(37, 99, 235, 0.35) !important;
  }
  @media (max-width: 1100px) {
    .dl-survey-dash .ax-col--8,
    .dl-survey-dash .ax-col--6,
    .dl-survey-dash .ax-col--4 { grid-column: span 12; }
    .dl-survey-dash .ax-col--3 { grid-column: span 6; }
  }
  @media (max-width: 760px) {
    .dl-survey-dash {
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      box-sizing: border-box;
      padding: 10px 12px 18px !important;
    }
    .dl-survey-dash .ax-page-head__actions { display: none !important; }
    .dl-survey-dash .ax-dash-grid { gap: 12px !important; }
    .dl-survey-dash .ax-welcome { padding: 0 !important; }
    .dl-survey-dash .ax-welcome__body { padding: 14px !important; gap: 12px !important; flex-direction: column !important; align-items: stretch !important; }
    .dl-survey-dash .ax-welcome__stats {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important;
      width: 100% !important;
      margin: 0 !important;
    }
    .dl-survey-dash .ax-welcome__stat {
      background: var(--ax-surface-subtle, #f8fafc) !important;
      border: 1px solid var(--ax-border-subtle, #e2e8f0) !important;
      border-radius: 10px !important;
      padding: 10px 12px !important;
      min-width: 0 !important;
    }
    .dl-survey-dash .ax-col--3 { grid-column: span 6 !important; }
    .dl-survey-dash .ax-card__header { flex-direction: column; align-items: stretch; gap: 8px; padding: 12px 14px 8px !important; }
    .dl-survey-dash .ax-card__body { padding: 0 14px 14px !important; }
    .dl-survey-dash .ax-card__actions,
    .dl-survey-dash .ax-card__actions .ax-cluster {
      width: 100%;
      margin-left: 0;
      justify-content: flex-start !important;
    }
    .dl-survey-dash .ax-card__actions .ax-search,
    .dl-survey-dash .ax-card__actions [class*="search"] {
      flex: 1 1 100% !important;
      max-width: 100% !important;
    }
  }
  @media (max-width: 350px) {
    .dl-survey-dash .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .dl-survey-dash .ax-col--3 { grid-column: span 12 !important; }
  }
  ${TABLE_CARD_CSS}
`;

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_CLOCK = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 7v5l3 3" /></>);
const I_SHIELD = svg(<><path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3" /><path d="M9 12l2 2l4 -4" /></>);
const I_X = svg(<><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M10 10l4 4m0 -4l-4 4" /></>);
const I_BOLT = svg(<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" />);
const I_DOC = svg(<><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" /><path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" /></>);
const I_CAL = svg(<><rect x="4" y="5" width="16" height="16" rx="2" /><line x1="16" y1="3" x2="16" y2="7" /><line x1="8" y1="3" x2="8" y2="7" /><line x1="4" y1="11" x2="20" y2="11" /></>);

type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'red';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
  red: { bg: 'color-mix(in oklab, var(--ax-viz-red, #ef4444) 14%, transparent)', fg: '#dc2626' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  unit,
  sub,
  badge,
  onClick,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: string;
  unit?: string;
  sub: string;
  badge?: string;
  onClick?: () => void;
}) {
  const t = TONE[tone];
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
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ax-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {label}
            </span>
          </div>
          {badge && (
            <span className="ax-kpi__delta ax-kpi__delta--up" style={{ fontSize: 11, padding: '1px 6px', flexShrink: 0 }}>
              {badge}
            </span>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)', fontVariantNumeric: 'tabular-nums' }}>
            {value} {unit && <small style={{ fontSize: 11, fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', marginTop: 2, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {sub}
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatRow {
  name: string;
  total: number;
  completed: number;
  pending: number;
  feasible: number;
  not_feasible: number;
  total_capacity: number;
}

interface TrendPoint {
  label: string;
  total: number;
}

interface RecentSurvey {
  id: number;
  beneficiary_name: string;
  district: string;
  survey_status: number;
  user?: { id?: number; name?: string } | null;
}

export function DelhiSrtSurveyDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [notice, setNotice] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [payload, setPayload] = useState<Record<string, any>>({});

  const chartH = useChartHeight(310, 240);
  const donutH = useChartHeight(225, 200);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    const res = await mainPortalService.fetchDashboard(DELHI_MAIN_APIS.DASHBOARDS.SRT_SURVEY.dashboard);
    setPayload(res.summary || {});
    setApiConnected(res.apiConnected);
    setNotice(res.notice || '');
    setUpdatedAt(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const metrics = useMemo(() => {
    const total = Number(payload.total_survey ?? 0);
    const completed = Number(payload.completed_survey ?? 0);
    const pending = Number(payload.pending_survey ?? Math.max(0, total - completed));
    const feasible = Number(payload.feasible_survey ?? 0);
    const notFeasible = Number(payload.not_feasible_survey ?? Math.max(0, total - feasible));
    const today = Number(payload.today_survey ?? 0);
    const thisMonth = Number(payload.this_month_survey ?? 0);
    const totalCapacity = Number(payload.total_capacity ?? 0);
    const feasibleCapacity = Number(payload.feasible_capacity ?? 0);
    const totalSanctionedLoad = Number(payload.total_sanctioned_load ?? 0);
    const docsComplete = Number(payload.docs_complete ?? 0);
    return {
      total,
      completed,
      pending,
      feasible,
      notFeasible,
      today,
      thisMonth,
      totalCapacity,
      feasibleCapacity,
      totalSanctionedLoad,
      docsComplete,
    };
  }, [payload]);

  const districtStats: StatRow[] = useMemo(() => {
    const list = Array.isArray(payload.districtStats) ? payload.districtStats : [];
    return list.map((d: any) => ({
      name: String(d.name ?? d.district ?? 'Unknown'),
      total: Number(d.total ?? 0),
      completed: Number(d.completed ?? 0),
      pending: Number(d.pending ?? 0),
      feasible: Number(d.feasible ?? 0),
      not_feasible: Number(d.not_feasible ?? 0),
      total_capacity: Number(d.total_capacity ?? 0),
    }));
  }, [payload.districtStats]);

  const divisionStats: StatRow[] = useMemo(() => {
    const list = Array.isArray(payload.divisionStats) ? payload.divisionStats : [];
    return list.map((d: any) => ({
      name: String(d.name ?? d.division ?? 'Unknown'),
      total: Number(d.total ?? 0),
      completed: Number(d.completed ?? 0),
      pending: Number(d.pending ?? 0),
      feasible: Number(d.feasible ?? 0),
      not_feasible: Number(d.not_feasible ?? 0),
      total_capacity: Number(d.total_capacity ?? 0),
    }));
  }, [payload.divisionStats]);

  const monthlyTrend: TrendPoint[] = useMemo(() => {
    const list = Array.isArray(payload.monthlyTrend) ? payload.monthlyTrend : [];
    return list.map((m: any) => ({
      label: String(m.label ?? m.month ?? ''),
      total: Number(m.total ?? 0),
    }));
  }, [payload.monthlyTrend]);

  const recentSurveys: RecentSurvey[] = useMemo(() => {
    const list = Array.isArray(payload.recentSurveys) ? payload.recentSurveys : [];
    return list;
  }, [payload.recentSurveys]);

  const tableSection: MainPortalDashboardTableSectionDef = useMemo(
    () => ({
      id: 'dl-survey-summary',
      eyebrow: 'Geographic & Utility Breakdown',
      searchPlaceholder: 'Search district or division...',
      tabs: [
        {
          key: 'districtStats',
          label: 'District Wise',
          title: 'District Wise Survey Summary',
          subtitle: 'Click any district row to view its SRT survey records',
          dataKey: 'districtStats',
          showSrNo: true,
          skipDistrictFilter: true,
          minWidth: 780,
          initialPageSize: 25,
          onRowClick: (r) =>
            navigate(`/main-portal/delhi/srt/survey/view?district=${encodeURIComponent(String(r.name || ''))}`),
          totalLabel: (rows) => `Total (${rows.length} Districts)`,
          columns: [
            { key: 'name', header: 'District', bold: true, getValue: (r) => String(r.name || '—') },
            {
              key: 'total',
              header: 'Total Surveys',
              numeric: true,
              accent: true,
              getValue: (r) => num(r.total),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.total || 0), 0)),
            },
            {
              key: 'completed',
              header: 'Completed',
              numeric: true,
              color: LIGHT_GREEN,
              getValue: (r) => num(r.completed),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.completed || 0), 0)),
            },
            {
              key: 'pending',
              header: 'Pending',
              numeric: true,
              color: LIGHT_AMBER,
              getValue: (r) => num(r.pending),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.pending || 0), 0)),
            },
            {
              key: 'feasible',
              header: 'Feasible',
              numeric: true,
              color: LIGHT_CYAN,
              getValue: (r) => num(r.feasible),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.feasible || 0), 0)),
            },
            {
              key: 'not_feasible',
              header: 'Not Feasible',
              numeric: true,
              color: LIGHT_RED,
              getValue: (r) => num(r.not_feasible),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.not_feasible || 0), 0)),
            },
            {
              key: 'total_capacity',
              header: 'Total Capacity (kW)',
              numeric: true,
              color: LIGHT_VIOLET,
              getValue: (r) => num(r.total_capacity),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.total_capacity || 0), 0)),
            },
          ],
        },
        {
          key: 'divisionStats',
          label: 'Division Wise',
          title: 'Division Wise Survey Summary',
          subtitle: 'Click any division row to inspect its SRT surveys',
          dataKey: 'divisionStats',
          showSrNo: true,
          skipDistrictFilter: true,
          minWidth: 780,
          initialPageSize: 25,
          onRowClick: (r) =>
            navigate(`/main-portal/delhi/srt/survey/view?division=${encodeURIComponent(String(r.name || ''))}`),
          totalLabel: (rows) => `Total (${rows.length} Divisions)`,
          columns: [
            { key: 'name', header: 'Division', bold: true, getValue: (r) => String(r.name || '—') },
            {
              key: 'total',
              header: 'Total Surveys',
              numeric: true,
              accent: true,
              getValue: (r) => num(r.total),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.total || 0), 0)),
            },
            {
              key: 'completed',
              header: 'Completed',
              numeric: true,
              color: LIGHT_GREEN,
              getValue: (r) => num(r.completed),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.completed || 0), 0)),
            },
            {
              key: 'pending',
              header: 'Pending',
              numeric: true,
              color: LIGHT_AMBER,
              getValue: (r) => num(r.pending),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.pending || 0), 0)),
            },
            {
              key: 'feasible',
              header: 'Feasible',
              numeric: true,
              color: LIGHT_CYAN,
              getValue: (r) => num(r.feasible),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.feasible || 0), 0)),
            },
            {
              key: 'not_feasible',
              header: 'Not Feasible',
              numeric: true,
              color: LIGHT_RED,
              getValue: (r) => num(r.not_feasible),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.not_feasible || 0), 0)),
            },
            {
              key: 'total_capacity',
              header: 'Total Capacity (kW)',
              numeric: true,
              color: LIGHT_VIOLET,
              getValue: (r) => num(r.total_capacity),
              getFooterValue: (rs) => num(rs.reduce((a, x) => a + Number(x.total_capacity || 0), 0)),
            },
          ],
        },
      ],
    }),
    [navigate]
  );

  const tablePayload = useMemo(
    () => ({ districtStats, divisionStats }),
    [districtStats, divisionStats]
  );

  const completedPct = pctOf(metrics.completed, metrics.total);
  const feasiblePct = pctOf(metrics.feasible, metrics.total);
  const docsPct = pctOf(metrics.docsComplete, metrics.total);
  const capPct = pctOf(metrics.feasibleCapacity, metrics.totalCapacity);

  const milestones = [
    { label: '1. Completed Surveys', v: metrics.completed, of: metrics.total || 1, color: LIGHT_GREEN },
    { label: '2. Feasible Sites', v: metrics.feasible, of: metrics.total || 1, color: LIGHT_BLUE },
    { label: '3. Documents Complete', v: metrics.docsComplete, of: metrics.total || 1, color: LIGHT_CYAN },
    { label: '4. Feasible Capacity (kW)', v: metrics.feasibleCapacity, of: metrics.totalCapacity || 1, color: LIGHT_VIOLET },
  ];

  const stamp = new Date().toISOString().slice(0, 10);

  if (loading && !updatedAt) {
    return (
      <div className="solar-erp-page dl-survey-dash">
        <PageHead title="Delhi SRT Survey Dashboard" subtitle="Loading Delhi SRT Survey analytics..." />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="solar-erp-page dl-survey-dash">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="Delhi SRT Survey Dashboard"
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Site Survey Analytics, Feasibility, Capacity &amp; District Breakdown across Delhi
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Delhi', href: '/state/delhi' },
          { label: 'Dashboards' },
          { label: 'Delhi SRT Survey' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/main-portal/delhi/srt/survey/upload" className="ax-btn ax-btn--secondary ax-btn--sm">
              Import Excel/CSV
            </Link>
            <Link to="/main-portal/delhi/srt/survey/view" className="ax-btn ax-btn--secondary ax-btn--sm">
              View Surveys
            </Link>
            <Link to="/main-portal/delhi/srt/survey/add" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Add Survey</span>
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid">
        {!apiConnected && (
          <div className="ax-col--12" style={{ padding: '10px 14px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span><strong>Dashboard API Warning:</strong> {notice || 'Unable to load Delhi SRT survey dashboard.'}</span>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => void loadDashboard()}>
              Retry
            </button>
          </div>
        )}

        {/* Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12" role="region" aria-label="Delhi SRT Survey Overview">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Delhi · SRT Site Survey</p>
              <h2 className="ax-card__title">Delhi SRT Survey Overview</h2>
              <p className="ax-welcome__lede">
                <b>{num(metrics.total)}</b> total surveys recorded across <b>{districtStats.length}</b> districts and{' '}
                <b>{divisionStats.length}</b> divisions. <b>{num(metrics.completed)} ({completedPct}%)</b> completed,{' '}
                <b>{num(metrics.feasible)} ({feasiblePct}%)</b> feasible, representing{' '}
                <b>{num(metrics.feasibleCapacity)} kW</b> feasible capacity out of <b>{num(metrics.totalCapacity)} kW</b>.
              </p>
            </div>
            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Surveys</dt>
                <dd className="ax-num">{num(metrics.total)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: LIGHT_BLUE }}>{num(metrics.today)} Today · {num(metrics.thisMonth)} Month</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Completed</dt>
                <dd className="ax-num">{num(metrics.completed)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: LIGHT_GREEN }}>{completedPct}% Completed</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Feasible Sites</dt>
                <dd className="ax-num">{num(metrics.feasible)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: LIGHT_CYAN }}>{feasiblePct}% Feasible</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Docs Complete</dt>
                <dd className="ax-num">{num(metrics.docsComplete)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: LIGHT_VIOLET }}>{docsPct}% Documented</small>
              </div>
            </dl>
          </div>
        </section>

        {/* KPI Cards */}
        <KpiCard icon={I_PIN} tone="accent" label="Total Surveys" value={num(metrics.total)} unit="Sites" sub={`${districtStats.length} districts · ${divisionStats.length} divisions`} onClick={() => navigate('/main-portal/delhi/srt/survey/view')} />
        <KpiCard icon={I_DONE} tone="emerald" label="Completed Surveys" value={num(metrics.completed)} unit="Sites" sub="Field survey completed" badge={`${completedPct}%`} onClick={() => navigate('/main-portal/delhi/srt/survey/view?tab=completed')} />
        <KpiCard icon={I_CLOCK} tone="amber" label="Pending Surveys" value={num(metrics.pending)} unit="Sites" sub="Survey in progress / due" onClick={() => navigate('/main-portal/delhi/srt/survey/view?tab=pending')} />
        <KpiCard icon={I_SHIELD} tone="cyan" label="Feasible Surveys" value={num(metrics.feasible)} unit="Sites" sub="Approved technically feasible" badge={`${feasiblePct}%`} onClick={() => navigate('/main-portal/delhi/srt/survey/view?tab=feasible')} />
        <KpiCard icon={I_X} tone="red" label="Not Feasible" value={num(metrics.notFeasible)} unit="Sites" sub="Marked non-feasible" onClick={() => navigate('/main-portal/delhi/srt/survey/view?tab=not_feasible')} />
        <KpiCard icon={I_BOLT} tone="accent" label="Total Capacity" value={num(metrics.totalCapacity)} unit="kW" sub={`${num(metrics.feasibleCapacity)} kW feasible (${capPct}%)`} onClick={() => navigate('/main-portal/delhi/srt/survey/view')} />
        <KpiCard icon={I_BOLT} tone="violet" label="Sanctioned Load" value={num(metrics.totalSanctionedLoad)} unit="kW" sub={`Today: ${num(metrics.today)} · Month: ${num(metrics.thisMonth)}`} onClick={() => navigate('/main-portal/delhi/srt/survey/view')} />
        <KpiCard icon={I_DOC} tone="cyan" label="Documents Complete" value={num(metrics.docsComplete)} unit="Sites" sub="Bill / PAN / Aadhaar / Passbook" badge={`${docsPct}%`} onClick={() => navigate('/main-portal/delhi/srt/survey/view')} />

        {/* District Bar Chart + Feasibility Split Donut */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="District wise survey distribution">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Survey Status</h2>
              <p className="ax-card__subtitle">Completed, Pending &amp; Feasible surveys across Delhi districts</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {districtStats.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`dl-dist-${chartH}-${districtStats.map((d) => `${d.name}-${d.completed}-${d.pending}-${d.feasible}`).join('|')}`}
                  type="bar"
                  height={chartH}
                  legend="top"
                  ariaLabel="District wise survey breakdown"
                  series={[
                    { name: 'Completed', data: districtStats.map((d) => d.completed) },
                    { name: 'Pending', data: districtStats.map((d) => d.pending) },
                    { name: 'Feasible', data: districtStats.map((d) => d.feasible) },
                  ]}
                  apex={{
                    colors: [LIGHT_GREEN, LIGHT_AMBER, LIGHT_BLUE],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '48%' } },
                    xaxis: { categories: districtStats.map((d) => d.name), labels: { style: { fontSize: '11px' }, rotate: -25 } },
                    yaxis: { title: { text: 'Surveys (Nos.)', style: { color: 'var(--ax-text-muted)' } } },
                    chart: {
                      events: {
                        dataPointSelection: (_event: unknown, _chart: unknown, opts: any) => {
                          const dist = districtStats[opts?.dataPointIndex]?.name;
                          if (dist) navigate(`/main-portal/delhi/srt/survey/view?district=${encodeURIComponent(dist)}`);
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                No district statistics available yet.
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Feasibility breakdown">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Technical Feasibility</span>
              <h2 className="ax-card__title">Feasibility Split</h2>
              <p className="ax-card__subtitle">Total {num(metrics.total)} Surveys</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`dl-donut-${donutH}-${metrics.feasible}-${metrics.notFeasible}`}
                type="donut"
                height={donutH}
                legend="none"
                ariaLabel="Feasible vs Not Feasible split"
                series={[metrics.feasible, metrics.notFeasible]}
                apex={{
                  labels: ['Feasible', 'Not Feasible'],
                  colors: [LIGHT_GREEN, LIGHT_RED],
                  stroke: { width: 0 },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: {
                          show: true,
                          total: { show: true, label: 'Surveys', formatter: () => num(metrics.total) },
                        },
                      },
                    },
                  },
                }}
              />
            </Suspense>
            <ul className="ax-list ax-list--compact" style={{ marginTop: 12 }}>
              <li className="ax-list__row" style={{ border: 0, paddingInline: 0 }}>
                <span className="ax-list__leading"><i style={{ width: 9, height: 9, borderRadius: 3, background: LIGHT_GREEN, display: 'inline-block' }} /></span>
                <span className="ax-list__content"><span className="ax-list__title">Feasible Sites</span></span>
                <span className="ax-list__trailing ax-num" style={{ fontWeight: 700 }}>{num(metrics.feasible)} ({feasiblePct}%)</span>
              </li>
              <li className="ax-list__row" style={{ border: 0, paddingInline: 0 }}>
                <span className="ax-list__leading"><i style={{ width: 9, height: 9, borderRadius: 3, background: LIGHT_RED, display: 'inline-block' }} /></span>
                <span className="ax-list__content"><span className="ax-list__title">Not Feasible</span></span>
                <span className="ax-list__trailing ax-num" style={{ fontWeight: 700 }}>{num(metrics.notFeasible)} ({pctOf(metrics.notFeasible, metrics.total)}%)</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Monthly Trend + Milestones */}
        <section className="ax-card ax-card--chart ax-col--8" role="region" aria-label="Monthly survey trend">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Activity Trend</span>
              <h2 className="ax-card__title">Monthly Survey Trend</h2>
              <p className="ax-card__subtitle">Last {monthlyTrend.length} months survey volume across Delhi</p>
            </div>
            <div className="ax-card__actions">
              <span className="ax-badge ax-badge--soft ax-badge--info ax-badge--pill">
                <span style={{ width: 13, height: 13, display: 'inline-flex', marginRight: 4 }}>{I_CAL}</span>
                {num(metrics.thisMonth)} This Month
              </span>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyTrend.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`dl-trend-${chartH}-${monthlyTrend.map((m) => `${m.label}-${m.total}`).join('|')}`}
                  type="area"
                  height={chartH}
                  accent
                  legend="top"
                  ariaLabel="Monthly survey trend"
                  series={[{ name: 'Surveys Logged', data: monthlyTrend.map((m) => m.total) }]}
                  apex={{
                    colors: [LIGHT_BLUE],
                    xaxis: { categories: monthlyTrend.map((m) => m.label) },
                    yaxis: { title: { text: 'Surveys (Nos.)' } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                No monthly trend data returned yet.
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4" role="region" aria-label="Survey milestones">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Progress Health</span>
              <h2 className="ax-card__title">Survey Milestones</h2>
              <p className="ax-card__subtitle">Completion, feasibility &amp; documentation rate</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {milestones.map((m) => {
              const p = pctOf(m.v, m.of);
              return (
                <div key={m.label}>
                  <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
                    <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500, color: 'var(--ax-text-strong)' }}>{m.label}</span>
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

        {/* District & Division Summary Table (Shared DashboardTableSection) */}
        <DashboardTableSection
          section={tableSection}
          payload={tablePayload}
          loading={loading}
          exportBaseName={`delhi_srt_survey_summary_${stamp}`}
        />

        {/* Recent Surveys */}
        <section className="ax-card ax-col--12" role="region" aria-label="Recent Delhi SRT surveys">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Latest Entries</span>
              <h2 className="ax-card__title">Recent Surveys (Latest 10)</h2>
              <p className="ax-card__subtitle">Most recently added Delhi SRT site surveys</p>
            </div>
            <div className="ax-card__actions">
              <Link to="/main-portal/delhi/srt/survey/view" className="ax-btn ax-btn--secondary ax-btn--sm">
                View All Surveys →
              </Link>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" style={{ width: 65 }}>ID</th>
                  <th className="ax-table__th">Beneficiary Name</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Surveyor</th>
                  <th className="ax-table__th">Status</th>
                  <th className="ax-table__th" style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentSurveys.length === 0 ? (
                  <tr>
                    <td className="ax-table__td" colSpan={6} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 20 }}>
                      No recent surveys recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentSurveys.map((r) => {
                    const done = Number(r.survey_status ?? 0) === 1;
                    return (
                      <tr key={r.id} className="ax-table__row">
                        <td className="ax-table__td ax-num">#{r.id}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{r.beneficiary_name}</td>
                        <td className="ax-table__td">{r.district || '—'}</td>
                        <td className="ax-table__td">{r.user?.name || '—'}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ${done ? 'ax-badge--success' : 'ax-badge--warning'} ax-badge--pill`}>
                            {done ? 'Completed' : 'Pending'}
                          </span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'right' }}>
                          <Link
                            to={`/main-portal/delhi/srt/survey/add?edit=${encodeURIComponent(String(r.id))}`}
                            className="ax-btn ax-btn--secondary ax-btn--xs"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default DelhiSrtSurveyDashboard;
