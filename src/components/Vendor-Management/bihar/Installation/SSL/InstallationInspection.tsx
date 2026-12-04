import { useState, useMemo, useEffect, useCallback } from 'react';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { biharAdminService, resolveBiharMediaUrl } from '../../bihar-services/biharAdminService';

export interface BiharSSLInstInspectionItem {
  id: number;
  vendor_name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  date: string;
  no_of_lights: number;
  amount: string;
  inspection_remark: string;
  file: string;
  inspection_status: string;
  verify_status: string;
  verify_remarks: string;
  payment_date: string;
  payment_by: string;
  payment_remark: string;
  payment_status: string;
}

export function BiharSSLInstallationInspectionRequest() {
  const [items, setItems] = useState<BiharSSLInstInspectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Action / Verification Modal
  const [actionItem, setActionItem] = useState<BiharSSLInstInspectionItem | null>(null);
  const [verifyStatusChoice, setVerifyStatusChoice] = useState<'1' | '2'>('1');
  const [verifyRemarkInput, setVerifyRemarkInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await biharAdminService.getViewSslInspectionRequests();
      const rawList = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.inspections)
        ? res.inspections
        : Array.isArray(res?.requests)
        ? res.requests
        : [];

      const mapped: BiharSSLInstInspectionItem[] = rawList.map((item: any, idx: number) => ({
        id: item.id ?? idx + 1,
        vendor_name: item.vendor_name || item.vendor || item.agency_name || 'â€”',
        state: item.state || 'Bihar',
        district: item.district || 'â€”',
        block: item.block || 'â€”',
        panchayat: item.panchayat || 'â€”',
        date: item.date || item.created_at || item.inspection_date || 'â€”',
        no_of_lights: Number(item.no_of_lights || item.lights_count || item.site_count || 0),
        amount: item.amount || item.claim_amount || 'â€”',
        inspection_remark: item.inspection_remark || item.remarks || item.remark || 'â€”',
        file: item.file || item.invoice || '',
        inspection_status:
          item.inspection_status ||
          (item.status === 1 ? 'Approved' : item.status === 2 ? 'Rejected' : 'Pending'),
        verify_status:
          item.verify_status ||
          (item.status === 1 ? 'Complete' : 'Pending'),
        verify_remarks: item.verify_remarks || item.verify_remark || 'â€”',
        payment_date: item.payment_date || item.pay_date || 'â€”',
        payment_by: item.payment_by || 'â€”',
        payment_remark: item.payment_remark || item.pay_remarks || 'â€”',
        payment_status: item.payment_status || (item.pay_status === 2 ? 'Complete' : item.pay_status === 1 ? 'Partially' : 'Pending'),
      }));

      setItems(mapped);
    } catch (err: any) {
      console.error('Failed to load Bihar SSL installation inspection requests:', err);
      setError(err?.message || 'Failed to load installation inspection data from server.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionItem) return;
    try {
      setSubmitting(true);
      await biharAdminService.updateSslInspectionStatus({
        id: actionItem.id,
        status: verifyStatusChoice,
        verify_remark: verifyRemarkInput,
      });
      setActionSuccessMsg(`Installation inspection for ${actionItem.vendor_name} updated successfully!`);
      setActionItem(null);
      setVerifyRemarkInput('');
      await loadData();
      setTimeout(() => setActionSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(`Failed to update status: ${err?.message || 'Server error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // KPIs
  const totalRequests = items.length;
  const completeCount = useMemo(
    () =>
      items.filter(
        (i) =>
          i.verify_status.toLowerCase().includes('complete') ||
          i.verify_status.toLowerCase().includes('approved') ||
          i.inspection_status.toLowerCase().includes('approved')
      ).length,
    [items]
  );
  const pendingCount = useMemo(
    () =>
      items.filter(
        (i) =>
          i.verify_status.toLowerCase().includes('pending') ||
          i.inspection_status.toLowerCase().includes('pending')
      ).length,
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) =>
      [
        r.vendor_name,
        r.state,
        r.district,
        r.block,
        r.panchayat,
        r.date,
        r.amount,
        r.inspection_remark,
        r.inspection_status,
        r.verify_status,
        r.verify_remarks,
        r.payment_status,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [items, search]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  const exportCols: ExportColumn<BiharSSLInstInspectionItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Block', accessor: (r) => r.block },
      { header: 'Panchayat', accessor: (r) => r.panchayat },
      { header: 'Date', accessor: (r) => r.date },
      { header: 'No of Lights', accessor: (r) => r.no_of_lights },
      { header: 'Amount', accessor: (r) => r.amount },
      { header: 'Inspection Status', accessor: (r) => r.inspection_status },
      { header: 'Verify Status', accessor: (r) => r.verify_status },
    ],
    []
  );

  return (
    <div className="solar-erp-page" style={{ maxWidth: '100%', margin: '0 auto', paddingBottom: 40 }}>
      {/* Page Head */}
      <PageHead
        title="View Bihar SSL Installation Inspection"
        subtitle="Manage assigned vendor work orders, view farmer allocations, and authorize dispatches"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: 'View Bihar SSL Installation Inspection' },
        ]}
      />

      {/* Success Banner */}
      {actionSuccessMsg && (
        <div style={{ padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', borderRadius: 8, marginBottom: 16, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>âœ“</span>
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, marginBottom: 16, fontSize: 13.5 }}>
          âœ• {error}
        </div>
      )}

      {/* â”€â”€ Top 3 KPI Metric Cards â”€â”€ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16, marginBottom: 20 }}>
        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Installation Inspection Request</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
            {loading ? 'â€”' : totalRequests}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b' }}>Inspection requests</div>
        </div>

        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#047857', textTransform: 'uppercase' }}>Verify Status</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', margin: '4px 0' }}>
            {loading ? 'â€”' : completeCount}
          </div>
          <div style={{ fontSize: 11.5, color: '#047857', fontWeight: 600 }}>Complete</div>
        </div>

        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#b45309', textTransform: 'uppercase' }}>Verify Status</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', margin: '4px 0' }}>
            {loading ? 'â€”' : pendingCount}
          </div>
          <div style={{ fontSize: 11.5, color: '#b45309', fontWeight: 600 }}>Pending</div>
        </div>
      </div>

      {/* â”€â”€ Table Card â”€â”€ */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 className="ax-card__title" style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              View Bihar SSL Installation Inspection
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '12.5px', color: '#64748b', margin: '4px 0 0' }}>
              Showing {filtered.length} of {items.length} inspection calls
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search vendor, district..."
              size="sm"
              ariaLabel="Search inspections"
            />
            <TableExportToolbar
              onCopy={() => copyTableDataToClipboard(filtered, exportCols)}
              onExportCSV={() => exportDataToCSV('Bihar_SSL_Installation_Inspections', filtered, exportCols)}
              onExportExcel={() => exportDataToExcel('Bihar_SSL_Installation_Inspections', filtered, exportCols)}
              onExportPDF={() => printTableData('View Bihar SSL Installation Inspection', filtered, exportCols)}
            />
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', width: '100%', fontSize: 12.5 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Panchayat</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>No of Lights</th>
                <th className="ax-table__th">Amount</th>
                <th className="ax-table__th">Inspection Remark</th>
                <th className="ax-table__th">File</th>
                <th className="ax-table__th">Inspection Status</th>
                <th className="ax-table__th">Verify Status</th>
                <th className="ax-table__th">Verify Remarks</th>
                <th className="ax-table__th">Payment Date</th>
                <th className="ax-table__th">Payment By</th>
                <th className="ax-table__th">Payment Remark</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Payment Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={19} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                      <span>Loading installation inspection requests from API...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={19} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No inspection records found"
                      message={search ? 'No inspection records match your search criteria.' : 'No installation inspection requests received from server.'}
                      onClear={search ? () => setSearch('') : undefined}
                      clearLabel="Clear search"
                    />
                  </td>
                </tr>
              ) : (
                (pagination.paged ?? []).map((r, idx) => {
                  const srNo = (pagination.page - 1) * pagination.pageSize + idx + 1;
                  return (
                    <tr key={r.id} className="ax-table__row">
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.vendor_name}</td>
                      <td className="ax-table__td">{r.state}</td>
                      <td className="ax-table__td">{r.district}</td>
                      <td className="ax-table__td">{r.block}</td>
                      <td className="ax-table__td">{r.panchayat}</td>
                      <td className="ax-table__td ax-num">{r.date}</td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontWeight: 700 }}>
                          {r.no_of_lights}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#047857' }}>{r.amount}</td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.inspection_remark}</td>
                      <td className="ax-table__td">
                        {r.file ? (
                          <a
                            href={resolveBiharMediaUrl(r.file)}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <span>ðŸ“Ž</span>
                            <span>{r.file.split('/').pop()}</span>
                          </a>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>â€”</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.inspection_status.toLowerCase().includes('approv') ? 'ax-badge--success' : r.inspection_status.toLowerCase().includes('reject') ? 'ax-badge--danger' : 'ax-badge--warning'}`}>
                          {r.inspection_status}
                        </span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.verify_status.toLowerCase().includes('complete') || r.verify_status.toLowerCase().includes('approv') ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                          {r.verify_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.verify_remarks}</td>
                      <td className="ax-table__td ax-num">{r.payment_date}</td>
                      <td className="ax-table__td">{r.payment_by}</td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.payment_remark}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className={`ax-badge ax-badge--soft ${r.payment_status.toLowerCase().includes('comp') ? 'ax-badge--success' : r.payment_status.toLowerCase().includes('part') ? 'ax-badge--info' : 'ax-badge--warning'}`}>
                          {r.payment_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setActionItem(r);
                            setVerifyStatusChoice('1');
                            setVerifyRemarkInput('');
                          }}
                          className="ax-btn ax-btn--secondary ax-btn--sm"
                          style={{ height: 28, padding: '0 10px', fontSize: 12, fontWeight: 600 }}
                        >
                          Verify
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            pageSize={pagination.pageSize}
            totalItems={filtered.length}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
          />
        </div>
      </section>

      {/* Action / Verification Modal */}
      {actionItem && (
        <div
          className="ax-modal ax-modal--centered"
          role="dialog"
          aria-modal="true"
          style={{ position: 'fixed', inset: 0, zIndex: 9999 }}
        >
          <div className="ax-modal__backdrop" onClick={() => !submitting && setActionItem(null)} />
          <div className="ax-modal__dialog" style={{ maxWidth: 520 }}>
            <div className="ax-modal__header">
              <div>
                <h3 className="ax-modal__title" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  Verify Installation Inspection
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
                  Vendor: {actionItem.vendor_name} Â· {actionItem.district} ({actionItem.no_of_lights} Lights)
                </p>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setActionItem(null)}
                disabled={submitting}
                aria-label="Close dialog"
              >
                âœ•
              </button>
            </div>

            <form onSubmit={handleVerifySubmit}>
              <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
                    Verification Status <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    value={verifyStatusChoice}
                    onChange={(e) => setVerifyStatusChoice(e.target.value as '1' | '2')}
                    required
                    className="ax-select"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                  >
                    <option value="1">Approved / Complete</option>
                    <option value="2">Rejected</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
                    Verification Remarks
                  </label>
                  <textarea
                    className="ax-textarea"
                    rows={3}
                    value={verifyRemarkInput}
                    onChange={(e) => setVerifyRemarkInput(e.target.value)}
                    placeholder="Enter remarks for installation inspection..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                  />
                </div>
              </div>

              <div className="ax-modal__footer">
                <button
                  type="button"
                  onClick={() => setActionItem(null)}
                  className="ax-btn ax-btn--secondary"
                  disabled={submitting}
                  style={{
                    padding: '8px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    borderRadius: 10,
                    background: '#ffffff',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ax-btn ax-btn--primary"
                  disabled={submitting}
                  style={{
                    padding: '8px 20px',
                    fontSize: 13,
                    fontWeight: 700,
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: '#2563eb',
                    borderColor: '#2563eb',
                    color: '#ffffff',
                    boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  {submitting && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
                  {submitting ? 'Saving...' : 'Save Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
