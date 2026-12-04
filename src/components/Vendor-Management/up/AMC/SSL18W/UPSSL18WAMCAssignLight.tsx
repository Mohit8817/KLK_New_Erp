import { useState, useRef, useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  upSsl18wAmcAdminService,
  type UpVendorItem,
} from '../../up-services';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../Installation/upInstallationShared';

export function UPSSL18WAMCAssignLight() {
  const navigate = useNavigate();

  // Dynamic API Options
  const [vendorList, setVendorList] = useState<UpVendorItem[]>([]);
  const [volumeList, setVolumeList] = useState<string[]>([]);
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [blockList, setBlockList] = useState<string[]>([]);
  const [villageList, setVillageList] = useState<string[]>([]);
  const [fetchingDistricts, setFetchingDistricts] = useState(false);
  const [fetchingBlocks, setFetchingBlocks] = useState(false);
  const [fetchingVillages, setFetchingVillages] = useState(false);

  // Form State
  const [vendor, setVendor] = useState('');
  const [volume, setVolume] = useState('');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [selectedVillages, setSelectedVillages] = useState<string[]>([]);
  const [manualVillage, setManualVillage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | undefined>(undefined);
  const [amcType, setAmcType] = useState('1');
  const [amcDate, setAmcDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');

  // Section refs for smooth navigation pills
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
        const res = await upSsl18wAmcAdminService.getAssignData();
        if (cancelled) return;
        setVendorList(res.vendors || []);
        const rawVols = Array.isArray(res.volumes) ? res.volumes : [];
        const vols = rawVols
          .map((v: any) => (typeof v === 'object' && v !== null ? String(v.volume ?? '') : String(v ?? '')))
          .map((s) => s.trim())
          .filter((s) => Boolean(s) && s.toLowerCase() !== 'all');
        setVolumeList(vols);
        setVolume(vols[0] || '');
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to load SSL 18W AMC assignment data.');
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Fetch districts
  useEffect(() => {
    if (!volume || volume.toLowerCase() === 'all') {
      setDistrictList([]);
      setDistrict('');
      setBlockList([]);
      setBlock('');
      setVillageList([]);
      setSelectedVillages([]);
      setManualVillage('');
      return;
    }

    let cancelled = false;
    setFetchingDistricts(true);
    setDistrict('');
    setBlock('');
    setSelectedVillages([]);
    setManualVillage('');

    upSsl18wAmcAdminService
      .getDistricts(volume)
      .then((list) => {
        if (!cancelled) setDistrictList(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setDistrictList([]);
          setErrorMsg(err?.message || 'Failed to fetch districts.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingDistricts(false);
      });

    return () => {
      cancelled = true;
    };
  }, [volume]);

  // 3. Fetch blocks when district changes
  useEffect(() => {
    if (!district || !volume) {
      setBlockList([]);
      setBlock('');
      setVillageList([]);
      setSelectedVillages([]);
      setManualVillage('');
      return;
    }

    let cancelled = false;
    setFetchingBlocks(true);
    setBlock('');
    setVillageList([]);
    setSelectedVillages([]);
    setManualVillage('');

    upSsl18wAmcAdminService
      .getBlocks(district, volume)
      .then((list) => {
        if (!cancelled) setBlockList(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setBlockList([]);
          setErrorMsg(err?.message || 'Failed to fetch blocks for selected district.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingBlocks(false);
      });

    return () => {
      cancelled = true;
    };
  }, [district, volume]);

  // 4. Fetch villages when block changes
  useEffect(() => {
    if (!block || !volume) {
      setVillageList([]);
      setSelectedVillages([]);
      setManualVillage('');
      return;
    }

    let cancelled = false;
    setFetchingVillages(true);
    setSelectedVillages([]);
    setManualVillage('');

    upSsl18wAmcAdminService
      .getVillages(block, district, volume)
      .then((list) => {
        if (!cancelled) setVillageList(list || []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setVillageList([]);
          setErrorMsg(err?.message || 'Failed to fetch villages for selected block.');
        }
      })
      .finally(() => {
        if (!cancelled) setFetchingVillages(false);
      });

    return () => {
      cancelled = true;
    };
  }, [block, district, volume]);

  const effectiveVillages =
    villageList.length > 0
      ? selectedVillages
      : manualVillage
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!vendor) return setErrorMsg('Vendor Name is required.');
    if (!volume) return setErrorMsg('Volume is required.');
    if (!district) return setErrorMsg('District is required.');
    if (!block) return setErrorMsg('Block is required.');
    if (effectiveVillages.length === 0) return setErrorMsg('Please select or enter at least one Village.');
    if (!file) return setErrorMsg('Work Order File is required.');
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
      formData.append('block', block);
      effectiveVillages.forEach((v) => {
        formData.append('village[]', v);
      });
      formData.append('file', file);
      formData.append('amc_type', amcType);
      formData.append('amc_date', amcDate);
      if (remarks.trim()) formData.append('remarks', remarks.trim());

      const res = await upSsl18wAmcAdminService.storeAssign(formData);
      setSuccessMsg(res.message || 'UP SSL 18W AMC sites assigned successfully!');

      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        navigate('/vendor-management/up/ssl18w/amc/view-assign-light');
      }, 1300);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign SSL 18W AMC sites.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="Assign UP SSL 18w AMC Sites"
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Uttar Pradesh', href: '/vendor-management/up' },
          { label: 'SSL 18W AMC', href: '/vendor-management/up/ssl18w/amc/view-assign-light' },
          { label: 'Assign Light' },
        ]}
        actions={
          <Link
            to="/vendor-management/up/ssl18w/amc/view-assign-light"
            className="ax-btn ax-btn--primary ax-btn--sm"
          >
            View Assign Light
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
                Add Assign UP SSL 18w AMC Data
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
              <span className="pill-num">3</span> Block & Village
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec4)}>
              <span className="pill-num">4</span> Work Order File & AMC Parameters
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
                  Select empaneled vendor for UP 18W Solar Street Light AMC contracts
                </span>
              </div>
            </div>

            <div style={{ maxWidth: 480 }}>
              <div className="ax-float">
                <select
                  id="ssl18w_amc_vendor"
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
                <label htmlFor="ssl18w_amc_vendor" className="ax-float__label floating">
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
                  Select project volume (All, 1, 3, 10, 2, 7...) and target district
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="ax-float">
                <select
                  id="ssl18w_amc_volume"
                  className="ax-float__input"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  disabled={loading || initialLoading}
                  required
                >
                  <option value="">-- Select Volume --</option>
                  {volumeList.map((vol) => (
                    <option key={vol} value={vol}>
                      {vol}
                    </option>
                  ))}
                </select>
                <label htmlFor="ssl18w_amc_volume" className="ax-float__label floating">
                  Volume <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              <div className="ax-float">
                <select
                  id="ssl18w_amc_district"
                  className="ax-float__input"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  disabled={loading || fetchingDistricts}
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
                <label htmlFor="ssl18w_amc_district" className="ax-float__label floating">
                  District <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 3: Block & Village */}
          <div ref={sec3} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  3. Block & Village <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Specify the developmental block and village for the 18W light installation site
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="ax-float">
                <select
                  id="ssl18w_amc_block"
                  className="ax-float__input"
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  disabled={loading || !district || fetchingBlocks}
                  required
                >
                  <option value="">
                    {fetchingBlocks ? 'Loading blocks...' : '-- Select Block --'}
                  </option>
                  {blockList.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <label htmlFor="ssl18w_amc_block" className="ax-float__label floating">
                  Block <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              {villageList.length > 0 ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
                      Village(s) <span style={{ color: '#ef4444' }}>*</span> ({selectedVillages.length} selected)
                    </span>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--xs"
                      onClick={() =>
                        setSelectedVillages((prev) =>
                          prev.length === villageList.length ? [] : [...villageList]
                        )
                      }
                      style={{ fontSize: 11, fontWeight: 600, color: '#2563eb', padding: '2px 6px' }}
                    >
                      {selectedVillages.length === villageList.length ? 'Clear All' : 'Select All'}
                    </button>
                  </div>
                  <div
                    style={{
                      maxHeight: 150,
                      overflowY: 'auto',
                      border: '1px solid #cbd5e1',
                      borderRadius: 8,
                      padding: 8,
                      background: '#ffffff',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                      gap: 6,
                    }}
                  >
                    {fetchingVillages ? (
                      <span style={{ fontSize: 12, color: '#64748b' }}>Loading villages...</span>
                    ) : (
                      villageList.map((v) => {
                        const checked = selectedVillages.includes(v);
                        return (
                          <label
                            key={v}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              fontSize: 12,
                              padding: '4px 6px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              background: checked ? '#eff6ff' : 'transparent',
                              border: checked ? '1px solid #bfdbfe' : '1px solid transparent',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={loading}
                              onChange={() =>
                                setSelectedVillages((prev) =>
                                  prev.includes(v) ? prev.filter((item) => item !== v) : [...prev, v]
                                )
                              }
                            />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={v}>
                              {v}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <FloatingInput
                  label="Village(s) *"
                  name="village"
                  value={manualVillage}
                  onChange={(e) => setManualVillage(e.target.value)}
                  disabled={loading}
                  required
                  placeholder="Enter village name(s), comma-separated"
                />
              )}
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 4: File *, AMC Date, Type & Remarks */}
          <div ref={sec4} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  4. File & AMC Parameters <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Attach contract / work order file (PDF/JPG/PNG, max 5 MB), set AMC date and frequency
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div className="ax-float">
                <select
                  id="ssl18w_amc_type"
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
                <label htmlFor="ssl18w_amc_type" className="ax-float__label floating">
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
                placeholder="Optional 18W SSL maintenance instructions"
              />
            </div>

            <div style={{ maxWidth: 540 }}>
              <UploadDropzone
                id="ssl18w_amc_file"
                label="Work Order File *"
                required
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
            <Link to="/vendor-management/up/ssl18w/amc/view-assign-light" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading || !vendor || !volume || !district || !block || effectiveVillages.length === 0 || !file || !amcDate}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> Assigning...
                </span>
              ) : (
                'Assign SSL 18W AMC Sites →'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UPSSL18WAMCAssignLight;
