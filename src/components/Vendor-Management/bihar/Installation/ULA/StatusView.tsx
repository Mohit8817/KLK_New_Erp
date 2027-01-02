import { useState, useMemo, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  biharAdminService,
  resolveBiharMediaUrl,
} from '../../bihar-services/biharAdminService';
import { BIHAR_DISTRICTS } from '../../bihar-types';
import {
  TableExportToolbar,
  SearchInput,
  Pagination,
  TableEmptyState,
  KpiSkeleton,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';

interface UlaStatusRecord {
  id: number | string;
  site_name?: string;
  beneficiary_name?: string;
  district?: string;
  block?: string;
  village?: string;
  ca_no?: string;
  sanction_load?: string | number;
  contact_no?: string;
  vendor_name?: string;
  structure_status?: string | number;
  inst_status?: string | number;
  verify_status?: string | number;
  doc_status?: string | number;
  claim_status?: string | number;
  payment_status?: string | number;
  structure_image?: string;
  complete_photo?: string;
  installation_image?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

type Row = UlaStatusRecord;
type VerifyFilter = 'all' | 'approved' | 'pending' | 'rejected';

const DASH = '-';
const txt = (v: unknown) => {
  if (v === null || v === undefined) return DASH;
  const s = String(v).trim();
  return !s || s.toLowerCase() === 'null' || s.toLowerCase() === 'undefined' ? DASH : s;
};

const fmtDate = (v: unknown): string => {
  const s = txt(v);
  if (s === DASH) return DASH;
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  const d = new Date(s.includes(' ') && !s.includes('T') ? s.replace(' ', 'T') : s);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return s.slice(0, 10);
};

const fmtState = (v: unknown): string => {
  const s = txt(v);
  if (s === DASH) return 'Bihar';
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

const beneficiaryOf = (r: Row) => r.beneficiary_name || r.consumer_name || r.site_name || `Site #${r.id}`;

type BadgeTone = 'success' | 'warning' | 'danger' | 'info';
interface BadgeState {
  label: string;
  tone: BadgeTone;
}

const mapDoneStatus = (raw: unknown, doneLabel = 'Complete'): BadgeState => {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s === '1' || s === 'complete' || s === 'completed' || s === 'installed' || s === 'submitted' || s === 'raised' || s === 'yes' || s === 'done') {
    return { label: doneLabel, tone: 'success' };
  }
  if (s === '2' || s === 'rejected' || s === 'reject') {
    return { label: 'Rejected', tone: 'danger' };
  }
  return { label: 'Pending', tone: 'warning' };
};

const mapVerifyStatus = (raw: unknown): BadgeState => {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s === '1' || s === 'approved' || s === 'approve' || s === 'verified') {
    return { label: 'Approved', tone: 'success' };
  }
  if (s === '2' || s === 'rejected' || s === 'reject') {
    return { label: 'Rejected', tone: 'danger' };
  }
  return { label: 'Pending', tone: 'warning' };
};

const mapPaymentStatus = (raw: unknown): BadgeState => {
  const s = String(raw ?? '').toLowerCase().trim();
  if (s === '1' || s === 'paid' || s === 'complete' || s === 'completed' || s === 'done') {
    return { label: 'Paid', tone: 'success' };
  }
  if (s === '2' || s.includes('partial')) {
    return { label: 'Partially Paid', tone: 'info' };
  }
  return { label: 'Pending', tone: 'warning' };
};

const isInstalled = (r: Row): boolean =>
  mapDoneStatus(r.inst_status ?? r.installation_status, 'Complete').tone === 'success';

const isStructureApproved = (r: Row): boolean =>
  mapDoneStatus(r.structure_status, 'Complete').tone === 'success';

const verifyState = (r: Row): 'approved' | 'rejected' | 'pending' => {
  const st = mapVerifyStatus(r.inst_verify_status ?? r.verify_status);
  return st.tone === 'success' ? 'approved' : st.tone === 'danger' ? 'rejected' : 'pending';
};

const resolveVendor = (r: Row, vendorMap: Record<string, string>): string => {
  const direct = txt(r.vendor_name ?? r.firm_name_vendor);
  if (direct !== DASH) return direct;
  if (r.vendors && typeof r.vendors === 'object') {
    const vn = txt(r.vendors.name ?? r.vendors.vendor_name ?? r.vendors.company);
    if (vn !== DASH) return vn;
  }
  if (r.vendor && typeof r.vendor === 'object') {
    const vn = txt(r.vendor.name ?? r.vendor.vendor_name ?? r.vendor.company);
    if (vn !== DASH) return vn;
  }
  const key = txt(r.inst_vendor ?? r.vendor_id ?? r.vendor);
  if (key !== DASH) return vendorMap[key] || `Vendor #${key}`;
  return DASH;
};

const StatusBadge = ({ state }: { state: BadgeState }) => (
  <span className={`ax-badge ax-badge--soft ax-badge--pill ax-badge--${state.tone}`}>
    <span className="ax-badge__dot" />
    {state.label}
  </span>
);

/* ───────── Responsive page CSS (Exact Karnataka SWP Standard) ───────── */
const PAGE_CSS = `
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }
  .solar-erp-page .ax-card__header {
    display: flex; flex-wrap: nowrap; align-items: flex-start; justify-content: space-between; gap: 12px;
  }
  .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 220px; max-width: 100%; }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle { max-width: none; word-break: normal; overflow-wrap: normal; hyphens: none; }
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
  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; }

  /* Modal Styling matching Karnataka standard */
  .ax-modal {
    position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;
    padding: 16px;
  }
  .ax-modal__backdrop {
    position: absolute; inset: 0; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(4px);
  }
  .ax-modal__dialog {
    position: relative; z-index: 1; background: var(--ax-bg-surface, #ffffff); border-radius: 14px;
    box-shadow: 0 20px 40px -15px rgba(0,0,0,0.3); border: 1px solid var(--ax-border, #e2e8f0);
    width: 100%; max-width: 800px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden;
  }
  .ax-modal__header {
    padding: 16px 20px; border-bottom: 1px solid var(--ax-border, #e2e8f0); display: flex;
    justify-content: space-between; align-items: center; background: var(--ax-bg-subtle, #f8fafc);
  }
  .ax-modal__close {
    border: none; background: transparent; cursor: pointer; font-size: 18px; color: var(--ax-text-muted, #64748b);
    display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 6px;
  }
  .ax-modal__close:hover { background: var(--ax-border, #e2e8f0); color: var(--ax-text-strong, #0f172a); }
  .ax-modal__body { padding: 20px; overflow-y: auto; }
  .ax-modal__footer {
    padding: 12px 20px; border-top: 1px solid var(--ax-border, #e2e8f0); display: flex; justify-content: flex-end;
    background: var(--ax-bg-subtle, #f8fafc); gap: 10px;
  }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
    .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 180px; }
  }
  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 10px; }
    .solar-erp-page .ax-card__titles { flex: 0 0 auto; min-width: 0; width: 100%; max-width: 100%; }
    .solar-erp-page .ax-card__actions { width: 100%; justify-content: stretch; margin-left: 0; }
    .solar-erp-page .ax-card__actions .ax-cluster { width: 100%; flex-wrap: wrap !important; }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; max-width: 100%; }
  }
`;

const actionsRowStyle = { gap: 'var(--ax-space-2)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', width: '100%' } as const;

type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber';

const TONE: Record<KpiTone, { bg: string; fg: string }> = {
  accent: { bg: 'rgba(var(--ax-accent-rgb, 37, 99, 235), 0.12)', fg: 'var(--ax-accent, #2563eb)' },
  cyan: { bg: 'color-mix(in oklab, var(--ax-viz-cyan, #0891b2) 14%, transparent)', fg: 'var(--ax-viz-cyan, #0891b2)' },
  emerald: { bg: 'color-mix(in oklab, var(--ax-viz-emerald, #10b981) 14%, transparent)', fg: 'var(--ax-viz-emerald, #10b981)' },
  amber: { bg: 'color-mix(in oklab, var(--ax-viz-amber, #f59e0b) 14%, transparent)', fg: 'var(--ax-viz-amber, #f59e0b)' },
};

const svgIcon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: '100%', height: '100%' }}>{children}</svg>
);

function KpiCard({ icon, tone, label, value, sub }: { icon: ReactNode; tone: KpiTone; label: string; value: ReactNode; sub: string }) {
  const t = TONE[tone];
  return (
    <div className="ax-card ax-col--3" style={{ padding: '14px 18px', borderRadius: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: t.bg, color: t.fg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ width: 15, height: 15, display: 'inline-flex' }}>{icon}</span>
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ax-text-muted)', letterSpacing: '0.04em' }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: t.fg, marginTop: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

export function BiharULAInstallationStatusView() {
  const [searchParams] = useSearchParams();
  const statusParam = searchParams.get('status') || 'complete';
  const districtParam = searchParams.get('district');
  const vendorParam = searchParams.get('vendor');

  const loadGenRef = useRef(0);
  const [items, setItems] = useState<Row[]>([]);
  const [vendorMap, setVendorMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [verifyFilter, setVerifyFilter] = useState<VerifyFilter>('all');
  const [selectedDistrict, setSelectedDistrict] = useState(districtParam || 'all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [selectedRecord, setSelectedRecord] = useState<Row | null>(null);

  const pageTitle = useMemo(() => {
    let t = `Bihar ULA Sites: ${statusParam.replace(/-/g, ' ').toUpperCase()}`;
    if (districtParam && districtParam !== 'All') t += ` (${districtParam})`;
    if (vendorParam) t += ` (Vendor #${vendorParam})`;
    return t;
  }, [statusParam, districtParam, vendorParam]);

  const loadData = useCallback(async () => {
    const gen = ++loadGenRef.current;
    setLoading(true);
    setErrorMsg('');
    try {
      const fetchMain = () => {
        if (districtParam && districtParam !== 'All') {
          return biharAdminService.getViewUlaDashboardDistrictwise(statusParam, districtParam);
        }
        if (vendorParam) {
          return biharAdminService.getViewUlaDashboardVendorwise(statusParam, String(vendorParam));
        }
        return biharAdminService.getViewUlaDashboard(statusParam);
      };

      const [res, masterRes]: [any, any] = await Promise.all([
        fetchMain(),
        biharAdminService.getUlaAssignMaster().catch(() => null),
      ]);
      if (gen !== loadGenRef.current) return;

      const vMap: Record<string, string> = {};
      const addVendors = (vList: any) => {
        if (!Array.isArray(vList)) return;
        vList.forEach((v: any) => {
          if (!v || typeof v !== 'object') return;
          const idKey = txt(v.id ?? v.vendor_id);
          const nameVal = txt(v.name ?? v.vendor_name ?? v.company ?? v.firm_name);
          if (idKey !== DASH && nameVal !== DASH) vMap[idKey] = nameVal;
        });
      };
      addVendors(masterRes?.vendors ?? masterRes?.data?.vendors ?? (Array.isArray(masterRes?.data) ? masterRes.data : Array.isArray(masterRes) ? masterRes : []));
      addVendors(res?.data?.vendors ?? res?.vendors ?? res?.data?.vendor);
      setVendorMap(vMap);

      const d = res?.data && !Array.isArray(res.data) ? res.data : res || {};
      const rawCandidates = [
        d.ula,
        d.uladata,
        d.sites,
        d.installations,
        d.data,
        Array.isArray(res?.data) ? res.data : null,
        Array.isArray(res) ? res : null,
      ];
      let list: any[] = rawCandidates.find(Array.isArray) ?? [];
      if (list.length === 0 && d && typeof d === 'object') {
        for (const [k, v] of Object.entries(d)) {
          if (Array.isArray(v) && !/^(vendor|vendors|errors|users)$/i.test(k)) {
            list = v;
            break;
          }
        }
      }
      setItems(list);
    } catch (err: any) {
      if (gen !== loadGenRef.current) return;
      console.error('Bihar ULA StatusView load error:', err);
      setErrorMsg(err?.message || 'Failed to load Bihar ULA status records from server.');
      setItems([]);
    } finally {
      if (gen === loadGenRef.current) setLoading(false);
    }
  }, [statusParam, districtParam, vendorParam]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* ── KPI summary derived from actual data ── */
  const summary = useMemo(() => {
    const total = items.length;
    const installed = items.filter(isInstalled).length;
    const structApp = items.filter(isStructureApproved).length;
    const vApp = items.filter((r) => verifyState(r) === 'approved').length;
    const vRej = items.filter((r) => verifyState(r) === 'rejected').length;
    const vPend = items.filter((r) => verifyState(r) === 'pending').length;
    return { total, installed, structApp, vApp, vRej, vPend };
  }, [items]);

  const districtOptions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((r) => r.district && set.add(String(r.district).trim()));
    BIHAR_DISTRICTS.forEach((d) => set.add(d));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((r) => {
      if (verifyFilter !== 'all' && verifyState(r) !== verifyFilter) return false;
      if (selectedDistrict !== 'all' && String(r.district || '').trim().toLowerCase() !== selectedDistrict.toLowerCase()) return false;
      if (!q) return true;
      return [
        resolveVendor(r, vendorMap),
        r.discom,
        r.state,
        r.district,
        r.block,
        r.village,
        r.phase,
        r.ca_no,
        beneficiaryOf(r),
        r.contact_no,
        r.inst_remarks,
        r.agency_remarks,
      ].some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [items, search, verifyFilter, selectedDistrict, vendorMap]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const hasFilters = !!search || verifyFilter !== 'all' || selectedDistrict !== 'all';
  const clearFilters = () => {
    setSearch('');
    setVerifyFilter('all');
    setSelectedDistrict('all');
    setCurrentPage(1);
  };

  const exportCols: ExportColumn<Row>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor', accessor: (r) => resolveVendor(r, vendorMap) },
      { header: 'Assign Date', accessor: (r) => fmtDate(r.inst_assign_date) },
      { header: 'Discom', accessor: (r) => txt(r.discom) },
      { header: 'State', accessor: (r) => fmtState(r.state) },
      { header: 'District', accessor: (r) => txt(r.district) },
      { header: 'Block', accessor: (r) => txt(r.block) },
      { header: 'Village', accessor: (r) => txt(r.village) },
      { header: 'Phase', accessor: (r) => txt(r.phase) },
      { header: 'CA No.', accessor: (r) => txt(r.ca_no) },
      { header: 'Beneficiary Name', accessor: (r) => beneficiaryOf(r) },
      { header: 'Beneficiary Contact', accessor: (r) => txt(r.contact_no) },
      { header: 'Remarks', accessor: (r) => txt(r.inst_remarks ?? r.agency_remarks ?? r.remarks) },
      { header: 'Structure Status', accessor: (r) => mapDoneStatus(r.structure_status, 'Complete').label },
      { header: 'Structure Verification Status', accessor: (r) => mapVerifyStatus(r.structure_verify_status).label },
      { header: 'Installation Status', accessor: (r) => mapDoneStatus(r.inst_status, 'Complete').label },
      { header: 'Installation Verification Status', accessor: (r) => mapVerifyStatus(r.inst_verify_status ?? r.verify_status).label },
      { header: 'Document Status', accessor: (r) => mapDoneStatus(r.inst_doc_submit, 'Submitted').label },
      { header: 'Document Verification Status', accessor: (r) => mapVerifyStatus(r.inst_doc_verify_status).label },
      { header: '50% Claim Status', accessor: (r) => mapDoneStatus(r.inst_pay50_claim_status, 'Raised').label },
      { header: '50% Claim Verification Status', accessor: (r) => mapVerifyStatus(r.inst_pay50_claim_verify_status).label },
      { header: '50% Payment Status', accessor: (r) => mapPaymentStatus(r.inst_pay50_status).label },
      { header: '30% Claim Status', accessor: (r) => mapDoneStatus(r.inst_claim_status, 'Raised').label },
      { header: '30% Claim Verification Status', accessor: (r) => mapVerifyStatus(r.inst_claim_verify_status).label },
      { header: '30% Payment Status', accessor: (r) => mapPaymentStatus(r.inst_pay_status).label },
    ],
    [vendorMap]
  );

  const handleCopy = () => copyTableDataToClipboard(filtered, exportCols);
  const handleCsv = () => exportDataToCSV('Bihar_ULA_Status_View', filtered, exportCols);
  const handleExcel = () => exportDataToExcel('Bihar_ULA_Status_View', filtered, exportCols);
  const handlePdf = () => printTableData(pageTitle, filtered, exportCols);

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>
      <style>{`
        .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; }
        .solar-erp-page .asw-filter-select { width: 140px; height: 32px; font-size: var(--ax-text-xs); }
        @media (max-width: 760px) {
          .solar-erp-page .ax-card__actions .asw-filter-select { flex: 1 1 100%; width: 100%; max-width: 100%; min-height: 36px; }
          .solar-erp-page .ax-card__actions .ax-export-toolbar,
          .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
          .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
          .solar-erp-page .ax-table-wrap { max-width: 100%; }
          .solar-erp-page .ax-table th,
          .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
          .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
        }
        @media (max-width: 640px) {
          .solar-erp-page .ax-dash-grid { gap: 10px !important; }
          .solar-erp-page .ax-dash-grid .ax-col--3 { grid-column: span 6; }
          .solar-erp-page .ax-dash-grid .ax-col--3 .ax-card { padding: 11px 12px !important; }
          .ax-modal { padding: 10px !important; align-items: flex-end !important; }
          .ax-modal__dialog { width: 100% !important; max-width: 100% !important; max-height: 92vh !important; border-radius: 14px !important; }
          .ax-modal__header { padding: 14px 16px !important; }
          .ax-modal__body { padding: 14px 16px !important; max-height: calc(92vh - 115px) !important; }
          .ax-modal__footer { padding: 12px 16px !important; flex-wrap: wrap; gap: 8px; }
        }
        @media (max-width: 340px) {
          .solar-erp-page .ax-dash-grid .ax-col--3 { grid-column: span 12; }
        }
      `}</style>

      <PageHead
        title={pageTitle}
        subtitle="Urban Local Areas (ULA) solar pump site execution and status register"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar', href: '/vendor-management/bihar' },
          { label: 'ULA Installation', href: '/vendor-management/bihar/ula/installation/dashboard' },
          { label: 'Status View' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={loadData} disabled={loading}>
              <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 14, height: 14 }}>
                <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
              </svg>
              <span className="ax-btn__label">Refresh</span>
            </button>
            <Link to="/vendor-management/bihar/ula/installation/dashboard" className="ax-btn ax-btn--primary ax-btn--sm">
              <span className="ax-btn__label">← Back to Dashboard</span>
            </Link>
          </div>
        }
      />

      {errorMsg && !loading && (
        <div className="ax-alert ax-alert--danger" role="alert" style={{ marginBottom: 16 }}>
          <div className="ax-alert__content">{errorMsg}</div>
          <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setErrorMsg('')}>✕</button>
        </div>
      )}

      <div className="ax-dash-grid">
        {/* ── KPI Row ── */}
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard
              tone="accent"
              label="Total Records"
              value={summary.total.toLocaleString('en-IN')}
              sub={`${summary.installed} installed · ${summary.total - summary.installed} pending`}
              icon={svgIcon(
                <>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 15l2 2 4-4" />
                </>
              )}
            />
            <KpiCard
              tone="emerald"
              label="Installed Sites"
              value={summary.installed.toLocaleString('en-IN')}
              sub={`${summary.total - summary.installed} awaiting field execution`}
              icon={svgIcon(
                <>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="M22 4L12 14.01l-3-3" />
                </>
              )}
            />
            <KpiCard
              tone="cyan"
              label="Structure Approved"
              value={summary.structApp.toLocaleString('en-IN')}
              sub="Foundation verified"
              icon={svgIcon(
                <>
                  <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
                  <path d="M9 12l2 2 4-4" />
                </>
              )}
            />
            <KpiCard
              tone="amber"
              label="Verify Approved"
              value={summary.vApp.toLocaleString('en-IN')}
              sub={`${summary.vPend} pending · ${summary.vRej} rejected`}
              icon={svgIcon(
                <>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </>
              )}
            />
          </>
        )}

        {/* ── Main Table Card ── */}
        <section className="ax-card ax-col--12" role="region" aria-label="Bihar ULA status records table">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">Bihar ULA Status Records</h2>
              <p className="ax-card__subtitle">
                <span className="ax-num">{filtered.length}</span> of <span className="ax-num">{items.length}</span> sites
                {' '}· Installed <b className="ax-num">{summary.installed}</b> · Structure Approved <b className="ax-num">{summary.structApp}</b> · Verified <b className="ax-num">{summary.vApp}</b>
              </p>
            </div>

            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                <select
                  className="ax-input ax-input--sm asw-filter-select"
                  aria-label="Filter by district"
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="all">All Districts</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select
                  className="ax-input ax-input--sm asw-filter-select"
                  aria-label="Filter by verify status"
                  value={verifyFilter}
                  onChange={(e) => {
                    setVerifyFilter(e.target.value as VerifyFilter);
                    setCurrentPage(1);
                  }}
                >
                  <option value="all">All Verify Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>

                {hasFilters && (
                  <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={clearFilters} style={{ height: 30, padding: '0 8px', fontSize: 'var(--ax-text-xs)' }}>
                    Reset
                  </button>
                )}

                <SearchInput
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    setCurrentPage(1);
                  }}
                  placeholder="Search site, CA no, vendor..."
                  size="sm"
                  ariaLabel="Search ULA sites"
                />

                <TableExportToolbar onCopy={handleCopy} onExportCSV={handleCsv} onExportExcel={handleExcel} onExportPDF={handlePdf} />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
              <caption className="ax-visually-hidden">Bihar ULA Status Records</caption>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Vendor</th>
                  <th className="ax-table__th" scope="col">Assign Date</th>
                  <th className="ax-table__th" scope="col">Discom</th>
                  <th className="ax-table__th" scope="col">State</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th" scope="col">Block</th>
                  <th className="ax-table__th" scope="col">Village</th>
                  <th className="ax-table__th" scope="col">Phase</th>
                  <th className="ax-table__th" scope="col">CA No.</th>
                  <th className="ax-table__th" scope="col">Beneficiary Name</th>
                  <th className="ax-table__th" scope="col">Beneficiary Contact</th>
                  <th className="ax-table__th" scope="col">Remarks</th>
                  <th className="ax-table__th" scope="col">Structure Status</th>
                  <th className="ax-table__th" scope="col">Structure Verification Status</th>
                  <th className="ax-table__th" scope="col">Installation Status</th>
                  <th className="ax-table__th" scope="col">Installation Verification Status</th>
                  <th className="ax-table__th" scope="col">Document Status</th>
                  <th className="ax-table__th" scope="col">Document Verification Status</th>
                  <th className="ax-table__th" scope="col">50% Claim Status</th>
                  <th className="ax-table__th" scope="col">50% Claim Verification Status</th>
                  <th className="ax-table__th" scope="col">50% Payment Status</th>
                  <th className="ax-table__th" scope="col">30% Claim Status</th>
                  <th className="ax-table__th" scope="col">30% Claim Verification Status</th>
                  <th className="ax-table__th" scope="col">30% Payment Status</th>
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading && (
                  <tr>
                    <td colSpan={25} style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--ax-text-muted)' }}>
                      <span className="ax-spinner" style={{ width: 20, height: 20, marginRight: 8, verticalAlign: 'middle' }} />
                      Loading Bihar ULA status records from server...
                    </td>
                  </tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={25} style={{ padding: 0 }}>
                      <TableEmptyState
                        title="No records found"
                        message={hasFilters ? 'No sites match your filters. Try clearing filters or search term.' : errorMsg || 'No sites found for this status query.'}
                        onClear={hasFilters ? clearFilters : undefined}
                        clearLabel="Clear filters"
                      />
                    </td>
                  </tr>
                )}
                {!loading &&
                  paged.map((row, idx) => {
                    const srNo = (currentPage - 1) * pageSize + idx + 1;
                    return (
                      <tr key={row.id ?? idx} className="ax-table__row">
                        <td className="ax-table__td ax-num">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{resolveVendor(row, vendorMap)}</td>
                        <td className="ax-table__td">{fmtDate(row.inst_assign_date)}</td>
                        <td className="ax-table__td">{txt(row.discom)}</td>
                        <td className="ax-table__td">{fmtState(row.state)}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{txt(row.district)}</td>
                        <td className="ax-table__td">{txt(row.block)}</td>
                        <td className="ax-table__td">{txt(row.village)}</td>
                        <td className="ax-table__td">{txt(row.phase)}</td>
                        <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono, monospace)', fontWeight: 600, color: 'var(--ax-accent)' }}>
                          {txt(row.ca_no)}
                        </td>
                        <td className="ax-table__td" style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
                          {beneficiaryOf(row)}
                        </td>
                        <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono, monospace)' }}>
                          {txt(row.contact_no)}
                        </td>
                        <td className="ax-table__td" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={txt(row.inst_remarks ?? row.agency_remarks ?? row.remarks)}>
                          {txt(row.inst_remarks ?? row.agency_remarks ?? row.remarks)}
                        </td>
                        <td className="ax-table__td"><StatusBadge state={mapDoneStatus(row.structure_status, 'Complete')} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapVerifyStatus(row.structure_verify_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapDoneStatus(row.inst_status, 'Complete')} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapVerifyStatus(row.inst_verify_status ?? row.verify_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapDoneStatus(row.inst_doc_submit, 'Submitted')} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapVerifyStatus(row.inst_doc_verify_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapDoneStatus(row.inst_pay50_claim_status, 'Raised')} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapVerifyStatus(row.inst_pay50_claim_verify_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapPaymentStatus(row.inst_pay50_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapDoneStatus(row.inst_claim_status, 'Raised')} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapVerifyStatus(row.inst_claim_verify_status)} /></td>
                        <td className="ax-table__td"><StatusBadge state={mapPaymentStatus(row.inst_pay_status)} /></td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer">
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalItems={filtered.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </div>
          </div>
        </section>
      </div>

      {/* ── Detail Modal for Site Audit & Photos ── */}
      {selectedRecord && (
        <div className="ax-modal" role="dialog" aria-modal="true">
          <div className="ax-modal__backdrop" onClick={() => setSelectedRecord(null)} />
          <div className="ax-modal__dialog">
            <div className="ax-modal__header">
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ax-text-strong)' }}>
                  {beneficiaryOf(selectedRecord)}
                </h3>
                <span style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
                  {selectedRecord.district} · {selectedRecord.block || 'Block'} · CA: {selectedRecord.ca_no || 'N/A'}
                </span>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="ax-modal__body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 14, marginBottom: 20 }}>
                <div style={{ padding: 12, background: 'var(--ax-bg-subtle, #f8fafc)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', textTransform: 'uppercase' }}>Vendor Partner</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{selectedRecord.vendor_name || 'N/A'}</div>
                </div>
                <div style={{ padding: 12, background: 'var(--ax-bg-subtle, #f8fafc)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', textTransform: 'uppercase' }}>Sanction Load</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{selectedRecord.sanction_load ? `${selectedRecord.sanction_load} HP` : 'N/A'}</div>
                </div>
                <div style={{ padding: 12, background: 'var(--ax-bg-subtle, #f8fafc)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', textTransform: 'uppercase' }}>Structure Status</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{isStructureApproved(selectedRecord) ? 'Structure Approved' : 'Pending Approval'}</div>
                </div>
                <div style={{ padding: 12, background: 'var(--ax-bg-subtle, #f8fafc)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', textTransform: 'uppercase' }}>Installation Status</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{isInstalled(selectedRecord) ? 'Installation Complete' : 'Pending Installation'}</div>
                </div>
              </div>

              {/* Photo Evidence Section */}
              <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, textTransform: 'uppercase', color: 'var(--ax-text-muted)' }}>
                Field Photo Evidence
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 14 }}>
                {selectedRecord.structure_image ? (
                  <div style={{ border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 8, padding: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Structure Photo</div>
                    <img
                      src={resolveBiharMediaUrl(selectedRecord.structure_image)}
                      alt="Structure Photo"
                      style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <a
                      href={resolveBiharMediaUrl(selectedRecord.structure_image)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      style={{ marginTop: 6 }}
                    >
                      Open Full Size
                    </a>
                  </div>
                ) : (
                  <div style={{ border: '1px dashed var(--ax-border, #cbd5e1)', borderRadius: 8, padding: 24, textAlign: 'center', color: 'var(--ax-text-muted)', fontSize: 12 }}>
                    No Structure Photo Uploaded
                  </div>
                )}

                {(selectedRecord.complete_photo || selectedRecord.installation_image) ? (
                  <div style={{ border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 8, padding: 8, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Installation Complete Photo</div>
                    <img
                      src={resolveBiharMediaUrl(selectedRecord.complete_photo || selectedRecord.installation_image)}
                      alt="Installation Complete Photo"
                      style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <a
                      href={resolveBiharMediaUrl(selectedRecord.complete_photo || selectedRecord.installation_image)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      style={{ marginTop: 6 }}
                    >
                      Open Full Size
                    </a>
                  </div>
                ) : (
                  <div style={{ border: '1px dashed var(--ax-border, #cbd5e1)', borderRadius: 8, padding: 24, textAlign: 'center', color: 'var(--ax-text-muted)', fontSize: 12 }}>
                    No Installation Photo Uploaded
                  </div>
                )}
              </div>
            </div>
            <div className="ax-modal__footer">
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setSelectedRecord(null)}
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

export default BiharULAInstallationStatusView;
