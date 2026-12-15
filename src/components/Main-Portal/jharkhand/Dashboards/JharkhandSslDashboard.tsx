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

interface SslSummaryCounts {
  site_count: number;
  wo_recieved: number;
  wo_not_recieved: number;
  supply_done: number;
  supply_not_done: number;
  inspection_done: number;
  inspection_not_done: number;
  installation_done: number;
  installation_not_done: number;
  installation_inspect: number;
  installation_not_inspect: number;
  pay_40: number;
  pay_not_40: number;
  pay_5: number;
  pay_not_5: number;
  pay_25: number;
  pay_not_25: number;
  amc_1st_6: number;
  amc_not_1st_6: number;
  amc_2nd_6: number;
  amc_not_2nd_6: number;
  amc_3rd_6: number;
  amc_not_3rd_6: number;
  amc_4th_6: number;
  amc_not_4th_6: number;
  amc_5th_6: number;
  amc_not_5th_6: number;
}

interface SslGroupRow extends SslSummaryCounts {
  label: string;
}

const ZERO_SSL: SslSummaryCounts = {
  site_count: 0,
  wo_recieved: 0,
  wo_not_recieved: 0,
  supply_done: 0,
  supply_not_done: 0,
  inspection_done: 0,
  inspection_not_done: 0,
  installation_done: 0,
  installation_not_done: 0,
  installation_inspect: 0,
  installation_not_inspect: 0,
  pay_40: 0,
  pay_not_40: 0,
  pay_5: 0,
  pay_not_5: 0,
  pay_25: 0,
  pay_not_25: 0,
  amc_1st_6: 0,
  amc_not_1st_6: 0,
  amc_2nd_6: 0,
  amc_not_2nd_6: 0,
  amc_3rd_6: 0,
  amc_not_3rd_6: 0,
  amc_4th_6: 0,
  amc_not_4th_6: 0,
  amc_5th_6: 0,
  amc_not_5th_6: 0,
};

function mapSslCounts(raw: any): SslSummaryCounts {
  return {
    site_count: Number(raw?.site_count || 0),
    wo_recieved: Number(raw?.wo_recieved || 0),
    wo_not_recieved: Number(raw?.wo_not_recieved || 0),
    supply_done: Number(raw?.supply_done || 0),
    supply_not_done: Number(raw?.supply_not_done || 0),
    inspection_done: Number(raw?.inspection_done || 0),
    inspection_not_done: Number(raw?.inspection_not_done || 0),
    installation_done: Number(raw?.installation_done || 0),
    installation_not_done: Number(raw?.installation_not_done || 0),
    installation_inspect: Number(raw?.installation_inspect || 0),
    installation_not_inspect: Number(raw?.installation_not_inspect || 0),
    pay_40: Number(raw?.pay_40 || 0),
    pay_not_40: Number(raw?.pay_not_40 || 0),
    pay_5: Number(raw?.pay_5 || 0),
    pay_not_5: Number(raw?.pay_not_5 || 0),
    pay_25: Number(raw?.pay_25 || 0),
    pay_not_25: Number(raw?.pay_not_25 || 0),
    amc_1st_6: Number(raw?.amc_1st_6 || 0),
    amc_not_1st_6: Number(raw?.amc_not_1st_6 || 0),
    amc_2nd_6: Number(raw?.amc_2nd_6 || 0),
    amc_not_2nd_6: Number(raw?.amc_not_2nd_6 || 0),
    amc_3rd_6: Number(raw?.amc_3rd_6 || 0),
    amc_not_3rd_6: Number(raw?.amc_not_3rd_6 || 0),
    amc_4th_6: Number(raw?.amc_4th_6 || 0),
    amc_not_4th_6: Number(raw?.amc_not_4th_6 || 0),
    amc_5th_6: Number(raw?.amc_5th_6 || 0),
    amc_not_5th_6: Number(raw?.amc_not_5th_6 || 0),
  };
}

function GroupedSslTable({
  eyebrow,
  title,
  colHeader,
  rows,
  mode,
  searchPlaceholder,
  exportFilePrefix,
  onDrillDown,
}: {
  eyebrow: string;
  title: string;
  colHeader: string;
  rows: SslGroupRow[];
  mode: 'district' | 'block' | 'phase' | 'vendor';
  searchPlaceholder: string;
  exportFilePrefix: string;
  onDrillDown: (status: string, label: string, mode: 'district' | 'block' | 'phase' | 'vendor', value: string) => void;
}) {
  const [query, setQuery] = useState('');
  const deferredQ = useDeferredValue(query);
  const filtered = useMemo(() => {
    const q = deferredQ.trim().toLowerCase();
    return rows.filter((r) => !q || r.label.toLowerCase().includes(q));
  }, [rows, deferredQ]);

  const pag = usePagination({ data: filtered, initialPageSize: 20 });
  useEffect(() => {
    pag.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const cols: ExportColumn<SslGroupRow>[] = useMemo(() => [
    { header: colHeader, accessor: 'label' },
    { header: 'Total Sites', accessor: 'site_count' },
    { header: 'WO Received', accessor: 'wo_recieved' },
    { header: 'Supplied', accessor: 'supply_done' },
    { header: 'Mat. Inspect', accessor: 'inspection_done' },
    { header: 'Installed', accessor: 'installation_done' },
    { header: 'Install Pending', accessor: 'installation_not_done' },
    { header: 'BREDA Inspect', accessor: 'installation_inspect' },
    { header: 'Pay 40%', accessor: 'pay_40' },
    { header: 'Pay 5%', accessor: 'pay_5' },
    { header: 'Pay 25%', accessor: 'pay_25' },
  ], [colHeader]);

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <section className="ax-card ax-col--12">
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">{eyebrow}</span>
          <h2 className="ax-card__title">{title} ({filtered.length})</h2>
          <p className="ax-card__subtitle">Click any count cell to view matching SSL records</p>
        </div>
        <div className="ax-card__actions">
          <div className="ax-cluster" style={{ gap: 8 }}>
            <SearchInput value={query} onChange={setQuery} placeholder={searchPlaceholder} />
            <TableExportToolbar
              onCopy={() => void jhExportHelpers.copyToClipboard(filtered, cols)}
              onExportCSV={() => jhExportHelpers.exportToCSV(filtered, cols, `${exportFilePrefix}_${stamp}`)}
              onExportExcel={() => jhExportHelpers.exportToExcel(filtered, cols, `${exportFilePrefix}_${stamp}`)}
              onExportPDF={() => jhExportHelpers.exportToPDF(filtered, cols, title)}
            />
          </div>
        </div>
      </div>
      <div className="ax-table-wrap">
        <table className="ax-table ax-table--hover">
          <thead className="ax-table__head">
            <tr>
              <th className="ax-table__th">{colHeader}</th>
              <th className="ax-table__th ax-table__th--num">Sites</th>
              <th className="ax-table__th ax-table__th--num">WO Recd</th>
              <th className="ax-table__th ax-table__th--num">Supplied</th>
              <th className="ax-table__th ax-table__th--num">Mat. Inspect</th>
              <th className="ax-table__th ax-table__th--num">Installed</th>
              <th className="ax-table__th ax-table__th--num">Pending</th>
              <th className="ax-table__th ax-table__th--num">BREDA Inspect</th>
              <th className="ax-table__th ax-table__th--num">Pay 40%</th>
              <th className="ax-table__th ax-table__th--num">Pay 5%</th>
              <th className="ax-table__th ax-table__th--num">Pay 25%</th>
            </tr>
          </thead>
          <tbody>
            {pag.paged.map((r) => (
              <tr
                key={r.label}
                className="ax-table__row"
                style={{ cursor: 'pointer' }}
                onClick={() => onDrillDown('total', `${colHeader}: ${r.label}`, mode, r.label)}
              >
                <td className="ax-table__td"><b>{r.label}</b></td>
                <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); onDrillDown('total', `${r.label} — All`, mode, r.label); }}>{num(r.site_count)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.blue, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); onDrillDown('work-order-recieved', `${r.label} — WO Received`, mode, r.label); }}>{num(r.wo_recieved)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.cyan, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); onDrillDown('supplied', `${r.label} — Supplied`, mode, r.label); }}>{num(r.supply_done)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); onDrillDown('inspection-done', `${r.label} — Mat. Inspection`, mode, r.label); }}>{num(r.inspection_done)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.green, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); onDrillDown('installation-done', `${r.label} — Installed`, mode, r.label); }}>{num(r.installation_done)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.amber, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); onDrillDown('installation-not-done', `${r.label} — Install Pending`, mode, r.label); }}>{num(r.installation_not_done)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" style={{ color: JH_COLORS.violet, fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); onDrillDown('installation-inspection-done', `${r.label} — BREDA Inspected`, mode, r.label); }}>{num(r.installation_inspect)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); onDrillDown('payment-40', `${r.label} — Payment 40%`, mode, r.label); }}>{num(r.pay_40)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); onDrillDown('payment-5', `${r.label} — Payment 5%`, mode, r.label); }}>{num(r.pay_5)}</td>
                <td className="ax-table__td ax-table__th--num ax-num" onClick={(e) => { e.stopPropagation(); onDrillDown('payment-25', `${r.label} — Payment 25%`, mode, r.label); }}>{num(r.pay_25)}</td>
              </tr>
            ))}
            {pag.paged.length === 0 && (
              <tr>
                <td colSpan={11} style={{ textAlign: 'center', padding: 24, color: 'var(--ax-text-muted)' }}>
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="ax-card__footer" style={{ borderTop: '1px solid var(--ax-border, #e2e8f0)', padding: '12px 16px' }}>
        <div className="ula-pagination-left">
          <Pagination currentPage={pag.curPage} totalItems={pag.totalItems} pageSize={pag.pageSize} onPageChange={pag.setPage} onPageSizeChange={pag.setPageSize} pageSizeOptions={[10, 20, 50, 100]} />
        </div>
      </div>
    </section>
  );
}

export default function JharkhandSslDashboard() {
  const navigate = useNavigate();
  const [payload, setPayload] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [selectedVolume, setSelectedVolume] = useState<string>('all');

  const chartH = useChartHeight(320, 260);
  const donutH = useChartHeight(230, 210);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const ep = `${JHARKHAND_MAIN_APIS.DASHBOARDS.SSL.dashboard}?volume=${encodeURIComponent(selectedVolume)}`;
      const res = await mainPortalService.fetchRaw(ep, { method: 'GET' });
      setPayload(res?.data ?? res ?? {});
      setUpdatedAt(new Date());
    } catch (err: any) {
      setPayload({});
      setApiError(err?.message || 'Unable to fetch Jharkhand SSL dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [selectedVolume]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const volumes: string[] = useMemo(
    () => (Array.isArray(payload?.volumes) ? payload.volumes.map((v: any) => String(v)) : []),
    [payload?.volumes]
  );

  const summary = useMemo(
    () => (payload?.query ? mapSslCounts(payload.query) : ZERO_SSL),
    [payload?.query]
  );

  const districts: SslGroupRow[] = useMemo(
    () =>
      (Array.isArray(payload?.districts) ? payload.districts : []).map((d: any) => ({
        label: String(d.district || 'Unknown'),
        ...mapSslCounts(d),
      })),
    [payload?.districts]
  );

  const blocks: SslGroupRow[] = useMemo(
    () =>
      (Array.isArray(payload?.blocks) ? payload.blocks : []).map((b: any) => ({
        label: String(b.block || 'Unknown'),
        ...mapSslCounts(b),
      })),
    [payload?.blocks]
  );

  const phases: SslGroupRow[] = useMemo(
    () =>
      (Array.isArray(payload?.phases) ? payload.phases : []).map((p: any) => ({
        label: String(p.phase || 'Unknown'),
        ...mapSslCounts(p),
      })),
    [payload?.phases]
  );

  const vendors: SslGroupRow[] = useMemo(
    () =>
      (Array.isArray(payload?.vendors) ? payload.vendors : []).map((v: any) => ({
        label: String(v.installed_by || v.vendor || 'Unassigned'),
        ...mapSslCounts(v),
      })),
    [payload?.vendors]
  );

  const monthlyInstallations = useMemo(
    () =>
      (Array.isArray(payload?.monthly_installations) ? payload.monthly_installations : []).map((m: any) => ({
        month: String(m.month || ''),
        total: Number(m.total || 0),
        date_range: String(m.date_range || ''),
      })),
    [payload?.monthly_installations]
  );

  const chartDistricts = useMemo(() => {
    const di = Array.isArray(payload?.district_install) ? payload.district_install : [];
    if (di.length > 0) {
      const distTotalMap = new Map(districts.map((d) => [d.label.toLowerCase(), d.site_count]));
      return di
        .map((item: any) => ({
          district: String(item.district || 'Unknown'),
          inst_complete: Number(item.inst_complete || 0),
          site_count: distTotalMap.get(String(item.district || '').toLowerCase()) ?? Number(item.inst_complete || 0),
        }))
        .sort((a: any, b: any) => b.inst_complete - a.inst_complete)
        .slice(0, 15);
    }
    return [...districts]
      .sort((a, b) => b.installation_done - a.installation_done)
      .slice(0, 15)
      .map((d) => ({ district: d.label, inst_complete: d.installation_done, site_count: d.site_count }));
  }, [districts, payload?.district_install]);

  const openDrillDown = (
    statusKey: string,
    label: string,
    mode?: 'district' | 'block' | 'phase' | 'vendor',
    value?: string
  ) => {
    const params = new URLSearchParams();
    params.set('status', statusKey);
    params.set('label', label);
    if (selectedVolume && selectedVolume !== 'all') params.set('volume', selectedVolume);
    if (mode && value) {
      params.set('mode', mode);
      params.set('value', value);
    }
    navigate(`/main-portal/jharkhand/dashboard/ssl/status-view?${params.toString()}`);
  };

  const pctWo = pctOf(summary.wo_recieved, summary.site_count);
  const pctSupply = pctOf(summary.supply_done, summary.site_count);
  const pctInst = pctOf(summary.installation_done, summary.site_count);
  const pctInstPend = pctOf(summary.installation_not_done, summary.site_count);
  const pctBreda = pctOf(summary.installation_inspect, summary.site_count);

  if (loading) {
    return (
      <div className="solar-erp-page">
        <style>{JH_DASHBOARD_CSS}</style>
        <PageHead
          title="Jharkhand SSL Dashboard"
          subtitle="Solar Street Light (SSL) analytics across Jharkhand"
          breadcrumbs={[
            { label: 'ERP Dashboard', href: '/' },
            { label: 'Jharkhand', href: '/state/jharkhand' },
            { label: 'Dashboards' },
            { label: 'SSL Dashboard' },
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
        title="Jharkhand SSL Dashboard"
        subtitle={
          <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Solar Street Light (SSL) volume-wise supply, installation, inspection, payments & AMC analytics
            {updatedAt ? ` · Last updated ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}` : ''}
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jharkhand', href: '/state/jharkhand' },
          { label: 'Dashboards' },
          { label: 'SSL Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill" style={{ fontWeight: 600, paddingInline: 'var(--ax-space-3)' }}>
              <span className="ax-badge__dot" /> State: Jharkhand
            </span>
            <Link to="/main-portal/jharkhand/ssl/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add SSL Data
            </Link>
            <Link to="/main-portal/jharkhand/ssl/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View SSL Data
            </Link>
            <Link to="/main-portal/jharkhand/ssl/filter" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Filter Data
            </Link>
            <Link to="/main-portal/jharkhand/ssl/upload" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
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

        {/* Volume Filter Bar */}
        <section
          className="ax-card ax-card--flat ax-col--12"
          style={{ padding: '8px 16px', borderRadius: 'var(--ax-radius-lg, 12px)', border: '1px solid var(--ax-border-subtle, #f1f5f9)', background: 'var(--ax-bg-surface, #ffffff)' }}
        >
          <div className="ax-cluster" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--ax-space-3)', alignItems: 'center' }}>
            <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="ax-cluster asw-filter-item">
                <label htmlFor="jh-ssl-vol-filter" style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', fontWeight: 500 }}>
                  Volume:
                </label>
                <select
                  id="jh-ssl-vol-filter"
                  className="ax-input ax-input--sm"
                  style={{ height: 30, fontSize: 'var(--ax-text-xs)', paddingInline: '8px' }}
                  value={selectedVolume}
                  onChange={(e) => setSelectedVolume(e.target.value)}
                >
                  <option value="all">All Volumes ({volumes.length})</option>
                  {volumes.map((v) => (
                    <option key={v} value={v}>Volume {v}</option>
                  ))}
                </select>
              </div>
              {selectedVolume !== 'all' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  style={{ height: 28, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                  onClick={() => setSelectedVolume('all')}
                >
                  All Volumes
                </button>
              )}
            </div>
            <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>
              <b>{num(summary.site_count)}</b> Sites · <b>{districts.length}</b> Districts · <b>{blocks.length}</b> Blocks · <b>{phases.length}</b> Phases · <b>{vendors.length}</b> Vendors
            </span>
          </div>
        </section>

        {/* Welcome Banner */}
        <section className="ax-card ax-welcome ax-col--12">
          <div className="ax-welcome__body">
            <div className="ax-welcome__text">
              <p className="ax-welcome__eyebrow">Jharkhand · SSL {selectedVolume === 'all' ? 'All Volumes' : `Volume ${selectedVolume}`}</p>
              <h2 className="ax-card__title">Welcome to Jharkhand SSL Dashboard</h2>
              <p className="ax-welcome__lede">
                <b>{num(summary.site_count)} sites</b> · <b>{num(summary.wo_recieved)} ({pctWo}%)</b> work orders received ·{' '}
                <b>{num(summary.supply_done)} ({pctSupply}%)</b> supplied · <b>{num(summary.installation_done)} ({pctInst}%)</b> installed ·{' '}
                <b>{num(summary.installation_inspect)} ({pctBreda}%)</b> BREDA inspected.
              </p>
            </div>
            <dl className="ax-welcome__stats">
              <div className="ax-welcome__stat">
                <dt>Total Sites</dt>
                <dd className="ax-num">{num(summary.site_count)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.blue }}>Allocated</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Supplied</dt>
                <dd className="ax-num">{num(summary.supply_done)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.cyan }}>{pctSupply}% Supplied</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>Installed</dt>
                <dd className="ax-num">{num(summary.installation_done)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.green }}>{pctInst}% Complete</small>
              </div>
              <div className="ax-welcome__stat">
                <dt>BREDA Inspected</dt>
                <dd className="ax-num">{num(summary.installation_inspect)}</dd>
                <small style={{ fontSize: 'var(--ax-text-xs)', color: JH_COLORS.violet }}>{pctBreda}% Verified</small>
              </div>
            </dl>
          </div>
        </section>

        {/* KPI Grid: Execution + Inspection + Payments + AMC */}
        <JhKpiCard icon={JH_ICONS.pin} tone="accent" label="Total Sites" value={num(summary.site_count)} unit="Sites" sub="All Jharkhand SSL sites" onClick={() => openDrillDown('total', 'All SSL Sites')} />
        <JhKpiCard icon={JH_ICONS.doc} tone="cyan" label="WO Received" value={num(summary.wo_recieved)} unit="Sites" sub={`${num(summary.wo_not_recieved)} not received`} badge={`${pctWo}%`} onClick={() => openDrillDown('work-order-recieved', 'Work Order Received')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="WO Not Received" value={num(summary.wo_not_recieved)} unit="Sites" sub="Pending work order" onClick={() => openDrillDown('work-order-not-recieved', 'Work Order Not Received')} />
        <JhKpiCard icon={JH_ICONS.truck} tone="cyan" label="Supplied" value={num(summary.supply_done)} unit="Sites" sub={`${num(summary.supply_not_done)} not supplied`} badge={`${pctSupply}%`} onClick={() => openDrillDown('supplied', 'Supplied Sites')} />
        <JhKpiCard icon={JH_ICONS.package} tone="amber" label="Not Supplied" value={num(summary.supply_not_done)} unit="Sites" sub="Supply pending" onClick={() => openDrillDown('not-supplied', 'Not Supplied Sites')} />
        <JhKpiCard icon={JH_ICONS.shield} tone="violet" label="Mat. Inspected" value={num(summary.inspection_done)} unit="Sites" sub={`${num(summary.inspection_not_done)} pending`} onClick={() => openDrillDown('inspection-done', 'Material Inspection Done')} />

        <JhKpiCard icon={JH_ICONS.done} tone="emerald" label="Installed" value={num(summary.installation_done)} unit="Sites" sub={`${num(summary.installation_not_done)} pending`} badge={`${pctInst}%`} onClick={() => openDrillDown('installation-done', 'Installation Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="Install Pending" value={num(summary.installation_not_done)} unit="Sites" sub="Awaiting installation" badge={`${pctInstPend}%`} onClick={() => openDrillDown('installation-not-done', 'Installation Not Done')} />
        <JhKpiCard icon={JH_ICONS.shield} tone="emerald" label="BREDA Inspected" value={num(summary.installation_inspect)} unit="Sites" sub={`${num(summary.installation_not_inspect)} pending`} badge={`${pctBreda}%`} onClick={() => openDrillDown('installation-inspection-done', 'BREDA Inspection Done')} />
        <JhKpiCard icon={JH_ICONS.x} tone="red" label="BREDA Pending" value={num(summary.installation_not_inspect)} unit="Sites" sub="Awaiting BREDA check" onClick={() => openDrillDown('installation-inspection-not-done', 'BREDA Inspection Pending')} />
        <JhKpiCard icon={JH_ICONS.credit} tone="emerald" label="Payment 40% Done" value={num(summary.pay_40)} unit="Sites" sub="40% payment settled" onClick={() => openDrillDown('payment-40', 'Payment 40% Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="Payment 40% Pending" value={num(summary.pay_not_40)} unit="Sites" sub="40% payment pending" onClick={() => openDrillDown('payment-not-40', 'Payment 40% Pending')} />
        <JhKpiCard icon={JH_ICONS.credit} tone="cyan" label="Payment 5% Done" value={num(summary.pay_5)} unit="Sites" sub="5% payment settled" onClick={() => openDrillDown('payment-5', 'Payment 5% Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="Payment 5% Pending" value={num(summary.pay_not_5)} unit="Sites" sub="5% payment pending" onClick={() => openDrillDown('payment-not-5', 'Payment 5% Pending')} />
        <JhKpiCard icon={JH_ICONS.credit} tone="violet" label="Payment 25% Done" value={num(summary.pay_25)} unit="Sites" sub="25% payment settled" onClick={() => openDrillDown('payment-25', 'Payment 25% Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="amber" label="Payment 25% Pending" value={num(summary.pay_not_25)} unit="Sites" sub="25% payment pending" onClick={() => openDrillDown('payment-not-25', 'Payment 25% Pending')} />

        {/* AMC 1st to 5th 6-Month Cards */}
        <JhKpiCard icon={JH_ICONS.award} tone="accent" label="AMC 1st 6M" value={num(summary.amc_1st_6)} unit="Sites" sub={`${num(summary.amc_not_1st_6)} pending`} onClick={() => openDrillDown('amc-1st-6', 'AMC 1st 6-Month Done')} />
        <JhKpiCard icon={JH_ICONS.award} tone="cyan" label="AMC 2nd 6M" value={num(summary.amc_2nd_6)} unit="Sites" sub={`${num(summary.amc_not_2nd_6)} pending`} onClick={() => openDrillDown('amc-2nd-6', 'AMC 2nd 6-Month Done')} />
        <JhKpiCard icon={JH_ICONS.award} tone="emerald" label="AMC 3rd 6M" value={num(summary.amc_3rd_6)} unit="Sites" sub={`${num(summary.amc_not_3rd_6)} pending`} onClick={() => openDrillDown('amc-3rd-6', 'AMC 3rd 6-Month Done')} />
        <JhKpiCard icon={JH_ICONS.award} tone="violet" label="AMC 4th 6M" value={num(summary.amc_4th_6)} unit="Sites" sub={`${num(summary.amc_not_4th_6)} pending`} onClick={() => openDrillDown('amc-4th-6', 'AMC 4th 6-Month Done')} />
        <JhKpiCard icon={JH_ICONS.award} tone="pink" label="AMC 5th 6M" value={num(summary.amc_5th_6)} unit="Sites" sub={`${num(summary.amc_not_5th_6)} pending`} onClick={() => openDrillDown('amc-5th-6', 'AMC 5th 6-Month Done')} />
        <JhKpiCard icon={JH_ICONS.clock} tone="red" label="AMC 1st Pending" value={num(summary.amc_not_1st_6)} unit="Sites" sub="Click to view AMC 1st pending" onClick={() => openDrillDown('amc-not-1st-6', 'AMC 1st 6-Month Pending')} />

        {/* Charts */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Geographic Breakdown</span>
              <h2 className="ax-card__title">District Wise SSL Installations</h2>
              <p className="ax-card__subtitle">{num(summary.installation_done)} installed of {num(summary.site_count)} sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {chartDistricts.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`jh-ssl-dist-${chartH}-${chartDistricts.map((d: any) => `${d.district}-${d.inst_complete}`).join('-')}`}
                  type="bar"
                  height={chartH}
                  legend="top"
                  series={[
                    { name: 'Installed', data: chartDistricts.map((d: any) => d.inst_complete) },
                    { name: 'Total Sites', data: chartDistricts.map((d: any) => d.site_count) },
                  ]}
                  apex={{
                    colors: [JH_COLORS.green, JH_COLORS.blue],
                    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '40%' } },
                    xaxis: { categories: chartDistricts.map((d: any) => d.district), labels: { style: { fontSize: '11px' }, rotate: -35 } },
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
              <h2 className="ax-card__title">SSL Installation Status</h2>
              <p className="ax-card__subtitle">Total {num(summary.site_count)} Sites</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            <Suspense fallback={<div className="ax-skeleton" style={{ height: donutH }} />}>
              <ApexChart
                key={`jh-ssl-donut-${donutH}-${summary.installation_done}-${summary.installation_not_done}`}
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

        {/* Monthly Installations + Payment & Inspection Milestones */}
        <section className="ax-card ax-card--chart ax-col--8">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Monthly Execution</span>
              <h2 className="ax-card__title">Monthly SSL Installation Trend</h2>
              <p className="ax-card__subtitle">Chronological monthly completion trend</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0 }}>
            {monthlyInstallations.length > 0 ? (
              <Suspense fallback={<div className="ax-skeleton" style={{ height: chartH }} />}>
                <ApexChart
                  key={`jh-ssl-month-${chartH}-${monthlyInstallations.map((m: any) => m.total).join('-')}`}
                  type="area"
                  height={chartH}
                  legend="top"
                  series={[{ name: 'Installations', data: monthlyInstallations.map((m: any) => m.total) }]}
                  apex={{
                    colors: [JH_COLORS.blue],
                    stroke: { curve: 'smooth', width: 2 },
                    xaxis: { categories: monthlyInstallations.map((m: any) => m.month) },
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
              <span className="ax-card__eyebrow">Lifecycle Milestones</span>
              <h2 className="ax-card__title">SSL Execution & Payments</h2>
              <p className="ax-card__subtitle">Progress across key SSL stages</p>
            </div>
          </div>
          <div className="ax-card__body" style={{ paddingTop: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Work Order Received', v: summary.wo_recieved, color: JH_COLORS.blue, status: 'work-order-recieved' },
              { label: 'Material Supplied', v: summary.supply_done, color: JH_COLORS.cyan, status: 'supplied' },
              { label: 'Material Inspection', v: summary.inspection_done, color: JH_COLORS.violet, status: 'inspection-done' },
              { label: 'Installation Done', v: summary.installation_done, color: JH_COLORS.green, status: 'installation-done' },
              { label: 'BREDA Inspected', v: summary.installation_inspect, color: JH_COLORS.pink, status: 'installation-inspection-done' },
              { label: 'Payment 40% Done', v: summary.pay_40, color: JH_COLORS.green, status: 'payment-40' },
              { label: 'Payment 5% Done', v: summary.pay_5, color: JH_COLORS.cyan, status: 'payment-5' },
              { label: 'Payment 25% Done', v: summary.pay_25, color: JH_COLORS.blue, status: 'payment-25' },
            ].map((m) => {
              const p = pctOf(m.v, summary.site_count || 1);
              return (
                <div key={m.label} style={{ cursor: 'pointer' }} onClick={() => openDrillDown(m.status, m.label)}>
                  <div className="ax-cluster" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 500 }}>{m.label}</span>
                    <b className="ax-num" style={{ fontSize: 'var(--ax-text-xs)', color: m.color }}>
                      {num(m.v)} / {num(summary.site_count)} ({p}%)
                    </b>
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

        {/* Grouped Breakdown Tables: Districts, Blocks, Phases, Vendors */}
        <GroupedSslTable
          eyebrow="Geographic Breakdown"
          title="District Wise Summary"
          colHeader="District"
          rows={districts}
          mode="district"
          searchPlaceholder="Search district…"
          exportFilePrefix="Jharkhand_SSL_Districts"
          onDrillDown={openDrillDown}
        />

        <GroupedSslTable
          eyebrow="Block Breakdown"
          title="Block Wise Summary"
          colHeader="Block"
          rows={blocks}
          mode="block"
          searchPlaceholder="Search block…"
          exportFilePrefix="Jharkhand_SSL_Blocks"
          onDrillDown={openDrillDown}
        />

        <GroupedSslTable
          eyebrow="Phase Breakdown"
          title="Phase Wise Summary"
          colHeader="Phase"
          rows={phases}
          mode="phase"
          searchPlaceholder="Search phase…"
          exportFilePrefix="Jharkhand_SSL_Phases"
          onDrillDown={openDrillDown}
        />

        <GroupedSslTable
          eyebrow="Vendor Breakdown"
          title="Vendor Wise Summary"
          colHeader="Vendor (Installed By)"
          rows={vendors}
          mode="vendor"
          searchPlaceholder="Search vendor…"
          exportFilePrefix="Jharkhand_SSL_Vendors"
          onDrillDown={openDrillDown}
        />
      </div>
    </div>
  );
}
