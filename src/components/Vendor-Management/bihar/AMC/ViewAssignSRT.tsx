import { useEffect, useMemo, useRef, useState, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { useFocusTrap } from '../../../../hooks/useFocusTrap';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  type ExportColumn,
} from '../../../../common';
import { biharAdminService } from '../bihar-services/biharAdminService';

/* ───────── Responsive page CSS (Exact Assam SWP View Assign reference) ───────── */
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
    .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 520px) {
    .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
  }

  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto; min-width: 0; margin-left: auto; display: flex; align-items: center;
    justify-content: flex-end; flex-wrap: nowrap; gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: nowrap !important; min-width: 0; justify-content: flex-end; }

  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 140px; min-width: 200px; max-width: 240px; }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 0 1 auto; min-width: 0; flex-wrap: nowrap; gap: 4px; }
  .solar-erp-page .ax-export-toolbar__button { padding-inline: 8px !important; min-width: 0; }

  /* All table columns fully scrollable horizontally - no sticky/fixed columns */
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; max-width: 100%; }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display); font-size: var(--ax-text-md); line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions { flex: 0 0 auto; width: 100%; margin-left: 0; flex-wrap: wrap; justify-content: flex-start; }
    .solar-erp-page .ax-card__actions .ax-cluster { flex-wrap: wrap !important; width: 100%; justify-content: flex-start; gap: 8px; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
    .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
  }

  @media (max-width: 490px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 11px; height: 28px; padding: 0 6px !important; }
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
  .ax-modal__backdrop { position: fixed; inset: 0; background: transparent; }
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
  .ax-modal__close:hover { background: var(--ax-surface-hover, #e2e8f0); color: var(--ax-text-strong, #0f172a); }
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

/* ───────── Modal Dialog Component ───────── */
function Modal({
  open, onClose, title, subtitle, children, footer, maxWidth = 780,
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
    return () => window.removeEventListener('keydown', onKey);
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
        <div className="ax-modal__body">{children}</div>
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
  icon, tone, label, value, sub,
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
            width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4, fontFamily: 'var(--ax-font-display)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmtDate = (val?: string | null): string => {
<<<<<<< HEAD
  if (!val) return '-';
=======
  if (!val) return '—';
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
  const d = new Date(String(val).replace(' ', 'T'));
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return String(val).slice(0, 10);
};

<<<<<<< HEAD
const show = (v: any): string => (v === null || v === undefined || String(v).trim() === '' ? '-' : String(v));
=======
const show = (v: any): string => (v === null || v === undefined || String(v).trim() === '' ? '—' : String(v));
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974

/* ───────── Row shape: one row per AMC assignment batch, with its own sites list ───────── */
export interface SrtAmcSite {
  id: string;
  site_name: string;
  dept_name: string;
  location: string;
  firm_name: string;
  ca_no: string;
  sanction_load: string;
  plant_sc: string;
  wo_no: string;
  phase: string;
}

export interface SrtAmcAssignRow {
  id: number;
  amc_type: string;
  state: string;
  district: string;
  sites: SrtAmcSite[];
  assigned_date: string;
  vendor_id: string;
  vendor_name: string;
}

/* Export ke liye flat row (ek site = ek row) */
type ExportRow = SrtAmcSite & {
  batch_id: number;
  amc_type: string;
  state: string;
  district: string;
  assigned_date: string;
  vendor_name: string;
};

/* Find the list inside any API shape: [..] | {data:[..]} | {data:{key:[..]}} */
const pickList = (res: any): any[] => {
  if (Array.isArray(res)) return res;
  const d = res?.data ?? res;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    const arrays = Object.values(d).filter(Array.isArray) as any[][];
    const withSite = arrays.find(
      (a) =>
        a.length > 0 &&
        (a[0]?.srtdata || a[0]?.site_id || Array.isArray(a[0]?.sites) || a[0]?.assign_date || a[0]?.vendor)
    );
    if (withSite) return withSite;
    if (arrays.length > 0) return arrays[0];
  }
  return [];
};

/* Vendor master -> { "82": "Vendor Name" } */
const buildVendorMap = (res: any): Record<string, string> => {
  const map: Record<string, string> = {};
  const d = res?.data ?? res;
  let list: any[] = [];
  if (Array.isArray(d)) list = d;
  else if (Array.isArray(d?.vendors)) list = d.vendors;
  else if (Array.isArray(d?.vendor)) list = d.vendor;
  else if (d && typeof d === 'object') {
    const first = Object.values(d).find(Array.isArray) as any[] | undefined;
    if (first) list = first;
  }
  list.forEach((v: any) => {
    const id = v?.id ?? v?.vendor_id;
    const name = v?.name || v?.firm_name || v?.company_name || v?.company || v?.vendor_name;
    if (id !== undefined && id !== null && name) map[String(id)] = String(name);
  });
  return map;
};

/* item.site_name kabhi '["A","B"]' JSON string aata hai - usse names nikalo */
const namesFromString = (raw: unknown): string[] => {
  if (typeof raw !== 'string') return [];
  const s = raw.trim();
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      const arr = JSON.parse(s);
      if (Array.isArray(arr)) return arr.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      return [s.replace(/[\[\]"']/g, '').trim()].filter(Boolean);
    }
  }
  return [s];
};

const buildSite = (src: any, item: any, fallbackId: string, fallbackName?: string): SrtAmcSite => {
  const s = src && typeof src === 'object' ? src : {};
  return {
    id: String(s.id ?? s.site_id ?? item?.site_id ?? fallbackId),
    site_name: show(s.site_name || s.name || fallbackName),
    dept_name: show(s.dept_name || item?.dept_name),
    location: show(s.location || item?.location),
    firm_name: show(s.firm_name || item?.firm_name),
    ca_no: show(s.ca_no || item?.ca_no),
    sanction_load: show(s.sanction_load || item?.sanction_load),
    plant_sc: show(s.plant_sc || item?.plant_sc),
    wo_no: show(s.wo_no || item?.wo_no),
    phase: show(s.phase || item?.phase || item?.volume),
  };
};

export function BiharSRTAMCAssignViewSite() {
  const [rows, setRows] = useState<SrtAmcAssignRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [detailRow, setDetailRow] = useState<SrtAmcAssignRow | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [amcFilter, setAmcFilter] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');

  // Summary counts from AMC dashboard
  const [summaryData, setSummaryData] = useState<{
    site_count?: number;
    assigned?: number;
    not_assigned?: number;
    complete?: number;
    pending?: number;
  } | null>(null);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [assignRes, vendorRes, dashRes] = await Promise.allSettled([
        biharAdminService.getViewAssignSrtAmc(),
        biharAdminService.getSrtAmcAssignVendorMaster(),
        biharAdminService.getSrtAmcDashboard(),
      ]);

      if (assignRes.status === 'rejected') {
        throw assignRes.reason;
      }

      const vendorMap = vendorRes.status === 'fulfilled' ? buildVendorMap(vendorRes.value) : {};
      const rawList = pickList(assignRes.value);

      const mapped: SrtAmcAssignRow[] = rawList.map((item: any, idx: number) => {
        const batchId = item.id ?? idx + 1;
        const sitesArr: any[] = Array.isArray(item?.sites) ? item.sites : [];
        const siteObjs = sitesArr.filter((x) => x && typeof x === 'object');

        let sites: SrtAmcSite[] = [];
        if (siteObjs.length > 0) {
          sites = siteObjs.map((st, i) => buildSite(st, item, `${batchId}-${i + 1}`));
        } else if (item?.srtdata && typeof item.srtdata === 'object') {
          sites = [buildSite(item.srtdata, item, `${batchId}-1`)];
        } else {
          const names = namesFromString(item?.site_name);
          sites = names.length > 0
            ? names.map((n, i) => buildSite({}, item, `${batchId}-${i + 1}`, n))
            : [buildSite({}, item, `${batchId}-1`)];
        }

        const s = item?.srtdata ?? siteObjs[0] ?? {};
        const rawVendorId = item.amc_assigned_to ?? item.vendor ?? item.vendors?.id;
        const vendorId = rawVendorId !== null && rawVendorId !== undefined ? String(rawVendorId) : '';
        const vendorNameFromObj =
          (item.vendors && typeof item.vendors === 'object' ? item.vendors.name || item.vendors.vendor_name : '') ||
          item.vendor_name ||
          '';

        return {
<<<<<<< HEAD
          id: batchId,
          amc_type: item.amc ? `AMC ${item.amc}` : item.purpose ? String(item.purpose).toUpperCase() : '-',
=======
          id: item.id ?? idx + 1,
<<<<<<< HEAD
          amc_type: item.amc ? `AMC ${item.amc}` : '-',
=======
          amc_type: item.amc ? `AMC ${item.amc}` : '—',
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          state: show(item.state || s.state),
          district: show(item.district || s.district),
          sites,
          assigned_date: item.assign_date || item.amc_assigned_time || item.created_at || '',
          vendor_id: vendorId,
<<<<<<< HEAD
          vendor_name: vendorNameFromObj || (vendorId ? vendorMap[vendorId] || `Vendor #${vendorId}` : '-'),
=======
<<<<<<< HEAD
          vendor_name: vendorId ? vendorMap[vendorId] || `Vendor #${vendorId}` : '-',
=======
          vendor_name: vendorId ? vendorMap[vendorId] || `Vendor #${vendorId}` : '—',
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        };
      });
      setRows(mapped);

      const assignBody = (assignRes.value as any)?.data ?? assignRes.value ?? {};
      if (dashRes.status === 'fulfilled') {
        const d = (dashRes.value as any)?.data ?? dashRes.value ?? {};
        const s = d.srtdatas ?? {};
        if (s.site_count !== undefined) {
          setSummaryData({
            site_count: Number(s.site_count) || 0,
            assigned: Number(s.amc_assigned) || 0,
            not_assigned: Number(s.not_assigned) || 0,
            complete: Number(s.amc_complete) || 0,
            pending: Number(s.amc_pending) || 0,
          });
        }
      } else if (assignBody && assignBody.totalsite !== undefined) {
        setSummaryData({
          site_count: Number(assignBody.totalsite) || 0,
          assigned: mapped.reduce((a, r) => a + r.sites.length, 0),
          not_assigned: Number(assignBody.cancelsite) || 0,
          complete: Number(assignBody.complete) || 0,
          pending: Number(assignBody.pendingsite) || 0,
        });
      }
    } catch (err: any) {
      console.error('Failed to load Bihar SRT AMC assignments:', err);
      setErrorMsg(err?.message || 'Failed to fetch AMC assigned sites.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const amcOptions = useMemo(() => {
    const set = new Set<string>();
<<<<<<< HEAD
    rows.forEach((r) => r.amc_type !== '-' && set.add(r.amc_type));
=======
    rows.forEach((r) => r.amc_type !== '—' && set.add(r.amc_type));
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    return Array.from(set).sort();
  }, [rows]);

  const districtOptions = useMemo(() => {
    const set = new Set<string>();
<<<<<<< HEAD
    rows.forEach((r) => r.district !== '-' && set.add(r.district));
=======
    rows.forEach((r) => r.district !== '—' && set.add(r.district));
>>>>>>> acd8d1305651a78651d04b9ee09ac146af525974
    return Array.from(set).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    let list = rows;
    if (amcFilter !== 'all') list = list.filter((r) => r.amc_type === amcFilter);
    if (districtFilter !== 'all') list = list.filter((r) => r.district.toLowerCase() === districtFilter.toLowerCase());

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const head = [r.id, r.amc_type, r.state, r.district, r.vendor_name];
      const siteVals = r.sites.flatMap((s) => [s.site_name, s.dept_name, s.location, s.firm_name, s.ca_no, s.sanction_load, s.plant_sc, s.wo_no, s.phase]);
      return [...head, ...siteVals].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [rows, searchQuery, amcFilter, districtFilter]);

  const pagination = usePagination(filteredRows, { initialPageSize: 100 });

  /* Export: ek site = ek row (saari site details ke saath) */
  const exportRows: ExportRow[] = useMemo(
    () =>
      filteredRows.flatMap((r) =>
        r.sites.map((s) => ({
          ...s,
          batch_id: r.id,
          amc_type: r.amc_type,
          state: r.state,
          district: r.district,
          assigned_date: r.assigned_date,
          vendor_name: r.vendor_name,
        }))
      ),
    [filteredRows]
  );

  const exportCols: ExportColumn<ExportRow>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r: ExportRow, idx?: number) => (idx !== undefined ? idx + 1 : '') } as any,
      { header: 'Batch ID', accessor: (r: ExportRow) => r.batch_id },
      { header: 'Amc Type', accessor: (r: ExportRow) => r.amc_type },
      { header: 'State', accessor: (r: ExportRow) => r.state.toUpperCase() },
      { header: 'District', accessor: (r: ExportRow) => r.district },
      { header: 'Dept Name', accessor: (r: ExportRow) => r.dept_name },
      { header: 'Site Name', accessor: (r: ExportRow) => r.site_name },
      { header: 'Location', accessor: (r: ExportRow) => r.location },
      { header: 'Firm Name', accessor: (r: ExportRow) => r.firm_name },
      { header: 'CA No', accessor: (r: ExportRow) => r.ca_no },
      { header: 'Sanction Load', accessor: (r: ExportRow) => r.sanction_load },
      { header: 'Plant SC', accessor: (r: ExportRow) => r.plant_sc },
      { header: 'WO No', accessor: (r: ExportRow) => r.wo_no },
      { header: 'Phase', accessor: (r: ExportRow) => r.phase },
      { header: 'Assigned Date', accessor: (r: ExportRow) => fmtDate(r.assigned_date) },
      { header: 'Assigned Vendor', accessor: (r: ExportRow) => r.vendor_name },
    ],
    []
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const fileBase = 'Bihar_SRT_AMC_View_Assign';
  const fileTitle = 'Bihar SRT AMC Assigned Site Register';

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

  // KPI values (dashboard numbers if available, else from the rows)
  const totalSiteCount = rows.reduce((a, r) => a + r.sites.length, 0);
  const totalSites = summaryData?.site_count ?? totalSiteCount;
  const assignedSites = summaryData?.assigned ?? totalSiteCount;
  const notAssignedSites = summaryData?.not_assigned ?? 0;
  const completeAmc = summaryData?.complete ?? 0;
  const pendingAmc = summaryData?.pending ?? totalSiteCount;

  const hasFilters = searchQuery.trim() !== '' || amcFilter !== 'all' || districtFilter !== 'all';

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="View Assign BIHAR SRT Site"
        subtitle="View AMC assigned sites with vendor and site details"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar', href: '/vendor-management/bihar' },
          { label: 'SRT AMC', href: '/vendor-management/bihar/srt/amc/dashboard' },
          { label: 'Bihar Assign Srt Amc Site' },
        ]}
      />

      {/* ── Status Feedback Banner ── */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c',
            borderRadius: 8, marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>
            ×
          </button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards ── */}
      <div className="asw-cards-row">
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
          }
          tone="accent"
          label="Total Sites"
          value={totalSites}
          sub={`Assigned: ${assignedSites} / Unassigned: ${notAssignedSites}`}
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <polyline points="16 11 18 13 22 9" />
            </svg>
          }
          tone="cyan"
          label="AMC Assigned"
          value={assignedSites}
          sub="Assigned to AMC vendors"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
          tone="emerald"
          label="AMC Complete"
          value={completeAmc}
          sub="AMC visits completed"
        />
        <KpiCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
          tone="amber"
          label="AMC Pending"
          value={pendingAmc}
          sub="Awaiting AMC completion"
        />
      </div>

      {/* ── Main Data Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">View Assign BIHAR SRT Site</h2>
            <p className="ax-card__subtitle">
              <span className="ax-num">{filteredRows.length}</span> of <span className="ax-num">{rows.length}</span> AMC assignments
              {' '}· Sites <b className="ax-num">{exportRows.length}</b>
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <select
                id="amc_type_filter"
                className="ax-input ax-input--sm"
                style={{ width: 120, height: 32, fontSize: 'var(--ax-text-xs)' }}
                value={amcFilter}
                onChange={(e) => {
                  setAmcFilter(e.target.value);
                  pagination.setPage(1);
                }}
                aria-label="Filter by AMC type"
              >
                <option value="all">All AMC</option>
                {amcOptions.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>

              <select
                id="assign_district_filter"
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
                {districtOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>

              {hasFilters && (
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost ax-btn--sm"
                  onClick={() => {
                    setSearchQuery('');
                    setAmcFilter('all');
                    setDistrictFilter('all');
                    pagination.setPage(1);
                  }}
                  style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}
                >
                  Reset
                </button>
              )}

              <Link
                to="/vendor-management/bihar/srt/amc/assign"
                className="ax-btn ax-btn--primary ax-btn--sm"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px',
                  fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                }}
              >
                + Assign New Site
              </Link>
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search site, vendor, district, CA no..."
                size="sm"
              />
              <TableExportToolbar
                onCopy={() => copyToClipboard(exportRows, exportCols)}
                onExportCSV={() => exportToCSV(exportRows, exportCols, `${fileBase}_${stamp}`)}
                onExportExcel={() => exportToExcel(exportRows, exportCols, `${fileBase}_${stamp}`)}
                onExportPDF={() => exportToPDF(exportRows, exportCols, fileTitle)}
              />
            </div>
          </div>
        </div>

        {/* ── Responsive Horizontal Scroll Table ── */}
        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1100 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Amc Type</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Site Name</th>
                <th className="ax-table__th">Site Count</th>
                <th className="ax-table__th">Assigned Date</th>
                <th className="ax-table__th">Assigned Vendor</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={centerCell}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <span className="ax-spinner" aria-hidden="true" />
                      <span>Loading AMC assigned sites...</span>
                    </div>
                  </td>
                </tr>
              ) : pagination.paged.length === 0 ? (
                <tr>
                  <td colSpan={9} style={centerCell}>
                    <TableEmptyState
                      title="No AMC assignments found"
                      description={searchQuery ? 'Try adjusting your search criteria' : 'No sites have been assigned for AMC yet'}
                    />
                  </td>
                </tr>
              ) : (
                pagination.paged.map((row: SrtAmcAssignRow, idx: number) => {
                  const globalIdx = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  const count = row.sites.length;
                  const first = row.sites[0]?.site_name || '-';
                  const extra = count - 1;
                  return (
                    <tr key={`${row.id}-${idx}`}>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{globalIdx}</td>
                      <td className="ax-table__td">
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
                          {row.amc_type}
                        </span>
                      </td>
                      <td className="ax-table__td">{row.state.toUpperCase()}</td>
                      <td className="ax-table__td">{row.district}</td>
                      <td
                        className="ax-table__td"
                        style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600, color: 'var(--ax-text-strong)' }}
                        title={row.sites.map((s) => s.site_name).join(', ')}
                      >
                        {first}{extra > 0 ? ` +${extra} more` : ''}
                      </td>
                      <td className="ax-table__td">
                        <button
                          type="button"
                          onClick={() => setDetailRow(row)}
                          style={{
                            background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb', border: '1px solid rgba(37, 99, 235, 0.25)',
                            borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 700, cursor: 'pointer',
                          }}
                          title="Click to view assigned sites"
                        >
                          {count} Site{count === 1 ? '' : 's'} ↗
                        </button>
                      </td>
                      <td className="ax-table__td">{fmtDate(row.assigned_date)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>{row.vendor_name}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setDetailRow(row)}
                          style={{
                            padding: '4px 8px', borderRadius: 6, background: 'var(--ax-surface-subtle, #f1f5f9)',
                            border: '1px solid var(--ax-border, #cbd5e1)', color: 'var(--ax-text-strong)',
                            fontSize: 11, fontWeight: 600, cursor: 'pointer',
                          }}
                        >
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

      {/* ── Modal Dialog: Assigned AMC Sites ── */}
      <Modal
        open={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={`Assigned Sites: ${detailRow?.vendor_name || ''}`}
        subtitle={detailRow ? `Batch ID #${detailRow.id} • District: ${detailRow.district} • Total: ${detailRow.sites.length} Site(s)` : undefined}
        maxWidth={980}
        footer={
          <button
            type="button"
            className="ax-btn ax-btn--primary"
            onClick={() => setDetailRow(null)}
            style={{ padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
          >
            Close
          </button>
        }
      >
        {detailRow && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 8 }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Vendor</span>
                <strong style={{ fontSize: 13 }}>{detailRow.vendor_name || 'N/A'}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>AMC Type</span>
                <strong style={{ fontSize: 13 }}>{detailRow.amc_type}</strong>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>Assigned Date</span>
                <strong style={{ fontSize: 13 }}>{fmtDate(detailRow.assigned_date)}</strong>
              </div>
            </div>

            <div style={{ maxHeight: 380, overflow: 'auto' }}>
              <table className="ax-table ax-table--hover" style={{ width: '100%', fontSize: 12, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr>
                    <th className="ax-table__th">#</th>
                    <th className="ax-table__th">Site Name</th>
                    <th className="ax-table__th">Dept Name</th>
                    <th className="ax-table__th">Location</th>
                    <th className="ax-table__th">Firm Name</th>
                    <th className="ax-table__th">CA No</th>
                    <th className="ax-table__th">Sanction Load</th>
                    <th className="ax-table__th">Plant SC</th>
                    <th className="ax-table__th">WO No</th>
                    <th className="ax-table__th">Phase</th>
                  </tr>
                </thead>
                <tbody>
                  {detailRow.sites.map((s, sIdx) => (
                    <tr key={`${s.id}-${sIdx}`}>
                      <td className="ax-table__td">{sIdx + 1}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{s.site_name}</td>
                      <td className="ax-table__td">{s.dept_name}</td>
                      <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={s.location}>{s.location}</td>
                      <td className="ax-table__td">{s.firm_name}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'monospace' }}>{s.ca_no}</td>
                      <td className="ax-table__td ax-num">{s.sanction_load}</td>
                      <td className="ax-table__td ax-num">{s.plant_sc}</td>
                      <td className="ax-table__td">{s.wo_no}</td>
                      <td className="ax-table__td">{s.phase}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default BiharSRTAMCAssignViewSite;