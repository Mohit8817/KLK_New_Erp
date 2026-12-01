import { useState, useRef, useEffect, useMemo, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  upPowerPackAmcAdminService,
  normalizeAmcVolumeList,
  type UpPowerPackAmcSiteItem,
  type UpVendorItem,
} from '../../up-services';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../Installation/upInstallationShared';

export function UPPowerPackAMCAssignSite() {
  const navigate = useNavigate();

  // Dynamic API Options
  const [vendorList, setVendorList] = useState<UpVendorItem[]>([]);
  const [volumeList, setVolumeList] = useState<string[]>([]);
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [availableSites, setAvailableSites] = useState<UpPowerPackAmcSiteItem[]>([]);
  const [fetchingDistricts, setFetchingDistricts] = useState(false);
  const [fetchingSites, setFetchingSites] = useState(false);

  // Form State
  const [vendor, setVendor] = useState('');
  const [volume, setVolume] = useState('');
  const [district, setDistrict] = useState('');
  const [selectedSiteIds, setSelectedSiteIds] = useState<number[]>([]);
  const [siteSearch, setSiteSearch] = useState('');
  const [quickSiteId, setQuickSiteId] = useState('');
  const [amcType, setAmcType] = useState('1');
  const [amcDate, setAmcDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | undefined>(undefined);
  const [remarks, setRemarks] = useState('');

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Section refs for smooth navigation pills
  const sec1 = useRef<HTMLDivElement>(null);
  const sec2 = useRef<HTMLDivElement>(null);
  const sec3 = useRef<HTMLDivElement>(null);
  const sec4 = useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 1. Fetch vendors & volumes
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        const res = await upPowerPackAmcAdminService.getAssignData();
        if (cancelled) return;
        setVendorList(res.vendors || []);
        const vols = normalizeAmcVolumeList(res.volumes, [], false);
        setVolumeList(vols);
        setVolume(vols[0] || '');
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to load Power Pack AMC options.');
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Fetch districts when volume changes
  useEffect(() => {
    if (!/^\d+$/.test(volume.trim())) {
      setDistrictList([]);
      setDistrict('');
      setAvailableSites([]);
      setSelectedSiteIds([]);
      return;
    }

    let cancelled = false;
    setFetchingDistricts(true);
    setDistrict('');
    setAvailableSites([]);
    setSelectedSiteIds([]);

    upPowerPackAmcAdminService
      .getDistrictsByVolume(volume)
      .then((list) => {
        if (!cancelled) setDistrictList(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setDistrictList([]);
          setErrorMsg(err?.message || 'Failed to fetch districts for selected volume.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingDistricts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [volume]);

  // 3. Fetch sites when volume & district are selected
  useEffect(() => {
    if (!volume || !district) {
      setAvailableSites([]);
      setSelectedSiteIds([]);
      return;
    }

    let cancelled = false;
    setFetchingSites(true);
    setSelectedSiteIds([]);
    setSiteSearch('');
    setQuickSiteId('');

    upPowerPackAmcAdminService
      .fetchSites(district, volume)
      .then((list) => {
        if (!cancelled) setAvailableSites(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setAvailableSites([]);
          setErrorMsg(err?.message || 'Failed to fetch Power Pack sites.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingSites(false);
      });

    return () => {
      cancelled = true;
    };
  }, [district, volume]);

  const filteredSites = useMemo(() => {
    const q = siteSearch.trim().toLowerCase();
    if (!q) return availableSites;
    return availableSites.filter((s) => {
      const name = (s.site_name || s.applicant_name || s.beneficiary_name || '').toLowerCase();
      const phone = (s.contact || s.phone || '').toLowerCase();
      const wo = (s.work_order_no || '').toLowerCase();
      const cap = String(s.plant_capacity || s.capacity || '').toLowerCase();
      const idStr = String(s.id);
      return name.includes(q) || phone.includes(q) || wo.includes(q) || cap.includes(q) || idStr.includes(q);
    });
  }, [availableSites, siteSearch]);

  const toggleSite = (id: number) => {
    setSelectedSiteIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedSiteIds.length === filteredSites.length && filteredSites.length > 0) {
      setSelectedSiteIds([]);
    } else {
      setSelectedSiteIds(filteredSites.map((s) => s.id));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!vendor) return setErrorMsg('Vendor Name is required.');
    if (!volume) return setErrorMsg('Volume is required.');
    if (!district) return setErrorMsg('District is required.');
    if (selectedSiteIds.length === 0) return setErrorMsg('Please select at least one site.');
    if (!amcDate) return setErrorMsg('AMC Date is required.');
    if (file && file.size > 5 * 1024 * 1024) return setErrorMsg('File size must not exceed 5 MB.');

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('vendor', vendor);
      formData.append('volume', volume);
      formData.append('district', district);
      formData.append('amc_type', amcType);
      formData.append('amc_date', amcDate);
      if (remarks.trim()) formData.append('remarks', remarks.trim());

      selectedSiteIds.forEach((id) => {
        formData.append('site_name[]', String(id));
        formData.append('applicant_name[]', String(id));
      });

      if (file) {
        formData.append('file', file);
      }

      const res = await upPowerPackAmcAdminService.storeAssign(formData);
      setSuccessMsg(res.message || `${selectedSiteIds.length} Power Pack site(s) assigned successfully!`);

      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        navigate('/vendor-management/up/powerpack/amc/view-assign-site');
      }, 1300);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign Power Pack AMC sites.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="UP Power Pack AMC Assign Site"
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Power Pack AMC', href: '/vendor-management/up/powerpack/amc/view-assign-site' },
          { label: 'Assign Site' },
        ]}
        actions={
          <Link
            to="/vendor-management/up/powerpack/amc/view-assign-site"
            className="ax-btn ax-btn--primary ax-btn--sm"
          >
            View Assign Site
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}>
                UP Power Pack AMC Assign Site
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                The field labels marked with * are required input fields.
              </p>
            </div>
            {initialLoading && (
              <span style={{ fontSize: 12, color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" /> Loading master data...
              </span>
            )}
          </div>

          <div className="swp-section-pills">
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec1)}>
              <span className="pill-num">1</span> Vendor Name
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec2)}>
              <span className="pill-num">2</span> Volume & District
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec3)}>
              <span className="pill-num">3</span> Site Name {selectedSiteIds.length > 0 ? `(${selectedSiteIds.length})` : ''}
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec4)}>
              <span className="pill-num">4</span> AMC Date, File & Remarks
            </button>
          </div>
        </div>

        <div className="ax-card__body">
          {/* Section 1: Vendor Name * */}
          <div ref={sec1} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  1. Vendor Name <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Select empaneled vendor for UP Solar Power Pack battery & inverter maintenance
                </span>
              </div>
            </div>

            <div style={{ maxWidth: 480 }}>
              <div className="ax-float">
                <select
                  id="powerpack_amc_vendor"
                  className="ax-float__input"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  disabled={loading || initialLoading}
                  required
                >
                  <option value="">-- Select Vendor --</option>
                  {vendorList.map((v) => (
                    <option key={v.id} value={String(v.id)}>
                      {v.name || `Vendor ${v.id}`}
                    </option>
                  ))}
                </select>
                <label htmlFor="powerpack_amc_vendor" className="ax-float__label floating">
                  Vendor Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 2: Volume & District */}
          <div ref={sec2} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>2. Volume & District</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Select project volume (17, 2, 6, 9...) to load eligible districts
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="ax-float">
                <select
                  id="powerpack_amc_volume"
                  className="ax-float__input"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  disabled={loading || initialLoading}
                  required
                >
                  <option value="">-- Select Volume --</option>
                  {volumeList.map((vol) => (
                    <option key={vol} value={vol}>
                      Volume {vol}
                    </option>
                  ))}
                </select>
                <label htmlFor="powerpack_amc_volume" className="ax-float__label floating">
                  Volume Select <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              <div className="ax-float">
                <select
                  id="powerpack_amc_district"
                  className="ax-float__input"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  disabled={loading || !volume || fetchingDistricts}
                  required
                >
                  <option value="">
                    {fetchingDistricts ? 'Loading districts...' : '-- Select District --'}
                  </option>
                  {districtList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <label htmlFor="powerpack_amc_district" className="ax-float__label floating">
                  District Select <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 3: Site Name * */}
          <div ref={sec3} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  3. Site Name <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  {district
                    ? `Select unassigned Power Pack sites in ${district} (Volume ${volume})`
                    : 'Choose Volume & District above to fetch unassigned sites.'}
                </span>
              </div>
              {district && availableSites.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600 }}>
                    {selectedSiteIds.length} of {availableSites.length} selected
                  </span>
                  <button
                    type="button"
                    className="ax-btn ax-btn--secondary ax-btn--xs"
                    onClick={handleSelectAll}
                  >
                    {selectedSiteIds.length === filteredSites.length && filteredSites.length > 0
                      ? 'Deselect All'
                      : 'Select All'}
                  </button>
                </div>
              )}
            </div>

            {!district ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                -- Select Volume & District to Load Unassigned Power Pack Sites --
              </div>
            ) : fetchingSites ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, color: '#2563eb', fontSize: 13 }}>
                <span className="ax-spinner" style={{ marginRight: 8 }} />
                Fetching unassigned sites for <b>{district}</b>...
              </div>
            ) : availableSites.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                No unassigned sites available in <b>{district}</b> (Volume {volume}).
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  <select
                    className="ax-input ax-input--sm"
                    style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                    value={quickSiteId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickSiteId(val);
                      if (val) {
                        const numId = Number(val);
                        if (!selectedSiteIds.includes(numId)) {
                          setSelectedSiteIds((prev) => [...prev, numId]);
                        }
                      }
                    }}
                    disabled={loading}
                  >
                    <option value="">-- Quick Add Site ({availableSites.length}) --</option>
                    {availableSites.map((s) => (
                      <option key={s.id} value={String(s.id)}>
                        {selectedSiteIds.includes(s.id) ? '✓ ' : ''}
                        {s.site_name || s.applicant_name || s.beneficiary_name} — {s.id}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={siteSearch}
                    onChange={(e) => setSiteSearch(e.target.value)}
                    placeholder="Search by site name, beneficiary, contact..."
                    className="ax-input ax-input--sm"
                    style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                  />
                </div>

                <div className="swp-site-list">
                  {filteredSites.map((s) => {
                    const isChecked = selectedSiteIds.includes(s.id);
                    return (
                      <div
                        key={s.id}
                        className={`swp-site-item ${isChecked ? 'selected' : ''}`}
                        onClick={() => toggleSite(s.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSite(s.id)}
                          onClick={(e) => e.stopPropagation()}
                          style={{ width: 16, height: 16, marginTop: 2, cursor: 'pointer', accentColor: '#2563eb' }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {s.site_name || s.applicant_name || s.beneficiary_name || `Site ${s.id}`}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                            <span>ID: <b>{s.id}</b></span>
                            {(s.contact || s.phone) && <span>Contact: <b>{s.contact || s.phone}</b></span>}
                            {s.work_order_no && <span>WO: <b>{s.work_order_no}</b></span>}
                            {(s.plant_capacity || s.capacity) && <span>Cap: <b>{s.plant_capacity || s.capacity} kW</b></span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedSiteIds.length > 0 && (
                  <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 500 }}>
                    ✓ {selectedSiteIds.length} site(s) selected for assignment
                  </div>
                )}
              </div>
            )}
          </div>

          <hr className="swp-section-divider" />

          {/* Section 4: AMC Type, AMC Date, File & Remarks */}
          <div ref={sec4} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>4. AMC Date, File & Remarks</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Set AMC contract date, frequency type, attach contract document (PDF/JPG/PNG, max 5 MB), and add remarks
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div className="ax-float">
                <select
                  id="pp_amc_type"
                  className="ax-float__input"
                  value={amcType}
                  onChange={(e) => setAmcType(e.target.value)}
                  disabled={loading}
                  required
                >
                  <option value="1">Monthly</option>
                  <option value="3">Quarterly</option>
                  <option value="12">Yearly</option>
                </select>
                <label htmlFor="pp_amc_type" className="ax-float__label floating">
                  AMC Type Select <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              <FloatingInput
                label="AMC Date *"
                name="amc_date"
                type="date"
                required
                value={amcDate}
                onChange={(e) => setAmcDate(e.target.value)}
                disabled={loading}
              />

              <FloatingInput
                label="Remarks"
                name="remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                disabled={loading}
                placeholder="Optional AMC allocation remarks or notes"
              />
            </div>

            <div style={{ maxWidth: 540 }}>
              <UploadDropzone
                id="pp_amc_file"
                label="Upload File"
                accept=".pdf,.jpg,.jpeg,.png"
                helperText="PDF, JPG, JPEG or PNG (Max 5 MB)"
                disabled={loading}
                file={file}
                preview={filePreview}
                onSelect={(selected) => {
                  setFile(selected);
                  if (selected.type.startsWith('image/')) {
                    setFilePreview(URL.createObjectURL(selected));
                  } else {
                    setFilePreview(undefined);
                  }
                }}
                onRemove={() => {
                  setFile(null);
                  if (filePreview) {
                    URL.revokeObjectURL(filePreview);
                    setFilePreview(undefined);
                  }
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <Link to="/vendor-management/up/powerpack/amc/view-assign-site" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading || !vendor || !volume || !district || selectedSiteIds.length === 0 || !amcDate}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> Assigning...
                </span>
              ) : (
                `Assign (${selectedSiteIds.length}) Power Pack Sites →`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UPPowerPackAMCAssignSite;
