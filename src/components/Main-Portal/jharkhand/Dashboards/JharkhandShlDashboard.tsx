import { Suspense, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  DashboardSkeleton,
  Pagination,
  SearchInput,
  TableExportToolbar,
  usePagination,
  type ExportColumn,
} from '../../../../common';
import { JHARKHAND_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import {
  ApexChart,
  JH_COLORS,
  JH_DASHBOARD_CSS,
  JH_ICONS,
  JhKpiCard,
  jhExportHelpers,
  num,
  pctOf,
  useChartHeight,
} from '../shared/jharkhandUi';

interface ShlCountRow {
  district: string;
  block?: string;
  site_count: number;
  supply_done: number;
  supply_not_done: number;
  installation_done: number;
  installation_not_done: number;
  y1_cmc_done: number;
  y1_cmc_not_done: number;
  y2_cmc_done: number;
  y2_cmc_not_done: number;
  y3_cmc_done: number;
  y3_cmc_not_done: number;
  y4_cmc_done: number;
  y4_cmc_not_done: number;
  y5_cmc_done: number;
  y5_cmc_not_done: number;
}

const ZERO_SUMMARY = {
  site_count: 0,
  supply_done: 0,
  supply_not_done: 0,
  installation_done: 0,
  installation_not_done: 0,
  y1_cmc_done: 0,
  y1_cmc_not_done: 0,
  y2_cmc_done: 0,
  y2_cmc_not_done: 0,
  y3_cmc_done: 0,
  y3_cmc_not_done: 0,
  y4_cmc_done: 0,
  y4_cmc_not_done: 0,
  y5_cmc_done: 0,
  y5_cmc_not_done: 0,
};

function mapShlCounts(raw: any): Omit<ShlCountRow, 'district' | 'block'> {
  return {
    site_count: Number(raw?.site_count || 0),
    supply_done: Number(raw?.supply_done || 0),
    supply_not_done: Number(raw?.supply_not_done || 0),
    installation_done: Number(raw?.installation_done || 0),
    installation_not_done: Number(raw?.installation_not_done || 0),
    y1_cmc_done: Number(raw?.y1_cmc_done || 0),
    y1_cmc_not_done: Number(raw?.y1_cmc_not_done || 0),
    y2_cmc_done: Number(raw?.y2_cmc_done || 0),
    y2_cmc_not_done: Number(raw?.y2_cmc_not_done || 0),
    y3_cmc_done: Number(raw?.y3_cmc_done || 0),
    y3_cmc_not_done: Number(raw?.y3_cmc_not_done || 0),
    y4_cmc_done: Number(raw?.y4_cmc_done || 0),
    y4_cmc_not_done: Number(raw?.y4_cmc_not_done || 0),
    y5_cmc_done: Number(raw?.y5_cmc_done || 0),
    y5_cmc_not_done: Number(raw?.y5_cmc_not_done || 0),
  };
}

export default function JharkhandShlDashboard() {
  const navigate = useNavigate();
  const [payload, setPayload] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [districtQuery, setDistrictQuery] = useState('');
  const [blockQuery, setBlockQuery] = useState('');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await mainPortalService.fetchRaw(JHARKHAND_MAIN_APIS.DASHBOARDS.SHL.dashboard!, { method: 'GET' });
      setPayload(res?.data ?? res ?? {});
      setUpdatedAt(new Date());
    } catch (err: any) {
      setPayload({});
      setApiError(err?.message || 'Unable to fetch Jharkhand SHL dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const districts: ShlCountRow[] = useMemo(() => {
    const list = Array.isArray(payload?.districts) ? payload.districts : [];
    return list.map((d: any) => ({
      district: String(d.district || 'Unknown'),
      ...mapShlCounts(d),
    }));
  }, [payload?.districts]);

  const blocks: ShlCountRow[] = useMemo(() => {
    const list = Array.isArray(payload?.blocks) ? payload.blocks : [];
    return list.map((b: any) => ({
      district: String(b.district || 'Unknown'),
      block: String(b.block || 'Unknown'),
      ...mapShlCounts(b),
    }));
  }, [payload?.blocks]);

  const monthlyInstallations = useMemo(() => {
    const list = Array.isArray(payload?.monthly_installations) ? payload.monthly_installations : [];
    return list.map((m: any) => ({
      month: String(m.month || ''),
      total: Number(m.total || 0),
      date_range: String(m.date_range || ''),
    }));
  }, [payload?.monthly_installations]);

  const districtOptions = useMemo(
    () => [...new Set(districts.map((d) => d.district).filter(Boolean))].sort(),
    [districts]
  );

  const filteredDistricts = useMemo(
    () =>
      districts.filter(
        (d) => selectedDistrict === 'All' || d.district.toLowerCase() === selectedDistrict.toLowerCase()
      ),
    [districts, selectedDistrict]
  );

  const filteredBlocks = useMemo(
    () =>
      blocks.filter(
        (b) => selectedDistrict === 'All' || b.district.toLowerCase() === selectedDistrict.toLowerCase()
      ),
    [blocks, selectedDistrict]
  );

  const summary = useMemo(() => {
    if (selectedDistrict === 'All') {
      return payload?.summary ? mapShlCounts(payload.summary) : ZERO_SUMMARY;
    }
    return filteredDistricts.reduce(
      (acc, d) => ({
        site_count: acc.site_count + d.site_count,
        supply_done: acc.supply_done + d.supply_done,
        supply_not_done: acc.supply_not_done + d.supply_not_done,
        installation_done: acc.installation_done + d.installation_done,
        installation_not_done: acc.installation_not_done + d.installation_not_done,
        y1_cmc_done: acc.y1_cmc_done + d.y1_cmc_done,
        y1_cmc_not_done: acc.y1_cmc_not_done + d.y1_cmc_not_done,
        y2_cmc_done: acc.y2_cmc_done + d.y2_cmc_done,
        y2_cmc_not_done: acc.y2_cmc_not_done + d.y2_cmc_not_done,
        y3_cmc_done: acc.y3_cmc_done + d.y3_cmc_done,
        y3_cmc_not_done: acc.y3_cmc_not_done + d.y3_cmc_not_done,
        y4_cmc_done: acc.y4_cmc_done + d.y4_cmc_done,
        y4_cmc_not_done: acc.y4_cmc_not_done + d.y4_cmc_not_done,
        y5_cmc_done: acc.y5_cmc_done + d.y5_cmc_done,
        y5_cmc_not_done: acc.y5_cmc_not_done + d.y5_cmc_not_done,
      }),
      { ...ZERO_SUMMARY }
    );
  }, [filteredDistricts, payload?.summary, selectedDistrict]);

  const openDrillDown = (
    statusKey: string,
    label: string,
    mode?: 'district' | 'block',
    value?: string
  ) => {
    const params = new URLSearchParams();
    params.set('status', statusKey);
    params.set('label', label);
    const effMode = mode || (selectedDistrict !== 'All' ? 'district' : undefined);
    const effVal = value || (selectedDistrict !== 'All' ? selectedDistrict : '');
    if (effMode && effVal) {
      params.set('mode', effMode);
      params.set('value', effVal);
    }
    navigate(`/main-portal/jharkhand/dashboard/shl/status-view?${params.toString()}`);
  };

  const deferredDistQ = useDeferredValue(districtQuery);
  const tableDistricts = useMemo(() => {
    const q = deferredDistQ.trim().toLowerCase();
    return filteredDistricts.filter((d) => !q || d.district.toLowerCase().includes(q));
  }, [filteredDistricts, deferredDistQ]);

  const distPag = usePagination({ data: tableDistricts, initialPageSize: 25 });
  useEffect(() => {
    distPag.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtQuery, selectedDistrict]);

  const deferredBlockQ = useDeferredValue(blockQuery);
  const tableBlocks = useMemo(() => {
    const q = deferredBlockQ.trim().toLowerCase();
    return filteredBlocks.filter(
      (b) => !q || (b.block || '').toLowerCase().includes(q) || b.district.toLowerCase().includes(q)
    );
  }, [filteredBlocks, deferredBlockQ]);

  const blockPag = usePagination({ data: tableBlocks, initialPageSize: 25 });
  useEffect(() => {
    blockPag.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blockQuery, selectedDistrict]);

  const districtCols: ExportColumn<ShlCountRow>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Sites', accessor: 'site_count' },
    { header: 'Supply Done', accessor: 'supply_done' },
    { header: 'Supply Pending', accessor: 'supply_not_done' },
    { header: 'Installed', accessor: 'installation_done' },
    { header: 'Install Pending', accessor: 'installation_not_done' },
    { header: 'Y1 CMC Done', accessor: 'y1_cmc_done' },
    { header: 'Y2 CMC Done', accessor: 'y2_cmc_done' },
    { header: 'Y3 CMC Done', accessor: 'y3_cmc_done' },
    { header: 'Y4 CMC Done', accessor: 'y4_cmc_done' },
    { header: 'Y5 CMC Done', accessor: 'y5_cmc_done' },
  ], []);

  const blockCols: ExportColumn<ShlCountRow>[] = useMemo(() => [
    { header: 'District', accessor: 'district' },
    { header: 'Block', accessor: (r) => r.block || '' },
    ...districtCols.slice(1),
  ], [districtCols]);

  const chartDistricts = useMemo(
    () => [...filteredDistricts].sort((a, b) => b.installation_done - a.installation_done).slice(0, 15),
    [filteredDistricts]
  );

  const pctSupply = pctOf(summary.supply_done, summary.site_count);
  const pctInst = pctOf(summary.installation_done, summary.site_count);
  const pctInstPend = pctOf(summary.installation_not_done, summary.site_count);
  const stamp = new Date().toISOString().slice(0, 10);

  if (loading) {
    return (
      <div className="solar-erp-page">
        <style>{JH_DASHBOARD_CSS}</style>
        <PageHead
          title="Jharkhand SHL Dashboard"
          subtitle="JREDA Solar Home Lighting (SHL) supply, installation & 5-year CMC analytics"
          breadcrumbs={[
            { label: 'ERP Dashboard', href: '/' },
            { label: 'Jharkhand', href: '/state/jharkhand' },
            { label: 'Dashboards' },
            { label: 'SHL Dashboard' },
          ]}
        />
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="solar-erp-page">
      <style>{JH_DASHBOARD_CSS}</style>

      <PageHead
        title="Jharkhand SHL Dashboard"
        subtitle={
          <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            JREDA Solar Home Lighting (SHL) analytics across Jharkhand
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jharkhand', href: '/state/jharkhand' },
          { label: 'Dashboards' },
          { label: 'SHL Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Jharkhand
            </span>
            <Link to="/main-portal/jharkhand/shl/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add SHL Data
            </Link>
            <Link to="/main-portal/jharkhand/shl/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View SHL Data
            </Link>
            <Link to="/main-portal/jharkhand/shl/upload" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Upload Data
            </Link>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadDashboard()}>
              Refresh
            </button>
          </div>
        }
      />

      <div className="ax-dash-grid mt-0 pt-0">
        {apiError && (
          <div
            className="ax-col--12"
            style={{
              padding: '10px 14px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              borderRadius: 'var(--ax-radius-md, 8px)',
              fontSize: 'var(--ax-text-xs)',
            }}
          >
            <b>API Notice:</b> {apiError}
          </div>
        )}

        {/* Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          style={{ padding: '8px 16px', borderRadius: 'var(--ax-radius-lg, 12px)', border: '1px solid var(--ax-border-subtle, #f1f5f9)', background: 'var(--ax-bg-surface, #ffffff)' }}
        >
          <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--ax-space-3)', alignItems: 'center' }}>
            <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="ax-cluster asw-filter-item">
                <label htmlFor="jh-shl-dist-filter" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', fontWeight: 500 }}>
                  District:
                </label>
                <select
                  id="jh-shl-dist-filter"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                  <option value="All">All Districts ({districtOptions.length})</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              {selectedDistrict !== 'All' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => setSelectedDistrict('All')}
                >
                  Reset
                </button>
              )}
            </div>
            <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
              <b>{num(summary.site_count)}</b> Sites · <b>{filteredDistricts.length}</b> Districts · <b>{filteredBlocks.length}</b> Blocks
            </span>
          </div>
        </section>

        {/* Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Jharkhand · JREDA SHL</p>
              <h2 className="ax-card__title">Welcome to Jharkhand SHL Dashboard</h2>
              <p className="ax-welcome__lede">
                {selectedDistrict !== 'All' ? `District ${selectedDistrict}: ` : 'Statewide JREDA overview: '}
                <b>{num(summary.site_count)} sites</b> · <b>{num(summary.supply_done)} ({pctSupply}%)</b> supplied ·{' '}
                <b>{num(summary.installation_done)} ({pctInst}%)</b> installed ·{' '}
                <b>{num(summary.y1_cmc_done)}</b> Year-1 CMC completed.
              </p>
            </div>
            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Sites</dt>
                <dd className="ax-num">{num(summary.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.blue }}>Allocated</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Supply Done</dt>
                <dd className="ax-num">{num(summary.supply_done)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.cyan }}>{pctSupply}% Supplied</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed</dt>
                <dd className="ax-num">{num(summary.installation_done)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.green }}>{pctInst}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Pending Install</dt>
                <dd className="ax-num">{num(summary.installation_not_done)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.amber }}>{pctInstPend}% Remaining</small>
              </div>
            </dl>
          </div>
        </section>

        {/* Supply & Installation KPIs */}
        <JhKpiCard icon={JH_ICONS.pin} tone="accent" label="Total Sites" value={num(summary.site_count)} unit="Sites" sub="All JREDA SHL sites" onClick={() => openDrillDown('total', 'All SHL Sites')} />
        <JhKpiCard icon={JH_ICONS.truck} tone="cyan" label="Supply Done" value={num(summary.supply_done)} unit="Sites" sub="Material supply YES" badge={`${pctSupply}%`} onClick={() => openDrillDown('supply-done', 'Material Supply Done')} />
        <JhKpiCard icon={JH_ICONS.package} tone="amber" label="Supply Pending" value={num(summary.supply_not_done)} unit="Sites" sub="Material supply NO" onClick={() => openDrillDown('supply-pending', 'Material Supply Pending')} />
        <JhKpiCard icon={JH_ICONS.done} tone="emerald" label="Installed" value={num(summary.installation_done)} unit="Sites" sub="Installation status 1" badge={`${pctInst}%`} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="Install Pending" value={num(summary.installation_not_done)} unit="Sites" sub="Installation status 0" badge={`${pctInstPend}%`} onClick={() => openDrillDown('installation-pending', 'Installation Pending')} />
        <JhKpiCard icon={JH_ICONS.award} tone="violet" label="Total Districts" value={num(districtOptions.length)} unit="Districts" sub="Active SHL districts" onClick={() => openDrillDown('total', 'All SHL Sites')} />
        <JhKpiCard icon={JH_ICONS.award} tone="cyan" label="Total Blocks" value={num(filteredBlocks.length)} unit="Blocks" sub="Active SHL blocks" onClick={() => openDrillDown('total', 'All SHL Sites')} />

        {/* 5-Year CMC KPIs (Separated Done & Pending Cards) */}
        {[1, 2, 3, 4, 5].map((yr) => {
          const done = summary[`y${yr}_cmc_done` as keyof typeof summary] as number;
          const pend = summary[`y${yr}_cmc_not_done` as keyof typeof summary] as number;
          return (
            <JhKpiCard
              key={`done-${yr}`}
              icon={JH_ICONS.shield}
              tone={yr % 2 === 1 ? 'emerald' : 'cyan'}
              label={`Y${yr} CMC Done`}
              value={num(done)}
              unit="Sites"
              sub={`${num(pend)} Y${yr} pending`}
              badge={`${pctOf(done, summary.site_count)}%`}
              onClick={() => openDrillDown(`y${yr}-cmc-done`, `Year ${yr} CMC Done`)}
            />
          );
        })}
        {[1, 2, 3, 4, 5].map((yr) => {
          const pend = summary[`y${yr}_cmc_not_done` as keyof typeof summary] as number;
          return (
            <JhKpiCard
              key={`pend-${yr}`}
              icon={JH_ICONS.x}
              tone="amber"
              label={`Y${yr} CMC Pending`}
              value={num(pend)}
              unit="Sites"
              sub={`Click to inspect Y${yr} pending`}
              onClick={() => openDrillDown(`y${yr}-cmc-pending`, `Year ${yr} CMC Pending`)}
            />
          );
        })}

        {/* District Bar Chart + Status Donut */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise SHL Installations</h2>
              <p className="ax-card__subtitle">{num(summary.installation_done)} installed of {num(summary.site_count)} sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {chartDistricts.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`jh-shl-dist-${chartH}-${chartDistricts.map((d) => `${d.district}-${d.installation_done}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="top"
                  series={[
                    { name: 'Installed', data: chartDistricts.map((d) => d.installation_done) },
                    { name: 'Supplied', data: chartDistricts.map((d) => d.supply_done) },
                    { name: 'Total Sites', data: chartDistricts.map((d) => d.site_count) },
                  ]}
                  apex={{
                    colors: [JH_COLORS.green, JH_COLORS.cyan, JH_COLORS.blue],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '45%' } },
                    xaxis: { categories: chartDistricts.map((d) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
                    yaxis: { title: { text: 'Sites' } },
                    chart: {
                      events: {
                        dataPointSelection: (_e: unknown, _c: unknown, opts: any) => {
                          const dist = chartDistricts[opts?.dataPointIndex]?.district;
                          if (dist) openDrillDown('total', `District: ${dist}`, 'district', dist);
                        },
                      },
                    },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                No district data returned by server.
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Execution Split</span>
              <h2 className="ax-card__title">Installation Status</h2>
              <p className="ax-card__subtitle">Total {num(summary.site_count)} Sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`jh-shl-donut-${donutH}-${summary.installation_done}-${summary.installation_not_done}`}
                type="donut"
                height={donutH}
                legend="bottom"
                series={[summary.installation_done, summary.installation_not_done]}
                apex={{
                  labels: ['Installed', 'Pending'],
                  colors: [JH_COLORS.green, JH_COLORS.amber],
                  stroke: { width: 0 },
                  plotOptions: {
                    pie: {
                      donut: {
                        size: '72%',
                        labels: { show: true, total: { show: true, label: 'Sites', formatter: () => num(summary.site_count) } },
                      },
                    },
                  },
                }}
              />
            </Suspense>
          </div>
        </section>

        {/* Monthly Installations Trend + 5-Year CMC Progress */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Monthly Execution</span>
              <h2 className="ax-card__title">Last 6 Months Installation Trend</h2>
              <p className="ax-card__subtitle">Chronological monthly completion counts</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyInstallations.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`jh-shl-month-${chartH}-${monthlyInstallations.map((m) => m.total).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  series={[{ name: 'Installations', data: monthlyInstallations.map((m) => m.total) }]}
                  apex={{
                    colors: [JH_COLORS.blue],
                    stroke: { curve: 'smooth', width: 2 },
                    xaxis: { categories: monthlyInstallations.map((m) => m.month) },
                    yaxis: { title: { text: 'Sites' } },
                  }}
                />
              </Suspense>
            ) : (
              <div style={{ height: chartH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ax-text-muted)' }}>
                No monthly installation data returned by server.
              </div>
            )}
          </div>
        </section>

        <section className="ax-card ax-col--4">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">5-Year Maintenance</span>
              <h2 className="ax-card__title">CMC Progress (Y1–Y5)</h2>
              <p className="ax-card__subtitle">Click any year to view completed CMC sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[1, 2, 3, 4, 5].map((yr) => {
              const v = summary[`y${yr}_cmc_done` as keyof typeof summary] as number;
              const p = pctOf(v, summary.site_count || 1);
              return (
                <div key={yr} style={{ cursor: 'pointer' }} onClick={() => openDrillDown(`y${yr}-cmc-done`, `Year ${yr} CMC Done`)}>
                  <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 500 }}>Year {yr} CMC Done</span>
                    <b className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.blue }}>
                      {num(v)} / {num(summary.site_count)} ({p}%)
                    </b>
                  </div>
                  <div className="ax-progress ax-progress--sm">
                    <div className="ax-progress__track">
                      <div className="ax-progress__fill" style={{ width: `${p}%`, background: JH_COLORS.green }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* District Wise Table */}
        <section className="ax-card ax-col--12">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise Summary ({filteredDistricts.length} Districts)</h2>
              <p className="ax-card__subtitle">Click any count cell to drill down to matching SHL records</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 8 }}>
                <SearchInput value={districtQuery} onChange={setDistrictQuery} placeholder="Search district…" />
                <TableExportToolbar
                  onCopy={() => void jhExportHelpers.copyToClipboard(tableDistricts, districtCols)}
                  onExportCSV={() => jhExportHelpers.exportToCSV(tableDistricts, districtCols, `Jharkhand_SHL_Districts_${stamp}`)}
                  onExportExcel={() => jhExportHelpers.exportToExcel(tableDistricts, districtCols, `Jharkhand_SHL_Districts_${stamp}`)}
                  onExportPDF={() => jhExportHelpers.exportToPDF(tableDistricts, districtCols, 'Jharkhand SHL — District Summary')}
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th ax-table__th--num">Sites</th>
                  <th className="ax-table__th ax-table__th--num">Supply Done</th>
                  <th className="ax-table__th ax-table__th--num">Supply Pending</th>
                  <th className="ax-table__th ax-table__th--num">Installed</th>
                  <th className="ax-table__th ax-table__th--num">Install Pending</th>
                  <th className="ax-table__th ax-table__th--num">Y1 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y2 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y3 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y4 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y5 CMC</th>
                </tr>
              </thead>
              <tbody>
                {distPag.paged.map((d) => (
                  <tr key={d.district} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `District: ${d.district}`, 'district', d.district)}>
                    <td className="ax-table__td"><b>{d.district}</b></td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${d.district} — Total`, 'district', d.district); }}>{num(d.site_count)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.cyan, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supply-done', `${d.district} — Supply Done`, 'district', d.district); }}>{num(d.supply_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.amber, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supply-pending', `${d.district} — Supply Pending`, 'district', d.district); }}>{num(d.supply_not_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.green, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-done', `${d.district} — Installed`, 'district', d.district); }}>{num(d.installation_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.amber, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-pending', `${d.district} — Install Pending`, 'district', d.district); }}>{num(d.installation_not_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y1-cmc-done', `${d.district} — Y1 CMC`, 'district', d.district); }}>{num(d.y1_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y2-cmc-done', `${d.district} — Y2 CMC`, 'district', d.district); }}>{num(d.y2_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y3-cmc-done', `${d.district} — Y3 CMC`, 'district', d.district); }}>{num(d.y3_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y4-cmc-done', `${d.district} — Y4 CMC`, 'district', d.district); }}>{num(d.y4_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y5-cmc-done', `${d.district} — Y5 CMC`, 'district', d.district); }}>{num(d.y5_cmc_done)}</td>
                  </tr>
                ))}
                {distPag.paged.length === 0 && (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: 24, color: 'var(--ax-text-muted)' }}>
                      No district records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={{ borderTop: '1px solid var(--ax-border, #e2e8f0)', padding: '12px 16px' }}>
            <div className="ula-pagination-left">
              <Pagination currentPage={distPag.curPage} totalItems={distPag.totalItems} pageSize={distPag.pageSize} onPageChange={distPag.setPage} onPageSizeChange={distPag.setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
            </div>
          </div>
        </section>

        {/* Block Wise Table */}
        <section className="ax-card ax-col--12">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Block Breakdown</span>
              <h2 className="ax-card__title">Block Wise Summary ({filteredBlocks.length} Blocks)</h2>
              <p className="ax-card__subtitle">Click any block cell to view blockwise SHL records</p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={{ gap: 8 }}>
                <SearchInput value={blockQuery} onChange={setBlockQuery} placeholder="Search block or district…" />
                <TableExportToolbar
                  onCopy={() => void jhExportHelpers.copyToClipboard(tableBlocks, blockCols)}
                  onExportCSV={() => jhExportHelpers.exportToCSV(tableBlocks, blockCols, `Jharkhand_SHL_Blocks_${stamp}`)}
                  onExportExcel={() => jhExportHelpers.exportToExcel(tableBlocks, blockCols, `Jharkhand_SHL_Blocks_${stamp}`)}
                  onExportPDF={() => jhExportHelpers.exportToPDF(tableBlocks, blockCols, 'Jharkhand SHL — Block Summary')}
                />
              </div>
            </div>
          </div>
          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th ax-table__th--num">Sites</th>
                  <th className="ax-table__th ax-table__th--num">Supply Done</th>
                  <th className="ax-table__th ax-table__th--num">Supply Pending</th>
                  <th className="ax-table__th ax-table__th--num">Installed</th>
                  <th className="ax-table__th ax-table__th--num">Install Pending</th>
                  <th className="ax-table__th ax-table__th--num">Y1 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y2 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y3 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y4 CMC</th>
                  <th className="ax-table__th ax-table__th--num">Y5 CMC</th>
                </tr>
              </thead>
              <tbody>
                {blockPag.paged.map((b) => (
                  <tr key={`${b.district}-${b.block}`} className="ax-table__row" style={{ cursor: 'pointer' }} onClick={() => openDrillDown('total', `Block: ${b.block}`, 'block', b.block)}>
                    <td className="ax-table__td">{b.district}</td>
                    <td className="ax-table__td"><b>{b.block}</b></td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('total', `${b.block} — Total`, 'block', b.block); }}>{num(b.site_count)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.cyan, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supply-done', `${b.block} — Supply Done`, 'block', b.block); }}>{num(b.supply_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.amber, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('supply-pending', `${b.block} — Supply Pending`, 'block', b.block); }}>{num(b.supply_not_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.green, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-done', `${b.block} — Installed`, 'block', b.block); }}>{num(b.installation_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.amber, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); openDrillDown('installation-pending', `${b.block} — Install Pending`, 'block', b.block); }}>{num(b.installation_not_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y1-cmc-done', `${b.block} — Y1 CMC`, 'block', b.block); }}>{num(b.y1_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y2-cmc-done', `${b.block} — Y2 CMC`, 'block', b.block); }}>{num(b.y2_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y3-cmc-done', `${b.block} — Y3 CMC`, 'block', b.block); }}>{num(b.y3_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y4-cmc-done', `${b.block} — Y4 CMC`, 'block', b.block); }}>{num(b.y4_cmc_done)}</td>
                    <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); openDrillDown('y5-cmc-done', `${b.block} — Y5 CMC`, 'block', b.block); }}>{num(b.y5_cmc_done)}</td>
                  </tr>
                ))}
                {blockPag.paged.length === 0 && (
                  <tr>
                    <td colSpan={12} style={{ textAlign: 'center', padding: 24, color: 'var(--ax-text-muted)' }}>
                      No block records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="ax-card__footer" style={{ borderTop: '1px solid var(--ax-border, #e2e8f0)', padding: '12px 16px' }}>
            <div className="ula-pagination-left">
              <Pagination currentPage={blockPag.curPage} totalItems={blockPag.totalItems} pageSize={blockPag.pageSize} onPageChange={blockPag.setPage} onPageSizeChange={blockPag.setPageSize} pageSizeOptions={[10, 25, 50, 100]} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
