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
  .up-kc-kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }
  @media (max-width: 1280px) {
    .up-kc-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .up-kc-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 480px) {
    .up-kc-kpis { grid-template-columns: 1fr; }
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
