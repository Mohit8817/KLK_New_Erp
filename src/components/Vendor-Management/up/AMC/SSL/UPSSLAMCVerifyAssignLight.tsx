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
  upSslAmcAdminService,
  resolveUpAmcMediaUrl,
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
  formatUpAmcDoneStatus,
  formatUpAmcStatusLabel,
  type UpSslAmcReportRecord,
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
    gap: var(--ax-space-4, 14px);
    margin-bottom: var(--ax-space-5, 20px);
  }
  @media (min-width: 1024px) and (max-width: 1440px) {
    .solar-erp-page .asw-cards-row {
      gap: 12px;
      margin-bottom: 16px;
    }
  }
  @media (max-width: 1180px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
  }
  @media (max-width: 768px) {
    .solar-erp-page .asw-cards-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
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
  tone: 'accent' | 'cyan' | 'amber' | 'emerald' | 'violet' | 'red';
  label: string;
  value: number | string;
  sub?: string;
}) {
  const toneMap = {
    accent: { bg: 'rgba(37,99,235,0.12)', fg: '#2563eb' },
    cyan: { bg: 'rgba(8,145,178,0.12)', fg: '#0891b2' },
    amber: { bg: 'rgba(245,158,11,0.12)', fg: '#d97706' },
    emerald: { bg: 'rgba(16,185,129,0.12)', fg: '#059669' },
    violet: { bg: 'rgba(139,92,246,0.12)', fg: '#7c3aed' },
    red: { bg: 'rgba(239,68,68,0.12)', fg: '#dc2626' },
  }[tone];

  return (
    <div
      className="ax-card"
      style={{
        padding: '15px 18px',
        borderRadius: 12,
        border: '1px solid var(--ax-border, #e2e8f0)',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, minWidth: 0 }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            background: toneMap.bg,
            color: toneMap.fg,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            color: 'var(--ax-text-muted, #64748b)',
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>
      </div>
      <div
        className="ax-num"
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: toneMap.fg,
          lineHeight: 1.15,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
      </div>
      {sub && (
        <div
          style={{
            fontSize: 12,
            color: 'var(--ax-text-muted, #64748b)',
            marginTop: 4,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function fmtDate(val?: string | null): string {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  } catch {}
  return String(val).slice(0, 10);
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
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Inspection Photo Preview</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => downloadUpAmcMediaFile(url, 'ssl_amc_photo')}
              style={{
                fontSize: 12,
                color: '#0f766e',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #99f6e4',
                background: '#f0fdfa',
                cursor: 'pointer',
              }}
            >
              Download ⬇
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 12,
                color: '#2563eb',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #bfdbfe',
                background: '#eff6ff',
              }}
            >
              Open ↗
            </a>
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

export function UPSSLAMCVerifyAssignLight() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');
  const [pendingReports, setPendingReports] = useState<UpSslAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpSslAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Modals state
  const [selectedRowForDetails, setSelectedRowForDetails] = useState<UpSslAmcReportRecord | null>(null);
  const [selectedRowForVerify, setSelectedRowForVerify] = useState<UpSslAmcReportRecord | null>(null);
  const [verifyStatusAction, setVerifyStatusAction] = useState<1 | 2>(1);
  const [verifyRemarksInput, setVerifyRemarksInput] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Fetch View Installation Reports
  const fetchInstallations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upSslAmcAdminService.getViewInstallation();
      setPendingReports(res.pending || []);
      setVerifiedReports(res.verified || []);
    } catch (err: any) {
      console.error('Failed to load UP SSL AMC installations:', err);
      setErrorMsg(err?.message || 'Failed to fetch UP SSL completed AMC lights.');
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
      const idStr = String(r.id || '');
      const benName = String(r.beneficiary_name || '').toLowerCase();
      const benContact = String(r.beneficiary_contact || '').toLowerCase();
      const monthYr = String(r.month_year || '').toLowerCase();
      const site = String(r.site_name || '').toLowerCase();
      const dist = String(r.district || '').toLowerCase();
      const blk = String(r.block || '').toLowerCase();
      const vil = String(r.village || r.panchayat || '').toLowerCase();
      const vendor = String(r.vendors?.name || r.vendor_name || '').toLowerCase();
      const remarks = String(r.remark || r.remarks || '').toLowerCase();
      const verifyBy = String(r.verify_by || '').toLowerCase();

      return (
        idStr.includes(q) ||
        benName.includes(q) ||
        benContact.includes(q) ||
        monthYr.includes(q) ||
        site.includes(q) ||
        dist.includes(q) ||
        blk.includes(q) ||
        vil.includes(q) ||
        vendor.includes(q) ||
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
      const res = await upSslAmcAdminService.verifyStatus(
        selectedRowForVerify.id,
        verifyStatusAction,
        verifyRemarksInput.trim()
      );

      setSuccessMsg(res.message || `Light ${selectedRowForVerify.id} status updated successfully!`);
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
  const exportCols: ExportColumn<UpSslAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpSslAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? String(idx + 1) : '') },
      { header: 'AMC Type', accessor: (r) => formatUpAmcStatusLabel(r.amc_type ?? r.amc_status, 'Monthly') },
      { header: 'Months', accessor: (r) => r.month_year || (r.month && r.year ? `${r.month}-${r.year}` : '—') },
      { header: 'State', accessor: (r) => r.state || 'up' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Block', accessor: (r) => r.block || '—' },
      { header: 'Village', accessor: (r) => r.village || r.panchayat || r.site_name || '—' },
      { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name || '—' },
      { header: 'Beneficiary Contact', accessor: (r) => r.beneficiary_contact || '—' },
      { header: 'Latitude', accessor: (r) => String(r.latitude || '—') },
      { header: 'Longitude', accessor: (r) => String(r.longitude || '—') },
      { header: 'Remarks', accessor: (r) => r.remark || r.remarks || '—' },
      { header: 'AMC Date', accessor: (r) => ((r.date || r.amc_date) ? fmtDate(r.date || r.amc_date) : '—') },
      { header: 'AMC Image-1', accessor: (r) => { const s = r.image1 || r.amc_image_1 || r.light_image; return s ? resolveUpAmcMediaUrl(s, 'ssl') : '—'; } },
      { header: 'AMC Image-2', accessor: (r) => { const s = r.image2 || r.amc_image_2 || r.battery_image; return s ? resolveUpAmcMediaUrl(s, 'ssl') : '—'; } },
      { header: 'AMC Image-3', accessor: (r) => { const s = r.image3 || r.amc_image_3 || r.panel_image; return s ? resolveUpAmcMediaUrl(s, 'ssl') : '—'; } },
      { header: 'AMC Image-4', accessor: (r) => { const s = r.image4 || r.amc_image_4 || r.luminary_image; return s ? resolveUpAmcMediaUrl(s, 'ssl') : '—'; } },
      { header: 'Vendor Name', accessor: (r) => r.vendors?.name || r.vendor_name || '—' },
      { header: 'AMC Status', accessor: (r) => formatUpAmcDoneStatus(r.amc_status, 'Pending') },
      { header: 'Verify Status', accessor: (r) => (Number(r.verify_status) === 1 ? 'Approved' : Number(r.verify_status) === 2 ? 'Rejected' : 'Pending') },
    ];

    if (activeTab === 'approved_rejected') {
      base.push(
        { header: 'Verify By', accessor: (r) => String(r.verify_by ?? '—') },
        { header: 'Verify Date', accessor: (r) => r.verify_date || '—' },
        { header: 'Verify Remarks', accessor: (r) => r.verify_remarks || r.remark || r.remarks || '—' }
      );
    }

    return base;
  }, [activeTab]);

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_SSL_AMC_Verify_${activeTab}`;
  const fileTitle = `UP SSL AMC Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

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

  // Helper to render image cell with candidate URL fallback & lightbox
  const renderImageThumbnail = (imgSrc?: string | null, label = 'Photo') => {
    if (!imgSrc || imgSrc === '—' || String(imgSrc).trim() === '' || String(imgSrc).toLowerCase() === 'null') {
      return <span style={{ color: 'var(--ax-text-muted)' }}>—</span>;
    }
    const candidates = getUpAmcMediaCandidates(imgSrc, 'ssl');
    const fullUrl = candidates[0] || resolveUpAmcMediaUrl(imgSrc, 'ssl');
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
        onClick={(e) => {
          const activeSrc = e.currentTarget.querySelector('img')?.getAttribute('src');
          setLightboxUrl(activeSrc || fullUrl);
        }}
        style={{
          border: '1px solid #cbd5e1',
          borderRadius: 6,
          padding: 2,
          background: '#ffffff',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 40,
          minHeight: 40,
          transition: 'all 0.15s ease',
        }}
        title={`Click to view ${label}`}
      >
        <img
          src={fullUrl}
          alt={label}
          data-idx="0"
          style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
          onError={(e) => {
            const imgEl = e.currentTarget;
            const cur = Number(imgEl.getAttribute('data-idx') || '0');
            const next = cur + 1;
            if (next < candidates.length) {
              imgEl.setAttribute('data-idx', String(next));
              imgEl.src = candidates[next];
              return;
            }
            imgEl.style.display = 'none';
            const parent = imgEl.parentElement;
            if (parent && !parent.querySelector('.media-fallback-tag')) {
              const span = document.createElement('span');
              span.className = 'media-fallback-tag';
              span.textContent = 'View ↗';
              span.style.cssText = 'font-size:10px;font-weight:700;color:#2563eb;padding:2px 4px;';
              parent.appendChild(span);
            }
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
        title="UP SSL Completed AMC Lights"
        subtitle="View Completed UP SSL Street Lights · Report Wise Bifurcation & Quality Audit Verification"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Up SSL AMC', href: '/vendor-management/up/ssl/amc/view-assign-light' },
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
              to="/vendor-management/up/ssl/amc/view-assign-light"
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
              View Assign Lights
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
          label="Total AMC Lights"
          value={totalSiteCount}
          sub="Solar Street Light Assets"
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
          tone="red"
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
            Approved / Rejected SSL Data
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
              {activeTab === 'pending' ? 'UP SSL AMC Pending Verification' : 'UP SSL AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} light{filteredList.length === 1 ? '' : 's'} with maintenance inspection & photographic proof
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districtList.length > 0 && (
                <select
                  id="ssl_verify_district_filter"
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
                placeholder="Search pole, luminary, village..."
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
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2300 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">AMC Type</th>
                <th className="ax-table__th">Months</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Village</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Beneficiary Contact</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th">Remarks</th>
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-1</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-2</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-3</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Image-4</th>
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
                <th className="ax-table__th" style={{ textAlign: 'center', width: activeTab === 'pending' ? 140 : 90 }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 24 : 21} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading UP SSL AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'approved_rejected' ? 24 : 21} style={centerCell}>
                    <TableEmptyState
                      title="No verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpSslAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
                  const lat = row.latitude;
                  const lng = row.longitude;
                  const hasGps = Boolean(lat && lng && String(lat) !== '0.0' && String(lng) !== '0.0');
                  const img1 = row.image1 || row.amc_image_1 || row.light_image;
                  const img2 = row.image2 || row.amc_image_2 || row.battery_image;
                  const img3 = row.image3 || row.amc_image_3 || row.panel_image;
                  const img4 = row.image4 || row.amc_image_4 || row.luminary_image;
                  const amcDateRaw = row.date || row.amc_date;

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

                      {/* 2. AMC Type */}
                      <td className="ax-table__td">
                        <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600 }}>
                          {formatUpAmcStatusLabel(row.amc_type ?? row.amc_status, 'Monthly')}
                        </span>
                      </td>

                      {/* 3. Months */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {row.month_year || (row.month && row.year ? `${row.month}-${row.year}` : '—')}
                      </td>

                      {/* 4. State */}
                      <td className="ax-table__td">{row.state || 'up'}</td>

                      {/* 5. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {row.district || '—'}
                      </td>

                      {/* 6. Block */}
                      <td className="ax-table__td">{row.block || '—'}</td>

                      {/* 7. Village */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                        {row.village || row.panchayat || row.site_name || '—'}
                      </td>

                      {/* 8. Beneficiary Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {row.beneficiary_name || '—'}
                      </td>

                      {/* 9. Beneficiary Contact */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {row.beneficiary_contact || '—'}
                      </td>

                      {/* 10. Latitude */}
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

                      {/* 11. Longitude */}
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

                      {/* 12. Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>
                        {row.remark || row.remarks || '—'}
                      </td>

                      {/* 13. AMC Date */}
                      <td className="ax-table__td">
                        {amcDateRaw ? fmtDate(amcDateRaw) : '—'}
                      </td>

                      {/* 14. AMC Image-1 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(img1, 'AMC Image-1')}
                      </td>

                      {/* 15. AMC Image-2 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(img2, 'AMC Image-2')}
                      </td>

                      {/* 16. AMC Image-3 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(img3, 'AMC Image-3')}
                      </td>

                      {/* 17. AMC Image-4 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(img4, 'AMC Image-4')}
                      </td>

                      {/* 18. Vendor Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {row.vendors?.name || row.vendor_name || '—'}
                      </td>

                      {/* 19. AMC Status */}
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
                          {formatUpAmcDoneStatus(row.amc_status, 'Pending')}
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

                      {/* Verify By / Date / Remarks for approved_rejected */}
                      {activeTab === 'approved_rejected' && (
                        <>
                          <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                            {row.verify_by ?? 'Admin'}
                          </td>
                          <td className="ax-table__td">
                            {row.verify_date ? fmtDate(row.verify_date) : '—'}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 220, fontSize: 12, color: 'var(--ax-text-muted)' }}>
                            {row.verify_remarks || row.remark || row.remarks || '—'}
                          </td>
                        </>
                      )}

                      {/* Action column (Details on both tabs; Verify only in pending tab) */}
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
                          {activeTab === 'pending' && verifyStatus !== 1 && (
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
        <SslInspectionModal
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
function SslInspectionModal({
  row,
  onClose,
  onOpenMedia,
}: {
  row: UpSslAmcReportRecord;
  onClose: () => void;
  onOpenMedia: (url: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  const images = [
    { label: 'AMC Image-1', src: row.image1 || row.amc_image_1 || row.light_image },
    { label: 'AMC Image-2', src: row.image2 || row.amc_image_2 || row.battery_image },
    { label: 'AMC Image-3', src: row.image3 || row.amc_image_3 || row.panel_image },
    { label: 'AMC Image-4', src: row.image4 || row.amc_image_4 || row.luminary_image },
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
              UP SSL AMC Light Inspection {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              District: {row.district || '—'} · Block: {row.block || '—'} · Village: {row.village || row.panchayat || '—'} · Pole: {row.pole_no || '—'}
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        <div className="ax-modal__body" style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Section 1: Location & Site Information */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              1. Geographical & Location Details
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>State & District:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.district || '—'}, {row.state || 'Uttar Pradesh'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Block:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.block || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Village / Panchayat:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.village || row.panchayat || row.site_name || '—'}</div>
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
            </div>
          </div>

          {/* Section 2: Beneficiary, AMC Schedule & Technical Details */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              2. Beneficiary, Schedule &amp; Remarks
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Beneficiary Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.beneficiary_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Beneficiary Contact:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{row.beneficiary_contact || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>AMC Type / Status:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{formatUpAmcStatusLabel(row.amc_type ?? row.amc_status, 'Monthly')}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Month / AMC Date:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.month_year || '—'} · {(row.date || row.amc_date) ? fmtDate(row.date || row.amc_date) : '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Vendor Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.vendors?.name || row.vendor_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Remarks:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.remark || row.remarks || '—'}</div>
              </div>
            </div>
          </div>

          {/* Section 3: Photographic Evidences */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              3. AMC Inspection Photographic Evidences
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
              {images.map((img, i) => {
                const candidates = img.src ? getUpAmcMediaCandidates(img.src, 'ssl') : [];
                const fullUrl = candidates[0] || (img.src ? resolveUpAmcMediaUrl(img.src, 'ssl') : null);
                return (
                  <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 8, background: '#f8fafc' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 6, minHeight: 28 }}>
                      {img.label}
                    </div>
                    {fullUrl ? (
                      <div
                        onClick={() => onOpenMedia(fullUrl)}
                        style={{
                          height: 120,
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
                          data-idx="0"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            const el = e.currentTarget;
                            const next = Number(el.getAttribute('data-idx') || '0') + 1;
                            if (next < candidates.length) {
                              el.setAttribute('data-idx', String(next));
                              el.src = candidates[next];
                              return;
                            }
                            el.style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          height: 120,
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

          {row.remarks && (
            <div style={{ marginTop: 16, background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}>
              <strong>Vendor Remarks:</strong> {row.remarks}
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
  row: UpSslAmcReportRecord;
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
              Verify SSL AMC Light {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              District: {row.district || '—'} · Pole: {row.pole_no || '—'} · Luminary: {row.luminary_no || '—'}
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
