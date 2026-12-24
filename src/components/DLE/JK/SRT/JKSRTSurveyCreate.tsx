import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { dleService, extractList, filterApproved, filterByCompany } from '../../dle-services';
import { JkUploadDropzone } from '../JkUploadDropzone';
import {
  extractJkAssignees,
  extractJkSites,
  normalizeJkAssignee,
  normalizeJkSite,
  type JkSrtAssignee,
  type JkSrtSiteRow,
} from './jkSrtTypes';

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
.bh-site-banner{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:var(--ax-space-3);
  padding:var(--ax-space-3) var(--ax-space-4);
  background:var(--ax-surface-subtle);
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md)
}
.bh-item-card{
  padding:var(--ax-space-4);
  border:1px solid var(--ax-border);
  border-radius:var(--ax-radius-md);
  background:var(--ax-surface-solid);
  display:flex;
  flex-direction:column;
  gap:var(--ax-space-3)
}
.jk-installed-table{width:100%;border-collapse:collapse}
.jk-installed-table th{
  text-align:left;
  font-size:var(--ax-text-2xs);
  text-transform:uppercase;
  letter-spacing:.05em;
  color:var(--ax-text-subtle);
  padding:var(--ax-space-2) var(--ax-space-3);
  border-bottom:1px solid var(--ax-border)
}
.jk-installed-table td{
  padding:var(--ax-space-3);
  border-bottom:1px solid var(--ax-border-subtle,var(--ax-border));
  vertical-align:middle
}
@media (max-width:768px){
  .bh-site-banner{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:640px){
  .bh-grid{grid-template-columns:minmax(0,1fr);gap:var(--ax-space-4)}
  .bh-span2{grid-column:auto}
  .bh-site-banner{grid-template-columns:minmax(0,1fr)}
  .bh-grid .ax-select,.bh-grid .ax-select option,.bh-grid .ax-input,.bh-grid .ax-textarea{font-size:12px}
  .bh-ca-row{flex-direction:column}
  .bh-footer{flex-direction:column}
  .bh-footer .ax-btn{width:100%}
  .ax-float__label{max-width:calc(100% - var(--ax-space-6));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
}
`;

const INSTALLED_ITEMS = [
  { key: 'foundation', label: '1. Foundation' },
  { key: 'structure', label: '2. Structure (HDG) – if used' },
  { key: 'pv_module', label: '3. Solar PV Modules' },
  { key: 'inverter', label: '4. Solar Inverter' },
  { key: 'acdb_dcdb', label: '5. ACDB / DCDB' },
  { key: 'earthing', label: '6. Earthing' },
  { key: 'lightning_arrester', label: '7. Lightning Arrester (LA)' },
  { key: 'net_meter', label: '8. Solar / Net Meter' },
] as const;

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
  const [plantStatus, setPlantStatus] = useState('WORKING');
  const [remarks, setRemarks] = useState('');

  const [installedState, setInstalledState] = useState<
    Record<string, { installed: 'Yes' | 'No'; remarks: string }>
  >(() =>
    Object.fromEntries(
      INSTALLED_ITEMS.map((item) => [item.key, { installed: 'Yes', remarks: '' }])
    )
  );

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
      [s.siteId, s.siteName, s.buildingName, s.department, s.district]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [sites, siteSearch]);

  const selectedSite = useMemo(
    () => sites.find((s) => (s.id || s.siteId) === siteId || s.siteId === siteId) ?? null,
    [sites, siteId]
  );

  const handleSelectSite = (val: string) => {
    setSiteId(val);
    const s = sites.find((item) => (item.id || item.siteId) === val || item.siteId === val);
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
      fd.append('plant_status', plantStatus);
      fd.append('remarks', remarks.trim());
      fd.append('installed_items', JSON.stringify(installedState));

      Object.entries(installedState).forEach(([k, v]) => {
        fd.append(`${k}_installed`, v.installed);
        if (v.remarks.trim()) fd.append(`${k}_remarks`, v.remarks.trim());
      });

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
      <style>{FLOAT_CSS}</style>
      <div className="solar-erp-page">
        <PageHead
          title="Create J&K SRT Survey"
          subtitle="Jammu & Kashmir Solar Rooftop survey."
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

        <section className="ax-card ax-col--12" role="region" aria-label="Create J&K SRT Survey">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Jammu & Kashmir · SRT Survey</span>
              <p className="ax-card__subtitle">
                Select the DLE and installed site, mark installed items, and upload site photographs.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="ax-card__body">
              <div className="bh-grid">
                {/* DLE USER */}
                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-srt-dle"
                      className="ax-select ax-float__input"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      required
                    >
                      <option value="">{loadingMeta ? 'Loading DLEs…' : 'Select Approved J&K DLE'}</option>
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
                </div>

                {/* SURVEY DATE */}
                <div>
                  <div className="ax-float ax-float--select">
                    <input
                      id="jk-srt-date"
                      type="date"
                      className="ax-input ax-float__input"
                      value={surveyDate}
                      onChange={(e) => setSurveyDate(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-srt-date">
                      Survey Date *
                    </label>
                  </div>
                </div>

                {/* FILTER SITES */}
                <div>
                  <div className="ax-float">
                    <input
                      id="jk-srt-site-search"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={siteSearch}
                      onChange={(e) => setSiteSearch(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-srt-site-search">
                      Filter Installed Sites (ID, Name, District)
                    </label>
                  </div>
                </div>

                {/* SELECT SITE */}
                <div>
                  <div className="ax-float ax-float--select">
                    <select
                      id="jk-srt-site"
                      className="ax-select ax-float__input"
                      value={siteId}
                      onChange={(e) => handleSelectSite(e.target.value)}
                    >
                      <option value="">
                        {loadingMeta ? 'Loading sites…' : `Select Installed Site (${filteredSites.length})`}
                      </option>
                      {filteredSites.map((s) => {
                        const val = s.id || s.siteId;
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
                </div>

                {selectedSite && (
                  <div className="bh-span2 bh-site-banner">
                    {[
                      ['Site ID', selectedSite.siteId || selectedSite.id],
                      ['Department', selectedSite.department],
                      ['District / Region', [selectedSite.district, selectedSite.region].filter(Boolean).join(' / ')],
                      ['Assigned DLE', selectedSite.assignedUserName || 'Unassigned'],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <div style={{ fontSize: 'var(--ax-text-2xs)', textTransform: 'uppercase', color: 'var(--ax-text-subtle)', fontWeight: 600 }}>
                          {k}
                        </div>
                        <div style={{ fontSize: 'var(--ax-text-sm)', fontWeight: 600, color: 'var(--ax-text-strong)', marginTop: 2 }}>
                          {v || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* SITE DETAILS */}
                <div>
                  <div className="ax-float">
                    <input
                      id="jk-site-name"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-site-name">
                      Site / Building Name *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-department"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-department">
                      Department / Institution
                    </label>
                  </div>
                </div>

                <div>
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
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-district"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      required
                    />
                    <label className="ax-float__label" htmlFor="jk-district">
                      District *
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-block"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={block}
                      onChange={(e) => setBlock(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-block">
                      Block / Tehsil
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-capacity"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-capacity">
                      Installed Capacity (kW)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-contact-name"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-contact-name">
                      Contact Person Name
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-contact-mobile"
                      type="tel"
                      maxLength={10}
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={contactMobile}
                      onChange={(e) => setContactMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    />
                    <label className="ax-float__label" htmlFor="jk-contact-mobile">
                      Contact Mobile (10-digit)
                    </label>
                  </div>
                </div>

                {/* GPS */}
                <div>
                  <div className="ax-float">
                    <input
                      id="jk-lat"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-lat">
                      Latitude
                    </label>
                  </div>
                </div>

                <div className="bh-ca-row">
                  <div className="ax-float">
                    <input
                      id="jk-lng"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-lng">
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

                {/* TECHNICAL */}
                <div>
                  <div className="ax-float">
                    <input
                      id="jk-inv-make"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={inverterMake}
                      onChange={(e) => setInverterMake(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-inv-make">
                      Inverter Make / Capacity
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-inv-serial"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={inverterSerial}
                      onChange={(e) => setInverterSerial(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-inv-serial">
                      Inverter Serial No.
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-panel-make"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={panelMake}
                      onChange={(e) => setPanelMake(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-panel-make">
                      Solar Panel Make
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-panel-watt"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={panelWattage}
                      onChange={(e) => setPanelWattage(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-panel-watt">
                      Panel Wattage (Wp)
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-panel-count"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={panelCount}
                      onChange={(e) => setPanelCount(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-panel-count">
                      No. of Panels
                    </label>
                  </div>
                </div>

                <div>
                  <div className="ax-float">
                    <input
                      id="jk-meter-serial"
                      type="text"
                      className="ax-input ax-float__input"
                      placeholder=" "
                      value={meterSerial}
                      onChange={(e) => setMeterSerial(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-meter-serial">
                      Solar / Net Meter Serial No.
                    </label>
                  </div>
                </div>

                <div>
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
                </div>

                <div className="bh-span2">
                  <div className="ax-float ax-float--area">
                    <textarea
                      id="jk-address"
                      className="ax-textarea ax-float__input"
                      rows={2}
                      placeholder=" "
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-address">
                      Site Address / Landmark
                    </label>
                  </div>
                </div>

                {/* INSTALLED ITEMS CHECKLIST */}
                <div className="bh-span2 bh-item-card">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--ax-text-md)', color: 'var(--ax-text-strong)' }}>
                      Installed items
                    </div>
                    <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', marginTop: 2 }}>
                      Mark each item Yes or No. Remarks are optional.
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="jk-installed-table">
                      <thead>
                        <tr>
                          <th style={{ minWidth: 220 }}>Item</th>
                          <th style={{ width: 140 }}>Installed</th>
                          <th style={{ minWidth: 220 }}>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {INSTALLED_ITEMS.map((item) => {
                          const row = installedState[item.key];
                          return (
                            <tr key={item.key}>
                              <td style={{ fontWeight: 600, fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)' }}>
                                {item.label}
                              </td>
                              <td>
                                <select
                                  className="ax-select"
                                  value={row.installed}
                                  onChange={(e) =>
                                    setInstalledState((prev) => ({
                                      ...prev,
                                      [item.key]: {
                                        ...prev[item.key],
                                        installed: e.target.value as 'Yes' | 'No',
                                      },
                                    }))
                                  }
                                >
                                  <option value="Yes">Yes</option>
                                  <option value="No">No</option>
                                </select>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="ax-input"
                                  placeholder="Optional remarks"
                                  value={row.remarks}
                                  onChange={(e) =>
                                    setInstalledState((prev) => ({
                                      ...prev,
                                      [item.key]: {
                                        ...prev[item.key],
                                        remarks: e.target.value,
                                      },
                                    }))
                                  }
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* PHOTO UPLOAD DROPZONES */}
                <div className="bh-span2">
                  <div style={{ fontWeight: 700, fontSize: 'var(--ax-text-md)', color: 'var(--ax-text-strong)', marginBottom: 'var(--ax-space-3)' }}>
                    Survey Photographs
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                    {PHOTO_SLOTS.map((slot) => {
                      const current = photos[slot.key];
                      return (
                        <JkUploadDropzone
                          key={slot.key}
                          id={`jk-photo-${slot.key}`}
                          label={slot.label}
                          fieldKey={slot.key}
                          file={current?.file ?? null}
                          preview={current?.preview}
                          onSelect={(file) => handleFileChange(slot.key, file)}
                          onRemove={() => handleFileChange(slot.key, null)}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="bh-span2">
                  <div className="ax-float ax-float--area">
                    <textarea
                      id="jk-remarks"
                      className="ax-textarea ax-float__input"
                      rows={2}
                      placeholder=" "
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                    <label className="ax-float__label" htmlFor="jk-remarks">
                      Overall Survey Remarks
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
