import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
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
  resolveBiharMediaUrl,
} from '../../bihar-services/biharAdminService';

interface InspectionLightRow {
  id: number | string;
  uid: string;
  vendor: string;
  state: string;
  phase: string;
  district: string;
  district_code: string;
  block: string;
  block_code: string;
  panchayat: string;
  panchayat_code: string;
  ward_no: string;
  pole_no: string;
  pole_id: string;
  beneficiary_name: string;
  beneficiary_contact: string;
  latitude: string;
  longitude: string;
  uuid_no: string;
  imei_no: string;
  light_no: string;
  battery_no: string;
  panel_no: string;
  light_file: string;
  light_image: string;
  remark: string;
  installation_date: string;
  installation_status: { label: string; tone: string };
  verify_status: { label: string; tone: string };
  claim_status: { label: string; tone: string };
  payment_status: { label: string; tone: string };
  cms_upload_status: { label: string; tone: string };
  inspection_status: { label: string; tone: string };
  inspection_payment_status: { label: string; tone: string };
}

const DASH = '-';

const firstNonEmpty = (...vals: unknown[]): string => {
  for (const v of vals) {
    if (v === null || v === undefined) continue;
    const s = String(v).trim();
    if (!s || s === 'null' || s === 'undefined' || s === DASH) continue;
    return s;
  }
  return '';
};

const cleanCoord = (val?: unknown): string => {
  if (val === null || val === undefined || val === '') return DASH;
  const s = String(val).replace(/^(latitude|longitude):\s*/i, '').trim();
  return s || DASH;
};

const fmtDate = (val?: unknown): string => {
  const s = firstNonEmpty(val);
  if (!s) return DASH;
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
  return s.slice(0, 16);
};

const mapBinaryStatus = (
  raw: unknown,
  labels: { zero: string; one: string; two?: string; toneOne?: string; toneTwo?: string }
): { label: string; tone: string } => {
  if (raw === 1 || raw === '1') {
    return { label: labels.one, tone: labels.toneOne || 'ax-badge--success' };
  }
  if (raw === 2 || raw === '2') {
    return { label: labels.two || 'Rejected', tone: labels.toneTwo || 'ax-badge--danger' };
  }
  if (raw === 0 || raw === '0' || raw === null || raw === undefined || raw === '') {
    return { label: labels.zero, tone: 'ax-badge--warning' };
  }
  const s = String(raw).trim();
  const l = s.toLowerCase();
  if (l.includes('reject')) return { label: s, tone: 'ax-badge--danger' };
  if (l.includes('partial')) return { label: s, tone: 'ax-badge--info' };
  if (
    l.includes('approv') ||
    l.includes('paid') ||
    l.includes('complete') ||
    l.includes('upload') ||
    l.includes('raised') ||
    l.includes('yes') ||
    l.includes('done') ||
    l.includes('verif')
  ) {
    return { label: s, tone: 'ax-badge--success' };
  }
  return { label: s, tone: 'ax-badge--warning' };
};

function LightImageThumbnail({
  rawPath,
  label,
  onOpen,
}: {
  rawPath?: string | null;
  label: string;
  onOpen: (url: string, title: string, candidates: string[]) => void;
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

  return (
    <button
      type="button"
      onClick={() => onOpen(currentSrc, label, candidates)}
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

export function BiharSSLInstallationInspectionLightDetails({ mode = 'inspection' }: { mode?: 'inspection' | 'claim' } = {}) {
  const isClaim = mode === 'claim';
  const backHref = isClaim
    ? '/vendor-management/bihar/ssl/installation/claim-request'
    : '/vendor-management/bihar/ssl/installation/installation-inspection';
  const parentLabel = isClaim ? 'View Bihar SSL Claim Request' : 'Installation Inspection';
  const entityLabel = isClaim ? 'Claim' : 'Inspection';
  const { id = '' } = useParams<{ id: string }>();
  const [rows, setRows] = useState<InspectionLightRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const loadGenRef = useRef(0);

  const [lightbox, setLightbox] = useState<{
    url: string;
    title: string;
    candidates: string[];
    idx: number;
  } | null>(null);

  const loadLights = useCallback(async () => {
    if (!id) {
      setError(`Invalid ${entityLabel.toLowerCase()} ID.`);
      setLoading(false);
      return;
    }
    const gen = ++loadGenRef.current;
    try {
      setLoading(true);
      setError(null);
      const [res, masterRes] = await Promise.all([
        isClaim
          ? biharAdminService.getViewSslClaimDetail(id)
          : biharAdminService.getViewSslInspectionLights(id),
        biharAdminService.getSslAssignMaster().catch(() => null),
      ]);
      if (loadGenRef.current !== gen) return;

      const d = res?.data && !Array.isArray(res.data) ? res.data : res || {};

      // Build vendor lookup map
      const vendorMap = new Map<string, string>();
      const addVendors = (vList: any) => {
        if (!Array.isArray(vList)) return;
        vList.forEach((v: any) => {
          if (!v || typeof v !== 'object') return;
          const idKey = firstNonEmpty(v.id, v.vendor_id);
          const nameVal = firstNonEmpty(v.company, v.firm_name, v.name, v.vendor_name);
          if (idKey && nameVal && !vendorMap.has(idKey)) vendorMap.set(idKey, nameVal);
        });
      };
      addVendors(d.vendors ?? d.vendor ?? res?.vendors ?? res?.vendor);
      addVendors(
        masterRes?.vendors ??
          masterRes?.data?.vendors ??
          (Array.isArray(masterRes?.data) ? masterRes.data : Array.isArray(masterRes) ? masterRes : [])
      );

      // Extract lights array cleanly across all likely Laravel response shapes
      const candidates = [
        d.lights?.data,
        d.lights,
        d.light_details?.data,
        d.light_details,
        d.lightDetails,
        d.installations?.data,
        d.installations,
        d.sites?.data,
        d.sites,
        d.ssl?.data,
        d.ssl,
        d.inspection_lights,
        d.inspectionLights,
        d.data?.data,
        Array.isArray(d.data) ? d.data : null,
        res?.lights,
        res?.installations,
        Array.isArray(res?.data) ? res.data : null,
        Array.isArray(res) ? res : null,
      ];
      let rawList: any[] = candidates.find(Array.isArray) ?? [];
      if (rawList.length === 0 && d && typeof d === 'object') {
        for (const [k, v] of Object.entries(d)) {
          if (Array.isArray(v) && !/^(vendor|vendors|errors|users)$/i.test(k)) {
            rawList = v;
            break;
          }
        }
      }

      const mapped: InspectionLightRow[] = rawList.map((item: any, idx: number) => {
        const vendorKey = firstNonEmpty(item.installation_vendor, item.vendor_id, item.installed_by);
        const vendorObjName =
          typeof item.vendor === 'object' && item.vendor !== null
            ? firstNonEmpty(item.vendor.company, item.vendor.firm_name, item.vendor.name, item.vendor.vendor_name)
            : '';
        const vendorName =
          firstNonEmpty(item.vendor_name, item.firm_name, vendorObjName) ||
          (vendorKey && vendorMap.get(vendorKey)) ||
          (vendorKey ? `Vendor #${vendorKey}` : DASH);

        const rawState = firstNonEmpty(item.state) || 'bihar';
        const stateFormatted = rawState.charAt(0).toUpperCase() + rawState.slice(1);
        const rawLightFile = firstNonEmpty(item.light_file, item.light_image, item.image, item.luminary_file).replace(/\\\//g, '/').replace(/\\/g, '/');

        return {
          id: item.id ?? idx + 1,
          uid: firstNonEmpty(item.unique_id, item.uid) || (item.id ? `SSL-${item.id}` : DASH),
          vendor: vendorName,
          state: stateFormatted,
          phase: firstNonEmpty(item.phase, item.volume ? `Vol ${item.volume}` : '') || DASH,
          district: firstNonEmpty(item.district, item.district_name) || DASH,
          district_code: firstNonEmpty(item.district_code, item.districtCode, item.dist_code, item.lgd_district_code, item.district_id) || DASH,
          block: firstNonEmpty(item.block, item.block_name) || DASH,
          block_code: firstNonEmpty(item.block_code, item.blockCode, item.blk_code, item.lgd_block_code, item.block_id) || DASH,
          panchayat: firstNonEmpty(item.panchayat, item.panchyat, item.panchayat_name) || DASH,
          panchayat_code: firstNonEmpty(item.panchayat_code, item.panchyat_code, item.panchayatCode, item.panch_code, item.lgd_panchayat_code, item.panchayat_id, item.panchyat_id) || DASH,
          ward_no: firstNonEmpty(item.ward_no) || DASH,
          pole_no: firstNonEmpty(item.pole_no) || DASH,
          pole_id: firstNonEmpty(item.pole_id, item.poleId) || DASH,
          beneficiary_name: firstNonEmpty(item.beneficiary_name, item.farmer_name) || DASH,
          beneficiary_contact: firstNonEmpty(item.contact_no, item.beneficiary_contact, item.contact) || DASH,
          latitude: cleanCoord(item.latitude),
          longitude: cleanCoord(item.longitude),
          uuid_no: firstNonEmpty(item.uuid_no) || DASH,
          imei_no: firstNonEmpty(item.imei_no) || DASH,
          light_no: firstNonEmpty(item.light_no) || DASH,
          battery_no: firstNonEmpty(item.battery_serial_no, item.battery_no) || DASH,
          panel_no: firstNonEmpty(item.module_no, item.panel_no) || DASH,
          light_file: rawLightFile,
          light_image: resolveBiharMediaUrl(rawLightFile),
          remark: firstNonEmpty(item.inst_remark, item.remark, item.remarks) || DASH,
          installation_date: fmtDate(item.date_of_installation ?? item.inst_date),
          installation_status: mapBinaryStatus(item.installation_status ?? item.installation, {
            zero: 'Pending',
            one: 'Completed',
            two: 'Rejected',
          }),
          verify_status: mapBinaryStatus(item.inst_verify_status ?? item.verify_status, {
            zero: 'Pending',
            one: 'Approved',
            two: 'Rejected',
          }),
          claim_status: mapBinaryStatus(item.inst_claim_status ?? item.claim_status, {
            zero: 'Pending',
            one: 'Claim Raised',
            two: 'Approved',
            toneTwo: 'ax-badge--success',
          }),
          payment_status: mapBinaryStatus(item.inst_pay_status ?? item.payment_status ?? item.pay_status, {
            zero: 'Pending',
            one: 'Paid',
            two: 'Partially Paid',
            toneTwo: 'ax-badge--info',
          }),
          cms_upload_status: mapBinaryStatus(item.cms_upload_status ?? item.cms_status, {
            zero: 'Pending',
            one: 'Uploaded',
          }),
          inspection_status: mapBinaryStatus(item.inst_inspection_status ?? item.inspection_status, {
            zero: 'Pending',
            one: 'Completed',
            two: 'Rejected',
          }),
          inspection_payment_status: mapBinaryStatus(item.inst_inspection_pay_status ?? item.inspection_payment_status, {
            zero: 'Pending',
            one: 'Paid',
            two: 'Partially Paid',
            toneTwo: 'ax-badge--info',
          }),
        };
      });

      setRows(mapped);
    } catch (err: any) {
      if (loadGenRef.current !== gen) return;
      console.error('Failed to load Bihar SSL inspection light details:', err);
      setError(err?.message || 'Failed to load inspection light details from server.');
      setRows([]);
    } finally {
      if (loadGenRef.current === gen) setLoading(false);
    }
  }, [id, isClaim, entityLabel]);

  useEffect(() => {
    void loadLights();
  }, [loadLights]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [
        r.uid,
        r.vendor,
        r.state,
        r.phase,
        r.district,
        r.district_code,
        r.block,
        r.block_code,
        r.panchayat,
        r.panchayat_code,
        r.ward_no,
        r.pole_no,
        r.pole_id,
        r.beneficiary_name,
        r.beneficiary_contact,
        r.uuid_no,
        r.imei_no,
        r.light_no,
        r.battery_no,
        r.panel_no,
        r.remark,
      ].some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [rows, search]);

  const pagination = usePagination(filtered, { initialPageSize: 100 });

  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const exportCols: ExportColumn<InspectionLightRow>[] = useMemo(
    () => [
      { header: 'Sr. No.', accessor: (_r, idx) => (idx !== undefined ? idx + 1 : '') },
      { header: 'UID', accessor: (r) => r.uid },
      { header: 'Vendor', accessor: (r) => r.vendor },
      { header: 'State', accessor: (r) => r.state },
      { header: 'Phase', accessor: (r) => r.phase },
      { header: 'District', accessor: (r) => r.district },
      { header: 'District Code', accessor: (r) => r.district_code },
      { header: 'Block', accessor: (r) => r.block },
      { header: 'Block Code', accessor: (r) => r.block_code },
      { header: 'Panchayat', accessor: (r) => r.panchayat },
      { header: 'Panchayat Code', accessor: (r) => r.panchayat_code },
      { header: 'Ward No', accessor: (r) => r.ward_no },
      { header: 'Pole No', accessor: (r) => r.pole_no },
      { header: 'Pole Id', accessor: (r) => r.pole_id },
      { header: 'Beneficiary Name', accessor: (r) => r.beneficiary_name },
      { header: 'Beneficiary Contact', accessor: (r) => r.beneficiary_contact },
      { header: 'Latitude', accessor: (r) => r.latitude },
      { header: 'Longitude', accessor: (r) => r.longitude },
      { header: 'UUID No.', accessor: (r) => r.uuid_no },
      { header: 'IMEI No.', accessor: (r) => r.imei_no },
      { header: 'Light No.', accessor: (r) => r.light_no },
      { header: 'Battery No.', accessor: (r) => r.battery_no },
      { header: 'Panel No.', accessor: (r) => r.panel_no },
      { header: 'Light Image', accessor: (r) => r.light_image || DASH },
      { header: 'Remark', accessor: (r) => r.remark },
      { header: 'Installation Date', accessor: (r) => r.installation_date },
      { header: 'Installation Status', accessor: (r) => r.installation_status.label },
      { header: 'Verify Status', accessor: (r) => r.verify_status.label },
      { header: 'Claim Status', accessor: (r) => r.claim_status.label },
      { header: 'Payment Status', accessor: (r) => r.payment_status.label },
      { header: 'CMS Upload Status', accessor: (r) => r.cms_upload_status.label },
      { header: 'Inspection Status', accessor: (r) => r.inspection_status.label },
      { header: 'Inspection Payment Status', accessor: (r) => r.inspection_payment_status.label },
    ],
    []
  );

  return (
    <div className="solar-erp-page" style={{ width: '100%', maxWidth: '100%', paddingBottom: 40 }}>
      <style>{`
        .solar-erp-page { width: 100%; max-width: 100%; overflow-x: hidden; }
        .solar-erp-page .ax-card { min-width: 0; }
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
          .solar-erp-lightbox { padding: 10px !important; }
        }
      `}</style>
      <PageHead
        title="View Bihar SSL Installation"
        subtitle={`${entityLabel} #${id} — Light-wise installation, verification, claim, payment, and inspection details`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SSL', href: '/vendor-management/bihar/ssl/installation/dashboard' },
          { label: parentLabel, href: backHref },
          { label: 'View Bihar SSL Installation' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <Link
              to={backHref}
              className="ax-btn ax-btn--secondary ax-btn--sm"
              style={{ textDecoration: 'none' }}
            >
              ← Back
            </Link>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => void loadLights()}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        }
      />

      {error && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✕ {error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      <section className="ax-card" style={{ width: '100%', minWidth: 0 }}>
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title" style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              View Bihar SSL Installation
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '12.5px', color: '#64748b', margin: '4px 0 0' }}>
              Showing {filtered.length} of {rows.length} light record{rows.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="ax-card__actions">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search UID, pole, beneficiary..."
              size="sm"
              ariaLabel="Search inspection lights"
            />
            <TableExportToolbar
              onCopy={() => copyTableDataToClipboard(filtered, exportCols)}
              onExportCSV={() => exportDataToCSV(`Bihar_SSL_${entityLabel}_${id}_Lights`, filtered, exportCols)}
              onExportExcel={() => exportDataToExcel(`Bihar_SSL_${entityLabel}_${id}_Lights`, filtered, exportCols)}
              onExportPDF={() => printTableData(`View Bihar SSL Installation (${entityLabel} #${id})`, filtered, exportCols)}
            />
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap', width: '100%', fontSize: 12.5 }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">UID</th>
                <th className="ax-table__th">Vendor</th>
                <th className="ax-table__th">State</th>
                <th className="ax-table__th">Phase</th>
                <th className="ax-table__th">District</th>
                <th className="ax-table__th">District Code</th>
                <th className="ax-table__th">Block</th>
                <th className="ax-table__th">Block Code</th>
                <th className="ax-table__th">Panchayat</th>
                <th className="ax-table__th">Panchayat Code</th>
                <th className="ax-table__th">Ward No</th>
                <th className="ax-table__th">Pole No</th>
                <th className="ax-table__th">Pole Id</th>
                <th className="ax-table__th">Beneficiary Name</th>
                <th className="ax-table__th">Beneficiary Contact</th>
                <th className="ax-table__th">Latitude</th>
                <th className="ax-table__th">Longitude</th>
                <th className="ax-table__th">UUID No.</th>
                <th className="ax-table__th">IMEI No.</th>
                <th className="ax-table__th">Light No.</th>
                <th className="ax-table__th">Battery No.</th>
                <th className="ax-table__th">Panel No.</th>
                <th className="ax-table__th" style={{ textAlign: 'center' }}>light Image</th>
                <th className="ax-table__th">Remark</th>
                <th className="ax-table__th">Installation Date</th>
                <th className="ax-table__th">Installation Status</th>
                <th className="ax-table__th">Verify Status</th>
                <th className="ax-table__th">Claim Status</th>
                <th className="ax-table__th">Payment Status</th>
                <th className="ax-table__th">CMS Upload Status</th>
                <th className="ax-table__th">Inspection Status</th>
                <th className="ax-table__th">Inspection Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={33} style={{ textAlign: 'center', padding: '40px 16px', color: '#64748b' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <div className="ax-spinner" style={{ width: 18, height: 18 }} />
                      <span>Loading inspection light details from API...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={33} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No light records found"
                      message={search ? 'No lights match your search criteria.' : 'No lights returned for this inspection.'}
                      onClear={search ? () => setSearch('') : undefined}
                      clearLabel="Clear search"
                    />
                  </td>
                </tr>
              ) : (
                (pagination.paged ?? []).map((r, idx) => {
                  const srNo = (pagination.curPage - 1) * pagination.pageSize + idx + 1;
                  return (
                    <tr key={r.id ?? idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{srNo}</td>
                      <td className="ax-table__td" style={{ fontFamily: 'var(--ax-font-mono, monospace)', fontWeight: 600, color: 'var(--ax-accent)' }}>{r.uid}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.vendor}</td>
                      <td className="ax-table__td">{r.state}</td>
                      <td className="ax-table__td">{r.phase}</td>
                      <td className="ax-table__td">{r.district}</td>
                      <td className="ax-table__td ax-num">{r.district_code}</td>
                      <td className="ax-table__td">{r.block}</td>
                      <td className="ax-table__td ax-num">{r.block_code}</td>
                      <td className="ax-table__td">{r.panchayat}</td>
                      <td className="ax-table__td ax-num">{r.panchayat_code}</td>
                      <td className="ax-table__td">{r.ward_no}</td>
                      <td className="ax-table__td ax-num">{r.pole_no}</td>
                      <td className="ax-table__td ax-num">{r.pole_id}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{r.beneficiary_name}</td>
                      <td className="ax-table__td ax-num">{r.beneficiary_contact}</td>
                      <td className="ax-table__td ax-num">{r.latitude}</td>
                      <td className="ax-table__td ax-num">{r.longitude}</td>
                      <td className="ax-table__td ax-num">{r.uuid_no}</td>
                      <td className="ax-table__td ax-num">{r.imei_no}</td>
                      <td className="ax-table__td ax-num">{r.light_no}</td>
                      <td className="ax-table__td ax-num">{r.battery_no}</td>
                      <td className="ax-table__td ax-num">{r.panel_no}</td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <LightImageThumbnail
                          rawPath={r.light_file}
                          label={`Pole ${r.pole_no} - Light Image`}
                          onOpen={(url, title, candidates) => setLightbox({ url, title, candidates, idx: 0 })}
                        />
                      </td>
                      <td className="ax-table__td" style={{ maxWidth: 200, whiteSpace: 'normal', fontSize: 12 }}>{r.remark}</td>
                      <td className="ax-table__td ax-num">{r.installation_date}</td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.installation_status.tone}`}>{r.installation_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.verify_status.tone}`}>{r.verify_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.claim_status.tone}`}>{r.claim_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.payment_status.tone}`}>{r.payment_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.cms_upload_status.tone}`}>{r.cms_upload_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.inspection_status.tone}`}>{r.inspection_status.label}</span>
                      </td>
                      <td className="ax-table__td">
                        <span className={`ax-badge ax-badge--soft ${r.inspection_payment_status.tone}`}>{r.inspection_payment_status.label}</span>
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

      {lightbox && (
        <div
          className="solar-erp-lightbox"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Light image preview"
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

export function BiharSSLInstallationClaimLightDetails() {
  return <BiharSSLInstallationInspectionLightDetails mode="claim" />;
}

export default BiharSSLInstallationInspectionLightDetails;
