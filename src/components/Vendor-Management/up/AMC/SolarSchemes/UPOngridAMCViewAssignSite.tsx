import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';
import {
  upOngridAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
  formatUpAmcStatusLabel,
  type UpOngridAmcAssignedRecord,
} from '../../up-services';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  actionsRowStyle,
  footerStyle,
  centerCell,
  Modal,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  fmtDate,
  fmtNum,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Installation/upInstallationShared';

interface OngridSiteDetail {
  id?: number | string;
  beneficiary_name?: string | null;
  name?: string | null;
  beneficiary_contact?: string | null;
  contact?: string | null;
  work_order_no?: string | null;
  plant_capacity?: string | number | null;
  contractor_name?: string | null;
  firm?: string | null;
  meter_slip?: string | null;
  meter_type?: string | null;
  village?: string | null;
  block?: string | null;
  beneficiary_address?: string | null;
}

const cleanVal = (v: unknown): string => {
  if (v === undefined || v === null) return '';
  const s = String(v).trim();
  return !s || s.toLowerCase() === 'null' ? '' : s;
};

function fmtOngridDate(val?: string | null): string {
  if (!val) return DASH;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return DASH;

  const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T].*)?$/);
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  return fmtDate(trimmed);
}

function getSiteList(row: UpOngridAmcAssignedRecord): OngridSiteDetail[] {
  if (Array.isArray(row.site_details) && row.site_details.length > 0) {
    return row.site_details;
  }
  if (Array.isArray(row.site_id)) {
    return row.site_id
      .filter((s: unknown) => s && typeof s === 'object')
      .map((s: unknown) => s as OngridSiteDetail);
  }
  return [];
}

function getSiteCount(row: UpOngridAmcAssignedRecord): number {
  const details = getSiteList(row);
  if (Number(row.site_count) > 0) return Number(row.site_count);
  if (details.length > 0) return details.length;
  if (typeof row.site_id === 'string' && row.site_id.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(row.site_id);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.length;
    } catch {
      // ignore invalid JSON
    }
  }
  return 1;
}

function getVendorLabel(row: UpOngridAmcAssignedRecord): string {
  return cleanVal(row.vendor_name) || cleanVal(row.vendors?.name) || (row.vendor ? `Vendor ${row.vendor}` : DASH);
}

function getAssignStatusMeta(status: unknown): { label: string; tone: 'warning' | 'info' | 'success' } {
  const code = Number(status);
  if (code === 2) return { label: 'Accepted', tone: 'success' };
  if (code === 1) return { label: 'Approved', tone: 'info' };
  return { label: 'Pending', tone: 'warning' };
}

export function UPOngridAMCViewAssignSite() {
  const [assigns, setAssigns] = useState<UpOngridAmcAssignedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title?: string; candidates?: string[] } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [amcTypeFilter, setAmcTypeFilter] = useState('all');

  const [selectedAssign, setSelectedAssign] = useState<UpOngridAmcAssignedRecord | null>(null);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const records = await upOngridAmcAdminService.getViewAssign();
      setAssigns(records || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Ongrid AMC assigned sites.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const districtList = useMemo(() => {
    const set = new Set<string>();
    assigns.forEach((r) => {
      const dist = (r.district || '').trim();
      if (dist) set.add(dist);
    });
    return Array.from(set).sort();
  }, [assigns]);

  const metrics = useMemo(() => {
    let totalSites = 0;
    const vendorSet = new Set<string>();
    const districtSet = new Set<string>();
    let monthlyCount = 0;
    let quarterlyCount = 0;
    let yearlyCount = 0;
    let pendingCount = 0;
    let approvedCount = 0;
    let acceptedCount = 0;

    assigns.forEach((r) => {
      totalSites += getSiteCount(r);
      const v = cleanVal(r.vendor_name) || cleanVal(r.vendors?.name);
      if (v) vendorSet.add(v);
      if (r.district && r.district.trim()) districtSet.add(r.district.trim());

      const cycle = formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly');
      if (cycle === 'Monthly') monthlyCount++;
      else if (cycle === 'Quarterly') quarterlyCount++;
      else if (cycle === 'Yearly') yearlyCount++;

      const st = Number(r.status);
      if (st === 2) acceptedCount++;
      else if (st === 1) approvedCount++;
      else pendingCount++;
    });

    return {
      total: assigns.length,
      totalSites,
      vendors: vendorSet.size,
      districts: districtSet.size,
      monthlyCount,
      quarterlyCount,
      yearlyCount,
      pendingCount,
      approvedCount,
      acceptedCount,
    };
  }, [assigns]);

  const filteredAssigns = useMemo(() => {
    let list = assigns;
    if (statusFilter !== 'all') {
      list = list.filter((r) => String(Number(r.status ?? 0)) === statusFilter);
    }
    if (districtFilter !== 'all') {
      list = list.filter((r) => (r.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }
    if (amcTypeFilter !== 'all') {
      list = list.filter(
        (r) => formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly').toLowerCase() === amcTypeFilter
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) => {
      const vName = getVendorLabel(row).toLowerCase();
      const dist = (row.district || '').toLowerCase();
      const vol = String(row.volume ?? '').toLowerCase();
      const rem = (row.remarks || '').toLowerCase();
      const proj = `${row.project || ''} ${row.purpose || ''}`.toLowerCase();
      const siteText = getSiteList(row)
        .map((s) =>
          [
            s.beneficiary_name || s.name,
            s.beneficiary_contact || s.contact,
            s.work_order_no,
            s.plant_capacity,
            s.contractor_name,
            s.firm,
            s.meter_type,
            s.meter_slip,
            s.village,
            s.block,
            s.beneficiary_address,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
        )
        .join(' ');
      return (
        vName.includes(q) ||
        dist.includes(q) ||
        vol.includes(q) ||
        rem.includes(q) ||
        proj.includes(q) ||
        siteText.includes(q) ||
        String(row.id).includes(q)
      );
    });
  }, [assigns, searchQuery, statusFilter, districtFilter, amcTypeFilter]);

<<<<<<< HEAD
  const pagination = usePagination(filteredAssigns, { initialPageSize: 100 });
=======
  const pagination = usePagination(filteredAssigns, { initialPageSize: 50 });
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

  const exportCols = useMemo<ExportColumn<UpOngridAmcAssignedRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: UpOngridAmcAssignedRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Vendor', accessor: (r) => getVendorLabel(r) },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly') },
      { header: 'Assign Date', accessor: (r) => fmtOngridDate(r.assign_date || r.assigned_date || r.created_at) },
      { header: 'AMC Date', accessor: (r) => fmtOngridDate(r.amc_date) },
      { header: 'State', accessor: (r) => (r.state || 'UP').toUpperCase() },
      { header: 'District', accessor: (r) => r.district || DASH },
      { header: 'Volume', accessor: (r) => r.volume ?? DASH },
      {
        header: 'Beneficiaries',
        accessor: (r) =>
          getSiteList(r)
            .map((s) => {
              const nm = cleanVal(s.beneficiary_name || s.name) || `Site ${s.id}`;
              const cap = cleanVal(s.plant_capacity) ? ` [${s.plant_capacity} kW]` : '';
              const wo = cleanVal(s.work_order_no) ? ` WO:${s.work_order_no}` : '';
              return `${nm}${cap}${wo}`;
            })
            .join('; ') || DASH,
      },
      { header: 'Count', accessor: (r) => getSiteCount(r) },
      { header: 'Remarks', accessor: (r) => cleanVal(r.remarks) || DASH },
      {
        header: 'Status',
        accessor: (r) =>
          r.amc_status !== undefined && r.amc_status !== null
            ? formatUpAmcStatusLabel(r.amc_status, DASH)
            : getAssignStatusMeta(r.status).label,
      },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Assign UP Ongrid Site"
        subtitle="Track UP Ongrid Rooftop Solar AMC allocations, beneficiary plant details, work orders, and supporting documents"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Ongrid AMC', href: '/vendor-management/up/ongrid/amc/view-assign-site' },
          { label: 'View Assign Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={fetchAssignments}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M23 4v6h-6" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Refresh
            </button>
            <Link
              to="/vendor-management/up/ongrid/amc/verify-site"
              className="ax-btn ax-btn--secondary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              Verify AMC Sites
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

      {/* Top KPI Summary Cards */}
      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /></svg>}
          tone="accent"
          label="Total Allocations"
          value={fmtNum(metrics.total)}
          sub={`M: ${metrics.monthlyCount} · Q: ${metrics.quarterlyCount} · Y: ${metrics.yearlyCount}`}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Total Sites Assigned"
          value={fmtNum(metrics.totalSites)}
          sub="Ongrid Rooftop Solar Plants"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>}
          tone="cyan"
          label="Assigned Vendors"
          value={fmtNum(metrics.vendors)}
          sub="Active AMC Vendors"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /></svg>}
          tone="violet"
          label="Districts & Status"
          value={fmtNum(metrics.districts)}
          sub={`Pending: ${metrics.pendingCount} · Approved: ${metrics.approvedCount} · Accepted: ${metrics.acceptedCount}`}
        />
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Assign UP Ongrid Site</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{filteredAssigns.length}</span> of <span className="ax-num">{assigns.length}</span> allocations
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: 130, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  pagination.setPage(1);
                }}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="0">Pending</option>
                <option value="1">Approved</option>
                <option value="2">Accepted</option>
              </select>

              <select
                className="ax-input ax-input--sm"
                style={{ width: 130, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={amcTypeFilter}
                onChange={(e) => {
                  setAmcTypeFilter(e.target.value);
                  pagination.setPage(1);
                }}
                aria-label="Filter by AMC type"
              >
                <option value="all">All AMC Types</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>

              {districtList.length > 0 && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 145, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts</option>
                  {districtList.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              )}

              <Link
                to="/vendor-management/up/ongrid/amc/assign-site"
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                + Assign Site
              </Link>

              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, district, beneficiary..."
                size="sm"
              />

              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredAssigns, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredAssigns, exportCols, `UP_Ongrid_AMC_View_Assign_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredAssigns, exportCols, `UP_Ongrid_AMC_View_Assign_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredAssigns, exportCols, 'View Assign UP Ongrid Site')}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ minWidth: 1320 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District &amp; Vol</th>
                <th className="ax-table__th">Beneficiary &amp; Ongrid Plant Details</th>
                <th className="ax-table__th">Count</th>
                <th className="ax-table__th">File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading UP Ongrid AMC allocations...
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={13} style={centerCell}>
                    <TableEmptyState title="No allocations found" description="Try adjusting your search or filters." />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row, idx) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const vendorName = getVendorLabel(row);
                  const amcTypeLabel = formatUpAmcStatusLabel(row.amc_type || row.amc_status, 'Monthly');
                  const sites = getSiteList(row);
                  const count = getSiteCount(row);
                  const rawDocPath = row.document_file || row.file || row.image || row.amc_file;
                  const fileCandidates = rawDocPath ? getUpAmcMediaCandidates(rawDocPath, 'ongrid') : [];
                  const fileUrl = fileCandidates[0] || (rawDocPath ? resolveUpAmcMediaUrl(rawDocPath, 'ongrid') : '');
                  const statusMeta = getAssignStatusMeta(row.status);
                  const hasAmcStatus = row.amc_status !== undefined && row.amc_status !== null && String(row.amc_status) !== '';

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{vendorName}</td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontSize: 11, fontWeight: 700 }}>
                          {amcTypeLabel}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        {fmtOngridDate(row.assign_date || row.assigned_date || row.created_at)}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        {fmtOngridDate(row.amc_date)}
                      </td>
                      <td className="ax-table__td">{(row.state || 'UP').toUpperCase()}</td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{row.district || DASH}</div>
                        {cleanVal(row.volume) && (
                          <div style={{ fontSize: 11, color: '#64748b' }}>Vol: {row.volume}</div>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ minWidth: 370 }}>
                        {sites.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {sites.slice(0, 2).map((s, sIdx) => {
                              const bName = cleanVal(s.beneficiary_name || s.name) || `Site ${s.id}`;
                              const bPhone = cleanVal(s.beneficiary_contact || s.contact);
                              const firmName = cleanVal(s.firm || s.contractor_name) || DASH;
                              const meter = cleanVal(s.meter_type || s.meter_slip) || DASH;
                              return (
                                <div
                                  key={s.id || sIdx}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 8,
                                    padding: '6px 9px',
                                    background: '#f8fafc',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 6,
                                    fontSize: 11.5,
                                  }}
                                >
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, color: '#0f172a' }}>
                                      {bName}{bPhone ? ` · ${bPhone}` : ''}
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#64748b' }}>
                                      WO: <b>{cleanVal(s.work_order_no) || DASH}</b> · Cap: <b>{cleanVal(s.plant_capacity) ? `${s.plant_capacity} kW` : DASH}</b> · Meter: <b>{meter}</b>
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#475569' }}>
                                      Firm / Contractor: <b>{firmName}</b>
                                      {cleanVal(s.beneficiary_address) ? ` · Addr: ${s.beneficiary_address}` : ''}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedAssign(row)}
                                    className="ax-btn ax-btn--secondary ax-btn--xs"
                                    style={{ fontSize: 10, padding: '2px 7px', flexShrink: 0 }}
                                  >
                                    View
                                  </button>
                                </div>
                              );
                            })}
                            {sites.length > 2 && (
                              <button
                                type="button"
                                onClick={() => setSelectedAssign(row)}
                                style={{
                                  alignSelf: 'flex-start',
                                  background: 'none',
                                  border: 'none',
                                  color: '#2563eb',
                                  fontSize: 11,
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  padding: 0,
                                }}
                              >
<<<<<<< HEAD
                                +{sites.length - 2} more site(s) - View all ↗
=======
                                +{sites.length - 2} more site(s) — View all ↗
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                              </button>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: 12 }}>
                            {cleanVal(row.applicant_name) || `AMC Date: ${fmtOngridDate(row.amc_date)}`}
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          onClick={() => setSelectedAssign(row)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6,
                            padding: '2px 8px',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {count} Site{count === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td">
                        {rawDocPath ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <MediaFileThumbnail
                              url={fileUrl || null}
                              candidates={fileCandidates}
                              alt={`Assignment ${row.id} File`}
                              onClick={(url, title, cands) => setLightbox({ url, title, candidates: cands })}
                            />
                            {fileUrl && (
                              <button
                                type="button"
                                className="ax-btn ax-btn--secondary ax-btn--xs"
                                onClick={() => downloadUpAmcMediaFile(fileUrl, `ongrid_assign_${row.id}_file`)}
                                title="Download File"
                                style={{ padding: '4px 8px', fontSize: 11, fontWeight: 600 }}
                              >
                                Download
                              </button>
                            )}
                          </div>
                        ) : (
                          DASH
                        )}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {cleanVal(row.remarks) || DASH}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        {hasAmcStatus ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontSize: 11, fontWeight: 700 }}>
                            {formatUpAmcStatusLabel(row.amc_status, DASH)}
                          </span>
                        ) : (
                          <span className={`ax-badge ax-badge--soft ax-badge--${statusMeta.tone}`} style={{ fontSize: 11, fontWeight: 700 }}>
                            {statusMeta.label}
                          </span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedAssign(row)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            background: '#f1f5f9',
                            border: '1px solid #cbd5e1',
                            color: '#0f172a',
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100]}
            />
          </div>
        </div>
      </section>

      {/* Allocation & Beneficiary Details Modal */}
      <Modal
        open={Boolean(selectedAssign)}
        onClose={() => setSelectedAssign(null)}
        title={`Ongrid AMC Allocation: ${selectedAssign ? getVendorLabel(selectedAssign) : ''}`}
        subtitle={
          selectedAssign
            ? `Allocation ${selectedAssign.id} • District: ${selectedAssign.district || DASH} • Volume: ${selectedAssign.volume ?? DASH} • Assign Date: ${fmtOngridDate(selectedAssign.assign_date || selectedAssign.created_at)} • AMC Date: ${fmtOngridDate(selectedAssign.amc_date)}`
            : ''
        }
        maxWidth={960}
        footer={
          <button type="button" className="ax-btn ax-btn--primary" onClick={() => setSelectedAssign(null)}>
            Close
          </button>
        }
      >
        {selectedAssign && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Overview Summary Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 10,
                padding: 12,
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
            >
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Vendor</div>
                <div style={{ fontWeight: 700 }}>{getVendorLabel(selectedAssign)}</div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>AMC Type</div>
                <div style={{ fontWeight: 700 }}>
                  {formatUpAmcStatusLabel(selectedAssign.amc_type || selectedAssign.amc_status, 'Monthly')}
                </div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Project / Purpose</div>
                <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>
                  {selectedAssign.project || 'ongrid'} / {selectedAssign.purpose || 'amc'}
                </div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Volume / District</div>
                <div style={{ fontWeight: 600 }}>
                  Vol {selectedAssign.volume ?? DASH} · {selectedAssign.district || DASH}
                </div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Status</div>
                <div style={{ fontWeight: 700 }}>
                  {selectedAssign.amc_status !== undefined && selectedAssign.amc_status !== null && String(selectedAssign.amc_status) !== ''
                    ? formatUpAmcStatusLabel(selectedAssign.amc_status, DASH)
                    : getAssignStatusMeta(selectedAssign.status).label}
                </div>
              </div>
              <div>
                <div style={{ color: '#64748b', fontSize: 11 }}>Remarks</div>
                <div style={{ fontWeight: 600 }}>{cleanVal(selectedAssign.remarks) || DASH}</div>
              </div>
            </div>

            {/* Attached Document */}
            {(selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file) && (() => {
              const rawDoc = selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file;
              const cands = getUpAmcMediaCandidates(rawDoc, 'ongrid');
              const u = cands[0] || resolveUpAmcMediaUrl(rawDoc, 'ongrid');
              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <MediaFileThumbnail
                      url={u || null}
                      candidates={cands}
                      alt={`Allocation ${selectedAssign.id} Document`}
                      onClick={(url, title, candidates) => setLightbox({ url, title, candidates })}
                    />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>Assignment Attachment</div>
                      <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all' }}>{rawDoc}</div>
                    </div>
                  </div>
                  {u && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--secondary ax-btn--sm"
                      onClick={() => downloadUpAmcMediaFile(u, `ongrid_assign_${selectedAssign.id}_file`)}
                    >
                      Download File
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Nested Site Details Table */}
            <div style={{ maxHeight: 380, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12 }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Site ID</th>
                    <th className="ax-table__th">Beneficiary Name</th>
                    <th className="ax-table__th">Contact No.</th>
                    <th className="ax-table__th">Work Order No.</th>
                    <th className="ax-table__th">Plant Capacity</th>
                    <th className="ax-table__th">Contractor / Firm</th>
                    <th className="ax-table__th">Meter Type / Slip</th>
                  </tr>
                </thead>
                <tbody>
                  {getSiteList(selectedAssign).length > 0 ? (
                    getSiteList(selectedAssign).map((site, i) => (
                      <tr key={site.id || i}>
                        <td className="ax-table__td">{i + 1}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{site.id}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>
                          {cleanVal(site.beneficiary_name || site.name) || DASH}
                        </td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                          {cleanVal(site.beneficiary_contact || site.contact) || DASH}
                        </td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#2563eb' }}>
                          {cleanVal(site.work_order_no) || DASH}
                        </td>
                        <td className="ax-table__td">
                          {cleanVal(site.plant_capacity) ? `${site.plant_capacity} kW` : DASH}
                        </td>
                        <td className="ax-table__td">
                          {cleanVal(site.firm || site.contractor_name) || DASH}
                        </td>
                        <td className="ax-table__td">
                          {cleanVal(site.meter_type || site.meter_slip) || DASH}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 20, color: '#64748b' }}>
                        No individual site records returned for this allocation.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <MediaLightbox
        url={lightbox?.url || null}
        title={lightbox?.title}
        candidates={lightbox?.candidates}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}

export default UPOngridAMCViewAssignSite;
