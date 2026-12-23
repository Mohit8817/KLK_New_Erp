import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { dleService, extractList, filterApproved, filterByCompany } from '../../dle-services';
import {
  extractJkAssignees,
  extractJkSites,
  normalizeJkAssignee,
  normalizeJkSite,
  type JkSrtAssignee,
  type JkSrtSiteRow,
} from './jkSrtTypes';

const FORM_CSS = `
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
  transition:top var(--ax-motion-fast) var(--ax-ease-standard),font-size var(--ax-motion-fast) var(--ax-ease-standard),color var(--ax-motion-fast) var(--ax-ease-standard)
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
.bh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ax-space-5)}
.bh-span2{grid-column:span 2}
.bh-site-banner{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:var(--ax-space-3);
  padding:var(--ax-space-3) var(--ax-space-4);
  background:var(--ax-surface-subtle);
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md)
}
.jk-photo-grid{
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
  gap:var(--ax-space-4)
}
.jk-photo-slot{
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md);
  padding:var(--ax-space-3);
  background:var(--ax-surface-subtle);
  display:flex;
  flex-direction:column;
  gap:var(--ax-space-2)
}
.jk-photo-preview{
  width:100%;
  height:140px;
  object-fit:cover;
  border-radius:var(--ax-radius-sm);
  border:1px solid var(--ax-border)
}
.bh-footer{display:flex;justify-content:space-between;gap:var(--ax-space-3)}
@media (max-width:768px){
  .bh-site-banner{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:640px){
  .bh-grid{grid-template-columns:minmax(0,1fr);gap:var(--ax-space-4)}
  .bh-span2{grid-column:auto}
  .bh-site-banner{grid-template-columns:minmax(0,1fr)}
  .bh-footer{flex-direction:column}
  .bh-footer .ax-btn{width:100%}
}
`;

const PHOTO_SLOTS = [
  { key: 'site_photo', label: 'Site / Complete System Photo' },
  { key: 'building_photo', label: 'Building Front Photo' },
  { key: 'panel_photo', label: 'Solar Panel Array Photo' },
  { key: 'inverter_photo', label: 'Inverter Photo' },
  { key: 'meter_photo', label: 'Solar / Net Meter Photo' },
  { key: 'earthing_photo', label: 'Earthing Photo' },
  { key: 'la_photo', label: 'Lightning Arrester Photo' },
  { key: 'acdb_photo', label: 'ACDB / DCDB Photo' },
] as const;

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function JKSRTSurveyCreate() {
  const navigate = useNavigate();

  const [sites, setSites] = useState<JkSrtSiteRow[]>([]);
  const [assignees, setAssignees] = useState<JkSrtAssignee[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [userId, setUserId] = useState('');
  const [siteId, setSiteId] = useState('');
  const [siteSearch, setSiteSearch] = useState('');
  const [surveyDate, setSurveyDate] = useState(todayIso());
  const [region, setRegion] = useState('Jammu');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [siteName, setSiteName] = useState('');
  const [department, setDepartment] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactMobile, setContactMobile] = useState('');
  const [capacity, setCapacity] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [inverterMake, setInverterMake] = useState('');
  const [inverterSerial, setInverterSerial] = useState('');
  const [panelMake, setPanelMake] = useState('');
  const [panelWattage, setPanelWattage] = useState('');
  const [panelCount, setPanelCount] = useState('');
  const [meterSerial, setMeterSerial] = useState('');
  const [earthingStatus, setEarthingStatus] = useState('OK');
  const [laStatus, setLaStatus] = useState('OK');
  const [acdbStatus, setAcdbStatus] = useState('OK');
  const [plantStatus, setPlantStatus] = useState('WORKING');
  const [remarks, setRemarks] = useState('');

  const [photos, setPhotos] = useState<Record<string, { file: File; preview: string }>>({});
  const [gpsBusy, setGpsBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      setLoadingMeta(true);
      try {
        const [sitesRes, dleRes] = await Promise.all([
          dleService.getJkSrtSites(ctrl.signal).catch(() => []),
          dleService.getJkSrtAssignees(ctrl.signal).catch(async () => {
            const fallback = await dleService.getAdminUsers(ctrl.signal);
            return filterApproved(filterByCompany(extractList(fallback)));
          }),
        ]);
        setSites(extractJkSites(sitesRes).map(normalizeJkSite));
        setAssignees(extractJkAssignees(dleRes).map(normalizeJkAssignee).filter((u) => u.id));
      } catch (e: unknown) {
        if ((e as { name?: string })?.name === 'AbortError') return;
      } finally {
        setLoadingMeta(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  const filteredSites = useMemo(() => {
    const q = siteSearch.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter((s) =>
      [s.siteId, s.siteName, s.buildingName, s.district, s.department]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [sites, siteSearch]);

  const selectedSite = useMemo(
    () => sites.find((s) => (s.siteId || s.id) === siteId) ?? null,
    [sites, siteId]
  );

  const handleSelectSite = (val: string) => {
    setSiteId(val);
    const s = sites.find((item) => (item.siteId || item.id) === val);
    if (!s) return;
    if (s.siteName || s.buildingName) setSiteName(s.siteName || s.buildingName);
    if (s.department) setDepartment(s.department);
    if (s.district) setDistrict(s.district);
    if (s.region) setRegion(s.region);
    if (s.block) setBlock(s.block);
    if (s.capacity) setCapacity(s.capacity);
    if (!userId && s.assignedUserId) setUserId(s.assignedUserId);
  };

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

  const handleFileChange = (key: string, file: File | null) => {
    setPhotos((prev) => {
      const next = { ...prev };
      if (next[key]?.preview) URL.revokeObjectURL(next[key].preview);
      if (file) {
        next[key] = { file, preview: URL.createObjectURL(file) };
      } else {
        delete next[key];
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setError('Please select the DLE (user_id) performing this survey.');
      return;
    }
    if (!siteId && !siteName.trim()) {
      setError('Please select an installed site or enter the site name.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const fd = new FormData();
      fd.append('user_id', userId);
      if (siteId) fd.append('site_id', siteId);
      fd.append('survey_date', surveyDate);
      fd.append('region', region);
      fd.append('state', region);
      fd.append('district', district.trim());
      fd.append('block', block.trim());
      fd.append('site_name', siteName.trim());
      fd.append('building_name', siteName.trim());
      fd.append('department', department.trim());
      fd.append('contact_name', contactName.trim());
      fd.append('mobile', contactMobile.trim());
      fd.append('capacity', capacity.trim());
      fd.append('address', address.trim());
      fd.append('latitude', latitude.trim());
      fd.append('longitude', longitude.trim());
      fd.append('inverter_make', inverterMake.trim());
      fd.append('inverter_serial', inverterSerial.trim());
      fd.append('panel_make', panelMake.trim());
      fd.append('panel_wattage', panelWattage.trim());
      fd.append('panel_count', panelCount.trim());
      fd.append('meter_serial', meterSerial.trim());
      fd.append('earthing_status', earthingStatus);
      fd.append('la_status', laStatus);
      fd.append('acdb_status', acdbStatus);
      fd.append('plant_status', plantStatus);
      fd.append('remarks', remarks.trim());

      Object.entries(photos).forEach(([k, item]) => {
        fd.append(k, item.file);
      });

      await dleService.storeJkSrtSurvey(fd);
      setNotice('J&K SRT survey submitted successfully.');
      setTimeout(() => navigate('/dle/jk/srt/view-survey'), 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit J&K SRT survey.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{FORM_CSS}</style>
      <PageHead
        title="Create J&K SRT Survey"
        subtitle="Submit a Jammu & Kashmir Solar Rooftop (SRT) survey for any installed site."
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Survey', to: '/dle/jk/srt/view-survey' },
          { label: 'Create Survey' },
        ]}
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--outline ax-btn--sm"
            onClick={() => navigate('/dle/jk/srt/view-survey')}
          >
            View All Surveys
          </button>
        }
      />

      {error && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-4)' }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="ax-alert ax-alert--success" style={{ marginBottom: 'var(--ax-space-4)' }}>
          {notice}
        </div>
      )}

      <div className="ax-card">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">J&K SRT Survey Form</h2>
            <p className="ax-card__subtitle">
              Select the DLE and installed site, verify technical parameters, and upload site photographs.
            </p>
          </div>
        </div>
        <div className="ax-card__body">
          <form onSubmit={handleSubmit}>
            <div className="bh-grid">
              {/* DLE Selection */}
              <div className="ax-float ax-float--select">
                <select
                  id="jk-srt-dle"
                  className="ax-select ax-float__input"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                >
                  <option value="">{loadingMeta ? 'Loading DLEs...' : 'Select Approved J&K DLE'}</option>
                  {assignees.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                      {u.district ? ` (${u.district})` : ''}
                      {u.mobile ? ` · ${u.mobile}` : ''}
                    </option>
                  ))}
                </select>
                <label className="ax-float__label" htmlFor="jk-srt-dle">
                  DLE (Surveyor) *
                </label>
              </div>

              {/* Survey Date */}
              <div className="ax-float">
                <input
                  id="jk-srt-date"
                  type="date"
                  className="ax-input ax-float__input"
                  placeholder="Survey Date"
                  value={surveyDate}
                  onChange={(e) => setSurveyDate(e.target.value)}
                  required
                />
                <label className="ax-float__label" htmlFor="jk-srt-date">
                  Survey Date *
                </label>
              </div>

              {/* Installed Site Search & Select */}
              <div className="ax-float">
                <input
                  id="jk-srt-site-search"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Filter installed sites"
                  value={siteSearch}
                  onChange={(e) => setSiteSearch(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-srt-site-search">
                  Filter Installed Sites (by ID, name, district)
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-srt-site"
                  className="ax-select ax-float__input"
                  value={siteId}
                  onChange={(e) => handleSelectSite(e.target.value)}
                >
                  <option value="">
                    {loadingMeta ? 'Loading sites...' : `Select Installed Site (${filteredSites.length})`}
                  </option>
                  {filteredSites.map((s) => {
                    const val = s.siteId || s.id;
                    return (
                      <option key={val} value={val}>
                        {s.siteName || val}
                        {s.district ? ` — ${s.district}` : ''}
                        {s.capacity ? ` (${s.capacity})` : ''}
                      </option>
                    );
                  })}
                </select>
                <label className="ax-float__label" htmlFor="jk-srt-site">
                  Installed Site *
                </label>
              </div>

              {selectedSite && (
                <div className="bh-span2 bh-site-banner">
                  <div>
                    <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>Site ID</div>
                    <div style={{ fontWeight: 600, fontFamily: 'var(--ax-font-mono)' }}>{selectedSite.siteId || '—'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>Department</div>
                    <div style={{ fontWeight: 600 }}>{selectedSite.department || '—'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>District / Region</div>
                    <div style={{ fontWeight: 600 }}>
                      {[selectedSite.district, selectedSite.region].filter(Boolean).join(' / ') || '—'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)' }}>Assigned DLE</div>
                    <div style={{ fontWeight: 600 }}>{selectedSite.assignedUserName || 'Unassigned'}</div>
                  </div>
                </div>
              )}

              {/* Site & Location Fields */}
              <div className="ax-float">
                <input
                  id="jk-site-name"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Site / Building Name"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  required
                />
                <label className="ax-float__label" htmlFor="jk-site-name">
                  Site / Building Name *
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-department"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-department">
                  Department / Institution
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-region"
                  className="ax-select ax-float__input"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="Jammu">Jammu</option>
                  <option value="Kashmir">Kashmir</option>
                </select>
                <label className="ax-float__label" htmlFor="jk-region">
                  Division / Region *
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-district"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="District"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  required
                />
                <label className="ax-float__label" htmlFor="jk-district">
                  District *
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-block"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Block / Tehsil"
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-block">
                  Block / Tehsil
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-capacity"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Capacity (kW)"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-capacity">
                  Installed Capacity (kW)
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-contact-name"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Contact Person"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-contact-name">
                  Contact Person Name
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-contact-mobile"
                  type="tel"
                  className="ax-input ax-float__input"
                  placeholder="Mobile"
                  value={contactMobile}
                  onChange={(e) => setContactMobile(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-contact-mobile">
                  Contact Mobile
                </label>
              </div>

              {/* GPS Coordinates */}
              <div className="bh-span2" style={{ display: 'flex', gap: 'var(--ax-space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="ax-float" style={{ flex: 1, minWidth: 160 }}>
                  <input
                    id="jk-lat"
                    type="text"
                    className="ax-input ax-float__input"
                    placeholder="Latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                  <label className="ax-float__label" htmlFor="jk-lat">
                    Latitude
                  </label>
                </div>
                <div className="ax-float" style={{ flex: 1, minWidth: 160 }}>
                  <input
                    id="jk-lng"
                    type="text"
                    className="ax-input ax-float__input"
                    placeholder="Longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                  <label className="ax-float__label" htmlFor="jk-lng">
                    Longitude
                  </label>
                </div>
                <button
                  type="button"
                  className="ax-btn ax-btn--outline"
                  onClick={captureGps}
                  disabled={gpsBusy}
                >
                  {gpsBusy ? 'Capturing...' : 'Capture GPS'}
                </button>
              </div>

              {/* Technical Parameters */}
              <div className="ax-float">
                <input
                  id="jk-inv-make"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Inverter Make"
                  value={inverterMake}
                  onChange={(e) => setInverterMake(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-inv-make">
                  Inverter Make / Capacity
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-inv-serial"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Inverter Serial"
                  value={inverterSerial}
                  onChange={(e) => setInverterSerial(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-inv-serial">
                  Inverter Serial No.
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-panel-make"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Panel Make"
                  value={panelMake}
                  onChange={(e) => setPanelMake(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-panel-make">
                  Solar Panel Make
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-panel-watt"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Panel Wattage"
                  value={panelWattage}
                  onChange={(e) => setPanelWattage(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-panel-watt">
                  Panel Wattage (Wp)
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-panel-count"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Panel Count"
                  value={panelCount}
                  onChange={(e) => setPanelCount(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-panel-count">
                  No. of Panels
                </label>
              </div>

              <div className="ax-float">
                <input
                  id="jk-meter-serial"
                  type="text"
                  className="ax-input ax-float__input"
                  placeholder="Meter Serial"
                  value={meterSerial}
                  onChange={(e) => setMeterSerial(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-meter-serial">
                  Solar / Net Meter Serial No.
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-earthing"
                  className="ax-select ax-float__input"
                  value={earthingStatus}
                  onChange={(e) => setEarthingStatus(e.target.value)}
                >
                  <option value="OK">OK</option>
                  <option value="NOT OK">NOT OK</option>
                  <option value="PENDING">PENDING</option>
                </select>
                <label className="ax-float__label" htmlFor="jk-earthing">
                  Earthing Status
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-la"
                  className="ax-select ax-float__input"
                  value={laStatus}
                  onChange={(e) => setLaStatus(e.target.value)}
                >
                  <option value="OK">OK</option>
                  <option value="NOT OK">NOT OK</option>
                  <option value="PENDING">PENDING</option>
                </select>
                <label className="ax-float__label" htmlFor="jk-la">
                  LA Status
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-acdb"
                  className="ax-select ax-float__input"
                  value={acdbStatus}
                  onChange={(e) => setAcdbStatus(e.target.value)}
                >
                  <option value="OK">OK</option>
                  <option value="NOT OK">NOT OK</option>
                  <option value="PENDING">PENDING</option>
                </select>
                <label className="ax-float__label" htmlFor="jk-acdb">
                  ACDB / DCDB Status
                </label>
              </div>

              <div className="ax-float ax-float--select">
                <select
                  id="jk-plant-status"
                  className="ax-select ax-float__input"
                  value={plantStatus}
                  onChange={(e) => setPlantStatus(e.target.value)}
                >
                  <option value="WORKING">WORKING</option>
                  <option value="NOT WORKING">NOT WORKING</option>
                  <option value="PARTIAL">PARTIAL</option>
                </select>
                <label className="ax-float__label" htmlFor="jk-plant-status">
                  Plant Working Status
                </label>
              </div>

              <div className="ax-float ax-float--area bh-span2">
                <textarea
                  id="jk-address"
                  className="ax-textarea ax-float__input"
                  rows={2}
                  placeholder="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-address">
                  Site Address / Landmark
                </label>
              </div>

              <div className="ax-float ax-float--area bh-span2">
                <textarea
                  id="jk-remarks"
                  className="ax-textarea ax-float__input"
                  rows={2}
                  placeholder="Remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
                <label className="ax-float__label" htmlFor="jk-remarks">
                  Survey Remarks
                </label>
              </div>

              {/* Photo Uploads */}
              <div className="bh-span2">
                <div style={{ fontWeight: 600, marginBottom: 'var(--ax-space-3)' }}>
                  Survey Photographs
                </div>
                <div className="jk-photo-grid">
                  {PHOTO_SLOTS.map((slot) => {
                    const current = photos[slot.key];
                    return (
                      <div key={slot.key} className="jk-photo-slot">
                        <div style={{ fontSize: 'var(--ax-text-xs)', fontWeight: 600 }}>
                          {slot.label}
                        </div>
                        {current?.preview && (
                          <img
                            src={current.preview}
                            alt={slot.label}
                            className="jk-photo-preview"
                          />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="ax-input"
                          onChange={(e) =>
                            handleFileChange(slot.key, e.target.files?.[0] ?? null)
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bh-footer" style={{ marginTop: 'var(--ax-space-6)' }}>
              <button
                type="button"
                className="ax-btn ax-btn--outline"
                onClick={() => navigate('/dle/jk/srt/view-survey')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ax-btn ax-btn--primary"
                disabled={submitting}
              >
                {submitting ? 'Submitting Survey...' : 'Submit J&K SRT Survey'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
