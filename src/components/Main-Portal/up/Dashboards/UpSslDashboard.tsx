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

interface UpSslDistrictRow {
  district: string;
  site_count: number;
  supply_done: number;
  supply_not_done: number;
  installation_done: number;
  installation_not_done: number;
  doc_submit: number;
  doc_not_submit: number;
  pay_85: number;
  pay_not_85: number;
  amc1: number;
  amc_not_1: number;
  amc2: number;
  amc_not_2: number;
  amc3: number;
  amc_not_3: number;
  amc4: number;
  amc_not_4: number;
  amc5: number;
  amc_not_5: number;
  amc_visit: number;
  amc_pending: number;
}

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const DASHBOARD_CSS = `
  ${TABLE_PAGE_CSS}
  .up-ssl-kpis {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }
  @media (max-width: 1280px) {
    .up-ssl-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .up-ssl-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 480px) {
    .up-ssl-kpis { grid-template-columns: 1fr; }
  }
`;

export default function UpSslDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [volume, setVolume] = useState('all');
  const [volumes, setVolumes] = useState<string[]>([]);
  const [query, setQuery] = useState<Record<string, any>>({});
  const [districts, setDistricts] = useState<UpSslDistrictRow[]>([]);
  const [activeTab, setActiveTab] = useState<'progress' | 'pendencies'>('progress');
  const [search, setSearch] = useState('');

  const loadDashboard = useCallback(async (vol: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const base = UP_MAIN_APIS.DASHBOARDS.SSL.dashboard!;
      const endpoint = base.replace(/volume=[^&]*/i, `volume=${encodeURIComponent(vol)}`);
      const res = await mainPortalService.fetchRaw(endpoint);
      const data = res?.data ?? res ?? {};
      const rawVol = Array.isArray(data.vol) ? data.vol : [];
      setVolumes(
        rawVol
          .map((v: unknown) => (v === null || v === undefined ? '' : String(v).trim()))
          .filter(Boolean)
      );
      setQuery(data.query && typeof data.query === 'object' ? data.query : {});
      setDistricts(Array.isArray(data.districts) ? data.districts : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP SSL Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(volume);
  }, [loadDashboard, volume]);

  const filteredDistricts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return districts;
    return districts.filter((d) => String(d.district ?? '').toLowerCase().includes(q));
  }, [districts, search]);

  const {
    paged,
    curPage,
    pageSize,
    totalItems,
    setPage,
    setPageSize,
  } = usePagination({ data: filteredDistricts, initialPageSize: 25 });

  const exportColumns = useMemo<ExportColumn<UpSslDistrictRow>[]>(() => {
    if (activeTab === 'progress') {
      return [
        { header: 'District', accessor: (r) => r.district || 'Unknown' },
        { header: 'Total Target', accessor: (r) => num(r.site_count) },
        { header: 'Total supply', accessor: (r) => num(r.supply_done) },
        { header: 'Total Installed', accessor: (r) => num(r.installation_done) },
        { header: '85% Payment Recieved', accessor: (r) => num(r.pay_85) },
        { header: 'AMC 1st Recieved', accessor: (r) => num(r.amc1) },
        { header: 'AMC 2nd Recieved', accessor: (r) => num(r.amc2) },
        { header: 'AMC 3rd Recieved', accessor: (r) => num(r.amc3) },
        { header: 'AMC 4th Recieved', accessor: (r) => num(r.amc4) },
        { header: 'AMC 5th Recieved', accessor: (r) => num(r.amc5) },
        { header: 'AMC Visit Done', accessor: (r) => num(r.amc_visit) },
      ];
    }
    return [
      { header: 'District', accessor: (r) => r.district || 'Unknown' },
      { header: 'Total Target', accessor: (r) => num(r.site_count) },
      { header: 'Total supply', accessor: (r) => num(r.supply_not_done) },
      { header: 'Total Installed', accessor: (r) => num(r.installation_not_done) },
      { header: '85% Payment Recieved', accessor: (r) => num(r.pay_not_85) },
      { header: 'AMC 1st Recieved', accessor: (r) => num(r.amc_not_1) },
      { header: 'AMC 2nd Recieved', accessor: (r) => num(r.amc_not_2) },
      { header: 'AMC 3rd Recieved', accessor: (r) => num(r.amc_not_3) },
      { header: 'AMC 4th Recieved', accessor: (r) => num(r.amc_not_4) },
      { header: 'AMC 5th Recieved', accessor: (r) => num(r.amc_not_5) },
      { header: 'AMC Visit Done', accessor: (r) => num(r.amc_pending) },
    ];
  }, [activeTab]);

  return (
    <div className="ax-page solar-erp-page">
      <style>{DASHBOARD_CSS}</style>

      <PageHead
        title="UP SSL Dashboard"
        subtitle="Solar Street Light (SSL) deployment & analytics across Uttar Pradesh"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'Dashboard' },
          { label: 'SSL Dashboard' },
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
            <Link to="/main-portal/up/ssl/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View SSL Data
            </Link>
            <Link to="/main-portal/up/ssl/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add SSL Data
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

      {/* Top KPI Cards */}
      <div className="up-ssl-kpis">
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Total Target"
          value={num(query.site_count)}
          sub="All SSL Sites"
          onClick={() => navigate('/main-portal/up/ssl/view')}
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Material Supply"
          value={`${num(query.supply_done)} / ${num(query.supply_not_done)}`}
          sub="Supplied / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Installation Status"
          value={`${num(query.installation_done)} / ${num(query.installation_not_done)}`}
          sub="Installed / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="85% Payment"
          value={`${num(query.pay_85)} / ${num(query.pay_not_85)}`}
          sub="Received / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="AMC Visits"
          value={`${num(query.amc_visit)} / ${num(query.amc_pending)}`}
          sub="Done / Pending"
        />
      </div>

      {/* Tab Switcher */}
      <div className="asw-bifurcation-row" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'progress' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('progress');
            setPage(1);
          }}
        >
          District Wise Progress
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'pendencies' ? 'active ax-btn--primary' : ''}`}
          onClick={() => {
            setActiveTab('pendencies');
            setPage(1);
          }}
        >
          District Wise Pendences
        </button>
      </div>

      {/* District Wise Table */}
      <section className="ax-card ax-col--12" aria-label="UP SSL District Summary">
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
            <h2 className="ax-card__title">
              {activeTab === 'progress' ? 'District Wise Progress' : 'District Wise Pendences'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredDistricts.length} district{filteredDistricts.length === 1 ? '' : 's'}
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
                placeholder="Search district..."
                ariaLabel="Search district"
              />
              <TableExportToolbar
                onCopy={() => {
                  void copyTableDataToClipboard(filteredDistricts, exportColumns);
                }}
                onExportCSV={() =>
                  exportDataToCSV(
                    filteredDistricts,
                    exportColumns,
                    `UP_SSL_${activeTab === 'progress' ? 'Progress' : 'Pendencies'}`
                  )
                }
                onExportExcel={() =>
                  exportDataToExcel(
                    filteredDistricts,
                    exportColumns,
                    `UP_SSL_${activeTab === 'progress' ? 'Progress' : 'Pendencies'}`
                  )
                }
                onExportPDF={() =>
                  printTableData(
                    filteredDistricts,
                    exportColumns,
                    `UP SSL — ${activeTab === 'progress' ? 'District Wise Progress' : 'District Wise Pendences'}`
                  )
                }
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                <th className="ax-table__th" scope="col">District</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Total Target</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Total supply</th>
                <th className="ax-table__th ax-table__th--num" scope="col">Total Installed</th>
                <th className="ax-table__th ax-table__th--num" scope="col">85% Payment Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC 1st Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC 2nd Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC 3rd Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC 4th Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC 5th Recieved</th>
                <th className="ax-table__th ax-table__th--num" scope="col">AMC Visit Done</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)' }}>
                    Loading UP SSL Dashboard…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No District Records Found"
                      message={search ? 'No districts match your search.' : 'No UP SSL district data returned.'}
                      onClear={search ? () => setSearch('') : undefined}
                    />
                  </td>
                </tr>
              ) : (
                paged.map((r, idx) => {
                  const srNo = (curPage - 1) * pageSize + idx + 1;
                  const isProg = activeTab === 'progress';
                  return (
                    <tr
                      key={`${r.district}-${idx}`}
                      className="ax-table__row"
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        navigate(`/main-portal/up/ssl/view?district=${encodeURIComponent(r.district || '')}`)
                      }
                    >
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        {r.district || 'Unknown'}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600, color: '#2559bf' }}>
                        {num(r.site_count)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.supply_done : r.supply_not_done)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.installation_done : r.installation_not_done)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.pay_85 : r.pay_not_85)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc1 : r.amc_not_1)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc2 : r.amc_not_2)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc3 : r.amc_not_3)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc4 : r.amc_not_4)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc5 : r.amc_not_5)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num">
                        {num(isProg ? r.amc_visit : r.amc_pending)}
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
