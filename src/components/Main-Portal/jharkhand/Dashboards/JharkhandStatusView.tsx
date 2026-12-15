import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  usePagination,
  type ExportColumn,
} from '../../../../common';
import {
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  fmtDate,
  fmtNum,
} from '../../../Vendor-Management/up/Installation/upInstallationShared';
import { JHARKHAND_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../shared/mainPortalService';
import { ACTION_ICONS, ActionBadgeIcon } from '../../shared/MainPortalActionIcons';
import type { MainPortalRecord } from '../../shared/mainPortalTypes';
import { JhRecordDetailModal, jhExportHelpers } from '../shared/jharkhandUi';

const SHL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'supply-done', label: 'Supply Done' },
  { key: 'supply-pending', label: 'Supply Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-pending', label: 'Installation Pending' },
  { key: 'y1-cmc-done', label: 'Y1 CMC Done' },
  { key: 'y1-cmc-pending', label: 'Y1 CMC Pending' },
  { key: 'y2-cmc-done', label: 'Y2 CMC Done' },
  { key: 'y2-cmc-pending', label: 'Y2 CMC Pending' },
  { key: 'y3-cmc-done', label: 'Y3 CMC Done' },
  { key: 'y3-cmc-pending', label: 'Y3 CMC Pending' },
  { key: 'y4-cmc-done', label: 'Y4 CMC Done' },
  { key: 'y4-cmc-pending', label: 'Y4 CMC Pending' },
  { key: 'y5-cmc-done', label: 'Y5 CMC Done' },
  { key: 'y5-cmc-pending', label: 'Y5 CMC Pending' },
];

const SHL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'supply-done', label: 'Supply Done' },
  { key: 'supply-pending', label: 'Supply Pending' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-pending', label: 'Pending' },
  { key: 'y1-cmc-done', label: 'Y1 CMC Done' },
  { key: 'y2-cmc-done', label: 'Y2 CMC Done' },
];

const SSL_STATUS_OPTIONS = [
  { key: 'total', label: 'All Sites' },
  { key: 'work-order-recieved', label: 'Work Order Received' },
  { key: 'work-order-not-recieved', label: 'Work Order Not Received' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'not-supplied', label: 'Not Supplied' },
  { key: 'inspection-done', label: 'Material Inspection Done' },
  { key: 'inspection-not-done', label: 'Material Inspection Pending' },
  { key: 'installation-done', label: 'Installation Done' },
  { key: 'installation-not-done', label: 'Installation Not Done' },
  { key: 'installation-inspection-done', label: 'BREDA Inspection Done' },
  { key: 'installation-inspection-not-done', label: 'BREDA Inspection Pending' },
  { key: 'payment-40', label: 'Payment 40% Done' },
  { key: 'payment-not-40', label: 'Payment 40% Pending' },
  { key: 'payment-5', label: 'Payment 5% Done' },
  { key: 'payment-not-5', label: 'Payment 5% Pending' },
  { key: 'payment-25', label: 'Payment 25% Done' },
  { key: 'payment-not-25', label: 'Payment 25% Pending' },
  { key: 'amc-1st-6', label: 'AMC 1st 6M Done' },
  { key: 'amc-not-1st-6', label: 'AMC 1st 6M Pending' },
  { key: 'amc-2nd-6', label: 'AMC 2nd 6M Done' },
  { key: 'amc-not-2nd-6', label: 'AMC 2nd 6M Pending' },
  { key: 'amc-3rd-6', label: 'AMC 3rd 6M Done' },
  { key: 'amc-not-3rd-6', label: 'AMC 3rd 6M Pending' },
  { key: 'amc-4th-6', label: 'AMC 4th 6M Done' },
  { key: 'amc-not-4th-6', label: 'AMC 4th 6M Pending' },
  { key: 'amc-5th-6', label: 'AMC 5th 6M Done' },
  { key: 'amc-not-5th-6', label: 'AMC 5th 6M Pending' },
];

const SSL_QUICK_PILLS = [
  { key: 'total', label: 'All Sites' },
  { key: 'work-order-recieved', label: 'WO Received' },
  { key: 'supplied', label: 'Supplied' },
  { key: 'inspection-done', label: 'Mat. Inspect' },
  { key: 'installation-done', label: 'Installed' },
  { key: 'installation-not-done', label: 'Pending' },
  { key: 'installation-inspection-done', label: 'BREDA Inspect' },
  { key: 'payment-40', label: 'Pay 40%' },
];

export default function JharkhandStatusView() {
  const navigate = useNavigate();
  const { scheme = 'shl' } = useParams<{ scheme: string }>();
  const isSsl = scheme.toLowerCase() === 'ssl';
  const [searchParams, setSearchParams] = useSearchParams();

  const status = (searchParams.get('status') || 'total').trim().toLowerCase();
  const mode = (searchParams.get('mode') as 'district' | 'block' | 'vendor' | 'phase' | null) || null;
  const value = searchParams.get('value') || '';
  const volume = searchParams.get('volume') || 'all';
  const customLabel = searchParams.get('label') || '';

  const [rows, setRows] = useState<MainPortalRecord[]>([]);
  const [volumes, setVolumes] = useState<string[]>([]);
  const [serverPage, setServerPage] = useState(1);
  const [serverPerPage, setServerPerPage] = useState(100);
  const [serverTotal, setServerTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewRow, setViewRow] = useState<MainPortalRecord | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  const statusOptions = isSsl ? SSL_STATUS_OPTIONS : SHL_STATUS_OPTIONS;
  const quickPills = isSsl ? SSL_QUICK_PILLS : SHL_QUICK_PILLS;
  const schemeTitle = isSsl ? 'Jharkhand SSL' : 'Jharkhand SHL';
  const dashboardRoute = isSsl ? '/main-portal/jharkhand/dashboard/ssl' : '/main-portal/jharkhand/dashboard/shl';

  const fetchRows = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      let endpoint = '';
      if (isSsl) {
        const apis = JHARKHAND_MAIN_APIS.DASHBOARDS.SSL;
        if (mode === 'district' && value) endpoint = apis.districtStatusView!(status, value);
        else if (mode === 'block' && value) endpoint = apis.blockStatusView!(status, value);
        else if (mode === 'vendor' && value) endpoint = apis.vendorStatusView!(status, value);
        else if (mode === 'phase' && value) endpoint = apis.phaseStatusView!(status, value);
        else endpoint = apis.statusView!(status);

        endpoint += `&volume=${encodeURIComponent(volume || 'all')}&per_page=${serverPerPage}&page=${serverPage}`;
        const res = await mainPortalService.fetchRaw(endpoint, { method: 'GET' });
        const data = res?.data ?? {};
        if (Array.isArray(data.volumes)) setVolumes(data.volumes.map((v: any) => String(v)));
        const paginator = data.ssl ?? data;
        const list = Array.isArray(paginator?.data) ? paginator.data : Array.isArray(data.ssl) ? data.ssl : [];
        setRows(list);
        setServerTotal(Number(paginator?.total ?? list.length));
      } else {
        const apis = JHARKHAND_MAIN_APIS.DASHBOARDS.SHL;
        if (mode === 'district' && value) endpoint = apis.districtStatusView!(status, value);
        else if (mode === 'block' && value) endpoint = apis.blockStatusView!(status, value);
        else endpoint = apis.statusView!(status);

        const res = await mainPortalService.fetchRaw(endpoint, { method: 'GET' });
        const list = Array.isArray(res?.data?.shl) ? res.data.shl : Array.isArray(res?.data) ? res.data : [];
        setRows(list);
        setServerTotal(list.length);
      }
    } catch (err: any) {
      setRows([]);
      setServerTotal(0);
      setErrorMsg(err?.message || `Failed to load ${schemeTitle} status records.`);
    } finally {
      setLoading(false);
    }
  }, [isSsl, mode, schemeTitle, serverPage, serverPerPage, status, value, volume]);

  useEffect(() => {
    void fetchRows();
  }, [fetchRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [rows, searchQuery]);

  const clientPag = usePagination(filteredRows, { initialPageSize: 100 });
  const displayRows = isSsl ? filteredRows : clientPag.paged;

  const handleOpenView = async (row: MainPortalRecord) => {
    setViewRow(row);
    if (!row?.id) return;
    setViewLoading(true);
    try {
      const fullEp = isSsl
        ? JHARKHAND_MAIN_APIS.SSL_DETAIL.viewFullData!(String(row.id))
        : JHARKHAND_MAIN_APIS.SHL_DETAIL.viewFullData!(String(row.id));
      const full = await mainPortalService.fetchRecord(fullEp);
      if (full && typeof full === 'object') setViewRow({ ...row, ...full });
    } catch {
      // keep row summary on fallback
    } finally {
      setViewLoading(false);
    }
  };

  const updateParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    });
    setServerPage(1);
    setSearchParams(next);
  };

  const exportCols: ExportColumn<MainPortalRecord>[] = useMemo(() => {
    if (isSsl) {
      return [
        { header: 'Unique ID', accessor: (r) => r.unique_id ?? r.id ?? '—' },
        { header: 'Volume', accessor: 'volume' },
        { header: 'Phase', accessor: 'phase' },
        { header: 'WO No', accessor: 'wo_no' },
        { header: 'WO Received', accessor: 'wo_recieved' },
        { header: 'District', accessor: 'district' },
        { header: 'Block', accessor: 'block' },
        { header: 'Panchayat', accessor: 'panchyat' },
        { header: 'Ward No', accessor: 'ward_no' },
        { header: 'Pole No', accessor: 'pole_no' },
        { header: 'Beneficiary', accessor: 'beneficiary_name' },
        { header: 'Contact', accessor: 'contact_no' },
        { header: 'UUID No', accessor: 'uuid_no' },
        { header: 'Light No', accessor: 'light_no' },
        { header: 'Luminary No', accessor: 'luminary_no' },
        { header: 'SIM No', accessor: 'sim_no' },
        { header: 'Battery Serial No', accessor: 'battery_serial_no' },
        { header: 'Module No', accessor: 'module_no' },
        { header: 'Supply', accessor: 'supply' },
        { header: 'Mat. Inspection', accessor: 'material_inspection' },
        { header: 'Installation', accessor: 'installation' },
        { header: 'Install Date', accessor: 'date_of_installation' },
        { header: 'Installed By', accessor: 'installed_by' },
        { header: 'BREDA Inspect', accessor: 'inspected_by_breda' },
        { header: 'Pay 40%', accessor: 'payment_40' },
        { header: 'Pay 5%', accessor: 'payment_5' },
        { header: 'Pay 25%', accessor: 'payment_25' },
        { header: 'RMS in Portal', accessor: 'rms_in_portal' },
        { header: 'Status', accessor: 'status' },
      ];
    }
    return [
      { header: 'Unique ID', accessor: (r) => r.unique_id ?? r.id ?? '—' },
      { header: 'Department', accessor: 'department' },
      { header: 'Project', accessor: 'project' },
      { header: 'District', accessor: 'district' },
      { header: 'Block', accessor: 'block' },
      { header: 'Location', accessor: 'location' },
      { header: 'Qty', accessor: 'qty' },
      { header: 'Luminary No', accessor: 'luminiary_no' },
      { header: 'Panel No', accessor: 'panel_no' },
      { header: 'Battery No', accessor: 'battery_no' },
      { header: 'Supply', accessor: 'material_supply' },
      { header: 'Installation Status', accessor: 'installation_status' },
      { header: 'Install Date', accessor: 'installation_date' },
      { header: 'Completion Date', accessor: 'completion_date' },
      { header: 'Y1 CMC', accessor: 'y1_cmc' },
      { header: 'Y1 CMC Date', accessor: 'y1_cmc_submission_date' },
    ];
  }, [isSsl]);

  const titleLabel =
    customLabel ||
    statusOptions.find((o) => o.key === status)?.label ||
    status;
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title={`${schemeTitle} — ${titleLabel}`}
        subtitle={mode && value ? `Filtered by ${mode}: ${value}` : `${schemeTitle} status drill-down register`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jharkhand', href: '/state/jharkhand' },
          { label: `${isSsl ? 'SSL' : 'SHL'} Dashboard`, href: dashboardRoute },
          { label: titleLabel },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void fetchRows()} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to={dashboardRoute} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              ← Back to Dashboard
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners errorMsg={errorMsg} successMsg="" onClearError={() => setErrorMsg('')} onClearSuccess={() => {}} />

      {/* Quick Status Pills */}
      <div className="asw-bifurcation-row">
        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ax-text-muted)' }}>Status Filter:</span>
        {quickPills.map((pill) => (
          <button
            key={pill.key}
            type="button"
            className={`asw-pill-btn ${status === pill.key ? 'active ax-btn--primary' : ''}`}
            onClick={() => updateParam({ status: pill.key, label: null })}
          >
            {pill.label}
          </button>
        ))}
        {mode && value && (
          <button
            type="button"
            className="ax-btn ax-btn--ghost ax-btn--xs"
            onClick={() => updateParam({ mode: null, value: null })}
            style={{ marginLeft: 'auto', color: '#dc2626', fontWeight: 600 }}
          >
            Clear {mode}: {value} ×
          </button>
        )}
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">{schemeTitle} Status Records</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{fmtNum(filteredRows.length)}</span> of <span className="ax-num">{fmtNum(serverTotal)}</span> record(s) · {titleLabel}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {isSsl && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 135, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={volume}
                  onChange={(e) => updateParam({ volume: e.target.value })}
                  aria-label="Filter by volume"
                >
                  <option value="all">All Volumes</option>
                  {(volumes.length ? volumes : ['1', '2', '3', '4', '5']).map((v) => (
                    <option key={v} value={v}>Volume {v}</option>
                  ))}
                </select>
              )}
              <select
                className="ax-input ax-input--sm"
                style={{ width: 205, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={status}
                onChange={(e) => updateParam({ status: e.target.value, label: null })}
                aria-label="Select status"
              >
                {statusOptions.map((o) => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </select>
              <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search records..." size="sm" />
              <TableExportToolbar
                onCopy={() => void jhExportHelpers.copyToClipboard(filteredRows, exportCols)}
                onExportCSV={() => jhExportHelpers.exportToCSV(filteredRows, exportCols, `Jharkhand_${scheme}_${status}_${stamp}`)}
                onExportExcel={() => jhExportHelpers.exportToExcel(filteredRows, exportCols, `Jharkhand_${scheme}_${status}_${stamp}`)}
                onExportPDF={() => jhExportHelpers.exportToPDF(filteredRows, exportCols, `${schemeTitle} — ${titleLabel}`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: isSsl ? 3100 : 1950 }}>
            <thead className="ax-table__head">
              {isSsl ? (
                <tr>
                  <th className="ax-table__th">Sr.</th>
                  <th className="ax-table__th">Unique ID</th>
                  <th className="ax-table__th">Vol</th>
                  <th className="ax-table__th">Phase</th>
                  <th className="ax-table__th">WO No</th>
                  <th className="ax-table__th">WO Recd</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Panchayat</th>
                  <th className="ax-table__th">Ward</th>
                  <th className="ax-table__th">Pole No</th>
                  <th className="ax-table__th">Beneficiary</th>
                  <th className="ax-table__th">Contact</th>
                  <th className="ax-table__th">UUID No</th>
                  <th className="ax-table__th">Light No</th>
                  <th className="ax-table__th">Luminary No</th>
                  <th className="ax-table__th">SIM No</th>
                  <th className="ax-table__th">Battery No</th>
                  <th className="ax-table__th">Module No</th>
                  <th className="ax-table__th">Supply</th>
                  <th className="ax-table__th">Mat. Inspect</th>
                  <th className="ax-table__th">Install</th>
                  <th className="ax-table__th">Install Date</th>
                  <th className="ax-table__th">Installed By</th>
                  <th className="ax-table__th">BREDA</th>
                  <th className="ax-table__th">Pay 40%</th>
                  <th className="ax-table__th">Pay 5%</th>
                  <th className="ax-table__th">Pay 25%</th>
                  <th className="ax-table__th">AMC 1-5</th>
                  <th className="ax-table__th">RMS</th>
                  <th className="ax-table__th">Status</th>
                  <th className="ax-table__th">Photo</th>
                  <th className="ax-table__th">Action</th>
                </tr>
              ) : (
                <tr>
                  <th className="ax-table__th">Sr.</th>
                  <th className="ax-table__th">Unique ID</th>
                  <th className="ax-table__th">Department</th>
                  <th className="ax-table__th">Project</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Block</th>
                  <th className="ax-table__th">Location</th>
                  <th className="ax-table__th">Qty</th>
                  <th className="ax-table__th">Luminary No</th>
                  <th className="ax-table__th">Panel No</th>
                  <th className="ax-table__th">Battery No</th>
                  <th className="ax-table__th">Supply</th>
                  <th className="ax-table__th">Install</th>
                  <th className="ax-table__th">Install Date</th>
                  <th className="ax-table__th">Completion Date</th>
                  <th className="ax-table__th">Y1 CMC</th>
                  <th className="ax-table__th">Y1 CMC Date</th>
                  <th className="ax-table__th">Action</th>
                </tr>
              )}
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isSsl ? 33 : 18} style={{ textAlign: 'center', padding: 24 }}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading {schemeTitle} records...
                  </td>
                </tr>
              ) : displayRows.length === 0 ? (
                <tr>
                  <td colSpan={isSsl ? 33 : 18} style={{ textAlign: 'center', padding: 24 }}>
                    <TableEmptyState title="No records found" message="No Jharkhand records match the selected status or filter." />
                  </td>
                </tr>
              ) : (
                displayRows.map((row, idx) => {
                  const sr = isSsl
                    ? (serverPage - 1) * serverPerPage + idx + 1
                    : (clientPag.curPage - 1) * clientPag.pageSize + idx + 1;
                  const ynBadge = (v: unknown) =>
                    String(v ?? '').toUpperCase() === 'YES' ? (
                      <span className="ax-badge ax-badge--soft ax-badge--success">YES</span>
                    ) : (
                      <span className="ax-badge ax-badge--soft ax-badge--warning">{String(v || 'NO')}</span>
                    );
                  if (isSsl) {
                    const img = row.image_url || row.image;
                    const amcCount = [row.amc_1st_6, row.amc_2nd_6, row.amc_3rd_6, row.amc_4th_6, row.amc_5th_6]
                      .filter((x) => String(x || '').toUpperCase() === 'YES').length;
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td">{sr}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>{row.unique_id ?? row.id ?? '—'}</td>
                        <td className="ax-table__td">{row.volume || '—'}</td>
                        <td className="ax-table__td">{row.phase || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.wo_no || '—'}</td>
                        <td className="ax-table__td">{ynBadge(row.wo_recieved)}</td>
                        <td className="ax-table__td"><b>{row.district || '—'}</b></td>
                        <td className="ax-table__td">{row.block || '—'}</td>
                        <td className="ax-table__td">{row.panchyat || '—'}</td>
                        <td className="ax-table__td">{row.ward_no || '—'}</td>
                        <td className="ax-table__td">{row.pole_no || '—'}</td>
                        <td className="ax-table__td">{row.beneficiary_name || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.contact_no || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.uuid_no || '—'}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.light_no || '—'}</td>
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
                        <td className="ax-table__td">{ynBadge(row.payment_40)}</td>
                        <td className="ax-table__td">{ynBadge(row.payment_5)}</td>
                        <td className="ax-table__td">{ynBadge(row.payment_25)}</td>
                        <td className="ax-table__td">{amcCount} / 5</td>
                        <td className="ax-table__td">{ynBadge(row.rms_in_portal)}</td>
                        <td className="ax-table__td">{row.status || '—'}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail
                            url={img ? resolveMainPortalMediaUrl(String(img)) || null : null}
                            alt="SSL Site"
                            onClick={(url, title) => setLightbox({ url, title: title || 'SSL Site Image' })}
                          />
                        </td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenView(row)} />
                            <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`/main-portal/jharkhand/ssl/add?edit=${row.id}`)} />
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={row.id || idx}>
                      <td className="ax-table__td">{sr}</td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2563eb' }}>{row.unique_id ?? row.id ?? '—'}</td>
                      <td className="ax-table__td">{row.department || '—'}</td>
                      <td className="ax-table__td">{row.project || '—'}</td>
                      <td className="ax-table__td"><b>{row.district || '—'}</b></td>
                      <td className="ax-table__td">{row.block || '—'}</td>
                      <td className="ax-table__td">{row.location || '—'}</td>
                      <td className="ax-table__td">{row.qty ?? '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.luminiary_no || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.panel_no || '—'}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{row.battery_no || '—'}</td>
                      <td className="ax-table__td">{ynBadge(row.material_supply)}</td>
                      <td className="ax-table__td">
                        {String(row.installation_status ?? '0') === '1' ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Installed (1)</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending (0)</span>
                        )}
                      </td>
                      <td className="ax-table__td">{fmtDate(row.installation_date)}</td>
                      <td className="ax-table__td">{fmtDate(row.completion_date)}</td>
                      <td className="ax-table__td">{ynBadge(row.y1_cmc)}</td>
                      <td className="ax-table__td">{fmtDate(row.y1_cmc_submission_date)}</td>
                      <td className="ax-table__td">
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          <ActionBadgeIcon icon={ACTION_ICONS.view} tone="accent" title="View Details" onClick={() => void handleOpenView(row)} />
                          <ActionBadgeIcon icon={ACTION_ICONS.edit} tone="warning" title="Edit" onClick={() => navigate(`/main-portal/jharkhand/shl/add?edit=${row.id}`)} />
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
            {isSsl ? (
              <Pagination
                currentPage={serverPage}
                totalItems={serverTotal}
                pageSize={serverPerPage}
                onPageChange={setServerPage}
                onPageSizeChange={(sz) => {
                  setServerPerPage(sz);
                  setServerPage(1);
                }}
                pageSizeOptions={[25, 50, 100, 250, 500]}
              />
            ) : (
              <Pagination
                currentPage={clientPag.curPage}
                totalItems={clientPag.totalItems}
                pageSize={clientPag.pageSize}
                onPageChange={clientPag.setPage}
                onPageSizeChange={clientPag.setPageSize}
                pageSizeOptions={[25, 50, 100, 200]}
              />
            )}
          </div>
        </div>
      </section>

      <JhRecordDetailModal
        row={viewRow}
        loading={viewLoading}
        title={`${schemeTitle} — Record Details`}
        subtitle={viewRow?.id ? `Record #${viewRow.id}` : ''}
        onClose={() => setViewRow(null)}
        onPreviewImage={(url, title) => setLightbox({ url, title })}
      />
      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}
