import { useState, useRef, useEffect, useMemo, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  upOffgridAmcAdminService,
  normalizeAmcVolumeList,
  type UpOffgridAmcApplicantItem,
  type UpVendorItem,
} from '../../up-services';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../Installation/upInstallationShared';

export function UPOffgridAMCAssignSite() {
  const navigate = useNavigate();

  // Dynamic API Options
  const [vendorList, setVendorList] = useState<UpVendorItem[]>([]);
  const [volumeList, setVolumeList] = useState<string[]>([]);
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [availableApplicants, setAvailableApplicants] = useState<UpOffgridAmcApplicantItem[]>([]);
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

  // 1. Fetch vendors & volumes
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        const res = await upOffgridAmcAdminService.getAssignData();
        if (cancelled) return;
        setVendorList(res.vendors || []);
        const vols = normalizeAmcVolumeList(res.volumes, [], false);
        setVolumeList(vols);
        setVolume(vols[0] || '');
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to load Offgrid AMC assignment options.');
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

    upOffgridAmcAdminService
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

  // 3. Fetch applicants when volume & district are selected
  useEffect(() => {
    if (!volume || !district) {
      setAvailableApplicants([]);
      setSelectedApplicantIds([]);
      return;
    }

    let cancelled = false;
    setFetchingApplicants(true);
    setSelectedApplicantIds([]);
    setApplicantSearch('');
    setQuickApplicantId('');

    upOffgridAmcAdminService
      .fetchApplicants(district, volume)
      .then((list) => {
        if (!cancelled) setAvailableApplicants(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setAvailableApplicants([]);
          setErrorMsg(err?.message || 'Failed to fetch Offgrid applicants.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingApplicants(false);
      });

    return () => {
      cancelled = true;
    };
  }, [district, volume]);

  const filteredApplicants = useMemo(() => {
    const q = applicantSearch.trim().toLowerCase();
    if (!q) return availableApplicants;
    return availableApplicants.filter((app) => {
      const name = (app.beneficiary_name || '').toLowerCase();
      const phone = (app.beneficiary_contact || '').toLowerCase();
      const wo = (app.work_order_no || '').toLowerCase();
      const inv = (app.invoice_no || '').toLowerCase();
      const cap = String(app.plant_capacity || '').toLowerCase();
      const idStr = String(app.id);
      return name.includes(q) || phone.includes(q) || wo.includes(q) || inv.includes(q) || cap.includes(q) || idStr.includes(q);
    });
  }, [availableApplicants, applicantSearch]);

  const toggleApplicant = (id: number) => {
    setSelectedApplicantIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedApplicantIds.length === filteredApplicants.length && filteredApplicants.length > 0) {
      setSelectedApplicantIds([]);
    } else {
      setSelectedApplicantIds(filteredApplicants.map((a) => a.id));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const vendorId = parseInt(vendor, 10);
    const volumeInt = parseInt(volume, 10);
    const uniqueApplicantIds = Array.from(
      new Set(selectedApplicantIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))
    );

    if (!vendor || Number.isNaN(vendorId)) return setErrorMsg('Vendor Name is required.');
    if (!volume || Number.isNaN(volumeInt)) return setErrorMsg('Valid integer Volume is required.');
    if (!district) return setErrorMsg('District is required.');
    if (uniqueApplicantIds.length === 0) return setErrorMsg('Please select at least one site.');
    if (!amcDate) return setErrorMsg('AMC Date is required.');
    if (remarks.trim().length > 1000) return setErrorMsg('Remarks must not exceed 1000 characters.');
    if (file) {
      if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
        return setErrorMsg('Offgrid AMC accepts JPG, JPEG, PNG, or PDF files only.');
      }
      if (file.size > 5 * 1024 * 1024) return setErrorMsg('File size must not exceed 5 MB.');
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('vendor', String(vendorId));
      formData.append('volume', String(volumeInt));
      formData.append('district', district);
      formData.append('amc_type', amcType);
      formData.append('amc_date', amcDate);
      if (remarks.trim()) formData.append('remarks', remarks.trim());

      uniqueApplicantIds.forEach((id) => {
        formData.append('applicant_name[]', String(id));
      });

      if (file) {
        formData.append('file', file);
      }

      const res = await upOffgridAmcAdminService.storeAssign(formData);
      setSuccessMsg(res.message || `${uniqueApplicantIds.length} Offgrid site(s) assigned successfully!`);

      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        navigate('/vendor-management/up/offgrid/amc/view-assign-site');
      }, 1300);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign Offgrid AMC sites.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="UP Offgrid AMC Assign Site"
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'Offgrid AMC', href: '/vendor-management/up/offgrid/amc/view-assign-site' },
          { label: 'Assign Site' },
        ]}
        actions={
          <Link
            to="/vendor-management/up/offgrid/amc/view-assign-site"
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
                UP Offgrid AMC Assign Site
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
                  Select empaneled vendor for UP Offgrid standalone solar maintenance
                </span>
              </div>
            </div>

            <div style={{ maxWidth: 480 }}>
              <div className="ax-float">
                <select
                  id="offgrid_amc_vendor"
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
                <label htmlFor="offgrid_amc_vendor" className="ax-float__label floating">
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
                  Select project volume (1, 11, 12, 15, 4...) to load eligible districts
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="ax-float">
                <select
                  id="offgrid_amc_volume"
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
                <label htmlFor="offgrid_amc_volume" className="ax-float__label floating">
                  Volume <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              <div className="ax-float">
                <select
                  id="offgrid_amc_district"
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
                <label htmlFor="offgrid_amc_district" className="ax-float__label floating">
                  District <span style={{ color: '#ef4444' }}>*</span>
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
                    ? `Select unassigned Offgrid solar sites in ${district} (Volume ${volume})`
                    : 'Choose Volume & District above to fetch unassigned sites.'}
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
                -- Select Volume & District to Load Unassigned Offgrid Sites --
              </div>
            ) : fetchingApplicants ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, color: '#2563eb', fontSize: 13 }}>
                <span className="ax-spinner" style={{ marginRight: 8 }} />
                Fetching unassigned sites for <b>{district}</b>...
              </div>
            ) : availableApplicants.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                No unassigned sites available in <b>{district}</b> (Volume {volume}).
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
                    <option value="">-- Quick Add Site ({availableApplicants.length}) --</option>
                    {availableApplicants.map((a) => (
                      <option key={a.id} value={String(a.id)}>
                        {selectedApplicantIds.includes(a.id) ? '✓ ' : ''}
                        {a.beneficiary_name} {a.work_order_no ? `(WO: ${a.work_order_no})` : ''} — {a.id}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={applicantSearch}
                    onChange={(e) => setApplicantSearch(e.target.value)}
                    placeholder="Search by beneficiary, contact, work order, invoice..."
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
                            {app.beneficiary_name || `Site ${app.id}`}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                            <span>ID: <b>{app.id}</b></span>
                            {app.beneficiary_contact && <span>Contact: <b>{app.beneficiary_contact}</b></span>}
                            {app.work_order_no && <span>WO: <b>{app.work_order_no}</b></span>}
                            {app.invoice_no && <span>Inv: <b>{app.invoice_no}</b></span>}
                            {app.plant_capacity && <span>Cap: <b>{app.plant_capacity} HP</b></span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedApplicantIds.length > 0 && (
                  <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 500 }}>
                    ✓ {selectedApplicantIds.length} site(s) selected for assignment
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
                  id="offgrid_amc_type"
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
                <label htmlFor="offgrid_amc_type" className="ax-float__label floating">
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
                id="offgrid_amc_file"
                label="Upload File"
                accept=".jpg,.jpeg,.png,.pdf"
                helperText="JPG, JPEG, PNG or PDF (Max 5 MB)"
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
            <Link to="/vendor-management/up/offgrid/amc/view-assign-site" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading || !vendor || !volume || !district || selectedApplicantIds.length === 0 || !amcDate}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> Assigning...
                </span>
              ) : (
                `Assign (${selectedApplicantIds.length}) Offgrid Sites →`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UPOffgridAMCAssignSite;
