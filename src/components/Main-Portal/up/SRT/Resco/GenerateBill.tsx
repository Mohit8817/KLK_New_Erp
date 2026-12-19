import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { TableEmptyState } from '../../../../../common';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaCandidates } from '../../../shared/mainPortalService';
import {
  DASH,
  MediaFileThumbnail,
  MediaLightbox,
  Modal,
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  fmtCurrency,
  fmtDate,
  fmtNum,
  parseStringArray,
} from '../../../shared/mainPortalUi';
import type { MainPortalRecord } from '../../../shared/mainPortalTypes';

interface InverterReadingRow {
  inverter_no: string;
  previous_reading: string;
  current_reading: string;
  generated_reading: string;
  amount: string;
  file: File | null;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

function getVerifyBadge(status: unknown): { label: string; tone: string } {
  const s = Number(status);
  if (s === 1) return { label: 'Approved', tone: 'ax-badge--success' };
  if (s === 2) return { label: 'Rejected', tone: 'ax-badge--danger' };
  return { label: 'Pending', tone: 'ax-badge--warning' };
}

function getPayBadge(status: unknown): { label: string; tone: string } {
  const s = Number(status);
  if (s === 2) return { label: 'Paid', tone: 'ax-badge--success' };
  if (s === 1) return { label: 'Partial Paid', tone: 'ax-badge--warning' };
  return { label: 'Unpaid', tone: 'ax-badge--neutral' };
}

function buildInitialInverterRows(
  resco: MainPortalRecord | null,
  previousReadings: Record<string, any> | null,
  rate: number
): InverterReadingRow[] {
  const prevMap = previousReadings && typeof previousReadings === 'object' ? previousReadings : {};
  const rawInv = String(resco?.inverter_no ?? '').trim();
  let list: string[] = [];
  if (rawInv && rawInv.toUpperCase() !== 'NA' && rawInv !== DASH) {
    list = rawInv
      .split(/[,;/]+/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  if (list.length === 0) {
    const keys = Object.keys(prevMap).filter((k) => k && k.toUpperCase() !== 'NA');
    if (keys.length > 0) list = keys;
  }
  if (list.length === 0) {
    list = ['INV-1'];
  }
  return list.map((inv) => {
    const prev = Number(prevMap[inv] ?? 0);
    const prevStr = Number.isFinite(prev) ? String(prev) : '0';
    return {
      inverter_no: inv,
      previous_reading: prevStr,
      current_reading: '',
      generated_reading: '0',
      amount: (0 * rate).toFixed(2),
      file: null,
    };
  });
}

export default function UpRescoGenerateBill() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resco, setResco] = useState<MainPortalRecord | null>(null);
  const [bills, setBills] = useState<MainPortalRecord[]>([]);
  const [previousDate, setPreviousDate] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Bill Details Form State
  const [billingFrom, setBillingFrom] = useState('');
  const [billingTo, setBillingTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [perUnitPrice, setPerUnitPrice] = useState('4.90');
  const [remarks, setRemarks] = useState('');
  const [inverterRows, setInverterRows] = useState<InverterReadingRow[]>([]);

  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [billReadingsModal, setBillReadingsModal] = useState<MainPortalRecord | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string; candidates?: string[] } | null>(null);

  const loadCreateBillMeta = useCallback(async () => {
    if (!siteId) {
      setLoading(false);
      setErrorMsg('No UP Resco site ID provided (?id=...).');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchRaw(UP_MAIN_APIS.SRT.RESCO.actions.createBill(siteId), {
        method: 'GET',
      });
      const data = res?.data ?? res ?? {};
      const siteObj: MainPortalRecord | null =
        data.resco && typeof data.resco === 'object' ? data.resco : null;
      const rate = Number(
        data.readingAmount ?? (Number(siteObj?.sanction_load || 0) >= 200 ? 4.85 : 4.9)
      );
      const prevMap =
        data.previousReadings && typeof data.previousReadings === 'object'
          ? data.previousReadings
          : {};

      setResco(siteObj);
      setBills(Array.isArray(data.bills) ? data.bills : []);
      setPreviousDate(data.previousdate ? String(data.previousdate) : '');
      setPerUnitPrice(rate.toFixed(2));
      setInverterRows(buildInitialInverterRows(siteObj, prevMap, rate));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load Resco create-bill metadata.');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    void loadCreateBillMeta();
  }, [loadCreateBillMeta]);

  const numericRate = Number(perUnitPrice) || 0;

  const totalReading = useMemo(
    () => inverterRows.reduce((sum, r) => sum + (Number(r.generated_reading) || 0), 0),
    [inverterRows]
  );

  const totalPrice = useMemo(
    () => inverterRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [inverterRows]
  );

  const handleRateChange = (val: string) => {
    setPerUnitPrice(val);
    const rNum = Number(val) || 0;
    setInverterRows((prev) =>
      prev.map((row) => {
        const gen = Number(row.generated_reading) || 0;
        return { ...row, amount: (gen * rNum).toFixed(2) };
      })
    );
  };

  const updateInverterRow = (idx: number, patch: Partial<InverterReadingRow>) => {
    setInverterRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next: InverterReadingRow = { ...row, ...patch };
        if ('previous_reading' in patch || 'current_reading' in patch) {
          const pVal = Number(next.previous_reading) || 0;
          const cVal = next.current_reading === '' ? pVal : Number(next.current_reading) || 0;
          const gen = next.current_reading === '' ? 0 : Math.max(0, cVal - pVal);
          next.generated_reading = String(Number(gen.toFixed(3)));
          next.amount = (gen * numericRate).toFixed(2);
        } else if ('generated_reading' in patch) {
          const gen = Math.max(0, Number(next.generated_reading) || 0);
          next.amount = (gen * numericRate).toFixed(2);
        }
        return next;
      })
    );
  };

  const handleRowFile = (idx: number, picked: File | null) => {
    if (!picked) {
      updateInverterRow(idx, { file: null });
      return;
    }
    const ext = picked.name.split('.').pop()?.toLowerCase() || '';
    if (!['jpg', 'jpeg', 'png', 'pdf'].includes(ext)) {
      setErrorMsg('Reading attachment must be JPG, JPEG, PNG, or PDF.');
      return;
    }
    if (picked.size > 10 * 1024 * 1024) {
      setErrorMsg('Reading attachment must not exceed 10 MB.');
      return;
    }
    setErrorMsg('');
    updateInverterRow(idx, { file: picked });
  };

  const handleAddInverterRow = () => {
    setInverterRows((prev) => [
      ...prev,
      {
        inverter_no: `INV-${prev.length + 1}`,
        previous_reading: '0',
        current_reading: '',
        generated_reading: '0',
        amount: '0.00',
        file: null,
      },
    ]);
  };

  const handleRemoveInverterRow = (idx: number) => {
    if (inverterRows.length <= 1) return;
    setInverterRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!siteId) {
      setErrorMsg('Missing Resco site ID.');
      return;
    }
    if (!billingFrom || !billingTo || !dueDate) {
      setErrorMsg('Billing Period From, Billing Period To, and Due Date are required.');
      return;
    }
    if (billingFrom > todayIso()) {
      setErrorMsg('Billing Period From cannot be in the future.');
      return;
    }
    if (billingTo < billingFrom) {
      setErrorMsg('Billing Period To must be on or after Billing Period From.');
      return;
    }
    if (dueDate < billingTo) {
      setErrorMsg('Due Date must be on or after Billing Period To.');
      return;
    }
    if (!invoiceNo.trim()) {
      setErrorMsg('Invoice No is required.');
      return;
    }
    if (!invoiceDate) {
      setErrorMsg('Invoice Date is required.');
      return;
    }
    if (inverterRows.length === 0) {
      setErrorMsg('At least one inverter reading row is required.');
      return;
    }
    for (let i = 0; i < inverterRows.length; i++) {
      const row = inverterRows[i];
      if (!row.inverter_no.trim()) {
        setErrorMsg(`Row ${i + 1}: Inverter No. is required.`);
        return;
      }
      if (row.current_reading === '' || Number.isNaN(Number(row.current_reading))) {
        setErrorMsg(`Inverter ${row.inverter_no}: Current Reading is required.`);
        return;
      }
      if (Number(row.current_reading) < Number(row.previous_reading || 0)) {
        setErrorMsg(`Inverter ${row.inverter_no}: Current Reading cannot be less than Previous Reading.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('resco_id', String(siteId));
      fd.append('billing_from', billingFrom);
      fd.append('billing_to', billingTo);
      fd.append('due_date', dueDate);
      fd.append('invoice_no', invoiceNo.trim());
      fd.append('invoice_date', invoiceDate);
      fd.append('per_unit_price', String(numericRate));
      fd.append('reading', String(totalReading));
      fd.append('total_price', totalPrice.toFixed(2));
      if (remarks.trim()) fd.append('remarks', remarks.trim());

      inverterRows.forEach((r, idx) => {
        fd.append(`inverter_no[${idx}]`, r.inverter_no.trim());
        fd.append(`previous_reading[${idx}]`, String(Number(r.previous_reading || 0)));
        fd.append(`current_reading[${idx}]`, String(Number(r.current_reading || 0)));
        fd.append(`generated_reading[${idx}]`, String(Number(r.generated_reading || 0)));
        fd.append(`amount[${idx}]`, String(Number(r.amount || 0)));
        if (r.file) {
          fd.append(`myfile[${idx}]`, r.file);
        }
      });

      const res = await mainPortalService.submitForm(
        UP_MAIN_APIS.SRT.RESCO.actions.billStore,
        fd,
        'POST'
      );
      setSuccessMsg(res?.message || 'Bill created successfully!');
      setBillingFrom('');
      setBillingTo('');
      setDueDate('');
      setInvoiceNo('');
      setRemarks('');
      await loadCreateBillMeta();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create Resco bill.');
    } finally {
      setSubmitting(false);
    }
  };

  const loggerText = useMemo(() => {
    const arr = parseStringArray(resco?.loger_no);
    return arr.length ? arr.join(', ') : DASH;
  }, [resco?.loger_no]);

  const panelText = useMemo(() => {
    const arr = parseStringArray(resco?.panel_no);
    return arr.length ? arr.join(', ') : DASH;
  }, [resco?.panel_no]);

  const siteSubtitle = resco
    ? `${resco.site_name || `Site #${siteId}`} — ${resco.district || DASH}, ${resco.state || 'up'}`
    : `Site #${siteId}`;

  return (
    <div className="solar-erp-page">
      <style>{SINGLE_CARD_FORM_CSS}</style>
      <style>{`
        .resco-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          gap: 14px;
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
          margin-bottom: 4px;
        }
        .resco-info-item__val {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--ax-text-strong, #0f172a);
          word-break: break-word;
        }
        .resco-section-card {
          padding: 20px 22px;
          margin-bottom: 18px;
        }
        .resco-section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--ax-border, #e2e8f0);
        }
      `}</style>

      <PageHead
        title="Resco Create Bill"
        subtitle={siteSubtitle}
        breadcrumbs={[
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'SRT • Resco', href: '/main-portal/up/srt/resco/view' },
          { label: 'Resco Create Bill' },
        ]}
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {resco && (
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setSiteModalOpen(true)}
              >
                Site Details
              </button>
            )}
            {siteId && (
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => navigate(`/main-portal/up/srt/resco/view-bills?id=${encodeURIComponent(siteId)}`)}
              >
                View Bills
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

      {loading ? (
        <section className="ax-card resco-section-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 18 }}>
            <span className="ax-spinner" aria-hidden="true" />
            <span>Loading Resco site and billing metadata...</span>
          </div>
        </section>
      ) : (
        <>
          {/* 1. Site Information */}
          <section className="ax-card resco-section-card">
            <div className="resco-section-head">
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Site Information</h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  Department, load, meters and contact
                </p>
              </div>
              {previousDate && (
                <span className="ax-badge ax-badge--soft ax-badge--accent ax-badge--pill">
                  Last Bill Date: {fmtDate(previousDate)}
                </span>
              )}
            </div>

            <div className="resco-info-grid">
              <div className="resco-info-item">
                <span className="resco-info-item__label">State</span>
                <span className="resco-info-item__val">{resco?.state || 'up'}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">District</span>
                <span className="resco-info-item__val">{resco?.district || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Department Name</span>
                <span className="resco-info-item__val">{resco?.dept_name || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Sanction Load</span>
                <span className="resco-info-item__val">{resco?.sanction_load ?? DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Plant Capacity</span>
                <span className="resco-info-item__val">{resco?.plant_sc ?? DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Inverter No.</span>
                <span className="resco-info-item__val">{resco?.inverter_no || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Solar Meter No.</span>
                <span className="resco-info-item__val">{resco?.solarmeter_no || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Net Meter No.</span>
                <span className="resco-info-item__val">{resco?.nm_sm_no || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Logger No.</span>
                <span className="resco-info-item__val">{loggerText}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Contact Person</span>
                <span className="resco-info-item__val">{resco?.contact_person || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Contact Number</span>
                <span className="resco-info-item__val">{resco?.contact_number || DASH}</span>
              </div>
              <div className="resco-info-item">
                <span className="resco-info-item__label">Address</span>
                <span className="resco-info-item__val">{resco?.address || DASH}</span>
              </div>
            </div>
          </section>

          <form onSubmit={handleSubmit} noValidate>
            {/* 2. Bill Details */}
            <section className="ax-card resco-section-card">
              <div className="resco-section-head">
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Bill Details</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748b' }}>
                    Billing period, invoice and readings
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 14,
                }}
              >
                <div>
                  <label className="ax-label">Billing Period From *</label>
                  <input
                    type="date"
                    className="ax-input"
                    value={billingFrom}
                    max={todayIso()}
                    onChange={(e) => setBillingFrom(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ax-label">Billing Period To *</label>
                  <input
                    type="date"
                    className="ax-input"
                    value={billingTo}
                    min={billingFrom || undefined}
                    onChange={(e) => setBillingTo(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ax-label">Due Date *</label>
                  <input
                    type="date"
                    className="ax-input"
                    value={dueDate}
                    min={billingTo || undefined}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ax-label">Invoice No *</label>
                  <input
                    type="text"
                    className="ax-input"
                    placeholder="e.g. KLK/SITE/2026/01"
                    value={invoiceNo}
                    onChange={(e) => setInvoiceNo(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ax-label">Invoice Date *</label>
                  <input
                    type="date"
                    className="ax-input"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="ax-label">Total Reading</label>
                  <input
                    type="number"
                    className="ax-input"
                    value={totalReading}
                    readOnly
                    style={{ background: '#f8fafc', fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label className="ax-label">Per Unit Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="ax-input"
                    value={perUnitPrice}
                    onChange={(e) => handleRateChange(e.target.value)}
                  />
                </div>
                <div>
                  <label className="ax-label">Total Price</label>
                  <input
                    type="text"
                    className="ax-input"
                    value={totalPrice.toFixed(2)}
                    readOnly
                    style={{ background: '#f8fafc', fontWeight: 700, color: '#2559bf' }}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="ax-label">Remarks</label>
                  <input
                    type="text"
                    className="ax-input"
                    placeholder="Optional billing notes or remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* 3. Generated Reading */}
            <section className="ax-card resco-section-card">
              <div className="resco-section-head">
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Generated Reading</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748b' }}>
                    Enter the current reading for each inverter
                  </p>
                </div>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={handleAddInverterRow}
                >
                  + Add Inverter Row
                </button>
              </div>

              <div className="ax-table-wrap">
                <table className="ax-table" style={{ minWidth: 920 }}>
                  <thead className="ax-table__head">
                    <tr>
                      <th className="ax-table__th">Inverter No.</th>
                      <th className="ax-table__th">Previous Reading</th>
                      <th className="ax-table__th">Current Reading *</th>
                      <th className="ax-table__th">Generate Reading</th>
                      <th className="ax-table__th">Amount</th>
                      <th className="ax-table__th">File</th>
                      {inverterRows.length > 1 && <th className="ax-table__th" style={{ width: 64 }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {inverterRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="ax-table__td">
                          <input
                            type="text"
                            className="ax-input"
                            value={row.inverter_no}
                            onChange={(e) => updateInverterRow(idx, { inverter_no: e.target.value })}
                            required
                          />
                        </td>
                        <td className="ax-table__td">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="ax-input"
                            value={row.previous_reading}
                            onChange={(e) => updateInverterRow(idx, { previous_reading: e.target.value })}
                            required
                          />
                        </td>
                        <td className="ax-table__td">
                          <input
                            type="number"
                            step="any"
                            min={row.previous_reading || '0'}
                            className="ax-input"
                            placeholder="Enter current reading"
                            value={row.current_reading}
                            onChange={(e) => updateInverterRow(idx, { current_reading: e.target.value })}
                            required
                          />
                        </td>
                        <td className="ax-table__td">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="ax-input"
                            value={row.generated_reading}
                            onChange={(e) => updateInverterRow(idx, { generated_reading: e.target.value })}
                          />
                        </td>
                        <td className="ax-table__td">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="ax-input"
                            value={row.amount}
                            onChange={(e) => updateInverterRow(idx, { amount: e.target.value })}
                          />
                        </td>
                        <td className="ax-table__td">
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            className="ax-input"
                            style={{ maxWidth: 220 }}
                            onChange={(e) => handleRowFile(idx, e.target.files?.[0] || null)}
                          />
                        </td>
                        {inverterRows.length > 1 && (
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--ghost ax-btn--sm"
                              style={{ color: '#dc2626' }}
                              onClick={() => handleRemoveInverterRow(idx)}
                            >
                              Remove
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  marginTop: 18,
                  paddingTop: 14,
                  borderTop: '1px solid var(--ax-border, #e2e8f0)',
                }}
              >
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary"
                  onClick={() => navigate('/main-portal/up/srt/resco/view')}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
                  {submitting ? 'Submitting Bill...' : 'Submit'}
                </button>
              </div>
            </section>
          </form>

          {/* 4. View Months Wise Bill Details */}
          <section className="ax-card resco-section-card">
            <div className="resco-section-head">
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                  View Months Wise Bill Details
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748b' }}>
                  {bills.length} bill(s) for {resco?.site_name || `Site #${siteId}`}
                </p>
              </div>
              {siteId && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => navigate(`/main-portal/up/srt/resco/view-bills?id=${encodeURIComponent(siteId)}`)}
                >
                  Open Full View Bill Details →
                </button>
              )}
            </div>

            <div className="ax-table-wrap">
              <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr>
                    <th className="ax-table__th">Sr. No.</th>
                    <th className="ax-table__th">Bill No.</th>
                    <th className="ax-table__th">Billing Period</th>
                    <th className="ax-table__th">Bill Date</th>
                    <th className="ax-table__th">Due Date</th>
                    <th className="ax-table__th ax-table__th--num">Total Reading</th>
                    <th className="ax-table__th ax-table__th--num">Rate</th>
                    <th className="ax-table__th ax-table__th--num">Bill Amount</th>
                    <th className="ax-table__th">Verify Status</th>
                    <th className="ax-table__th">Payment Status</th>
                    <th className="ax-table__th">Readings</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ padding: 0 }}>
                        <TableEmptyState
                          title="No Bills Yet"
                          message={`0 bill(s) for ${resco?.site_name || `Site #${siteId}`}.`}
                        />
                      </td>
                    </tr>
                  ) : (
                    bills.map((b, idx) => {
                      const vb = getVerifyBadge(b.verify_status);
                      const pb = getPayBadge(b.pay_status);
                      const rList = Array.isArray(b.readings) ? b.readings : [];
                      return (
                        <tr key={b.id ?? idx}>
                          <td className="ax-table__td ax-num">{idx + 1}</td>
                          <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>
                            {b.bill_no || b.invoice_no || `Bill #${b.id}`}
                          </td>
                          <td className="ax-table__td">
                            {fmtDate(b.billing_from)} to {fmtDate(b.billing_to)}
                          </td>
                          <td className="ax-table__td">{fmtDate(b.bill_date)}</td>
                          <td className="ax-table__td">{fmtDate(b.due_date)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(b.reading)}</td>
                          <td className="ax-table__td ax-table__td--num ax-num">
                            {fmtCurrency(b.per_unit_price)}
                          </td>
                          <td className="ax-table__td ax-table__td--num ax-num" style={{ fontWeight: 700 }}>
                            {fmtCurrency(b.bill_amount)}
                          </td>
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ax-badge--pill ${vb.tone}`}>
                              {vb.label}
                            </span>
                          </td>
                          <td className="ax-table__td">
                            <span className={`ax-badge ax-badge--soft ax-badge--pill ${pb.tone}`}>
                              {pb.label}
                            </span>
                          </td>
                          <td className="ax-table__td">
                            <button
                              type="button"
                              className="ax-btn ax-btn--ghost ax-btn--sm"
                              style={{ color: '#2559bf', fontWeight: 600 }}
                              onClick={() => setBillReadingsModal(b)}
                            >
                              {rList.length} Reading(s)
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Site Details Modal */}
      <Modal
        open={siteModalOpen && Boolean(resco)}
        onClose={() => setSiteModalOpen(false)}
        title={`Site Details — ${resco?.site_name || `Site #${siteId}`}`}
        subtitle={`${resco?.district || DASH} · ${resco?.state || 'up'}`}
        maxWidth={760}
      >
        {resco && (
          <div className="resco-info-grid">
            <div className="resco-info-item"><span className="resco-info-item__label">Volume / Phase</span><span className="resco-info-item__val">{resco.volume ?? DASH} / {resco.phase || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">WO No.</span><span className="resco-info-item__val">{resco.wo_no || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Finance By</span><span className="resco-info-item__val">{resco.finance_by || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Firm / CA No.</span><span className="resco-info-item__val">{resco.firm_name || DASH} / {resco.ca_no || DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Panel Make / Wp / Qty</span><span className="resco-info-item__val">{resco.panel_make || DASH} / {resco.panel_wp ?? DASH} Wp / {resco.panel_qty ?? DASH}</span></div>
            <div className="resco-info-item"><span className="resco-info-item__label">Inverter Make</span><span className="resco-info-item__val">{resco.inverter_make || DASH}</span></div>
            <div className="resco-info-item" style={{ gridColumn: '1 / -1' }}><span className="resco-info-item__label">Panel Numbers</span><span className="resco-info-item__val">{panelText}</span></div>
          </div>
        )}
      </Modal>

      {/* Readings Breakdown Modal */}
      <Modal
        open={Boolean(billReadingsModal)}
        onClose={() => setBillReadingsModal(null)}
        title={`Inverter Readings — ${billReadingsModal?.bill_no || `Bill #${billReadingsModal?.id}`}`}
        subtitle={`${fmtDate(billReadingsModal?.billing_from)} to ${fmtDate(billReadingsModal?.billing_to)}`}
        maxWidth={820}
      >
        {billReadingsModal && (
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
                {(Array.isArray(billReadingsModal.readings) ? billReadingsModal.readings : []).map((rd: any, i: number) => {
                  const candidates = resolveMainPortalMediaCandidates(rd.doc_file);
                  return (
                    <tr key={rd.id ?? i}>
                      <td className="ax-table__td" style={{ fontWeight: 700 }}>{rd.inverter_no || DASH}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(rd.previous_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtNum(rd.current_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ color: '#2559bf', fontWeight: 700 }}>{fmtNum(rd.generated_reading)}</td>
                      <td className="ax-table__td ax-table__td--num ax-num">{fmtCurrency(rd.amount)}</td>
                      <td className="ax-table__td">{fmtDate(rd.reading_date)}</td>
                      <td className="ax-table__td">
                        {candidates.length > 0 ? (
                          <MediaFileThumbnail
                            url={candidates[0]}
                            candidates={candidates}
                            alt={`Reading ${rd.inverter_no}`}
                            title={`Reading Doc — ${rd.inverter_no}`}
                            onClick={(u, t, cands) => setLightbox({ url: u, title: t || 'Reading Document', candidates: cands })}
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
