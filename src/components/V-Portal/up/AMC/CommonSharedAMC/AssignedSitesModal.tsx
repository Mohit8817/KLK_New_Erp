import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveUpMediaUrl } from './UpAmcTablePage';

const DASH = '—';
const val = (v: unknown) => (v === null || v === undefined || String(v).trim() === '' ? DASH : String(v).trim());

export function getApplicantNames(row: any): string {
  if (Array.isArray(row?.sites) && row.sites.length > 0) {
    const names = row.sites
      .map((s: any) => s?.beneficiary || s?.beneficiary_name || s?.f_farmer_name || s?.farmer_name || s?.applicant_name || s?.site_name)
      .filter((n: any) => typeof n === 'string' && n.trim() !== '');
    if (names.length > 0) return names.join(', ');
  }
  return (
    row?.applicant_name ||
    row?.beneficiary_name ||
    row?.farmer_name ||
    row?.f_farmer_name ||
    row?.site_name ||
    DASH
  );
}

const formatAmcType = (type?: unknown) => {
  const t = String(type ?? '').toUpperCase().trim();
  if (t === 'M' || t === '1') return 'Monthly (M)';
  if (t === 'Q' || t === '3') return 'Quarterly (Q)';
  if (t === 'H' || t === '6') return 'Half-Yearly (H)';
  if (t === 'Y' || t === '12') return 'Yearly (Y)';
  return t || DASH;
};

const EyeIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const firstMediaPath = (v: unknown): string | null => {
  if (!v) return null;
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : null;
  const s = String(v).trim();
  if (!s) return null;
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed) && typeof parsed[0] === 'string') return parsed[0];
    } catch {}
  }
  return s;
};

const SmallImageCell = ({ path, alt }: { path?: unknown; alt: string }) => {
  const resolved = firstMediaPath(path);
  const url = resolved ? resolveUpMediaUrl(resolved) : '';
  if (!url) return <span style={{ color: '#94a3b8' }}>{DASH}</span>;
  if (/\.pdf(\?|$)/i.test(url)) {
    return (
      <a href={url} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 600, fontSize: 11.5 }}>
        PDF ↗
      </a>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" title={`View ${alt}`} style={{ display: 'inline-block' }}>
      <img
        src={url}
        alt={alt}
        style={{
          width: 34,
          height: 34,
          objectFit: 'cover',
          borderRadius: 0,
          border: '1px solid #e2e8f0',
          background: '#f8fafc',
          display: 'block',
        }}
      />
    </a>
  );
};

export function ApplicantSitesCell({
  row,
  variant = 'kusum',
  onOpen,
}: {
  row: any;
  variant?: 'kusum' | 'solar';
  onOpen: (row: any, site?: any) => void;
}) {
  const sites: any[] = Array.isArray(row?.sites) ? row.sites : [];
  const district = row?.district || row?.installation_dsitrict || DASH;

  if (sites.length === 0) {
    return (
      <span style={{ fontWeight: 600, color: 'var(--ax-text-strong)' }}>
        {getApplicantNames(row)}
      </span>
    );
  }

  return (
    <div
      style={{
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        overflow: 'hidden',
        background: '#ffffff',
        display: 'inline-block',
        minWidth: '100%',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, whiteSpace: 'nowrap' }}>
        <thead>
          <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#334155' }}>
            <th style={{ padding: '9px 12px', textAlign: 'center', fontWeight: 700 }}>Sr. No.</th>
            <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>District</th>
            {variant === 'kusum' ? (
              <>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Village</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Farmer Name</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Father Name</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Contact</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Pump Capacity</th>
              </>
            ) : (
              <>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Name</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Contact</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Work Order No</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Invoice No</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Plant Capacity</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Phase</th>
                <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700 }}>Contractor Name</th>
              </>
            )}
            <th style={{ padding: '9px 12px', textAlign: 'center', fontWeight: 700 }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {sites.map((s, idx) => (
            <tr
              key={s.id ?? idx}
              style={{
                background: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                borderBottom: idx < sites.length - 1 ? '1px solid #e2e8f0' : 'none',
                color: '#1e293b',
              }}
            >
              <td style={{ padding: '9px 12px', textAlign: 'center', fontWeight: 500 }}>{idx + 1}</td>
              <td style={{ padding: '9px 12px' }}>{val(s.district || district)}</td>
              {variant === 'kusum' ? (
                <>
                  <td style={{ padding: '9px 12px' }}>{val(s.installation_village || s.f_village || s.village || s.location)}</td>
                  <td style={{ padding: '9px 12px', fontWeight: 500 }}>{val(s.beneficiary || s.beneficiary_name || s.f_farmer_name || s.farmer_name || s.applicant_name)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.father_name || s.f_father_name)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.mobile || s.f_contact || s.mobile_no || s.contact)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.pump_capacity || s.plant_capacity || row?.volume)}</td>
                </>
              ) : (
                <>
                  <td style={{ padding: '9px 12px', fontWeight: 500 }}>{val(s.beneficiary_name || s.beneficiary || s.farmer_name)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.contact_number || s.mobile_no || s.mobile || s.contact)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.work_order_no)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.invoice_no)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.plant_capacity || s.pump_capacity)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.phase)}</td>
                  <td style={{ padding: '9px 12px' }}>{val(s.contractor_name)}</td>
                </>
              )}
              <td style={{ padding: '7px 12px', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(row, s);
                  }}
                  title="View AMC details"
                  style={{
                    width: 34,
                    height: 30,
                    borderRadius: 6,
                    border: 'none',
                    background: '#0d6efd',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <EyeIcon />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AssignedSitesModal({
  row,
  initialSite,
  onClose,
  variant = 'kusum',
  fetchSiteDetails,
}: {
  row: any | null;
  initialSite?: any | null;
  onClose: () => void;
  variant?: 'kusum' | 'solar' | 'resco' | 'ssl';
  fetchSiteDetails?: (siteId: number | string) => Promise<any>;
}) {
  const [selectedSite, setSelectedSite] = useState<any | null>(initialSite ?? null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [rawResp, setRawResp] = useState<any | null>(null);
  const [amcDetails, setAmcDetails] = useState<any[]>([]);

  useEffect(() => {
    const active = initialSite ?? (Array.isArray(row?.sites) && row.sites.length === 1 ? row.sites[0] : null);
    setSelectedSite(active);
  }, [row, initialSite]);

  useEffect(() => {
    const targetId =
      selectedSite?.id ??
      (variant === 'ssl' ? row?.assignment_id ?? row?.amc_assign_id ?? row?.id : row?.id);
    if (!row || !targetId || !fetchSiteDetails) {
      setAmcDetails([]);
      setRawResp(null);
      setDetailsError(null);
      setDetailsLoading(false);
      return;
    }

    let cancelled = false;
    setDetailsLoading(true);
    setDetailsError(null);
    setAmcDetails([]);
    setRawResp(null);

    fetchSiteDetails(targetId)
      .then((res: any) => {
        if (cancelled) return;
        setRawResp(res);

        if (variant === 'resco') {
          const reps =
            res?.reports ??
            res?.srtamc?.reports ??
            res?.data?.reports ??
            (Array.isArray(res?.data) ? res.data : []);
          setAmcDetails(Array.isArray(reps) ? reps : []);
          return;
        }

        if (variant === 'ssl') {
          if (res?.status === false) {
            setDetailsError(res?.message || 'Failed to load assignment details.');
            setAmcDetails([]);
            return;
          }
          const lights =
            res?.data?.ssl ??
            res?.data?.ssl18w ??
            res?.data?.lights ??
            res?.data?.assign_lights ??
            res?.ssl ??
            res?.ssl18w ??
            res?.lights ??
            (Array.isArray(res?.data) ? res.data : []);
          setAmcDetails(Array.isArray(lights) ? lights : []);
          return;
        }

        const raw =
          res?.data?.reports ??
          res?.reports ??
          res?.details ??
          res?.data ??
          res;
        let list: any[] = [];
        if (Array.isArray(raw)) {
          list = raw;
        } else if (raw && typeof raw === 'object') {
          if (Array.isArray(raw.data)) list = raw.data;
          else if (Array.isArray(raw.reports)) list = raw.reports;
          else if (raw.id || raw.amc_date || raw.amc_type || raw.report_year) list = [raw];
        }
        setAmcDetails(list);
      })
      .catch((err: any) => {
        if (cancelled) return;
        setDetailsError(err?.message || 'Failed to load AMC details.');
      })
      .finally(() => {
        if (!cancelled) setDetailsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [row, selectedSite?.id, fetchSiteDetails, variant]);

  useEffect(() => {
    if (!row) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [row, onClose]);

  if (!row) return null;

  const district = row.district || row.installation_dsitrict || DASH;
  const fallbackVendor = row.vendors?.name || row.vendor?.name || row.vendor_name || row.assigned_to || row.vendor || DASH;

  const rescoSite = rawResp?.srtamc ?? rawResp?.data?.srtamc ?? row;
  const sslAssign = rawResp?.data?.assign ?? rawResp?.assign ?? row;

  return createPortal(
    <div className="ax-modal ax-modal--centered" role="dialog" aria-modal="true" aria-labelledby="up-amc-sites-title">
      <div className="ax-modal__backdrop" onClick={onClose} />
      <div className="ax-modal__dialog" style={{ maxWidth: 1220, width: '96vw' }}>
        <div className="ax-modal__header">
          <div>
            <h2 className="ax-modal__title" id="up-amc-sites-title" style={{ margin: 0 }}>
              {variant === 'resco'
                ? 'UP Resco AMC Site Details'
                : variant === 'ssl'
                ? `SSL Assignment Details — #${sslAssign?.id ?? row.id}`
                : `Site AMC Details — #${selectedSite?.id ?? row.assignment_id ?? row.id}`}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--ax-text-muted)' }}>
              District: <b>{variant === 'resco' ? val(rescoSite?.district) : variant === 'ssl' ? val(sslAssign?.district) : district}</b>
              {' '}· Vendor: <b>{fallbackVendor}</b>
            </p>
          </div>
          <button type="button" className="ax-modal__close" onClick={onClose} aria-label="Close dialog">
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="ax-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* RESCO Top Site Details */}
          {variant === 'resco' && (
            <div style={{ border: '1px solid #bfdbfe', background: '#f8fafc', borderRadius: 10, padding: 14 }}>
              <div style={{ marginBottom: 10, fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                UP Resco AMC Site Details
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '10px 16px', fontSize: 12.5 }}>
                <div><span style={{ color: '#64748b' }}>AMC TYPE:</span> <b>{val(rescoSite?.amc_type)}</b></div>
                <div><span style={{ color: '#64748b' }}>STATE:</span> <b style={{ textTransform: 'uppercase' }}>{val(rescoSite?.state)}</b></div>
                <div><span style={{ color: '#64748b' }}>DISTRICT:</span> <b>{val(rescoSite?.district)}</b></div>
                <div><span style={{ color: '#64748b' }}>DEPARTMENT NAME:</span> <b>{val(rescoSite?.dept_name)}</b></div>
                <div><span style={{ color: '#64748b' }}>SITE NAME:</span> <b>{val(rescoSite?.site_name)}</b></div>
                <div><span style={{ color: '#64748b' }}>ADDRESS:</span> <b>{val(rescoSite?.address)}</b></div>
                <div><span style={{ color: '#64748b' }}>CA NUMBER:</span> <b>{val(rescoSite?.ca_no)}</b></div>
                <div><span style={{ color: '#64748b' }}>SANCTION LOAD:</span> <b>{val(rescoSite?.sanction_load)}</b></div>
                <div><span style={{ color: '#64748b' }}>PLANT SC:</span> <b>{val(rescoSite?.plant_sc)}</b></div>
              </div>
            </div>
          )}

          {/* SSL / SSL18W Top Assignment Details */}
          {variant === 'ssl' && (
            <div style={{ border: '1px solid #bfdbfe', background: '#f8fafc', borderRadius: 10, padding: 14 }}>
              <div style={{ marginBottom: 10, fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                Assignment Details — #{val(sslAssign?.id)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px 16px', fontSize: 12.5 }}>
                <div><span style={{ color: '#64748b' }}>Project:</span> <b style={{ textTransform: 'uppercase' }}>{val(sslAssign?.project)}</b></div>
                <div><span style={{ color: '#64748b' }}>State:</span> <b style={{ textTransform: 'uppercase' }}>{val(sslAssign?.state)}</b></div>
                <div><span style={{ color: '#64748b' }}>District:</span> <b>{val(sslAssign?.district)}</b></div>
                <div><span style={{ color: '#64748b' }}>Block:</span> <b>{val(sslAssign?.block)}</b></div>
                <div><span style={{ color: '#64748b' }}>Village:</span> <b>{val(sslAssign?.village)}</b></div>
                <div><span style={{ color: '#64748b' }}>Volume:</span> <b>{val(sslAssign?.volume)}</b></div>
                <div><span style={{ color: '#64748b' }}>AMC Type:</span> <b>{formatAmcType(sslAssign?.amc_type)}</b></div>
                <div><span style={{ color: '#64748b' }}>Assign Date:</span> <b>{val(sslAssign?.assign_date)}</b></div>
                <div><span style={{ color: '#64748b' }}>Start Date:</span> <b>{val(sslAssign?.start_date)}</b></div>
                <div><span style={{ color: '#64748b' }}>Remarks:</span> <b>{val(sslAssign?.remarks)}</b></div>
              </div>
            </div>
          )}

          {/* Kusum / Solar Site Overview */}
          {(variant === 'kusum' || variant === 'solar') && selectedSite && Array.isArray(row?.sites) && row.sites.length > 0 && (
            <div style={{ border: '1px solid #bfdbfe', background: '#f8fafc', borderRadius: 10, padding: 14 }}>
              <div style={{ marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                  Site Overview — #{val(selectedSite.id)}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '10px 16px', fontSize: 12.5 }}>
                {variant === 'kusum' ? (
                  <>
                    <div><span style={{ color: '#64748b' }}>Farmer Name:</span> <b>{val(selectedSite.beneficiary || selectedSite.beneficiary_name || selectedSite.f_farmer_name || selectedSite.farmer_name)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Father Name:</span> <b>{val(selectedSite.father_name || selectedSite.f_father_name)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Contact:</span> <b>{val(selectedSite.mobile || selectedSite.f_contact || selectedSite.mobile_no || selectedSite.contact)}</b></div>
                    <div><span style={{ color: '#64748b' }}>District:</span> <b>{val(selectedSite.district || district)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Village:</span> <b>{val(selectedSite.installation_village || selectedSite.f_village || selectedSite.village)}</b></div>
                    {selectedSite.location && <div><span style={{ color: '#64748b' }}>Location:</span> <b>{val(selectedSite.location)}</b></div>}
                    {selectedSite.phase && <div><span style={{ color: '#64748b' }}>Phase:</span> <b>{val(selectedSite.phase)}</b></div>}
                    <div><span style={{ color: '#64748b' }}>Pump Capacity:</span> <b>{val(selectedSite.pump_capacity)}</b></div>
                    {selectedSite.required_pump && <div><span style={{ color: '#64748b' }}>Required Pump:</span> <b>{val(selectedSite.required_pump)}</b></div>}
                    {selectedSite.pump_make && <div><span style={{ color: '#64748b' }}>Pump Make:</span> <b>{val(selectedSite.pump_make)}</b></div>}
                    {selectedSite.c_contractor_name && <div><span style={{ color: '#64748b' }}>Contractor Name:</span> <b>{val(selectedSite.c_contractor_name)}</b></div>}
                  </>
                ) : (
                  <>
                    <div><span style={{ color: '#64748b' }}>Beneficiary Name:</span> <b>{val(selectedSite.beneficiary_name || selectedSite.beneficiary)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Contact:</span> <b>{val(selectedSite.contact_number || selectedSite.mobile_no || selectedSite.mobile)}</b></div>
                    <div><span style={{ color: '#64748b' }}>District:</span> <b>{val(selectedSite.district || district)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Work Order No:</span> <b>{val(selectedSite.work_order_no)}</b></div>
                    {selectedSite.work_order_date && <div><span style={{ color: '#64748b' }}>Work Order Date:</span> <b>{val(selectedSite.work_order_date)}</b></div>}
                    <div><span style={{ color: '#64748b' }}>Invoice No:</span> <b>{val(selectedSite.invoice_no)}</b></div>
                    {selectedSite.invoice_date && <div><span style={{ color: '#64748b' }}>Invoice Date:</span> <b>{val(selectedSite.invoice_date)}</b></div>}
                    <div><span style={{ color: '#64748b' }}>Plant Capacity:</span> <b>{val(selectedSite.plant_capacity)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Phase:</span> <b>{val(selectedSite.phase)}</b></div>
                    <div><span style={{ color: '#64748b' }}>Contractor Name:</span> <b>{val(selectedSite.contractor_name)}</b></div>
                    {selectedSite.contractor_number && <div><span style={{ color: '#64748b' }}>Contractor No:</span> <b>{val(selectedSite.contractor_number)}</b></div>}
                    {selectedSite.meter_type && <div><span style={{ color: '#64748b' }}>Meter Type:</span> <b>{val(selectedSite.meter_type)}</b></div>}
                    {selectedSite.firm && <div><span style={{ color: '#64748b' }}>Firm:</span> <b>{val(selectedSite.firm)}</b></div>}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Table Section */}
          {variant === 'resco' && (
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Report Wise Bifurcation</div>
          )}

          <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflowX: 'auto', background: '#ffffff' }}>
            {variant === 'resco' ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#334155' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Sr. No.</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Year</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Month</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>AMC Date</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Contact</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>GPS Location</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Before Cleaning Photos</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>After Cleaning Photos</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>JMR Report</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Meter Reading</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Inverter Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Inverter Remarks</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>LA Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Wiring Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Earthing Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>ACDB Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>DCDB Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>RMS Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Next Due Date</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Reminder Notes</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Digital Signature</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Remarks</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Vendor Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>AMC Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Verify Status</th>
                  </tr>
                </thead>
                <tbody>
                  {detailsLoading ? (
                    <tr><td colSpan={26} style={{ padding: '18px 16px', textAlign: 'left', color: '#64748b' }}>Loading AMC details…</td></tr>
                  ) : detailsError ? (
                    <tr><td colSpan={26} style={{ padding: '18px 16px', textAlign: 'left', color: '#ef4444' }}>{detailsError}</td></tr>
                  ) : amcDetails.length === 0 ? (
                    <tr><td colSpan={26} style={{ padding: '18px 16px', textAlign: 'left', color: '#64748b' }}>No AMC reports found for this site.</td></tr>
                  ) : (
                    amcDetails.map((d, idx) => {
                      const gps = d.gps_location || (d.latitude && d.longitude ? `${d.latitude}, ${d.longitude}` : DASH);
                      const amcDone = Number(d.amc_status ?? d.status) === 1;
                      const vCode = Number(d.verify_status ?? 0);
                      return (
                        <tr key={d.id ?? idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: idx < amcDetails.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          <td style={{ padding: '10px 12px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.report_year ?? d.year)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.report_month ?? d.month)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.amc_date ? String(d.amc_date).split('T')[0] : '')}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.beneficiary_name ?? rescoSite?.contact_person)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.beneficiary_contact ?? rescoSite?.contact_number)}</td>
                          <td style={{ padding: '10px 12px' }}>{gps}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.before_cleaning_photo || d.before_cleaning_photos || d.before_cleaning_image || d.image1} alt="Before Cleaning" /></td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.after_cleaning_photo || d.after_cleaning_photos || d.after_cleaning_image || d.image2} alt="After Cleaning" /></td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.jmr_report || d.jmr_file} alt="JMR Report" /></td>
                          <td style={{ padding: '10px 12px' }}>{val(d.meter_reading)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.inverter_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.inverter_remarks)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.la_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.wiring_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.earthing_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.acdb_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.dcdb_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.rms_status)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.next_due_date)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.reminder_notes)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.digital_signature} alt="Digital Signature" /></td>
                          <td style={{ padding: '10px 12px' }}>{val(d.remark ?? d.remarks)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.vendors?.name || d.vendor_name || fallbackVendor)}</td>
                          <td style={{ padding: '10px 12px' }}><span className={`ax-badge ax-badge--soft ${amcDone ? 'ax-badge--success' : 'ax-badge--warning'}`}>{amcDone ? 'Completed' : 'Pending'}</span></td>
                          <td style={{ padding: '10px 12px' }}><span className={`ax-badge ax-badge--soft ${vCode === 1 ? 'ax-badge--success' : vCode === 2 ? 'ax-badge--danger' : 'ax-badge--warning'}`}>{vCode === 1 ? 'Approved' : vCode === 2 ? 'Reject' : 'Pending'}</span></td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : variant === 'ssl' ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#334155' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Sr. No.</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>State</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>volume</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>District</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Block</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Village</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>UID</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>contact</th>
                  </tr>
                </thead>
                <tbody>
                  {detailsLoading ? (
                    <tr><td colSpan={9} style={{ padding: '18px 16px', textAlign: 'left', color: '#64748b' }}>Loading light details…</td></tr>
                  ) : detailsError ? (
                    <tr><td colSpan={9} style={{ padding: '18px 16px', textAlign: 'left', color: '#ef4444' }}>{detailsError}</td></tr>
                  ) : amcDetails.length === 0 ? (
                    <tr><td colSpan={9} style={{ padding: '18px 16px', textAlign: 'left', color: '#64748b' }}>No assigned lights found.</td></tr>
                  ) : (
                    amcDetails.map((l, idx) => (
                      <tr key={l.id ?? idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: idx < amcDetails.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>{idx + 1}</td>
                        <td style={{ padding: '10px 12px', textTransform: 'uppercase' }}>{val(l.state ?? sslAssign?.state)}</td>
                        <td style={{ padding: '10px 12px' }}>{val(l.volume ?? sslAssign?.volume)}</td>
                        <td style={{ padding: '10px 12px' }}>{val(l.district ?? sslAssign?.district)}</td>
                        <td style={{ padding: '10px 12px' }}>{val(l.block ?? sslAssign?.block)}</td>
                        <td style={{ padding: '10px 12px' }}>{val(l.village ?? sslAssign?.village)}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 500 }}>{val(l.uid)}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 500 }}>{val(l.beneficiary_name)}</td>
                        <td style={{ padding: '10px 12px' }}>{val(l.contact ?? l.beneficiary_contact)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#334155' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Sr. No.</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>AMC Type</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Year</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Month</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>AMC Date</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Beneficiary Contact</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>latitude</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>longitude</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Remarks</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>AMC Image-1</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>AMC Image-2</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>AMC Image-3</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>AMC Image-4</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Vendor Name</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>AMC Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Verify Status</th>
                  </tr>
                </thead>
                <tbody>
                  {detailsLoading ? (
                    <tr><td colSpan={17} style={{ padding: 24, textAlign: 'center', color: '#64748b' }}>Loading AMC details…</td></tr>
                  ) : detailsError ? (
                    <tr><td colSpan={17} style={{ padding: 24, textAlign: 'center', color: '#ef4444' }}>{detailsError}</td></tr>
                  ) : amcDetails.length === 0 ? (
                    <tr><td colSpan={17} style={{ padding: 24, textAlign: 'center', color: '#64748b' }}>No AMC details found for this site.</td></tr>
                  ) : (
                    amcDetails.map((d, idx) => {
                      const amcDone = Number(d.amc_status ?? d.status) === 1 || String(d.amc_status).toLowerCase() === 'completed';
                      const vCode = Number(d.verify_status ?? d.amcverify_status ?? 0);
                      const vendorName = d.vendors?.name || d.vendor?.name || d.vendor_name || (fallbackVendor !== DASH ? fallbackVendor : val(d.vendor_id));
                      return (
                        <tr key={d.id ?? idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: idx < amcDetails.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 500 }}>{idx + 1}</td>
                          <td style={{ padding: '10px 12px' }}>{formatAmcType(d.amc_type ?? row.amc_type)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.report_year ?? d.year)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.report_month ?? d.month)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.amc_date)}</td>
                          <td style={{ padding: '10px 12px', fontWeight: 500 }}>{val(d.beneficiary_name ?? d.site_name ?? selectedSite?.beneficiary_name ?? selectedSite?.f_farmer_name ?? selectedSite?.beneficiary)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.beneficiary_contact ?? d.contact_number ?? d.contact_no ?? d.mobile_no ?? d.f_contact)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.latitude)}</td>
                          <td style={{ padding: '10px 12px' }}>{val(d.longitude)}</td>
                          <td style={{ padding: '10px 12px', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{val(d.remark ?? d.remarks)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.image1} alt="AMC Image 1" /></td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.image2} alt="AMC Image 2" /></td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.image3} alt="AMC Image 3" /></td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}><SmallImageCell path={d.image4} alt="AMC Image 4" /></td>
                          <td style={{ padding: '10px 12px' }}>{val(vendorName)}</td>
                          <td style={{ padding: '10px 12px' }}><span className={`ax-badge ax-badge--soft ${amcDone ? 'ax-badge--success' : 'ax-badge--warning'}`}>{amcDone ? 'Completed' : 'Pending'}</span></td>
                          <td style={{ padding: '10px 12px' }}><span className={`ax-badge ax-badge--soft ${vCode === 1 ? 'ax-badge--success' : vCode === 2 ? 'ax-badge--danger' : 'ax-badge--warning'}`}>{vCode === 1 ? 'Approved' : vCode === 2 ? 'Reject' : 'Pending'}</span></td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="ax-modal__footer" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="ax-btn ax-btn--primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
