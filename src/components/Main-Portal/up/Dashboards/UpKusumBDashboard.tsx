import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  usePagination,
  type ExportColumn,
} from '../../../../common';
import { UP_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import { KpiCard, StatusFeedbackBanners, TABLE_PAGE_CSS } from '../../shared/mainPortalUi';

type BifurcationTab = 'vendor' | 'district' | 'phase';

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const pickNum = (obj: Record<string, any> | undefined, ...keys: string[]): number => {
  if (!obj) return 0;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') {
      return num(obj[k]);
    }
  }
  return 0;
};

const DASHBOARD_CSS = `
  ${TABLE_PAGE_CSS}
  .up-kb-notice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 10px;
    background: linear-gradient(90deg, rgba(37, 89, 191, 0.08), rgba(14, 165, 233, 0.06));
    border: 1px solid rgba(37, 89, 191, 0.18);
    margin-bottom: 16px;
    font-size: 13px;
    color: #1e293b;
  }
  .up-kb-kpis {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }
  .up-kb-charts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 22px;
  }
  @media (max-width: 1280px) {
    .up-kb-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .up-kb-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .up-kb-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .up-kb-charts { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .up-kb-kpis { grid-template-columns: 1fr; }
  }
  .up-kb-chart-card {
    background: var(--ax-surface, #ffffff);
    border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 14px;
    padding: 16px 18px;
    box-shadow: var(--ax-shadow-sm, 0 1px 3px rgba(15, 23, 42, 0.04));
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .up-kb-chart-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .up-kb-chart-title {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
  }
  .up-kb-chart-sub {
    font-size: 11.5px;
    color: #64748b;
  }
  .up-kb-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    font-size: 11.5px;
    color: #475569;
  }
  .up-kb-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .up-kb-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    display: inline-block;
  }
`;

export default function UpKusumBDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [volume, setVolume] = useState('all');
  const [volumes, setVolumes] = useState<string[]>([]);
  const [query, setQuery] = useState<Record<string, any>>({});
  const [vendorRows, setVendorRows] = useState<Record<string, any>[]>([]);
  const [districtRows, setDistrictRows] = useState<Record<string, any>[]>([]);
  const [phaseRows, setPhaseRows] = useState<Record<string, any>[]>([]);
  const [capacityRows, setCapacityRows] = useState<Record<string, any>[]>([]);
  const [activeTab, setActiveTab] = useState<BifurcationTab>('vendor');
  const [search, setSearch] = useState('');

  const loadDashboard = useCallback(async (vol: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const base = UP_MAIN_APIS.DASHBOARDS.KUSUM_B.dashboard!;
      const endpoint = base.replace(/volume=[^&]*/i, `volume=${encodeURIComponent(vol)}`);
      const res = await mainPortalService.fetchRaw(endpoint);
      const data = res?.data ?? res ?? {};
      const rawVol = Array.isArray(data.vol) ? data.vol : Array.isArray(data.volumes) ? data.volumes : [];
      setVolumes(
        rawVol
          .map((v: unknown) => (v === null || v === undefined ? '' : String(v).trim()))
          .filter(Boolean)
      );
      setQuery({
        ...(data && typeof data === 'object' ? data : {}),
        ...(data.query && typeof data.query === 'object' ? data.query : {}),
        ...(data.total_bar && typeof data.total_bar === 'object' ? data.total_bar : {}),
      });
      setVendorRows(
        Array.isArray(data.vendors) ? data.vendors : Array.isArray(data.vendorwise) ? data.vendorwise : []
      );
      setDistrictRows(
        Array.isArray(data.districts) ? data.districts : Array.isArray(data.districtwise) ? data.districtwise : []
      );
      setPhaseRows(
        Array.isArray(data.phases) ? data.phases : Array.isArray(data.phasewise) ? data.phasewise : []
      );
      setCapacityRows(Array.isArray(data.capacity) ? data.capacity : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Kusum B Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(volume);
  }, [loadDashboard, volume]);

  const getGroupLabel = useCallback(
    (r: Record<string, any>) => {
      if (activeTab === 'vendor') return String(r.vendor_name ?? r.name ?? r.vendor ?? 'Unknown');
      if (activeTab === 'district') return String(r.district ?? r.installation_dsitrict ?? 'Unknown');
      return String(r.phase ?? 'N/A');
    },
    [activeTab]
  );

  const activeRows = useMemo(() => {
    const source = activeTab === 'vendor' ? vendorRows : activeTab === 'district' ? districtRows : phaseRows;
    const q = search.trim().toLowerCase();
    if (!q) return source;
    return source.filter((r) => getGroupLabel(r).toLowerCase().includes(q));
  }, [activeTab, districtRows, getGroupLabel, phaseRows, search, vendorRows]);

  const {
    paged,
    curPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: activeRows, initialPageSize: 25 });

  const barItems = useMemo(() => districtRows.slice(0, 8), [districtRows]);
  const barMax = useMemo(() => {
    const vals = barItems.flatMap((d) => [
      pickNum(d, 'allocate', 'site_count'),
      pickNum(d, 'material_supplied', 'supply_done'),
      pickNum(d, 'total_installed', 'install'),
    ]);
    return Math.max(1, ...vals);
  }, [barItems]);

  const donutSegments = useMemo(() => {
    const supplied = pickNum(query, 'material_supply', 'material_supplied');
    const installed = pickNum(query, 'total_install', 'total_installed');
    const jcr = pickNum(query, 'file_submit');
    const scada = pickNum(query, 'scada_data', 'data_upload_scada');
    const total = Math.max(1, supplied + installed + jcr + scada);
    const items = [
      { label: 'Supplied', value: supplied, color: '#2559bf' },
      { label: 'Installed', value: installed, color: '#10b981' },
      { label: 'JCR Submit', value: jcr, color: '#06b6d4' },
      { label: 'SCADA Done', value: scada, color: '#f59e0b' },
    ];
    let offset = 0;
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    return items.map((seg) => {
      const len = (seg.value / total) * circumference;
      const out = { ...seg, len, offset, circumference, radius };
      offset += len;
      return out;
    });
  }, [query]);

  const phaseLine = useMemo(() => {
    const pts = (phaseRows.length ? phaseRows : capacityRows).slice(0, 10).map((r, idx) => ({
      label: String(r.phase ?? r.pump_capacity ?? `#${idx + 1}`).slice(0, 7),
      allocated: pickNum(r, 'allocate', 'pump_count'),
      pay40: pickNum(r, 'pay40', 'pay_40'),
    }));
    const maxVal = Math.max(1, ...pts.map((p) => Math.max(p.allocated, p.pay40)));
    return { pts, maxVal };
  }, [capacityRows, phaseRows]);

  const colHeader = activeTab === 'vendor' ? 'Vendor' : activeTab === 'district' ? 'District' : 'Phase';

  const exportColumns = useMemo<ExportColumn<Record<string, any>>[]>(
    () => [
      { header: colHeader, accessor: (r) => getGroupLabel(r) },
      { header: 'Total allocation', accessor: (r) => pickNum(r, 'allocate', 'site_count', 'total', 'total_allocation') },
      { header: 'Material Supplied', accessor: (r) => pickNum(r, 'material_supplied', 'supply_done', 'supplied') },
      { header: 'Pending Supplied', accessor: (r) => pickNum(r, 'not_supplied', 'material_not_supplied', 'supply_not_done', 'pending_supplied') },
      { header: 'Total Installed', accessor: (r) => pickNum(r, 'total_installed', 'install', 'installation_done', 'installed') },
      { header: 'Pending Installation', accessor: (r) => pickNum(r, 'pending_installed', 'not_install', 'installation_not_done', 'pending_install') },
      { header: 'Inspection Done', accessor: (r) => pickNum(r, 'inspect_done', 'inspection_done', 'sys_inspect_done') },
      { header: 'Inspection Pending', accessor: (r) => pickNum(r, 'pending_inspection', 'inspection_pending', 'inspect_pending', 'sys_inspect_pending') },
      { header: '40 %Payment Done', accessor: (r) => pickNum(r, 'pay40', 'pay_40', 'pay40_done') },
      { header: '40% Payment Pending', accessor: (r) => pickNum(r, 'notpay40', 'not_pay40', 'pay_not_40', 'pay40_pending') },
      { header: '35% Payment Done', accessor: (r) => pickNum(r, 'pay35', 'pay_35', 'pay35_done') },
      { header: '35% Payment Pending', accessor: (r) => pickNum(r, 'notpay35', 'not_pay35', 'pay_not_35', 'pay35_pending') },
      { header: '15% Payment Done', accessor: (r) => pickNum(r, 'pay15', 'pay_15', 'pay15_done') },
      { header: '15% Payment Pending', accessor: (r) => pickNum(r, 'notpay15', 'not_pay15', 'pay_not_15', 'pay15_pending') },
      { header: '10 %Payment Done', accessor: (r) => pickNum(r, 'pay10', 'pay_10', 'pay10_done') },
      { header: '10% Payment Pending', accessor: (r) => pickNum(r, 'notpay10', 'not_pay10', 'pay_not_10', 'pay10_pending') },
      { header: 'Data Upload Scada', accessor: (r) => pickNum(r, 'data_upload_scada', 'scada_done', 'scada_upload') },
      { header: 'Data Pending Scada', accessor: (r) => pickNum(r, 'data_pending_scada', 'scada_pending', 'data_not_upload_on_scada', 'not_scada') },
    ],
    [colHeader, getGroupLabel]
  );

  return (
    <div className="ax-page solar-erp-page">
      <style>{DASHBOARD_CSS}</style>

      <PageHead
        title="UP Kusum B Dashboard"
        subtitle="PM-KUSUM Component B solar pump installations & progress in UP"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'Dashboard' },
          { label: 'Kusum B Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by Volume"
              className="ax-input"
              style={{ width: 'auto', minWidth: 130, height: 32, padding: '2px 10px', fontSize: 12.5 }}
              value={volume}
              onChange={(e) => {
                setVolume(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Volume</option>
              {volumes.map((v) => (
                <option key={v} value={v}>
                  Volume {v}
                </option>
              ))}
            </select>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadDashboard(volume)}>
              Refresh
            </button>
            <Link to="/main-portal/up/swp/kusum-b/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Kusum B
            </Link>
            <Link to="/main-portal/up/swp/kusum-b/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Kusum B
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg=""
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => {}}
      />

      {/* Live Notice */}
      <div className="up-kb-notice">
        <span>
          <strong>Notice:</strong> Kusum B installation tracking is live.{' '}
          <strong>{pickNum(query, 'jk_count', 'allocate', 'site_count')}</strong> total sites, survey done{' '}
          <strong>{pickNum(query, 'surveydone', 'survey_done')}</strong>.
        </span>
        <span style={{ fontSize: 12, color: '#475569' }}>
          Districts: <strong>{districtRows.length}</strong> • Vendors: <strong>{vendorRows.length}</strong> • Phases:{' '}
          <strong>{phaseRows.length}</strong>
        </span>
      </div>

      {/* 9 KPI Cards */}
      <div className="up-kb-kpis">
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Total Sites"
          value={pickNum(query, 'jk_count', 'allocate', 'site_count', 'total_sites')}
          sub="Total Sites"
          onClick={() => navigate('/main-portal/up/swp/kusum-b/view')}
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Material Supply Status"
          value={`${pickNum(query, 'material_supply', 'material_supplied', 'supply_done')} / ${pickNum(query, 'material_not_supply', 'not_supplied', 'material_not_supplied', 'supply_not_done')}`}
          sub="Supplied / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Total Installation"
          value={`${pickNum(query, 'total_install', 'total_installed', 'install', 'installation_done')} / ${pickNum(query, 'total_not_install', 'pending_installed', 'not_install', 'installation_not_done')}`}
          sub="Installed / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="JCR Status"
          value={`${pickNum(query, 'file_submit', 'jcr_submitted')} / ${pickNum(query, 'file_not_submit', 'jcr_pending')}`}
          sub="JCR Submited / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Payment 40% Status"
          value={`${pickNum(query, 'pay40', 'pay_40')} / ${pickNum(query, 'notpay40', 'not_pay40', 'pay_not_40')}`}
          sub="40% Done / 40% Pending"
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Payment 35% Status"
          value={`${pickNum(query, 'pay35', 'pay_35')} / ${pickNum(query, 'notpay35', 'not_pay35', 'pay_not_35')}`}
          sub="35% Done / 35% Pending"
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="Payment 15% Status"
          value={`${pickNum(query, 'pay15', 'pay_15')} / ${pickNum(query, 'notpay15', 'not_pay15', 'pay_not_15')}`}
          sub="15% Done / 15% Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="Payment 10% Status"
          value={`${pickNum(query, 'pay10', 'pay_10')} / ${pickNum(query, 'notpay10', 'not_pay10', 'pay_not_10')}`}
          sub="10% Done / 10% Pending"
        />
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Data Upload On Scada"
          value={`${pickNum(query, 'scada_data', 'data_upload_scada', 'scada_done')} / ${pickNum(query, 'scada_pending', 'data_pending_scada', 'data_not_upload_on_scada')}`}
          sub="Done / Pending"
        />
      </div>

      {/* 3 Professional SVG Charts */}
      <div className="up-kb-charts">
        <div className="up-kb-chart-card">
          <div className="up-kb-chart-head">
            <h3 className="up-kb-chart-title">District Wise Progress</h3>
            <span className="up-kb-chart-sub">Bar Chart</span>
          </div>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 360 180" style={{ width: '100%', height: 180, display: 'block' }}>
              {[0, 0.5, 1].map((t) => {
                const y = 140 - t * 110;
                return (
                  <g key={t}>
                    <line x1={24} y1={y} x2={348} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <text x={4} y={y + 4} fontSize={9} fill="#64748b">
                      {Math.round(barMax * t)}
                    </text>
                  </g>
                );
              })}
              {barItems.length === 0 ? (
                <text x={180} y={92} textAnchor="middle" fontSize={11} fill="#94a3b8">
                  No district data
                </text>
              ) : (
                barItems.map((d, idx) => {
                  const groupW = 320 / Math.max(1, barItems.length);
                  const gx = 28 + idx * groupW;
                  const bw = Math.min(10, Math.max(5, groupW / 4.5));
                  const h1 = (pickNum(d, 'allocate', 'site_count') / barMax) * 110;
                  const h2 = (pickNum(d, 'material_supplied', 'supply_done') / barMax) * 110;
                  const h3 = (pickNum(d, 'total_installed', 'install') / barMax) * 110;
                  const label = String(d.installation_dsitrict ?? d.district ?? '').slice(0, 7);
                  return (
                    <g key={idx}>
                      <rect x={gx} y={140 - h1} width={bw} height={Math.max(2, h1)} rx={2} fill="#2559bf" />
                      <rect x={gx + bw + 2} y={140 - h2} width={bw} height={Math.max(2, h2)} rx={2} fill="#06b6d4" />
                      <rect x={gx + (bw + 2) * 2} y={140 - h3} width={bw} height={Math.max(2, h3)} rx={2} fill="#10b981" />
                      <text x={gx + bw * 1.5} y={156} textAnchor="middle" fontSize={9} fill="#475569">
                        {label}
                      </text>
                    </g>
                  );
                })
              )}
            </svg>
          </div>
          <div className="up-kb-legend">
            <span className="up-kb-legend-item">
              <span className="up-kb-dot" style={{ background: '#2559bf' }} /> Allocated
            </span>
            <span className="up-kb-legend-item">
              <span className="up-kb-dot" style={{ background: '#06b6d4' }} /> Supplied
            </span>
            <span className="up-kb-legend-item">
              <span className="up-kb-dot" style={{ background: '#10b981' }} /> Installed
            </span>
          </div>
        </div>

        <div className="up-kb-chart-card">
          <div className="up-kb-chart-head">
            <h3 className="up-kb-chart-title">Execution &amp; SCADA Share</h3>
            <span className="up-kb-chart-sub">Pie / Donut Chart</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, flexWrap: 'wrap', flex: 1 }}>
            <svg viewBox="0 0 140 140" style={{ width: 148, height: 148, flexShrink: 0 }}>
              <circle cx={70} cy={70} r={54} fill="none" stroke="#f1f5f9" strokeWidth={18} />
              {donutSegments.map((s) => (
                <circle
                  key={s.label}
                  cx={70}
                  cy={70}
                  r={s.radius}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={18}
                  strokeDasharray={`${s.len} ${s.circumference - s.len}`}
                  strokeDashoffset={-s.offset}
                  transform="rotate(-90 70 70)"
                />
              ))}
              <text x={70} y={66} textAnchor="middle" fontSize={18} fontWeight={800} fill="#0f172a">
                {pickNum(query, 'jk_count', 'allocate', 'site_count')}
              </text>
              <text x={70} y={82} textAnchor="middle" fontSize={10} fill="#64748b">
                Sites
              </text>
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {donutSegments.map((s) => (
                <div key={s.label} className="up-kb-legend-item" style={{ justifyContent: 'space-between', minWidth: 135 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="up-kb-dot" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <strong style={{ color: '#0f172a' }}>{s.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="up-kb-chart-card">
          <div className="up-kb-chart-head">
            <h3 className="up-kb-chart-title">Phase Allocation vs 40% Pay</h3>
            <span className="up-kb-chart-sub">Line Chart</span>
          </div>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 360 180" style={{ width: '100%', height: 180, display: 'block' }}>
              {[0, 0.5, 1].map((t) => {
                const y = 140 - t * 110;
                return (
                  <g key={t}>
                    <line x1={26} y1={y} x2={348} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <text x={4} y={y + 4} fontSize={9} fill="#64748b">
                      {Math.round(phaseLine.maxVal * t)}
                    </text>
                  </g>
                );
              })}
              {phaseLine.pts.length === 0 ? (
                <text x={180} y={92} textAnchor="middle" fontSize={11} fill="#94a3b8">
                  No phase data
                </text>
              ) : (
                (() => {
                  const step = 310 / Math.max(1, phaseLine.pts.length - 1);
                  const polyA = phaseLine.pts
                    .map((p, i) => `${32 + i * step},${140 - (p.allocated / phaseLine.maxVal) * 110}`)
                    .join(' ');
                  const polyB = phaseLine.pts
                    .map((p, i) => `${32 + i * step},${140 - (p.pay40 / phaseLine.maxVal) * 110}`)
                    .join(' ');
                  return (
                    <>
                      <polyline fill="none" stroke="#2559bf" strokeWidth={2.4} points={polyA} />
                      <polyline fill="none" stroke="#10b981" strokeWidth={2.2} strokeDasharray="4 2" points={polyB} />
                      {phaseLine.pts.map((p, i) => {
                        const cx = 32 + i * step;
                        const cy = 140 - (p.allocated / phaseLine.maxVal) * 110;
                        return (
                          <g key={`${p.label}-${i}`}>
                            <circle cx={cx} cy={cy} r={3} fill="#2559bf" />
                            <text x={cx} y={156} textAnchor="middle" fontSize={8.5} fill="#475569">
                              {p.label}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()
              )}
            </svg>
          </div>
          <div className="up-kb-legend">
            <span className="up-kb-legend-item">
              <span className="up-kb-dot" style={{ background: '#2559bf' }} /> Allocated
            </span>
            <span className="up-kb-legend-item">
              <span className="up-kb-dot" style={{ background: '#10b981' }} /> 40% Pay Done
            </span>
          </div>
        </div>
      </div>

      {/* Bifurcation Tabs */}
      <div className="asw-bifurcation-row" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'vendor' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('vendor');
            setPage(1);
          }}
        >
          Vendor Wise Bifurcation ({vendorRows.length})
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'district' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('district');
            setPage(1);
          }}
        >
          District Wise Bifurcation ({districtRows.length})
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'phase' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('phase');
            setPage(1);
          }}
        >
          Phase Wise Bifurcation ({phaseRows.length})
        </button>
      </div>

      {/* Data Table */}
      <section className="ax-card ax-col--12" aria-label="UP Kusum B Bifurcation">
        <div
          className="ax-card__header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div className="ax-card__titles">
            <h2 className="ax-card__title">{colHeader} Wise Bifurcation</h2>
            <p className="ax-card__subtitle">
              Showing {activeRows.length} {colHeader.toLowerCase()} record{activeRows.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder={`Search ${colHeader.toLowerCase()}...`}
                ariaLabel={`Search ${colHeader.toLowerCase()}`}
              />
              <TableExportToolbar
                onCopy={() => {
                  void copyTableDataToClipboard(activeRows, exportColumns);
                }}
                onExportCSV={() => exportDataToCSV(activeRows, exportColumns, `UP_KusumB_${colHeader}_Wise`)}
                onExportExcel={() => exportDataToExcel(activeRows, exportColumns, `UP_KusumB_${colHeader}_Wise`)}
                onExportPDF={() => printTableData(activeRows, exportColumns, `UP Kusum B — ${colHeader} Wise Bifurcation`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                <th className="ax-table__th" scope="col">{colHeader}</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Total allocation</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Material Supplied</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Pending Supplied</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Pending Installation</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Inspection Done</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Inspection Pending</th>
                <th className="ax-table__th ax-table__th--num" scope="col">40 %Payment Done</th>
                <th className="ax-table__th ax-table__th--num" scope="col">40% Payment Pending</th>
                <th className="ax-table__th ax-table__th--num" scope="col">35% Payment Done</th>
                <th className="ax-table__th ax-table__th--num" scope="col">35% Payment Pending</th>
                <th className="ax-table__th ax-table__th--num" scope="col">15% Payment Done</th>
                <th className="ax-table__th ax-table__th--num" scope="col">15% Payment Pending</th>
                <th className="ax-table__th ax-table__th--num" scope="col">10 %Payment Done</th>
                <th className="ax-table__th ax-table__th--num" scope="col">10% Payment Pending</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Data Upload Scada</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Data Pending Scada</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={19} style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)' }}>
                    Loading UP Kusum B Dashboard…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={19} style={{ padding: 0 }}>
                    <TableEmptyState
                      title={`No ${colHeader} Records Found`}
                      message={search ? 'No records match your search.' : `No ${colHeader.toLowerCase()} data returned by server.`}
                      onClear={search ? () => setSearch('') : undefined}
                    />
                  </td>
                </tr>
              ) : (
                paged.map((r, idx) => {
                  const srNo = (curPage - 1) * pageSize + idx + 1;
                  const label = getGroupLabel(r);
                  return (
                    <tr
                      key={`${label}-${idx}`}
                      className="ax-table__row"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/main-portal/up/swp/kusum-b/view')}
                    >
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        {label}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600, color: '#2559bf' }}>
                        {pickNum(r, 'allocate', 'site_count', 'total', 'total_allocation')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'material_supplied', 'supply_done', 'supplied')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'not_supplied', 'material_not_supplied', 'supply_not_done', 'pending_supplied')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'total_installed', 'install', 'installation_done', 'installed')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pending_installed', 'not_install', 'installation_not_done', 'pending_install')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'inspect_done', 'inspection_done', 'sys_inspect_done')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pending_inspection', 'inspection_pending', 'inspect_pending', 'sys_inspect_pending')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pay40', 'pay_40', 'pay40_done')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'notpay40', 'not_pay40', 'pay_not_40', 'pay40_pending')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pay35', 'pay_35', 'pay35_done')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'notpay35', 'not_pay35', 'pay_not_35', 'pay35_pending')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pay15', 'pay_15', 'pay15_done')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'notpay15', 'not_pay15', 'pay_not_15', 'pay15_pending')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'pay10', 'pay_10', 'pay10_done')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'notpay10', 'not_pay10', 'pay_not_10', 'pay10_pending')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'data_upload_scada', 'scada_done', 'scada_upload')}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {pickNum(r, 'data_pending_scada', 'scada_pending', 'data_not_upload_on_scada', 'not_scada')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid var(--ax-border, #e2e8f0)' }}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={curPage}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(s) => {
                setPageSize(s);
                setPage(1);
              }}
              pageSizeOptions={[10, 25, 50, 100]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
