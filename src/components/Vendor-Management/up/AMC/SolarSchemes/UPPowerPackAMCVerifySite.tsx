import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../../common';
import {
  upPowerPackAmcAdminService,
  resolveUpAmcMediaUrl,
  formatUpAmcStatusLabel,
  type UpPowerPackAmcReportRecord,
} from '../../up-services';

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
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 1280px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 480px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: 1fr;
    }
  }

  .solar-erp-page .asw-bifurcation-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 0px;
    flex-wrap: wrap;
  }
  .solar-erp-page .asw-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 9999px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid var(--ax-border, #cbd5e1);
    background: var(--ax-surface, #ffffff);
    color: var(--ax-text-muted, #64748b);
  }
  .solar-erp-page .asw-pill-btn:hover {
    border-color: var(--ax-accent, #2563eb);
    color: var(--ax-accent, #2563eb);
  }
  .solar-erp-page .asw-pill-btn.active {
    background: var(--ax-gradient-accent, var(--ax-accent, #2563eb)) !important;
    color: var(--ax-on-accent, #ffffff) !important;
    border-color: transparent !important;
    box-shadow: var(--ax-glow-accent, 0 2px 4px rgba(37, 99, 235, 0.2)) !important;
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

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ───────── Top KPI Card Component ───────── */
function KpiCard({
  icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: ReactNode;
  tone: 'accent' | 'cyan' | 'amber' | 'emerald' | 'violet';
  label: string;
  value: number | string;
  sub?: string;
}) {
  const toneMap = {
    accent: { bg: 'rgba(37,99,235,0.08)', text: '#2563eb', border: '#bfdbfe' },
    cyan: { bg: 'rgba(8,145,178,0.08)', text: '#0891b2', border: '#a5f3fc' },
    amber: { bg: 'rgba(245,158,11,0.08)', text: '#f59e0b', border: '#fde68a' },
    emerald: { bg: 'rgba(16,185,129,0.08)', text: '#10b981', border: '#a7f3d0' },
    violet: { bg: 'rgba(139,92,246,0.08)', text: '#8b5cf6', border: '#ddd6fe' },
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
    </div>
  );
}

/* ───────── Lightbox Component ───────── */
function MediaLightbox({ url, onClose }: { url: string; onClose: () => void }) {
  const isPdf = /\.pdf($|\?)/i.test(url);
  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative',
          maxWidth: '90vw',
          maxHeight: '90vh',
          background: '#ffffff',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Inspection Document / Photo Preview</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 18,
              cursor: 'pointer',
              color: '#64748b',
              padding: '2px 8px',
            }}
          >
            ✕
          </button>
        </div>
        <div style={{ padding: 12, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {isPdf ? (
            <iframe src={url} title="PDF Preview" style={{ width: '80vw', height: '75vh', border: 'none' }} />
          ) : (
            <img src={url} alt="Full Preview" style={{ maxWidth: '80vw', maxHeight: '75vh', objectFit: 'contain' }} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function UPPowerPackAMCVerifySite() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');
  const [pendingReports, setPendingReports] = useState<UpPowerPackAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpPowerPackAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Modals state
  const [selectedRowForDetails, setSelectedRowForDetails] = useState<UpPowerPackAmcReportRecord | null>(null);
  const [selectedRowForVerify, setSelectedRowForVerify] = useState<UpPowerPackAmcReportRecord | null>(null);
  const [verifyStatusAction, setVerifyStatusAction] = useState<1 | 2>(1);
  const [verifyRemarksInput, setVerifyRemarksInput] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Fetch View Installation Reports
  const fetchInstallations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upPowerPackAmcAdminService.getViewInstallation();
      setPendingReports(res.pending || []);
      setVerifiedReports(res.verified || []);
    } catch (err: any) {
      console.error('Failed to load UP Power Pack AMC installations:', err);
      setErrorMsg(err?.message || 'Failed to fetch Power Pack completed AMC sites.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstallations();
  }, [fetchInstallations]);

  // Current active list based on bifurcation tab
  const currentTabList = useMemo(() => {
    return activeTab === 'pending' ? pendingReports : verifiedReports;
  }, [activeTab, pendingReports, verifiedReports]);

  // Distinct districts from current active list
  const districtList = useMemo(() => {
    const set = new Set<string>();
    currentTabList.forEach((r) => {
      const dist = (r.district || '').trim();
      if (dist) set.add(dist);
    });
    return Array.from(set).sort();
  }, [currentTabList]);

  // Filtered dataset
  const filteredList = useMemo(() => {
    let list = currentTabList;

    if (districtFilter !== 'all') {
      list = list.filter((r) => (r.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r) => {
      const idStr = String(r.id);
      const site = (r.site_name || '').toLowerCase();
      const applicant = (r.applicant_name || r.beneficiary_name || r.contact_person || '').toLowerCase();
      const mobile = (r.contact_number || r.beneficiary_contact || '').toLowerCase();
      const dist = (r.district || '').toLowerCase();
      const meter = (r.solar_meter_no || r.inverter_no || r.panel_no || r.battery_no || '').toLowerCase();
      const remarks = (r.remarks || r.inst_remarks || '').toLowerCase();
      const verifyBy = (r.verify_by || '').toLowerCase();

      return (
        idStr.includes(q) ||
        site.includes(q) ||
        applicant.includes(q) ||
        mobile.includes(q) ||
        dist.includes(q) ||
        meter.includes(q) ||
        remarks.includes(q) ||
        verifyBy.includes(q)
      );
    });
  }, [currentTabList, districtFilter, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Handle Verify Submission
  const handleVerifySubmit = async () => {
    if (!selectedRowForVerify) return;
    if (verifyStatusAction === 2 && !verifyRemarksInput.trim()) {
      alert('Remarks are required when rejecting an AMC report.');
      return;
    }

    setSubmittingAction(true);
    setErrorMsg('');
    try {
      const res = await upPowerPackAmcAdminService.verifyStatus(
        selectedRowForVerify.id,
        verifyStatusAction,
        verifyRemarksInput.trim()
      );

      setSuccessMsg(res.message || `Site ${selectedRowForVerify.id} status updated successfully!`);
      setSelectedRowForVerify(null);
      setVerifyRemarksInput('');
      setVerifyStatusAction(1);
      fetchInstallations();
    } catch (err: any) {
      console.error('Failed to verify status:', err);
      alert(err?.message || 'Failed to update verification status.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // Export columns
  const exportCols: ExportColumn<UpPowerPackAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpPowerPackAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx) => String(idx + 1) },
      { header: 'ID', accessor: (r) => String(r.id || '') },
      { header: 'State', accessor: (r) => r.state || 'Uttar Pradesh' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Site Name', accessor: (r) => r.site_name || '—' },
      { header: 'Beneficiary Name', accessor: (r) => r.applicant_name || r.beneficiary_name || r.contact_person || '—' },
      { header: 'Contact No.', accessor: (r) => r.contact_number || r.beneficiary_contact || '—' },
      { header: 'Inverter No', accessor: (r) => r.inverter_no || '—' },
      { header: 'Panel No', accessor: (r) => r.panel_no || '—' },
      { header: 'Battery No', accessor: (r) => r.battery_no || '—' },
      { header: 'Solar Meter No', accessor: (r) => r.solar_meter_no || '—' },
      { header: 'AMC Date', accessor: (r) => r.amc_date || '—' },
      { header: 'Latitude', accessor: (r) => String(r.latitude || '—') },
      { header: 'Longitude', accessor: (r) => String(r.longitude || '—') },
      { header: 'Vendor Remarks', accessor: (r) => r.remarks || r.inst_remarks || '—' },
      { header: 'AMC Status', accessor: (r) => formatUpAmcStatusLabel(r.amc_status ?? r.amc_type, '—') },
      { header: 'Verify Status', accessor: (r) => (Number(r.verify_status) === 1 ? 'Approved' : Number(r.verify_status) === 2 ? 'Rejected' : 'Pending') },
    ];

    if (activeTab === 'approved_rejected') {
      base.push(
        { header: 'Verify By', accessor: (r) => r.verify_by || '—' },
        { header: 'Verify Remarks', accessor: (r) => r.verify_remarks || '—' }
      );
    }

    return base;
  }, [activeTab]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_PowerPack_AMC_Verify_${activeTab}`;
  const fileTitle = `UP Power Pack AMC Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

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

  // Helper to render image cell with thumbnail & lightbox
  const renderImageThumbnail = (imgSrc?: string | null, label = 'Photo') => {
    if (!imgSrc || imgSrc === '—' || String(imgSrc).trim() === '' || String(imgSrc).toLowerCase() === 'null') {
      return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;
    }
    const fullUrl = resolveUpAmcMediaUrl(imgSrc, 'powerpack');
    const isPdf = /\.pdf($|\?)/i.test(imgSrc);

    if (isPdf) {
      return (
        <a
          href={fullUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#2563eb',
            textDecoration: 'none',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          PDF ↗
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setLightboxUrl(fullUrl)}
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          padding: 2,
          background: '#ffffff',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.15s ease',
        }}
        title={`Click to view ${label}`}
      >
        <img
          src={fullUrl}
          alt={label}
          style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
          }}
        />
      </button>
    );
  };

  // Top KPI values
  const totalSiteCount = pendingReports.length + verifiedReports.length;
  const installedCount = totalSiteCount;
  const pendingCount = pendingReports.length;
  const approvedCount = verifiedReports.filter((s) => Number(s.verify_status) === 1).length;
  const rejectedCount = verifiedReports.filter((s) => Number(s.verify_status) === 2).length;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="UP Power Pack Completed AMC Sites"
        subtitle="View Completed UP Solar Power Pack AMC Sites · Report Wise Bifurcation & Quality Audit Verification"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Power Pack AMC', href: '/vendor-management/up/powerpack/amc/view-assign-site' },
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
              to="/vendor-management/up/powerpack/amc/view-assign-site"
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

      {/* ── Status Feedback Banners ── */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── Top 5 KPI Metric Cards ── */}
      <div className="asw-cards-row">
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
          sub="Solar Power Pack Systems"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Completed Submissions"
          value={installedCount}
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
        />
      </div>

      {/* ── Report Wise Bifurcation Section ── */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', marginBottom: 8 }}>
          Report Wise Bifurcation:
        </div>
        <div className="asw-bifurcation-row">
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('pending');
              pagination.setPage(1);
            }}
          >
            Verification Pending
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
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
            Approved / Rejected Power Pack Data
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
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
              {activeTab === 'pending' ? 'UP Power Pack Solar AMC Pending Verification' : 'UP Power Pack Solar AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} site{filteredList.length === 1 ? '' : 's'} with system service checklist & photographic proof
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="powerpack_verify_district_filter"
                  className="ax-input ax-input--sm"
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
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

              {(searchQuery.trim() !== '' || districtFilter !== 'all') && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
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
                placeholder="Search site, beneficiary, meter..."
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
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2100 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">ID</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Beneficiary / Contact</th>
                <th className="ax-table__th">Contact No.</th>
                <th className="ax-table__th">Inverter No</th>
                <th className="ax-table__th">Panel No</th>
                <th className="ax-table__th">Battery No</th>
                <th className="ax-table__th">Solar Meter No</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>System Photo</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Inverter Photo</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Panel Photo</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Battery Photo</th>
                <th className="ax-table__th">Vendor Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Verify Status</th>

                {/* In approved_rejected: Verify By & Verify Remarks, ONLY NO ACTION */}
                {activeTab === 'approved_rejected' ? (
                  <>
                    <th className="ax-table__th">Verify By</th>
                    <th className="ax-table__th">Verify Remarks</th>
                  </>
                ) : (
                  <th className="ax-table__th" style={{ textAlign: 'center', width: 140 }}>Action</th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 22} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading Power Pack AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 22} style={centerCell}>
                    <TableEmptyState
                      title="No verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpPowerPackAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
                  const lat = row.latitude;
                  const lng = row.longitude;
                  const hasGps = lat && lng && lat !== '0.0' && lng !== '0.0';
                  const contactPerson = row.applicant_name || row.beneficiary_name || row.contact_person || '—';

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

                      {/* 2. ID */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.id}
                      </td>

                      {/* 3. State */}
                      <td className="ax-table__td">{row.state || 'Uttar Pradesh'}</td>

                      {/* 4. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.district || '—'}
                      </td>

                      {/* 5. Site Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                        {row.site_name || '—'}
                      </td>

                      {/* 6. Beneficiary / Contact */}
                      <td className="ax-table__td">{contactPerson}</td>

                      {/* 7. Contact No. */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.contact_number || row.beneficiary_contact || '—'}
                      </td>

                      {/* 8. Inverter No */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.inverter_no || '—'}
                      </td>

                      {/* 9. Panel No */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.panel_no || '—'}
                      </td>

                      {/* 10. Battery No */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.battery_no || '—'}
                      </td>

                      {/* 11. Solar Meter No */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.solar_meter_no || '—'}
                      </td>

                      {/* 12. AMC Date */}
                      <td className="ax-table__td" style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
                        {row.amc_date || '—'}
                      </td>

                      {/* 13. Latitude */}
                      <td className="ax-table__td">
                        {hasGps ? (
                          <a
                            href={`https://maps.google.com/?q=${lat},${lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12, textDecoration: 'none' }}
                            title="View GPS location in Google Maps"
                          >
                            {lat} ↗
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>{lat || '—'}</span>
                        )}
                      </td>

                      {/* 14. Longitude */}
                      <td className="ax-table__td">
                        {hasGps ? (
                          <a
                            href={`https://maps.google.com/?q=${lat},${lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12, textDecoration: 'none' }}
                            title="View GPS location in Google Maps"
                          >
                            {lng} ↗
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>{lng || '—'}</span>
                        )}
                      </td>

                      {/* 15. System Photo */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.system_image, 'System Photo')}
                      </td>

                      {/* 16. Inverter Photo */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.inverter_image, 'Inverter Photo')}
                      </td>

                      {/* 17. Panel Photo */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.panel_image, 'Panel Photo')}
                      </td>

                      {/* 18. Battery Photo */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.battery_image, 'Battery Photo')}
                      </td>

                      {/* 19. Vendor Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>
                        {row.remarks || row.inst_remarks || '—'}
                      </td>

                      {/* 20. AMC Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 700,
                            background: '#dcfce7',
                            color: '#15803d',
                            border: '1px solid #bbf7d0',
                          }}
                        >
                          {formatUpAmcStatusLabel(row.amc_status ?? row.amc_type, '—')}
                        </span>
                      </td>

                      {/* 21. Verify Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {verifyStatus === 1 ? (
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: 12,
                              fontSize: 11,
                              fontWeight: 700,
                              background: '#ecfdf5',
                              color: '#065f46',
                              border: '1px solid #a7f3d0',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                            Approved
                          </span>
                        ) : verifyStatus === 2 ? (
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: 12,
                              fontSize: 11,
                              fontWeight: 700,
                              background: '#fef2f2',
                              color: '#991b1b',
                              border: '1px solid #fecaca',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444' }} />
                            Rejected
                          </span>
                        ) : (
                          <span
                            style={{
                              padding: '3px 10px',
                              borderRadius: 12,
                              fontSize: 11,
                              fontWeight: 700,
                              background: '#fffbeb',
                              color: '#92400e',
                              border: '1px solid #fde68a',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b' }} />
                            Pending
                          </span>
                        )}
                      </td>

                      {/* 22 & 23: In approved_rejected tab: Verify By and Verify Remarks; NO ACTION */}
                      {activeTab === 'approved_rejected' ? (
                        <>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                            {row.verify_by || 'Admin'}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 220, fontSize: 12, color: 'var(--ax-text-muted)' }}>
                            {row.verify_remarks || row.remarks || '—'}
                          </td>
                        </>
                      ) : (
                        /* In pending tab: Action column with Details and Verify buttons */
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => setSelectedRowForDetails(row)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                padding: '3px 8px',
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              Details
                            </button>
                            <button
                              type="button"
                              className="ax-btn ax-btn--primary ax-btn--xs"
                              onClick={() => {
                                setSelectedRowForVerify(row);
                                setVerifyStatusAction(1);
                                setVerifyRemarksInput('');
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                padding: '3px 8px',
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                              Verify
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Table Footer & Left Pagination ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
            />
          </div>
        </div>
      </section>

      {/* ── Full Details Modal (Portal) ── */}
      {selectedRowForDetails && (
        <PowerPackInspectionModal
          row={selectedRowForDetails}
          onClose={() => setSelectedRowForDetails(null)}
          onOpenMedia={(url) => setLightboxUrl(url)}
        />
      )}

      {/* ── Quick Verify Status Action Modal (Portal) ── */}
      {selectedRowForVerify && (
        <VerifyActionModal
          row={selectedRowForVerify}
          status={verifyStatusAction}
          remarks={verifyRemarksInput}
          submitting={submittingAction}
          onChangeStatus={setVerifyStatusAction}
          onChangeRemarks={setVerifyRemarksInput}
          onSubmit={handleVerifySubmit}
          onClose={() => setSelectedRowForVerify(null)}
        />
      )}

      {/* ── Media Lightbox ── */}
      {lightboxUrl && <MediaLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
    </div>
  );
}

/* ───────── Deep Inspection Modal Component ───────── */
function PowerPackInspectionModal({
  row,
  onClose,
  onOpenMedia,
}: {
  row: UpPowerPackAmcReportRecord;
  onClose: () => void;
  onOpenMedia: (url: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  const images = [
    { label: 'System Overview Photo', src: row.system_image },
    { label: 'Solar Inverter Photo', src: row.inverter_image },
    { label: 'Solar PV Panels Photo', src: row.panel_image },
    { label: 'Battery Bank Photo', src: row.battery_image },
    { label: 'Net / Solar Meter Photo', src: row.net_meter_image },
    { label: 'Data Logger Photo', src: row.logger_image },
  ];

  const lat = row.latitude;
  const lng = row.longitude;
  const hasGps = lat && lng && lat !== '0.0' && lng !== '0.0';

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth: 880, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
              UP Power Pack AMC Site Inspection {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Site: {row.site_name || '—'} · District: {row.district || '—'} · Beneficiary: {row.applicant_name || row.beneficiary_name || row.contact_person || '—'}
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        <div className="ax-modal__body" style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Section 1: Site & Contact Details */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              1. Site & Contact Information
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Site Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.site_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Beneficiary / Contact:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.applicant_name || row.beneficiary_name || row.contact_person || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Contact Phone:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>
                  {row.contact_number || row.beneficiary_contact || '—'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>District & State:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.district || '—'}, {row.state || 'Uttar Pradesh'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>GPS Coordinates:</span>
                <div>
                  {hasGps ? (
                    <a
                      href={`https://maps.google.com/?q=${lat},${lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#2563eb', fontWeight: 600, fontSize: 12 }}
                    >
                      {lat}, {lng} ↗
                    </a>
                  ) : (
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>Not provided</span>
                  )}
                </div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Inspection Date:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.amc_date || '—'}</div>
              </div>
            </div>
          </div>

          {/* Section 2: Technical Parameters & Serial Numbers */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              2. Technical Equipment & Serial Numbers
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Inverter Serial No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.inverter_no || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Panel Serial No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.panel_no || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Battery Serial No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.battery_no || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Solar Meter No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.solar_meter_no || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Net / Smart Meter No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.net_meter_no || row.smart_meter_no || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Data Logger No:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.logger_no || '—'}</div>
              </div>
            </div>
          </div>

          {/* Section 3: Photographic Evidences */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              3. AMC Inspection Photographic Evidences
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
              {images.map((img, i) => {
                const fullUrl = img.src ? resolveUpAmcMediaUrl(img.src, 'powerpack') : null;
                return (
                  <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, background: '#f8fafc' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 6, minHeight: 28 }}>
                      {img.label}
                    </div>
                    {fullUrl ? (
                      <div
                        onClick={() => onOpenMedia(fullUrl)}
                        style={{
                          height: 110,
                          borderRadius: 6,
                          overflow: 'hidden',
                          cursor: 'pointer',
                          background: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #cbd5e1',
                        }}
                      >
                        <img
                          src={fullUrl}
                          alt={img.label}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          height: 110,
                          borderRadius: 6,
                          background: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#94a3b8',
                          fontSize: 12,
                        }}
                      >
                        No image uploaded
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {(row.remarks || row.inst_remarks) && (
            <div style={{ marginTop: 16, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}>
              <strong>Vendor Remarks:</strong> {row.remarks || row.inst_remarks}
            </div>
          )}

          {row.verify_remarks && (
            <div style={{ marginTop: 12, background: '#eff6ff', padding: 12, borderRadius: 8, border: '1px solid #bfdbfe', fontSize: 12, color: '#1e40af' }}>
              <strong>QA Verification Remarks (by {row.verify_by || 'Admin'}):</strong> {row.verify_remarks}
            </div>
          )}
        </div>

        <div className="ax-modal__footer">
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ───────── Quick Verify Status Action Modal ───────── */
function VerifyActionModal({
  row,
  status,
  remarks,
  submitting,
  onChangeStatus,
  onChangeRemarks,
  onSubmit,
  onClose,
}: {
  row: UpPowerPackAmcReportRecord;
  status: 1 | 2;
  remarks: string;
  submitting: boolean;
  onChangeStatus: (s: 1 | 2) => void;
  onChangeRemarks: (r: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div ref={dialogRef} className="ax-modal__dialog" style={{ maxWidth: 520 }}>
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
              Verify Power Pack AMC Site {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Site: {row.site_name || '—'} · District: {row.district || '—'}
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        <div className="ax-modal__body" style={{ padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong)', marginBottom: 8 }}>
              Verification Decision <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: 16 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: status === 1 ? '2px solid #10b981' : '1px solid #cbd5e1',
                  background: status === 1 ? '#ecfdf5' : '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                  color: status === 1 ? '#065f46' : '#475569',
                }}
              >
                <input
                  type="radio"
                  name="verify_decision"
                  checked={status === 1}
                  onChange={() => onChangeStatus(1)}
                  style={{ accentColor: '#10b981' }}
                />
                Approve (Valid Inspection)
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: status === 2 ? '2px solid #ef4444' : '1px solid #cbd5e1',
                  background: status === 2 ? '#fef2f2' : '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                  color: status === 2 ? '#991b1b' : '#475569',
                }}
              >
                <input
                  type="radio"
                  name="verify_decision"
                  checked={status === 2}
                  onChange={() => onChangeStatus(2)}
                  style={{ accentColor: '#ef4444' }}
                />
                Reject (Require Rework)
              </label>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong)', marginBottom: 6 }}>
              Verification Remarks {status === 2 && <span style={{ color: '#ef4444' }}>*</span>}
            </label>
            <textarea
              className="ax-input"
              rows={3}
              value={remarks}
              onChange={(e) => onChangeRemarks(e.target.value)}
              placeholder={status === 2 ? 'Specify reason for rejection...' : 'Optional approval notes or observations...'}
              style={{ width: '100%', fontSize: 13 }}
            />
          </div>
        </div>

        <div className="ax-modal__footer">
          <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="button"
            className={`ax-btn ax-btn--sm ${status === 1 ? 'ax-btn--primary' : 'ax-btn--danger'}`}
            onClick={onSubmit}
            disabled={submitting}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            {submitting && <span className="ax-spinner" />}
            {status === 1 ? 'Confirm Approval' : 'Confirm Rejection'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
