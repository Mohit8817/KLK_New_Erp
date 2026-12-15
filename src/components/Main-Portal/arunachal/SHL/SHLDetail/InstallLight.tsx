import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
  fmtDate,
  DASH,
} from '../../../../Vendor-Management/up/Installation/upInstallationShared';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../../shared/mainPortalService';
import { ARUNACHAL_MAIN_APIS } from '../../../Main_Portal_APIS/Arunachal_Main_API';

const PAGE_EXTRA_CSS = `
  ${SINGLE_CARD_FORM_CSS}
  .ar-install-details-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }
  .ar-install-form-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
  .ar-install-span-full { grid-column: 1 / -1; }
  @media (max-width: 1100px) {
    .ar-install-details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .ar-install-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 640px) {
    .ar-install-details-grid,
    .ar-install-form-grid { grid-template-columns: 1fr; }
  }
`;

interface VendorOption {
  id: string;
  name: string;
}

export function ArunachalInstallLight() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const recordId = searchParams.get('id') || searchParams.get('edit') || '';

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gettingGps, setGettingGps] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [detail, setDetail] = useState<Record<string, any>>({});
  const [vendorOptions, setVendorOptions] = useState<VendorOption[]>([]);

  // Form fields matching Arunachal Pradesh SHL Light Update
  const [vendor, setVendor] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryContact, setBeneficiaryContact] = useState('');
  const [aadharNo, setAadharNo] = useState('');
  const [wardNo, setWardNo] = useState('');
  const [poleNo, setPoleNo] = useState('');
  const [uuidNo, setUuidNo] = useState('');
  const [panelNo, setPanelNo] = useState('');
  const [batteryNo, setBatteryNo] = useState('');
  const [lightNo, setLightNo] = useState('');
  const [instDate, setInstDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [remarks, setRemarks] = useState('');

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);
  const [existingPhotoName, setExistingPhotoName] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!recordId) {
      setLoading(false);
      setErrorMsg('No SHL light ID provided. Please select a record from Arunachal Pradesh SHL View Data.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        const initEndpoint = ARUNACHAL_MAIN_APIS.SHL_DETAIL.actions.installLight(recordId);
        const res = await mainPortalService.fetchFormInit(initEndpoint, 'GET');
        if (cancelled) return;

        let payload = res.data || {};
        if (!res.apiConnected && ARUNACHAL_MAIN_APIS.SHL_DETAIL.editFetch) {
          const fallbackRes = await mainPortalService.fetchFormInit(
            ARUNACHAL_MAIN_APIS.SHL_DETAIL.editFetch(recordId),
            'GET'
          );
          if (cancelled) return;
          if (fallbackRes.apiConnected) {
            payload = fallbackRes.data || {};
          } else {
            setErrorMsg(res.notice || fallbackRes.notice || `Unable to load SHL Light #${recordId}.`);
          }
        }

        const rawVendors = Array.isArray(payload?.vendor)
          ? payload.vendor
          : Array.isArray(payload?.vendors)
          ? payload.vendors
          : Array.isArray(payload?.data?.vendor)
          ? payload.data.vendor
          : Array.isArray(payload?.data?.vendors)
          ? payload.data.vendors
          : [];
        const normalizedVendors: VendorOption[] = rawVendors
          .map((v: any) => ({
            id: String(v.id ?? v.vendor_id ?? v.name ?? ''),
            name: String(v.name ?? v.vendor_name ?? v.firm_name ?? `Vendor #${v.id}`),
          }))
          .filter((v: VendorOption) => Boolean(v.id));
        setVendorOptions(normalizedVendors);

        const rec =
          payload?.shl ||
          payload?.light ||
          payload?.record ||
          payload?.item ||
          payload?.data?.shl ||
          payload?.data ||
          payload ||
          {};

        setDetail(rec);
        const rawVendor = rec.inst_vendor ?? rec.vendor ?? rec.vendor_id ?? '';
        const vendorIdNum = Number(rawVendor);
        let resolvedVendor =
          !rawVendor || rawVendor === '0' || vendorIdNum === 0
            ? String(rec.vendors?.id ?? '')
            : String(rawVendor);
        if (!resolvedVendor && (rec.vendor_name || rec.vendors?.name)) {
          const targetName = String(rec.vendor_name || rec.vendors?.name).trim().toLowerCase();
          const matchByName = normalizedVendors.find((v) => v.name.trim().toLowerCase() === targetName);
          if (matchByName) resolvedVendor = matchByName.id;
        }
        setVendor(resolvedVendor);
        setBeneficiaryName(String(rec.beneficiary_name ?? ''));
        setBeneficiaryContact(String(rec.contact_no ?? rec.beneficiary_contact ?? ''));
        setAadharNo(String(rec.aadhaar_no ?? rec.aadhar_no ?? rec.aadhar ?? ''));
        setWardNo(String(rec.ward_no ?? ''));
        setPoleNo(String(rec.pole_no ?? ''));
        setUuidNo(String(rec.uuid_no ?? ''));
        setPanelNo(String(rec.panel_no ?? ''));
        setBatteryNo(String(rec.battery_serial_no ?? rec.battery_no ?? ''));
        setLightNo(String(rec.light_no ?? ''));

        const rawDate = String(rec.inst_date ?? rec.installation_date ?? '').trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
          setInstDate(rawDate.slice(0, 10));
        } else if (/^\d{2}-\d{2}-\d{4}$/.test(rawDate)) {
          const [dd, mm, yyyy] = rawDate.split('-');
          setInstDate(`${yyyy}-${mm}-${dd}`);
        }

        const rawLat = String(rec.inst_latitude ?? rec.latitude ?? rec.lat ?? '').trim();
        const rawLng = String(rec.inst_longitude ?? rec.longitude ?? rec.lng ?? '').trim();
        setLatitude(/^-?\d+(\.\d+)?$/.test(rawLat) ? rawLat : '');
        setLongitude(/^-?\d+(\.\d+)?$/.test(rawLng) ? rawLng : '');
        setRemarks(String(rec.inst_remark ?? rec.remark ?? rec.remarks ?? ''));

        const existingImg = rec.light_file_url || rec.light_file || rec.image_url || rec.image;
        if (existingImg) {
          setExistingPhotoName(String(existingImg).split('/').pop());
          setPhotoPreview(resolveMainPortalMediaUrl(String(existingImg)));
        }
      } catch (err: any) {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Failed to load Arunachal SHL light details.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [recordId]);

  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handlePhotoSelect = (file: File) => {
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(file);
    setPhotoPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined);
  };

  const handlePhotoRemove = () => {
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(null);
    setPhotoPreview(undefined);
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setGettingGps(true);
    setErrorMsg('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGettingGps(false);
      },
      (err) => {
        setGettingGps(false);
        setErrorMsg(`Unable to detect GPS coordinates (${err.message || 'Permission denied'}).`);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!recordId) {
      setErrorMsg('Invalid light ID.');
      return;
    }
    if (!beneficiaryName.trim()) return setErrorMsg('Beneficiary Name is required.');
    const cleanContact = beneficiaryContact.replace(/\D/g, '').trim();
    if (cleanContact.length !== 10) return setErrorMsg('Beneficiary Contact must be 10 digits.');
    if (!wardNo.trim()) return setErrorMsg('Ward Number is required.');
    if (!poleNo.trim()) return setErrorMsg('Pole Number is required.');
    if (!uuidNo.trim()) return setErrorMsg('UUID No is required.');
    if (!panelNo.trim()) return setErrorMsg('Panel Number is required.');
    if (!batteryNo.trim()) return setErrorMsg('Battery Number is required.');
    if (!lightNo.trim()) return setErrorMsg('Light Number is required.');
    if (!latitude.trim() || !longitude.trim()) return setErrorMsg('Latitude and Longitude are required.');
    if (!/^-?\d+(\.\d+)?$/.test(latitude.trim()) || !/^-?\d+(\.\d+)?$/.test(longitude.trim())) {
      return setErrorMsg('Latitude and Longitude must be valid decimal numbers (e.g. 27.1004, 93.6167).');
    }
    if (photoFile && photoFile.size > 5 * 1024 * 1024) {
      return setErrorMsg('Installation Photo size must not exceed 5 MB.');
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('id', recordId);
      fd.append('light_id', recordId);
      fd.append('state', 'arunachal');
      if (vendor.trim()) {
        fd.append('vendor', vendor.trim());
        fd.append('inst_vendor', vendor.trim());
        const matched = vendorOptions.find((v) => v.id === vendor || v.name === vendor);
        if (matched) fd.append('vendor_name', matched.name);
      }
      fd.append('beneficiary_name', beneficiaryName.trim());
      fd.append('contact_no', cleanContact);
      fd.append('beneficiary_contact', cleanContact);
      if (aadharNo.trim()) {
        fd.append('aadhar_no', aadharNo.trim());
        fd.append('aadhaar_no', aadharNo.trim());
      }
      fd.append('ward_no', wardNo.trim());
      fd.append('pole_no', poleNo.trim());
      fd.append('uuid_no', uuidNo.trim());
      fd.append('panel_no', panelNo.trim());
      fd.append('battery_serial_no', batteryNo.trim());
      fd.append('battery_no', batteryNo.trim());
      fd.append('light_no', lightNo.trim());
      if (instDate.trim()) {
        fd.append('inst_date', instDate.trim());
        fd.append('installation_date', instDate.trim());
      }
      fd.append('latitude', latitude.trim());
      fd.append('longitude', longitude.trim());
      fd.append('inst_latitude', latitude.trim());
      fd.append('inst_longitude', longitude.trim());
      if (remarks.trim()) {
        fd.append('inst_remark', remarks.trim());
        fd.append('remark', remarks.trim());
        fd.append('remarks', remarks.trim());
      }
      if (photoFile) {
        fd.append('light_file', photoFile);
      }

      const res = await mainPortalService.submitForm(ARUNACHAL_MAIN_APIS.SHL_DETAIL.actions.installStore, fd, 'POST');
      if (res && res.success === false && !res.status) {
        setErrorMsg(res.message || 'Validation failed while saving SHL installation.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSuccessMsg(res?.message || 'Arunachal SHL light installation updated successfully!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          navigate('/main-portal/arunachal/shl/view');
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit Arunachal SHL light installation.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const woDone = Number(detail?.wo_status ?? 0) === 1 || String(detail?.wo_status ?? '').toLowerCase() === 'yes';

  const detailItems = [
    { label: 'Discom', value: detail.discom || detail.uid || detail.unique_id || recordId || DASH },
    { label: 'State', value: detail.state || 'arunachal' },
    { label: 'District', value: detail.district || DASH },
    { label: 'Block', value: detail.block || DASH },
    { label: 'Panchayat', value: detail.panchayat || DASH },
    { label: 'Address', value: detail.address || DASH },
    { label: 'Beneficiary Name', value: detail.beneficiary_name || DASH },
    { label: 'Beneficiary Contact', value: detail.contact_no || detail.beneficiary_contact || DASH },
    { label: 'Phase', value: detail.phase || DASH },
    { label: 'Work Order No', value: detail.wo_no || detail.work_order_no || DASH },
    { label: 'Work Order Date', value: fmtDate(detail.wo_date) },
    { label: 'Work Order Status', value: woDone ? 'YES' : 'NO', isBadge: true, tone: woDone ? 'success' : 'warning' },
  ];

  return (
    <div className="ax-page swp-inst-form">
      <style>{PAGE_EXTRA_CSS}</style>

      <PageHead
        title="Arunachal Pradesh SHL Light Update"
        subtitle="Update field installation, equipment serial numbers, GPS coordinates and photo evidence."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Arunachal Pradesh', href: '/state/arunachal' },
          { label: 'SHL • SHL Detail', href: '/main-portal/arunachal/shl/view' },
          { label: 'Arunachal Pradesh SHL Light Update' },
        ]}
        actions={
          <Link to="/main-portal/arunachal/shl/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
            ← Back to View Data
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {/* Light Details Summary Card */}
      <div className="ax-card" style={{ marginBottom: 20 }}>
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title">Light Details</h2>
            <p className="ax-card__subtitle">Record #{recordId || DASH} — Site & Work Order Snapshot</p>
          </div>
        </div>
        <div className="ax-card__body">
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12 }}>
              <span className="ax-spinner" aria-hidden="true" />
              <span>Loading light details...</span>
            </div>
          ) : (
            <div className="ar-install-details-grid">
              {detailItems.map((item) => (
                <div
                  key={item.label}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    {item.label}
                  </div>
                  <div style={{ marginTop: 4, fontSize: 13.5, fontWeight: 700, color: '#0f172a', wordBreak: 'break-word' }}>
                    {item.isBadge ? (
                      <span className={`ax-badge ax-badge--soft ax-badge--${item.tone}`}>{item.value}</span>
                    ) : (
                      item.value
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Arunachal Pradesh SHL Light */}
      <form onSubmit={handleSubmit}>
        <div className="ax-card">
          <div className="ax-card__header">
            <div>
              <h2 className="ax-card__title">Arunachal Pradesh SHL Light</h2>
              <p className="ax-card__subtitle">The field labels marked with * are required fields.</p>
            </div>
          </div>
          <div className="ax-card__body">
            <div className="ar-install-form-grid">
              <div className="ax-float">
                <select
                  id="ar-shl-vendor"
                  name="vendor"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  disabled={loading}
                  className="ax-float__input"
                >
                  <option value="">{loading ? '-- Loading Vendors... --' : '-- Select Vendor --'}</option>
                  {vendorOptions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <label htmlFor="ar-shl-vendor" className="ax-float__label floating">
                  Vendor Name
                </label>
              </div>

              <FloatingInput
                label="Beneficiary Name"
                name="beneficiary_name"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                required
              />

              <FloatingInput
                label="Beneficiary Contact"
                name="beneficiary_contact"
                type="tel"
                value={beneficiaryContact}
                onChange={(e) => setBeneficiaryContact(e.target.value)}
                required
              />

              <FloatingInput
                label="Aadhaar No"
                name="aadhar_no"
                value={aadharNo}
                onChange={(e) => setAadharNo(e.target.value)}
                placeholder="Enter Aadhaar Number"
              />

              <FloatingInput
                label="Ward Number"
                name="ward_no"
                value={wardNo}
                onChange={(e) => setWardNo(e.target.value)}
                required
              />

              <FloatingInput
                label="Pole Number"
                name="pole_no"
                value={poleNo}
                onChange={(e) => setPoleNo(e.target.value)}
                required
              />

              <FloatingInput
                label="UUID No"
                name="uuid_no"
                value={uuidNo}
                onChange={(e) => setUuidNo(e.target.value)}
                required
              />

              <FloatingInput
                label="Panel Number"
                name="panel_no"
                value={panelNo}
                onChange={(e) => setPanelNo(e.target.value)}
                required
              />

              <FloatingInput
                label="Battery Number"
                name="battery_no"
                value={batteryNo}
                onChange={(e) => setBatteryNo(e.target.value)}
                required
              />

              <FloatingInput
                label="Light Number"
                name="light_no"
                value={lightNo}
                onChange={(e) => setLightNo(e.target.value)}
                required
              />

              <FloatingInput
                label="Installation Date"
                name="inst_date"
                type="date"
                value={instDate}
                onChange={(e) => setInstDate(e.target.value)}
              />

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <FloatingInput
                    label="Latitude"
                    name="latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={handleDetectGps}
                  disabled={gettingGps}
                  style={{ height: 46, whiteSpace: 'nowrap' }}
                >
                  {gettingGps ? 'GPS...' : 'Detect GPS'}
                </button>
              </div>

              <FloatingInput
                label="Longitude"
                name="longitude"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                required
              />

              <div className="ar-install-span-full">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>1. Installation Photo</span>
                  <span className={`ax-badge ax-badge--soft ax-badge--${photoFile || existingPhotoName ? 'success' : 'neutral'}`}>
                    {photoFile ? 'Captured' : existingPhotoName ? 'Uploaded' : 'Not captured'}
                  </span>
                </div>
                <UploadDropzone
                  id="ar-shl-install-photo"
                  label="Select 1 photo"
                  accept="image/*,.jpg,.jpeg,.png,.webp"
                  file={photoFile}
                  preview={photoPreview}
                  existingFileName={existingPhotoName}
                  onSelect={handlePhotoSelect}
                  onRemove={handlePhotoRemove}
                />
              </div>

              <div className="ar-install-span-full">
                <div className="ax-float">
                  <textarea
                    id="ar-shl-remarks"
                    name="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Remarks"
                    rows={3}
                    className="ax-float__input"
                    style={{ height: 'auto', minHeight: 88, paddingTop: 20, paddingBottom: 10 }}
                  />
                  <label htmlFor="ar-shl-remarks" className={`ax-float__label ${remarks ? 'has-val' : ''}`}>
                    Remarks
                  </label>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <Link to="/main-portal/arunachal/shl/view" className="ax-btn ax-btn--secondary" style={{ textDecoration: 'none' }}>
                Cancel
              </Link>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting || loading}>
                {submitting ? 'Submitting...' : 'Submit Installation'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ArunachalInstallLight;
