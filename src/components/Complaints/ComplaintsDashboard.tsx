import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../shell/PageHead';
import { Pagination, usePagination, TableExportToolbar, type ExportColumn } from '../../common';
import { SearchInput } from '../../common/search/SearchInput';
import {
  exportRowsCSV,
  copyRowsToClipboard,
  exportRowsExcel,
  exportRowsPDF,
} from '../Vendor-Management/up/Installation/upInstallationShared';
import { ALL_COMPLAINT_MODULES } from './shared';

const ApexChart = lazy(() => import('../charts/ApexChart').then((m) => ({ default: m.ApexChart })));

const LIGHT_BLUE = '#2f7df2';
const LIGHT_GREEN = '#10b981';

const cv = (n: string) =>
  typeof document !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue(n).trim()
    : '';
const num = (x: number) => x.toLocaleString('en-IN');
const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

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
  .solar-erp-page .ax-card__header { display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px; }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title, .solar-erp-page .ax-card__eyebrow, .solar-erp-page .ax-card__subtitle { max-width: none; }
  .solar-erp-page .ax-card__actions { flex: 0 1 auto; min-width: 0; margin-left: auto; display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }
  .solar-erp-page .ax-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; }
  .solar-erp-page .ax-table { min-width: 480px; }
  .solar-erp-page .ax-welcome__lede { max-width: 780px; }
  .solar-erp-page .dle-filter-item { display: flex; align-items: center; gap: 6px; }
  .solar-erp-page .dle-filter-item select { width: 175px; }
  @media (max-width: 1100px) {
    .solar-erp-page .ax-col--8, .solar-erp-page .ax-col--6, .solar-erp-page .ax-col--4 { grid-column: span 12; }
    .solar-erp-page .ax-col--3 { grid-column: span 6; }
  }
  @media (max-width: 760px) {
    .solar-erp-page .ax-welcome__stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .solar-erp-page .ax-card__header { flex-direction: column; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__actions { width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
  }
  @media (max-width: 490px) {
    .solar-erp-page .ax-welcome__stats { grid-template-columns: 1fr !important; }
    .solar-erp-page .ax-col--3 { grid-column: span 12; }
  }
`;

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const I_PIN = svg(<><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" /></>);
const I_MODULES = svg(<><path d="M4 4h6v6h-6z" /><path d="M14 4h6v6h-6z" /><path d="M4 14h6v6h-6z" /><path d="M17 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /></>);
const I_ALERT = svg(<><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" /><path d="M12 17h.01" /></>);
const I_DONE = svg(<><path d="M7 12l5 5l10 -10" /><path d="M2 12l5 5m5 -5l5 -5" /></>);
const I_LIST = svg(<><path d="M9 6l11 0" /><path d="M9 12l11 0" /><path d="M9 18l11 0" /><path d="M5 6l0 .01" /><path d="M5 12l0 .01" /><path d="M5 18l0 .01" /></>);
const I_PLUS = svg(<><path d="M12 5v14" /><path d="M5 12h14" /></>);
const ICON_FILTER = svg(<path d="M4 4h16v2.172a2 2 0 0 1 -.586 1.414l-4.828 4.828v7.586l-4 -2v-5.586l-4.828 -4.828a2 2 0 0 1 -.586 -1.414v-2.172z" />);

const TONE = {
  accent: { bg: 'rgba(var(--ax-accent-rgb), 0.12)', fg: 'var(--ax-accent)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan) 14%, transparent)', fg: 'var(--ax-viz-cyan)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald) 14%, transparent)', fg: 'var(--ax-viz-emerald)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber) 14%, transparent)', fg: 'var(--ax-viz-amber)' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet) 14%, transparent)', fg: 'var(--ax-viz-violet)' },
} as const;

function KpiCard({
  icon,
  tone,
  label,
  value,
  unit,
  sub,
  onClick,
}: {
  icon: ReactNode;
  tone: keyof typeof TONE;
  label: string;
  value: string;
  unit?: string;
  sub: string;
  onClick?: () => void;
}) {
  const t = TONE[tone];
  return (
    <div
      className="ax-card ax-col--3"
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      style={{ borderRadius: 'var(--ax-radius-lg)', background: 'var(--ax-bg-surface)', cursor: onClick ? 'pointer' : undefined }}
    >
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: 28, height: 28, borderRadius: 'var(--ax-radius-md)', background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ width: 16, height: 16, display: 'inline-flex' }}>{icon}</span>
          </span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ax-text-muted)' }}>{label}</span>
        </div>
        <div>
          <div style={{ fontFamily: 'var(--ax-font-display)', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.1, color: 'var(--ax-text-strong)' }}>
            {value} {unit && <small style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ax-text-muted)' }}>{unit}</small>}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--ax-text-muted)', marginTop: '2px', fontWeight: 500 }}>{sub}</div>
        </div>
      </div>
    </div>
  );
}

export function ComplaintsDashboard() {
  const navigate = useNavigate();
  const [selectedState, setSelectedState] = useState('All');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const states = useMemo(
    () => Array.from(new Set(ALL_COMPLAINT_MODULES.map((m) => m.stateLabel))),
    []
  );

  const filteredModules = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return ALL_COMPLAINT_MODULES.filter((m) => {
      if (selectedState !== 'All' && m.stateLabel !== selectedState) return false;
      if (!q) return true;
      return (
        m.stateLabel.toLowerCase().includes(q) ||
        m.categoryLabel.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [deferredQuery, selectedState]);

  const { paged, curPage, pageSize, totalItems, setPage, setPageSize } = usePagination(
    filteredModules,
    { initialPageSize: 15 }
  );

  useEffect(() => {
    setPage(1);
  }, [selectedState, query, setPage]);

  const byState = useMemo(() => {
    const map = new Map<string, { state: string; total: number; liveApi: number }>();
    ALL_COMPLAINT_MODULES.forEach((m) => {
      const entry = map.get(m.stateLabel) || { state: m.stateLabel, total: 0, liveApi: 0 };
      entry.total += 1;
      if (m.api.list || m.api.create) entry.liveApi += 1;
      map.set(m.stateLabel, entry);
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }, []);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    filteredModules.forEach((m) => {
      map.set(m.categoryLabel, (map.get(m.categoryLabel) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [filteredModules]);

  const liveCount = useMemo(
    () => filteredModules.filter((m) => Boolean(m.api.list || m.api.create)).length,
    [filteredModules]
  );

  const exportCols: ExportColumn<(typeof ALL_COMPLAINT_MODULES)[number]>[] = [
    { header: 'State', accessor: 'stateLabel' },
    { header: 'Category', accessor: 'categoryLabel' },
    { header: 'Module Key', accessor: 'id' },
    { header: 'Dashboard Route', accessor: (r) => r.routes.dashboard },
    { header: 'Add Route', accessor: (r) => r.routes.add },
    { header: 'View Route', accessor: (r) => r.routes.view },
  ];

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="Complaint Management Dashboard"
        breadcrumbs={[{ label: 'Complaints Desk', href: '/complaint-dashboard' }, { label: 'Dashboard' }]}
        subtitle={
          <span style={{ display: 'inline-block', fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Unified Complaints Desk · {states.length} States · {ALL_COMPLAINT_MODULES.length} Project Modules
          </span>
        }
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> States: {states.length}
            </span>
            <Link to="/up-kusum-b-complaint" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + UP Kusum B
            </Link>
            <Link to="/view-up-kusum-b-complaint" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View UP Kusum B
            </Link>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
    

        {/* Executive Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">KLK Solar ERP · Complaints Desk</p>
              <h2 className="ax-welcome__title">Unified Complaints Command Center</h2>
              <p className="ax-welcome__lede">
                Manage breakdown tickets, vendor assignments, and closer approvals across{' '}
                <b>{states.length} States</b> and <b>{ALL_COMPLAINT_MODULES.length} Program Portals</b> using one standardized form, table, and dashboard engine.
              </p>
              <div className="ax-welcome__actions">
                <Link to="/kusum-b-complaint-dashboard/up" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  UP Kusum B Dashboard
                </Link>
                <Link to="/kusum-c-complaint-dashboard/up" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  UP Kusum C Dashboard
                </Link>
                <Link to="/ongrid-complaint-dashboard/up" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
                  UP OnGrid Dashboard
                </Link>
              </div>
            </div>
            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Portals</dt>
                <dd className="ax-num">{ALL_COMPLAINT_MODULES.length}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-emerald)' }}>{states.length} States</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Live API Wired</dt>
                <dd className="ax-num">{liveCount}</dd>
<<<<<<< HEAD
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-accent)' }}>{liveCount} of {ALL_COMPLAINT_MODULES.length} active</small>
=======
<<<<<<< HEAD
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-accent)' }}>{liveCount} of {ALL_COMPLAINT_MODULES.length} active</small>
=======
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-accent)' }}>Kusum B, C, OnGrid</small>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
              </div>
              <div className="ax-welcome__stat">
                <dt>Program Types</dt>
                <dd className="ax-num">{byCategory.length}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-cyan)' }}>SWP, SHL, SSL, SRT</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Unified UI</dt>
                <dd className="ax-num">100%</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-viz-violet)' }}>Form · Table · Dash</small>
              </div>
            </dl>
          </div>
        </section>

        {/* 4 Summary KPI Cards */}
        <KpiCard icon={I_MODULES} tone="accent" label="Total Portals" value={num(filteredModules.length)} unit="Modules" sub="Configured complaint portals" onClick={() => setSelectedState('All')} />
        <KpiCard icon={I_PIN} tone="emerald" label="States Covered" value={num(states.length)} unit="States" sub={states.slice(0, 4).join(', ')} />
        <KpiCard icon={I_DONE} tone="cyan" label="Live API Portals" value={num(liveCount)} unit="Active" sub="Connected to live endpoints" onClick={() => navigate('/kusum-b-complaint-dashboard/up')} />
<<<<<<< HEAD
        <KpiCard icon={I_ALERT} tone="amber" label="Program Categories" value={num(byCategory.length)} unit="Types" sub={byCategory.slice(0, 4).map(([c]) => c.replace(' Complaint', '')).join(', ') || 'All schemes'} />
=======
<<<<<<< HEAD
        <KpiCard icon={I_ALERT} tone="amber" label="Program Categories" value={num(byCategory.length)} unit="Types" sub={byCategory.slice(0, 4).map(([c]) => c.replace(' Complaint', '')).join(', ') || 'All schemes'} />
=======
        <KpiCard icon={I_ALERT} tone="amber" label="Program Categories" value={num(byCategory.length)} unit="Types" sub="SWP, SHL, SSL, SRT, Resco" />
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

        {/* State Charts */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Coverage</span>
              <h2 className="ax-card__title">Complaint Portals by State</h2>
              <p className="ax-card__subtitle">Total modules vs live API wired modules per state</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: 280 }} />}>
              <ApexChart
                key={JSON.stringify(byState)}
                type="bar"
                height={280}
                legend="bottom"
                ariaLabel="Complaint portals by state"
                series={[
                  { name: 'Total Portals', data: byState.map((s) => s.total) },
                  { name: 'Live API Wired', data: byState.map((s) => s.liveApi) },
                ]}
                apex={{
                  colors: [LIGHT_BLUE, LIGHT_GREEN],
                  plotOptions: { bar: { borderRadius: 4, columnWidth: '45%' } },
                  xaxis: { categories: byState.map((s) => s.state) },
                }}
              />
            </Suspense>
          </div>
        </section>

        <section className="ax-card ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Program Mix</span>
              <h2 className="ax-card__title">Category Distribution</h2>
              <p className="ax-card__subtitle">Share across solar schemes</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: 230 }} />}>
              <ApexChart
                key={JSON.stringify(byCategory)}
                type="donut"
                height={230}
                legend="bottom"
                ariaLabel="Categories"
                series={byCategory.map(([, n]) => n)}
                apex={{
                  labels: byCategory.map(([name]) => name),
                  colors: [cv('--ax-accent') || LIGHT_BLUE, cv('--ax-viz-emerald') || LIGHT_GREEN, cv('--ax-viz-amber') || '#f59e0b', cv('--ax-viz-violet') || '#7c3aed', cv('--ax-viz-cyan') || '#06b6d4'],
                  stroke: { width: 0 },
                }}
              />
            </Suspense>
          </div>
        </section>

        {/* Directory Table + State Ranklist */}
        <section className="ax-card ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Portal Directory</span>
              <h2 className="ax-card__title">All State &amp; Category Portals</h2>
              <p className="ax-card__subtitle">Showing {filteredModules.length} of {ALL_COMPLAINT_MODULES.length} modules</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)' }}>
                <SearchInput value={query} onChange={setQuery} placeholder="Search state or program…" />
                <TableExportToolbar
                  onCopy={() => copyRowsToClipboard(filteredModules, exportCols)}
                  onExportCSV={() => exportRowsCSV(filteredModules, exportCols, `Complaint_Portals_${stamp}`)}
                  onExportExcel={() => exportRowsExcel(filteredModules, exportCols, `Complaint_Portals_${stamp}`)}
                  onExportPDF={() => exportRowsPDF(filteredModules, exportCols, 'Complaint Portals Directory')}
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">State</th>
                  <th className="ax-table__th">Category</th>
                  <th className="ax-table__th">API Status</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Navigation</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((mod, idx) => {
                  const hasApi = Boolean(mod.api.list || mod.api.create);
                  return (
                    <tr key={mod.id} className="ax-table__row">
                      <td className="ax-table__td">{(curPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{mod.stateLabel}</td>
                      <td className="ax-table__td">{mod.categoryLabel}</td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--${hasApi ? 'success' : 'neutral'}`}>
                          {hasApi ? 'Live API' : 'Schema Ready'}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <Link to={mod.routes.dashboard} className="ax-btn ax-btn--secondary ax-btn--sm">
                            {I_LIST} Dashboard
                          </Link>
                          <Link to={mod.routes.add} className="ax-btn ax-btn--primary ax-btn--sm">
                            {I_PLUS} Add
                          </Link>
                          <Link to={mod.routes.view} className="ax-btn ax-btn--secondary ax-btn--sm">
                            View
                          </Link>
                          {mod.routes.viewAll && (
                            <Link to={mod.routes.viewAll} className="ax-btn ax-btn--ghost ax-btn--sm">
                              View All
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={{ padding: 12 }}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={curPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[15, 25, 50]}
              />
            </div>
          </div>
        </section>

        <section className="ax-card ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Leaderboard</span>
              <h2 className="ax-card__title">States by Portal Count</h2>
              <p className="ax-card__subtitle">Click a state to filter</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <ol className="ax-ranklist">
              {byState.map((s, idx) => (
                <li
                  key={s.state}
                  className="ax-ranklist__item ax-ranklist__item--clickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedState(s.state)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedState(s.state); } }}
                >
                  <span className="ax-ranklist__rank">{idx + 1}</span>
                  <span className="ax-ranklist__label">
                    {s.state}
                    <span className="ax-ranklist__meta">{s.liveApi} live APIs</span>
                  </span>
                  <span className="ax-ranklist__value">{s.total}</span>
                  <span className="ax-ranklist__bar">
                    <i style={{ width: `${pctOf(s.total, ALL_COMPLAINT_MODULES.length)}%` }} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ComplaintsDashboard;
