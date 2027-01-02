import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageHead } from '../../shell/PageHead';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../common';
import {
  vendorOperationsService,
  resolveMediaUrl,
  toHtmlDateValue,
  type PaymentRecordItem,
  type WorkOrderItem,
} from './vendorOperationsService';

/* ───────── Responsive page CSS (Exact Bihar SRT / ULA reference, all columns scrollable) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1024px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: nowrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 200px;
    max-width: 240px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 8px !important;
    min-width: 0;
  }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0;
      gap: 0;
      padding: 0 8px !important;
      justify-content: center;
    }
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display);
      font-size: var(--ax-text-md);
      line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      margin-left: 0;
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important;
      width: 100%;
      justify-content: flex-start;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 12px;
      gap: 4px;
      height: 30px;
      padding: 0 8px !important;
    }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 11px;
      height: 28px;
      padding: 0 6px !important;
    }
    .solar-erp-page .ax-export-toolbar { gap: 4px; }
  }
`;

/* ───────── Overlay CSS (modals) ───────── */
const OVERLAY_CSS = `
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 20px;
  }
  .ax-modal__backdrop {
    position: fixed; inset: 0; background: transparent;
  }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: #ffffff;
    border-radius: 16px; border: 1px solid var(--ax-border, #e2e8f0);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    overflow: hidden; width: 100%;
  }
  .ax-modal__header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 24px; border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
    transition: all 0.15s ease;
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .ax-modal__body { padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px); }
  .ax-modal__footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
    padding: 16px 24px; border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;
const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;
const centerCell = { textAlign: 'center', padding: 24 } as const;

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 18, height: 18 }}>
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 640,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', handleKey => onKey(handleKey));
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth, width: '92%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--ax-text-strong)' }}>{title}</h3>
            {subtitle && <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--ax-text-muted)' }}>{subtitle}</p>}
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            {X_ICON}
          </button>
        </div>
        <div className="ax-modal__body">
          {children}
        </div>
        {footer && <div className="ax-modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/* ── Top KPI Card Component ── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
  violet: { bg: 'color-mix(in oklab, var(--ax-viz-violet, #8b5cf6) 14%, transparent)', fg: '#7c3aed' },
};

function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: KpiTone;
  label: string;
  value: ReactNode;
  sub: string;
}) {
  const t = TONE[tone];
  return (
    <div className="ax-card" style={{ padding: '14px 18px', borderRadius: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: t.bg,
            color: t.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}

export function VendorPaymentView() {
  const [payments, setPayments] = useState<PaymentRecordItem[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaymentForView, setSelectedPaymentForView] = useState<PaymentRecordItem | null>(null);

  // Add / Edit Payment modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [formLoading, setFormLoading] = useState(false);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formFile, setFormFile] = useState<File | null>(null);
  const [woOptions, setWoOptions] = useState<Array<{ wo_id?: string; work_order: string }>>([]);
  const [phOptions, setPhOptions] = useState<string[]>([]);
  const [paymentForm, setPaymentForm] = useState({
    id: 0,
    work_order: '',
    project_head: '',
    payment_date: new Date().toISOString().slice(0, 10),
    payment_mode: 'Bank Transfer',
    amount: '',
    amount_text: '',
  });

  // Delete Payment confirmation state
  const [deleteTarget, setDeleteTarget] = useState<PaymentRecordItem | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const [payRes, woRes] = await Promise.allSettled([
        vendorOperationsService.getPayments(),
        vendorOperationsService.getWorkOrders(),
      ]);
      if (payRes.status === 'fulfilled') {
        setPayments(payRes.value);
      } else {
        setErrorMsg(payRes.reason?.message || 'Failed to fetch payments.');
      }
      if (woRes.status === 'fulfilled') {
        setWorkOrders(woRes.value);
      }
    } catch (err: any) {
      console.error('Failed to fetch payments:', err);
      setErrorMsg(err?.message || 'Failed to fetch payments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleOpenAdd = () => {
    setFormMode('add');
    setFormError('');
    setFormFile(null);
    setWoOptions(workOrders.map((w) => ({ wo_id: w.wo_id || w.workorder_id, work_order: w.workorder })));
    setPhOptions(
      Array.from(
        new Set(
          [...workOrders.map((w) => w.project_head), ...payments.map((p) => p.project_head)].filter(Boolean)
        )
      )
    );
    setPaymentForm({
      id: 0,
      work_order: '',
      project_head: '',
      payment_date: new Date().toISOString().slice(0, 10),
      payment_mode: 'Bank Transfer',
      amount: '',
      amount_text: '',
    });
    setFormOpen(true);
  };

  const handleOpenEdit = async (item: PaymentRecordItem) => {
    setFormMode('edit');
    setFormOpen(true);
    setFormLoading(true);
    setFormError('');
    setFormFile(null);
    setPaymentForm({
      id: item.id,
      work_order: item.work_order || item.workorder || '',
      project_head: item.project_head || '',
      payment_date: toHtmlDateValue(item.payment_date || item.date, new Date().toISOString().slice(0, 10)),
      payment_mode: item.payment_mode || 'Bank Transfer',
      amount: String(item.amount ?? ''),
      amount_text: item.amount_text || '',
    });

    try {
      const res = await vendorOperationsService.getEditPayment(item.id);
      if (res.wo?.length) setWoOptions(res.wo);
      if (res.ph?.length) setPhOptions(res.ph.map((x) => x.project_head).filter(Boolean));
      const p = res.payment;
      setPaymentForm({
        id: p.id || item.id,
        work_order: p.work_order || p.workorder || item.workorder || '',
        project_head: p.project_head || item.project_head || '',
        payment_date: toHtmlDateValue(p.payment_date || p.date || item.date, new Date().toISOString().slice(0, 10)),
        payment_mode: p.payment_mode || item.payment_mode || 'Bank Transfer',
        amount: String(p.amount ?? item.amount ?? ''),
        amount_text: p.amount_text || item.amount_text || '',
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to load payment details.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!paymentForm.work_order.trim()) return setFormError('Work Order is required.');
    if (!paymentForm.project_head.trim()) return setFormError('Project Head is required.');
    if (!paymentForm.payment_date) return setFormError('Payment Date is required.');
    if (!paymentForm.payment_mode.trim()) return setFormError('Payment Mode is required.');
    if (paymentForm.amount === '' || Number(paymentForm.amount) < 0) return setFormError('Valid Amount is required.');
    if (!paymentForm.amount_text.trim()) return setFormError('Amount in words is required.');

    setFormSaving(true);
    try {
      const payload = {
        work_order: paymentForm.work_order.trim(),
        project_head: paymentForm.project_head.trim(),
        payment_date: paymentForm.payment_date,
        payment_mode: paymentForm.payment_mode.trim(),
        amount: Number(paymentForm.amount),
        amount_text: paymentForm.amount_text.trim(),
        file: formFile,
      };
      const res =
        formMode === 'edit'
          ? await vendorOperationsService.updatePayment({ id: paymentForm.id, ...payload })
          : await vendorOperationsService.storePayment(payload);
      setFormOpen(false);
      setSuccessMsg(res.message || 'Payment saved successfully.');
      await fetchPayments();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save payment.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await vendorOperationsService.deletePayment(deleteTarget.id);
      setPayments((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setSuccessMsg(res.message || 'Data Deleted Successfully!!');
      setDeleteTarget(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to delete payment.');
      setDeleteTarget(null);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      (p.workorder && p.workorder.toLowerCase().includes(q)) ||
      (p.vendor_name && p.vendor_name.toLowerCase().includes(q)) ||
      (p.project_head && p.project_head.toLowerCase().includes(q)) ||
      (p.payment_mode && p.payment_mode.toLowerCase().includes(q))
    );
  }, [payments, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  const kpis = useMemo(() => {
    const totalAmount = payments.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const totalCount = payments.length;
    const neftCount = payments.filter((p) => p.payment_mode === 'NEFT/RTGS' || p.payment_mode === 'Online').length;
    const chequeCount = payments.filter((p) => p.payment_mode === 'Cheque').length;
    return { totalAmount, totalCount, neftCount, chequeCount };
  }, [payments]);

  const exportCols: ExportColumn<PaymentRecordItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: PaymentRecordItem, idx?: number) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Date', accessor: (r) => r.date || '—' },
      { header: 'Work Order', accessor: (r) => r.workorder || '—' },
      { header: 'Vendor Name', accessor: (r) => r.vendors?.name || r.vendor_name || '—' },
      { header: 'Project Head', accessor: (r) => r.project_head || '—' },
      { header: 'Payment Mode', accessor: (r) => r.payment_mode || '—' },
      { header: 'Amount (₹)', accessor: (r) => String(r.amount || 0) },
      { header: 'Remarks', accessor: (r) => r.remarks || '—' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Vendor_Payments_Log';
  const fileTitle = 'Vendor Disbursement & Payment Records';

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const out = [
      columns.map((c) => c.header),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx)))),
    ];
    const csv = out.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
  };

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      alert('Data copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Data copied to clipboard!');
    }
  };

  const exportToExcel = <T,>(list: T[], columns: ExportColumn<T>[], filename: string) => {
    if (!list.length || !columns.length) return;
    const tableHtml = `<table border="1"><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${list.map((row, idx) => `<tr>${columns.map((c) => `<td>${escapeHtml(escapeExportValue(getExportValue(row, c, idx)))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `${filename}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = <T,>(list: T[], columns: ExportColumn<T>[], title: string) => {
    if (!list.length || !columns.length) return;
    const body = list.map((row, idx) => columns.map((c) => escapeHtml(escapeExportValue(getExportValue(row, c, idx)))));
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>${escapeHtml(title)}</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:10mm}}
    </style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${columns.map((c) => `<th>${escapeHtml(escapeExportValue(c.header))}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Vendor Disbursements & Payments"
        subtitle="Track vendor payment vouchers, bank transfers, installation claims and settlement records"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Payment', href: '/vendor-management/payment/view' },
          { label: 'View Data' },
        ]}
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={handleOpenAdd}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '8px',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Payment
          </button>
        }
      />

      {errorMsg && (
        <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, marginBottom: 14, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}
      {successMsg && (
        <div style={{ padding: '10px 14px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', borderRadius: 8, marginBottom: 14, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>✓ {successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards in .asw-cards-row ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="emerald"
          label="Total Disbursed"
          value={`₹${kpis.totalAmount.toLocaleString('en-IN')}`}
          sub="Cumulative paid amount"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          tone="accent"
          label="Total Vouchers"
          value={kpis.totalCount}
          sub="Disbursed transaction receipts"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
            </svg>
          }
          tone="cyan"
          label="NEFT / Online"
          value={kpis.neftCount}
          sub="Direct bank transfers"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="violet"
          label="Cheque / RTGS"
          value={kpis.chequeCount}
          sub="Offline voucher settlements"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Payment Disbursements Log</h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} payment{filteredList.length === 1 ? '' : 's'} logged in accounting ledger
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {searchQuery.trim() !== '' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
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
                placeholder="Search vendor, work order, mode..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1300 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th">Work Order</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th">Project Head</th>
                <th className="ax-table__th">Payment Mode</th>
                <th className="ax-table__th" style={{ textAlign: 'right' }}>Amount (₹)</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Receipt</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading payments...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={9} style={centerCell}>
                    <TableEmptyState
                      title="No payment records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No payments logged yet.'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: PaymentRecordItem, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const fileUrl = resolveMediaUrl(row.file);

                  return (
                    <tr key={row.id}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td" style={{ fontSize: 12 }}>{row.date || '—'}</td>
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>{row.workorder || '—'}</div>
                      </td>
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 600 }}>{row.vendors?.name || row.vendor_name || '—'}</div>
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.project_head || '—'}</td>
                      <td className="ax-table__td">
                        <span
                          className={`ax-badge ax-badge--soft ${
                            row.payment_mode === 'NEFT/RTGS' || row.payment_mode === 'Online' || row.payment_mode === 'Bank Transfer'
                              ? 'ax-badge--info'
                              : 'ax-badge--primary'
                          }`}
                          style={{ padding: '2px 8px', fontSize: 11, fontWeight: 700 }}
                        >
                          {row.payment_mode}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'right', fontWeight: 700, fontSize: 13, color: '#16a34a' }}>
                        <div>₹{Number(row.amount || 0).toLocaleString('en-IN')}</div>
                        {row.amount_text && (
                          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 500 }}>{row.amount_text}</div>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {fileUrl ? (
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 11,
                              padding: '3px 8px',
                              borderRadius: 4,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                              textDecoration: 'none',
                            }}
                          >
                            View File ↗
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)', fontSize: 11 }}>—</span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            onClick={() => setSelectedPaymentForView(row)}
                            style={{
                              padding: '4px 10px',
                              fontSize: 11,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          <button
                            type="button"
                            className="ax-btn ax-btn--primary ax-btn--sm"
                            onClick={() => handleOpenEdit(row)}
                            style={{ padding: '4px 10px', fontSize: 11, fontWeight: 700 }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            onClick={() => setDeleteTarget(row)}
                            style={{ padding: '4px 10px', fontSize: 11, fontWeight: 700, color: '#b91c1c', borderColor: '#fecaca' }}
                          >
                            Delete
                          </button>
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

      {/* ── Payment Details Modal ── */}
      <Modal
        open={Boolean(selectedPaymentForView)}
        onClose={() => setSelectedPaymentForView(null)}
        title="Payment Voucher Summary"
        subtitle={selectedPaymentForView ? `${selectedPaymentForView.vendor_name} • ${selectedPaymentForView.workorder}` : ''}
        maxWidth={580}
        footer={
          selectedPaymentForView ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <button
                type="button"
                className="ax-btn ax-btn--primary"
                onClick={() => {
                  const target = selectedPaymentForView;
                  setSelectedPaymentForView(null);
                  handleOpenEdit(target);
                }}
                style={{ padding: '6px 14px', fontSize: 13 }}
              >
                Edit Payment
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => setSelectedPaymentForView(null)}
                style={{ padding: '6px 16px', fontSize: 13 }}
              >
                Close
              </button>
            </div>
          ) : null
        }
      >
        {selectedPaymentForView && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 16, background: '#f0fdf4', borderRadius: 10, border: '1px solid #bbf7d0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>Disbursed Amount</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#15803d', marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>
                ₹{Number(selectedPaymentForView.amount || 0).toLocaleString('en-IN')}
              </div>
              {selectedPaymentForView.amount_text && (
                <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginTop: 2 }}>
                  {selectedPaymentForView.amount_text}
                </div>
              )}
              <div style={{ fontSize: 12, color: '#166534', marginTop: 4 }}>
                Mode: {selectedPaymentForView.payment_mode} • Date: {selectedPaymentForView.date}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Logged By / Creator</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>{selectedPaymentForView.vendor_name}</div>
                <div style={{ fontSize: 13, color: '#2563eb', fontWeight: 700, marginTop: 2 }}>{selectedPaymentForView.workorder}</div>
              </div>

              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Approval Lead</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>{selectedPaymentForView.project_head}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Status: Recorded in Ledger</div>
              </div>
            </div>

            {selectedPaymentForView.file && (
              <div style={{ padding: '10px 14px', background: '#eff6ff', borderRadius: 8, border: '1px solid #bfdbfe', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#1d4ed8' }}>Attached Bank Advice: </span>
                  <span style={{ fontSize: 12, color: '#1e40af' }}>{selectedPaymentForView.file}</span>
                </div>
                <a
                  href={resolveMediaUrl(selectedPaymentForView.file)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  style={{ textDecoration: 'none' }}
                >
                  Open File ↗
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Add / Edit Payment Modal ── */}
      <Modal
        open={formOpen}
        onClose={() => !formSaving && setFormOpen(false)}
        title={formMode === 'edit' ? 'Edit Payment' : 'Add Payment'}
        subtitle={formMode === 'edit' ? `Voucher` : 'Store a new vendor payment record'}
        maxWidth={680}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              disabled={formSaving}
              onClick={() => setFormOpen(false)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="vendor-payment-form"
              className="ax-btn ax-btn--primary"
              disabled={formSaving || formLoading}
              style={{ padding: '6px 18px', fontSize: 13, fontWeight: 700 }}
            >
              {formSaving ? 'Saving...' : formMode === 'edit' ? 'Update Payment' : 'Save Payment'}
            </button>
          </div>
        }
      >
        {formLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32 }}>
            <span className="ax-spinner" aria-hidden="true" />
            <span>Loading payment details...</span>
          </div>
        ) : (
          <form id="vendor-payment-form" onSubmit={handleSavePayment} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {formError && (
              <div style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, fontSize: 13 }}>
                ✕ {formError}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Work Order *</label>
                <input
                  type="text"
                  required
                  list="payment-wo-options"
                  value={paymentForm.work_order}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, work_order: e.target.value }))}
                  placeholder="e.g. KLK-1234"
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
                <datalist id="payment-wo-options">
                  {woOptions.map((w, i) => (
                    <option key={`${w.wo_id || w.work_order}-${i}`} value={w.wo_id || w.work_order}>
                      {w.work_order}
                    </option>
                  ))}
                </datalist>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Project Head *</label>
                <input
                  type="text"
                  required
                  list="payment-ph-options"
                  value={paymentForm.project_head}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, project_head: e.target.value }))}
                  placeholder="Enter Project Head"
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
                <datalist id="payment-ph-options">
                  {phOptions.map((ph) => (
                    <option key={ph} value={ph} />
                  ))}
                </datalist>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Payment Date *</label>
                <input
                  type="date"
                  required
                  value={paymentForm.payment_date}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, payment_date: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Payment Mode *</label>
                <select
                  required
                  value={paymentForm.payment_mode}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, payment_mode: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13, background: '#fff' }}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="NEFT/RTGS">NEFT/RTGS</option>
                  <option value="Online">Online</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  step="any"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, amount: e.target.value }))}
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Amount in Words *</label>
                <input
                  type="text"
                  required
                  value={paymentForm.amount_text}
                  onChange={(e) => setPaymentForm((p) => ({ ...p, amount_text: e.target.value }))}
                  placeholder="e.g. Fifty Thousand Only"
                  style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: 13 }}
                />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Receipt / Document (Optional — PDF, JPG, JPEG, PNG, XLSX, XLS, DOC, DOCX, max 5 MB)
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file && file.size > 5 * 1024 * 1024) {
                    setFormError('File size must not exceed 5 MB.');
                    e.target.value = '';
                    return;
                  }
                  setFormFile(file);
                }}
                style={{ fontSize: 12 }}
              />
            </div>
          </form>
        )}
      </Modal>

      {/* ── Delete Payment Confirmation Modal ── */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleteSubmitting && setDeleteTarget(null)}
        title="Delete Payment"
        subtitle={deleteTarget ? `${deleteTarget.workorder} • ₹${Number(deleteTarget.amount || 0).toLocaleString('en-IN')}` : ''}
        maxWidth={440}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              disabled={deleteSubmitting}
              onClick={() => setDeleteTarget(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              disabled={deleteSubmitting}
              onClick={handleConfirmDelete}
              style={{ padding: '6px 16px', fontSize: 13, fontWeight: 700, background: '#dc2626', borderColor: '#dc2626' }}
            >
              {deleteSubmitting ? 'Deleting...' : 'Delete Payment'}
            </button>
          </div>
        }
      >
        {deleteTarget && (
          <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
            Are you sure you want to delete this payment record for <strong>{deleteTarget.workorder}</strong>?
          </div>
        )}
      </Modal>
    </div>
  );
}

export default VendorPaymentView;
