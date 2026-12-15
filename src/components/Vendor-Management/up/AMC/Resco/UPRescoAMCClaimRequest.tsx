<<<<<<< HEAD
﻿import { useEffect, useMemo, useState, useCallback } from 'react';
=======
import { useEffect, useMemo, useState, useCallback } from 'react';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
  upRescoAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  extractAmcLinkedSites,
  downloadUpAmcMediaFile,
  type UpRescoAmcClaimRecord,
  type UpVendorItem,
} from '../../up-services';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  actionsRowStyle,
  footerStyle,
  centerCell,
  Modal,
  ClaimRowActionDropdown,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  fmtDate,
  fmtCurrency,
  fmtNum,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Installation/upInstallationShared';

export function UPRescoAMCClaimRequest() {
  const [claims, setClaims] = useState<UpRescoAmcClaimRecord[]>([]);
  const [vendorMap, setVendorMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Verify Claim Modal (#15: id, status: 2|3, remarks: REQUIRED)
  const [actionClaim, setActionClaim] = useState<UpRescoAmcClaimRecord | null>(null);
  const [claimStatus, setClaimStatus] = useState<'2' | '3'>('2');
  const [claimRemarks, setClaimRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | number | null>(null);

  const handleDownloadClaimPdf = async (claimId: number | string) => {
    if (!claimId) return;
    setDownloadingId(claimId);
    setErrorMsg('');
    try {
      const res = await upRescoAmcAdminService.downloadClaimPdf(claimId);
      if (!res.success) setErrorMsg(res.message || 'Failed to download claim PDF.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to download claim PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  // Sites Modal & Lightbox
  const [sitesClaim, setSitesClaim] = useState<UpRescoAmcClaimRecord | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  const resolveVendorName = useCallback(
    (c: UpRescoAmcClaimRecord): string => {
      if (c.vendor_name) return c.vendor_name;
      if (c.vendors?.name) return c.vendors.name;
      if (c.vendor_id !== undefined && c.vendor_id !== null && c.vendor_id !== '') {
        const mapped = vendorMap[String(c.vendor_id)];
        if (mapped) return mapped;
        return `Vendor ${c.vendor_id}`;
      }
      return DASH;
    },
    [vendorMap]
  );

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [claimRes, assignRes] = await Promise.allSettled([
        upRescoAmcAdminService.getViewClaim(),
        upRescoAmcAdminService.getAssignData(),
      ]);

      if (assignRes.status === 'fulfilled' && assignRes.value?.vendors) {
        const vMap: Record<string, string> = {};
        assignRes.value.vendors.forEach((v: UpVendorItem) => {
          if (v?.id != null && v?.name) vMap[String(v.id)] = v.name;
          if (v?.vendor_id != null && v?.name) vMap[String(v.vendor_id)] = v.name;
        });
        setVendorMap(vMap);
      }

      if (claimRes.status === 'fulfilled') {
        setClaims(claimRes.value || []);
      } else {
        throw claimRes.reason;
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to fetch UP Resco AMC claims.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const handleVerifyClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionClaim) return;
    if (!claimRemarks.trim()) {
      return setErrorMsg('Verification remarks are required to approve or reject a claim.');
    }
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await upRescoAmcAdminService.updateClaimStatus(
        actionClaim.id,
        Number(claimStatus) as 2 | 3,
        claimRemarks.trim()
      );
      setSuccessMsg(res.message || 'Claim status updated successfully.');
      setActionClaim(null);
      setClaimRemarks('');
      fetchClaims();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update claim status.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredClaims = useMemo(() => {
    let list = claims;
    if (statusFilter !== 'all') {
      list = list.filter((c) => String(c.claim_status) === statusFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => {
      const vendor = resolveVendorName(c).toLowerCase();
      const linked = extractAmcLinkedSites(c as Record<string, unknown>);
      const siteNames = [
        ...linked.map((s) => `${s.site_name || ''} ${s.district || ''} ${s.id || ''}`),
        String(c.sites || ''),
      ].join(' ').toLowerCase();
      const hay = [
        c.id,
        c.date,
        c.amount,
        c.remarks,
        c.verify_remarks,
        c.approved_remarks,
        vendor,
        siteNames,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [claims, searchQuery, statusFilter, resolveVendorName]);

<<<<<<< HEAD
  const pagination = usePagination(filteredClaims, { initialPageSize: 100 });
=======
  const pagination = usePagination(filteredClaims, { initialPageSize: 50 });
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

  const exportCols = useMemo<ExportColumn<UpRescoAmcClaimRecord>[]>(
    () => [
      { header: 'S.No.', accessor: ((_r: UpRescoAmcClaimRecord, idx?: number) => (idx !== undefined ? idx + 1 : '')) as any },
      { header: 'Date', accessor: (r) => fmtDate(r.date || r.created_at) },
      { header: 'Vendor', accessor: (r) => resolveVendorName(r) },
      {
        header: 'Sites',
        accessor: (r) => {
          const linked = extractAmcLinkedSites(r as Record<string, unknown>);
          if (linked.length > 0) {
            return linked.map((s) => s.site_name || s.f_farmer_name || `${s.id}`).join(', ');
          }
          if (r.sites) return String(r.sites);
          return DASH;
        },
      },
      {
        header: 'Invoice Document',
        accessor: (r) => (r.file || r.invoice ? resolveUpAmcMediaUrl(r.file || r.invoice, 'resco') : DASH),
      },
      { header: 'Amount', accessor: (r) => fmtCurrency(r.amount) },
      { header: 'Remarks', accessor: (r) => r.remarks || DASH },
      { header: 'Verify Remarks', accessor: (r) => r.verify_remarks || r.approved_remarks || DASH },
      {
        header: 'Status',
        accessor: (r) =>
          Number(r.claim_status) === 2 ? 'Approved' : Number(r.claim_status) === 3 ? 'Rejected' : 'Pending',
      },
    ],
    [resolveVendorName]
  );

  const pendingCount = claims.filter((c) => Number(c.claim_status) === 1).length;
  const approvedCount = claims.filter((c) => Number(c.claim_status) === 2).length;
  const rejectedCount = claims.filter((c) => Number(c.claim_status) === 3).length;
  const totalAmount = claims.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const stamp = new Date().toISOString().slice(0, 10);

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Resco AMC Claim"
        subtitle="Review vendor AMC claims, linked rooftop solar sites, and approve or reject payment claims"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Resco AMC', href: '/vendor-management/up/resco/amc/view-assign-site' },
          { label: 'Claim Request' },
        ]}
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <div className="asw-cards-row">
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /></svg>}
          tone="accent"
          label="Total Claims"
          value={fmtNum(claims.length)}
          sub={`Total Value: ${fmtCurrency(totalAmount)}`}
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
          tone="amber"
          label="Pending Review"
          value={fmtNum(pendingCount)}
          sub="Awaiting approval"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Approved Claims"
          value={fmtNum(approvedCount)}
          sub="Ready for disbursement"
        />
        <KpiCard
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>}
          tone="violet"
          label="Rejected Claims"
          value={fmtNum(rejectedCount)}
          sub="Sent back to vendor"
        />
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Resco AMC Claim Requests</h2>
            <p className="ax-card__subtitle">Showing {filteredClaims.length} claim request(s)</p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                className="ax-input ax-input--sm"
                style={{ width: 135, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  pagination.setPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="1">Pending (1)</option>
                <option value="2">Approved (2)</option>
                <option value="3">Rejected (3)</option>
              </select>
              <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search vendor, site, amount..." size="sm" />
              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredClaims, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredClaims, exportCols, `UP_Resco_AMC_Claims_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredClaims, exportCols, `UP_Resco_AMC_Claims_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredClaims, exportCols, 'View Resco AMC Claim')}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1100 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">S.No.</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">Sites</th>
                <th className="ax-table__th">Invoice</th>
                <th className="ax-table__th">Amount</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">Verify Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading Resco AMC claims...
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={10} style={centerCell}>
                    <TableEmptyState title="No data available in table" description="No UP Resco AMC claims found." />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row, idx) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const siteList = extractAmcLinkedSites(row as Record<string, unknown>);
                  const siteCount = siteList.length > 0 ? siteList.length : (row.sites ? Number(row.sites) || 1 : 0);
                  const firstSiteSummary =
                    siteList[0]?.site_name || siteList[0]?.f_farmer_name || (siteList[0]?.id ? `${siteList[0].id}` : '');
                  const st = Number(row.claim_status ?? 1);
                  const rawFile = row.file || row.invoice;
                  const fileCandidates = rawFile ? getUpAmcMediaCandidates(rawFile, 'resco') : [];
                  const fileUrl = fileCandidates[0] || (rawFile ? resolveUpAmcMediaUrl(rawFile, 'resco') : null);

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">{fmtDate(row.date || row.created_at)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {resolveVendorName(row)}
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          onClick={() => setSitesClaim(row)}
                          title={firstSiteSummary || 'Click to view linked sites'}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)',
                            color: '#2563eb',
                            border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6,
                            padding: '2px 8px',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <span>{siteCount} Site{siteCount === 1 ? '' : 's'}</span>
                          {firstSiteSummary && (
                            <span style={{ fontWeight: 500, color: '#475569', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              • {firstSiteSummary}
                            </span>
                          )}
                          <span>↗</span>
                        </button>
                      </td>
                      <td className="ax-table__td">
                        {fileUrl ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <MediaFileThumbnail
                              url={fileUrl}
                              alt={`Claim ${row.id} Invoice`}
                              onClick={(url, title) => setLightbox({ url, title })}
                            />
                            <button
                              type="button"
                              onClick={() => downloadUpAmcMediaFile(fileUrl, `resco_claim_${row.id}_invoice`)}
                              title="Download Invoice"
                              style={{
                                padding: '4px 8px',
                                fontSize: 11,
                                fontWeight: 600,
                                borderRadius: 6,
                                border: '1px solid #cbd5e1',
                                background: '#ffffff',
                                color: '#2563eb',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                              Download
                            </button>
                          </div>
                        ) : (
                          DASH
                        )}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#0f172a' }}>
                        {fmtCurrency(row.amount)}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.remarks || DASH}
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {row.verify_remarks || row.approved_remarks || DASH}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {st === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : st === 3 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <ClaimRowActionDropdown
                          onDownloadPdf={() => handleDownloadClaimPdf(row.id)}
                          downloadingPdf={downloadingId !== null && String(downloadingId) === String(row.id)}
                          onVerify={
                            st === 1
                              ? () => {
                                  setActionClaim(row);
                                  setClaimStatus('2');
                                  setClaimRemarks(row.verify_remarks || row.approved_remarks || '');
                                }
                              : undefined
                          }
                        />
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

      {/* Verify Claim Modal */}
      <Modal
        open={Boolean(actionClaim)}
        onClose={() => setActionClaim(null)}
        title="Verify Resco AMC Claim Request"
        subtitle={actionClaim ? `Claim ${actionClaim.id} • Amount: ${fmtCurrency(actionClaim.amount)} • Vendor: ${actionClaim.vendor_name || actionClaim.vendors?.name || DASH}` : ''}
        maxWidth={480}
      >
        <form onSubmit={handleVerifyClaim} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
              Claim Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              className="ax-input"
              value={claimStatus}
              onChange={(e) => setClaimStatus(e.target.value as '2' | '3')}
              style={{ width: '100%' }}
              required
            >
              <option value="2">Approve (2)</option>
              <option value="3">Reject (3)</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
              Verify Remarks <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              className="ax-input"
              rows={3}
              value={claimRemarks}
              onChange={(e) => setClaimRemarks(e.target.value)}
              placeholder="Required: Enter approval or rejection reason..."
              style={{ width: '100%', padding: 10 }}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setActionClaim(null)}>
              Cancel
            </button>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Claim Decision'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Linked Sites Modal */}
      <Modal
        open={Boolean(sitesClaim)}
        onClose={() => setSitesClaim(null)}
        title={`Sites in Claim ${sitesClaim?.id}`}
        subtitle={`Vendor: ${sitesClaim ? resolveVendorName(sitesClaim) : DASH} • Amount: ${fmtCurrency(sitesClaim?.amount)} • Date: ${fmtDate(sitesClaim?.date || sitesClaim?.created_at)}`}
        maxWidth={680}
        footer={
          <button type="button" className="ax-btn ax-btn--primary" onClick={() => setSitesClaim(null)}>
            Close
          </button>
        }
      >
        {(() => {
          const linked = sitesClaim ? extractAmcLinkedSites(sitesClaim as Record<string, unknown>) : [];
          return (
            <table className="ax-table" style={{ width: '100%', fontSize: 12.5 }}>
              <thead>
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Site ID</th>
                  <th className="ax-table__th">Site / Building Name</th>
                  <th className="ax-table__th">District</th>
                  <th className="ax-table__th">Month</th>
                  <th className="ax-table__th">Year</th>
                </tr>
              </thead>
              <tbody>
                {linked.length > 0 ? (
                  linked.map((s, i) => (
                    <tr key={`${s.id || i}`}>
                      <td className="ax-table__td">{i + 1}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {s.id ? `${s.id}` : DASH}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {s.site_name || s.f_farmer_name || DASH}
                      </td>
                      <td className="ax-table__td">{s.district || DASH}</td>
                      <td className="ax-table__td">{s.report_month || DASH}</td>
                      <td className="ax-table__td">{s.report_year || DASH}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 18, color: '#64748b' }}>
                      No individual site items listed for this claim.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          );
        })()}
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default UPRescoAMCClaimRequest;
