<<<<<<< HEAD
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
=======
<<<<<<< HEAD
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
=======
import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';
import {
  upKusumCAmcAdminService,
  resolveUpAmcMediaUrl,
<<<<<<< HEAD
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
=======
<<<<<<< HEAD
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
  formatUpAmcStatusLabel,
  type UpKusumCAmcAssignedRecord,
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

interface KusumCSiteDetail {
  id?: number | string;
  f_farmer_name?: string | null;
  farmer_name?: string | null;
  f_father_name?: string | null;
  father_name?: string | null;
  f_contact?: string | null;
  contact?: string | null;
  farmer_mobile?: string | null;
  mobile?: string | null;
  f_district?: string | null;
  district?: string | null;
  f_village?: string | null;
  village?: string | null;
  f_post?: string | null;
  post?: string | null;
  pump_capacity?: string | number | null;
  phase?: string | null;
  c_contractor_name?: string | null;
  c_contact_no?: string | null;
  KLK_Firm?: string | null;
}

function fmtKusumDate(val?: string | null): string {
  if (!val) return DASH;
  const trimmed = String(val).trim();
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

function getSiteList(row: UpKusumCAmcAssignedRecord): KusumCSiteDetail[] {
  if (Array.isArray(row.site_details) && row.site_details.length > 0) {
    return row.site_details;
  }
  if (Array.isArray(row.site_id)) {
    return row.site_id
      .filter((s: unknown) => s && typeof s === 'object')
      .map((s: unknown) => s as KusumCSiteDetail);
  }
  return [];
}

function getSiteCount(row: UpKusumCAmcAssignedRecord): number {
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

function getVendorLabel(row: UpKusumCAmcAssignedRecord): string {
  return row.vendor_name || row.vendors?.name || (row.vendor ? `Vendor ${row.vendor}` : DASH);
}

function getRowDistricts(row: UpKusumCAmcAssignedRecord): string[] {
  const set = new Set<string>();
  const topDist = (row.district || '').trim();
  if (topDist) set.add(topDist);
  getSiteList(row).forEach((s) => {
    const d = String(s.f_district || s.district || '').trim();
    if (d) set.add(d);
  });
  return Array.from(set);
}

function getDistrictLabel(row: UpKusumCAmcAssignedRecord): string {
  const districts = getRowDistricts(row);
  return districts.length > 0 ? districts.join(', ') : DASH;
}

function getFarmerName(s: KusumCSiteDetail): string {
  return (s.f_farmer_name || s.farmer_name || '').trim();
}

function getFatherName(s: KusumCSiteDetail): string {
  return (s.f_father_name || s.father_name || '').trim();
}

function getContactNo(s: KusumCSiteDetail): string {
  return (s.f_contact || s.contact || s.farmer_mobile || s.mobile || '').trim();
}

function getVillageName(s: KusumCSiteDetail): string {
  return (s.f_village || s.village || '').trim();
}

function getSiteDistrict(s: KusumCSiteDetail, fallback?: string): string {
  return (s.f_district || s.district || fallback || '').trim();
}

export function UPKusumCAMCViewAssignSite() {
  const [assigns, setAssigns] = useState<UpKusumCAmcAssignedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title?: string; candidates?: string[] } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [amcTypeFilter, setAmcTypeFilter] = useState('all');

  const [selectedAssign, setSelectedAssign] = useState<UpKusumCAmcAssignedRecord | null>(null);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const records = await upKusumCAmcAdminService.getViewAssign();
      setAssigns(records || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Kusum C AMC assigned sites.');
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
      getRowDistricts(r).forEach((d) => set.add(d));
    });
    return Array.from(set).sort();
  }, [assigns]);

  const metrics = useMemo(() => {
    let totalPumps = 0;
    const vendorSet = new Set<string>();
    const districtSet = new Set<string>();
    let monthlyCount = 0;
    let quarterlyCount = 0;
    let yearlyCount = 0;

    assigns.forEach((r) => {
      totalPumps += getSiteCount(r);
      const v = r.vendor_name || r.vendors?.name;
      if (v) vendorSet.add(v);
      getRowDistricts(r).forEach((d) => districtSet.add(d));
      const cycle = formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly');
      if (cycle === 'Monthly') monthlyCount++;
      else if (cycle === 'Quarterly') quarterlyCount++;
      else if (cycle === 'Yearly') yearlyCount++;
    });

    return {
      total: assigns.length,
      totalPumps,
      vendors: vendorSet.size,
      districts: districtSet.size,
      monthlyCount,
      quarterlyCount,
      yearlyCount,
    };
  }, [assigns]);

  const filteredAssigns = useMemo(() => {
    let list = assigns;
    if (districtFilter !== 'all') {
      list = list.filter((r) =>
        getRowDistricts(r).some((d) => d.toLowerCase() === districtFilter.toLowerCase())
      );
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
      const dist = getDistrictLabel(row).toLowerCase();
      const state = (row.state || '').toLowerCase();
      const project = (row.project || '').toLowerCase();
      const purpose = (row.purpose || '').toLowerCase();
      const rem = (row.remarks || '').toLowerCase();
      const cycle = formatUpAmcStatusLabel(row.amc_type || row.amc_status, '').toLowerCase();
      const siteTexts = getSiteList(row)
        .map((s) =>
          [
            s.id,
            getFarmerName(s),
            getFatherName(s),
            getContactNo(s),
            getSiteDistrict(s),
            getVillageName(s),
            s.f_post || s.post,
            s.pump_capacity,
            s.phase,
            s.c_contractor_name,
            s.c_contact_no,
            s.KLK_Firm,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
        )
        .join(' ');
      return (
        vName.includes(q) ||
        dist.includes(q) ||
        state.includes(q) ||
        project.includes(q) ||
        purpose.includes(q) ||
        rem.includes(q) ||
        cycle.includes(q) ||
        siteTexts.includes(q) ||
        String(row.id).includes(q)
      );
    });
  }, [assigns, searchQuery, districtFilter, amcTypeFilter]);

  const pagination = usePagination(filteredAssigns, { initialPageSize: 100 });

  const exportCols = useMemo<ExportColumn<UpKusumCAmcAssignedRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: UpKusumCAmcAssignedRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Vendor', accessor: (r) => getVendorLabel(r) },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly') },
      { header: 'Assign Date', accessor: (r) => fmtKusumDate(r.assign_date || r.assigned_date || r.created_at) },
      { header: 'AMC Date', accessor: (r) => fmtKusumDate(r.amc_date) },
      { header: 'State', accessor: (r) => (r.state || 'UP').toUpperCase() },
      { header: 'District', accessor: (r) => getDistrictLabel(r) },
      { header: 'Project', accessor: (r) => r.project || 'kusumc' },
      { header: 'Purpose', accessor: (r) => r.purpose || 'amc' },
      {
        header: 'Beneficiaries / Sites',
        accessor: (r) =>
          getSiteList(r)
            .map((s) =>
              [
                getFarmerName(s) || `${s.id}`,
                getFatherName(s) ? `S/o ${getFatherName(s)}` : '',
                getContactNo(s) ? `Mob:${getContactNo(s)}` : '',
                getVillageName(s),
                s.pump_capacity ? `${s.pump_capacity} HP` : '',
              ]
                .filter(Boolean)
                .join(' · ')
            )
            .join(' | ') || r.applicant_name || DASH,
      },
      { header: 'Count', accessor: (r) => getSiteCount(r) },
      {
        header: 'File',
        accessor: (r) => {
          const p = r.document_file || r.file || r.image || r.amc_file;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      { header: 'Remarks', accessor: (r) => r.remarks || DASH },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Assign UP Kusum C Site"
        subtitle="Track UP Kusum C solar pump AMC allocations, nested beneficiary pump specifications, and assigned vendors"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Kusum C AMC', href: '/vendor-management/up/kusumc/amc/view-assign-site' },
          { label: 'View Assign Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={fetchAssignments}
              disabled={loading}
              style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            >
              Refresh
            </button>
            <Link
              to="/vendor-management/up/kusumc/amc/verify-site"
              className="ax-btn ax-btn--secondary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            >
              Verify Site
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

      {/* Top KPI Summary Cards matching Kusum B layout */}
      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /></svg>}
          tone="accent"
          label="Total Allocations"
          value={fmtNum(metrics.total)}
          sub={`Monthly: ${metrics.monthlyCount} · Quarterly: ${metrics.quarterlyCount} · Yearly: ${metrics.yearlyCount}`}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Total Pumps Assigned"
          value={fmtNum(metrics.totalPumps)}
          sub="Solar water pumps scheduled under AMC"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
          tone="cyan"
          label="Assigned Vendors"
          value={fmtNum(metrics.vendors)}
          sub="Empaneled Kusum C service vendors"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>}
          tone="violet"
          label="Districts Covered"
          value={fmtNum(metrics.districts)}
          sub="Active UP regional zones"
        />
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Assign Kusum C Amc Site</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{filteredAssigns.length}</span> of <span className="ax-num">{assigns.length}</span> allocations
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: 130, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={amcTypeFilter}
                onChange={(e) => {
                  setAmcTypeFilter(e.target.value);
                  pagination.setPage(1);
                }}
              >
                <option value="all">All Types</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>

              {districtList.length > 0 && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 155, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                >
                  <option value="all">All Districts</option>
                  {districtList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              )}

              <Link
                to="/vendor-management/up/kusumc/amc/assign-site"
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                + Assign Site
              </Link>

              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, district, farmer, pump..."
                size="sm"
              />

              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredAssigns, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredAssigns, exportCols, `UP_KusumC_AMC_View_Assign_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredAssigns, exportCols, `UP_KusumC_AMC_View_Assign_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredAssigns, exportCols, 'Assign Kusum C Amc Site')}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ minWidth: 1380 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">State / District</th>
                <th className="ax-table__th">Project / Purpose</th>
                <th className="ax-table__th">Beneficiary &amp; Pump Site Details</th>
                <th className="ax-table__th">Count</th>
                <th className="ax-table__th">File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={12} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading UP Kusum C AMC allocations...
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={12} style={centerCell}>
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
                  const districtLabel = getDistrictLabel(row);
                  const rawDocPath = row.document_file || row.file || row.image || row.amc_file;
                  const fileCandidates = rawDocPath ? getUpAmcMediaCandidates(rawDocPath, 'kusumc') : [];
                  const fileUrl = fileCandidates[0] || (rawDocPath ? resolveUpAmcMediaUrl(rawDocPath, 'kusumc') : '');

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
                        {fmtKusumDate(row.assign_date || row.assigned_date || row.created_at)}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        {fmtKusumDate(row.amc_date)}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{districtLabel}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{(row.state || 'UP').toUpperCase()}</div>
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>{row.project || 'KUSUMC'}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{row.purpose || 'amc'}</div>
                      </td>
                      <td className="ax-table__td" style={{ minWidth: 360 }}>
                        {sites.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {sites.slice(0, 2).map((s, sIdx) => {
                              const farmer = getFarmerName(s) || `Site ${s.id}`;
                              const father = getFatherName(s);
                              const contact = getContactNo(s);
                              const village = getVillageName(s);
                              const post = (s.f_post || s.post || '').trim();
                              const siteDist = getSiteDistrict(s);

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
                                      {farmer} {father ? `(${father})` : ''}
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#64748b' }}>
                                      Dist: {siteDist || DASH} · Village: {village || DASH} · Post: {post || DASH} · Mob: <b>{contact || DASH}</b>
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#475569' }}>
                                      Cap: <b>{s.pump_capacity ? `${s.pump_capacity} HP` : DASH}</b> · Phase: <b>{s.phase || DASH}</b> · Contractor: <b>{s.c_contractor_name || DASH}</b> · Firm: <b>{s.KLK_Firm || DASH}</b>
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
                                +{sites.length - 2} more beneficiary(ies) - View all ↗
                              </button>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: 12 }}>
                            {row.applicant_name || `AMC Date: ${fmtKusumDate(row.amc_date)}`}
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
                                onClick={() => downloadUpAmcMediaFile(fileUrl, `kusumc_assign_${row.id}_file`)}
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
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.remarks || DASH}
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

      {/* Nested Kusum C Beneficiary & Pump Details Modal */}
      <Modal
        open={Boolean(selectedAssign)}
        onClose={() => setSelectedAssign(null)}
        title={`Assigned Beneficiaries: ${selectedAssign ? getVendorLabel(selectedAssign) : ''}`}
        subtitle={
          selectedAssign
            ? `Batch ${selectedAssign.id} • District: ${getDistrictLabel(selectedAssign)} • AMC Type: ${formatUpAmcStatusLabel(selectedAssign.amc_type || selectedAssign.amc_status, 'Monthly')} • Sites: ${getSiteCount(selectedAssign)}`
            : ''
        }
        maxWidth={980}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedAssign && (selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file) && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => {
                    const p = selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file;
                    if (p) downloadUpAmcMediaFile(resolveUpAmcMediaUrl(p, 'kusumc'), `kusumc_assign_${selectedAssign.id}_file`);
                  }}
                >
                  Download Document
                </button>
              )}
            </div>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => setSelectedAssign(null)}>
              Close
            </button>
          </div>
        }
      >
        {selectedAssign && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Vendor</span>
                <strong>{getVendorLabel(selectedAssign)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Assign Date</span>
                <strong>{fmtKusumDate(selectedAssign.assign_date || selectedAssign.assigned_date || selectedAssign.created_at)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>AMC Date / Cycle</span>
                <strong>{fmtKusumDate(selectedAssign.amc_date)} · {formatUpAmcStatusLabel(selectedAssign.amc_type || selectedAssign.amc_status, 'Monthly')}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Remarks</span>
                <strong>{selectedAssign.remarks || DASH}</strong>
              </div>
            </div>

            <div className="ax-table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Site ID</th>
                    <th className="ax-table__th">Farmer Name</th>
                    <th className="ax-table__th">Father Name</th>
                    <th className="ax-table__th">Contact</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Village</th>
                    <th className="ax-table__th">Post</th>
                    <th className="ax-table__th">Pump Capacity</th>
                    <th className="ax-table__th">Phase</th>
                    <th className="ax-table__th">Contractor</th>
                    <th className="ax-table__th">Contractor Contact</th>
                    <th className="ax-table__th">KLK Firm</th>
                  </tr>
                </thead>
                <tbody>
                  {getSiteList(selectedAssign).length > 0 ? (
                    getSiteList(selectedAssign).map((site, i) => (
                      <tr key={site.id || i}>
                        <td className="ax-table__td">{i + 1}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>{site.id || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{getFarmerName(site) || DASH}</td>
                        <td className="ax-table__td">{getFatherName(site) || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>{getContactNo(site) || DASH}</td>
                        <td className="ax-table__td">{getSiteDistrict(site, selectedAssign.district) || DASH}</td>
                        <td className="ax-table__td">{getVillageName(site) || DASH}</td>
                        <td className="ax-table__td">{(site.f_post || site.post || '').trim() || DASH}</td>
                        <td className="ax-table__td">{site.pump_capacity ? `${site.pump_capacity} HP` : DASH}</td>
                        <td className="ax-table__td">{site.phase || DASH}</td>
                        <td className="ax-table__td">{site.c_contractor_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{site.c_contact_no || DASH}</td>
                        <td className="ax-table__td">{site.KLK_Firm || DASH}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={13} style={{ textAlign: 'center', padding: 20, color: '#64748b' }}>
                        No beneficiary site details returned for this assignment.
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
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  formatUpAmcStatusLabel,
  type UpKusumCAmcAssignedRecord,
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

interface KusumCSiteDetail {
  id?: number | string;
  f_farmer_name?: string | null;
  farmer_name?: string | null;
  f_father_name?: string | null;
  father_name?: string | null;
  f_contact?: string | null;
  contact?: string | null;
  farmer_mobile?: string | null;
  mobile?: string | null;
  f_district?: string | null;
  district?: string | null;
  f_village?: string | null;
  village?: string | null;
  f_post?: string | null;
  post?: string | null;
  pump_capacity?: string | number | null;
  phase?: string | null;
  c_contractor_name?: string | null;
  c_contact_no?: string | null;
  KLK_Firm?: string | null;
}

<<<<<<< HEAD
function fmtKusumDate(val?: string | null): string {
  if (!val) return DASH;
  const trimmed = String(val).trim();
  const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T].*)?$/);
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  return fmtDate(trimmed);
=======
/* ───────── Top KPI Card Component ───────── */
function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'emerald' | 'amber';
  label: string;
  value: number | string;
  sub?: string;
}) {
  const toneMap = {
    accent: { bg: 'rgba(37,99,235,0.08)', text: '#2563eb', border: '#bfdbfe' },
    cyan: { bg: 'rgba(8,145,178,0.08)', text: '#0891b2', border: '#a5f3fc' },
    emerald: { bg: 'rgba(16,185,129,0.08)', text: '#10b981', border: '#a7f3d0' },
    amber: { bg: 'rgba(245,158,11,0.08)', text: '#f59e0b', border: '#fde68a' },
  }[tone];

  return (
    <div
      style={{
        background: 'var(--ax-surface, #ffffff)',
        border: '1px solid var(--ax-border, #e2e8f0)',
        borderRadius: 12,
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 10,
          background: toneMap.bg,
          border: `1px solid ${toneMap.border}`,
          color: toneMap.text,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <div style={{ width: 24, height: 24 }}>{icon}</div>
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ax-text-muted, #64748b)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--ax-text-strong, #0f172a)', lineHeight: 1.2, marginTop: 2 }}>
          {value}
        </div>
        {sub && <div style={{ fontSize: 11, color: 'var(--ax-text-muted, #94a3b8)', marginTop: 2 }}>{sub}</div>}
      </div>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    </div>
  );
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
}

function getSiteList(row: UpKusumCAmcAssignedRecord): KusumCSiteDetail[] {
  if (Array.isArray(row.site_details) && row.site_details.length > 0) {
    return row.site_details;
  }
  if (Array.isArray(row.site_id)) {
    return row.site_id
      .filter((s: unknown) => s && typeof s === 'object')
      .map((s: unknown) => s as KusumCSiteDetail);
  }
  return [];
}

function getSiteCount(row: UpKusumCAmcAssignedRecord): number {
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

function getVendorLabel(row: UpKusumCAmcAssignedRecord): string {
  return row.vendor_name || row.vendors?.name || (row.vendor ? `Vendor ${row.vendor}` : DASH);
}

function getRowDistricts(row: UpKusumCAmcAssignedRecord): string[] {
  const set = new Set<string>();
  const topDist = (row.district || '').trim();
  if (topDist) set.add(topDist);
  getSiteList(row).forEach((s) => {
    const d = String(s.f_district || s.district || '').trim();
    if (d) set.add(d);
  });
  return Array.from(set);
}

function getDistrictLabel(row: UpKusumCAmcAssignedRecord): string {
  const districts = getRowDistricts(row);
  return districts.length > 0 ? districts.join(', ') : DASH;
}

function getFarmerName(s: KusumCSiteDetail): string {
  return (s.f_farmer_name || s.farmer_name || '').trim();
}

function getFatherName(s: KusumCSiteDetail): string {
  return (s.f_father_name || s.father_name || '').trim();
}

function getContactNo(s: KusumCSiteDetail): string {
  return (s.f_contact || s.contact || s.farmer_mobile || s.mobile || '').trim();
}

function getVillageName(s: KusumCSiteDetail): string {
  return (s.f_village || s.village || '').trim();
}

function getSiteDistrict(s: KusumCSiteDetail, fallback?: string): string {
  return (s.f_district || s.district || fallback || '').trim();
}

export function UPKusumCAMCViewAssignSite() {
  const [assigns, setAssigns] = useState<UpKusumCAmcAssignedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title?: string; candidates?: string[] } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [amcTypeFilter, setAmcTypeFilter] = useState('all');

  const [selectedAssign, setSelectedAssign] = useState<UpKusumCAmcAssignedRecord | null>(null);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const records = await upKusumCAmcAdminService.getViewAssign();
      setAssigns(records || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Kusum C AMC assigned sites.');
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
      getRowDistricts(r).forEach((d) => set.add(d));
    });
    return Array.from(set).sort();
  }, [assigns]);

  const metrics = useMemo(() => {
    let totalPumps = 0;
    const vendorSet = new Set<string>();
    const districtSet = new Set<string>();
    let monthlyCount = 0;
    let quarterlyCount = 0;
    let yearlyCount = 0;

    assigns.forEach((r) => {
      totalPumps += getSiteCount(r);
      const v = r.vendor_name || r.vendors?.name;
      if (v) vendorSet.add(v);
      getRowDistricts(r).forEach((d) => districtSet.add(d));
      const cycle = formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly');
      if (cycle === 'Monthly') monthlyCount++;
      else if (cycle === 'Quarterly') quarterlyCount++;
      else if (cycle === 'Yearly') yearlyCount++;
    });

    return {
      total: assigns.length,
      totalPumps,
      vendors: vendorSet.size,
      districts: districtSet.size,
      monthlyCount,
      quarterlyCount,
      yearlyCount,
    };
  }, [assigns]);

  const filteredAssigns = useMemo(() => {
    let list = assigns;
    if (districtFilter !== 'all') {
      list = list.filter((r) =>
        getRowDistricts(r).some((d) => d.toLowerCase() === districtFilter.toLowerCase())
      );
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
      const dist = getDistrictLabel(row).toLowerCase();
      const state = (row.state || '').toLowerCase();
      const project = (row.project || '').toLowerCase();
      const purpose = (row.purpose || '').toLowerCase();
      const rem = (row.remarks || '').toLowerCase();
      const cycle = formatUpAmcStatusLabel(row.amc_type || row.amc_status, '').toLowerCase();
      const siteTexts = getSiteList(row)
        .map((s) =>
          [
            s.id,
            getFarmerName(s),
            getFatherName(s),
            getContactNo(s),
            getSiteDistrict(s),
            getVillageName(s),
            s.f_post || s.post,
            s.pump_capacity,
            s.phase,
            s.c_contractor_name,
            s.c_contact_no,
            s.KLK_Firm,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
        )
        .join(' ');
      return (
        vName.includes(q) ||
        dist.includes(q) ||
        state.includes(q) ||
        project.includes(q) ||
        purpose.includes(q) ||
        rem.includes(q) ||
        cycle.includes(q) ||
        siteTexts.includes(q) ||
        String(row.id).includes(q)
      );
    });
  }, [assigns, searchQuery, districtFilter, amcTypeFilter]);

  const pagination = usePagination(filteredAssigns, { initialPageSize: 100 });

  const exportCols = useMemo<ExportColumn<UpKusumCAmcAssignedRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: UpKusumCAmcAssignedRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Vendor', accessor: (r) => getVendorLabel(r) },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly') },
      { header: 'Assign Date', accessor: (r) => fmtKusumDate(r.assign_date || r.assigned_date || r.created_at) },
      { header: 'AMC Date', accessor: (r) => fmtKusumDate(r.amc_date) },
      { header: 'State', accessor: (r) => (r.state || 'UP').toUpperCase() },
      { header: 'District', accessor: (r) => getDistrictLabel(r) },
      { header: 'Project', accessor: (r) => r.project || 'kusumc' },
      { header: 'Purpose', accessor: (r) => r.purpose || 'amc' },
      {
        header: 'Beneficiaries / Sites',
        accessor: (r) =>
          getSiteList(r)
            .map((s) =>
              [
                getFarmerName(s) || `${s.id}`,
                getFatherName(s) ? `S/o ${getFatherName(s)}` : '',
                getContactNo(s) ? `Mob:${getContactNo(s)}` : '',
                getVillageName(s),
                s.pump_capacity ? `${s.pump_capacity} HP` : '',
              ]
                .filter(Boolean)
                .join(' · ')
            )
            .join(' | ') || r.applicant_name || DASH,
      },
      { header: 'Count', accessor: (r) => getSiteCount(r) },
      {
        header: 'File',
        accessor: (r) => {
          const p = r.document_file || r.file || r.image || r.amc_file;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      { header: 'Remarks', accessor: (r) => r.remarks || DASH },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Assign UP Kusum C Site"
        subtitle="Track UP Kusum C solar pump AMC allocations, nested beneficiary pump specifications, and assigned vendors"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Kusum C AMC', href: '/vendor-management/up/kusumc/amc/view-assign-site' },
          { label: 'View Assign Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={fetchAssignments}
              disabled={loading}
              style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            >
              Refresh
            </button>
            <Link
              to="/vendor-management/up/kusumc/amc/verify-site"
              className="ax-btn ax-btn--secondary"
              style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            >
              Verify Site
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

      {/* Top KPI Summary Cards matching Kusum B layout */}
      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /></svg>}
          tone="accent"
          label="Total Allocations"
          value={fmtNum(metrics.total)}
          sub={`Monthly: ${metrics.monthlyCount} · Quarterly: ${metrics.quarterlyCount} · Yearly: ${metrics.yearlyCount}`}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Total Pumps Assigned"
          value={fmtNum(metrics.totalPumps)}
          sub="Solar water pumps scheduled under AMC"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
          tone="cyan"
          label="Assigned Vendors"
          value={fmtNum(metrics.vendors)}
          sub="Empaneled Kusum C service vendors"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>}
          tone="violet"
          label="Districts Covered"
          value={fmtNum(metrics.districts)}
          sub="Active UP regional zones"
        />
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Assign Kusum C Amc Site</h2>
            <p className="ax-card__subtitle">
              Showing <span className="ax-num">{filteredAssigns.length}</span> of <span className="ax-num">{assigns.length}</span> allocations
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: 130, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={amcTypeFilter}
                onChange={(e) => {
                  setAmcTypeFilter(e.target.value);
                  pagination.setPage(1);
                }}
              >
                <option value="all">All Types</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>

              {districtList.length > 0 && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 155, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                >
                  <option value="all">All Districts</option>
                  {districtList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              )}

              <Link
                to="/vendor-management/up/kusumc/amc/assign-site"
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                + Assign Site
              </Link>

              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search vendor, district, farmer, pump..."
                size="sm"
              />

              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredAssigns, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredAssigns, exportCols, `UP_KusumC_AMC_View_Assign_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredAssigns, exportCols, `UP_KusumC_AMC_View_Assign_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredAssigns, exportCols, 'Assign Kusum C Amc Site')}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ minWidth: 1380 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">Assign Date</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">State / District</th>
                <th className="ax-table__th">Project / Purpose</th>
                <th className="ax-table__th">Beneficiary &amp; Pump Site Details</th>
                <th className="ax-table__th">Count</th>
                <th className="ax-table__th">File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={12} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading UP Kusum C AMC allocations...
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={12} style={centerCell}>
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
                  const districtLabel = getDistrictLabel(row);
                  const rawDocPath = row.document_file || row.file || row.image || row.amc_file;
                  const fileCandidates = rawDocPath ? getUpAmcMediaCandidates(rawDocPath, 'kusumc') : [];
                  const fileUrl = fileCandidates[0] || (rawDocPath ? resolveUpAmcMediaUrl(rawDocPath, 'kusumc') : '');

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
                        {fmtKusumDate(row.assign_date || row.assigned_date || row.created_at)}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        {fmtKusumDate(row.amc_date)}
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{districtLabel}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{(row.state || 'UP').toUpperCase()}</div>
                      </td>
                      <td className="ax-table__td" style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600, textTransform: 'uppercase' }}>{row.project || 'KUSUMC'}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{row.purpose || 'amc'}</div>
                      </td>
                      <td className="ax-table__td" style={{ minWidth: 360 }}>
                        {sites.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {sites.slice(0, 2).map((s, sIdx) => {
                              const farmer = getFarmerName(s) || `Site ${s.id}`;
                              const father = getFatherName(s);
                              const contact = getContactNo(s);
                              const village = getVillageName(s);
                              const post = (s.f_post || s.post || '').trim();
                              const siteDist = getSiteDistrict(s);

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
                                      {farmer} {father ? `(${father})` : ''}
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#64748b' }}>
                                      Dist: {siteDist || DASH} · Village: {village || DASH} · Post: {post || DASH} · Mob: <b>{contact || DASH}</b>
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#475569' }}>
                                      Cap: <b>{s.pump_capacity ? `${s.pump_capacity} HP` : DASH}</b> · Phase: <b>{s.phase || DASH}</b> · Contractor: <b>{s.c_contractor_name || DASH}</b> · Firm: <b>{s.KLK_Firm || DASH}</b>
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
                                +{sites.length - 2} more beneficiary(ies) - View all ↗
                              </button>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: 12 }}>
                            {row.applicant_name || `AMC Date: ${fmtKusumDate(row.amc_date)}`}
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
                                onClick={() => downloadUpAmcMediaFile(fileUrl, `kusumc_assign_${row.id}_file`)}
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
                      <td className="ax-table__td" style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.remarks || DASH}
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

      {/* Nested Kusum C Beneficiary & Pump Details Modal */}
      <Modal
        open={Boolean(selectedAssign)}
        onClose={() => setSelectedAssign(null)}
        title={`Assigned Beneficiaries: ${selectedAssign ? getVendorLabel(selectedAssign) : ''}`}
        subtitle={
          selectedAssign
            ? `Batch ${selectedAssign.id} • District: ${getDistrictLabel(selectedAssign)} • AMC Type: ${formatUpAmcStatusLabel(selectedAssign.amc_type || selectedAssign.amc_status, 'Monthly')} • Sites: ${getSiteCount(selectedAssign)}`
            : ''
        }
        maxWidth={980}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedAssign && (selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file) && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => {
                    const p = selectedAssign.document_file || selectedAssign.file || selectedAssign.image || selectedAssign.amc_file;
                    if (p) downloadUpAmcMediaFile(resolveUpAmcMediaUrl(p, 'kusumc'), `kusumc_assign_${selectedAssign.id}_file`);
                  }}
                >
                  Download Document
                </button>
              )}
            </div>
            <button type="button" className="ax-btn ax-btn--primary" onClick={() => setSelectedAssign(null)}>
              Close
            </button>
          </div>
        }
      >
        {selectedAssign && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Vendor</span>
                <strong>{getVendorLabel(selectedAssign)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Assign Date</span>
                <strong>{fmtKusumDate(selectedAssign.assign_date || selectedAssign.assigned_date || selectedAssign.created_at)}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>AMC Date / Cycle</span>
                <strong>{fmtKusumDate(selectedAssign.amc_date)} · {formatUpAmcStatusLabel(selectedAssign.amc_type || selectedAssign.amc_status, 'Monthly')}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b', display: 'block', fontSize: 11 }}>Remarks</span>
                <strong>{selectedAssign.remarks || DASH}</strong>
              </div>
            </div>

            <div className="ax-table-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Site ID</th>
                    <th className="ax-table__th">Farmer Name</th>
                    <th className="ax-table__th">Father Name</th>
                    <th className="ax-table__th">Contact</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th">Village</th>
                    <th className="ax-table__th">Post</th>
                    <th className="ax-table__th">Pump Capacity</th>
                    <th className="ax-table__th">Phase</th>
                    <th className="ax-table__th">Contractor</th>
                    <th className="ax-table__th">Contractor Contact</th>
                    <th className="ax-table__th">KLK Firm</th>
                  </tr>
                </thead>
                <tbody>
                  {getSiteList(selectedAssign).length > 0 ? (
                    getSiteList(selectedAssign).map((site, i) => (
                      <tr key={site.id || i}>
                        <td className="ax-table__td">{i + 1}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>{site.id || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{getFarmerName(site) || DASH}</td>
                        <td className="ax-table__td">{getFatherName(site) || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>{getContactNo(site) || DASH}</td>
                        <td className="ax-table__td">{getSiteDistrict(site, selectedAssign.district) || DASH}</td>
                        <td className="ax-table__td">{getVillageName(site) || DASH}</td>
                        <td className="ax-table__td">{(site.f_post || site.post || '').trim() || DASH}</td>
                        <td className="ax-table__td">{site.pump_capacity ? `${site.pump_capacity} HP` : DASH}</td>
                        <td className="ax-table__td">{site.phase || DASH}</td>
                        <td className="ax-table__td">{site.c_contractor_name || DASH}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{site.c_contact_no || DASH}</td>
                        <td className="ax-table__td">{site.KLK_Firm || DASH}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={13} style={{ textAlign: 'center', padding: 20, color: '#64748b' }}>
                        No beneficiary site details returned for this assignment.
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

export default UPKusumCAMCViewAssignSite;
