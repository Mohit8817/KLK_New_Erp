import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  usePagination,
  type ExportColumn,
} from '../../../../../common';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaCandidates } from '../../../shared/mainPortalService';
import {
  DASH,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  Modal,
  StatusFeedbackBanners,
  TABLE_PAGE_CSS,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
  fmtCurrency,
  fmtDate,
  fmtNum,
  footerStyle,
  parseStringArray,
} from '../../../shared/mainPortalUi';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';

const todayIso = () => new Date().toISOString().slice(0, 10);

function getVerifyMeta(status: unknown): { label: string; tone: string; code: number } {
  const s = Number(status);
  if (s === 1) return { label: 'Approved', tone: 'ax-badge--success', code: 1 };
  if (s === 2) return { label: 'Rejected', tone: 'ax-badge--danger', code: 2 };
  return { label: 'Pending', tone: 'ax-badge--warning', code: 0 };
}

function getPayMeta(status: unknown): { label: string; tone: string; code: number } {
  const s = Number(status);
  if (s === 2) return { label: 'Paid', tone: 'ax-badge--success', code: 2 };
  if (s === 1) return { label: 'Partial Paid', tone: 'ax-badge--warning', code: 1 };
  return { label: 'Unpaid', tone: 'ax-badge--neutral', code: 0 };
}

const KPI_DOC_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const KPI_CHECK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const KPI_AMOUNT_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const KPI_CLOCK_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default function UpRescoViewBillDetails() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';

  const [loading, setLoading] = useState(true);
  const [resco, setResco] = useState<MainPortalRecord | null>(null);
  const [bills, setBills] = useState<MainPortalRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [search, setSearch] = useState('');
  const [verifyTab, setVerifyTab] = useState<'all' | '1' | '0' | '2'>('all');

  const [readingsModalBill, setReadingsModalBill] = useState<MainPortalRecord | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string; candidates?: string[] } | null>(null);

  // Payment Modal State (API #26: POST /up/resco/bill-payment)
  const [paymentBill, setPaymentBill] = useState<MainPortalRecord | null>(null);
  const [payDate, setPayDate] = useState(todayIso());
  const [payAmount, setPayAmount] = useState('');
  const [paying, setPaying] = useState(false);

  const loadBills = useCallback(async () => {
    if (!siteId) {
      setLoading(false);
      setErrorMsg('No UP Resco site ID provided (?id=...).');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchRaw(UP_MAIN_APIS.SRT.RESCO.actions.viewBills(siteId), {
        method: 'GET',
      });
      const data = res?.data ?? res ?? {};
      setResco(data.resco && typeof data.resco === 'object' ? data.resco : null);
      setBills(Array.isArray(data.bills) ? data.bills : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load UP Resco bill details.');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    void loadBills();
  }, [loadBills]);

  const stats = useMemo(() => {
    let approved = 0;
    let totalAmount = 0;
    let totalPaid = 0;
    bills.forEach((b) => {
      if (Number(b.verify_status) === 1) approved++;
      totalAmount += Number(b.bill_amount || 0);
      totalPaid += Number(b.pay_amount || 0);
    });
    return {
      totalBills: bills.length,
      approved,
      pendingOrRejected: bills.length - approved,
      totalAmount,
      totalPaid,
      balance: Math.max(0, totalAmount - totalPaid),
    };
  }, [bills]);

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((b) => {
      if (verifyTab !== 'all' && String(Number(b.verify_status ?? 0)) !== verifyTab) return false;
      if (!q) return true;
      return [
        b.bill_no,
        b.invoice_no,
        b.billing_from,
        b.billing_to,
        b.verify_remarks,
        b.site_name,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [bills, search, verifyTab]);

  const pagination = usePagination(filteredBills, { initialPageSize: 25 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, verifyTab]);

  const exportCols = useMemo<ExportColumn<MainPortalRecord>[]>(
    () => [
      { header: 'Sr. No.', accessor: ((_r: MainPortalRecord, i?: number) => String((i ?? 0) + 1)) as any },
      { header: 'Bill / Invoice No.', accessor: (b) => b.bill_no || b.invoice_no || `Bill #${b.id}` },
      { header: 'Billing From', accessor: (b) => fmtDate(b.billing_from) },
      { header: 'Billing To', accessor: (b) => fmtDate(b.billing_to) },
      { header: 'Bill Date', accessor: (b) => fmtDate(b.bill_date) },
      { header: 'Due Date', accessor: (b) => fmtDate(b.due_date) },
      { header: 'Total Reading', accessor: (b) => String(Number(b.reading || 0)) },
      { header: 'Per Unit Price', accessor: (b) => String(Number(b.per_unit_price || 0)) },
      { header: 'Bill Amount', accessor: (b) => String(Number(b.bill_amount || 0)) },
      { header: 'Verify Status', accessor: (b) => getVerifyMeta(b.verify_status).label },
      { header: 'Verify Remarks', accessor: (b) => b.verify_remarks || DASH },
      { header: 'Paid Amount', accessor: (b) => String(Number(b.pay_amount || 0)) },
      { header: 'Pay Date', accessor: (b) => fmtDate(b.pay_date) },
      {
        header: 'Balance',
        accessor: (b) => String(Math.max(0, Number(b.bill_amount || 0) - Number(b.pay_amount || 0))),
      },
      { header: 'Payment Status', accessor: (b) => getPayMeta(b.pay_status).label },
    ],
    []
  );

  const openPaymentModal = (bill: MainPortalRecord) => {
    const balance = Math.max(0, Number(bill.bill_amount || 0) - Number(bill.pay_amount || 0));
    setPaymentBill(bill);
    setPayDate(todayIso());
    setPayAmount(balance > 0 ? balance.toFixed(2) : '');
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentBill?.id) return;
    const balance = Math.max(0, Number(paymentBill.bill_amount || 0) - Number(paymentBill.pay_amount || 0));
    const amt = Number(payAmount);
    if (!payDate) {
      setErrorMsg('Payment Date is required.');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMsg('Payment Amount must be greater than 0.');
      return;
    }
    if (amt > balance + 0.001) {
      setErrorMsg(`Amount cannot exceed balance (${fmtCurrency(balance)}).`);
      return;
    }

    setPaying(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        UP_MAIN_APIS.SRT.RESCO.actions.billPayment,
        {
          id: paymentBill.id,
          pay_date: payDate,
          amount: amt,
        },
        'POST'
      );
      setSuccessMsg(res?.message || 'Bill payment recorded successfully.');
      setPaymentBill(null);
      await loadBills();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to record bill payment.');
    } finally {
      setPaying(false);
    }
  };

  const loggerText = useMemo(() => {
    const arr = parseStringArray(resco?.loger_no);
    return arr.length ? arr.join(', ') : DASH;
  }, [resco?.loger_no]);

  const subtitle = resco
    ? `${resco.site_name || `Site #${siteId}`} — ${resco.district || DASH}, ${resco.state || 'up'}`
    : `Site #${siteId}`;

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
      <style>{`
        .solar-erp-page .asw-cards-row {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        @media (max-width: 992px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 520px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
        }
        .resco-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
          gap: 12px;
        }
        .resco-info-item {
          background: var(--ax-surface-subtle, #f8fafc);
          border: 1px solid var(--ax-border, #e2e8f0);
          border-radius: 10px;
          padding: 10px 12px;
        }
        .resco-info-item__label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--ax-text-muted, #64748b);
          margin-bottom: 3px;
        }
        .resco-info-item__val {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--ax-text-strong, #0f172a);
          word-break: break-word;
        }
      `}</style>

      <PageHead
        title="View Bill Details"
        subtitle={subtitle}
        breadcrumbs={[
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'SRT • Resco', href: '/main-portal/up/srt/resco/view' },
          { label: 'View Bill Details' },
        ]}
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {siteId && (
              <button
                type="button"
                className="ax-btn ax-btn--primary ax-btn--sm"
                onClick={() => navigate(`/main-portal/up/srt/resco/generate-bill?id=${encodeURIComponent(siteId)}`)}
              >
                + Generate Bill
              </button>
            )}
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => navigate('/main-portal/up/srt/resco/view')}
            >
              ← Back to View Data
            </button>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* 1. Summary KPI Row */}
      <div className="asw-cards-row">
        <KpiCard
          icon={KPI_DOC_ICON}
          tone="accent"
          label="Total Bills"
          value={fmtNum(stats.totalBills)}
          sub={`${stats.pendingOrRejected} pending / rejected`}
        />
        <KpiCard
          icon={KPI_CHECK_ICON}
          tone="emerald"
          label="Approved Bills"
          value={fmtNum(stats.approved)}
          sub="Eligible for payment"
        />
        <KpiCard
          icon={KPI_AMOUNT_ICON}
          tone="cyan"
          label="Total Billed Amount"
          value={fmtCurrency(stats.totalAmount)}
          sub="Cumulative invoice value"
        />
        <KpiCard
          icon={KPI_CLOCK_ICON}
          tone="amber"
          label="Paid / Balance"
          value={fmtCurrency(stats.totalPaid)}
          sub={`Balance: ${fmtCurrency(stats.balance)}`}
        />
      </div>

      {/* 2. Site Information Card */}
      {resco && (
        <section className="ax-card ax-col--12" style={{ padding: '18px 20px', marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: '#0f172a' }}>Site Information</h2>
            <span className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill">Site ID: #{resco.id}</span>
          </div>
          <div className="resco-info-grid">
            <div className="resco-info-item"><span className="resco-info-item__label">State / District</span><span className="resco-info-item__val">{resco.state || 'up'} / {resco.district || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Department</span><span className="resco-info-item__val">{resco.dept_name || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Sanction Load / Capacity</span><span className="resco-info-item__val">{resco.sanction_load ?? DASH} / {resco.plant_sc ?? DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Inverter No.</span><span className="resco-info-item__val">{resco.inverter_no || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Solar / Net Meter</span><span className="resco-info-item__val">{resco.solarmeter_no || DASH} / {resco.nm_sm_no || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Logger No.</span><span className="resco-info-item__val">{loggerText}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Contact</span><span className="resco-info-item__val">{resco.contact_person || DASH} ({resco.contact_number || DASH})</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Address</span><span className="resco-info-item__val">{resco.address || DASH}</span></div>
          </div>
        </section>
      )}

      {/* 3. Filter Pills */}
      <div className="asw-bifurcation-row">
        {[
          { key: 'all' as const, label: `All Bills (${bills.length})` },
          { key: '1' as const, label: `Approved (${bills.filter((b) => Number(b.verify_status) === 1).length})` },
          { key: '0' as const, label: `Pending (${bills.filter((b) => Number(b.verify_status ?? 0) === 0).length})` },
          { key: '2' as const, label: `Rejected (${bills.filter((b) => Number(b.verify_status) === 2).length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`asw-pill-btn ${verifyTab === tab.key ? 'active' : ''}`}
            onClick={() => setVerifyTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 4. Month-Wise Bills Table Card */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Months Wise Bill Details</h2>
            <p className="ax-card__subtitle">
              Showing {filteredBills.length} of {bills.length} bill(s) for {resco?.site_name || `Site #${siteId}`}
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, alignItems: 'center' }}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search bill no., period, remarks..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => void copyRowsToClipboard(filteredBills, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredBills, exportCols, `up_resco_bills_${siteId}`)}
                onExportExcel={() => exportRowsExcel(filteredBills, exportCols, `up_resco_bills_${siteId}`)}
                onExportPDF={() => exportRowsPDF(filteredBills, exportCols, `UP Resco Bills — ${resco?.site_name || siteId}`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1380 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ width: 55, textAlign: 'center' }}>Sr. No.</th>
                <th className="ax-table__th">Bill / Invoice No.</th>
                <th className="ax-table__th">Billing Period</th>
                <th className="ax-table__th">Bill Date</th>
                <th className="ax-table__th">Due Date</th>
                <th className="ax-table__th ax-table__th--num">Total Reading</th>
                <th className="ax-table__th ax-table__th--num">Rate</th>
                <th className="ax-table__th ax-table__th--num">Bill Amount</th>
                <th className="ax-table__th">Verify Status</th>
                <th className="ax-table__th">Verify Remarks</th>
                <th className="ax-table__th ax-table__th--num">Paid Amount</th>
                <th className="ax-table__th">Pay Date</th>
                <th className="ax-table__th ax-table__th--num">Balance</th>
                <th className="ax-table__th">Payment Status</th>
                <th className="ax-table__th">Readings</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={16} style={{ textAlign: 'center', padding: 28 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading UP Resco bills...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={16} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No Bills Found"
                      message={search ? 'No bills match your search query.' : `0 bill(s) found for ${resco?.site_name || `Site #${siteId}`}.`}
                      onClear={search ? () => setSearch('') : undefined}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((b, idx) => {
                  const srNo = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const vm = getVerifyMeta(b.verify_status);
                  const pm = getPayMeta(b.pay_status);
                  const billAmt = Number(b.bill_amount || 0);
                  const paidAmt = Number(b.pay_amount || 0);
                  const balance = Math.max(0, billAmt - paidAmt);
                  const canAddPayment = vm.code === 1 && pm.code !== 2;
                  const rList = Array.isArray(b.readings) ? b.readings : [];

                  return (
                    <tr key={b.id ?? srNo}>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'center', fontWeight: 600 }}>
                        {srNo}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>
                        {b.bill_no || b.invoice_no || `Bill #${b.id}`}
                      </td>
                      <td className="ax-table__td">
                        {fmtDate(b.billing_from)} to {fmtDate(b.billing_to)}
                      </td>
                      <td className="ax-table__td">{fmtDate(b.bill_date)}</td>
                      <td className="ax-table__td">{fmtDate(b.due_date)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(b.reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtCurrency(b.per_unit_price)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 700 }}>
                        {fmtCurrency(billAmt)}
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--pill ${vm.tone}`}>{vm.label}</span>
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {b.verify_remarks || DASH}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#059669', fontWeight: 600 }}>
                        {fmtCurrency(paidAmt)}
                      </td>
                      <td className="ax-table__td">{fmtDate(b.pay_date)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: balance > 0 ? '#d97706' : '#059669', fontWeight: 700 }}>
                        {fmtCurrency(balance)}
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ax-badge--pill ${pm.tone}`}>{pm.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          className="ax-btn ax-btn--ghost ax-btn--sm"
                          style={{ color: '#2559bf', fontWeight: 600 }}
                          onClick={() => setReadingsModalBill(b)}
                        >
                          {rList.length} Reading(s)
                        </button>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {canAddPayment ? (
                          <button
                            type="button"
                            className="ax-badge ax-badge--soft ax-badge--success ax-badge--pill"
                            style={{ cursor: 'pointer', padding: '4px 10px', fontWeight: 700 }}
                            onClick={() => openPaymentModal(b)}
                          >
                            + Add Payment
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>
                            {pm.code === 2 ? 'Fully Paid' : vm.code !== 1 ? 'Awaiting Approval' : DASH}
                          </span>
                        )}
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

      {/* Readings Modal */}
      <Modal
        open={Boolean(readingsModalBill)}
        onClose={() => setReadingsModalBill(null)}
        title={`Inverter Readings — ${readingsModalBill?.bill_no || `Bill #${readingsModalBill?.id}`}`}
        subtitle={`${fmtDate(readingsModalBill?.billing_from)} to ${fmtDate(readingsModalBill?.billing_to)}`}
        maxWidth={820}
      >
        {readingsModalBill && (
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Inverter No.</th>
                  <th className="ax-table__th ax-table__th--num">Previous</th>
                  <th className="ax-table__th ax-table__th--num">Current</th>
                  <th className="ax-table__th ax-table__th--num">Generated</th>
                  <th className="ax-table__th ax-table__th--num">Amount</th>
                  <th className="ax-table__th">Reading Date</th>
                  <th className="ax-table__th">Document</th>
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(readingsModalBill.readings) ? readingsModalBill.readings : []).map((rd: any, i: number) => {
                  const cands = resolveMainPortalMediaCandidates(rd.doc_file);
                  return (
                    <tr key={rd.id ?? i}>
                      <td className="ax-table__td" style={{ fontWeight: 700 }}>{rd.inverter_no || DASH}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(rd.previous_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(rd.current_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#2559bf', fontWeight: 700 }}>{fmtNum(rd.generated_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtCurrency(rd.amount)}</td>
                      <td className="ax-table__td">{fmtDate(rd.reading_date)}</td>
                      <td className="ax-table__td">
                        {cands.length > 0 ? (
                          <MediaFileThumbnail
                            url={cands[0]}
                            candidates={cands}
                            alt={`Reading ${rd.inverter_no}`}
                            title={`Reading Doc — ${rd.inverter_no}`}
                            onClick={(u, t, cList) => setLightbox({ url: u, title: t || 'Reading Doc', candidates: cList })}
                          />
                        ) : (
                          DASH
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Add Bill Payment Modal */}
      <Modal
        open={Boolean(paymentBill)}
        onClose={() => setPaymentBill(null)}
        title={`Record Bill Payment — ${paymentBill?.bill_no || `Bill #${paymentBill?.id}`}`}
        subtitle={`Approved Bill · Total ${fmtCurrency(paymentBill?.bill_amount)}`}
        maxWidth={500}
      >
        {paymentBill && (
          <form onSubmit={handleSubmitPayment} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 10,
                padding: 12,
                borderRadius: 10,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Bill Amount</span>
                <strong style={{ fontSize: 13.5 }}>{fmtCurrency(paymentBill.bill_amount)}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Paid</span>
                <strong style={{ fontSize: 13.5, color: '#059669' }}>{fmtCurrency(paymentBill.pay_amount)}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Balance</span>
                <strong style={{ fontSize: 13.5, color: '#d97706' }}>
                  {fmtCurrency(Math.max(0, Number(paymentBill.bill_amount || 0) - Number(paymentBill.pay_amount || 0)))}
                </strong>
              </div>
            </div>

            <div>
              <label className="ax-label">Payment Date *</label>
              <input
                type="date"
                className="ax-input"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="ax-label">Payment Amount *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="ax-input"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 6 }}>
              <button type="button" className="ax-btn ax-btn--secondary" onClick={() => setPaymentBill(null)} disabled={paying}>
                Cancel
              </button>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={paying}>
                {paying ? 'Saving Payment...' : 'Save Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <MediaLightbox
        open={Boolean(lightbox)}
        url={lightbox?.url || ''}
        candidates={lightbox?.candidates}
        title={lightbox?.title}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
