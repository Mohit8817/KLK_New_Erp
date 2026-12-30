import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  TABLE_PAGE_CSS,
  KpiCard,
  StatusFeedbackBanners,
  fmtDate,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../../shared/mainPortalUi';
import { mainPortalService } from '../../../shared/mainPortalService';
import { ARUNACHAL_MAIN_APIS } from '../../../Main_Portal_APIS/Arunachal_Main_API';

const inr = (x: unknown): string => {
  const n = Number(x ?? 0);
  const safe = Number.isFinite(n) ? n : 0;
  return `₹${safe.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const num = (x: unknown): string => {
  const n = Number(x ?? 0);
  return (Number.isFinite(n) ? n : 0).toLocaleString('en-IN');
};

type BillingTab = 'apeda' | 'vendor';

export interface ApedaInvoiceRow {
  id?: string | number;
  district?: string;
  allotted?: number | null;
  bill_date?: string;
  invoice_no?: string;
  qty_billed?: number;
  bill_amount?: number;
  gross_60?: number;
  tds_2?: number;
  net_payable?: number;
  status?: string;
  paid_on?: string;
}

export interface ApedaPaymentRow {
  id?: string | number;
  payment_date?: string;
  payment_reference?: string;
  districts?: string;
  sets?: number;
  amount_received?: number;
}

export interface VendorPaymentRow {
  id?: string | number;
  vendor_name?: string;
  district?: string;
  lights?: number;
  gross_amount?: number;
  tds?: number;
  net_payable?: number;
  paid_amount?: number;
  due_amount?: number;
  status?: string;
}

function getFieldNum(obj: Record<string, any> | null | undefined, keys: string[]): number {
  if (!obj) return 0;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') {
      const n = Number(obj[k]);
      if (Number.isFinite(n)) return n;
    }
  }
  return 0;
}

function firstNonEmptyArray(...candidates: unknown[]): any[] {
  for (const c of candidates) {
    if (Array.isArray(c) && c.length > 0) return c;
  }
  return [];
}

function asPlainObject(value: unknown): Record<string, any> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, any>)
    : {};
}

export function ApedaBillingPage({ defaultTab }: { defaultTab?: BillingTab }) {
  const location = useLocation();
  const navigate = useNavigate();

  const resolvedTab: BillingTab = useMemo(() => {
    if (location.pathname.includes('vendor-payment')) return 'vendor';
    if (location.pathname.includes('apeda-billing')) return 'apeda';
    return defaultTab || 'apeda';
  }, [defaultTab, location.pathname]);

  const [tab, setTab] = useState<BillingTab>(resolvedTab);
  useEffect(() => {
    setTab(resolvedTab);
  }, [resolvedTab]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [dashboardPayload, setDashboardPayload] = useState<Record<string, any>>({});
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [vendorSearch, setVendorSearch] = useState('');

  const loadBillingData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    const dashRes = await mainPortalService.fetchDashboard(ARUNACHAL_MAIN_APIS.DASHBOARDS.SHL.dashboard);

    if (!dashRes.apiConnected) {
      setErrorMsg(dashRes.notice || 'Unable to load Arunachal SHL billing & payment data.');
    }

    setDashboardPayload(dashRes.summary || {});
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadBillingData();
  }, [loadBillingData]);

  const mergedApeda = useMemo<Record<string, any>>(() => {
    const d = dashboardPayload || {};
    return {
      ...asPlainObject(d.apeda),
      ...asPlainObject(d.apeda_billing),
      ...asPlainObject(d.billing),
      ...asPlainObject(d.shl),
      ...d,
      ...asPlainObject(d.billingTotals),
    };
  }, [dashboardPayload]);

  const mergedVendor = useMemo<Record<string, any>>(() => {
    const d = dashboardPayload || {};
    return {
      ...asPlainObject(d.vendor_payment),
      ...asPlainObject(d.vendor_billing),
      ...asPlainObject(d.shl),
      ...d,
      ...asPlainObject(d.vendorTotals),
    };
  }, [dashboardPayload]);

  const financialYear = String(
    mergedApeda.financial_year || mergedVendor.financial_year || '2026-27'
  );

  // ── APEDA Invoice & Payment Arrays (Strictly from API - Zero dummy rows) ──
  const invoiceRows = useMemo<ApedaInvoiceRow[]>(() => {
    const rawList = firstNonEmptyArray(
      dashboardPayload.billing,
      dashboardPayload.apeda_invoices_list,
      dashboardPayload.invoices
    );
    return rawList.map((r: any, idx: number) => {
      const billAmount = Number(r.bill_amount ?? r.amount ?? 0);
      const gross60 = Number(r.gross_60 ?? r.gross_amount ?? r.payment_60_percent_after_tds ?? 0);
      const tds2 =
        r.tds_2 !== undefined && r.tds_2 !== null && r.tds_2 !== ''
          ? Number(r.tds_2)
          : r.tds !== undefined && r.tds !== null && r.tds !== ''
          ? Number(r.tds)
          : r.payment_60_percent_after_tds !== undefined && r.payment_60_percent_after_tds !== null && r.payment_60_percent_after_tds !== ''
          ? Math.round(gross60 * 0.02 * 100) / 100
          : 0;
      const netPayableRaw =
        r.net_payable !== undefined && r.net_payable !== null && r.net_payable !== ''
          ? r.net_payable
          : r.approx_payment_received !== undefined && r.approx_payment_received !== null && r.approx_payment_received !== ''
          ? r.approx_payment_received
          : null;
      const netPayable = netPayableRaw !== null && Number.isFinite(Number(netPayableRaw))
        ? Number(netPayableRaw)
        : Math.max(0, gross60 - tds2);
      const allotted =
        r.shl_allotted_by_apeda !== undefined
          ? r.shl_allotted_by_apeda === null
            ? null
            : Number(r.shl_allotted_by_apeda)
          : Number(r.allotted ?? r.total_allotted ?? r.light_count ?? 0);
      const invoiceNo =
        r.invoice_nos !== undefined && r.invoice_nos !== null && String(r.invoice_nos) !== ''
          ? String(r.invoice_nos)
          : r.invoice_no || r.bill_no || DASH;
      return {
        id: r.id ?? idx + 1,
        district: r.district || r.district_name || DASH,
        allotted,
        bill_date: r.bill_date || r.invoice_date || '',
        invoice_no: invoiceNo,
        qty_billed: Number(r.total_qty_of_bills_raised ?? r.qty_billed ?? r.sets ?? r.lights ?? 0),
        bill_amount: billAmount,
        gross_60: gross60,
        tds_2: tds2,
        net_payable: netPayable,
        status: r.payment_status || r.status || 'Pending',
        paid_on: r.paid_on || r.payment_date || r.payment_transaction?.payment_date || '',
      };
    });
  }, [dashboardPayload]);

  const apedaPaymentRows = useMemo<ApedaPaymentRow[]>(() => {
    const rawList = firstNonEmptyArray(
      dashboardPayload.paymentTransactions,
      dashboardPayload.payment_transactions,
      dashboardPayload.apeda_payments
    );
    return rawList.map((r: any, idx: number) => {
      const bills = Array.isArray(r.bills) ? r.bills : [];
      const derivedDistricts =
        bills.length > 0
          ? Array.from(new Set(bills.map((b: any) => String(b.district || '').trim()).filter(Boolean))).join(', ')
          : '';
      const derivedSets =
        bills.length > 0
          ? bills.reduce(
              (acc: number, b: any) => acc + Number(b.total_qty_of_bills_raised ?? b.qty_billed ?? b.sets ?? b.lights ?? 0),
              0
            )
          : 0;
      return {
        id: r.id ?? idx + 1,
        payment_date: r.payment_date || r.paid_on || r.date || '',
        payment_reference: r.payment_reference || r.reference_no || r.utr_no || r.remarks || DASH,
        districts: r.districts || r.district || derivedDistricts || DASH,
        sets: Number(r.sets ?? r.qty ?? r.lights ?? derivedSets ?? 0),
        amount_received: Number(r.amount_received ?? r.payment_amount ?? r.amount ?? 0),
      };
    });
  }, [dashboardPayload]);

  // ── APEDA Metrics ──
  const totalBilled = getFieldNum(mergedApeda, ['apeda_billed', 'total_billed', 'billed', 'total_cost', 'bill_amount']);
  const totalBilledSets = getFieldNum(mergedApeda, ['apeda_lights', 'billed_sets', 'billed_lights', 'qty_billed', 'qty', 'allotted']);
  const totalBilledInvoices = getFieldNum(mergedApeda, ['apeda_invoices', 'total_invoices', 'bills']) || invoiceRows.length;
  const gross60 = getFieldNum(mergedApeda, ['gross_60', 'supply_gross_60', 'gross_payment', 'expected_60']);
  const tds2 = getFieldNum(mergedApeda, ['tds_2', 'apeda_tds', 'tds_deduction', 'tds']);
  const netPayable = getFieldNum(mergedApeda, ['apeda_net_payable', 'net_payable']) || Math.max(0, gross60 - tds2);
  const actualReceived = getFieldNum(mergedApeda, ['apeda_received', 'actual_received', 'payment_received', 'received']);
  const paymentTxCount = getFieldNum(mergedApeda, ['payment_transactions', 'transactions_count', 'payment_count']) || apedaPaymentRows.length;
  const shortPayment = getFieldNum(mergedApeda, ['apeda_short', 'short_payment', 'shortage']);
  const paidInvoicesCount = getFieldNum(mergedApeda, ['paid_invoices_count', 'paid_bills']);
  const paidSetsCount = getFieldNum(mergedApeda, ['paid_sets_count', 'paid_qty']);
  const netPayablePaid = getFieldNum(mergedApeda, ['net_payable_paid_invoices', 'paid_net']);
  const pendingInvoicesCount = getFieldNum(mergedApeda, ['pending_invoices_count', 'pending_bills']);
  const pendingSetsCount = getFieldNum(mergedApeda, ['pending_sets_count', 'pending_qty']);
  const pendingInvoicesAmount = getFieldNum(mergedApeda, ['pending_invoices_amount', 'pending_expected']);
  const totalOutstanding =
    getFieldNum(mergedApeda, ['total_outstanding_balance', 'outstanding_balance', 'balance']) ||
    Math.max(0, netPayable - actualReceived);
  const collectionPct = netPayable > 0 ? Math.min(100, (actualReceived / netPayable) * 100) : 0;

  // ── Vendor Payment Metrics & Rows ──
  const vendorGrossPayable = getFieldNum(mergedVendor, ['vendor_gross_payable', 'vendor_billed', 'gross_payable', 'total']);
  const vendorTds = getFieldNum(mergedVendor, ['vendor_tds', 'tds_amount', 'tds']);
  const vendorNetPayable = getFieldNum(mergedVendor, ['vendor_net_payable', 'net_payable', 'net']);
  const vendorPaid = getFieldNum(mergedVendor, ['vendor_paid', 'paid_amount', 'total_vendor_paid', 'paid']);
  const vendorDue =
    getFieldNum(mergedVendor, ['vendor_due', 'vendor_balance', 'due_amount', 'due']) ||
    Math.max(0, vendorNetPayable - vendorPaid);

  const vendorRows = useMemo<VendorPaymentRow[]>(() => {
    const rawList = firstNonEmptyArray(
      dashboardPayload.vendorPayments,
      dashboardPayload.vendor_payments
    );
    return rawList.map((r: any, idx: number) => {
      const gross = Number(r.gross_amount ?? r.gross_payable ?? r.total_amount ?? 0);
      const tds = Number(r.tds ?? r.vendor_tds ?? r.tds_amount ?? 0);
      const net = Number(r.net_payable ?? r.vendor_net_payable ?? r.amount_after_tds ?? Math.max(0, gross - tds));
      const paid = Number(r.paid_amount ?? r.vendor_paid ?? r.paid ?? 0);
      const due = Number(r.due_amount ?? r.vendor_due ?? r.due ?? r.payment_due ?? Math.max(0, net - paid));
      return {
        id: r.id ?? r.inst_vendor ?? idx + 1,
        vendor_name: r.vendor_name || r.vendors?.name || r.name || (r.inst_vendor ? `Vendor #${r.inst_vendor}` : DASH),
        district: r.district_group || r.district || DASH,
        lights: Number(r.total_no_of_sets ?? r.lights ?? r.light_count ?? r.site_count ?? r.qty ?? 0),
        gross_amount: gross,
        tds,
        net_payable: net,
        paid_amount: paid,
        due_amount: due,
        status: r.status || (due <= 0 && paid > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending'),
      };
    });
  }, [dashboardPayload]);

  const filteredInvoices = useMemo(() => {
    const q = invoiceSearch.trim().toLowerCase();
    if (!q) return invoiceRows;
    return invoiceRows.filter((r) =>
      [r.district, r.invoice_no, r.status, r.bill_date].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [invoiceRows, invoiceSearch]);

  const filteredVendors = useMemo(() => {
    const q = vendorSearch.trim().toLowerCase();
    if (!q) return vendorRows;
    return vendorRows.filter((r) =>
      [r.vendor_name, r.district, r.status].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [vendorRows, vendorSearch]);

  const invoicePagination = usePagination(filteredInvoices, { initialPageSize: 50 });
  const vendorPagination = usePagination(filteredVendors, { initialPageSize: 50 });

  const invoiceExportCols: ExportColumn<ApedaInvoiceRow>[] = useMemo(
    () => [
      { header: 'Sr.', accessor: ((_r: ApedaInvoiceRow, i?: number) => (i !== undefined ? i + 1 : '')) as any },
      { header: 'District', accessor: (r) => r.district || DASH },
      { header: 'Allotted', accessor: (r) => (r.allotted === null || r.allotted === undefined ? DASH : num(r.allotted)) },
      { header: 'Bill Date', accessor: (r) => fmtDate(r.bill_date) },
      { header: 'Invoice No.', accessor: (r) => r.invoice_no || DASH },
      { header: 'Qty Billed', accessor: (r) => num(r.qty_billed) },
      { header: 'Bill Amount', accessor: (r) => inr(r.bill_amount) },
      { header: '60% Gross', accessor: (r) => inr(r.gross_60) },
      { header: 'TDS 2%', accessor: (r) => inr(r.tds_2) },
      { header: 'Net Payable', accessor: (r) => inr(r.net_payable) },
      { header: 'Status', accessor: (r) => r.status || 'Pending' },
      { header: 'Paid On', accessor: (r) => fmtDate(r.paid_on) },
    ],
    []
  );

  const vendorExportCols: ExportColumn<VendorPaymentRow>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: ((_r: VendorPaymentRow, i?: number) => (i !== undefined ? i + 1 : '')) as any },
      { header: 'Vendor', accessor: (r) => r.vendor_name || DASH },
      { header: 'District', accessor: (r) => r.district || DASH },
      { header: 'Lights / Sets', accessor: (r) => num(r.lights) },
      { header: 'Gross Amount', accessor: (r) => inr(r.gross_amount) },
      { header: 'TDS', accessor: (r) => inr(r.tds) },
      { header: 'Net Payable', accessor: (r) => inr(r.net_payable) },
      { header: 'Vendor Paid', accessor: (r) => inr(r.paid_amount) },
      { header: 'Vendor Due', accessor: (r) => inr(r.due_amount) },
      { header: 'Status', accessor: (r) => r.status || 'Pending' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);

  const SummaryRow = ({ label, val, bold = false, accent }: { label: string; val: ReactNode; bold?: boolean; accent?: string }) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '10px 0',
        borderBottom: '1px solid var(--ax-border-subtle, #f1f5f9)',
        fontWeight: bold ? 700 : 500,
        fontSize: bold ? 14 : 13,
        color: accent || (bold ? 'var(--ax-text-strong)' : 'var(--ax-text)'),
      }}
    >
      <span>{label}</span>
      <span className="ax-num" style={{ fontWeight: bold ? 800 : 600 }}>{val}</span>
    </div>
  );

  return (
    <div className="solar-erp-page ax-page">
      <style>{TABLE_PAGE_CSS}</style>

      <PageHead
        title={tab === 'apeda' ? 'APEDA Billing & Payment Management' : 'Vendor Payment Management'}
        subtitle={`Arunachal Pradesh Solar High Mast Project · Financial Year ${financialYear}`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Arunachal Pradesh', href: '/state/arunachal' },
          { label: 'SHL Dashboard', href: '/main-portal/arunachal/dashboard/shl' },
          { label: tab === 'apeda' ? 'APEDA Billing' : 'Vendor Payment' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="ax-badge ax-badge--soft ax-badge--info ax-badge--pill" style={{ fontWeight: 700 }}>
              Financial Year {financialYear}
            </span>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => void loadBillingData()}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/main-portal/arunachal/dashboard/shl" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              ← Back to SHL Dashboard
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

      {/* Tab Switcher */}
      <div className="asw-bifurcation-row">
        <button
          type="button"
          className={`asw-pill-btn ${tab === 'apeda' ? 'active ax-btn--primary' : ''}`}
          onClick={() => navigate('/main-portal/arunachal/shl/apeda-billing')}
        >
          APEDA Billing & Payment Management
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${tab === 'vendor' ? 'active ax-btn--primary' : ''}`}
          onClick={() => navigate('/main-portal/arunachal/shl/vendor-payment')}
        >
          Vendor Payment Management
        </button>
      </div>

      {tab === 'apeda' ? (
        <div className="ax-grid ax-dash-grid" style={{ gap: 'var(--ax-space-4, 16px)' }}>
          {/* 4 APEDA KPI Cards */}
          <div className="ax-col--12" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>}
              tone="accent"
              label="TOTAL BILLED"
              value={inr(totalBilled)}
              sub={`${num(totalBilledSets)} Sets · ${num(totalBilledInvoices)} Invoices`}
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
              tone="cyan"
              label="NET PAYABLE"
              value={inr(netPayable)}
              sub="60% Supply after TDS"
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
              tone="emerald"
              label="ACTUAL RECEIVED"
              value={inr(actualReceived)}
              sub={`${num(paymentTxCount)} Payment Transactions`}
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>}
              tone="amber"
              label="SHORT PAYMENT"
              value={inr(shortPayment)}
              sub={`On ${num(paidSetsCount)} paid sets · Pending invoices: ${num(pendingSetsCount)} sets`}
            />
          </div>

          {/* APEDA Balance Summary + Supply Payment Calculation */}
          <section className="ax-card ax-col--6">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Receivables Reconciliation</span>
                <h2 className="ax-card__title">APEDA Balance Summary</h2>
              </div>
            </div>
            <div className="ax-card__body" style={{ paddingTop: 0 }}>
              <SummaryRow label={`Net Payable on Paid Invoices (${num(paidInvoicesCount)} invoices / ${num(paidSetsCount)} sets)`} val={inr(netPayablePaid)} />
              <SummaryRow label={`Less: Payment Received (${num(paymentTxCount)} transactions)`} val={`- ${inr(actualReceived)}`} accent="#059669" />
              <SummaryRow label="Short Payment by APEDA" val={inr(shortPayment)} accent="#d97706" />
              <SummaryRow label={`Add: Pending Invoices (Payment Awaited) (${num(pendingInvoicesCount)} invoices / ${num(pendingSetsCount)} sets)`} val={inr(pendingInvoicesAmount)} />
              <SummaryRow label="TOTAL OUTSTANDING BALANCE (Receivable from APEDA)" val={inr(totalOutstanding)} bold accent="#2559bf" />
            </div>
          </section>

          <section className="ax-card ax-col--6">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">TDS & Supply Split</span>
                <h2 className="ax-card__title">Supply Payment Calculation</h2>
              </div>
            </div>
            <div className="ax-card__body" style={{ paddingTop: 0 }}>
              <SummaryRow label="60% Gross Payment" val={inr(gross60)} />
              <SummaryRow label="TDS Deduction (2%)" val={`- ${inr(tds2)}`} accent="#dc2626" />
              <SummaryRow label="Net Payable" val={inr(netPayable)} bold />
              <SummaryRow label="Payment Received" val={inr(actualReceived)} bold accent="#059669" />
              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
                  <span>Payment Collection Progress</span>
                  <span className="ax-num">{collectionPct.toFixed(2)}%</span>
                </div>
                <div style={{ width: '100%', height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ width: `${collectionPct}%`, height: '100%', background: '#2559bf', transition: 'width 200ms ease' }} />
                </div>
              </div>
            </div>
          </section>

          {/* Invoice Wise Billing & Payment Status Table */}
          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Payment Status of Each Invoice</span>
                <h2 className="ax-card__title">Invoice Wise Billing & Payment Status</h2>
                <p className="ax-card__subtitle">
                  Paid: {num(paidInvoicesCount)} invoices / {num(paidSetsCount)} sets · Pending: {num(pendingInvoicesCount)} invoices / {num(pendingSetsCount)} sets
                </p>
              </div>
              <div className="ax-card__actions">
                <SearchInput value={invoiceSearch} onChange={setInvoiceSearch} placeholder="Search district or invoice..." size="sm" />
                <TableExportToolbar
                  onCopy={() => void copyRowsToClipboard(filteredInvoices, invoiceExportCols)}
                  onExportCSV={() => exportRowsCSV(filteredInvoices, invoiceExportCols, `Arunachal_APEDA_Invoices_${stamp}`)}
                  onExportExcel={() => exportRowsExcel(filteredInvoices, invoiceExportCols, `Arunachal_APEDA_Invoices_${stamp}`)}
                  onExportPDF={() => exportRowsPDF(filteredInvoices, invoiceExportCols, 'Arunachal APEDA Billing Invoices')}
                />
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1250 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr.</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th ax-table__th--num">Allotted</th>
                    <th className="ax-table__th">Bill Date</th>
                    <th className="ax-table__th">Invoice No.</th>
                    <th className="ax-table__th ax-table__th--num">Qty Billed</th>
                    <th className="ax-table__th ax-table__th--num">Bill Amount</th>
                    <th className="ax-table__th ax-table__th--num">60% Gross</th>
                    <th className="ax-table__th ax-table__th--num">TDS 2%</th>
                    <th className="ax-table__th ax-table__th--num">Net Payable</th>
                    <th className="ax-table__th">Status</th>
                    <th className="ax-table__th">Paid On</th>
                  </tr>
                </thead>
                <tbody>
                  {invoicePagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={12} style={{ textAlign: 'center', padding: 24 }}>
                        <TableEmptyState title="No invoices found" message="No APEDA billing invoice records returned by API." />
                      </td>
                    </tr>
                  ) : (
                    invoicePagination.paged.map((inv, idx) => (
                      <tr key={inv.id ?? idx}>
                        <td className="ax-table__td">{(invoicePagination.curPage - 1) * invoicePagination.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{inv.district}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">
                          {inv.allotted === null || inv.allotted === undefined ? DASH : num(inv.allotted)}
                        </td>
                        <td className="ax-table__td">{fmtDate(inv.bill_date)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{inv.invoice_no}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(inv.qty_billed)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(inv.bill_amount)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(inv.gross_60)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(inv.tds_2)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{inr(inv.net_payable)}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ax-badge--${String(inv.status).toLowerCase() === 'paid' ? 'success' : 'warning'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="ax-table__td">{fmtDate(inv.paid_on)}</td>
                      </tr>
                    ))
                  )}
                  <tr style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                    <td className="ax-table__td" colSpan={5}>GRAND TOTAL</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(filteredInvoices.reduce((a, r) => a + Number(r.qty_billed || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredInvoices.reduce((a, r) => a + Number(r.bill_amount || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredInvoices.reduce((a, r) => a + Number(r.gross_60 || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredInvoices.reduce((a, r) => a + Number(r.tds_2 || 0), 0))}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredInvoices.reduce((a, r) => a + Number(r.net_payable || 0), 0))}</td>
                    <td className="ax-table__td" colSpan={2} />
                  </tr>
                </tbody>
              </table>
            </div>
            {invoiceRows.length > 0 && (
              <div className="ax-card__footer">
                <div className="ula-pagination-left">
                  <Pagination
                    currentPage={invoicePagination.curPage}
                    totalItems={invoicePagination.totalItems}
                    pageSize={invoicePagination.pageSize}
                    onPageChange={invoicePagination.setPage}
                    onPageSizeChange={invoicePagination.setPageSize}
                    pageSizeOptions={[10, 25, 50, 100]}
                  />
                </div>
              </div>
            )}
          </section>

          {/* APEDA Payment History */}
          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Disbursement Log</span>
                <h2 className="ax-card__title">APEDA Payment History</h2>
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover">
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Payment Date</th>
                    <th className="ax-table__th">Payment Reference</th>
                    <th className="ax-table__th">Districts</th>
                    <th className="ax-table__th ax-table__th--num">Sets</th>
                    <th className="ax-table__th ax-table__th--num">Amount Received</th>
                  </tr>
                </thead>
                <tbody>
                  {apedaPaymentRows.length === 0 ? (
                    <tr>
                      <td className="ax-table__td" colSpan={6} style={{ textAlign: 'center', color: 'var(--ax-text-muted)', padding: 24 }}>
                        No payment records found.
                      </td>
                    </tr>
                  ) : (
                    apedaPaymentRows.map((p, idx) => (
                      <tr key={p.id ?? idx}>
                        <td className="ax-table__td">{idx + 1}</td>
                        <td className="ax-table__td">{fmtDate(p.payment_date)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{p.payment_reference}</td>
                        <td className="ax-table__td">{p.districts}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(p.sets)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 600 }}>{inr(p.amount_received)}</td>
                      </tr>
                    ))
                  )}
                  <tr style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                    <td className="ax-table__td" colSpan={5}>Total Received</td>
                    <td className="ax-table__td ax-table__td--num ax-num">
                      {inr(apedaPaymentRows.length > 0 ? apedaPaymentRows.reduce((a, r) => a + Number(r.amount_received || 0), 0) : actualReceived)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <div className="ax-grid ax-dash-grid" style={{ gap: 'var(--ax-space-4, 16px)' }}>
          {/* Vendor Payment 4 KPI Cards */}
          <div className="ax-col--12" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>}
              tone="accent"
              label="NET PAYABLE"
              value={inr(vendorNetPayable)}
              sub={`Gross ${inr(vendorGrossPayable)}`}
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
              tone="emerald"
              label="VENDOR PAID"
              value={inr(vendorPaid)}
              sub={`Net payable ${inr(vendorNetPayable)}`}
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>}
              tone="amber"
              label="VENDOR DUE"
              value={inr(vendorDue)}
              sub={`Balance payable to vendors`}
            />
            <KpiCard
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="5" width="18" height="14" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
              tone="violet"
              label="TDS DEDUCTED"
              value={inr(vendorTds)}
              sub="Tax deducted at source"
            />
          </div>

          <section className="ax-card ax-col--12">
            <div className="ax-card__header">
              <div className="ax-card__titles">
                <span className="ax-card__eyebrow">Partner Settlements</span>
                <h2 className="ax-card__title">Vendor-Wise Payment & Due Summary</h2>
                <p className="ax-card__subtitle">Gross payable, TDS deduction, net payable, paid and outstanding dues per vendor</p>
              </div>
              <div className="ax-card__actions">
                <SearchInput value={vendorSearch} onChange={setVendorSearch} placeholder="Search vendor or district..." size="sm" />
                <TableExportToolbar
                  onCopy={() => void copyRowsToClipboard(filteredVendors, vendorExportCols)}
                  onExportCSV={() => exportRowsCSV(filteredVendors, vendorExportCols, `Arunachal_Vendor_Payments_${stamp}`)}
                  onExportExcel={() => exportRowsExcel(filteredVendors, vendorExportCols, `Arunachal_Vendor_Payments_${stamp}`)}
                  onExportPDF={() => exportRowsPDF(filteredVendors, vendorExportCols, 'Arunachal SHL Vendor Payments')}
                />
              </div>
            </div>
            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', minWidth: 1050 }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Vendor</th>
                    <th className="ax-table__th">District</th>
                    <th className="ax-table__th ax-table__th--num">Lights / Sets</th>
                    <th className="ax-table__th ax-table__th--num">Gross Amount</th>
                    <th className="ax-table__th ax-table__th--num">TDS</th>
                    <th className="ax-table__th ax-table__th--num">Net Payable</th>
                    <th className="ax-table__th ax-table__th--num">Vendor Paid</th>
                    <th className="ax-table__th ax-table__th--num">Vendor Due</th>
                    <th className="ax-table__th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorPagination.paged.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: 24 }}>
                        <TableEmptyState title="No vendor payment records" message="No vendor settlement rows returned by API." />
                      </td>
                    </tr>
                  ) : (
                    vendorPagination.paged.map((v, idx) => (
                      <tr key={v.id ?? idx}>
                        <td className="ax-table__td">{(vendorPagination.curPage - 1) * vendorPagination.pageSize + idx + 1}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{v.vendor_name}</td>
                        <td className="ax-table__td">{v.district}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{num(v.lights)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(v.gross_amount)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(v.tds)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num">{inr(v.net_payable)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#059669', fontWeight: 600 }}>{inr(v.paid_amount)}</td>
                        <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#d97706', fontWeight: 600 }}>{inr(v.due_amount)}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ax-badge--${String(v.status).toLowerCase() === 'paid' ? 'success' : 'warning'}`}>
                            {v.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                  {filteredVendors.length > 0 && (
                    <tr style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}>
                      <td className="ax-table__td" colSpan={3}>GRAND TOTAL</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{num(filteredVendors.reduce((a, r) => a + Number(r.lights || 0), 0))}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredVendors.reduce((a, r) => a + Number(r.gross_amount || 0), 0))}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredVendors.reduce((a, r) => a + Number(r.tds || 0), 0))}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{inr(filteredVendors.reduce((a, r) => a + Number(r.net_payable || 0), 0))}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#059669' }}>{inr(filteredVendors.reduce((a, r) => a + Number(r.paid_amount || 0), 0))}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#d97706' }}>{inr(filteredVendors.reduce((a, r) => a + Number(r.due_amount || 0), 0))}</td>
                      <td className="ax-table__td" />
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {vendorRows.length > 0 && (
              <div className="ax-card__footer">
                <div className="ula-pagination-left">
                  <Pagination
                    currentPage={vendorPagination.curPage}
                    totalItems={vendorPagination.totalItems}
                    pageSize={vendorPagination.pageSize}
                    onPageChange={vendorPagination.setPage}
                    onPageSizeChange={vendorPagination.setPageSize}
                    pageSizeOptions={[10, 25, 50, 100]}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default ApedaBillingPage;
