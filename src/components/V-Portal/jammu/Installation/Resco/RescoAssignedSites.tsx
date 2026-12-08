import { useState, useMemo, useEffect, useCallback, useRef, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { useFocusTrap } from '../../../../../hooks/useFocusTrap';
import {
  jammuRescoService,
  resolveJammuMediaUrl,
  type JammuRescoAssignedSiteItem,
  type JammuRescoAssignedDetailData,
} from '../../jammu-services';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
} from '../../../../../common';
import { useAuth } from '../../../../../context/AuthContext';
import { authService } from '../../../../../services/authService';

/* ───────── Badges & Status ───────── */
type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`ax-badge ax-badge--soft ax-badge--${tone}`}>{children}</span>
);

const formatDate = (val?: any): string => {
  if (!val) return '—';
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return String(val);
  }
};

const escapeHtml = (s: string) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ───────── Top KPI Card ───────── */
type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(37, 99, 235, 0.12)', fg: '#2563eb' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #06b6d4) 14%, transparent)', fg: '#0891b2' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: '#16a34a' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: '#d97706' },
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

const X_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

/* ───────── Styles ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: #2563eb;
    --asw-primary-rgb: 37, 99, 235;
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .asw-cards-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ax-space-4, 16px);
    margin-bottom: var(--ax-space-5, 20px);
    width: 100%;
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
    min-width: 180px;
    max-width: 220px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }

  .solar-erp-page .ax-table-wrap {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  /* Modal */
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
    padding: 18px 24px;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: space-between;
  }
  .ax-modal__close {
    width: 32px; height: 32px; padding: 0; border-radius: 50%;
    border: none; background: transparent; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--ax-text-muted, #64748b); font-size: 15px; font-weight: 700;
  }
  .ax-modal__close:hover {
    background: var(--ax-surface-hover, #e2e8f0);
    color: var(--ax-text-strong, #0f172a);
  }
  .ax-modal__body {
    padding: 24px; overflow-y: auto; max-height: calc(85vh - 120px);
  }
  .ax-modal__footer {
    padding: 16px 24px;
    border-top: 1px solid var(--ax-border, #e2e8f0);
    background: var(--ax-surface-subtle, #f8fafc);
    display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  }
`;

const actionsRowStyle: CSSProperties = { gap: 'var(--ax-space-2, 8px)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' };
const footerStyle: CSSProperties = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3, 12px) var(--ax-space-4, 16px)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
};
const centerCell: CSSProperties = { textAlign: 'center', padding: 24 };

export function RescoAssignedSites() {
  const navigate = useNavigate();
  const { user, rawResponse } = useAuth();

  // Vendor name resolution from session/user
  const loginVendorName = useMemo(() => {
    const getCleanString = (val: any): string => {
      if (
        typeof val === 'string' &&
        val.trim() &&
        val.trim().toLowerCase() !== '[object object]' &&
        val.trim().toLowerCase() !== 'null' &&
        val.trim().toLowerCase() !== 'undefined' &&
        isNaN(Number(val.trim()))
      ) {
        return val.trim();
      }
      return '';
    };

    if (user) {
      const fromUser =
        getCleanString((user as any).vendor_name) ||
        getCleanString((user as any).vendor) ||
        getCleanString((user as any).name) ||
        getCleanString((user as any).username) ||
        getCleanString((user as any).email);
      if (fromUser) return fromUser;
    }

    if (rawResponse) {
      const fromRaw =
        getCleanString(rawResponse?.vendor?.name) ||
        getCleanString(rawResponse?.vendor?.vendor_name) ||
        getCleanString(rawResponse?.vendor) ||
        getCleanString(rawResponse?.vendor_name) ||
        getCleanString(rawResponse?.name) ||
        getCleanString(rawResponse?.user?.name) ||
        getCleanString(rawResponse?.data?.vendor?.name) ||
        getCleanString(rawResponse?.data?.vendor?.vendor_name) ||
        getCleanString(rawResponse?.data?.vendor_name) ||
        getCleanString(rawResponse?.data?.vendor) ||
        getCleanString(rawResponse?.data?.name);
      if (fromRaw) return fromRaw;
    }

    try {
      const session = authService.getSession() as any;
      if (session) {
        const fromSession =
          getCleanString(session.vendor_name) ||
          getCleanString(session.vendor) ||
          getCleanString(session.name);
        if (fromSession) return fromSession;
      }
    } catch {}

    try {
      const sessionStr = sessionStorage.getItem('klk_user_session') || localStorage.getItem('klk_user_session');
      if (sessionStr) {
        const parsed = JSON.parse(sessionStr);
        const fromStorage =
          getCleanString(parsed?.vendor?.name) ||
          getCleanString(parsed?.vendor?.vendor_name) ||
          getCleanString(parsed?.vendor_name) ||
          getCleanString(parsed?.name);
        if (fromStorage) return fromStorage;
      }
    } catch {}

    return '';
  }, [user, rawResponse]);

  // Priority helper to retrieve vendor name rather than vendor numeric ID
  const getVendorName = useCallback((r?: JammuRescoAssignedSiteItem | null): string => {
    if (!r) return loginVendorName || '—';

    const fromVendorsObj =
      (typeof r.vendors?.name === 'string' && r.vendors.name.trim()) ||
      (typeof r.vendors?.company === 'string' && r.vendors.company.trim()) ||
      (typeof r.vendors?.vendor_name === 'string' && r.vendors.vendor_name.trim());
    if (fromVendorsObj) return fromVendorsObj;

    // 2. Normalized vendor_name property
    if (typeof r.vendor_name === 'string' && r.vendor_name.trim()) {
      return r.vendor_name.trim();
    }

    // 3. String vendor/inst_vendor if not pure numeric
    if (typeof r.vendor === 'string' && r.vendor.trim() && isNaN(Number(r.vendor))) {
      return r.vendor.trim();
    }
    if (typeof r.inst_vendor === 'string' && r.inst_vendor.trim() && isNaN(Number(r.inst_vendor))) {
      return r.inst_vendor.trim();
    }

    // 4. Fallback to logged-in vendor name
    if (loginVendorName) return loginVendorName;

    // 5. Fallback to vendor id
    const vId = r.vendor || r.inst_vendor || r.vendors?.id;
    return vId ? `Vendor #${vId}` : '—';
  }, [loginVendorName]);

  const [records, setRecords] = useState<JammuRescoAssignedSiteItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  // Detail Modal State
  const [detailModalItem, setDetailModalItem] = useState<JammuRescoAssignedSiteItem | null>(null);
  const [detailData, setDetailData] = useState<JammuRescoAssignedDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const detailDialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(detailDialogRef, detailModalItem !== null);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Load live data from API
  const loadAssignedSites = useCallback(async () => {
    setLoading(true);
    try {
      const data = await jammuRescoService.getAssignedSites();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('[Jammu Resco Assigned] load error:', err);
      setRecords([]);
      setToastMsg({ type: 'danger', text: err?.message || 'Failed to load assigned RESCO sites.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignedSites();
  }, [loadAssignedSites]);

  // Handle Direct Accept
  const handleDirectAccept = async (id?: number | string) => {
    if (!id) return;
    const numId = Number(id);
    setAcceptingId(numId);
    try {
      const res = await jammuRescoService.acceptAssignment(numId);
      setToastMsg({
        type: 'success',
        text: res.message || `Installation Assignment ${numId} accepted successfully!`,
      });

      // Update local state optimistically
      setRecords((prev) =>
        prev.map((r) => (Number(r.id) === numId ? { ...r, status: 2 } : r))
      );

      if (detailModalItem && Number(detailModalItem.id) === numId) {
        setDetailModalItem((prev) => (prev ? { ...prev, status: 2 } : null));
      }
    } catch (err: any) {
      console.error('[Jammu Resco Accept] error:', err);
      setToastMsg({ type: 'danger', text: err?.message || 'Failed to accept installation assignment.' });
    } finally {
      setAcceptingId(null);
    }
  };

  // Open Detail Modal
  const handleOpenDetailModal = async (item: JammuRescoAssignedSiteItem) => {
    setDetailModalItem(item);
    setDetailData(null);
    setLoadingDetail(true);
    try {
      const detail = await jammuRescoService.getAssignedSiteDetail(item.id);
      setDetailData(detail);
    } catch (err: any) {
      console.warn('[Jammu Resco Assigned] fetchDetail warning:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Distinct Districts
  const districts = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.district) set.add(r.district);
    });
    return Array.from(set).sort();
  }, [records]);

  // Extract site_details array & helpers
  const getSiteDetails = (r: any): Array<{ id?: number | string; site_name?: string; inst_deadline?: string; district?: string }> =>
    Array.isArray(r?.site_details) ? r.site_details : [];

  const getSiteDisplayNames = (r: any): string => {
    const details = getSiteDetails(r);
    if (details.length > 0) {
      const names = details.map((sd) => sd.site_name || (sd.id ? `Site ${sd.id}` : '')).filter(Boolean);
      if (names.length > 0) return names.join(', ');
    }
    return r?.site_name || `Site ${r?.site_id || r?.id || ''}`;
  };

  const getSiteDeadline = (r: any): string => {
    const details = getSiteDetails(r);
    const dl = details.find((sd) => sd.inst_deadline)?.inst_deadline || r?.inst_deadline;
    return formatDate(dl);
  };

  const getSiteCount = (r: any): number | string => {
    const details = getSiteDetails(r);
    return r?.count ?? r?.sitecount ?? (details.length > 0 ? details.length : 1);
  };

  // Metrics
  const totalBatches = records.length;
  const acceptedBatches = useMemo(
    () => records.filter((r) => Number(r.status) === 2).length,
    [records]
  );
  const pendingBatches = totalBatches - acceptedBatches;

  // Filtered
  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (districtFilter !== 'all' && r.district !== districtFilter) return false;
      if (statusFilter === 'pending' && Number(r.status) === 2) return false;
      if (statusFilter === 'accepted' && Number(r.status) !== 2) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const v = getVendorName(r).toLowerCase();
        const vId = String(r.inst_vendor || r.vendor || '').toLowerCase();
        const s = getSiteDisplayNames(r).toLowerCase();
        const d = String(r.district || '').toLowerCase();
        const rem = String(r.remarks || r.remark || '').toLowerCase();
        if (!v.includes(q) && !vId.includes(q) && !s.includes(q) && !d.includes(q) && !rem.includes(q) && !String(r.id).includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [records, districtFilter, statusFilter, search, getVendorName]);

  const { paginatedData, currentPage, pageSize, totalItems, setPage, setPageSize } =
    usePagination({ data: filtered, initialPageSize: 10 });

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, districtFilter, setPage]);

  const hasFilters = search.trim() !== '' || districtFilter !== 'all' || statusFilter !== 'all';
  const resetFilters = () => {
    setSearch('');
    setDistrictFilter('all');
    setStatusFilter('all');
    setPage(1);
  };

<<<<<<< HEAD
=======
  // Export Columns definition
  const exportCols: ExportColumn<JammuRescoAssignedSiteItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Vendor', accessor: (r) => getVendorName(r) },
      { header: 'Assign Date', accessor: (r) => formatDate(r.assign_date || r.created_at) },
      { header: 'State', accessor: (r) => r.state || 'Jammu & Kashmir' },
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Site Name', accessor: (r) => r.site_name || '—' },
      { header: 'Deadline', accessor: (r) => formatDate(r.inst_deadline) },
      { header: 'Count', accessor: (r) => r.count ?? 1 },
      { header: 'Remarks', accessor: (r) => r.remarks || r.remark || '—' },
      { header: 'Status', accessor: (r) => (Number(r.status) === 2 ? 'Accepted' : 'Assigned') },
    ],
    [getVendorName]
  );

  const getExportValue = <T,>(row: T, column: ExportColumn<T>, index: number) => {
    if (typeof column.accessor === 'function') return column.accessor(row, index);
    return (row as Record<string, any>)[column.accessor as string] ?? '';
  };
  const escapeExportValue = (value: unknown): string => (value === null || value === undefined ? '' : String(value));

  const downloadTextFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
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
    const headerRow = columns.map((c) => `"${escapeExportValue(c.header)}"`).join(',');
    const rows = list.map((row, index) =>
      columns.map((c) => `"${escapeExportValue(getExportValue(row, c, index)).replace(/"/g, '""')}"`).join(',')
    );
    const csv = [headerRow, ...rows].join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `${filename}.csv`, 'text/csv');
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

  const copyToClipboard = async <T,>(list: T[], columns: ExportColumn<T>[]) => {
    if (!list.length || !columns.length) return;
    const t = [
      columns.map((c) => c.header).join('\t'),
      ...list.map((row, idx) => columns.map((c) => escapeExportValue(getExportValue(row, c, idx))).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      setToastMsg({ type: 'success', text: 'Copied to clipboard!' });
    } catch {
      // fallback
    }
  };

>>>>>>> 810ba16086d62c812fe5768d5766133e88908613
  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      {/* ── Page Head ── */}
      <PageHead
        title="Jammu RESCO - Assigned Sites"
        subtitle="Manage and accept RESCO solar rooftop installation work orders, developer allocations, and deadlines"
        breadcrumbs={[
          { label: 'Home', href: '/vendor-management' },
          { label: 'Jammu & Kashmir' },
          { label: 'Installation' },
          { label: 'RESCO' },
          { label: 'Assigned Sites' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)' }}>
            <Link to="/vendor-management/jammu/installation/resco/assign-installation" className="ax-btn ax-btn--secondary ax-btn--sm">
              + Assign Installation
            </Link>
            <Link to="/v/jammu/installation/resco/install-site" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">+ Install Site</span>
            </Link>
          </div>
        }
      />

      {toastMsg && (
        <div className={`ax-alert ax-alert--${toastMsg.type}`} style={{ marginBottom: 'var(--ax-space-4, 16px)' }} role="status">
          <div className="ax-alert__title">{toastMsg.type === 'success' ? 'Success' : 'Error'}</div>
          <div className="ax-alert__text">{toastMsg.text}</div>
        </div>
      )}

      {/* ── Top Metric KPI Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          tone="accent"
          label="Total Assigned Sites"
          value={totalBatches.toLocaleString('en-IN')}
          sub="Total site allocations"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M8 9h8M8 13h8M8 17h5" />
            </svg>
          }
        />

        <KpiCard
          tone="amber"
          label="Pending Acceptance"
          value={pendingBatches.toLocaleString('en-IN')}
          sub="Awaiting vendor acceptance"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          }
        />

        <KpiCard
          tone="emerald"
          label="Accepted Sites"
          value={acceptedBatches.toLocaleString('en-IN')}
          sub="Ready for field installation"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />
      </div>

      {/* ── Main Table Card ── */}
      <section className="ax-card ax-col--12" role="region" aria-label="Assigned Resco Sites Table">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Assigned Resco Site</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{records.length}</span> sites
              {' '}· Accepted <b className="ax-num">{acceptedBatches}</b> · Pending <b className="ax-num">{pendingBatches}</b>
            </p>
          </div>

          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {districts.length > 0 && (
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: 140, height: 32 }}
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  aria-label="Filter by district"
                >
                  <option value="all">All Districts ({districts.length})</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              )}

              <select
                className="ax-input ax-input--sm"
                style={{ width: 140, height: 32 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={resetFilters}
                  style={{ height: 30, padding: '0 8px' }}
                >
                  Reset
                </button>
              )}

              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search vendor, district…"
                size="sm"
                ariaLabel="Search assigned sites"
              />

              <TableExportToolbar
<<<<<<< HEAD
                onCopy={() => {
                  const t = filtered
                    .map((r, i) =>
                      [
                        i + 1,
                        getVendorName(r),
                        formatDate(r.assign_date || r.created_at),
                        r.state || 'Jammu',
                        r.district || '',
                        getSiteDisplayNames(r),
                        getSiteDeadline(r),
                        getSiteCount(r),
                        r.remarks || r.remark || '',
                        Number(r.status) === 2 ? 'Accepted' : 'Assigned',
                      ].join('\t')
                    )
                    .join('\n');
                  navigator.clipboard.writeText(t);
                  setToastMsg({ type: 'success', text: 'Copied to clipboard!' });
                }}
                onExportCSV={() => {
                  const out = [
                    'Sr. No.,Vendor,Assign Date,State,District,Site Name,Deadline,Count,Remarks,Status',
                    ...filtered.map(
                      (r, i) =>
                        `"${i + 1}","${getVendorName(r)}","${formatDate(r.assign_date || r.created_at)}","${r.state || 'Jammu'}","${r.district || ''}","${getSiteDisplayNames(r)}","${formatDate(r.inst_deadline)}","${r.count ?? 1}","${r.remarks || r.remark || ''}","${Number(r.status) === 2 ? 'Accepted' : 'Assigned'}"`
                    ),
                  ].join('\n');
                  const blob = new Blob([out], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'Jammu_RESCO_Assigned_Sites.csv';
                  a.click();
                }}
                onExportExcel={() => {
                  const out = [
                    'Sr. No.,Vendor,Assign Date,State,District,Site Name,Deadline,Count,Remarks,Status',
                    ...filtered.map(
                      (r, i) =>
                        `"${i + 1}","${getVendorName(r)}","${formatDate(r.assign_date || r.created_at)}","${r.state || 'Jammu'}","${r.district || ''}","${getSiteDisplayNames(r)}","${formatDate(r.inst_deadline)}","${r.count ?? 1}","${r.remarks || r.remark || ''}","${Number(r.status) === 2 ? 'Accepted' : 'Assigned'}"`
                    ),
                  ].join('\n');
                  const blob = new Blob([out], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'Jammu_RESCO_Assigned_Sites.xls';
                  a.click();
                }}
                onExportPDF={() => window.print()}
=======
                onCopy={() => copyToClipboard(filtered, exportCols)}
                onExportCSV={() => exportToCSV(filtered, exportCols, 'Jammu_RESCO_Assigned_Sites')}
                onExportExcel={() => exportToExcel(filtered, exportCols, 'Jammu_RESCO_Assigned_Sites')}
                onExportPDF={() => exportToPDF(filtered, exportCols, 'Jammu RESCO Assigned Sites Register')}
>>>>>>> d7bc98c2b23035babbf083c5cd5df754c1f81355
              />
            </div>
          </div>
        </div>

        {/* ── Table Container ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                <th className="ax-table__th" scope="col">Vendor</th>
                <th className="ax-table__th" scope="col">Assign Date</th>
                <th className="ax-table__th" scope="col">State</th>
                <th className="ax-table__th" scope="col">District</th>
                <th className="ax-table__th" scope="col">Site Name - Deadline</th>
                <th className="ax-table__th" scope="col">Count</th>
                <th className="ax-table__th" scope="col">File</th>
                <th className="ax-table__th" scope="col">Remarks</th>
                <th className="ax-table__th" scope="col">Status</th>
                <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody aria-busy={loading}>
              {loading && (
                <tr>
                  <td colSpan={11} style={centerCell}>
                    <span className="ax-spinner" style={{ marginRight: 8 }} /> Loading assigned RESCO sites from server…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={11} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No assigned RESCO sites found"
                      message={hasFilters ? 'No records match your filters. Try clearing your query.' : 'No site allocations currently assigned.'}
                      onClear={hasFilters ? resetFilters : undefined}
                    />
                  </td>
                </tr>
              )}
              {!loading &&
                paginatedData.map((row, idx) => {
                  const isAccepted = Number(row.status) === 2;
                  const assignDate = formatDate(row.assign_date || row.created_at);
                  const siteDetailsList = getSiteDetails(row);
                  const deadlineDate = getSiteDeadline(row);
                  const rowId = Number(row.id);
                  const fileUrl = row.file ? resolveJammuMediaUrl(row.file) : null;

                  return (
                    <tr key={row.id || idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                        {getVendorName(row)}
                      </td>
                      <td className="ax-table__td" style={{ fontSize: 12 }}>
                        {assignDate}
                      </td>
                      <td className="ax-table__td">{row.state || 'Jammu & Kashmir'}</td>
                      <td className="ax-table__td"><b>{row.district || '—'}</b></td>

                      {/* Site Name - Deadline */}
                      <td className="ax-table__td" style={{ maxWidth: 320, whiteSpace: 'normal', fontSize: 12 }}>
                        {siteDetailsList.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {siteDetailsList.map((sd, sIdx) => {
                              const dl = formatDate(sd.inst_deadline);
                              return (
                                <div
                                  key={sd.id ?? sIdx}
                                  style={{
                                    display: 'inline-block',
                                    background: 'var(--ax-surface-subtle, #f8fafc)',
                                    border: '1px solid var(--ax-border, #e2e8f0)',
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                  }}
                                >
                                  <b style={{ color: 'var(--ax-text-strong)' }}>
                                    {sd.site_name || `Site ${sd.id || row.id}`}
                                  </b>
                                  {dl !== '—' && (
                                    <span style={{ color: 'var(--ax-text-muted)', fontSize: 11, marginLeft: 6 }}>
                                      (Deadline: {dl})
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'inline-block',
                              background: 'var(--ax-surface-subtle, #f8fafc)',
                              border: '1px solid var(--ax-border, #e2e8f0)',
                              padding: '3px 8px',
                              borderRadius: 6,
                            }}
                          >
                            <b style={{ color: 'var(--ax-text-strong)' }}>{getSiteDisplayNames(row)}</b>
                            {deadlineDate !== '—' && (
                              <span style={{ color: 'var(--ax-text-muted)', fontSize: 11, marginLeft: 6 }}>
                                (Deadline: {deadlineDate})
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="ax-table__td ax-num" style={{ fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                        {getSiteCount(row)}
                      </td>

                      {/* File */}
                      <td className="ax-table__td">
                        {fileUrl ? (
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ax-btn ax-btn--ghost ax-btn--xs"
                            style={{ color: '#2563eb', padding: '2px 6px', fontSize: 11 }}
                            title="View Attached Work Order"
                          >
                            📄 View
                          </a>
                        ) : (
                          <span style={{ color: 'var(--ax-text-muted)' }}>—</span>
                        )}
                      </td>

                      {/* Remarks */}
                      <td className="ax-table__td" style={{ maxWidth: 160, whiteSpace: 'normal', fontSize: 12 }}>
                        {row.remarks || row.remark || '—'}
                      </td>

                      {/* Status */}
                      <td className="ax-table__td">
                        {isAccepted ? (
                          <Badge tone="success">Accepted</Badge>
                        ) : (
                          <Badge tone="warning">Assigned</Badge>
                        )}
                      </td>

                      {/* Action */}
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className="ax-btn ax-btn--ghost ax-btn--xs"
                            onClick={() => handleOpenDetailModal(row)}
                            title="View site assignment details"
                            style={{ padding: '3px 8px', fontSize: 11 }}
                          >
                            View
                          </button>

                          {!isAccepted ? (
                            <button
                              type="button"
                              className="ax-btn ax-btn--primary ax-btn--xs"
                              style={{ padding: '3px 10px', fontSize: 11, fontWeight: 600 }}
                              disabled={acceptingId === rowId}
                              onClick={() => handleDirectAccept(rowId)}
                            >
                              {acceptingId === rowId ? (
                                <>
                                  <span className="ax-spinner" style={{ width: 12, height: 12, marginRight: 4 }} />
                                  Accepting…
                                </>
                              ) : (
                                'Accept'
                              )}
                            </button>
                          ) : (
                            <Badge tone="success">Done</Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* ── Table Footer ── */}
        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={currentPage}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              setPage={setPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[10, 25, 50, 100, 200]}
            />
          </div>
        </div>
      </section>

      {/* ── View Detail Modal (API 2) ── */}
      {detailModalItem && (
        <div className="ax-modal" role="dialog" aria-modal="true" aria-labelledby="resco-assign-detail-title">
          <div className="ax-modal__backdrop" onClick={() => setDetailModalItem(null)} />
          <div ref={detailDialogRef} className="ax-modal__dialog" style={{ maxWidth: 640 }}>
            <div className="ax-modal__header">
              <h2 className="ax-modal__title" id="resco-assign-detail-title" style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
                <span>RESCO Assignment Details</span>
                <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontSize: 11, fontWeight: 600 }}>
                  ID: {detailModalItem.id}
                </span>
              </h2>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setDetailModalItem(null)}
                aria-label="Close dialog"
              >
                {X_ICON}
              </button>
            </div>

            <div className="ax-modal__body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px 18px', fontSize: 13, marginBottom: 16 }}>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Assignment ID</span>
                  <b style={{ color: '#2563eb', fontFamily: 'monospace' }}>{detailModalItem.id}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Vendor</span>
                  <b>{getVendorName(detailModalItem)}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>State / Territory</span>
                  <span>{detailModalItem.state || 'Jammu & Kashmir'}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>District</span>
                  <b>{detailModalItem.district || '—'}</b>
                </div>
                <div>
<<<<<<< HEAD
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Site Name</span>
                  <b>{getSiteDisplayNames(detailModalItem)}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Installation Deadline</span>
                  <b style={{ color: '#d97706' }}>{getSiteDeadline(detailModalItem)}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Assigned On</span>
                  <b>{formatDate(detailModalItem.assign_date || detailModalItem.created_at)}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Status</span>
                  {Number(detailModalItem.status) === 2 ? (
                    <Badge tone="success">Accepted</Badge>
                  ) : (
                    <Badge tone="warning">Assigned (Pending Accept)</Badge>
                  )}
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Remarks</span>
                  <p style={{ margin: '4px 0 0 0', fontSize: 13, background: 'var(--ax-surface-subtle, #f8fafc)', padding: '8px 12px', borderRadius: 6, border: '1px solid var(--ax-border, #e2e8f0)' }}>
                    {detailModalItem.remarks || detailModalItem.remark || 'No remarks provided.'}
                  </p>
=======
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Assign Date</span>
                  <span>{formatDate(detailModalItem.assign_date || detailModalItem.created_at)}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--ax-text-muted)', display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>Completion Deadline</span>
                  <b style={{ color: '#ef4444' }}>{formatDate(detailModalItem.inst_deadline)}</b>
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                </div>
              </div>

              {/* Nested Sites from API 2 */}
              <div style={{ borderTop: '1px solid var(--ax-border, #e2e8f0)', paddingTop: 14 }}>
                <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-strong)', letterSpacing: '0.04em', display: 'block', marginBottom: 8 }}>
                  Allocated Sites in Batch ({detailData?.sites?.length ?? detailModalItem.count ?? 1})
                </span>

                {loadingDetail ? (
                  <div style={{ padding: 18, textAlign: 'center', color: 'var(--ax-text-muted)', fontSize: 13 }}>
                    <span className="ax-spinner" style={{ marginRight: 6 }} /> Fetching site details…
                  </div>
                ) : detailData?.sites && detailData.sites.length > 0 ? (
                  <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 8 }}>
                    <table className="ax-table ax-table--compact" style={{ width: '100%', fontSize: 12 }}>
                      <thead>
                        <tr style={{ background: 'var(--ax-surface-subtle, #f8fafc)' }}>
                          <th style={{ padding: '6px 10px' }}>Sr.</th>
                          <th style={{ padding: '6px 10px' }}>Site Name</th>
                          <th style={{ padding: '6px 10px' }}>District</th>
                          <th style={{ padding: '6px 10px' }}>Deadline</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailData.sites.map((st, sIdx) => (
                          <tr key={sIdx}>
                            <td style={{ padding: '6px 10px' }}>{sIdx + 1}</td>
                            <td style={{ padding: '6px 10px', fontWeight: 600 }}>{st.site_name || `Site ${sIdx + 1}`}</td>
                            <td style={{ padding: '6px 10px' }}>{st.district || detailModalItem.district || '—'}</td>
                            <td style={{ padding: '6px 10px' }}>{formatDate(st.inst_deadline || detailModalItem.inst_deadline)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ padding: '10px 14px', background: 'var(--ax-surface-subtle, #f8fafc)', borderRadius: 6, fontSize: 12.5, color: 'var(--ax-text-muted)' }}>
                    Site Name: <b style={{ color: 'var(--ax-text-strong)' }}>{detailModalItem.site_name || 'All Assigned Sites in District'}</b>
                  </div>
                )}
              </div>

              {detailModalItem.remarks && (
                <div style={{ marginTop: 12, padding: 10, background: '#fffbeb', borderRadius: 6, border: '1px solid #fde68a', fontSize: 12, color: '#92400e' }}>
                  <b>Remarks / Notes:</b> {detailModalItem.remarks}
                </div>
              )}
            </div>

            <div className="ax-modal__footer" style={{ justifyContent: 'space-between' }}>
              <div>
                {Number(detailModalItem.status) !== 2 ? (
                  <button
                    type="button"
                    className="ax-btn ax-btn--primary ax-btn--sm"
                    disabled={acceptingId === Number(detailModalItem.id)}
                    onClick={() => handleDirectAccept(detailModalItem.id)}
                  >
                    {acceptingId === Number(detailModalItem.id) ? 'Accepting…' : 'Accept Assignment'}
                  </button>
                ) : (
                  <span className="ax-badge ax-badge--soft ax-badge--success" style={{ fontWeight: 600, padding: '4px 10px' }}>
                    ✓ Work Order Accepted
                  </span>
                )}
              </div>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setDetailModalItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RescoAssignedSites;
