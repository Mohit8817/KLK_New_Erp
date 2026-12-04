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
  upKusumCAmcAdminService,
  resolveUpAmcMediaUrl,
  formatUpAmcStatusLabel,
  type UpKusumCAmcAssignedRecord,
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
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (max-width: 992px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 520px) {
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
    </div>
  );
}

/* ───────── Lightbox Modal Component ───────── */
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
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Document Preview</span>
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

/* ───────── Image Cell Component ───────── */
function MediaThumbnail({ url, onOpen }: { url: string; onOpen: () => void }) {
  const isPdf = /\.pdf($|\?)/i.test(url);
  const isImage = /\.(jpg|jpeg|png|webp|gif)($|\?)/i.test(url);

  return (
    <div
      onClick={onOpen}
      title="Click to preview file"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        cursor: 'pointer',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.06)';
        e.currentTarget.style.borderColor = '#2563eb';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
    >
      {isImage ? (
        <img
          src={url}
          alt="Thumbnail"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
            if (e.currentTarget.parentElement) {
              const span = document.createElement('span');
              span.innerText = 'IMG';
              span.style.fontSize = '10px';
              span.style.fontWeight = '700';
              span.style.color = '#2563eb';
              e.currentTarget.parentElement.appendChild(span);
            }
          }}
        />
      ) : isPdf ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} style={{ width: 16, height: 16 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 8, fontWeight: 700, color: '#ef4444', lineHeight: 1 }}>PDF</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={2} style={{ width: 16, height: 16 }}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span style={{ fontSize: 8, fontWeight: 700, color: '#2563eb', lineHeight: 1 }}>DOC</span>
        </div>
      )}
    </div>
  );
}

export function UPKusumCAMCViewAssignSite() {
  const [data, setData] = useState<UpKusumCAmcAssignedRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Selected assign record for beneficiaries drill-down modal
  const [selectedRecordForDetails, setSelectedRecordForDetails] = useState<UpKusumCAmcAssignedRecord | null>(null);

  // Fetch View Assign
  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const records = await upKusumCAmcAdminService.getViewAssign();
      setData(records || []);
    } catch (err: any) {
      console.error('Failed to load UP Kusum C AMC assignments:', err);
      setErrorMsg(err?.message || 'Failed to fetch assigned Kusum C AMC sites.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Distinct districts
  const districtList = useMemo(() => {
    const set = new Set<string>();
    data.forEach((r) => {
      const dist = (r.district || '').trim();
      if (dist) set.add(dist);
    });
    return Array.from(set).sort();
  }, [data]);

  // Filtered dataset
  const filtered = useMemo(() => {
    let list = data;

    if (districtFilter !== 'all') {
      list = list.filter((r) => (r.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r) => {
      const applicant = (r.applicant_name || '').toLowerCase();
      const vendorName = (r.vendor_name || r.vendors?.name || '').toLowerCase();
      const dist = (r.district || '').toLowerCase();
      const state = (r.state || '').toLowerCase();
      const project = (r.project || '').toLowerCase();
      const purpose = (r.purpose || '').toLowerCase();
      const remarks = (r.remarks || '').toLowerCase();
      const idStr = String(r.id);
      return (
        applicant.includes(q) ||
        vendorName.includes(q) ||
        dist.includes(q) ||
        state.includes(q) ||
        project.includes(q) ||
        purpose.includes(q) ||
        remarks.includes(q) ||
        idStr.includes(q)
      );
    });
  }, [data, districtFilter, searchQuery]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  // Top KPI Metrics
  const metrics = useMemo(() => {
    const total = data.length;
    let totalPumps = 0;
    const vendorSet = new Set<string>();
    const districtSet = new Set<string>();

    data.forEach((r) => {
      const count = Number(r.site_count) || (Array.isArray(r.site_id) ? r.site_id.length : (r.site_details ? r.site_details.length : 1));
      totalPumps += count;
      const v = r.vendor_name || r.vendors?.name;
      if (v) vendorSet.add(v);
      if (r.district && r.district.trim()) districtSet.add(r.district.trim());
    });

    return {
      total,
      totalPumps,
      uniqueDistricts: districtSet.size,
      uniqueVendors: vendorSet.size,
    };
  }, [data]);

  // Export Columns definition
  const exportCols: ExportColumn<UpKusumCAmcAssignedRecord>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => String(idx + 1) },
      { header: 'ID', accessor: (r) => String(r.id || '') },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type || r.amc_status, 'Monthly') },
      { header: 'State', accessor: (r) => r.state || 'Uttar Pradesh' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Purpose / Project', accessor: (r) => r.purpose || r.project || 'PM-KUSUM C' },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name || r.vendors?.name || '—' },
      {
        header: 'Total Sites',
        accessor: (r) =>
          String(Number(r.site_count) || (Array.isArray(r.site_id) ? r.site_id.length : (r.site_details ? r.site_details.length : 1))),
      },
      { header: 'Assigned Date', accessor: (r) => r.amc_date || r.created_at || '—' },
      { header: 'Remarks', accessor: (r) => r.remarks || '—' },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_KusumC_AMC_View_Assign_${stamp}`;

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

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return (column.accessor as any)(row, index);
    return (row as unknown as Record<string, unknown>)[column.accessor as string];
  };

  const escapeExportValue = (value: unknown) => (value === null || value === undefined ? '' : String(value));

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
        title="View Assign UP Kusum C Site"
        subtitle="View Assign UP Kusum C Solar Pump AMC Allocations · Detailed Vendor Bifurcation & Quality Audit"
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
              onClick={loadData}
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
              to="/vendor-management/up/kusumc/amc/assign-site"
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
              + Assign Site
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

      {/* ── Top 4 KPI Metrics ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          }
          tone="accent"
          label="Total Allocations"
          value={metrics.total}
          sub="AMC Assignment Batches"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          tone="cyan"
          label="Total Pumps / Sites"
          value={metrics.totalPumps}
          sub="Assigned beneficiaries"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          }
          tone="emerald"
          label="Unique Districts"
          value={metrics.uniqueDistricts}
          sub="Geographical coverage"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
          tone="amber"
          label="Active Vendors"
          value={metrics.uniqueVendors}
          sub="Service delivery partners"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Assign Kusum C Amc Site</h2>
            <p className="ax-card__subtitle">
              Showing {filtered.length} allocation{filtered.length === 1 ? '' : 's'} with pump-wise beneficiary details
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="kusumc_amc_district_filter"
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
                placeholder="Search vendor, district, applicant..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filtered, exportCols)}
                onExportCSV={() => exportToCSV(filtered, exportCols, fileBase)}
                onExportExcel={() => exportToExcel(filtered, exportCols, fileBase)}
                onExportPDF={() => exportToPDF(filtered, exportCols, 'UP Kusum-C AMC Allocations')}
              />
            </div>
          </div>
        </div>

        {/* ── Table Wrap (Fully scrollable horizontally) ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1500 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">Amc Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Dept / Project</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Total Pumps / Sites</th>
                <th className="ax-table__th">Assigned Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Document File</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 120 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading UP Kusum C AMC assignments...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={11} style={centerCell}>
                    <TableEmptyState
                      title="No assigned AMC sites found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'Click "+ Assign Site" to create a new AMC allocation.'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpKusumCAmcAssignedRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const siteList = Array.isArray(row.site_details) && row.site_details.length > 0
                    ? row.site_details
                    : Array.isArray(row.site_id)
                    ? row.site_id
                    : [];
                  const pumpCount = Number(row.site_count) || siteList.length || 1;
                  const vendorName = row.vendor_name || row.vendors?.name || '—';
                  const docUrl = row.image || row.file || row.amc_file;
                  const resolvedDocUrl = docUrl ? resolveUpAmcMediaUrl(docUrl, 'kusumc') : null;

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

                      {/* 2. Amc Type */}
                      <td className="ax-table__td">
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '3px 8px',
                            borderRadius: 6,
                            background: '#eff6ff',
                            color: '#2563eb',
                            fontSize: 12,
                            fontWeight: 600,
                            border: '1px solid #bfdbfe',
                          }}
                        >
                          {formatUpAmcStatusLabel(row.amc_type || row.amc_status, 'Monthly')}
                        </span>
                      </td>

                      {/* 3. State */}
                      <td className="ax-table__td" style={{ fontWeight: 500 }}>
                        {row.state || 'Uttar Pradesh'}
                      </td>

                      {/* 4. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.district || '—'}
                      </td>

                      {/* 5. Dept / Project */}
                      <td className="ax-table__td">
                        <span style={{ fontSize: 13, color: 'var(--ax-text-strong)' }}>
                          {row.purpose || row.project || 'PM-KUSUM C (Solar Agriculture Pumps)'}
                        </span>
                      </td>

                      {/* 6. Vendor Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                        {vendorName}
                      </td>

                      {/* 7. Total Pumps / Sites */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedRecordForDetails(row)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '4px 10px',
                            borderRadius: 20,
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            color: '#166534',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#dcfce7';
                            e.currentTarget.style.borderColor = '#86efac';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#f0fdf4';
                            e.currentTarget.style.borderColor = '#bbf7d0';
                          }}
                          title="Click to view detailed farmer list"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 13, height: 13 }}>
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                          </svg>
                          <span>{pumpCount} Farmer(s)</span>
                          <span style={{ fontSize: 10, opacity: 0.8 }}>↗</span>
                        </button>
                      </td>

                      {/* 8. Assigned Date */}
                      <td className="ax-table__td" style={{ fontSize: 13, color: 'var(--ax-text-muted)' }}>
                        {row.amc_date || row.created_at || '—'}
                      </td>

                      {/* 9. Document File */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {resolvedDocUrl ? (
                          <MediaThumbnail url={resolvedDocUrl} onOpen={() => setLightboxUrl(resolvedDocUrl)} />
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>—</span>
                        )}
                      </td>

                      {/* 10. Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12, color: 'var(--ax-text-muted)' }}>
                        {row.remarks || '—'}
                      </td>

                      {/* 11. Action */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--secondary ax-btn--xs"
                          onClick={() => setSelectedRecordForDetails(row)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '4px 10px',
                            fontWeight: 600,
                            fontSize: 12,
                          }}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 13, height: 13 }}>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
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

      {/* ── Beneficiaries Drill-Down Modal (Portal) ── */}
      {selectedRecordForDetails && (
        <BeneficiaryDetailsModal
          record={selectedRecordForDetails}
          onClose={() => setSelectedRecordForDetails(null)}
          onOpenMedia={(url) => setLightboxUrl(url)}
        />
      )}

      {/* ── Media Lightbox ── */}
      {lightboxUrl && <MediaLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}
    </div>
  );
}

/* ───────── Drill-Down Modal for Farmers / Pumps in this Allocation ───────── */
function BeneficiaryDetailsModal({
  record,
  onClose,
  onOpenMedia,
}: {
  record: UpKusumCAmcAssignedRecord;
  onClose: () => void;
  onOpenMedia: (url: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  const farmersList = useMemo(() => {
    if (Array.isArray(record.site_details) && record.site_details.length > 0) {
      return record.site_details;
    }
    if (Array.isArray(record.site_id)) {
      return record.site_id
        .filter((s) => s && typeof s === 'object')
        .map((s) => s);
    }
    return [];
  }, [record]);

  const [modalSearch, setModalSearch] = useState('');
  const filteredFarmers = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    if (!q) return farmersList;
    return farmersList.filter((f: any) => {
      const name = (f.farmer_name || f.f_farmer_name || '').toLowerCase();
      const father = (f.father_name || f.f_father_name || '').toLowerCase();
      const village = (f.village || '').toLowerCase();
      const phone = (f.contact || f.farmer_mobile || '').toLowerCase();
      const pump = (f.pump_capacity || '').toLowerCase();
      return name.includes(q) || father.includes(q) || village.includes(q) || phone.includes(q) || pump.includes(q);
    });
  }, [farmersList, modalSearch]);

  const docUrl = record.image || record.file || record.amc_file;
  const resolvedDoc = docUrl ? resolveUpAmcMediaUrl(docUrl, 'kusumc') : null;

  return createPortal(
    <div className="ax-modal" role="dialog" aria-modal="true">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div
        ref={dialogRef}
        className="ax-modal__dialog"
        style={{ maxWidth: 960, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Modal Header */}
        <div className="ax-modal__header">
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
              UP Kusum C AMC Allocation Beneficiary Details
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Allocation ID {record.id} · Vendor: {record.vendor_name || record.vendors?.name || '—'} · District: {record.district || '—'}
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        {/* Modal Body */}
        <div className="ax-modal__body" style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {/* Top metadata pill block */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              padding: 14,
              borderRadius: 10,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              marginBottom: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>AMC Type</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                {formatUpAmcStatusLabel(record.amc_type || record.amc_status, 'Monthly')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Assigned Date</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
                {record.amc_date || record.created_at || '—'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Total Beneficiaries</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#059669', marginTop: 2 }}>
                {farmersList.length} Pump Site(s)
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Supporting Document</div>
              <div style={{ marginTop: 2 }}>
                {resolvedDoc ? (
                  <button
                    type="button"
                    onClick={() => onOpenMedia(resolvedDoc)}
                    style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      color: '#2563eb',
                      padding: '2px 8px',
                      borderRadius: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    View Document ↗
                  </button>
                ) : (
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>None</span>
                )}
              </div>
            </div>
          </div>

          {/* Search bar inside modal */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
              Allocated Beneficiary Farmers ({filteredFarmers.length})
            </div>
            <div style={{ width: 220 }}>
              <SearchInput
                value={modalSearch}
                onChange={setModalSearch}
                placeholder="Search within farmers..."
                size="sm"
              />
            </div>
          </div>

          {/* Beneficiaries Table */}
          {filteredFarmers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 16px', color: 'var(--ax-text-muted)' }}>
              No individual pump beneficiary records detailed in this allocation payload.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
              <table className="ax-table ax-table--hover" style={{ margin: 0, fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead className="ax-table__head">
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={{ width: 50, textAlign: 'center' }}>Sr. No.</th>
                    <th>Farmer Name</th>
                    <th>Father Name</th>
                    <th>Village</th>
                    <th>Contact No.</th>
                    <th>Pump Capacity</th>
                    <th>Application / Reg. ID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFarmers.map((farmer: any, index: number) => {
                    const name = farmer.farmer_name || farmer.f_farmer_name || '—';
                    const father = farmer.father_name || farmer.f_father_name || '—';
                    const village = farmer.village || farmer.block || '—';
                    const contact = farmer.contact || farmer.farmer_mobile || farmer.mobile || '—';
                    const capacity = farmer.pump_capacity || farmer.pump_details || '—';
                    const regId = farmer.registration_no || farmer.app_id || farmer.id || '—';

                    return (
                      <tr key={farmer.id || index}>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{index + 1}</td>
                        <td style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{name}</td>
                        <td>{father}</td>
                        <td>{village}</td>
                        <td>{contact}</td>
                        <td>
                          <span
                            style={{
                              padding: '2px 6px',
                              borderRadius: 4,
                              background: '#f1f5f9',
                              fontWeight: 600,
                              color: '#475569',
                            }}
                          >
                            {capacity}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'monospace', color: '#2563eb' }}>{regId}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {record.remarks && (
            <div style={{ marginTop: 14, fontSize: 12, color: 'var(--ax-text-muted)', background: '#f8fafc', padding: 10, borderRadius: 6 }}>
              <strong>Allocation Remarks:</strong> {record.remarks}
            </div>
          )}
        </div>

        {/* Modal Footer */}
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
