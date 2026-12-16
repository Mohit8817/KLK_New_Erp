import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
  DASH,
} from '../../../shared/mainPortalUi';
import { BIHAR_MAIN_APIS, GOA_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';

const AMC_IMAGE_KEYS = Array.from({ length: 10 }, (_, i) => `amc_image${i + 1}`);

export function SrtAmcPage({ state = 'goa' }: { state?: 'goa' | 'bihar' } = {}) {
  const isBihar = state === 'bihar';
  const stateLabel = isBihar ? 'Bihar' : 'Goa';
  const srtApis = isBihar ? BIHAR_MAIN_APIS.SRT_DETAIL : GOA_MAIN_APIS.SRT_DETAIL;
  const viewSrtRoute = `/main-portal/${state}/srt/view`;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const amcRecordId = searchParams.get('amcId') || '';
  const isEditing = Boolean(amcRecordId);

  const [siteInfo, setSiteInfo] = useState<Record<string, any>>({});
  const [completedAmcs, setCompletedAmcs] = useState<number[]>([]);
  const [amcNumber, setAmcNumber] = useState('1');
  const [amcRemark, setAmcRemark] = useState('');
  const [amcLatitude, setAmcLatitude] = useState('');
  const [amcLongitude, setAmcLongitude] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryContact, setBeneficiaryContact] = useState('');
  const [images, setImages] = useState<Record<string, File | null>>({});
  const [previews, setPreviews] = useState<Record<string, string | undefined>>({});
  const [existingImages, setExistingImages] = useState<Record<string, string | undefined>>({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!siteId && !amcRecordId) {
        setErrorMsg('No site ID or AMC record ID specified.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMsg('');
      try {
        if (isEditing && amcRecordId) {
          const res = await mainPortalService.fetchFormInit(srtApis.actions!.amcEdit(amcRecordId), 'GET');
          if (cancelled) return;
          const d = res.data || {};
          const doneList = Array.isArray(d.amcs) ? d.amcs.map(Number) : [];
          setCompletedAmcs(doneList);
          const rec = d.amcsrt || {};
          setSiteInfo({
            id: rec.site_id,
            site_name: rec.site_name,
            state: rec.state || state,
          });
          setAmcNumber(String(rec.amc ?? '1'));
          setAmcRemark(String(rec.amc_remark ?? ''));
          setAmcLatitude(String(rec.amc_latitude ?? ''));
          setAmcLongitude(String(rec.amc_longitude ?? ''));
          setBeneficiaryName(String(rec.amc_beneficiary_name ?? ''));
          setBeneficiaryContact(String(rec.amc_beneficiary_contact ?? ''));
          const ext: Record<string, string | undefined> = {};
          AMC_IMAGE_KEYS.forEach((k) => {
            const val = rec[`${k}_url`] || rec[k];
            if (val) ext[k] = String(val).split('/').pop();
          });
          setExistingImages(ext);
        } else {
          const res = await mainPortalService.fetchFormInit(srtApis.actions!.amcCreate(siteId), 'GET');
          if (cancelled) return;
          if (!res.apiConnected) {
            setErrorMsg(res.notice || 'Unable to fetch AMC details for this site.');
          }
          const d = res.data || {};
          const doneList = Array.isArray(d.amcs) ? d.amcs.map(Number) : [];
          setCompletedAmcs(doneList);
          const srt = d.srt || {};
          setSiteInfo(srt);
          const nextPending = [1, 2, 3, 4, 5].find((n) => !doneList.includes(n));
          if (nextPending) setAmcNumber(String(nextPending));
          if (srt.contact_person) setBeneficiaryName(String(srt.contact_person));
          if (srt.contact_number) setBeneficiaryContact(String(srt.contact_number));
        }
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to fetch AMC details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [siteId, amcRecordId, isEditing]);

  useEffect(() => {
    return () => {
      Object.values(previews).forEach((u) => {
        if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
    };
  }, [previews]);

  const handleImagePick = (key: string, f: File) => {
    setImages((p) => ({ ...p, [key]: f }));
    setPreviews((p) => {
      if (p[key]?.startsWith('blob:')) URL.revokeObjectURL(p[key]!);
      return { ...p, [key]: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined };
    });
  };

  const handleImageRemove = (key: string) => {
    setImages((p) => ({ ...p, [key]: null }));
    setPreviews((p) => {
      if (p[key]?.startsWith('blob:')) URL.revokeObjectURL(p[key]!);
      return { ...p, [key]: undefined };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const targetId = isEditing ? amcRecordId : siteId || String(siteInfo.id || '');
    if (!targetId) {
      setErrorMsg('Site / AMC record ID is missing.');
      return;
    }

    const fd = new FormData();
    fd.append('id', targetId);
    fd.append('amc', amcNumber);
    if (amcRemark.trim()) fd.append('amc_remark', amcRemark.trim());
    if (amcLatitude.trim()) fd.append('amc_latitude', amcLatitude.trim());
    if (amcLongitude.trim()) fd.append('amc_longitude', amcLongitude.trim());
    if (beneficiaryName.trim()) fd.append('amc_beneficiary_name', beneficiaryName.trim());
    if (beneficiaryContact.trim()) fd.append('amc_beneficiary_contact', beneficiaryContact.trim());
    AMC_IMAGE_KEYS.forEach((k) => {
      if (images[k]) fd.append(k, images[k] as File);
    });

    const endpoint = isEditing
      ? srtApis.actions!.amcUpdate
      : srtApis.actions!.amcStore;

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(endpoint, fd, 'POST');
      setSuccessMsg(res?.message || 'Updated SRT AMC successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate(viewSrtRoute), 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save SRT AMC record.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title={isEditing ? `Edit ${stateLabel} SRT AMC #${amcRecordId}` : `${stateLabel} SRT AMC Entry`}
        subtitle={`Record or update ${stateLabel} Solar RoofTop Annual Maintenance Contract (AMC 1–5) inspection & photos.`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: stateLabel, href: `/state/${state}` },
          { label: 'SRT • SRT Detail', href: viewSrtRoute },
          { label: isEditing ? 'Edit AMC' : 'Add AMC' },
        ]}
        actions={
          <Link to={viewSrtRoute} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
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

      <div className="ax-card" style={{ marginBottom: 20 }}>
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title">SRT Site Summary</h2>
            <p className="ax-card__subtitle">
              Site #{siteInfo.id || siteId || DASH} — Completed AMCs:{' '}
              {completedAmcs.length > 0 ? completedAmcs.map((n) => `AMC ${n}`).join(', ') : 'None yet'}
            </p>
          </div>
        </div>
        <div className="ax-card__body">
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="ax-spinner" /> Loading AMC details...
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
              {[
                { label: 'Site Name', value: siteInfo.site_name || DASH },
                { label: 'District', value: siteInfo.district || DASH },
                { label: 'Phase', value: siteInfo.phase || DASH },
                { label: 'Volume', value: siteInfo.volume || DASH },
                { label: 'Work Order No', value: siteInfo.wo_no || DASH },
                { label: 'Sanction Load', value: siteInfo.sanction_load ? `${siteInfo.sanction_load} kW` : DASH },
              ].map((item) => (
                <div key={item.label} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>{item.label}</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', marginTop: 4 }}>{item.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title">{stateLabel} SRT AMC Details</h2>
            <p className="ax-card__subtitle">Select AMC cycle (1 to 5), enter inspection details and attach evidence images.</p>
          </div>
        </div>
        <div className="ax-card__body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div className="ax-float">
              <select
                id="amc"
                name="amc"
                value={amcNumber}
                onChange={(e) => setAmcNumber(e.target.value)}
                required
                disabled={submitting}
                className="ax-float__input"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={String(n)}>
                    AMC {n} {completedAmcs.includes(n) && !isEditing ? '(Completed)' : ''}
                  </option>
                ))}
              </select>
              <label htmlFor="amc" className="ax-float__label floating">
                AMC Cycle <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <FloatingInput
              label="Beneficiary Name"
              name="amc_beneficiary_name"
              value={beneficiaryName}
              onChange={(e) => setBeneficiaryName(e.target.value)}
              disabled={submitting}
            />
            <FloatingInput
              label="Beneficiary Contact"
              name="amc_beneficiary_contact"
              type="tel"
              value={beneficiaryContact}
              onChange={(e) => setBeneficiaryContact(e.target.value)}
              disabled={submitting}
            />
            <FloatingInput
              label="Latitude"
              name="amc_latitude"
              value={amcLatitude}
              placeholder="e.g. 15.4909"
              onChange={(e) => setAmcLatitude(e.target.value)}
              disabled={submitting}
            />
            <FloatingInput
              label="Longitude"
              name="amc_longitude"
              value={amcLongitude}
              placeholder="e.g. 73.8278"
              onChange={(e) => setAmcLongitude(e.target.value)}
              disabled={submitting}
            />
            <FloatingInput
              label="AMC Remark"
              name="amc_remark"
              value={amcRemark}
              onChange={(e) => setAmcRemark(e.target.value)}
              disabled={submitting}
            />
          </div>

          <hr className="swp-section-divider" />
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 14px 0' }}>AMC Evidence Images (1 to 10)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            {AMC_IMAGE_KEYS.map((key, idx) => (
              <UploadDropzone
                key={key}
                id={`${state}-${key}`}
                label={`AMC Image ${idx + 1}`}
                accept=".jpg,.jpeg,.png,.webp"
                helperText="JPG, PNG, WEBP"
                existingFileLabel={existingImages[key]}
                disabled={submitting}
                file={images[key] || null}
                preview={previews[key]}
                onSelect={(f) => handleImagePick(key, f)}
                onRemove={() => handleImageRemove(key)}
              />
            ))}
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to={viewSrtRoute} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={loading || submitting} style={{ minWidth: 200, fontWeight: 700 }}>
              {submitting ? 'Saving AMC...' : isEditing ? 'Update SRT AMC' : 'Save SRT AMC →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default SrtAmcPage;
