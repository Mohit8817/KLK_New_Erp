import { useState, useRef, useEffect, useMemo, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  upKusumBAmcAdminService,
  normalizeAmcVolumeList,
  type UpKusumBAmcApplicantItem,
  type UpVendorItem,
} from '../../up-services';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../Installation/upInstallationShared';

export function UPKusumBAMCAssignSite() {
  const navigate = useNavigate();

  // Dynamic API Options
  const [vendorList, setVendorList] = useState<UpVendorItem[]>([]);
  const [volumeList, setVolumeList] = useState<string[]>([]);
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [availableApplicants, setAvailableApplicants] = useState<UpKusumBAmcApplicantItem[]>([]);
  const [fetchingDistricts, setFetchingDistricts] = useState(false);
  const [fetchingApplicants, setFetchingApplicants] = useState(false);

  // Form State
  const [vendor, setVendor] = useState('');
  const [volume, setVolume] = useState('');
  const [district, setDistrict] = useState('');
  const [selectedApplicantIds, setSelectedApplicantIds] = useState<number[]>([]);
  const [applicantSearch, setApplicantSearch] = useState('');
  const [quickApplicantId, setQuickApplicantId] = useState('');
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

  // 1. Fetch initial assignment data (vendors & volumes)
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        const res = await upKusumBAmcAdminService.getAssignData();
        if (cancelled) return;
        setVendorList(res.vendors || []);
        const vols = normalizeAmcVolumeList(res.volumes, [], false);
        setVolumeList(vols);
        setVolume(vols[0] || '');
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to load Kusum B AMC assignment data.');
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
      setAvailableApplicants([]);
      setSelectedApplicantIds([]);
      return;
    }

    let cancelled = false;
    setFetchingDistricts(true);
    setDistrict('');
    setAvailableApplicants([]);
    setSelectedApplicantIds([]);

    upKusumBAmcAdminService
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

  // 3. Fetch applicants when district or volume changes
  useEffect(() => {
    if (!district || volume === '') {
      setAvailableApplicants([]);
      setSelectedApplicantIds([]);
      return;
    }

    let cancelled = false;
    setFetchingApplicants(true);
    setSelectedApplicantIds([]);
    setApplicantSearch('');
    setQuickApplicantId('');

    upKusumBAmcAdminService
      .fetchApplicants(district, volume)
      .then((list) => {
        if (!cancelled) setAvailableApplicants(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setAvailableApplicants([]);
          setErrorMsg(err?.message || 'Failed to fetch unassigned applicants.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingApplicants(false);
      });

    return () => {
      cancelled = true;
    };
  }, [district, volume]);

  // Filtered applicants based on search
  const filteredApplicants = useMemo(() => {
    const q = applicantSearch.trim().toLowerCase();
    if (!q) return availableApplicants;
    return availableApplicants.filter(
      (a) =>
        String(a.id).includes(q) ||
        (a.beneficiary || '').toLowerCase().includes(q) ||
        (a.father_name || '').toLowerCase().includes(q) ||
        (a.village || '').toLowerCase().includes(q) ||
        (a.contact || '').toLowerCase().includes(q)
    );
  }, [availableApplicants, applicantSearch]);

  const toggleApplicant = (id: number) => {
    setSelectedApplicantIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedApplicantIds.length === filteredApplicants.length && filteredApplicants.length > 0) {
      setSelectedApplicantIds([]);
    } else {
      setSelectedApplicantIds(filteredApplicants.map((a) => a.id));
    }
  };

  // Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!vendor) return setErrorMsg('Vendor Name is required.');
    if (volume === '') return setErrorMsg('Volume is required.');
    if (!district) return setErrorMsg('District is required.');
    if (selectedApplicantIds.length === 0) return setErrorMsg('Please select at least one site/applicant.');
    if (!amcType) return setErrorMsg('AMC Type is required.');
    if (!amcDate) return setErrorMsg('AMC Date is required.');
    if (file && file.size > 5 * 1024 * 1024) return setErrorMsg('File size must not exceed 5 MB.');

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('district', district);
      fd.append('volume', String(volume));
      fd.append('vendor', String(vendor));
      fd.append('amc_type', amcType);
      fd.append('amc_date', amcDate);
      if (remarks.trim()) fd.append('remarks', remarks.trim());
      if (file) fd.append('image', file);

      selectedApplicantIds.forEach((id) => {
        fd.append('applicant_name[]', String(id));
      });

      const res = await upKusumBAmcAdminService.storeAssign(fd);

      if (res.status !== false && res.success !== false) {
        setSuccessMsg(
          res.message || `${selectedApplicantIds.length} UP Kusum B site(s) successfully assigned for AMC!`
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          navigate('/vendor-management/up/kusumb/amc/view-assign-site');
        }, 1300);
      } else {
        setErrorMsg(res.message || 'Failed to assign Kusum B AMC sites.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign Kusum B AMC sites.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="UP Kusum B AMC Assign Site"
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Kusum B AMC', href: '/vendor-management/up/kusumb/amc/view-assign-site' },
          { label: 'Assign Site' },
        ]}
        actions={
          <Link
            to="/vendor-management/up/kusumb/amc/view-assign-site"
            className="ax-btn ax-btn--primary ax-btn--sm"
          >
            View Assigned Sites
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
                UP Kusum B AMC Assign Site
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
              <span className="pill-num">3</span> Site Name {selectedApplicantIds.length > 0 ? `(${selectedApplicantIds.length})` : ''}
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec4)}>
              <span className="pill-num">4</span> AMC Schedule, File & Remarks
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
                  Select empaneled vendor for Uttar Pradesh Kusum B solar agriculture pump AMC
                </span>
              </div>
            </div>

            <div style={{ maxWidth: 480 }}>
              <div className="ax-float">
                <select
                  id="kusumb_amc_vendor"
                  className="ax-float__input"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  disabled={loading || initialLoading}
                  required
                >
                  <option value="">-- Select Vendor --</option>
                  {vendorList.map((v) => (
                    <option key={v.id} value={String(v.id)}>
                      {v.name} {v.phone ? `(${v.phone})` : ''}
                    </option>
                  ))}
                </select>
                <label htmlFor="kusumb_amc_vendor" className="ax-float__label floating">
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
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  2. Volume & District <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Select Kusum B volume to load eligible unassigned districts
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              {/* Volume Select */}
              <div className="ax-float">
                <select
                  id="kusumb_amc_volume"
                  className="ax-float__input"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  disabled={loading || initialLoading}
                  required
                >
                  {volumeList.map((v) => (
                    <option key={v} value={v}>
                      Volume {v}
                    </option>
                  ))}
                </select>
                <label htmlFor="kusumb_amc_volume" className="ax-float__label floating">
                  Volume <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              {/* District Select */}
              <div className="ax-float">
                <select
                  id="kusumb_amc_district"
                  className="ax-float__input"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  disabled={loading || !volume || fetchingDistricts}
                  required
                >
                  <option value="">
                    {fetchingDistricts ? 'Loading districts...' : '-- Select District --'}
                  </option>
                  {districtList.map((d, idx) => (
                    <option key={idx} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <label htmlFor="kusumb_amc_district" className="ax-float__label floating">
                  District <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 3: Site Name / Applicant Name * */}
          <div ref={sec3} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  3. Site Name <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  {district
                    ? `Select unassigned Kusum B applicants in ${district} (Volume ${volume})`
                    : 'Choose Volume & District above to fetch unassigned beneficiaries.'}
                </span>
              </div>
              {district && availableApplicants.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600 }}>
                    {selectedApplicantIds.length} of {availableApplicants.length} selected
                  </span>
                  <button
                    type="button"
                    className="ax-btn ax-btn--secondary ax-btn--xs"
                    onClick={handleSelectAll}
                  >
                    {selectedApplicantIds.length === filteredApplicants.length && filteredApplicants.length > 0
                      ? 'Deselect All'
                      : 'Select All'}
                  </button>
                </div>
              )}
            </div>

            {!district ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                -- Select Volume & District to Load Unassigned Applicants --
              </div>
            ) : fetchingApplicants ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, color: '#2563eb', fontSize: 13 }}>
                <span className="ax-spinner" style={{ marginRight: 8 }} />
                Fetching unassigned applicants for <b>{district}</b>...
              </div>
            ) : availableApplicants.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                No unassigned applicants available in <b>{district}</b> (Volume {volume}).
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                  <select
                    className="ax-input ax-input--sm"
                    style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                    value={quickApplicantId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickApplicantId(val);
                      if (val) {
                        const numId = Number(val);
                        if (!selectedApplicantIds.includes(numId)) {
                          setSelectedApplicantIds((prev) => [...prev, numId]);
                        }
                      }
                    }}
                    disabled={loading}
                  >
                    <option value="">-- Quick Add Applicant ({availableApplicants.length}) --</option>
                    {availableApplicants.map((a) => (
                      <option key={a.id} value={String(a.id)}>
                        {selectedApplicantIds.includes(a.id) ? '✓ ' : ''}
                        {a.beneficiary} {a.father_name ? `(S/o ${a.father_name})` : ''} — {a.id}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={applicantSearch}
                    onChange={(e) => setApplicantSearch(e.target.value)}
                    placeholder="Search applicants by ID, beneficiary or father name..."
                    className="ax-input ax-input--sm"
                    style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                  />
                </div>

                <div className="swp-site-list">
                  {filteredApplicants.map((app) => {
                    const isChecked = selectedApplicantIds.includes(app.id);
                    return (
                      <div
                        key={app.id}
                        className={`swp-site-item ${isChecked ? 'selected' : ''}`}
                        onClick={() => toggleApplicant(app.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleApplicant(app.id)}
                          onClick={(e) => e.stopPropagation()}
                          style={{ width: 16, height: 16, marginTop: 2, cursor: 'pointer', accentColor: '#2563eb' }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {app.beneficiary}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                            <span>ID: <b>{app.id}</b></span>
                            {app.father_name && <span>S/o <b>{app.father_name}</b></span>}
                            {app.village && <span>Village: <b>{app.village}</b></span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedApplicantIds.length > 0 && (
                  <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 500 }}>
                    ✓ {selectedApplicantIds.length} beneficiary site(s) selected for AMC assignment
                  </div>
                )}
              </div>
            )}
          </div>

          <hr className="swp-section-divider" />

          {/* Section 4: AMC Type *, AMC Date *, Upload File & Remarks */}
          <div ref={sec4} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  4. AMC Schedule, File & Remarks
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Specify AMC servicing cycle, start date, attach allocation document (max 5 MB), and add remarks
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 20 }}>
              {/* AMC Type */}
              <div className="ax-float">
                <select
                  id="kusumb_amc_type"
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
                <label htmlFor="kusumb_amc_type" className="ax-float__label floating">
                  AMC Type Select <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              {/* AMC Date */}
              <FloatingInput
                label="AMC Date"
                name="amc_date"
                type="date"
                required
                value={amcDate}
                onChange={(e) => setAmcDate(e.target.value)}
                disabled={loading}
              />

              {/* Remarks */}
              <FloatingInput
                label="Remarks"
                name="remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                disabled={loading}
                placeholder="Optional assignment instructions or notes"
              />
            </div>

            <div style={{ maxWidth: 540 }}>
              <UploadDropzone
                id="kusumb_file"
                label="Upload File"
                required={false}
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
            <Link to="/vendor-management/up/kusumb/amc/view-assign-site" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading || !vendor || volume === '' || !district || selectedApplicantIds.length === 0 || !amcDate}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> Assigning...
                </span>
              ) : (
                `Assign (${selectedApplicantIds.length}) Kusum B Sites →`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UPKusumBAMCAssignSite;
