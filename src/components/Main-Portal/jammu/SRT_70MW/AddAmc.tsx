import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  FloatingInput,
  StatusFeedbackBanners,
  UploadDropzone,
} from '../../shared/mainPortalUi';
import { FORM_EXTRA_CSS } from '../../shared/MainPortalFormTemplate';
import { mainPortalService } from '../../shared/mainPortalService';
import { JAMMU_MAIN_APIS } from '../../Main_Portal_APIS';

export default function AddAmc() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const amcRecordId = searchParams.get('amcId') || '';
  const isEditing = Boolean(amcRecordId);

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [siteInfo, setSiteInfo] = useState({
    state: 'jammu',
    district: '',
    dept_name: '',
    site_name: '',
    location: '',
    firm_name: '',
    ca_no: '',
    sanction_load: '',
    plant_sc: '',
    wo_no: '',
    phase: '',
    vendor: '',
  });

  const [availableAmcs, setAvailableAmcs] = useState<number[]>([1, 2, 3, 4, 5]);
  const [amc, setAmc] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryContact, setBeneficiaryContact] = useState('');
  const [amcLatitude, setAmcLatitude] = useState('');
  const [amcLongitude, setAmcLongitude] = useState('');
  const [amcRemark, setAmcRemark] = useState('');
  const [doc1File, setDoc1File] = useState<File | null>(null);
  const [doc2File, setDoc2File] = useState<File | null>(null);
  const [existingDoc1, setExistingDoc1] = useState('');
  const [existingDoc2, setExistingDoc2] = useState('');
  const [resolvedSiteId, setResolvedSiteId] = useState(siteId);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const targetId = isEditing ? amcRecordId : siteId;
    if (!targetId) {
      setErrorMsg(isEditing ? 'AMC record ID is missing.' : 'Site ID is missing.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        if (isEditing) {
          const editRes = (await mainPortalService.fetchRecord(
            JAMMU_MAIN_APIS.SRT_70MW.AMC.actions!.amcEdit(amcRecordId)
          )) as Record<string, any> | null;

          if (!active || !editRes) return;

          const rec = (editRes.amcsrt || editRes.record || editRes) as Record<string, any>;
          const sId = String(rec.site_id ?? siteId ?? '');
          if (sId) setResolvedSiteId(sId);

          setAmc(String(rec.amc ?? ''));
          setBeneficiaryName(String(rec.amc_beneficiary_name ?? rec.beneficiary_name ?? ''));
          setBeneficiaryContact(String(rec.amc_beneficiary_contact ?? rec.beneficiary_contact ?? ''));
          setAmcLatitude(String(rec.amc_latitude ?? rec.latitude ?? ''));
          setAmcLongitude(String(rec.amc_longitude ?? rec.longitude ?? ''));
          setAmcRemark(String(rec.amc_remark ?? rec.remarks ?? ''));
          if (rec.amc_doc1) setExistingDoc1(String(rec.amc_doc1).split('/').pop() || String(rec.amc_doc1));
          if (rec.amc_doc2) setExistingDoc2(String(rec.amc_doc2).split('/').pop() || String(rec.amc_doc2));

          if (sId) {
            const viewRes = (await mainPortalService
              .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.AMC.actions!.amcDetails(sId))
              .catch(() => null)) as Record<string, any> | null;
            const srt = (viewRes?.srt || rec) as Record<string, any>;
            if (active && srt) {
              setSiteInfo({
                state: String(srt.state || 'jammu'),
                district: String(srt.district ?? ''),
                dept_name: String(srt.dept_name ?? ''),
                site_name: String(srt.site_name ?? ''),
                location: String(srt.location ?? ''),
                firm_name: String(srt.firm_name ?? ''),
                ca_no: String(srt.ca_no ?? ''),
                sanction_load: String(srt.sanction_load ?? ''),
                plant_sc: String(srt.plant_sc ?? ''),
                wo_no: String(srt.wo_no ?? ''),
                phase: String(srt.phase ?? ''),
                vendor: String(srt.vendor_name ?? srt.vendor ?? srt.inst_vendor ?? ''),
              });
            }
          }
        } else {
          const createRes = (await mainPortalService.fetchRecord(
            JAMMU_MAIN_APIS.SRT_70MW.AMC.actions!.amcCreate(siteId)
          )) as Record<string, any> | null;

          if (!active || !createRes) return;

          const srt = (createRes.srt || {}) as Record<string, any>;
          setSiteInfo({
            state: String(srt.state || 'jammu'),
            district: String(srt.district ?? ''),
            dept_name: String(srt.dept_name ?? ''),
            site_name: String(srt.site_name ?? ''),
            location: String(srt.location ?? ''),
            firm_name: String(srt.firm_name ?? ''),
            ca_no: String(srt.ca_no ?? ''),
            sanction_load: String(srt.sanction_load ?? ''),
            plant_sc: String(srt.plant_sc ?? ''),
            wo_no: String(srt.wo_no ?? ''),
            phase: String(srt.phase ?? ''),
            vendor: String(srt.vendor_name ?? srt.vendor ?? srt.inst_vendor ?? ''),
          });

          if (Array.isArray(createRes.availableAmcs) && createRes.availableAmcs.length > 0) {
            setAvailableAmcs(createRes.availableAmcs.map((n: any) => Number(n)).filter((n: number) => n >= 1 && n <= 5));
          } else if (Array.isArray(createRes.amcs)) {
            const done = new Set(createRes.amcs.map((n: any) => Number(n)));
            const rem = [1, 2, 3, 4, 5].filter((n) => !done.has(n));
            setAvailableAmcs(rem.length > 0 ? rem : [1, 2, 3, 4, 5]);
          }
        }
      } catch (err: any) {
        if (active) setErrorMsg(err?.message || 'Failed to load AMC form details.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [amcRecordId, isEditing, siteId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!amc) {
      setErrorMsg('Please select SRT AMC.');
      return;
    }
    if (!beneficiaryName.trim()) {
      setErrorMsg('Beneficiary Name is required.');
      return;
    }
    if (!beneficiaryContact.trim()) {
      setErrorMsg('Beneficiary Contact is required.');
      return;
    }
    if (!amcLatitude.trim() || !amcLongitude.trim()) {
      setErrorMsg('Amc Latitude and Amc Longitude are required.');
      return;
    }
    if (!amcRemark.trim()) {
      setErrorMsg('Remarks is required.');
      return;
    }
    if (!isEditing && !doc1File) {
      setErrorMsg('Document 1 is required.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('id', isEditing ? amcRecordId : siteId);
      fd.append('amc', amc);
      fd.append('amc_beneficiary_name', beneficiaryName.trim());
      fd.append('amc_beneficiary_contact', beneficiaryContact.trim());
      fd.append('amc_latitude', amcLatitude.trim());
      fd.append('amc_longitude', amcLongitude.trim());
      fd.append('amc_remark', amcRemark.trim());
      if (doc1File) fd.append('amc_doc1', doc1File);
      if (doc2File) fd.append('amc_doc2', doc2File);

      const endpoint = isEditing
        ? JAMMU_MAIN_APIS.SRT_70MW.AMC.update!
        : JAMMU_MAIN_APIS.SRT_70MW.AMC.create!;

      const res = await mainPortalService.submitForm(endpoint, fd, 'POST');
      setSuccessMsg(res?.message || (isEditing ? 'Updated AMC successfully.' : 'AMC Completed successfully.'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const backSiteId = resolvedSiteId || siteId;
      setTimeout(() => {
        navigate(
          backSiteId
            ? `/main-portal/jammu/srt-70mw/view-amc?id=${encodeURIComponent(backSiteId)}`
            : '/main-portal/jammu/srt-70mw/view'
        );
      }, 900);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save AMC details.');
    } finally {
      setSubmitting(false);
    }
  };

  const viewBackRoute = resolvedSiteId
    ? `/main-portal/jammu/srt-70mw/view-amc?id=${encodeURIComponent(resolvedSiteId)}`
    : '/main-portal/jammu/srt-70mw/view';

  return (
    <div className="ax-page swp-inst-form">
      <style>{FORM_EXTRA_CSS}</style>

      <PageHead
        title={isEditing ? 'Edit Jammu SRT-70MW AMC' : 'Jammu SRT-70MW AMC'}
        subtitle="Jammu SRT AMC Information"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jammu', href: '/state/jammu' },
          { label: 'Jammu SRT 70MW', href: '/main-portal/jammu/srt-70mw/view' },
          { label: isEditing ? 'Edit AMC' : 'Jammu SRT-70MW AMC' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Link to={viewBackRoute} className="ax-btn ax-btn--primary ax-btn--sm">
              View AMC Data
            </Link>
            <Link to="/main-portal/jammu/srt-70mw/view" className="ax-btn ax-btn--secondary ax-btn--sm">
              ← Back to View Data
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        successMsg={successMsg}
        errorMsg={errorMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} noValidate className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2
                className="ax-card__title"
                style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}
              >
                {isEditing ? 'Edit Jammu SRT-70MW AMC' : 'Jammu SRT-70MW AMC'}
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                The field labels marked with * are required input fields.
              </p>
            </div>
            {loading ? (
              <span style={{ fontSize: 12, color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" /> Loading AMC details...
              </span>
            ) : (
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: '#eff6ff',
                  color: '#2563eb',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                Jammu • AMC Details
              </span>
            )}
          </div>

          <div className="swp-section-pills">
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo('information')}>
              <span className="pill-num">1</span> Information
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo('fill-form')}>
              <span className="pill-num">2</span> Fill this Form
            </button>
          </div>
        </div>

        <div className="ax-card__body" style={{ opacity: loading ? 0.65 : 1 }}>
          <div
            ref={(el) => {
              sectionRefs.current['information'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>1. Information</h3>
              </div>
            </div>
            <div className="mp-form-grid mp-form-grid--3">
              <FloatingInput id="jm-amc-state" label="State" value={siteInfo.state} readOnly disabled />
              <FloatingInput id="jm-amc-district" label="District" value={siteInfo.district} readOnly disabled />
              <FloatingInput id="jm-amc-dept" label="Department Name" value={siteInfo.dept_name} readOnly disabled />
              <FloatingInput id="jm-amc-site" label="Site Name" value={siteInfo.site_name} readOnly disabled />
              <FloatingInput id="jm-amc-location" label="Location" value={siteInfo.location} readOnly disabled />
              <FloatingInput id="jm-amc-firm" label="Firm Name" value={siteInfo.firm_name} readOnly disabled />
              <FloatingInput id="jm-amc-ca" label="CA No." value={siteInfo.ca_no} readOnly disabled />
              <FloatingInput id="jm-amc-load" label="Sanction Load" value={siteInfo.sanction_load} readOnly disabled />
              <FloatingInput id="jm-amc-plant-sc" label="Plant SC" value={siteInfo.plant_sc} readOnly disabled />
              <FloatingInput id="jm-amc-wo" label="WO No." value={siteInfo.wo_no} readOnly disabled />
              <FloatingInput id="jm-amc-phase" label="Phase" value={siteInfo.phase} readOnly disabled />
              <FloatingInput id="jm-amc-vendor" label="Vendor" value={siteInfo.vendor} readOnly disabled />
            </div>
          </div>

          <hr className="swp-section-divider" />

          <div
            ref={(el) => {
              sectionRefs.current['fill-form'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  2. Fill this Form <span style={{ color: '#ef4444' }}>*</span>
                </h3>
              </div>
            </div>

            <div className="mp-form-grid mp-form-grid--3">
              <div className="ax-float ax-float--select">
                <select
                  id="jm-amc-select"
                  className="ax-float__input ax-float__select"
                  required
                  value={amc}
                  onChange={(e) => setAmc(e.target.value)}
                >
                  <option value="">Selected AMC</option>
                  {(isEditing ? [1, 2, 3, 4, 5] : availableAmcs).map((num) => (
                    <option key={num} value={String(num)}>
                      {num}
                    </option>
                  ))}
                </select>
                <label htmlFor="jm-amc-select" className={`ax-float__label ${amc ? 'has-val' : ''}`}>
                  SRT AMC *
                </label>
              </div>

              <FloatingInput
                id="jm-amc-ben-name"
                label="Beneficiary Name"
                required
                placeholder="Enter Beneficiary Name"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
              />

              <FloatingInput
                id="jm-amc-ben-contact"
                label="Beneficiary Contact"
                type="tel"
                required
                placeholder="Enter Beneficiary Contact"
                value={beneficiaryContact}
                onChange={(e) => setBeneficiaryContact(e.target.value)}
              />

              <FloatingInput
                id="jm-amc-lat"
                label="Amc Latitude"
                required
                placeholder="Enter Amc Latitude"
                value={amcLatitude}
                onChange={(e) => setAmcLatitude(e.target.value)}
              />

              <FloatingInput
                id="jm-amc-lng"
                label="Amc Longitude"
                required
                placeholder="Enter Amc Longitude"
                value={amcLongitude}
                onChange={(e) => setAmcLongitude(e.target.value)}
              />

              <div className="swp-field-span-full">
                <div className="mp-form-grid mp-form-grid--3">
                  <UploadDropzone
                    id="jm-amc-doc1"
                    label="Document 1"
                    required={!isEditing}
                    accept="image/*,.pdf"
                    helperText="JPG, JPEG, PNG, WEBP, PDF (Max 10 MB)"
                    file={doc1File}
                    existingFileName={existingDoc1}
                    onSelect={(f) => setDoc1File(f)}
                    onRemove={() => setDoc1File(null)}
                  />
                  <UploadDropzone
                    id="jm-amc-doc2"
                    label="Document 2"
                    accept="image/*,.pdf"
                    helperText="JPG, JPEG, PNG, WEBP, PDF (Max 10 MB)"
                    file={doc2File}
                    existingFileName={existingDoc2}
                    onSelect={(f) => setDoc2File(f)}
                    onRemove={() => setDoc2File(null)}
                  />
                </div>
              </div>

              <div className="ax-float swp-field-span-full">
                <textarea
                  id="jm-amc-remarks"
                  className="ax-float__input"
                  rows={3}
                  required
                  placeholder=" "
                  value={amcRemark}
                  onChange={(e) => setAmcRemark(e.target.value)}
                />
                <label htmlFor="jm-amc-remarks" className={`ax-float__label ${amcRemark ? 'has-val' : ''}`}>
                  Remarks *
                </label>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 18,
              borderTop: '1px solid var(--ax-border, #e2e8f0)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to={viewBackRoute} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={submitting || loading}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {submitting ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> {isEditing ? 'Updating...' : 'Saving...'}
                </span>
              ) : isEditing ? (
                'Update AMC Details →'
              ) : (
                'Save AMC Details →'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
