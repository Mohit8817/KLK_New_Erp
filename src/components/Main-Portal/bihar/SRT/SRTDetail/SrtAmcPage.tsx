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
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';

const AMC_IMAGE_KEYS = Array.from({ length: 10 }, (_, i) => `amc_image${i + 1}`);

export function SrtAmcPage() {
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
          const res = await mainPortalService.fetchFormInit(BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcEdit(amcRecordId), 'GET');
          if (cancelled) return;
          const d = res.data || {};
          const doneList = Array.isArray(d.amcs) ? d.amcs.map(Number) : [];
          setCompletedAmcs(doneList);
          const rec = d.amcsrt || {};
          setSiteInfo({ id: rec.site_id, site_name: rec.site_name, state: rec.state || 'bihar' });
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
          const res = await mainPortalService.fetchFormInit(BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcCreate(siteId), 'GET');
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
      ? BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcUpdate
      : BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcStore;

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(endpoint, fd, 'POST');
      setSuccessMsg(res?.message || 'Updated SRT AMC successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate('/main-portal/bihar/srt/amc'), 1200);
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
        title={isEditing ? `Edit Bihar SRT AMC #${amcRecordId}` : 'Bihar SRT AMC Entry'}
        subtitle="Record or update Bihar Solar RoofTop Annual Maintenance Contract (AMC 1–5) inspection & photos."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Bihar', href: '/state/bihar' },
          { label: 'SRT • AMC Documents', href: '/main-portal/bihar/srt/amc' },
          { label: isEditing ? 'Edit AMC' : 'Generate AMC Schedule' },
        ]}
        actions={
          <Link to="/main-portal/bihar/srt/amc" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
            ← Back to AMC Sites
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12, fontSize: 13 }}>
              <div><span style={{ color: 'var(--ax-text-muted)' }}>Site Name:</span> <b>{siteInfo.site_name || DASH}</b></div>
              <div><span style={{ color: 'var(--ax-text-muted)' }}>District:</span> <b>{siteInfo.district || DASH}</b></div>
              <div><span style={{ color: 'var(--ax-text-muted)' }}>Phase:</span> <b>{siteInfo.phase || DASH}</b></div>
              <div><span style={{ color: 'var(--ax-text-muted)' }}>Volume:</span> <b>{siteInfo.volume || DASH}</b></div>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <h2 className="ax-card__title">AMC Inspection & Evidence</h2>
        </div>
        <div className="ax-card__body" style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div className="ax-float">
              <select
                id="br-amc-num"
                className="ax-input ax-float__input"
                value={amcNumber}
                onChange={(e) => setAmcNumber(e.target.value)}
                required
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={String(n)}>
                    AMC {n} {completedAmcs.includes(n) ? '(Completed)' : ''}
                  </option>
                ))}
              </select>
              <label htmlFor="br-amc-num" className="ax-float__label">AMC Number *</label>
            </div>
            <FloatingInput id="br-amc-bname" label="Beneficiary Name" value={beneficiaryName} onChange={setBeneficiaryName} />
            <FloatingInput id="br-amc-bcontact" label="Beneficiary Contact" value={beneficiaryContact} onChange={setBeneficiaryContact} />
            <FloatingInput id="br-amc-lat" label="Latitude" value={amcLatitude} onChange={setAmcLatitude} />
            <FloatingInput id="br-amc-lng" label="Longitude" value={amcLongitude} onChange={setAmcLongitude} />
          </div>

          <FloatingInput id="br-amc-remark" label="AMC Remark" value={amcRemark} onChange={setAmcRemark} />

          <div>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>AMC Photos (1 to 10, optional)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 14 }}>
              {AMC_IMAGE_KEYS.map((k, idx) => (
                <UploadDropzone
                  key={k}
                  id={`br-${k}`}
                  label={`AMC Image ${idx + 1}`}
                  file={images[k] || null}
                  preview={previews[k]}
                  existingLabel={existingImages[k]}
                  onPick={(f) => handleImagePick(k, f)}
                  onRemove={() => handleImageRemove(k)}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Link to="/main-portal/bihar/srt/amc" className="ax-btn ax-btn--secondary" style={{ textDecoration: 'none' }}>
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Update AMC' : 'Submit AMC'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default SrtAmcPage;
