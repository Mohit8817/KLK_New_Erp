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
  formatUpAmcDoneStatus,
  formatUpAmcStatusLabel,
  type UpOngridAmcReportRecord,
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
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Installation/upInstallationShared';

/* ── Safe Date Parser (supports DD-MM-YYYY, DD-MMM-YYYY, YYYY-MM-DD, and timestamps) ── */
function fmtOngridDate(val?: string | null): string {
  if (!val) return DASH;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return DASH;

  const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  return fmtDate(trimmed);
}

const cleanVal = (v: unknown): string => {
  if (v === undefined || v === null) return '';
  const s = String(v).trim();
  return !s || s.toLowerCase() === 'null' ? '' : s;
};

const getPlantCapacity = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.plant_capacity ?? r.plant_capacity);

const getWorkOrderNo = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.work_order_no ?? r.work_order_no) || DASH;

const getWorkOrderDate = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.work_order_date) || DASH;

const getInvoiceNo = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.invoice_no ?? r.invoice_no) || DASH;

const getInvoiceDate = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.invoice_date) || DASH;

const getFirmName = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.firm ?? r.firm) || DASH;

const getContractorName = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.contractor_name ?? r.contractor_name) || DASH;

const getContractorNumber = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.ongrid?.contractor_number) || DASH;

const getMonthYear = (r: UpOngridAmcReportRecord): string => {
  const m = cleanVal(r.report_month ?? r.month);
  const y = cleanVal(r.report_year ?? r.year);
  if (!m && !y) return DASH;
  const paddedM = m ? m.padStart(2, '0') : '';
  if (paddedM && y) return `${paddedM}-${y}`;
  return paddedM || y;
};

const getVendorName = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.vendors?.name) || cleanVal(r.vendor_name) || (r.vendor_id || r.vendor ? `Vendor ${r.vendor_id || r.vendor}` : DASH);

const getVendorRemarks = (r: UpOngridAmcReportRecord): string =>
  cleanVal(r.remark) || cleanVal(r.remarks) || DASH;

const getAmcTypeLabel = (r: UpOngridAmcReportRecord): string =>
  formatUpAmcStatusLabel(r.amc_type, DASH);

const getAmcStatusLabel = (r: UpOngridAmcReportRecord): string =>
  formatUpAmcDoneStatus(r.amc_status, 'Pending');

const getImageSlots = (r: UpOngridAmcReportRecord): Array<{ label: string; raw: string | null | undefined }> => [
  { label: 'AMC Photo 1 (Roof / Array)', raw: r.image1 || r.amc_image_1 },
  { label: 'AMC Photo 2 (Inverter / ACDB)', raw: r.image2 || r.amc_image_2 },
  { label: 'AMC Photo 3 (Net Meter Reading)', raw: r.image3 || r.amc_image_3 },
  { label: 'AMC Photo 4 (Site Overview)', raw: r.image4 || r.amc_image_4 },
];

export function UPOngridAMCVerifySite() {
  const [pendingReports, setPendingReports] = useState<UpOngridAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpOngridAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Bifurcation tabs
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [amcTypeFilter, setAmcTypeFilter] = useState<string>('all');

  // Modals State
  const [selectedSiteForAction, setSelectedSiteForAction] = useState<UpOngridAmcReportRecord | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('1');
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  const [selectedSiteForDetails, setSelectedSiteForDetails] = useState<UpOngridAmcReportRecord | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string; candidates?: string[] } | null>(null);

  const fetchInstallations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upOngridAmcAdminService.getViewInstallation();
      setPendingReports(res.pending || []);
      setVerifiedReports(res.verified || []);
    } catch (err: any) {
      console.error('Failed to load UP Ongrid AMC verification records:', err);
      setErrorMsg(err?.message || 'Failed to fetch Ongrid AMC verification records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstallations();
  }, [fetchInstallations]);

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiteForAction) return;
    if (actionStatus === '') {
      return setErrorMsg('Please select a valid status.');
    }

    setSubmittingAction(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const statusNum = parseInt(actionStatus, 10);
      const res = await upOngridAmcAdminService.verifyStatus(
        selectedSiteForAction.id,
        statusNum,
        actionRemarks.trim() || undefined
      );

      const updatedSite: UpOngridAmcReportRecord = {
        ...selectedSiteForAction,
        verify_status: statusNum,
        verify_remarks: actionRemarks.trim(),
        verify_date: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };

      if (statusNum === 1 || statusNum === 2) {
        setPendingReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setVerifiedReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      } else {
        setVerifiedReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setPendingReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      }

      if (selectedSiteForDetails && selectedSiteForDetails.id === selectedSiteForAction.id) {
        setSelectedSiteForDetails(updatedSite);
      }

      setSuccessMsg(res?.message || 'Status Updated Successfully');
      setSelectedSiteForAction(null);
      setActionStatus('1');
      setActionRemarks('');
    } catch (err: any) {
      console.error('Action submit error:', err);
      setErrorMsg(err?.message || 'Failed to update AMC verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const districtList = useMemo(() => {
    const set = new Set<string>();
    [...pendingReports, ...verifiedReports].forEach((r) => {
      const d = (r.district || '').trim();
      if (d) set.add(d);
    });
    return Array.from(set).sort();
  }, [pendingReports, verifiedReports]);

  const currentList = activeTab === 'pending' ? pendingReports : verifiedReports;

  const filteredList = useMemo(() => {
    let list = currentList;
    if (districtFilter !== 'all') {
      list = list.filter((s) => (s.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }
    if (amcTypeFilter !== 'all') {
      list = list.filter((s) => getAmcTypeLabel(s).toLowerCase() === amcTypeFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const haystack = [
        String(r.id),
        String(r.site_id || ''),
        r.beneficiary_name || '',
        r.beneficiary_contact || '',
        r.district || '',
        getWorkOrderNo(r),
        getInvoiceNo(r),
        getFirmName(r),
        getContractorName(r),
        getPlantCapacity(r),
        getVendorName(r),
        getVendorRemarks(r),
        r.verify_remarks || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [currentList, searchQuery, districtFilter, amcTypeFilter]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  const exportCols: ExportColumn<UpOngridAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpOngridAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'ID', accessor: (r) => r.id },
      { header: 'Site ID', accessor: (r) => r.site_id ?? DASH },
      { header: 'AMC Type', accessor: (r) => getAmcTypeLabel(r) },
      { header: 'State', accessor: (r) => (r.state || 'UP').toUpperCase() },
      { header: 'District', accessor: (r) => r.district || DASH },
      { header: 'Beneficiary Name', accessor: (r) => cleanVal(r.beneficiary_name) || DASH },
      { header: 'Contact No.', accessor: (r) => cleanVal(r.beneficiary_contact) || DASH },
      { header: 'Plant Capacity (kW)', accessor: (r) => getPlantCapacity(r) || DASH },
      { header: 'Work Order No.', accessor: (r) => getWorkOrderNo(r) },
      { header: 'Work Order Date', accessor: (r) => getWorkOrderDate(r) },
      { header: 'Invoice No.', accessor: (r) => getInvoiceNo(r) },
      { header: 'Invoice Date', accessor: (r) => getInvoiceDate(r) },
      { header: 'Firm', accessor: (r) => getFirmName(r) },
      { header: 'Contractor Name', accessor: (r) => getContractorName(r) },
      { header: 'Contractor No.', accessor: (r) => getContractorNumber(r) },
      { header: 'Month-Year', accessor: (r) => getMonthYear(r) },
      { header: 'AMC Date', accessor: (r) => fmtOngridDate(r.amc_date) },
      { header: 'Latitude', accessor: (r) => cleanVal(r.latitude) || DASH },
      { header: 'Longitude', accessor: (r) => cleanVal(r.longitude) || DASH },
      {
        header: 'AMC Photo 1',
        accessor: (r) => {
          const p = r.image1 || r.amc_image_1;
          return p ? resolveUpAmcMediaUrl(p, 'ongrid') : DASH;
        },
      },
      {
        header: 'AMC Photo 2',
        accessor: (r) => {
          const p = r.image2 || r.amc_image_2;
          return p ? resolveUpAmcMediaUrl(p, 'ongrid') : DASH;
        },
      },
      {
        header: 'AMC Photo 3',
        accessor: (r) => {
          const p = r.image3 || r.amc_image_3;
          return p ? resolveUpAmcMediaUrl(p, 'ongrid') : DASH;
        },
      },
      {
        header: 'AMC Photo 4',
        accessor: (r) => {
          const p = r.image4 || r.amc_image_4;
          return p ? resolveUpAmcMediaUrl(p, 'ongrid') : DASH;
        },
      },
      { header: 'Vendor Remarks', accessor: (r) => getVendorRemarks(r) },
      { header: 'Vendor Name', accessor: (r) => getVendorName(r) },
      { header: 'AMC Status', accessor: (r) => getAmcStatusLabel(r) },
      {
        header: 'Verify Status',
        accessor: (r) => {
          const st = Number(r.verify_status);
          return st === 1 ? 'Approved' : st === 2 ? 'Rejected' : 'Pending';
        },
      },
    ];

    if (activeTab === 'approved_rejected') {
      base.push(
        { header: 'Verify By', accessor: (r) => r.verify_by ?? DASH },
        { header: 'Verify Date', accessor: (r) => fmtOngridDate(r.verify_date) },
        { header: 'Verify Remarks', accessor: (r) => cleanVal(r.verify_remarks) || DASH }
      );
    }

    return base;
  }, [activeTab]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_Ongrid_AMC_Verify_${activeTab}`;
  const fileTitle = `UP Ongrid Completed AMC Sites (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

  const renderPhotoCell = (imgSrc?: string | null, label = 'AMC Photo', recordId?: number | string) => {
    const clean = cleanVal(imgSrc);
    if (!clean) {
      return <span style={{ color: 'var(--ax-text-muted)' }}>{DASH}</span>;
    }
    const candidates = getUpAmcMediaCandidates(clean, 'ongrid');
    const url = candidates[0] || resolveUpAmcMediaUrl(clean, 'ongrid');
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <MediaFileThumbnail
          url={url || null}
          candidates={candidates}
          alt={recordId ? `${recordId} ${label}` : label}
          onClick={(u, t, cands) => setLightbox({ url: u, title: t, candidates: cands })}
        />
      </div>
    );
  };

  // Top KPI values
  const totalSiteCount = pendingReports.length + verifiedReports.length;
  const pendingCount = pendingReports.length;
  const approvedCount = verifiedReports.filter((s) => Number(s.verify_status) === 1).length;
  const rejectedCount = verifiedReports.filter((s) => Number(s.verify_status) === 2).length;

  const colCount = activeTab === 'approved_rejected' ? 31 : 28;

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="UP Ongrid Completed AMC Sites"
        subtitle="View Completed UP Ongrid Rooftop Solar AMC Sites · Report Wise Bifurcation & Quality Audit Verification"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Ongrid AMC', href: '/vendor-management/up/ongrid/amc/view-assign-site' },
          { label: 'Verify Site' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={fetchInstallations}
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
              to="/vendor-management/up/ongrid/amc/view-assign-site"
              className="ax-btn ax-btn--primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 12px',
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              View Assign Sites
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        onClearError={() => setErrorMsg('')}
        successMsg={successMsg}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* ── Top 5 KPI Metric Cards ── */}
      <div className="asw-cards-row asw-cards-row--5">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          tone="accent"
          label="Total AMC Sites"
          value={totalSiteCount}
          sub="Grid-Tied Rooftop Solar"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Completed Submissions"
          value={totalSiteCount}
          sub="Vendor AMC reports uploaded"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="Verify Pending"
          value={pendingCount}
          sub="Awaiting admin QA review"
          onClick={() => {
            setActiveTab('pending');
            pagination.setPage(1);
          }}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="Verified Approved"
          value={approvedCount}
          sub="QA verified & approved"
          onClick={() => {
            setActiveTab('approved_rejected');
            pagination.setPage(1);
          }}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          }
          tone="violet"
          label="Verified Rejected"
          value={rejectedCount}
          sub="Requires rework / re-inspection"
          onClick={() => {
            setActiveTab('approved_rejected');
            pagination.setPage(1);
          }}
        />
      </div>

      {/* ── Report Wise Bifurcation Section ── */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', marginBottom: 8 }}>
          Report Wise Bifurcation:
        </div>
        <div className="asw-bifurcation-row" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('pending');
              pagination.setPage(1);
            }}
          >
            Pending
            <span
              style={{
                padding: '1px 7px',
                borderRadius: 10,
                background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                fontSize: 11,
              }}
            >
              {pendingReports.length}
            </span>
          </button>
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'approved_rejected' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('approved_rejected');
              pagination.setPage(1);
            }}
          >
            Approved / Rejected
            <span
              style={{
                padding: '1px 7px',
                borderRadius: 10,
                background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                fontSize: 11,
              }}
            >
              {verifiedReports.length}
            </span>
          </button>
        </div>
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'pending'
                ? 'UP Ongrid Solar AMC Pending Verification'
                : 'UP Ongrid Solar AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} of {currentList.length} site{currentList.length === 1 ? '' : 's'} with plant work order, invoice &amp; photo proof
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="ongrid_verify_amc_type_filter"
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
                  id="ongrid_verify_district_filter"
                  className="ax-input ax-input--sm"
                  style={{ width: 150, height: 32, fontSize: 'var(--ax-text-xs)' }}
                  value={districtFilter}
                  onChange={(e) => {
                    setDistrictFilter(e.target.value);
                    pagination.setPage(1);
                  }}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts</option>
                  {districtList.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              )}

              {(searchQuery.trim() !== '' || districtFilter !== 'all' || amcTypeFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
                    setAmcTypeFilter('all');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search beneficiary, WO, firm, vendor..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2700 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">Report / Site ID</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Contact No.</th>
                <th className="ax-table__th">Plant Capacity</th>
                <th className="ax-table__th">Work Order No.</th>
                <th className="ax-table__th">WO Date</th>
                <th className="ax-table__th">Invoice No.</th>
                <th className="ax-table__th">Invoice Date</th>
                <th className="ax-table__th">Firm</th>
                <th className="ax-table__th">Contractor Name</th>
                <th className="ax-table__th">Contractor No.</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Month-Year</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 1</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 2</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 3</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 4</th>
                <th className="ax-table__th">Vendor Remarks</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Verify Status</th>
                {activeTab === 'approved_rejected' && (
                  <>
                    <th className="ax-table__th">Verify By</th>
                    <th className="ax-table__th">Verify Date</th>
                    <th className="ax-table__th">Verify Remarks</th>
                  </>
                )}
                <th className="ax-table__th" style={{ textAlign: 'center', width: 150 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={colCount} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading Ongrid AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={colCount} style={centerCell}>
                    <TableEmptyState
                      title="No verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpOngridAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
                  const lat = cleanVal(row.latitude);
                  const lng = cleanVal(row.longitude);
                  const hasGps = Boolean(lat && lng && lat !== '0.0' && lng !== '0.0');
                  const capacity = getPlantCapacity(row);
                  const woNo = getWorkOrderNo(row);
                  const woDate = getWorkOrderDate(row);
                  const invNo = getInvoiceNo(row);
                  const invDate = getInvoiceDate(row);
                  const firm = getFirmName(row);
                  const contractor = getContractorName(row);
                  const contractorNo = getContractorNumber(row);
                  const monthYear = getMonthYear(row);
                  const vendorName = getVendorName(row);
                  const remarks = getVendorRemarks(row);
                  const amcTypeLabel = getAmcTypeLabel(row);
                  const amcStatusLabel = getAmcStatusLabel(row);

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>
                      <td className="ax-table__td">
                        <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                          {row.id}
                        </div>
                        {row.site_id && (
                          <div style={{ fontSize: 10.5, color: 'var(--ax-text-muted)' }}>Site {row.site_id}</div>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontSize: 11, fontWeight: 700 }}>
                          {amcTypeLabel}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {cleanVal(row.state) || 'UP'}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {cleanVal(row.district) || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {cleanVal(row.beneficiary_name) || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {cleanVal(row.beneficiary_contact) || DASH}
                      </td>
                      <td className="ax-table__td">
                        {capacity ? (
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: 4,
                              background: '#f1f5f9',
                              fontWeight: 700,
                              fontSize: 12,
                              color: '#334155',
                            }}
                          >
                            {capacity} kW
                          </span>
                        ) : (
                          DASH
                        )}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#2563eb' }}>
                        {woNo}
                      </td>
                      <td className="ax-table__td">{woDate}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{invNo}</td>
                      <td className="ax-table__td">{invDate}</td>
                      <td className="ax-table__td">{firm}</td>
                      <td className="ax-table__td">{contractor}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{contractorNo}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center', fontFamily: 'monospace' }}>
                        {monthYear}
                      </td>
                      <td className="ax-table__td">{fmtOngridDate(row.amc_date)}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {lat || DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {lng ? (
                          hasGps ? (
                            <a
                              href={`https://www.google.com/maps?q=${lat},${lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                color: '#2563eb',
                                textDecoration: 'none',
                                fontWeight: 600,
                              }}
                              title={`GPS: ${lat}, ${lng} (Click to open map)`}
                            >
                              <span>{lng}</span>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </a>
                          ) : (
                            lng
                          )
                        ) : (
                          DASH
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image1 || row.amc_image_1, 'AMC Photo 1', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image2 || row.amc_image_2, 'AMC Photo 2', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image3 || row.amc_image_3, 'AMC Photo 3', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image4 || row.amc_image_4, 'AMC Photo 4', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, whiteSpace: 'normal', fontSize: 11.5, lineHeight: 1.35 }}>
                        {remarks}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {vendorName}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                          {amcStatusLabel}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {verifyStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Approved
                          </span>
                        ) : verifyStatus === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Rejected
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Pending
                          </span>
                        )}
                      </td>

                      {activeTab === 'approved_rejected' && (
                        <>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            {row.verify_by ?? DASH}
                          </td>
                          <td className="ax-table__td">
                            {fmtOngridDate(row.verify_date)}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 180, whiteSpace: 'normal', fontSize: 11.5, color: row.verify_remarks ? '#b45309' : undefined }}>
                            {cleanVal(row.verify_remarks) || DASH}
                          </td>
                        </>
                      )}

                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedSiteForDetails(row)}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              padding: '4px 8px',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                            title="View full site details"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          {activeTab === 'pending' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSiteForAction(row);
                                setActionStatus(row.verify_status === 2 ? '2' : '1');
                                setActionRemarks(row.verify_remarks || '');
                              }}
                              className="ax-btn ax-btn--primary ax-btn--sm"
                              style={{
                                padding: '4px 10px',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Verify
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Left Aligned Pagination in Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── Comprehensive Site Details Modal ── */}
      <Modal
        open={Boolean(selectedSiteForDetails)}
        onClose={() => setSelectedSiteForDetails(null)}
        title="UP Ongrid Solar AMC Site Details"
        subtitle={
          selectedSiteForDetails
            ? `Report ID: ${selectedSiteForDetails.id} · Beneficiary: ${selectedSiteForDetails.beneficiary_name || DASH} · District: ${selectedSiteForDetails.district || DASH}`
            : ''
        }
        maxWidth={920}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedSiteForDetails && activeTab === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    const site = selectedSiteForDetails;
                    setSelectedSiteForDetails(null);
                    setSelectedSiteForAction(site);
                    setActionStatus(site.verify_status === 2 ? '2' : '1');
                    setActionRemarks(site.verify_remarks || '');
                  }}
                  className="ax-btn ax-btn--primary"
                  style={{
                    padding: '6px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  Verify This Ongrid Site
                </button>
              )}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedSiteForDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Top Status & Overview Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12 }}>
                <span>
                  Beneficiary: <strong>{cleanVal(selectedSiteForDetails.beneficiary_name) || DASH}</strong>
                </span>
                <span>
                  Capacity: <strong>{getPlantCapacity(selectedSiteForDetails) ? `${getPlantCapacity(selectedSiteForDetails)} kW` : DASH}</strong>
                </span>
                <span>
                  AMC Type: <strong>{getAmcTypeLabel(selectedSiteForDetails)}</strong>
                </span>
                <span>
                  AMC Date: <strong>{fmtOngridDate(selectedSiteForDetails.amc_date)}</strong>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                  AMC: {getAmcStatusLabel(selectedSiteForDetails)}
                </span>
                {Number(selectedSiteForDetails.verify_status) === 1 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Approved
                  </span>
                ) : Number(selectedSiteForDetails.verify_status) === 2 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Rejected
                  </span>
                ) : (
                  <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Pending Review
                  </span>
                )}
              </div>
            </div>

            {/* Grid 1: Beneficiary & Plant Details */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Beneficiary &amp; Location Details
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '125px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>Beneficiary Name:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{cleanVal(selectedSiteForDetails.beneficiary_name) || DASH}</span>

                  <span style={{ color: '#64748b' }}>Contact Number:</span>
                  <span style={{ fontFamily: 'monospace', color: '#0284c7' }}>{cleanVal(selectedSiteForDetails.beneficiary_contact) || DASH}</span>

                  <span style={{ color: '#64748b' }}>State / District:</span>
                  <span style={{ fontWeight: 600 }}>
                    {(cleanVal(selectedSiteForDetails.state) || 'UP').toUpperCase()} / {selectedSiteForDetails.district || DASH}
                  </span>

                  <span style={{ color: '#64748b' }}>Site ID:</span>
                  <span style={{ fontFamily: 'monospace' }}>{selectedSiteForDetails.site_id ?? DASH}</span>

                  <span style={{ color: '#64748b' }}>Assigned Vendor:</span>
                  <span style={{ fontWeight: 600 }}>{getVendorName(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>GPS Coords:</span>
                  <div>
                    {cleanVal(selectedSiteForDetails.latitude) && cleanVal(selectedSiteForDetails.longitude) && selectedSiteForDetails.latitude !== '0.0' ? (
                      <a
                        href={`https://www.google.com/maps?q=${selectedSiteForDetails.latitude},${selectedSiteForDetails.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        {selectedSiteForDetails.latitude}, {selectedSiteForDetails.longitude} ↗
                      </a>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Not Recorded</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Ongrid Work Order, Invoice &amp; Firm
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '125px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>Plant Capacity:</span>
                  <span style={{ fontWeight: 700 }}>
                    {getPlantCapacity(selectedSiteForDetails) ? `${getPlantCapacity(selectedSiteForDetails)} kW` : DASH}
                  </span>

                  <span style={{ color: '#64748b' }}>Work Order No.:</span>
                  <span style={{ fontFamily: 'monospace', color: '#2563eb' }}>{getWorkOrderNo(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Work Order Date:</span>
                  <span>{getWorkOrderDate(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Invoice No. / Date:</span>
                  <span>
                    {getInvoiceNo(selectedSiteForDetails)} · {getInvoiceDate(selectedSiteForDetails)}
                  </span>

                  <span style={{ color: '#64748b' }}>Firm:</span>
                  <span style={{ fontWeight: 600 }}>{getFirmName(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Contractor:</span>
                  <span>
                    {getContractorName(selectedSiteForDetails)}
                    {getContractorNumber(selectedSiteForDetails) !== DASH ? ` (${getContractorNumber(selectedSiteForDetails)})` : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Grid 2: Schedule & Period */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                AMC Schedule &amp; Reporting Period
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, fontSize: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Report Month-Year</div>
                  <div style={{ fontWeight: 700 }}>{getMonthYear(selectedSiteForDetails)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>AMC Date</div>
                  <div style={{ fontWeight: 600 }}>{fmtOngridDate(selectedSiteForDetails.amc_date)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>AMC Type</div>
                  <div style={{ fontWeight: 600 }}>{getAmcTypeLabel(selectedSiteForDetails)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>AMC Status</div>
                  <div style={{ fontWeight: 600 }}>{getAmcStatusLabel(selectedSiteForDetails)}</div>
                </div>
              </div>
            </div>

            {/* Grid 3: Photographic Evidence */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                Photographic Proof of Service
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                {getImageSlots(selectedSiteForDetails).map((slot, slotIdx) => {
                  const clean = cleanVal(slot.raw);
                  const candidates = clean ? getUpAmcMediaCandidates(clean, 'ongrid') : [];
                  const url = candidates[0] || (clean ? resolveUpAmcMediaUrl(clean, 'ongrid') : '');
                  return (
                    <div key={slotIdx} style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        {slot.label}
                      </div>
                      {clean && url ? (
                        <div style={{ padding: 10, background: '#f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                          <MediaFileThumbnail
                            url={url}
                            candidates={candidates}
                            alt={`${selectedSiteForDetails.id} ${slot.label}`}
                            onClick={(u, t, cands) => setLightbox({ url: u, title: t, candidates: cands })}
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => setLightbox({ url, title: slot.label, candidates })}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => downloadUpAmcMediaFile(url, `ongrid_amc_${selectedSiteForDetails.id}_photo${slotIdx + 1}`)}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                            >
                              Download
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: 26, color: '#94a3b8', fontSize: 12 }}>No Image Available</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grid 4: Remarks & Audit Log */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Remarks &amp; Audit Log
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 8, fontSize: 12 }}>
                <span style={{ color: '#64748b' }}>Vendor Remarks:</span>
                <span style={{ color: '#0f172a' }}>{getVendorRemarks(selectedSiteForDetails)}</span>

                <span style={{ color: '#64748b' }}>QA Verified By:</span>
                <span>{selectedSiteForDetails.verify_by ?? DASH}</span>

                <span style={{ color: '#64748b' }}>QA Verified Date:</span>
                <span>{fmtOngridDate(selectedSiteForDetails.verify_date)}</span>

                <span style={{ color: '#64748b' }}>QA Review Remarks:</span>
                <span style={{ fontWeight: 600, color: selectedSiteForDetails.verify_remarks ? '#b45309' : '#64748b' }}>
                  {cleanVal(selectedSiteForDetails.verify_remarks) || DASH}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Action Popup Modal: Verify Status ── */}
      <Modal
        open={Boolean(selectedSiteForAction)}
        onClose={() => {
          if (!submittingAction) setSelectedSiteForAction(null);
        }}
        title="Verify Ongrid AMC Site"
        subtitle={
          selectedSiteForAction
            ? `Beneficiary: ${selectedSiteForAction.beneficiary_name || DASH} · District: ${selectedSiteForAction.district || DASH} · ID: ${selectedSiteForAction.id}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForAction(null)}
              disabled={submittingAction}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleActionSubmit}
              disabled={submittingAction}
              style={{ padding: '6px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Submit Status
            </button>
          </>
        }
      >
        <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={actionStatus}
              onChange={(e) => setActionStatus(e.target.value)}
              required
              className="ax-select"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Approved</option>
              <option value="2">Rejected</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Remarks
            </label>
            <textarea
              rows={3}
              value={actionRemarks}
              onChange={(e) => setActionRemarks(e.target.value)}
              placeholder="Enter audit remarks or rejection reasons..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Shared Multi-Candidate Lightbox Modal ── */}
      <MediaLightbox
        url={lightbox?.url || null}
        title={lightbox?.title}
        candidates={lightbox?.candidates}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}

export default UPOngridAMCVerifySite;
