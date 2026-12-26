import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MainPortalTableTemplate } from '../../../shared/MainPortalTableTemplate';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import { StatusFeedbackBanners } from '../../../shared/mainPortalUi';
import { mainPortalService } from '../../../shared/mainPortalService';
import type { MainPortalModuleConfig } from '../../../shared/mainPortalTypes';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS/Bihar_Main_API';

export default function AmcInvoices() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || searchParams.get('siteId') || '';
  const [visitsDone, setVisitsDone] = useState<Record<string, number>>({});
  const [refreshTick, setRefreshTick] = useState(0);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Raise Invoice Modal
  const [raiseRow, setRaiseRow] = useState<Record<string, any> | null>(null);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amcAmount, setAmcAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Record Payment Modal
  const [payRow, setPayRow] = useState<Record<string, any> | null>(null);
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    if (!siteId) return;
    let active = true;
    mainPortalService
      .fetchRaw(BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcInvoices(siteId))
      .then((res) => {
        if (!active) return;
        const data = res?.data ?? res ?? {};
        const vd = data?.visitsDone && !Array.isArray(data.visitsDone) && typeof data.visitsDone === 'object'
          ? data.visitsDone
          : {};
        const norm: Record<string, number> = {};
        Object.entries(vd).forEach(([k, v]) => {
          norm[String(k)] = Number(v || 0);
        });
        setVisitsDone(norm);
      })
      .catch(() => {
        // Fallback if fetch fails
      });
    return () => {
      active = false;
    };
  }, [siteId, refreshTick]);

  const subtitle = 'AMC Invoice & Payment Schedule';

  const listEndpoint = useMemo(() => {
    if (!siteId) return '';
    const base = BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcInvoices(siteId);
    return `${base}${base.includes('?') ? '&' : '?'}_t=${refreshTick}`;
  }, [siteId, refreshTick]);

  const handleOpenRaise = (row: Record<string, any>) => {
    setErrorMsg('');
    setSuccessMsg('');
    setInvoiceNo(String(row.invoice_no ?? ''));
    setInvoiceDate(String(row.invoice_date ?? '').slice(0, 10) || new Date().toISOString().slice(0, 10));
    setAmcAmount(String(row.amc_amount ?? ''));
    setRaiseRow(row);
  };

  const handleRaiseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!raiseRow) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcInvoiceRaise,
        {
          id: raiseRow.id,
          invoice_no: invoiceNo.trim(),
          invoice_date: invoiceDate,
          amc_amount: Number(amcAmount),
        },
        'POST'
      );
      setSuccessMsg(res?.message || `Invoice raised for AMC Year ${raiseRow.amc_year}.`);
      setRaiseRow(null);
      setRefreshTick((t) => t + 1);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to raise invoice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenPay = (row: Record<string, any>) => {
    setErrorMsg('');
    setSuccessMsg('');
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPaymentAmount(String(row.amc_amount ?? ''));
    setPayRow(row);
  };

  const handlePaySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!payRow) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcInvoicePay,
        {
          id: payRow.id,
          payment_date: paymentDate,
          payment_amount: Number(paymentAmount),
        },
        'POST'
      );
      setSuccessMsg(res?.message || `Payment recorded for AMC Year ${payRow.amc_year}.`);
      setPayRow(null);
      setRefreshTick((t) => t + 1);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to record payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `bihar_srt_amc_invoices`,
      state: 'bihar',
      stateLabel: 'Bihar',
      category: 'SRT',
      subCategory: 'SRT AMC Sites',
      title: 'SRT AMC Invoices',
      subtitle,
      mode: 'table',
      route: `/main-portal/bihar/srt/amc/invoices${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: listEndpoint,
      },
      breadcrumbs: [
        { label: 'Bihar', to: '/state/bihar' },
        { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc' },
        { label: 'Invoices' },
      ],
      quickLinks: [
        { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc', tone: 'secondary' },
        ...(siteId
          ? [
              {
                label: 'AMC Details',
                to: `/main-portal/bihar/srt/amc/details?id=${encodeURIComponent(siteId)}`,
                tone: 'primary' as const,
              },
            ]
          : []),
      ],
      kpis: [],
      table: {
        searchPlaceholder: 'Search invoice no., AMC year, status...',
        emptyTitle: 'No AMC Invoices Found',
        emptyMessage: siteId
          ? 'No AMC invoices have been generated for this site yet.'
          : 'No site selected. Please open invoices from SRT AMC Sites.',
        rowIdKey: 'id',
        allowActions: true,
        allowEdit: false,
        allowDelete: false,
        tabs: [],
        columns: [
          {
            key: 'amc_year',
            header: 'AMC Year',
            keys: ['amc_year', 'year', 'amc_no', 'amc'],
            kind: 'strong',
          },
          {
            key: 'due_date',
            header: 'Due Date',
            keys: ['amc_due_date', 'due_date'],
            kind: 'date',
          },
          {
            key: 'visits_completed',
            header: 'Visits Completed',
            keys: ['visits_completed', 'visits_count', 'completed_visits'],
            render: (r) => {
              const yr = String(r.amc_year ?? '');
              const count = yr && visitsDone[yr] !== undefined ? visitsDone[yr] : (r.visits_completed ?? 0);
              return `${count} / 4`;
            },
          },
          {
            key: 'invoice_no',
            header: 'Invoice No.',
            keys: ['invoice_no', 'bill_no'],
            kind: 'monospace',
          },
          {
            key: 'invoice_date',
            header: 'Invoice Date',
            keys: ['invoice_date', 'bill_date'],
            kind: 'date',
          },
          {
            key: 'amount',
            header: 'Amount',
            keys: ['amc_amount', 'amount', 'invoice_amount', 'total_amount'],
            kind: 'text',
          },
          {
            key: 'invoice_status',
            header: 'Invoice Status',
            keys: ['invoice_status', 'status'],
            kind: 'badge',
            badgeMap: {
              '0': { label: 'Pending', tone: 'warning' },
              '1': { label: 'Raised', tone: 'info' },
              '2': { label: 'Approved', tone: 'success' },
              '3': { label: 'Rejected', tone: 'danger' },
              pending: { label: 'Pending', tone: 'warning' },
              generated: { label: 'Raised', tone: 'info' },
              raised: { label: 'Raised', tone: 'info' },
              submitted: { label: 'Submitted', tone: 'info' },
              approved: { label: 'Approved', tone: 'success' },
              rejected: { label: 'Rejected', tone: 'danger' },
            },
          },
          {
            key: 'payment_date',
            header: 'Payment Date',
            keys: ['payment_date', 'pay_date'],
            kind: 'date',
          },
          {
            key: 'amount_paid',
            header: 'Amount Paid',
            keys: ['payment_amount', 'amount_paid', 'paid_amount'],
            kind: 'text',
          },
          {
            key: 'payment_status',
            header: 'Payment Status',
            keys: ['payment_status', 'pay_status'],
            kind: 'badge',
            badgeMap: {
              '0': { label: 'Pending', tone: 'warning' },
              '1': { label: 'Paid', tone: 'success' },
              pending: { label: 'Pending', tone: 'warning' },
              paid: { label: 'Paid', tone: 'success' },
            },
          },
        ],
      },
    }),
    [listEndpoint, siteId, subtitle, visitsDone]
  );

  return (
    <>
      <MainPortalTableTemplate
        config={config}
        aboveKpiSlot={
          <StatusFeedbackBanners
            successMsg={successMsg}
            errorMsg={errorMsg}
            onClearSuccess={() => setSuccessMsg('')}
            onClearError={() => setErrorMsg('')}
          />
        }
        renderExtraActions={(row) => {
          const invStatus = Number(row.invoice_status ?? 0);
          const payStatus = Number(row.payment_status ?? 0);
          return (
            <>
              {invStatus === 0 && (
                <ActionBadgeIcon
                  icon={ACTION_ICONS.pdf}
                  tone="warning"
                  title="Raise Invoice"
                  onClick={() => handleOpenRaise(row)}
                />
              )}
              {invStatus !== 0 && payStatus === 0 && (
                <ActionBadgeIcon
                  icon={ACTION_ICONS.amc}
                  tone="success"
                  title="Record Payment"
                  onClick={() => handleOpenPay(row)}
                />
              )}
            </>
          );
        }}
      />

      {raiseRow && (
        <div
          className="ax-modal-backdrop"
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => !submitting && setRaiseRow(null)}
        >
          <form
            onSubmit={handleRaiseSubmit}
            className="ax-card"
            style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 12, overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ax-card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="ax-card__title" style={{ margin: 0 }}>
                Raise Invoice — AMC Year {raiseRow.amc_year}
              </h3>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => setRaiseRow(null)} disabled={submitting}>×</button>
            </div>
            <div className="ax-card__body" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="ax-field">
                <label className="ax-label" htmlFor="raise-inv-no">Invoice No. *</label>
                <input
                  id="raise-inv-no"
                  type="text"
                  className="ax-input"
                  required
                  maxLength={50}
                  placeholder="Enter Invoice No."
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                />
              </div>
              <div className="ax-field">
                <label className="ax-label" htmlFor="raise-inv-date">Invoice Date *</label>
                <input
                  id="raise-inv-date"
                  type="date"
                  className="ax-input"
                  required
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
              </div>
              <div className="ax-field">
                <label className="ax-label" htmlFor="raise-inv-amt">AMC Amount *</label>
                <input
                  id="raise-inv-amt"
                  type="number"
                  className="ax-input"
                  required
                  min={1}
                  step="any"
                  placeholder="Enter AMC Amount"
                  value={amcAmount}
                  onChange={(e) => setAmcAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="ax-card__footer" style={{ padding: '12px 20px', display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #e2e8f0' }}>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setRaiseRow(null)} disabled={submitting}>Cancel</button>
              <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Raise Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {payRow && (
        <div
          className="ax-modal-backdrop"
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => !submitting && setPayRow(null)}
        >
          <form
            onSubmit={handlePaySubmit}
            className="ax-card"
            style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 12, overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ax-card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="ax-card__title" style={{ margin: 0 }}>
                Record Payment — AMC Year {payRow.amc_year}
              </h3>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--xs" onClick={() => setPayRow(null)} disabled={submitting}>×</button>
            </div>
            <div className="ax-card__body" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="ax-field">
                <label className="ax-label" htmlFor="pay-date">Payment Date *</label>
                <input
                  id="pay-date"
                  type="date"
                  className="ax-input"
                  required
                  max={new Date().toISOString().slice(0, 10)}
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                />
              </div>
              <div className="ax-field">
                <label className="ax-label" htmlFor="pay-amt">Payment Amount *</label>
                <input
                  id="pay-amt"
                  type="number"
                  className="ax-input"
                  required
                  min={1}
                  step="any"
                  placeholder="Enter Payment Amount"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="ax-card__footer" style={{ padding: '12px 20px', display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #e2e8f0' }}>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setPayRow(null)} disabled={submitting}>Cancel</button>
              <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={submitting}>
                {submitting ? 'Saving…' : 'Record Payment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
