import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { dleService, filterByCompany } from '../../../dle-services';
import {
  approvalLabel,
  fmtInspectionDate,
  INSPECTION_ITEMS,
  MAX_INSPECTION_PHOTO_BYTES,
  type InspectionItemKey,
  str,
} from './inspectionTypes';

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

.ax-float--area .ax-float__label{
  top:calc(var(--ax-space-3) + 9px);
  transform:none
}

.ax-float__input:focus+.ax-float__label,
.ax-float__input:not(:placeholder-shown)+.ax-float__label,
.ax-float--select .ax-float__label,
.ax-float--area .ax-float__input:focus+.ax-float__label,
.ax-float--area .ax-float__input:not(:placeholder-shown)+.ax-float__label{
  top:0;
  font-size:var(--ax-text-2xs);
  color:var(--ax-text-muted)
}

.ax-float__input:focus+.ax-float__label{
  color:var(--ax-accent)
}

.ax-float__input.is-invalid+.ax-float__label{
  color:var(--ax-danger-500)
}

@media (prefers-reduced-motion:reduce){
  .ax-float__label{
    transition:none
  }
}

.bh-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:var(--ax-space-6)
}
.bh-span2{grid-column:span 2}
.bh-footer{
  display:flex;
  justify-content:space-between;
  gap:var(--ax-space-3)
}
.bh-ca-row{
  display:flex;
  gap:var(--ax-space-2);
  align-items:stretch
}
.bh-ca-row .ax-float{
  flex:1;
  min-width:0
}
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
  gap:var(--ax-space-4)
}
.bh-item-fields{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:var(--ax-space-3)
}

@media (max-width:768px){
  .bh-site-banner{
    grid-template-columns:repeat(2,minmax(0,1fr))
  }
}

@media (max-width:640px){
  .bh-grid{
    grid-template-columns:minmax(0,1fr);
    gap:var(--ax-space-4)
  }
  .bh-span2{grid-column:auto}
  .bh-item-fields,
  .bh-site-banner{
    grid-template-columns:minmax(0,1fr)
  }
  .bh-grid .ax-select,
  .bh-grid .ax-select option,
  .bh-grid .ax-input,
  .bh-grid .ax-textarea{
    font-size:12px
  }
  .bh-ca-row{
    flex-direction:column
  }
  .bh-footer{flex-direction:column}
  .bh-footer .ax-btn{width:100%}
  .ax-float__label{
    max-width:calc(100% - var(--ax-space-6));
    overflow:hidden;
    text-overflow:ellipsis;
    white-space:nowrap
  }
}
`;

interface ItemDraft {
  status: string;
  serial: string;
  remarks: string;
  file: File | null;
  previewUrl: string;
}

const createInitialDrafts = (): Record<InspectionItemKey, ItemDraft> => {
  const out = {} as Record<InspectionItemKey, ItemDraft>;
  for (const item of INSPECTION_ITEMS) {
    out[item.key] = {
      status: item.statusOptions[0],
      serial: '',
      remarks: '',
      file: null,
      previewUrl: '',
    };
  }
  return out;
};

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

interface SiteLookupState {
  found: boolean;
  visits_complete: boolean;
  can_inspect: boolean;
  month?: string;
  message?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  site?: any;
  blocking_inspection?: { id: string; inspection_date: string; approval_status: number } | null;
  rejected_inspection?: { id: string; inspection_date: string; approval_status: number } | null;
}

export function BiharULAInspectionCreate() {
  const navigate = useNavigate();

  const [caNo, setCaNo] = useState('');
  const [inspectionDate, setInspectionDate] = useState(todayIso);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [siteLookup, setSiteLookup] = useState<SiteLookupState | null>(null);
  const [lookupError, setLookupError] = useState('');

  const [drafts, setDrafts] = useState<Record<InspectionItemKey, ItemDraft>>(createInitialDrafts);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; msg: string } | null>(null);

  const lookupAbortRef = useRef<AbortController | null>(null);
  const previewsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      previewsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const updateDraft = (key: InspectionItemKey, patch: Partial<ItemDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleFileChange = (key: InspectionItemKey, file: File | null) => {
    if (file && file.size > MAX_INSPECTION_PHOTO_BYTES) {
      setErrors((er) => ({ ...er, [`${key}.photo`]: 'Photo must be 12 MB or smaller.' }));
      return;
    }

    setDrafts((prev) => {
      const oldUrl = prev[key].previewUrl;
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      const previewUrl = file ? URL.createObjectURL(file) : '';
      if (previewUrl) previewsRef.current.push(previewUrl);
      return {
        ...prev,
        [key]: { ...prev[key], file, previewUrl },
      };
    });
    setErrors((er) => {
      const next = { ...er };
      delete next[`${key}.photo`];
      return next;
    });
  };

  const handleLookupSite = async () => {
    const digits = caNo.replace(/\D/g, '');
    if (digits.length < 4) {
      setErrors((e) => ({ ...e, ca_no: 'CA number must be at least 4 digits.' }));
      return;
    }

    lookupAbortRef.current?.abort();
    const ac = new AbortController();
    lookupAbortRef.current = ac;

    setLookupBusy(true);
    setLookupError('');
    setSiteLookup(null);
    setAlert(null);

    try {
      const res = await dleService.lookupBiharUlaInspectionSite(
        { ca_no: caNo.trim(), inspection_date: inspectionDate || undefined },
        ac.signal
      );
      if (ac.signal.aborted) return;

      if (res?.found === false) {
        setLookupError(res?.message || 'No Bihar ULA site is registered for this CA number.');
        return;
      }

      const site = res?.site ?? res?.data?.site ?? res?.data ?? res;
      if (!site || typeof site !== 'object') {
        setLookupError(res?.message || 'No Bihar ULA site is registered for this CA number.');
        return;
      }

      if (!filterByCompany([site]).length) {
        setLookupError('No Bihar ULA site found for your company.');
        return;
      }

      setSiteLookup({
        found: Boolean(res?.found ?? true),
        visits_complete: Boolean(res?.visits_complete ?? site?.visits_complete),
        can_inspect: res?.can_inspect !== false,
        month: res?.month,
        message: res?.message,
        site,
        blocking_inspection: res?.blocking_inspection ?? null,
        rejected_inspection: res?.rejected_inspection ?? null,
      });

      setErrors((e) => {
        const next = { ...e };
        delete next.ca_no;
        return next;
      });
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      setLookupError(e?.message || 'Unable to look up site for this CA Number.');
    } finally {
      if (!ac.signal.aborted) setLookupBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};

    const digits = caNo.replace(/\D/g, '');
    if (digits.length < 4) {
      er.ca_no = 'CA number must be at least 4 digits.';
    }
    if (!inspectionDate.trim()) {
      er.inspection_date = 'Inspection date is required.';
    }

    for (const item of INSPECTION_ITEMS) {
      const d = drafts[item.key];
      if (!d.status) er[`${item.key}.status`] = 'Select status.';
      if (item.requiresSerial && !d.serial.trim()) {
        er[`${item.key}.serial`] = `${item.label} serial is required.`;
      }
      if (item.requiresRemarks && !d.remarks.trim()) {
        er[`${item.key}.remarks`] = `${item.label} remarks is required.`;
      }
      if (item.requiresPhoto && !d.file) {
        er[`${item.key}.photo`] = `${item.label} photo is compulsory.`;
      }
      if (d.file && d.file.size > MAX_INSPECTION_PHOTO_BYTES) {
        er[`${item.key}.photo`] = 'Photo must be 12 MB or smaller.';
      }
    }

    setErrors(er);
    if (Object.keys(er).length > 0) {
      setAlert({
        type: 'danger',
        msg: 'Please complete all required fields: CA number, serial numbers (Inverter, Solar Meter, RMS SIM), Earth Distance remarks, and all 8 compulsory photos.',
      });
      return;
    }

    const answers: Record<string, Record<string, string>> = {};
    for (const item of INSPECTION_ITEMS) {
      const d = drafts[item.key];
      answers[item.key] = {
        status: d.status,
        remarks: d.remarks.trim(),
        ...(item.requiresSerial || d.serial.trim() ? { serial: d.serial.trim() } : {}),
      };
    }

    const formData = new FormData();
    formData.append('ca_no', caNo.trim());
    formData.append('inspection_date', inspectionDate.trim());
    formData.append('answers', JSON.stringify(answers));

    for (const item of INSPECTION_ITEMS) {
      const file = drafts[item.key].file;
      if (file) {
        formData.append(item.key, file);
      }
    }

    setBusy(true);
    setAlert(null);

    try {
      const res = await dleService.storeBiharUlaInspection(formData);
      if (res?.success === false) {
        throw new Error(res?.message || 'Failed to save site inspection.');
      }

      setAlert({
        type: 'success',
        msg: res?.message || `ULA site inspection saved for CA ${caNo.trim()}.`,
      });
      setCaNo('');
      setSiteLookup(null);
      setLookupError('');
      setErrors({});
      setDrafts((prev) => {
        Object.values(prev).forEach((d) => {
          if (d.previewUrl) URL.revokeObjectURL(d.previewUrl);
        });
        return createInitialDrafts();
      });
    } catch (err: any) {
      setAlert({
        type: 'danger',
        msg: err?.message || 'Failed to submit site inspection.',
      });
    } finally {
      setBusy(false);
    }
  };

  const icls = (k: string) => `ax-input ax-float__input${errors[k] ? ' is-invalid' : ''}`;
  const scls = (k: string) => `ax-select ax-float__input${errors[k] ? ' is-invalid' : ''}`;

  const err = (k: string) =>
    errors[k] && (
      <span
        className="ax-field__message ax-field__message--error"
        role="alert"
        style={{ display: 'block', marginTop: 'var(--ax-space-2)' }}
      >
        {errors[k]}
      </span>
    );

  const site = siteLookup?.site;
  const blockedByExisting = siteLookup ? siteLookup.can_inspect === false : false;

  return (
    <>
      <style>{FLOAT_CSS}</style>

      <PageHead
        title="Create Bihar ULA Site Inspection"
        subtitle="Look up registered Bihar ULA site by CA number and submit all 22 checklist answers with 8 compulsory photos."
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--secondary ax-btn--pill"
            onClick={() => navigate('/dle/bihar/ula/inspection/view')}
          >
            <span className="ax-btn__label">View Inspections</span>
          </button>
        }
      />

      <div className="ax-dash-grid" style={{ marginTop: '-26px' }}>
        {alert && (
          <div className="ax-col--12">
            <div className={`ax-alert ax-alert--${alert.type}`} role="status">
              <div
                className="ax-alert__content"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
              >
                <p className="ax-alert__message">{alert.msg}</p>
                {alert.type === 'success' && (
                  <button
                    type="button"
                    className="ax-btn ax-btn--secondary ax-btn--sm ax-btn--pill"
                    onClick={() => navigate('/dle/bihar/ula/inspection/view')}
                  >
                    <span className="ax-btn__label">View Inspections →</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <section
          className="ax-card ax-col--12 ax-card--accent-edge"
          role="region"
          aria-label="Create Bihar ULA Site Inspection"
        >
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <span className="ax-card__eyebrow">Bihar · 22-Point ULA Inspection</span>
              <p className="ax-card__subtitle">
                Required: CA Number (4+ digits), Serials (Inverter, Solar Meter, RMS SIM), Earth Distance remarks, and 8 compulsory photos (max 12 MB each).
              </p>
            </div>
          </div>

          <form onSubmit={submit} noValidate>
            <div className="ax-card__body">
              <div className="bh-grid">
                {/* CA NUMBER + SITE LOOKUP */}
                <div>
                  <div className="bh-ca-row">
                    <div className="ax-float">
                      <input
                        id="insp-ca-no"
                        type="text"
                        className={icls('ca_no')}
                        placeholder=" "
                        value={caNo}
                        onChange={(e) => {
                          setCaNo(e.target.value);
                          setSiteLookup(null);
                          setLookupError('');
                          setErrors((er) => {
                            const n = { ...er };
                            delete n.ca_no;
                            return n;
                          });
                        }}
                      />
                      <label className="ax-float__label" htmlFor="insp-ca-no">
                        CA Number *
                      </label>
                    </div>
                    <button
                      type="button"
                      className="ax-btn ax-btn--secondary"
                      onClick={handleLookupSite}
                      disabled={lookupBusy}
                    >
                      <span className="ax-btn__label">{lookupBusy ? 'Checking…' : 'Lookup Site'}</span>
                    </button>
                  </div>
                  {err('ca_no')}
                </div>

                {/* INSPECTION DATE */}
                <div>
                  <div className="ax-float ax-float--select">
                    <input
                      id="insp-date"
                      type="date"
                      className={icls('inspection_date')}
                      value={inspectionDate}
                      onChange={(e) => {
                        setInspectionDate(e.target.value);
                        setErrors((er) => {
                          const n = { ...er };
                          delete n.inspection_date;
                          return n;
                        });
                      }}
                    />
                    <label className="ax-float__label" htmlFor="insp-date">
                      Inspection Date *
                    </label>
                  </div>
                  {err('inspection_date')}
                </div>

                {/* SITE LOOKUP RESULT */}
                {lookupError && (
                  <div className="bh-span2">
                    <div className="ax-alert ax-alert--warning" role="status">
                      <div className="ax-alert__content">
                        <p className="ax-alert__message">{lookupError}</p>
                      </div>
                    </div>
                  </div>
                )}

                {siteLookup && site && (
                  <div className="bh-span2" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ax-space-3)' }}>
                    {blockedByExisting && (
                      <div className="ax-alert ax-alert--danger" role="status">
                        <div className="ax-alert__content">
                          <p className="ax-alert__message">
                            {siteLookup.message || 'Inspection already exists for this CA in the selected month.'}
                            {siteLookup.blocking_inspection && (
                              <>
                                {' '}
                                (ID #{siteLookup.blocking_inspection.id} · Date:{' '}
                                {fmtInspectionDate(siteLookup.blocking_inspection.inspection_date)} · Status:{' '}
                                {approvalLabel(siteLookup.blocking_inspection.approval_status)})
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="bh-site-banner">
                      {[
                        ['Consumer Name', str(site.consumer_name ?? site.beneficiary_name ?? site.ca_name)],
                        ['Mobile', str(site.mobile ?? site.beneficiary_contact)],
                        ['District', str(site.district)],
                        ['Block', str(site.block)],
                        ['Panchayat', str(site.panchayat)],
                        ['Village', str(site.village)],
                        ['Visits Status', siteLookup.visits_complete ? 'Completed' : 'Incomplete'],
                        ['Month', str(siteLookup.month || inspectionDate.slice(0, 7))],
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
                  </div>
                )}

                {/* ALL 22 CHECKLIST ITEMS */}
                {INSPECTION_ITEMS.map((item, idx) => {
                  const d = drafts[item.key];
                  const serialKey = `${item.key}.serial`;
                  const statusKey = `${item.key}.status`;
                  const remarksKey = `${item.key}.remarks`;
                  const photoKey = `${item.key}.photo`;
                  return (
                    <div key={item.key} className="bh-item-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ fontWeight: 700, fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-strong)' }}>
                          {idx + 1}. {item.label}{' '}
                          <span style={{ fontSize: 'var(--ax-text-2xs)', fontWeight: 500, color: 'var(--ax-text-subtle)', fontFamily: 'monospace' }}>
                            ({item.key})
                          </span>
                        </div>
                        <div className="ax-cluster" style={{ gap: 6 }}>
                          {item.requiresSerial && (
                            <span className="ax-badge ax-badge--soft ax-badge--warning ax-badge--sm">Serial *</span>
                          )}
                          {item.requiresRemarks && (
                            <span className="ax-badge ax-badge--soft ax-badge--warning ax-badge--sm">Remarks *</span>
                          )}
                          {item.requiresPhoto && (
                            <span className="ax-badge ax-badge--soft ax-badge--danger ax-badge--sm">Photo *</span>
                          )}
                        </div>
                      </div>

                      <div className={item.requiresSerial ? 'bh-item-fields' : undefined}>
                        <div>
                          <div className="ax-float ax-float--select">
                            <select
                              id={`insp-status-${item.key}`}
                              className={scls(statusKey)}
                              value={d.status}
                              onChange={(e) => updateDraft(item.key, { status: e.target.value })}
                            >
                              {item.statusOptions.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                            <label className="ax-float__label" htmlFor={`insp-status-${item.key}`}>
                              Status *
                            </label>
                          </div>
                          {err(statusKey)}
                        </div>

                        {item.requiresSerial && (
                          <div>
                            <div className="ax-float">
                              <input
                                id={`insp-serial-${item.key}`}
                                type="text"
                                className={icls(serialKey)}
                                placeholder=" "
                                value={d.serial}
                                onChange={(e) => {
                                  updateDraft(item.key, { serial: e.target.value });
                                  setErrors((er) => {
                                    const n = { ...er };
                                    delete n[serialKey];
                                    return n;
                                  });
                                }}
                              />
                              <label className="ax-float__label" htmlFor={`insp-serial-${item.key}`}>
                                {item.serialLabel || 'Serial *'}
                              </label>
                            </div>
                            {err(serialKey)}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="ax-float">
                          <input
                            id={`insp-remarks-${item.key}`}
                            type="text"
                            className={icls(remarksKey)}
                            placeholder=" "
                            value={d.remarks}
                            onChange={(e) => {
                              updateDraft(item.key, { remarks: e.target.value });
                              setErrors((er) => {
                                const n = { ...er };
                                delete n[remarksKey];
                                return n;
                              });
                            }}
                          />
                          <label className="ax-float__label" htmlFor={`insp-remarks-${item.key}`}>
                            {item.requiresRemarks ? 'Remarks * (e.g. Minimum 1.5 meter maintained)' : 'Remarks'}
                          </label>
                        </div>
                        {err(remarksKey)}
                      </div>

                      {item.requiresPhoto && (
                        <div>
                          <div className="ax-float ax-float--select">
                            <input
                              id={`insp-photo-${item.key}`}
                              type="file"
                              accept="image/*"
                              className={icls(photoKey)}
                              style={{ paddingBlock: 7 }}
                              onChange={(e) => handleFileChange(item.key, e.target.files?.[0] ?? null)}
                            />
                            <label className="ax-float__label" htmlFor={`insp-photo-${item.key}`}>
                              Photo ({item.key}) *
                            </label>
                          </div>
                          {err(photoKey)}

                          {d.previewUrl && (
                            <div className="ax-cluster" style={{ marginTop: 'var(--ax-space-2)', gap: 'var(--ax-space-2)', alignItems: 'center' }}>
                              <img
                                src={d.previewUrl}
                                alt={item.label}
                                style={{ width: 52, height: 38, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--ax-border)' }}
                              />
                              <span style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {d.file?.name}
                              </span>
                              <button
                                type="button"
                                className="ax-btn ax-btn--ghost ax-btn--sm"
                                onClick={() => handleFileChange(item.key, null)}
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ax-card__footer bh-footer">
              <button
                type="submit"
                className="ax-btn ax-btn--primary ax-btn--pill"
                disabled={busy || blockedByExisting}
              >
                <span className="ax-btn__label">
                  {busy ? 'Submitting…' : 'Submit'}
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

export default BiharULAInspectionCreate;
