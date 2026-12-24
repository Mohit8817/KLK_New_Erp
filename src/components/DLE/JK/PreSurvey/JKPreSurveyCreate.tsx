import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { dleService, extractList, filterApproved, filterByCompany } from '../../dle-services';
import { JkUploadDropzone } from '../JkUploadDropzone';
import {
  extractJkAssignees,
  normalizeJkAssignee,
  type JkSrtAssignee,
} from '../SRT/jkSrtTypes';

const FLOAT_CSS = `
.ax-float{position:relative}
.ax-float__input::placeholder{color:transparent}
.ax-float__label{
  position:absolute;
  inset-inline-start:var(--ax-space-3);
  top:50%;
  transform:translateY(-50%);
  margin:0;
  padding-inline:4px;
  font-size:var(--ax-text-sm);
  color:var(--ax-text-subtle);
  background:var(--ax-surface-solid);
  border-radius:var(--ax-radius-xs);
  pointer-events:none;
  transition:
    top var(--ax-motion-fast) var(--ax-ease-standard),
    font-size var(--ax-motion-fast) var(--ax-ease-standard),
    color var(--ax-motion-fast) var(--ax-ease-standard)
}
.ax-float--area .ax-float__label{top:calc(var(--ax-space-3) + 9px);transform:none}
.ax-float__input:focus+.ax-float__label,
.ax-float__input:not(:placeholder-shown)+.ax-float__label,
.ax-float--select .ax-float__label,
.ax-float--area .ax-float__input:focus+.ax-float__label,
.ax-float--area .ax-float__input:not(:placeholder-shown)+.ax-float__label{
  top:0;font-size:var(--ax-text-2xs);color:var(--ax-text-muted)
}
.ax-float__input:focus+.ax-float__label{color:var(--ax-accent)}
.ax-float__input.is-invalid+.ax-float__label{color:var(--ax-danger-500)}
@media (prefers-reduced-motion:reduce){.ax-float__label{transition:none}}

.bh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ax-space-6)}
.bh-span2{grid-column:span 2}
.bh-footer{display:flex;justify-content:space-between;gap:var(--ax-space-3)}
.bh-ca-row{display:flex;gap:var(--ax-space-2);align-items:stretch}
.bh-ca-row .ax-float{flex:1;min-width:0}
.bh-item-card{
  padding:var(--ax-space-4);
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md);
  background:var(--ax-surface-solid);
  display:flex;
  flex-direction:column;
  gap:var(--ax-space-3)
}
@media (max-width:640px){
  .bh-grid{grid-template-columns:minmax(0,1fr);gap:var(--ax-space-4)}
  .bh-span2{grid-column:auto}
  .bh-grid .ax-select,.bh-grid .ax-select option,.bh-grid .ax-input,.bh-grid .ax-textarea{font-size:12px}
  .bh-ca-row{flex-direction:column}
  .bh-footer{flex-direction:column}
  .bh-footer .ax-btn{width:100%}
  .ax-float__label{max-width:calc(100% - var(--ax-space-6));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
}
`;

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function JKPreSurveyCreate() {
  const navigate = useNavigate();

  const [assignees, setAssignees] = useState<JkSrtAssignee[]>([]);
  const [loadingDles, setLoadingDles] = useState(true);

  const [userId, setUserId] = useState('');
  const [surveyDate, setSurveyDate] = useState(todayIso());
  const [region, setRegion] = useState<'Jammu' | 'Kashmir'>('Jammu');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [village, setVillage] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [department, setDepartment] = useState('');
  const [buildingType, setBuildingType] = useState('Government Building');
  const [nodalOfficerName, setNodalOfficerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [consumerNo, setConsumerNo] = useState('');
  const [meterNo, setMeterNo] = useState('');
  const [sanctionedLoad, setSanctionedLoad] = useState('');
  const [proposedCapacity, setProposedCapacity] = useState('');
  const [terraceArea, setTerraceArea] = useState('');
  const [shadowFreeArea, setShadowFreeArea] = useState('');
  const [roofType, setRoofType] = useState('RCC');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [address, setAddress] = useState('');
  const [remarks, setRemarks] = useState('');

  const [terraceFile, setTerraceFile] = useState<{ file: File; preview: string } | null>(null);
  const [meterFile, setMeterFile] = useState<{ file: File; preview: string } | null>(null);
  const [billFile, setBillFile] = useState<{ file: File; preview: string } | null>(null);

  const [gpsBusy, setGpsBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      setLoadingDles(true);
      try {
        const res = await dleService.getJkSrtAssignees(ctrl.signal).catch(async () => {
          const fallback = await dleService.getAdminUsers(ctrl.signal);
          return filterApproved(filterByCompany(extractList(fallback)));
        });
        setAssignees(extractJkAssignees(res).map(normalizeJkAssignee).filter((u) => u.id));
      } catch (e: unknown) {
        if ((e as { name?: string })?.name === 'AbortError') return;
      } finally {
        setLoadingDles(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  const captureGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }
    setGpsBusy(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGpsBusy(false);
      },
      (err) => {
        setError(`GPS Error: ${err.message}`);
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const setPhoto = (
    setter: React.Dispatch<React.SetStateAction<{ file: File; preview: string } | null>>,
    prev: { file: File; preview: string } | null,
    file: File | null
  ) => {
    if (prev?.preview) URL.revokeObjectURL(prev.preview);
    setter(file ? { file, preview: URL.createObjectURL(file) } : null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setError('Please select the DLE (user_id) performing this pre-survey.');
      return;
    }
    if (!buildingName.trim()) {
      setError('Building name is required.');
      return;
    }
    if (!district.trim()) {
      setError('District is required.');
      return;
    }
    if (!nodalOfficerName.trim()) {
      setError('Nodal officer name is required.');
      return;
    }
    if (!/^\d{10}$/.test(contactNumber.trim())) {
      setError('A valid 10-digit contact number is required.');
      return;
    }
    if (!terraceFile) {
      setError('Terrace photo (terrace_image) is required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const fd = new FormData();
      fd.append('user_id', userId);
      fd.append('survey_date', surveyDate);
      fd.append('region', region);
      fd.append('state', region);
      fd.append('district', district.trim());
      fd.append('block', block.trim());
      fd.append('village', village.trim());
      fd.append('building_name', buildingName.trim());
      fd.append('department', department.trim());
      fd.append('building_type', buildingType);
      fd.append('nodal_officer_name', nodalOfficerName.trim());
      fd.append('contact_number', contactNumber.trim());
      fd.append('consumer_no', consumerNo.trim());
      fd.append('meter_no', meterNo.trim());
      fd.append('sanctioned_load', sanctionedLoad.trim());
      fd.append('proposed_capacity', proposedCapacity.trim());
      fd.append('terrace_area', terraceArea.trim());
      fd.append('shadow_free_area', shadowFreeArea.trim());
      fd.append('roof_type', roofType);
      fd.append('latitude', latitude.trim());
      fd.append('longitude', longitude.trim());
      fd.append('address', address.trim());
      fd.append('remarks', remarks.trim());

      fd.append('terrace_image', terraceFile.file);
      if (meterFile) fd.append('meter_image', meterFile.file);
      if (billFile) fd.append('bill_image', billFile.file);

      await dleService.storeJkPreSurvey(fd);
      setNotice('J&K SRT Pre Survey submitted successfully.');
      setTimeout(() => navigate('/dle/jk/pre-survey/view'), 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit J&K SRT Pre Survey.');
    } finally {
      setSubmitting(false);
    }
  };

  const photoSlots = [
    {
      key: 'terrace_image',
      label: 'Terrace Photo',
      required: true,
      current: terraceFile,
      onChange: (f: File | null) => setPhoto(setTerraceFile, terraceFile, f),
    },
    {
      key: 'meter_image',
      label: 'Meter Photo',
      required: false,
      current: meterFile,
      onChange: (f: File | null) => setPhoto(setMeterFile, meterFile, f),
    },
    {
      key: 'bill_image',
      label: 'Electricity Bill Photo',
      required: false,
      current: billFile,
      onChange: (f: File | null) => setPhoto(setBillFile, billFile, f),
    },
  ];

  return (
    <>
      <style>{FLOAT_CSS}</style>
      <div className="solar-erp-page">
        <PageHead
          title="Create J&K SRT Pre Survey"
          subtitle="Create a pre-survey for a building in Jammu or Kashmir."
          breadcrumb={[
            { label: 'DLE Portal', to: '/dle/dashboard' },
            { label: 'J&K SRT Pre Survey', to: '/dle/jk/pre-survey/view' },
            { label: 'Create Pre Survey' },
          ]}
          actions={
            <button
              type="button"
              className="ax-btn ax-btn--outline ax-btn--sm"
              onClick={() => navigate('/dle/jk/pre-survey/view')}
            >
              View All Pre Surveys
            </button>
          }
        />

        {error && (
          <div className="ax-alert ax-alert--danger" role="alert" style={{ marginBottom: 'var(--ax-space-4)' }}>
            <div className="ax-alert__content">
              <p className="ax-alert__message">{error}</p>
            </div>
          </div>
        )}
        {notice && (
          <div className="ax-alert ax-alert--success" role="status" style={{ marginBottom: 'var(--ax-space-4)' }}>
            <div className="ax-alert__content">
              <p className="ax-alert__message">{notice}</p>
            </div>
          </div>
        )}

        <section className="ax-card ax-col--12" role="region" aria-label="Create J&K SRT Pre Survey">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Jammu & Kashmir · SRT Pre Survey</span>
              <p className="ax-card__subtitle">
                Required: DLE user, Building Name, District, Nodal Officer Name, 10-digit Contact Number, and Terrace Photo (terrace_image).
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="ax-card__body">
              <div className="bh-grid">
                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-pre-dle"
                      className="ax-select ax-float__input"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      required
                    >
                      <option value="">{loadingDles ? 'Loading DLEs…' : 'Select Approved J&K DLE'}</option>
                      {assignees.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                          {u.district ? ` (${u.district})` : ''}
                          {u.mobile ? ` · ${u.mobile}` : ''}
                        </option>
                      ))}
                    </select>
                    <label className="ax-float__label" htmlFor="jk-pre-dle">
                      DLE (Surveyor) *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float ax-float--select">
                    <input
                      id="jk-pre-date"
                      type="date"
                      className="ax-input ax-float__input"
                      value={surveyDate}
                      onChange={(e) => setSurveyDate(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-date">
                      Survey Date *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-pre-region"
                      className="ax-select ax-float__input"
                      value={region}
                      onChange={(e) => setRegion(e.target.value as 'Jammu' | 'Kashmir')}
                    >
                      <option value="Jammu">Jammu</option>
                      <option value="Kashmir">Kashmir</option>
                    </select>
                    <label className="ax-float__label" htmlFor="jk-pre-region">
                      Region (Jammu / Kashmir) *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-district"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-district">
                      District *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-block"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={block}
                      onChange={(e) => setBlock(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-block">
                      Block / Tehsil
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-village"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-village">
                      Village / Ward
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-building"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={buildingName}
                      onChange={(e) => setBuildingName(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-building">
                      Building / Institution Name *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-dept"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-dept">
                      Department
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-pre-btype"
                      className="ax-select ax-float__input"
                      value={buildingType}
                      onChange={(e) => setBuildingType(e.target.value)}
                    >
                      <option value="Government Building">Government Building</option>
                      <option value="School">School</option>
                      <option value="College">College</option>
                      <option value="Hospital / PHC">Hospital / PHC</option>
                      <option value="Panchayat Ghar">Panchayat Ghar</option>
                      <option value="Other">Other</option>
                    </select>
                    <label className="ax-float__label" htmlFor="jk-pre-btype">
                      Building Type
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-pre-rooftype"
                      className="ax-select ax-float__input"
                      value={roofType}
                      onChange={(e) => setRoofType(e.target.value)}
                    >
                      <option value="RCC">RCC</option>
                      <option value="Tin Shed">Tin Shed</option>
                      <option value="Asbestos">Asbestos</option>
                      <option value="Other">Other</option>
                    </select>
                    <label className="ax-float__label" htmlFor="jk-pre-rooftype">
                      Roof Type
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-contact"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={nodalOfficerName}
                      onChange={(e) => setNodalOfficerName(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-contact">
                      Nodal Officer Name *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-mobile"
                      type="tel"
                      maxLength={10}
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-mobile">
                      10-Digit Contact Number *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-consumer"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={consumerNo}
                      onChange={(e) => setConsumerNo(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-consumer">
                      Electricity Consumer No.
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-meter"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={meterNo}
                      onChange={(e) => setMeterNo(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-meter">
                      Meter Serial No.
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-load"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={sanctionedLoad}
                      onChange={(e) => setSanctionedLoad(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-load">
                      Sanctioned Load (kW)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-cap"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={proposedCapacity}
                      onChange={(e) => setProposedCapacity(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-cap">
                      Proposed Solar Capacity (kW)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-area"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={terraceArea}
                      onChange={(e) => setTerraceArea(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-area">
                      Total Terrace Area (sq. ft)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-shadow"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={shadowFreeArea}
                      onChange={(e) => setShadowFreeArea(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-shadow">
                      Shadow-Free Area (sq. ft)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-pre-lat"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-lat">
                      Latitude
                    </label>
                  </div>
                </div>

                <div className="bh-ca-row">
                  <div className="ax-float">
                    <input
                      id="jk-pre-lng"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-lng">
                      Longitude
                    </label>
                  </div>
                  <button
                    type="button"
                    className="ax-btn ax-btn--secondary"
                    onClick={captureGps}
                    disabled={gpsBusy}
                  >
                    <span className="ax-btn__label">{gpsBusy ? 'Capturing…' : 'Capture GPS'}</span>
                  </button>
                </div>

                <div className="bh-span2">
                  <div className="ax-float ax-float--area">
                    <textarea
                      id="jk-pre-address"
                      className="ax-textarea ax-float__input"
                      rows={2}
                      placeholder=" "
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-address">
                      Building Address / Landmark
                    </label>
                  </div>
                </div>

                {/* PHOTO UPLOAD DROPZONES */}
                <div className="bh-span2">
                  <div style={{ fontWeight: 700, fontSize: 'var(--ax-text-md)', color: 'var(--ax-text-strong)', marginBottom: 'var(--ax-space-3)' }}>
                    Pre-Survey Photographs
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                    {photoSlots.map((slot) => (
                      <JkUploadDropzone
                        key={slot.key}
                        id={`jk-pre-photo-${slot.key}`}
                        label={slot.label}
                        fieldKey={slot.key}
                        required={slot.required}
                        file={slot.current?.file ?? null}
                        preview={slot.current?.preview}
                        onSelect={(file) => slot.onChange(file)}
                        onRemove={() => slot.onChange(null)}
                      />
                    ))}
                  </div>
                </div>

                <div className="bh-span2">
                  <div className="ax-float ax-float--area">
                    <textarea
                      id="jk-pre-remarks"
                      className="ax-textarea ax-float__input"
                      rows={2}
                      placeholder=" "
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-pre-remarks">
                      Pre-Survey Remarks
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="ax-card__footer bh-footer">
              <button
                type="submit"
                className="ax-btn ax-btn--primary ax-btn--pill"
                disabled={submitting}
              >
                <span className="ax-btn__label">
                  {submitting ? 'Submitting…' : 'Submit'}
                </span>
              </button>

              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--pill"
                onClick={() => navigate(-1)}
              >
                <span className="ax-btn__label">Cancel</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </>
  );
}
