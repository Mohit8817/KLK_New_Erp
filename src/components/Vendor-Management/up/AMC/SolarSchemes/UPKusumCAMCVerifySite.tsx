<<<<<<< HEAD
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
=======
import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
  getUpAmcMediaCandidates,
  downloadUpAmcMediaFile,
  formatUpAmcStatusLabel,
  type UpKusumCAmcReportRecord,
} from '../../up-services';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  actionsRowStyle,
  footerStyle,
  centerCell,
  Modal,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  fmtDate,
  DASH,
  copyRowsToClipboard,
  exportRowsCSV,
  exportRowsExcel,
  exportRowsPDF,
} from '../../Installation/upInstallationShared';

/* ── Safe Date Parser (supports DD-MM-YYYY, YYYY-MM-DD, and ISO/SQL datetime) ── */
function fmtKusumDate(val?: string | null): string {
  if (!val) return DASH;
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return DASH;

  const dmy = trimmed.match(
    /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/
  );
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  return fmtDate(trimmed);
}

/* ── Normalized Field Accessors for Kusum-C Live Response ── */
const cleanVal = (v: unknown): string => {
  if (v === undefined || v === null) return '';
  const s = String(v).trim();
  return !s || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined' ? '' : s;
};

const getFarmerName = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.f_farmer_name) ||
  cleanVal(r.site_details?.farmer_name) ||
  cleanVal(r.site_details?.beneficiary) ||
  cleanVal(r.site_name) ||
  cleanVal(r.farmer_name) ||
  cleanVal(r.beneficiary_name) ||
  DASH;

const getFatherName = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.f_father_name) || cleanVal(r.site_details?.father_name) || cleanVal(r.father_name) || DASH;

const getFarmerMobile = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.f_contact) ||
  cleanVal(r.site_details?.mobile) ||
  cleanVal(r.farmer_contact) ||
  cleanVal(r.farmer_mobile) ||
  DASH;

const getBeneficiaryName = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.beneficiary_name) || DASH;

const getBeneficiaryContact = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.beneficiary_contact) || DASH;

const getPostOrLocation = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.f_post) ||
  cleanVal(r.post) ||
  cleanVal(r.village) ||
  cleanVal(r.location) ||
  DASH;

const getPumpCapacity = (r: UpKusumCAmcReportRecord): string => {
  const cap = cleanVal(r.site_details?.pump_capacity) || cleanVal(r.pump_capacity);
  if (!cap) return DASH;
  return /hp/i.test(cap) ? cap : `${cap} HP`;
};

const getContractorName = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.c_contractor_name) || cleanVal(r.contractor_name) || DASH;

const getContractorContact = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.c_contact_no) || cleanVal(r.c_contact_no) || DASH;

const getKlkFirm = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.site_details?.KLK_Firm) || cleanVal(r.klk_firm) || DASH;

const getMonthYear = (r: UpKusumCAmcReportRecord): string => {
  const m = cleanVal(r.report_month ?? r.month);
  const y = cleanVal(r.report_year ?? r.year);
  if (!m && !y) return DASH;
  const paddedM = m ? m.padStart(2, '0') : '';
  if (paddedM && y) return `${paddedM}-${y}`;
  return paddedM || y;
};

const getVendorName = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.vendors?.name) ||
  cleanVal(r.vendor_name) ||
  (r.vendor_id || r.vendor ? `Vendor ${r.vendor_id || r.vendor}` : DASH);

const getVendorRemarks = (r: UpKusumCAmcReportRecord): string =>
  cleanVal(r.remark) || cleanVal(r.remarks) || DASH;

const getAmcTypeLabel = (r: UpKusumCAmcReportRecord): string =>
  formatUpAmcStatusLabel(r.amc_type, DASH);

const getAmcStatusLabel = (r: UpKusumCAmcReportRecord): string =>
  formatUpAmcStatusLabel(r.amc_status ?? r.amc_type, DASH);

const getVerifyByLabel = (
  r: UpKusumCAmcReportRecord,
  loginMeta: { loginId?: number | string; loginName?: string }
): string => {
  const raw = cleanVal(r.verify_by);
  if (!raw) return DASH;
  if (
    loginMeta.loginId !== undefined &&
    loginMeta.loginId !== null &&
    String(loginMeta.loginId) === raw &&
    cleanVal(loginMeta.loginName)
  ) {
    return cleanVal(loginMeta.loginName);
  }
  return raw;
};

const getImageSlots = (r: UpKusumCAmcReportRecord): Array<{ label: string; raw: string | null | undefined }> => [
  { label: 'AMC Photo 1 (Pump System)', raw: r.image1 || r.amc_image_1 },
  { label: 'AMC Photo 2 (Controller / Panel)', raw: r.image2 || r.amc_image_2 },
  { label: 'AMC Photo 3 (Water Discharge)', raw: r.image3 || r.amc_image_3 },
  { label: 'AMC Photo 4 (Site Overview)', raw: r.image4 || r.amc_image_4 },
];

export function UPKusumCAMCVerifySite() {
  const [pendingReports, setPendingReports] = useState<UpKusumCAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpKusumCAmcReportRecord[]>([]);
  const [loginMeta, setLoginMeta] = useState<{ loginId?: number | string; loginName?: string }>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Report Wise Bifurcation tabs: 'pending' vs 'approved_rejected'
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [amcTypeFilter, setAmcTypeFilter] = useState<string>('all');

  // Action Popup State
  const [selectedSiteForAction, setSelectedSiteForAction] = useState<UpKusumCAmcReportRecord | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('1');
  const [actionRemarks, setActionRemarks] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Full Details View Modal State
  const [selectedSiteForDetails, setSelectedSiteForDetails] = useState<UpKusumCAmcReportRecord | null>(null);

  // Lightbox Photo preview
  const [lightbox, setLightbox] = useState<{ url: string; title?: string; candidates?: string[] } | null>(null);

  // Fetch API: GET /up/kusumc/amc/view-installation
=======
  formatUpAmcStatusLabel,
  type UpKusumCAmcReportRecord,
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

export function UPKusumCAMCVerifySite() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved_rejected'>('pending');
  const [pendingReports, setPendingReports] = useState<UpKusumCAmcReportRecord[]>([]);
  const [verifiedReports, setVerifiedReports] = useState<UpKusumCAmcReportRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Modals state
  const [selectedRowForDetails, setSelectedRowForDetails] = useState<UpKusumCAmcReportRecord | null>(null);
  const [selectedRowForVerify, setSelectedRowForVerify] = useState<UpKusumCAmcReportRecord | null>(null);
  const [verifyStatusAction, setVerifyStatusAction] = useState<1 | 2>(1);
  const [verifyRemarksInput, setVerifyRemarksInput] = useState<string>('');
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Fetch View Installation Reports
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  const fetchInstallations = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await upKusumCAmcAdminService.getViewInstallation();
      setPendingReports(res.pending || []);
      setVerifiedReports(res.verified || []);
<<<<<<< HEAD
      setLoginMeta({ loginId: res.loginId, loginName: res.loginName });
    } catch (err: any) {
      console.error('Failed to load UP Kusum C AMC verification records:', err);
      setErrorMsg(err?.message || 'Failed to fetch Kusum C AMC verification records.');
=======
    } catch (err: any) {
      console.error('Failed to load UP Kusum C AMC installations:', err);
      setErrorMsg(err?.message || 'Failed to fetch Kusum C completed AMC sites.');
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstallations();
  }, [fetchInstallations]);

<<<<<<< HEAD
  // Submit Action Popup
  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiteForAction) return;
    if (actionStatus === '') {
      return setErrorMsg('Please select a valid status.');
=======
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
      const farmer = (r.farmer_name || r.beneficiary_name || '').toLowerCase();
      const father = (r.father_name || '').toLowerCase();
      const mobile = (r.farmer_contact || r.farmer_mobile || r.beneficiary_contact || '').toLowerCase();
      const dist = (r.district || '').toLowerCase();
      const village = (r.village || '').toLowerCase();
      const contractor = (r.contractor_name || '').toLowerCase();
      const firm = (r.klk_firm || '').toLowerCase();
      const remarks = (r.remarks || '').toLowerCase();
      const verifyBy = (r.verify_by || '').toLowerCase();

      return (
        idStr.includes(q) ||
        farmer.includes(q) ||
        father.includes(q) ||
        mobile.includes(q) ||
        dist.includes(q) ||
        village.includes(q) ||
        contractor.includes(q) ||
        firm.includes(q) ||
        remarks.includes(q) ||
        verifyBy.includes(q)
      );
    });
  }, [currentTabList, districtFilter, searchQuery]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Handle Verify Submission
  const handleVerifySubmit = async () => {
    if (!selectedRowForVerify?.id) return;
    if (Number(selectedRowForVerify.verify_status) === 1) {
      setErrorMsg('This AMC report has already been verified.');
      setSelectedRowForVerify(null);
      return;
    }
    if (verifyStatusAction === 2 && !verifyRemarksInput.trim()) {
      alert('Remarks are required when rejecting an AMC report.');
      return;
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    }

    setSubmittingAction(true);
    setErrorMsg('');
<<<<<<< HEAD
    setSuccessMsg('');
    try {
      const statusNum = parseInt(actionStatus, 10);
      const res = await upKusumCAmcAdminService.verifyStatus(
        selectedSiteForAction.id,
        statusNum,
        actionRemarks.trim() || undefined
      );

      const updatedSite: UpKusumCAmcReportRecord = {
        ...selectedSiteForAction,
        verify_status: statusNum,
        verify_remarks: actionRemarks.trim(),
        verify_by: loginMeta.loginName || loginMeta.loginId || selectedSiteForAction.verify_by,
        verify_date: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };

      if (statusNum === 1 || statusNum === 2) {
        setPendingReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setVerifiedReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      } else {
        setVerifiedReports((prev) => prev.filter((s) => s.id !== selectedSiteForAction.id));
        setPendingReports((prev) => [updatedSite, ...prev.filter((s) => s.id !== selectedSiteForAction.id)]);
      }

      if (selectedSiteForDetails && selectedSiteForDetails.id === selectedSiteForAction.id) {
        setSelectedSiteForDetails(updatedSite);
      }

      setSuccessMsg(res?.message || 'Status Updated Successfully');
      setSelectedSiteForAction(null);
      setActionStatus('1');
      setActionRemarks('');
    } catch (err: any) {
      console.error('Action submit error:', err);
      setErrorMsg(err?.message || 'Failed to update AMC verification status.');
=======
    try {
      const res = await upKusumCAmcAdminService.verifyStatus(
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
      const msg = err?.message || 'Failed to update verification status.';
      setErrorMsg(msg);
      alert(msg);
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    } finally {
      setSubmittingAction(false);
    }
  };

<<<<<<< HEAD
  // Distinct districts
  const districtList = useMemo(() => {
    const set = new Set<string>();
    [...pendingReports, ...verifiedReports].forEach((r) => {
      const d = (r.district || '').trim();
      if (d) set.add(d);
    });
    return Array.from(set).sort();
  }, [pendingReports, verifiedReports]);

  const currentList = activeTab === 'pending' ? pendingReports : verifiedReports;

  const filteredList = useMemo(() => {
    let list = currentList;
    if (districtFilter !== 'all') {
      list = list.filter((s) => (s.district || '').trim().toLowerCase() === districtFilter.toLowerCase());
    }
    if (amcTypeFilter !== 'all') {
      list = list.filter((s) => getAmcTypeLabel(s).toLowerCase() === amcTypeFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const haystack = [
        String(r.id),
        String(r.assignment_id || ''),
        String(r.site_id || ''),
        getFarmerName(r),
        getFatherName(r),
        getFarmerMobile(r),
        getBeneficiaryName(r),
        getBeneficiaryContact(r),
        r.district || '',
        getPostOrLocation(r),
        getPumpCapacity(r),
        getContractorName(r),
        getContractorContact(r),
        getKlkFirm(r),
        getVendorName(r),
        getVendorRemarks(r),
        getVerifyByLabel(r, loginMeta),
        r.verify_remarks || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [currentList, searchQuery, districtFilter, amcTypeFilter, loginMeta]);

  const pagination = usePagination(filteredList, { initialPageSize: 100 });

  // Export Columns
  const exportCols: ExportColumn<UpKusumCAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpKusumCAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'ID', accessor: (r) => r.id },
      { header: 'Assignment ID', accessor: (r) => r.assignment_id ?? DASH },
      { header: 'Site ID', accessor: (r) => r.site_id ?? DASH },
      { header: 'AMC Type', accessor: (r) => getAmcTypeLabel(r) },
      { header: 'State', accessor: (r) => (cleanVal(r.state) || 'UP').toUpperCase() },
      { header: 'District', accessor: (r) => cleanVal(r.district) || DASH },
      { header: 'Post / Village', accessor: (r) => getPostOrLocation(r) },
      { header: 'Farmer Name', accessor: (r) => getFarmerName(r) },
      { header: 'Father Name', accessor: (r) => getFatherName(r) },
      { header: 'Farmer Mobile', accessor: (r) => getFarmerMobile(r) },
      { header: 'Beneficiary Name', accessor: (r) => getBeneficiaryName(r) },
      { header: 'Beneficiary Contact', accessor: (r) => getBeneficiaryContact(r) },
      { header: 'Pump Capacity', accessor: (r) => getPumpCapacity(r) },
      { header: 'Contractor Name', accessor: (r) => getContractorName(r) },
      { header: 'Contractor Contact', accessor: (r) => getContractorContact(r) },
      { header: 'KLK Firm', accessor: (r) => getKlkFirm(r) },
      { header: 'Month-Year', accessor: (r) => getMonthYear(r) },
      { header: 'AMC Date', accessor: (r) => fmtKusumDate(r.amc_date) },
      { header: 'Latitude', accessor: (r) => cleanVal(r.latitude) || DASH },
      { header: 'Longitude', accessor: (r) => cleanVal(r.longitude) || DASH },
      {
        header: 'AMC Photo 1',
        accessor: (r) => {
          const p = r.image1 || r.amc_image_1;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      {
        header: 'AMC Photo 2',
        accessor: (r) => {
          const p = r.image2 || r.amc_image_2;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      {
        header: 'AMC Photo 3',
        accessor: (r) => {
          const p = r.image3 || r.amc_image_3;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      {
        header: 'AMC Photo 4',
        accessor: (r) => {
          const p = r.image4 || r.amc_image_4;
          return p ? resolveUpAmcMediaUrl(p, 'kusumc') : DASH;
        },
      },
      { header: 'Vendor Remarks', accessor: (r) => getVendorRemarks(r) },
      { header: 'Vendor Name', accessor: (r) => getVendorName(r) },
      { header: 'AMC Status', accessor: (r) => getAmcStatusLabel(r) },
      {
        header: 'Verify Status',
        accessor: (r) => {
          const st = Number(r.verify_status);
          return st === 1 ? 'Approved' : st === 2 ? 'Rejected' : 'Pending';
        },
      },
=======
  // Export columns
  const exportCols: ExportColumn<UpKusumCAmcReportRecord>[] = useMemo(() => {
    const base: ExportColumn<UpKusumCAmcReportRecord>[] = [
      { header: 'Sr. No.', accessor: (_r, idx) => String(idx + 1) },
      { header: 'ID', accessor: (r) => String(r.id || '') },
      { header: 'State', accessor: (r) => r.state || 'Uttar Pradesh' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Village', accessor: (r) => r.village || '—' },
      { header: 'Farmer Name', accessor: (r) => r.farmer_name || r.beneficiary_name || '—' },
      { header: 'Father Name', accessor: (r) => r.father_name || '—' },
      { header: 'Mobile No.', accessor: (r) => r.farmer_contact || r.farmer_mobile || r.beneficiary_contact || '—' },
      { header: 'Pump Capacity', accessor: (r) => String(r.pump_capacity || '—') },
      { header: 'Phase', accessor: (r) => r.phase || '—' },
      { header: 'Year/Month', accessor: (r) => `${r.year || '—'} / ${r.month || '—'}` },
      { header: 'AMC Date', accessor: (r) => r.amc_date || '—' },
      { header: 'Latitude', accessor: (r) => String(r.latitude || '—') },
      { header: 'Longitude', accessor: (r) => String(r.longitude || '—') },
      { header: 'Vendor Remarks', accessor: (r) => r.remarks || '—' },
      { header: 'AMC Status', accessor: (r) => formatUpAmcStatusLabel(r.amc_status ?? r.amc_type, '—') },
      { header: 'Verify Status', accessor: (r) => (Number(r.verify_status) === 1 ? 'Approved' : Number(r.verify_status) === 2 ? 'Rejected' : 'Pending') },
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    ];

    if (activeTab === 'approved_rejected') {
      base.push(
<<<<<<< HEAD
        { header: 'Verify By', accessor: (r) => getVerifyByLabel(r, loginMeta) },
        { header: 'Verify Date', accessor: (r) => fmtKusumDate(r.verify_date) },
        { header: 'Verify Remarks', accessor: (r) => cleanVal(r.verify_remarks) || DASH }
=======
        { header: 'Verify By', accessor: (r) => r.verify_by || '—' },
        { header: 'Verify Remarks', accessor: (r) => r.verify_remarks || '—' }
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
      );
    }

    return base;
<<<<<<< HEAD
  }, [activeTab, loginMeta]);
=======
  }, [activeTab]);
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = `UP_KusumC_AMC_Verify_${activeTab}`;
  const fileTitle = `UP Kusum-C AMC Verification (${activeTab === 'pending' ? 'Pending' : 'Approved/Rejected'})`;

<<<<<<< HEAD
  const renderPhotoCell = (imgSrc?: string | null, label = 'AMC Photo', recordId?: number | string) => {
    const clean = cleanVal(imgSrc);
    if (!clean) {
      return <span style={{ color: 'var(--ax-text-muted)' }}>{DASH}</span>;
    }
    const candidates = getUpAmcMediaCandidates(clean, 'kusumc');
    const url = candidates[0] || resolveUpAmcMediaUrl(clean, 'kusumc');
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <MediaFileThumbnail
          url={url || null}
          candidates={candidates}
          alt={recordId ? `${recordId} ${label}` : label}
          onClick={(u, t, cands) => setLightbox({ url: u, title: t, candidates: cands })}
        />
      </div>
    );
  };

  // KPI metrics
  const totalSiteCount = pendingReports.length + verifiedReports.length;
=======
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
    const fullUrl = resolveUpAmcMediaUrl(imgSrc, 'kusumc');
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
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  const pendingCount = pendingReports.length;
  const approvedCount = verifiedReports.filter((s) => Number(s.verify_status) === 1).length;
  const rejectedCount = verifiedReports.filter((s) => Number(s.verify_status) === 2).length;

<<<<<<< HEAD
  const colCount = activeTab === 'approved_rejected' ? 31 : 28;

  return (
    <div className="solar-erp-page">
      <style>{TABLE_PAGE_CSS}</style>
=======
  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="UP Kusum-C Completed AMC Sites"
        subtitle="View Completed UP Kusum-C Solar Pump AMC Sites · Report Wise Bifurcation & Quality Audit Verification"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Kusum C AMC', href: '/vendor-management/up/kusumc/amc/view-assign-site' },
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
              to="/vendor-management/up/kusumc/amc/view-assign-site"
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

<<<<<<< HEAD
      <StatusFeedbackBanners
        errorMsg={errorMsg}
        onClearError={() => setErrorMsg('')}
        successMsg={successMsg}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* ── Top 5 KPI Metric Cards ── */}
      <div className="asw-cards-row asw-cards-row--5">
=======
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
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
          sub="PM-KUSUM Component-C Pumps"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          }
          tone="cyan"
          label="Completed Submissions"
<<<<<<< HEAD
          value={totalSiteCount}
=======
          value={installedCount}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
          onClick={() => {
            setActiveTab('pending');
            pagination.setPage(1);
          }}
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
          onClick={() => {
            setActiveTab('approved_rejected');
            pagination.setPage(1);
          }}
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
          onClick={() => {
            setActiveTab('approved_rejected');
            pagination.setPage(1);
          }}
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
        />
      </div>

      {/* ── Report Wise Bifurcation Section ── */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-muted)', marginBottom: 8 }}>
          Report Wise Bifurcation:
        </div>
<<<<<<< HEAD
        <div className="asw-bifurcation-row" style={{ marginBottom: 0 }}>
=======
        <div className="asw-bifurcation-row">
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
          <button
            type="button"
            className={`asw-pill-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('pending');
              pagination.setPage(1);
            }}
          >
<<<<<<< HEAD
            Pending
            <span
              style={{
                padding: '1px 7px',
                borderRadius: 10,
                background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                fontSize: 11,
              }}
            >
=======
            Verification Pending
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'pending' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
            Approved / Rejected
            <span
              style={{
                padding: '1px 7px',
                borderRadius: 10,
                background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                fontSize: 11,
              }}
            >
=======
            Approved / Rejected Kusum-C Data
            <span style={{ padding: '1px 6px', borderRadius: 10, background: activeTab === 'approved_rejected' ? 'rgba(255,255,255,0.25)' : '#e2e8f0', fontSize: 11 }}>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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
<<<<<<< HEAD
              {activeTab === 'pending'
                ? 'UP Kusum-C Solar Pump AMC Pending Verification'
                : 'UP Kusum-C Solar Pump AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} of {currentList.length} site{currentList.length === 1 ? '' : 's'} with farmer &amp; pump details and photo evidence
=======
              {activeTab === 'pending' ? 'UP Kusum-C Solar Pump AMC Pending Verification' : 'UP Kusum-C Solar Pump AMC Verified List (Approved / Rejected)'}
            </h2>
            <p className="ax-card__subtitle">
              Showing {filteredList.length} site{filteredList.length === 1 ? '' : 's'} with solar pump service checklist & photographic proof
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
<<<<<<< HEAD
              <select
                id="kusumc_verify_amc_type_filter"
                className="ax-input ax-input--sm"
                style={{ width: 130, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={amcTypeFilter}
                onChange={(e) => {
                  setAmcTypeFilter(e.target.value);
                  pagination.setPage(1);
                }}
                aria-label="Filter by AMC type"
              >
                <option value="all">All AMC Types</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>

=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
              {districtList.length > 0 && (
                <select
                  id="kusumc_verify_district_filter"
                  className="ax-input ax-input--sm"
<<<<<<< HEAD
                  style={{ width: 150, height: 32, fontSize: 'var(--ax-text-xs)' }}
=======
                  style={{ width: 140, height: 32, fontSize: 'var(--ax-text-xs)' }}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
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

<<<<<<< HEAD
              {(searchQuery.trim() !== '' || districtFilter !== 'all' || amcTypeFilter !== 'all') && (
=======
              {(searchQuery.trim() !== '' || districtFilter !== 'all') && (
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setDistrictFilter('all');
<<<<<<< HEAD
                    setAmcTypeFilter('all');
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}
<<<<<<< HEAD

              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search farmer, beneficiary, mobile, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyRowsToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportRowsCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportRowsExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportRowsPDF(filteredList, exportCols, fileTitle)}
=======
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search farmer, mobile, district..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(filteredList, exportCols)}
                onExportCSV={() => exportToCSV(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(filteredList, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(filteredList, exportCols, fileTitle)}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
<<<<<<< HEAD
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2650 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">Report / Ref ID</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Post / Village</th>
                <th className="ax-table__th">Farmer / Site Name</th>
                <th className="ax-table__th">Father Name</th>
                <th className="ax-table__th">Farmer Mobile</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Beneficiary Contact</th>
                <th className="ax-table__th">Pump Capacity</th>
                <th className="ax-table__th">Contractor Name</th>
                <th className="ax-table__th">Contractor Contact</th>
                <th className="ax-table__th">KLK Firm</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Month-Year</th>
=======
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2100 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" style={{ textAlign: 'center', width: 60 }}>Sr. No.</th>
                <th className="ax-table__th">ID</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Village / Location</th>
                <th className="ax-table__th">Farmer Name</th>
                <th className="ax-table__th">Father Name</th>
                <th className="ax-table__th">Mobile No.</th>
                <th className="ax-table__th">Pump Capacity</th>
                <th className="ax-table__th">Phase</th>
                <th className="ax-table__th">Year / Month</th>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                <th className="ax-table__th">AMC Date</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 1</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 2</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 3</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>AMC Photo 4</th>
                <th className="ax-table__th">Vendor Remarks</th>
<<<<<<< HEAD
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
                <th className="ax-table__th" style={{ textAlign: 'center', width: 150 }}>Action</th>
=======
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
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
<<<<<<< HEAD
                  <td colSpan={colCount} style={centerCell}>
=======
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 22} style={centerCell}>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading Kusum C AMC verification records...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
<<<<<<< HEAD
                  <td colSpan={colCount} style={centerCell}>
=======
                  <td colSpan={activeTab === 'approved_rejected' ? 23 : 22} style={centerCell}>
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                    <TableEmptyState
                      title="No verification records found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No records match this bifurcation view'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: UpKusumCAmcReportRecord, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const verifyStatus = Number(row.verify_status);
<<<<<<< HEAD
                  const lat = cleanVal(row.latitude);
                  const lng = cleanVal(row.longitude);
                  const hasGps = Boolean(lat && lng && lat !== '0.0' && lng !== '0.0');
                  const farmerName = getFarmerName(row);
                  const fatherName = getFatherName(row);
                  const farmerMobile = getFarmerMobile(row);
                  const benName = getBeneficiaryName(row);
                  const benContact = getBeneficiaryContact(row);
                  const postLoc = getPostOrLocation(row);
                  const pumpCap = getPumpCapacity(row);
                  const contractorName = getContractorName(row);
                  const contractorContact = getContractorContact(row);
                  const klkFirm = getKlkFirm(row);
                  const monthYear = getMonthYear(row);
                  const vendorName = getVendorName(row);
                  const remarks = getVendorRemarks(row);
                  const amcTypeLabel = getAmcTypeLabel(row);
                  const amcStatusLabel = getAmcStatusLabel(row);
=======
                  const lat = row.latitude;
                  const lng = row.longitude;
                  const hasGps = lat && lng && lat !== '0.0' && lng !== '0.0';
                  const farmerName = row.farmer_name || row.beneficiary_name || '—';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

                  return (
                    <tr key={row.id}>
                      {/* 1. Sr. No. */}
                      <td className="ax-table__td" style={{ fontWeight: 600, textAlign: 'center' }}>
                        {globalIdx}
                      </td>

<<<<<<< HEAD
                      {/* 2. Report / Ref ID */}
                      <td className="ax-table__td">
                        <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                          {row.id}
                        </div>
                        {row.assignment_id && (
                          <div style={{ fontSize: 10.5, color: 'var(--ax-text-muted)' }}>
                            Assign {row.assignment_id}
                          </div>
                        )}
                      </td>

                      {/* 3. AMC Type */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontSize: 11, fontWeight: 700 }}>
                          {amcTypeLabel}
                        </span>
                      </td>

                      {/* 4. State */}
                      <td className="ax-table__td" style={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {cleanVal(row.state) || 'UP'}
                      </td>

                      {/* 5. District */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {cleanVal(row.district) || DASH}
                      </td>

                      {/* 6. Post / Village */}
                      <td
                        className="ax-table__td"
                        style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}
                        title={postLoc}
                      >
                        {postLoc}
                      </td>

                      {/* 7. Farmer / Site Name */}
                      <td className="ax-table__td">
                        <div style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{farmerName}</div>
                        {row.site_id && (
                          <div style={{ fontSize: 10.5, color: 'var(--ax-text-muted)' }}>Site {row.site_id}</div>
                        )}
                      </td>

                      {/* 8. Father Name */}
                      <td className="ax-table__td">{fatherName}</td>

                      {/* 9. Farmer Mobile */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', color: '#0284c7' }}>
                        {farmerMobile}
                      </td>

                      {/* 10. Beneficiary Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {benName}
                      </td>

                      {/* 11. Beneficiary Contact */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {benContact}
                      </td>

                      {/* 12. Pump Capacity */}
                      <td className="ax-table__td">{pumpCap}</td>

                      {/* 13. Contractor Name */}
                      <td className="ax-table__td">{contractorName}</td>

                      {/* 14. Contractor Contact */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {contractorContact}
                      </td>

                      {/* 15. KLK Firm */}
                      <td className="ax-table__td">{klkFirm}</td>

                      {/* 16. Month-Year */}
                      <td className="ax-table__td" style={{ textAlign: 'center', fontFamily: 'monospace' }}>
                        {monthYear}
                      </td>

                      {/* 17. AMC Date */}
                      <td className="ax-table__td">{fmtKusumDate(row.amc_date)}</td>

                      {/* 18. Latitude */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {lat || DASH}
                      </td>

                      {/* 19. Longitude */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {lng ? (
                          hasGps ? (
                            <a
                              href={`https://www.google.com/maps?q=${lat},${lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                                color: '#2563eb',
                                textDecoration: 'none',
                                fontWeight: 600,
                              }}
                              title={`GPS: ${lat}, ${lng} (Click to open map)`}
                            >
                              <span>{lng}</span>
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                              </svg>
                            </a>
                          ) : (
                            lng
                          )
                        ) : (
                          DASH
                        )}
                      </td>

                      {/* 20-23. AMC Photos 1..4 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image1 || row.amc_image_1, 'AMC Photo 1', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image2 || row.amc_image_2, 'AMC Photo 2', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image3 || row.amc_image_3, 'AMC Photo 3', row.id)}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderPhotoCell(row.image4 || row.amc_image_4, 'AMC Photo 4', row.id)}
                      </td>

                      {/* 24. Vendor Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 190, whiteSpace: 'normal', fontSize: 11.5, lineHeight: 1.35 }}>
                        {remarks}
                      </td>

                      {/* 25. Vendor Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>
                        {vendorName}
                      </td>

                      {/* 26. AMC Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                          {amcStatusLabel}
                        </span>
                      </td>

                      {/* 27. Verify Status */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {verifyStatus === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Approved
                          </span>
                        ) : verifyStatus === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                            Rejected
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
=======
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

                      {/* 5. Village / Location */}
                      <td className="ax-table__td">{row.village || row.post || '—'}</td>

                      {/* 6. Farmer Name */}
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#0f172a' }}>
                        {farmerName}
                      </td>

                      {/* 7. Father Name */}
                      <td className="ax-table__td">{row.father_name || '—'}</td>

                      {/* 8. Mobile No. */}
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>
                        {row.farmer_contact || row.farmer_mobile || row.beneficiary_contact || '—'}
                      </td>

                      {/* 9. Pump Capacity */}
                      <td className="ax-table__td">
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 4,
                            background: '#f1f5f9',
                            fontWeight: 600,
                            fontSize: 12,
                            color: '#334155',
                          }}
                        >
                          {row.pump_capacity ? `${row.pump_capacity} HP` : '—'}
                        </span>
                      </td>

                      {/* 10. Phase */}
                      <td className="ax-table__td">{row.phase || '—'}</td>

                      {/* 11. Year / Month */}
                      <td className="ax-table__td" style={{ fontSize: 12 }}>
                        {row.year || '—'} / {row.month || '—'}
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

                      {/* 15. AMC Photo 1 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.amc_image_1, 'AMC Photo 1')}
                      </td>

                      {/* 16. AMC Photo 2 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.amc_image_2, 'AMC Photo 2')}
                      </td>

                      {/* 17. AMC Photo 3 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.amc_image_3, 'AMC Photo 3')}
                      </td>

                      {/* 18. AMC Photo 4 */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        {renderImageThumbnail(row.amc_image_4, 'AMC Photo 4')}
                      </td>

                      {/* 19. Vendor Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 12 }}>
                        {row.remarks || '—'}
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
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                            Pending
                          </span>
                        )}
                      </td>

<<<<<<< HEAD
                      {/* Approved / Rejected columns */}
                      {activeTab === 'approved_rejected' && (
                        <>
                          <td className="ax-table__td" style={{ textAlign: 'center' }}>
                            {getVerifyByLabel(row, loginMeta)}
                          </td>
                          <td className="ax-table__td">
                            {fmtKusumDate(row.verify_date)}
                          </td>
                          <td className="ax-table__td" style={{ maxWidth: 180, whiteSpace: 'normal', fontSize: 11.5, color: row.verify_remarks ? '#b45309' : undefined }}>
                            {cleanVal(row.verify_remarks) || DASH}
                          </td>
                        </>
                      )}

                      {/* Action */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedSiteForDetails(row)}
                            className="ax-btn ax-btn--secondary ax-btn--sm"
                            style={{
                              padding: '4px 8px',
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                            title="View full site details"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Details
                          </button>
                          {activeTab === 'pending' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSiteForAction(row);
                                setActionStatus(row.verify_status === 2 ? '2' : '1');
                                setActionRemarks(row.verify_remarks || '');
                              }}
                              className="ax-btn ax-btn--primary ax-btn--sm"
                              style={{
                                padding: '4px 10px',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              Verify
                            </button>
                          )}
                        </div>
                      </td>
=======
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
                            {verifyStatus !== 1 && (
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
                      )}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

<<<<<<< HEAD
        {/* ── Left Aligned Pagination in Footer ── */}
=======
        {/* ── Table Footer & Left Pagination ── */}
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={pagination.curPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.setPage}
<<<<<<< HEAD
              onPageSizeChange={pagination.setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
=======
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
            />
          </div>
        </div>
      </section>

<<<<<<< HEAD
      {/* ── Comprehensive Site Details Modal ── */}
      <Modal
        open={Boolean(selectedSiteForDetails)}
        onClose={() => setSelectedSiteForDetails(null)}
        title="UP Kusum-C Solar Pump AMC Site Details"
        subtitle={
          selectedSiteForDetails
            ? `Report ID: ${selectedSiteForDetails.id} · Farmer: ${getFarmerName(selectedSiteForDetails)} · District: ${selectedSiteForDetails.district || DASH}`
            : ''
        }
        maxWidth={900}
        footer={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div>
              {selectedSiteForDetails && activeTab === 'pending' && (
                <button
                  type="button"
                  onClick={() => {
                    const site = selectedSiteForDetails;
                    setSelectedSiteForDetails(null);
                    setSelectedSiteForAction(site);
                    setActionStatus(site.verify_status === 2 ? '2' : '1');
                    setActionRemarks(site.verify_remarks || '');
                  }}
                  className="ax-btn ax-btn--primary"
                  style={{
                    padding: '6px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  Verify This AMC Site
                </button>
              )}
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForDetails(null)}
              style={{ padding: '6px 16px', fontSize: 13 }}
            >
              Close
            </button>
          </div>
        }
      >
        {selectedSiteForDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Top Status & Overview Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#f8fafc',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12 }}>
                <span>
                  Farmer / Site: <strong>{getFarmerName(selectedSiteForDetails)}</strong>
                </span>
                <span>
                  AMC Type: <strong>{getAmcTypeLabel(selectedSiteForDetails)}</strong>
                </span>
                <span>
                  Capacity: <strong>{getPumpCapacity(selectedSiteForDetails)}</strong>
                </span>
                <span>
                  KLK Firm: <strong>{getKlkFirm(selectedSiteForDetails)}</strong>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                  AMC: {getAmcStatusLabel(selectedSiteForDetails)}
                </span>
                {Number(selectedSiteForDetails.verify_status) === 1 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Approved
                  </span>
                ) : Number(selectedSiteForDetails.verify_status) === 2 ? (
                  <span className="ax-badge ax-badge--soft ax-badge--danger" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Rejected
                  </span>
                ) : (
                  <span className="ax-badge ax-badge--soft ax-badge--warning" style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>
                    Pending Review
                  </span>
                )}
              </div>
            </div>

            {/* Grid 1: Farmer & Location Details */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Farmer &amp; Beneficiary Contact Details
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>Farmer / Site Name:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a' }}>{getFarmerName(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Father&apos;s Name:</span>
                  <span>{getFatherName(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Farmer Mobile:</span>
                  <span style={{ fontFamily: 'monospace', color: '#0284c7' }}>{getFarmerMobile(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Beneficiary Name:</span>
                  <span style={{ fontWeight: 600 }}>{getBeneficiaryName(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Beneficiary Contact:</span>
                  <span style={{ fontFamily: 'monospace' }}>{getBeneficiaryContact(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Assigned Vendor:</span>
                  <span style={{ fontWeight: 600 }}>{getVendorName(selectedSiteForDetails)}</span>
                </div>
              </div>

              <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                  Installation Location &amp; References
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>State:</span>
                  <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>{cleanVal(selectedSiteForDetails.state) || 'UP'}</span>

                  <span style={{ color: '#64748b' }}>District:</span>
                  <span>{selectedSiteForDetails.district || DASH}</span>

                  <span style={{ color: '#64748b' }}>Post / Village:</span>
                  <span>{getPostOrLocation(selectedSiteForDetails)}</span>

                  <span style={{ color: '#64748b' }}>Contractor:</span>
                  <span>
                    {getContractorName(selectedSiteForDetails)}
                    {getContractorContact(selectedSiteForDetails) !== DASH
                      ? ` (${getContractorContact(selectedSiteForDetails)})`
                      : ''}
                  </span>

                  <span style={{ color: '#64748b' }}>Ref IDs:</span>
                  <span style={{ fontFamily: 'monospace' }}>
                    Site {selectedSiteForDetails.site_id ?? DASH} · Assign {selectedSiteForDetails.assignment_id ?? DASH}
                  </span>

                  <span style={{ color: '#64748b' }}>GPS Coords:</span>
                  <div>
                    {cleanVal(selectedSiteForDetails.latitude) &&
                    cleanVal(selectedSiteForDetails.longitude) &&
                    selectedSiteForDetails.latitude !== '0.0' ? (
                      <a
                        href={`https://www.google.com/maps?q=${selectedSiteForDetails.latitude},${selectedSiteForDetails.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        {selectedSiteForDetails.latitude}, {selectedSiteForDetails.longitude} ↗
                      </a>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Not Recorded</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Grid 2: Solar Pump Equipment & Schedule */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Solar Pump Equipment &amp; Schedule
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, fontSize: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Pump Capacity</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{getPumpCapacity(selectedSiteForDetails)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>KLK Firm</div>
                  <div style={{ fontWeight: 600 }}>{getKlkFirm(selectedSiteForDetails)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>AMC Date</div>
                  <div style={{ fontWeight: 600 }}>{fmtKusumDate(selectedSiteForDetails.amc_date)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Report Month-Year</div>
                  <div style={{ fontWeight: 600 }}>{getMonthYear(selectedSiteForDetails)}</div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>AMC Cycle / Status</div>
                  <div style={{ fontWeight: 600 }}>{getAmcTypeLabel(selectedSiteForDetails)} / {getAmcStatusLabel(selectedSiteForDetails)}</div>
                </div>
              </div>
            </div>

            {/* Grid 3: Photographic Evidence (4 Photos) */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 12, letterSpacing: '0.04em' }}>
                Photographic Proof of Service
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                {getImageSlots(selectedSiteForDetails).map((slot, slotIdx) => {
                  const clean = cleanVal(slot.raw);
                  const candidates = clean ? getUpAmcMediaCandidates(clean, 'kusumc') : [];
                  const url = candidates[0] || (clean ? resolveUpAmcMediaUrl(clean, 'kusumc') : '');
                  return (
                    <div key={slotIdx} style={{ border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden', textAlign: 'center' }}>
                      <div style={{ padding: '6px 8px', background: '#f8fafc', fontSize: 11, fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                        {slot.label}
                      </div>
                      {clean && url ? (
                        <div style={{ padding: 10, background: '#f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                          <MediaFileThumbnail
                            url={url}
                            candidates={candidates}
                            alt={`${selectedSiteForDetails.id} ${slot.label}`}
                            onClick={(u, t, cands) => setLightbox({ url: u, title: t, candidates: cands })}
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => setLightbox({ url, title: slot.label, candidates })}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              className="ax-btn ax-btn--secondary ax-btn--xs"
                              onClick={() => downloadUpAmcMediaFile(url, `kusumc_amc_${selectedSiteForDetails.id}_photo${slotIdx + 1}`)}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                            >
                              Download
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ padding: 26, color: '#94a3b8', fontSize: 12 }}>No Image Available</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grid 4: Remarks & Audit Log */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, background: '#ffffff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#2563eb', marginBottom: 10, letterSpacing: '0.04em' }}>
                Remarks &amp; Audit Log
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 8, fontSize: 12 }}>
                <span style={{ color: '#64748b' }}>Vendor Remarks:</span>
                <span style={{ color: '#0f172a' }}>{getVendorRemarks(selectedSiteForDetails)}</span>

                <span style={{ color: '#64748b' }}>QA Verified By:</span>
                <span>{getVerifyByLabel(selectedSiteForDetails, loginMeta)}</span>

                <span style={{ color: '#64748b' }}>QA Verified Date:</span>
                <span>{fmtKusumDate(selectedSiteForDetails.verify_date)}</span>

                <span style={{ color: '#64748b' }}>QA Review Remarks:</span>
                <span style={{ fontWeight: 600, color: selectedSiteForDetails.verify_remarks ? '#b45309' : '#64748b' }}>
                  {cleanVal(selectedSiteForDetails.verify_remarks) || DASH}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Action Popup Modal: Verify Status ── */}
      <Modal
        open={Boolean(selectedSiteForAction)}
        onClose={() => {
          if (!submittingAction) setSelectedSiteForAction(null);
        }}
        title="Verify Kusum-C AMC Site"
        subtitle={
          selectedSiteForAction
            ? `Farmer: ${getFarmerName(selectedSiteForAction)} · District: ${selectedSiteForAction.district || DASH} · ID: ${selectedSiteForAction.id}`
            : ''
        }
        maxWidth={520}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => setSelectedSiteForAction(null)}
              disabled={submittingAction}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={handleActionSubmit}
              disabled={submittingAction}
              style={{ padding: '6px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {submittingAction && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
              Submit Status
            </button>
          </>
        }
      >
        <form onSubmit={handleActionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Status <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={actionStatus}
              onChange={(e) => setActionStatus(e.target.value)}
              required
              className="ax-select"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            >
              <option value="">-- Select Status --</option>
              <option value="1">Approved</option>
              <option value="2">Rejected</option>
              <option value="0">Pending</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
              Verification Remarks
            </label>
            <textarea
              rows={3}
              value={actionRemarks}
              onChange={(e) => setActionRemarks(e.target.value)}
              placeholder="Enter audit remarks or rejection reasons..."
              className="ax-textarea"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
            />
          </div>
        </form>
      </Modal>

      {/* ── Shared Multi-Candidate Lightbox Modal ── */}
      <MediaLightbox
        url={lightbox?.url || null}
        title={lightbox?.title}
        candidates={lightbox?.candidates}
        onClose={() => setLightbox(null)}
      />
    </div>
=======
      {/* ── Full Details Modal (Portal) ── */}
      {selectedRowForDetails && (
        <SiteDetailsInspectionModal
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
function SiteDetailsInspectionModal({
  row,
  onClose,
  onOpenMedia,
}: {
  row: UpKusumCAmcReportRecord;
  onClose: () => void;
  onOpenMedia: (url: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  const images = [
    { label: 'AMC Inspection Photo 1 (Inverter / Controller)', src: row.amc_image_1 },
    { label: 'AMC Inspection Photo 2 (Solar PV Array)', src: row.amc_image_2 },
    { label: 'AMC Inspection Photo 3 (Pump & Water Discharge)', src: row.amc_image_3 },
    { label: 'AMC Inspection Photo 4 (Beneficiary / Site Signboard)', src: row.amc_image_4 },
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
              UP Kusum C AMC Site Inspection {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Farmer: {row.farmer_name || row.beneficiary_name || '—'} · District: {row.district || '—'} · Pump: {row.pump_capacity || '—'} HP
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close modal">
            {X_ICON}
          </button>
        </div>

        <div className="ax-modal__body" style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Section 1: Farmer & Site Details */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              1. Beneficiary Farmer & Site Information
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Farmer Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.farmer_name || row.beneficiary_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Father Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.father_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Contact Mobile:</span>
                <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>
                  {row.farmer_contact || row.farmer_mobile || row.beneficiary_contact || '—'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>District & State:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.district || '—'}, {row.state || 'Uttar Pradesh'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Village / Location:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.village || row.post || '—'}</div>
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

          {/* Section 2: Technical Specifications & AMC Metadata */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ax-text-strong)', borderBottom: '1px solid #e2e8f0', paddingBottom: 6, marginBottom: 12 }}>
              2. Technical & Service Parameters
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Pump Capacity:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.pump_capacity ? `${row.pump_capacity} HP` : '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Project Phase:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.phase || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Service Period (Year / Month):</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.year || '—'} / {row.month || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>AMC Inspection Date:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.amc_date || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Vendor / Contractor:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.contractor_name || row.vendor_name || '—'}</div>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b' }}>KLK Firm Name:</span>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{row.klk_firm || 'KLK Ventures'}</div>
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
                const fullUrl = img.src ? resolveUpAmcMediaUrl(img.src, 'kusumc') : null;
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
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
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
  row: UpKusumCAmcReportRecord;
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
              Verify AMC Site {row.id}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Beneficiary: {row.farmer_name || row.beneficiary_name || '—'} · District: {row.district || '—'}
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
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  );
}

export default UPKusumCAMCVerifySite;
