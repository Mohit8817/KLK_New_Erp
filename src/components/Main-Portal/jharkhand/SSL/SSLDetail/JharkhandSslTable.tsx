import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  type ExportColumn,
} from '../../../../../common';
import {
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  fmtDate,
  fmtNum,
} from '../../../../Vendor-Management/up/Installation/upInstallationShared';
import { JHARKHAND_MAIN_APIS } from '../../../Main_Portal_APIS';
import { JHARKHAND_DISTRICTS } from '../../../shared/configs/sharedHelpers';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../../shared/mainPortalService';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';
import { JhRecordDetailModal, jhExportHelpers } from '../../shared/jharkhandUi';

export function JharkhandSslTable({ mode }: { mode: 'view' | 'filter' }) {
  const navigate = useNavigate();
  const isFilterMode = mode === 'filter';

  const [rows, setRows] = useState<MainPortalRecord[]>([]);
  const [volumes, setVolumes] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [total, setTotal] = useState(0);

  const [volume, setVolume] = useState('all');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [panchyat, setPanchyat] = useState('');
  const [installationStatus, setInstallationStatus] = useState('');
  const [instVerifyStatus, setInstVerifyStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [viewRow, setViewRow] = useState<MainPortalRecord | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  const hasExtraFilter = Boolean(
    district.trim() ||
    block.trim() ||
    panchyat.trim() ||
    installationStatus ||
    instVerifyStatus
  );
  const useFilterEndpoint = isFilterMode || hasExtraFilter;

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      let endpoint = '';
      if (useFilterEndpoint) {
        endpoint = JHARKHAND_MAIN_APIS.SSL_DETAIL.lookups!.filter({
          volume: volume === 'all' ? '' : volume,
          district,
          block,
          panchyat,
          installation_status: installationStatus,
          inst_verify_status: instVerifyStatus,
          per_page: perPage,
          page,
        });
      } else {
        endpoint = `${JHARKHAND_MAIN_APIS.SSL_DETAIL.list}?volume=${encodeURIComponent(volume || 'all')}&per_page=${perPage}&page=${page}`;
      }

      const res = await mainPortalService.fetchRaw(endpoint, { method: 'GET' });
      const data = res?.data ?? {};
      if (Array.isArray(data.volumes)) {
        setVolumes(data.volumes.map((v: any) => String(v)));
      }
      const paginator = useFilterEndpoint && !Array.isArray(data.ssl) && !data.ssl?.data ? data : (data.ssl ?? data);
      const list = Array.isArray(paginator?.data) ? paginator.data : Array.isArray(data.ssl) ? data.ssl : [];
      setRows(list);
      setTotal(Number(paginator?.total ?? list.length));
    } catch (err: any) {
      setRows([]);
      setTotal(0);
      setErrorMsg(err?.message || 'Failed to fetch Jharkhand SSL records.');
    } finally {
      setLoading(false);
    }
  }, [block, district, instVerifyStatus, installationStatus, page, panchyat, perPage, useFilterEndpoint, volume]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, searchQuery]);

  const handleOpenView = async (row: MainPortalRecord) => {
    setViewRow(row);
    if (!row?.id) return;
    setViewLoading(true);
    try {
      const full = await mainPortalService.fetchRecord(JHARKHAND_MAIN_APIS.SSL_DETAIL.viewFullData!(String(row.id)));
      if (full && typeof full === 'object') setViewRow({ ...row, ...full });
    } catch {
      // keep summary row
    } finally {
      setViewLoading(false);
    }
  };

  const handleExportAllCsv = async () => {
    setExportingCsv(true);
    setErrorMsg('');
    try {
      await mainPortalService.downloadFile(JHARKHAND_MAIN_APIS.SSL_DETAIL.exportUrl!, 'jharkhand-ssl.csv');
      setSuccessMsg('Jharkhand SSL CSV exported.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to export Jharkhand SSL CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  const resetFilters = () => {
    setVolume('all');
    setDistrict('');
    setBlock('');
    setPanchyat('');
    setInstallationStatus('');
    setInstVerifyStatus('');
    setSearchQuery('');
    setPage(1);
  };

  const exportCols: ExportColumn<MainPortalRecord>[] = useMemo(() => [
    { header: 'Unique Id', accessor: (r) => r.unique_id ?? r.id ?? '—' },
    { header: 'State', accessor: (r) => String(r.state || 'jharkhand').toUpperCase() },
    { header: 'Work Order No', accessor: 'wo_no' },
    { header: 'Work Order Recieved', accessor: 'wo_recieved' },
    { header: 'Volume', accessor: 'volume' },
    { header: 'Phase', accessor: 'phase' },
    { header: 'District', accessor: 'district' },
    { header: 'Block', accessor: 'block' },
    { header: 'Panchyat', accessor: 'panchyat' },
    { header: 'Ward No.', accessor: 'ward_no' },
    { header: 'Pole No.', accessor: 'pole_no' },
    { header: 'Beneficiary Name', accessor: 'beneficiary_name' },
    { header: 'Contact No.', accessor: 'contact_no' },
    { header: 'Latitude', accessor: 'latitude' },
    { header: 'Longitude', accessor: 'longitude' },
    { header: 'Luminary No.', accessor: 'luminary_no' },
    { header: 'SIM No.', accessor: 'sim_no' },
    { header: 'Battery Serial No.', accessor: 'battery_serial_no' },
    { header: 'Module No.', accessor: 'module_no' },
    { header: 'Supply', accessor: 'supply' },
    { header: 'Material Inspection', accessor: 'material_inspection' },
    { header: 'Installation', accessor: 'installation' },
    { header: 'Date of Installation', accessor: 'date_of_installation' },
    { header: 'Installed By', accessor: 'installed_by' },
    { header: 'Inspected By BREDA', accessor: 'inspected_by_breda' },
    { header: 'Inspection Date', accessor: 'inspection_date' },
    { header: 'Status', accessor: 'status' },
    { header: 'Installation status', accessor: (r) => (Number(r.installation_status ?? 0) === 1 || String(r.installation ?? '').toUpperCase() === 'YES' ? 'Installed' : 'Not Installed') },
    { header: 'Installation verify status', accessor: (r) => (Number(r.inst_verify_status ?? 0) === 1 ? 'Approved' : Number(r.inst_verify_status ?? 0) === 2 ? 'Rejected' : 'Not Approved') },
  ], []);

  const title = isFilterMode ? 'Filter Jharkhand SSL Data' : 'View Jharkhand SSL Data';
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page ax-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title={title}
        subtitle={
          isFilterMode
            ? 'Filter Jharkhand SSL records by installation status, verify status, volume, district, block & panchayat'
            : 'View & filter Jharkhand Solar Street Light (SSL) installation records'
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jharkhand', href: '/state/jharkhand' },
          { label: 'SSL Module • SSL Detail' },
          { label: isFilterMode ? 'Filter Data' : 'View Data' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/main-portal/jharkhand/dashboard/ssl" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Dashboard
            </Link>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => void handleExportAllCsv()}
              disabled={exportingCsv}
            >
              {exportingCsv ? 'Exporting...' : 'Export'}
            </button>
            <Link to="/main-portal/jharkhand/ssl/upload" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Upload Data
            </Link>
            <Link to="/main-portal/jharkhand/ssl/add" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Data
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <section className="ax-card ax-col--12" style={{ marginBottom: 16 }}>
        <div className="ax-card__header" style={{ paddingBottom: 10 }}>
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Filter Jharkhand SSL Data</h2>
          </div>
        </div>
        <div className="ax-card__body" style={{ padding: '12px 18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Installation Status</label>
              <select className="ax-input ax-input--sm" value={installationStatus} onChange={(e) => { setInstallationStatus(e.target.value); setPage(1); }}>
                <option value="">-- Select Status --</option>
                <option value="1">Installed</option>
                <option value="0">Not Installed</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Inst Verify Status</label>
              <select className="ax-input ax-input--sm" value={instVerifyStatus} onChange={(e) => { setInstVerifyStatus(e.target.value); setPage(1); }}>
                <option value="">-- Select Status --</option>
                <option value="1">Approved</option>
                <option value="0">Not Approved</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Select Volume</label>
              <select className="ax-input ax-input--sm" value={volume} onChange={(e) => { setVolume(e.target.value); setPage(1); }}>
                <option value="all">All</option>
                {(volumes.length ? volumes : ['1', '2', '3', '4', '5']).map((v) => (
                  <option key={v} value={v}>Volume {v}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Select District</label>
              <input
                type="text"
                list="jh-ssl-district-list"
                className="ax-input ax-input--sm"
                value={district}
                onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
                placeholder="-- Select / Enter District --"
              />
              <datalist id="jh-ssl-district-list">
                {JHARKHAND_DISTRICTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Select Block</label>
              <input type="text" className="ax-input ax-input--sm" value={block} onChange={(e) => { setBlock(e.target.value); setPage(1); }} placeholder="Enter Block" />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>Select Panchayat</label>
              <input type="text" className="ax-input ax-input--sm" value={panchyat} onChange={(e) => { setPanchyat(e.target.value); setPage(1); }} placeholder="Enter Panchayat" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => void fetchRows()}>
                Apply
              </button>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={resetFilters}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Jharkhand SSL Data</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{fmtNum(filteredRows.length)}</span> on page {page} of <span className="ax-num">{fmtNum(total)}</span> total record(s)
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search in page..." size="sm" />
              <TableExportToolbar
                onCopy={() => void jhExportHelpers.copyToClipboard(filteredRows, exportCols)}
                onExportCSV={() => jhExportHelpers.exportToCSV(filteredRows, exportCols, `Jharkhand_SSL_${mode}_${stamp}`)}
                onExportExcel={() => jhExportHelpers.exportToExcel(filteredRows, exportCols, `Jharkhand_SSL_${mode}_${stamp}`)}
                onExportPDF={() => jhExportHelpers.exportToPDF(filteredRows, exportCols, `View Jharkhand SSL Data`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 3200 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr No</th>
                <th className="ax-table__th">Unique Id</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Work Order No</th>
                <th className="ax-table__th">Work Order Recieved</th>
                <th className="ax-table__th">Volume</th>
                <th className="ax-table__th">Phase</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Panchyat</th>
                <th className="ax-table__th">Ward No.</th>
                <th className="ax-table__th">Pole No.</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Contact No.</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th">Luminary No.</th>
                <th className="ax-table__th">SIM No.</th>
                <th className="ax-table__th">Battery Serial No.</th>
                <th className="ax-table__th">Module No.</th>
                <th className="ax-table__th">Supply</th>
                <th className="ax-table__th">Material Inspection</th>
                <th className="ax-table__th">Installation</th>
                <th className="ax-table__th">Date of Installation</th>
                <th className="ax-table__th">Installed By</th>
                <th className="ax-table__th">Inspected By BREDA</th>
                <th className="ax-table__th">Inspection Date</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th">Image</th>
                <th className="ax-table__th">Installation status</th>
                <th className="ax-table__th">Installation verify status</th>
                <th className="ax-table__th">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={32} style={{ textAlign: 'center', padding: 24 }}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading Jharkhand SSL records...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={32} style={{ textAlign: 'center', padding: 24 }}>
                    <TableEmptyState title="No SSL records found" message="Try adjusting the volume or filter parameters." />
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => {
                  const sr = (page - 1) * perPage + idx + 1;
                  const img = row.image_url || row.image;
                  const ynBadge = (v: unknown) =>
                    String(v ?? '').toUpperCase() === 'YES' ? (
                      <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                    ) : (
                      <span className="ax-badge ax-badge--soft ax-badge--warning">{String(v || 'NO')}</span>
                    );
                  const isInstStatusDone =
                    Number(row.installation_status ?? 0) === 1 ||
                    ['installed', 'complete', 'completed'].includes(String(row.installation_status ?? '').toLowerCase());
                  const verifyCode = Number(row.inst_verify_status ?? 0);
                  return (
                    <tr key={row.id || idx}>
                      <td className="ax-table__td">{sr}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>{row.unique_id ?? row.id ?? '—'}</td>
                      <td className="ax-table__td">{String(row.state || 'jharkhand').toUpperCase()}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.wo_no || '—'}</td>
                      <td className="ax-table__td">{ynBadge(row.wo_recieved)}</td>
                      <td className="ax-table__td">{row.volume || '—'}</td>
                      <td className="ax-table__td">{row.phase || '—'}</td>
                      <td className="ax-table__td"><b>{row.district || '—'}</b></td>
                      <td className="ax-table__td">{row.block || '—'}</td>
                      <td className="ax-table__td">{row.panchyat || '—'}</td>
                      <td className="ax-table__td">{row.ward_no || '—'}</td>
                      <td className="ax-table__td">{row.pole_no || '—'}</td>
                      <td className="ax-table__td">{row.beneficiary_name || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.contact_no || '—'}</td>
                      <td className="ax-table__td">{row.latitude ?? '—'}</td>
                      <td className="ax-table__td">{row.longitude ?? '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.luminary_no || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.sim_no || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.battery_serial_no || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.module_no || '—'}</td>
                      <td className="ax-table__td">{ynBadge(row.supply)}</td>
                      <td className="ax-table__td">{ynBadge(row.material_inspection)}</td>
                      <td className="ax-table__td">{ynBadge(row.installation)}</td>
                      <td className="ax-table__td">{fmtDate(row.date_of_installation)}</td>
                      <td className="ax-table__td">{row.installed_by || '—'}</td>
                      <td className="ax-table__td">{ynBadge(row.inspected_by_breda)}</td>
                      <td className="ax-table__td">{fmtDate(row.inspection_date)}</td>
                      <td className="ax-table__td">{row.status || '—'}</td>
                      <td className="ax-table__td">
                        <MediaFileThumbnail
                          url={img ? resolveMainPortalMediaUrl(String(img)) || null : null}
                          alt="SSL Site"
                          onClick={(url, t) => setLightbox({ url, title: t || 'SSL Site Image' })}
                        />
                      </td>
                      <td className="ax-table__td">
                        {isInstStatusDone ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Installed</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Not Installed</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {verifyCode === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : verifyCode === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Not Approved</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenView(row)} />
                          <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`/main-portal/jharkhand/ssl/add?edit=${row.id}`)} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ borderTop: '1px solid var(--ax-border, #e2e8f0)', padding: '12px 16px' }}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={page}
              totalItems={total}
              pageSize={perPage}
              onPageChange={setPage}
              onPageSizeChange={(sz) => {
                setPerPage(sz);
                setPage(1);
              }}
              pageSizeOptions={[25, 50, 100, 250, 500]}
            />
          </div>
        </div>
      </section>

      <JhRecordDetailModal
        row={viewRow}
        loading={viewLoading}
        title="Jharkhand SSL — Record Details"
        subtitle={viewRow?.id ? `SSL Record #${viewRow.id}` : ''}
        onClose={() => setViewRow(null)}
        onPreviewImage={(url, t) => setLightbox({ url, title: t })}
      />
      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}
