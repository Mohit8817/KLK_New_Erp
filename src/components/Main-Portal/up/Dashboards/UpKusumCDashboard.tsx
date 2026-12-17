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

type BifurcationTab = 'vendor' | 'district' | 'phase' | 'kc';

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const DASHBOARD_CSS = `
  ${TABLE_PAGE_CSS}
  .up-kc-notice {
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
  .up-kc-kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }
  .up-kc-charts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 22px;
  }
  @media (max-width: 1280px) {
    .up-kc-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .up-kc-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .up-kc-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .up-kc-charts { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .up-kc-kpis { grid-template-columns: 1fr; }
  }
  .up-kc-chart-card {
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
  .up-kc-chart-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .up-kc-chart-title {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
  }
  .up-kc-chart-sub {
    font-size: 11.5px;
    color: #64748b;
  }
  .up-kc-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    font-size: 11.5px;
    color: #475569;
  }
  .up-kc-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .up-kc-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    display: inline-block;
  }
`;

export default function UpKusumCDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [volume, setVolume] = useState('all');
  const [volumes, setVolumes] = useState<string[]>([]);
  const [query, setQuery] = useState<Record<string, any>>({});
  const [vendorRows, setVendorRows] = useState<Record<string, any>[]>([]);
  const [districtRows, setDistrictRows] = useState<Record<string, any>[]>([]);
  const [phaseRows, setPhaseRows] = useState<Record<string, any>[]>([]);
  const [kcRows, setKcRows] = useState<Record<string, any>[]>([]);
  const [activeTab, setActiveTab] = useState<BifurcationTab>('vendor');
  const [search, setSearch] = useState('');

  const loadDashboard = useCallback(async (vol: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const base = UP_MAIN_APIS.DASHBOARDS.KUSUM_C.dashboard!;
      const endpoint = base.replace(/volume=[^&]*/i, `volume=${encodeURIComponent(vol)}`);
      const res = await mainPortalService.fetchRaw(endpoint);
      const data = res?.data ?? res ?? {};
      const rawVol = Array.isArray(data.vol) ? data.vol : [];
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
      setVendorRows(Array.isArray(data.vendorwise) ? data.vendorwise : []);
      setDistrictRows(Array.isArray(data.districtwise) ? data.districtwise : []);
      setPhaseRows(Array.isArray(data.phasewise) ? data.phasewise : []);
      setKcRows(Array.isArray(data.kcwise) ? data.kcwise : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Kusum C Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(volume);
  }, [loadDashboard, volume]);

  const getGroupLabel = useCallback(
    (r: Record<string, any>) => {
      if (activeTab === 'vendor') return String(r.c_contractor_name || 'NA');
      if (activeTab === 'district') return String(r.f_district || 'NA');
      if (activeTab === 'phase') return String(r.phase || 'NA');
      return String(r.kc_wise || 'NA');
    },
    [activeTab]
  );

  const activeRows = useMemo(() => {
    const source =
      activeTab === 'vendor'
        ? vendorRows
        : activeTab === 'district'
        ? districtRows
        : activeTab === 'phase'
        ? phaseRows
        : kcRows;
    const q = search.trim().toLowerCase();
    if (!q) return source;
    return source.filter((r) => getGroupLabel(r).toLowerCase().includes(q));
  }, [activeTab, districtRows, getGroupLabel, kcRows, phaseRows, search, vendorRows]);

  const {
    paged,
    curPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: activeRows, initialPageSize: 25 });

  const barItems = useMemo(
    () => districtRows.filter((d) => String(d.f_district || '').trim() !== '').slice(0, 8),
    [districtRows]
  );
  const barMax = useMemo(() => {
    const vals = barItems.flatMap((d) => [num(d.allocate), num(d.material_supplied), num(d.total_installed)]);
    return Math.max(1, ...vals);
  }, [barItems]);

  const donutSegments = useMemo(() => {
    const bos = num(query.mt_bos_done);
    const vfd = num(query.vfd_done);
    const inv = num(query.mt_inverter_done);
    const str = num(query.mt_structure_done);
    const total = Math.max(1, bos + vfd + inv + str);
    const items = [
      { label: 'BOS Done', value: bos, color: '#2559bf' },
      { label: 'VFD Done', value: vfd, color: '#06b6d4' },
      { label: 'Inverter Done', value: inv, color: '#10b981' },
      { label: 'Structure Done', value: str, color: '#f59e0b' },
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
    const pts = phaseRows.slice(0, 10).map((r, idx) => ({
      label: String(r.phase || `#${idx + 1}`).slice(0, 8),
      installed: num(r.total_installed),
      inspected: num(r.inspect_done),
    }));
    const maxVal = Math.max(1, ...pts.map((p) => Math.max(p.installed, p.inspected)));
    return { pts, maxVal };
  }, [phaseRows]);

  const colHeader =
    activeTab === 'vendor'
      ? 'Vendor'
      : activeTab === 'district'
      ? 'District'
      : activeTab === 'phase'
      ? 'Phase'
      : 'KC Wise';

  const tabTitle =
    activeTab === 'kc' ? 'Data Bifurcation KC Wise' : `${colHeader} Wise Bifurcation`;

  const metricCols = useMemo(() => {
    const cols = [
      { key: 'allocate', header: 'Total Sites' },
      { key: 'material_supplied', header: 'Material Supplied' },
      { key: 'not_supplied', header: 'Pending Supplied' },
      { key: 'total_installed', header: 'Total Installed' },
      { key: 'pending_installed', header: 'Pending Installation' },
      { key: 'inspect_done', header: 'Inspection Done' },
      { key: 'pending_inspection', header: 'Inspection Pending' },
      ...(activeTab === 'kc'
        ? [
            { key: 'net_metering_slip_done', header: 'Net Metering Slip Done' },
            { key: 'net_metering_slip_pending', header: 'Net Metering Slip Pending' },
            { key: 'sealing_slip_done', header: 'Sealing Slip Done' },
            { key: 'sealing_slip_pending', header: 'Sealing Slip Pending' },
          ]
        : []),
      { key: 'mt_bos_done', header: 'BOS Done' },
      { key: 'mt_bos_pending', header: 'BOS Pending' },
      { key: 'vfd_done', header: 'VFD Done' },
      { key: 'vfd_pending', header: 'VFD Pending' },
      { key: 'mt_inverter_done', header: 'Inverter Done' },
      { key: 'mt_inverter_pending', header: 'Inverter Pending' },
      { key: 'mt_structure_done', header: 'Structure Done' },
      { key: 'mt_structure_pending', header: 'Structure Pending' },
      { key: 'pay1', header: '70% Payment Done' },
      { key: 'notpay1', header: '70% Payment Pending' },
      { key: 'pay2', header: '15% Payment Done' },
      { key: 'notpay2', header: '15% Payment Pending' },
      { key: 'pay3', header: 'AMC-1 Payment Done' },
      { key: 'notpay3', header: 'AMC-1 Payment Pending' },
      { key: 'pay4', header: 'AMC-2 Payment Done' },
      { key: 'notpay4', header: 'AMC-2 Payment Pending' },
      { key: 'pay5', header: 'AMC-3 Payment Done' },
      { key: 'notpay5', header: 'AMC-3 Payment Pending' },
      { key: 'pay6', header: 'AMC-4 Payment Done' },
      { key: 'notpay6', header: 'AMC-4 Payment Pending' },
      { key: 'pay7', header: 'AMC-5 Payment Done' },
      { key: 'notpay7', header: 'AMC-5 Payment Pending' },
    ];
    return cols;
  }, [activeTab]);

  const exportColumns = useMemo<ExportColumn<Record<string, any>>[]>(
    () => [
      { header: colHeader, accessor: (r) => getGroupLabel(r) },
      ...metricCols.map((c) => ({
        header: c.header,
        accessor: (r: Record<string, any>) => num(r[c.key]),
      })),
    ],
    [colHeader, getGroupLabel, metricCols]
  );

  return (
    <div className="ax-page solar-erp-page">
      <style>{DASHBOARD_CSS}</style>

      <PageHead
        title="UP Kusum C Dashboard"
        subtitle="PM-KUSUM Component C solar pump feeder & installation analytics in UP"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'Dashboard' },
          { label: 'Kusum C Dashboard' },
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
            <Link to="/main-portal/up/swp/kusum-c/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Kusum C
            </Link>
            <Link to="/main-portal/up/swp/kusum-c/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Kusum C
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
      <div className="up-kc-notice">
        <span>
          <strong>Notice:</strong> Kusum C feeder &amp; pump tracking is live.{' '}
          <strong>{num(query.allocate)}</strong> allocated sites, survey done{' '}
          <strong>{num(query.sd_survey_done)}</strong>.
        </span>
        <span style={{ fontSize: 12, color: '#475569' }}>
          Districts: <strong>{districtRows.length}</strong> • Vendors: <strong>{vendorRows.length}</strong> • Phases:{' '}
          <strong>{phaseRows.length}</strong>
        </span>
      </div>

      {/* 12 KPI Cards */}
      <div className="up-kc-kpis">
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Allocate"
          value={num(query.allocate)}
          sub="Total"
          onClick={() => navigate('/main-portal/up/swp/kusum-c/view')}
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Material Supply Status"
          value={`${num(query.material_supplied)} / ${num(query.not_supplied)}`}
          sub="Supplied / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Installation"
          value={`${num(query.total_installed)} / ${num(query.pending_installed)}`}
          sub="Installed / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="Document Status"
          value={`${num(query.file_submit)} / ${num(query.file_not_submit)}`}
          sub="Submited / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Net Metering Slip Status"
          value={`${num(query.net_metering_slip_done)} / ${num(query.net_metering_slip_pending)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Sealing Slip Status"
          value={`${num(query.sealing_slip_done)} / ${num(query.sealing_slip_pending)}`}
          sub="Recieved / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="BOS Status"
          value={`${num(query.mt_bos_done)} / ${num(query.mt_bos_pending)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="VFD Status"
          value={`${num(query.vfd_done)} / ${num(query.vfd_pending)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Inverter Status"
          value={`${num(query.mt_inverter_done)} / ${num(query.mt_inverter_pending)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="Structure Status"
          value={`${num(query.mt_structure_done)} / ${num(query.mt_structure_pending)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Payment 70% Status"
          value={`${num(query.pay1)} / ${num(query.notpay1)}`}
          sub="Done / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Payment 15% Status"
          value={`${num(query.pay2)} / ${num(query.notpay2)}`}
          sub="Done / Pending"
        />
      </div>

      {/* 3 Professional SVG Charts */}
      <div className="up-kc-charts">
        <div className="up-kc-chart-card">
          <div className="up-kc-chart-head">
            <h3 className="up-kc-chart-title">District Wise Progress</h3>
            <span className="up-kc-chart-sub">Bar Chart</span>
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
                  const h1 = (num(d.allocate) / barMax) * 110;
                  const h2 = (num(d.material_supplied) / barMax) * 110;
                  const h3 = (num(d.total_installed) / barMax) * 110;
                  const label = String(d.f_district || '').slice(0, 7);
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
          <div className="up-kc-legend">
            <span className="up-kc-legend-item">
              <span className="up-kc-dot" style={{ background: '#2559bf' }} /> Allocate
            </span>
            <span className="up-kc-legend-item">
              <span className="up-kc-dot" style={{ background: '#06b6d4' }} /> Supplied
            </span>
            <span className="up-kc-legend-item">
              <span className="up-kc-dot" style={{ background: '#10b981' }} /> Installed
            </span>
          </div>
        </div>

        <div className="up-kc-chart-card">
          <div className="up-kc-chart-head">
            <h3 className="up-kc-chart-title">Equipment Readiness</h3>
            <span className="up-kc-chart-sub">Pie / Donut Chart</span>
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
                {num(query.total_installed)}
              </text>
              <text x={70} y={82} textAnchor="middle" fontSize={10} fill="#64748b">
                Installed
              </text>
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {donutSegments.map((s) => (
                <div key={s.label} className="up-kc-legend-item" style={{ justifyContent: 'space-between', minWidth: 135 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="up-kc-dot" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <strong style={{ color: '#0f172a' }}>{s.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="up-kc-chart-card">
          <div className="up-kc-chart-head">
            <h3 className="up-kc-chart-title">Phase Installed vs Inspected</h3>
            <span className="up-kc-chart-sub">Line Chart</span>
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
                    .map((p, i) => `${32 + i * step},${140 - (p.installed / phaseLine.maxVal) * 110}`)
                    .join(' ');
                  const polyB = phaseLine.pts
                    .map((p, i) => `${32 + i * step},${140 - (p.inspected / phaseLine.maxVal) * 110}`)
                    .join(' ');
                  return (
                    <>
                      <polyline fill="none" stroke="#2559bf" strokeWidth={2.4} points={polyA} />
                      <polyline fill="none" stroke="#10b981" strokeWidth={2.2} strokeDasharray="4 2" points={polyB} />
                      {phaseLine.pts.map((p, i) => {
                        const cx = 32 + i * step;
                        const cy = 140 - (p.installed / phaseLine.maxVal) * 110;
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
          <div className="up-kc-legend">
            <span className="up-kc-legend-item">
              <span className="up-kc-dot" style={{ background: '#2559bf' }} /> Installed
            </span>
            <span className="up-kc-legend-item">
              <span className="up-kc-dot" style={{ background: '#10b981' }} /> Inspected
            </span>
          </div>
        </div>
      </div>

      {/* 4 Bifurcation Tabs */}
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
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'kc' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('kc');
            setPage(1);
          }}
        >
          Data Bifurcation KC Wise ({kcRows.length})
        </button>
      </div>

      {/* Data Table */}
      <section className="ax-card ax-col--12" aria-label="UP Kusum C Bifurcation">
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
            <h2 className="ax-card__title">{tabTitle}</h2>
            <p className="ax-card__subtitle">
              Showing {activeRows.length} record{activeRows.length === 1 ? '' : 's'}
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
                onExportCSV={() => exportDataToCSV(activeRows, exportColumns, `UP_KusumC_${colHeader.replace(/\s+/g, '_')}`)}
                onExportExcel={() => exportDataToExcel(activeRows, exportColumns, `UP_KusumC_${colHeader.replace(/\s+/g, '_')}`)}
                onExportPDF={() => printTableData(activeRows, exportColumns, `UP Kusum C — ${tabTitle}`)}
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
                {metricCols.map((c) => (
                  <th key={c.key} className="ax-table__th ax-table__th--num" scope="col">
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={metricCols.length + 2} style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)' }}>
                    Loading UP Kusum C Dashboard…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={metricCols.length + 2} style={{ padding: 0 }}>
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
                      onClick={() => navigate('/main-portal/up/swp/kusum-c/view')}
                    >
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        {label}
                      </td>
                      {metricCols.map((c) => (
                        <td
                          key={c.key}
                          className="ax-table__td ax-table__td--num ax-num"
                          style={c.key === 'allocate' ? { fontWeight: 600, color: '#2559bf' } : undefined}
                        >
                          {num(r[c.key])}
                        </td>
                      ))}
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
