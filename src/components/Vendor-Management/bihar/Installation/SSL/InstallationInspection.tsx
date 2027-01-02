import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  TableEmptyState,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import {
  biharAdminService,
  getBiharMediaCandidates,
  parseBiharArrayField,
  resolveBiharMediaUrl,
} from '../../bihar-services/biharAdminService';

export interface BiharSSLInstInspectionItem {
  id: number;
  vendor_id: string;
  vendor_name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  date: string;
  no_of_lights: number;
  amount: string;
  inspection_remark: string;
  file: string;
  file_url: string;
  inspection_status_code: number;
  inspection_status: string;
  verify_status_code: number;
  verify_status: string;
  verify_remarks: string;
  payment_date: string;
  payment_by: string;
  payment_remark: string;
  payment_status_code: number;
  payment_status: string;
}

const DASH = '-';

const normalizeCode = (raw: unknown): number => {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (raw === 1 || raw === '1') return 1;
  if (raw === 2 || raw === '2') return 2;
  if (raw === 0 || raw === '0') return 0;
  const s = String(raw).trim().toLowerCase();
  if (s.includes('reject')) return 2;
  if (s.includes('partial')) return 2;
  if (
    s.includes('approv') ||
    s.includes('verify') ||
    s.includes('verified') ||
    s.includes('complete') ||
    s === 'paid'
  ) {
    return 1;
  }
  return 0;
};

const statusLabel = (code: number, kind: 'inspection' | 'verify' | 'payment'): string => {
  if (kind === 'payment') {
    if (code === 1) return 'Paid';
    if (code === 2) return 'Partially Paid';
    return 'Pending';
  }
  if (kind === 'verify') {
    if (code === 1) return 'Verified';
    if (code === 2) return 'Rejected';
    return 'Pending';
  }
  if (code === 1) return 'Approved';
  if (code === 2) return 'Rejected';
  return 'Pending';
};

const statusBadgeClass = (code: number, kind: 'inspection' | 'verify' | 'payment'): string => {
  if (code === 1) return 'ax-badge--success';
  if (code === 2) return kind === 'payment' ? 'ax-badge--info' : 'ax-badge--danger';
  return 'ax-badge--warning';
};

const fmtDate = (val?: string | null): string => {
  if (!val || val === DASH) return DASH;
  const s = String(val).trim();
  const dmy = s.match(/^(\d{2})-(\d{2})-(\d{4})/);
  if (dmy) {
    const d = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return s.slice(0, 10);
};

const isPdfFile = (val?: string | null): boolean => /\.pdf($|\?)/i.test(String(val || '').trim());

function InspectionFileThumbnail({
  rawPath,
  label,
  onOpen,
}: {
  rawPath?: string | null;
  label: string;
  onOpen: (url: string, title: string, isPdf: boolean, candidates: string[]) => void;
}) {
  const clean = String(rawPath || '').trim().replace(/\\\//g, '/').replace(/\\/g, '/');
  const candidates = useMemo(() => (clean ? getBiharMediaCandidates(clean) : []), [clean]);
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setIndex(0);
    setBroken(false);
  }, [clean]);

  if (!clean || clean === DASH || candidates.length === 0) {
    return <span style={{ color: '#94a3b8' }}>{DASH}</span>;
  }

  const currentSrc = candidates[index] || '';

  if (isPdfFile(clean)) {
    return (
      <button
        type="button"
        onClick={() => onOpen(currentSrc, label, true, candidates)}
        className="ax-btn ax-btn--secondary ax-btn--xs"
        style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px' }}
        title={`Preview ${clean.split('/').pop()}`}
      >
        📄 PDF
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(currentSrc, label, false, candidates)}
      title={`View ${label}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 44,
        height: 44,
        padding: 0,
        borderRadius: 6,
        border: '1px solid #cbd5e1',
        background: '#f8fafc',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {broken ? (
        <span style={{ fontSize: 10, fontWeight: 700, color: '#2563eb' }}>IMG</span>
      ) : (
        <img
          src={currentSrc}
          alt={label}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => {
            if (index + 1 < candidates.length) {
              setIndex((prev) => prev + 1);
            } else {
              setBroken(true);
            }
          }}
        />
      )}
    </button>
  );
}

export function BiharSSLInstallationInspectionRequest() {
  const [items, setItems] = useState<BiharSSLInstInspectionItem[]>([]);
  const [serverKpis, setServerKpis] = useState<{
    total?: number;
    pending?: number;
    verify?: number;
    reject?: number;
  }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const loadGenRef = useRef(0);

  // Lightbox preview
  const [lightbox, setLightbox] = useState<{
    url: string;
    title: string;
    isPdf: boolean;
    candidates: string[];
    idx: number;
  } | null>(null);

  // Action / Verification Modal
  const [actionItem, setActionItem] = useState<BiharSSLInstInspectionItem | null>(null);
  const [verifyStatusChoice, setVerifyStatusChoice] = useState<'1' | '2'>('1');
  const [verifyRemarkInput, setVerifyRemarkInput] = useState('');
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const loadData = useCallback(async () => {
    const gen = ++loadGenRef.current;
    try {
      setLoading(true);
      setError(null);
      const [res, masterRes] = await Promise.all([
        biharAdminService.getViewSslInspectionRequests(),
        biharAdminService.getSslAssignMaster().catch(() => null),
      ]);
      if (loadGenRef.current !== gen) return;

      const d = res?.data && !Array.isArray(res.data) ? res.data : res || {};

      // Build vendor lookup map to resolve numeric vendor_id (e.g. "145")
      const vendorMap = new Map<string, string>();
      const addVendors = (vList: any) => {
        if (!Array.isArray(vList)) return;
        vList.forEach((v: any) => {
          if (!v || typeof v !== 'object') return;
          const idKey = v.id !== undefined && v.id !== null ? String(v.id).trim() : '';
          const codeKey = v.vendor_id !== undefined && v.vendor_id !== null ? String(v.vendor_id).trim() : '';
          const nameVal = String(v.company || v.firm_name || v.name || v.vendors?.name || v.vendor_name || '').trim();
          if (!nameVal) return;
          if (idKey && !vendorMap.has(idKey)) vendorMap.set(idKey, nameVal);
          if (codeKey && !vendorMap.has(codeKey)) vendorMap.set(codeKey, nameVal);
        });
      };
      addVendors(d.vendors ?? d.vendor ?? res?.vendors ?? res?.vendor);
      addVendors(
        masterRes?.vendors ??
          masterRes?.data?.vendors ??
          (Array.isArray(masterRes?.data) ? masterRes.data : Array.isArray(masterRes) ? masterRes : [])
      );

      // Capture backend KPI counts
      const numOrUndef = (v: unknown) => {
        if (v === undefined || v === null || v === '') return undefined;
        const n = Number(v);
        return Number.isFinite(n) ? n : undefined;
      };
      setServerKpis({
        total: numOrUndef(d.total ?? res?.total),
        pending: numOrUndef(d.pending ?? res?.pending),
        verify: numOrUndef(d.verify ?? res?.verify),
        reject: numOrUndef(d.reject ?? res?.reject),
      });

      // Extract `data.inspections` (plus fallback shapes)
      const candidates = [
        d.inspections?.data,
        d.inspections,
        d.requests?.data,
        d.requests,
        d.inspection_requests?.data,
        d.inspection_requests,
        res?.inspections?.data,
        res?.inspections,
        res?.requests,
        Array.isArray(res?.data) ? res.data : null,
        Array.isArray(res) ? res : null,
      ];
      const rawList: any[] = candidates.find(Array.isArray) ?? [];

      const mapped: BiharSSLInstInspectionItem[] = rawList.map((item: any, idx: number) => {
        const vendorIdStr = String(item.vendor_id ?? (typeof item.vendor !== 'object' ? item.vendor : '') ?? '').trim();
        const vendorObjName =
          typeof item.vendor === 'object' && item.vendor !== null
            ? item.vendor.company || item.vendor.firm_name || item.vendor.name || item.vendor.vendor_name
            : '';
        const resolvedVendor =
          String(item.vendors?.name || item.vendor_name || item.agency_name || item.firm_name || vendorObjName || '').trim() ||
          (vendorIdStr && vendorMap.get(vendorIdStr)) ||
          (vendorIdStr ? '-' : DASH);

        const rawState = String(item.state || 'bihar').trim();
        const stateFormatted = rawState ? rawState.charAt(0).toUpperCase() + rawState.slice(1) : 'Bihar';

        const panchayatList = parseBiharArrayField(item.panchayat ?? item.panchyat);
        const panchayatDisplay = panchayatList.length > 0 ? panchayatList.join(', ') : DASH;

        const rawFile = String(item.file || item.invoice || '').trim().replace(/\\\//g, '/').replace(/\\/g, '/');
        const amountNum = Number(item.amount ?? item.claim_amount ?? 0);
        const inspCode = normalizeCode(item.inspection_status ?? item.status);
        const verCode = normalizeCode(item.verify_status);
        const payCode = normalizeCode(item.payment_status ?? item.pay_status);

        return {
          id: item.id ?? idx + 1,
          vendor_id: vendorIdStr,
          vendor_name: resolvedVendor,
          state: stateFormatted,
          district: String(item.district || DASH).trim() || DASH,
          block: String(item.block || DASH).trim() || DASH,
          panchayat: panchayatDisplay,
          date: item.date || item.inspection_date || item.created_at || DASH,
          no_of_lights: Number(item.no_of_lights ?? item.lights_count ?? item.site_count ?? 0),
          amount: Number.isFinite(amountNum) ? `₹ ${amountNum.toLocaleString('en-IN')}` : String(item.amount || DASH),
          inspection_remark: String(item.inspection_remark || item.remarks || item.remark || DASH).trim() || DASH,
          file: rawFile,
          file_url: resolveBiharMediaUrl(rawFile),
          inspection_status_code: inspCode,
          inspection_status: statusLabel(inspCode, 'inspection'),
          verify_status_code: verCode,
          verify_status: statusLabel(verCode, 'verify'),
          verify_remarks: String(item.verify_remarks || item.verify_remark || DASH).trim() || DASH,
          payment_date: item.payment_date || item.pay_date || '',
          payment_by: String(item.payment_by || DASH).trim() || DASH,
          payment_remark: String(item.payment_remarks || item.payment_remark || item.pay_remarks || DASH).trim() || DASH,
          payment_status_code: payCode,
          payment_status: statusLabel(payCode, 'payment'),
        };
      });

      setItems(mapped);
    } catch (err: any) {
      if (loadGenRef.current !== gen) return;
      console.error('Failed to load Bihar SSL installation inspection requests:', err);
      setError(err?.message || 'Failed to load installation inspection data from server.');
      setItems([]);
    } finally {
      if (loadGenRef.current === gen) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!actionSuccessMsg) return;
    const t = window.setTimeout(() => setActionSuccessMsg(''), 4000);
    return () => window.clearTimeout(t);
  }, [actionSuccessMsg]);

  useEffect(() => {
    if (!lightbox && !actionItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else if (actionItem && !submitting) setActionItem(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, actionItem, submitting]);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionItem) return;
    setModalError('');
    try {
      setSubmitting(true);
      const res: any = await biharAdminService.updateSslInspectionStatus({
        id: actionItem.id,
        status: verifyStatusChoice,
        verify_status: Number(verifyStatusChoice),
        verify_remark: verifyRemarkInput,
        verify_remarks: verifyRemarkInput,
      });
      if (res?.status === 'error' || res?.status === false || res?.success === false) {
        throw new Error(res?.message || res?.error || 'Failed to update status.');
      }
      setActionSuccessMsg(res?.message || `Installation inspection #${actionItem.id} updated successfully!`);
      setActionItem(null);
      setVerifyRemarkInput('');
      await loadData();
    } catch (err: any) {
      setModalError(err?.message || 'Server error while updating verification status.');
    } finally {
      setSubmitting(false);
    }
  };

  // KPIs (use backend summary counts when present)
  const kpiStats = useMemo(() => {
    const rowVerify = items.filter((i) => i.verify_status_code === 1).length;
    const rowPending = items.filter((i) => i.verify_status_code === 0).length;
    const rowReject = items.filter((i) => i.verify_status_code === 2).length;
    return {
      total: serverKpis.total ?? items.length,
      verify: serverKpis.verify ?? rowVerify,
      pending: serverKpis.pending ?? rowPending,
      reject: serverKpis.reject ?? rowReject,
    };
  }, [items, serverKpis]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) =>
      [
        r.vendor_name,
        r.vendor_id,
        r.state,
        r.district,
        r.block,
        r.panchayat,
        r.date,
        r.amount,
        r.inspection_remark,
        r.inspection_status,
        r.verify_status,
        r.verify_remarks,
        r.payment_status,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [items, search]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const exportCols: ExportColumn<BiharSSLInstInspectionItem>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'Vendor Name', accessor: (r) => r.vendor_name },
      { header: 'State', accessor: (r) => r.state },
      { header: 'District', accessor: (r) => r.district },
      { header: 'Block', accessor: (r) => r.block },
      { header: 'Panchayat', accessor: (r) => r.panchayat },
      { header: 'Date', accessor: (r) => fmtDate(r.date) },
      { header: 'No of Lights', accessor: (r) => r.no_of_lights },
      { header: 'Amount', accessor: (r) => r.amount },
      { header: 'Inspection Remark', accessor: (r) => r.inspection_remark },
      { header: 'File', accessor: (r) => r.file_url || r.file || DASH },
      { header: 'Inspection Status', accessor: (r) => r.inspection_status },
      { header: 'Verify Status', accessor: (r) => r.verify_status },
      { header: 'Verify Remarks', accessor: (r) => r.verify_remarks },
      { header: 'Payment Date', accessor: (r) => fmtDate(r.payment_date) },
      { header: 'Payment By', accessor: (r) => r.payment_by },
      { header: 'Payment Remark', accessor: (r) => r.payment_remark },
      { header: 'Payment Status', accessor: (r) => r.payment_status },
    ],
    []
  );

  return (
    <div className="solar-erp-page" style={{ maxWidth: '100%', margin: '0 auto', paddingBottom: 40 }}>
      <style>{`
        .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; }
        .solar-erp-page .ax-card { min-width: 0; }
        .solar-erp-page .asw-cards-row {
          display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 20px;
        }
        .solar-erp-page .ax-card__header {
          padding: 16px 20px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: nowrap; gap: 12px;
        }
        .solar-erp-page .ax-card__titles { flex: 1 1 220px; min-width: 0; }
        .solar-erp-page .ax-card__actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
        .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; width: 100%; max-width: 100%; }
        @media (max-width: 1100px) {
          .solar-erp-page .ax-export-toolbar__button { font-size: 0; gap: 0; padding: 0 8px !important; justify-content: center; }
          .solar-erp-page .ax-export-toolbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
        }
        @media (max-width: 992px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 760px) {
          .solar-erp-page .ax-card__header { flex-direction: column; align-items: stretch; gap: 10px; padding: 14px 16px; }
          .solar-erp-page .ax-card__actions { width: 100%; justify-content: flex-start; }
          .solar-erp-page .ax-card__actions .ax-search,
          .solar-erp-page .ax-card__actions [class*="search"] { flex: 1 1 100%; width: 100%; max-width: 100%; min-width: 0; }
          .solar-erp-page .ax-card__actions input { width: 100%; min-width: 0; }
          .solar-erp-page .ax-card__actions .ax-export-toolbar,
          .solar-erp-page .ax-card__actions [class*="export-toolbar"] { flex: 1 1 100%; flex-wrap: wrap; justify-content: flex-start; gap: 6px; }
          .solar-erp-page .ax-export-toolbar__button { font-size: 12px; gap: 4px; height: 30px; padding: 0 8px !important; }
          .solar-erp-page .ax-table th,
          .solar-erp-page .ax-table td { padding: 9px 10px; font-size: 12px; }
          .solar-erp-page .ax-card__footer { flex-wrap: wrap; gap: 10px; padding: 12px 14px !important; }
        }
        @media (max-width: 640px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
          .solar-erp-page .asw-cards-row .ax-card { padding: 11px 12px !important; }
          .solar-erp-page .ax-modal { padding: 10px !important; align-items: flex-end !important; }
          .solar-erp-page .ax-modal__dialog { width: 100% !important; max-width: 100% !important; max-height: 92vh !important; border-radius: 14px !important; }
          .solar-erp-page .ax-modal__header { padding: 14px 16px !important; }
          .solar-erp-page .ax-modal__body { padding: 14px 16px !important; max-height: calc(92vh - 115px) !important; overflow-y: auto; }
          .solar-erp-page .ax-modal__footer { padding: 12px 16px !important; flex-wrap: wrap; gap: 8px; }
          .solar-erp-lightbox { padding: 10px !important; }
        }
        @media (max-width: 340px) {
          .solar-erp-page .asw-cards-row { grid-template-columns: 1fr; }
        }
      `}</style>
      <PageHead
        title="View Bihar SSL Installation Inspection"
        subtitle="Manage assigned vendor work orders, view farmer allocations, and authorize dispatches"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: 'View Bihar SSL Installation Inspection' },
        ]}
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--sm"
            onClick={() => void loadData()}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        }
      />

      {actionSuccessMsg && (
        <div style={{ padding: '12px 16px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#047857', borderRadius: 8, marginBottom: 16, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span>✓ {actionSuccessMsg}</span>
          <button type="button" onClick={() => setActionSuccessMsg('')} style={{ background: 'none', border: 'none', color: '#047857', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}

      {error && (
        <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, marginBottom: 16, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span>✕ {error}</span>
          <button type="button" onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
      )}

      {/* ── Top 4 KPI Metric Cards ── */}
      <div className="asw-cards-row">
        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Total Requests</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
            {loading ? '-' : kpiStats.total}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b' }}>Inspection requests</div>
        </div>

        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#047857', textTransform: 'uppercase' }}>Verified</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', margin: '4px 0' }}>
            {loading ? '-' : kpiStats.verify}
          </div>
          <div style={{ fontSize: 11.5, color: '#047857', fontWeight: 600 }}>Approved / Verified</div>
        </div>

        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#b45309', textTransform: 'uppercase' }}>Pending</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#d97706', margin: '4px 0' }}>
            {loading ? '-' : kpiStats.pending}
          </div>
          <div style={{ fontSize: 11.5, color: '#b45309', fontWeight: 600 }}>Awaiting verification</div>
        </div>

        <div className="ax-card" style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#b91c1c', textTransform: 'uppercase' }}>Rejected</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#dc2626', margin: '4px 0' }}>
            {loading ? '-' : kpiStats.reject}
          </div>
          <div style={{ fontSize: 11.5, color: '#b91c1c', fontWeight: 600 }}>Verification rejected</div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title" style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              View Bihar SSL Installation Inspection
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '12.5px', color: '#64748b', margin: '4px 0 0' }}>
              Showing {filtered.length} of {items.length} inspection calls
            </p>
          </div>

          <div className="ax-card__actions">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search vendor, district..."
              size="sm"
              ariaLabel="Search inspections"
            />
            <TableExportToolbar
              onCopy={() => copyTableDataToClipboard(filtered, exportCols)}
              onExportCSV={() => exportDataToCSV('Bihar_SSL_Installation_Inspections', filtered, exportCols)}
              onExportExcel={() => exportDataToExcel('Bihar_SSL_Installation_Inspections', filtered, exportCols)}
              onExportPDF={() => printTableData('View Bihar SSL Installation Inspection', filtered, exportCols)}
            />
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', width: '100%', fontSize: 12.5 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">Vendor Name</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Panchayat</th>
                <th className="ax-table__th">Date</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>No of Lights</th>
                <th className="ax-table__th">Amount</th>
                <th className="ax-table__th">Inspection Remark</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>File</th>
                <th className="ax-table__th">Inspection Status</th>
                <th className="ax-table__th">Verify Status</th>
                <th className="ax-table__th">Verify Remarks</th>
                <th className="ax-table__th">Payment Date</th>
                <th className="ax-table__th">Payment By</th>
                <th className="ax-table__th">Payment Remark</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Payment Status</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={19} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                      <span>Loading installation inspection requests from API...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={19} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No inspection records found"
                      message={search ? 'No inspection records match your search criteria.' : 'No installation inspection requests received from server.'}
                      onClear={search ? () => setSearch('') : undefined}
                      clearLabel="Clear search"
                    />
                  </td>
                </tr>
              ) : (
                (pagination.paged ?? []).map((r, idx) => {
                  const srNo = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  return (
                    <tr key={r.id} className="ax-table__row">
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.vendor_name}</td>
                      <td className="ax-table__td">{r.state}</td>
                      <td className="ax-table__td">{r.district}</td>
                      <td className="ax-table__td">{r.block}</td>
                      <td className="ax-table__td">{r.panchayat}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.date)}</td>
                      <td className="ax-table__td ax-num" style={{ textAlign: 'center' }}>
                        <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontWeight: 700 }}>
                          {r.no_of_lights}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600, color: '#047857' }}>{r.amount}</td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.inspection_remark}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <InspectionFileThumbnail
                          rawPath={r.file}
                          label={`Inspection #${r.id} File`}
                          onOpen={(url, title, isPdf, candidates) =>
                            setLightbox({ url, title, isPdf, candidates, idx: 0 })
                          }
                        />
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${statusBadgeClass(r.inspection_status_code, 'inspection')}`}>
                          {r.inspection_status}
                        </span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${statusBadgeClass(r.verify_status_code, 'verify')}`}>
                          {r.verify_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.verify_remarks}</td>
                      <td className="ax-table__td ax-num">{fmtDate(r.payment_date)}</td>
                      <td className="ax-table__td">{r.payment_by}</td>
                      <td className="ax-table__td" style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.payment_remark}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <span className={`ax-badge ax-badge--soft ${statusBadgeClass(r.payment_status_code, 'payment')}`}>
                          {r.payment_status}
                        </span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                          {r.verify_status_code === 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setActionItem(r);
                                setVerifyStatusChoice('1');
                                setVerifyRemarkInput('');
                                setModalError('');
                              }}
                              className="ax-btn ax-btn--secondary ax-btn--sm"
                              style={{ height: 28, padding: '0 10px', fontSize: 12, fontWeight: 600 }}
                            >
                              Verify
                            </button>
                          )}
                          <Link
                            to={`/vendor-management/bihar/ssl/installation/installation-inspection/lights/${encodeURIComponent(String(r.id))}`}
                            className="ax-btn ax-btn--primary ax-btn--sm"
                            style={{
                              height: 28,
                              padding: '0 10px',
                              fontSize: 12,
                              fontWeight: 600,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            View Light
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
          <Pagination
            currentPage={pagination.curPage}
            totalItems={filtered.length}
            pageSize={pagination.pageSize}
            onPageChange={pagination.setPage}
            onPageSizeChange={pagination.setPageSize}
            pageSizeOptions={[10, 25, 50, 100]}
          />
        </div>
      </section>

      {/* Action / Verification Modal */}
      {actionItem && (
        <div
          className="ax-modal ax-modal--centered"
          role="dialog"
          aria-modal="true"
          style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(6px)' }}
        >
          <div className="ax-modal__backdrop" onClick={() => !submitting && setActionItem(null)} style={{ position: 'fixed', inset: 0 }} />
          <div className="ax-modal__dialog" style={{ maxWidth: 520, width: '100%', position: 'relative', zIndex: 1, background: '#fff', borderRadius: 16, overflow: 'hidden' }}>
            <div className="ax-modal__header" style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
              <div>
                <h3 className="ax-modal__title" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  Verify Installation Inspection
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
                  Vendor: {actionItem.vendor_name} · {actionItem.district} ({actionItem.no_of_lights} Lights)
                </p>
              </div>
              <button
                type="button"
                className="ax-modal__close"
                onClick={() => setActionItem(null)}
                disabled={submitting}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleVerifySubmit}>
              <div className="ax-modal__body" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {modalError && (
                  <div role="alert" style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, fontSize: 12.5 }}>
                    ✕ {modalError}
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
                    Verification Status <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    value={verifyStatusChoice}
                    onChange={(e) => setVerifyStatusChoice(e.target.value as '1' | '2')}
                    required
                    className="ax-select"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                  >
                    <option value="1">Verified / Approved</option>
                    <option value="2">Rejected</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--ax-text-strong)' }}>
                    Verification Remarks
                  </label>
                  <textarea
                    className="ax-textarea"
                    rows={3}
                    value={verifyRemarkInput}
                    onChange={(e) => setVerifyRemarkInput(e.target.value)}
                    placeholder="Enter remarks for installation inspection..."
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }}
                  />
                </div>
              </div>

              <div className="ax-modal__footer" style={{ padding: '14px 20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: 10, background: '#f8fafc' }}>
                <button
                  type="button"
                  onClick={() => setActionItem(null)}
                  className="ax-btn ax-btn--secondary"
                  disabled={submitting}
                  style={{
                    padding: '8px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    borderRadius: 10,
                    background: '#ffffff',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ax-btn ax-btn--primary"
                  disabled={submitting}
                  style={{
                    padding: '8px 20px',
                    fontSize: 13,
                    fontWeight: 700,
                    borderRadius: 10,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: '#2563eb',
                    borderColor: '#2563eb',
                    color: '#ffffff',
                    boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                  }}
                >
                  {submitting && <span className="ax-spinner" style={{ width: 12, height: 12 }} />}
                  {submitting ? 'Saving...' : 'Save Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* File / Image Lightbox Preview Modal */}
      {lightbox && (
        <div
          className="solar-erp-lightbox"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Inspection file preview"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 16,
              maxWidth: 860,
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{lightbox.title}</h4>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setLightbox(null)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              {lightbox.isPdf ? (
                <iframe
                  src={lightbox.url}
                  title={lightbox.title}
                  style={{ width: '100%', height: 500, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff' }}
                />
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.title}
                  style={{ maxWidth: '100%', maxHeight: 500, objectFit: 'contain' }}
                  onError={() => {
                    if (lightbox.idx + 1 < lightbox.candidates.length) {
                      const nextIdx = lightbox.idx + 1;
                      setLightbox((prev) =>
                        prev ? { ...prev, idx: nextIdx, url: prev.candidates[nextIdx] } : null
                      );
                    }
                  }}
                />
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '12px 20px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <a
                href={lightbox.url}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="ax-btn ax-btn--secondary ax-btn--sm"
                style={{ textDecoration: 'none' }}
              >
                Open / Download ↗
              </a>
              <button type="button" onClick={() => setLightbox(null)} className="ax-btn ax-btn--primary ax-btn--sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
