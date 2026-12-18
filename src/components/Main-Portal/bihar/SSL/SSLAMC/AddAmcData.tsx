import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import {
  mainPortalService,
  resolveMainPortalMediaUrl,
} from '../../../shared/mainPortalService';
import {
  matchFormFieldErrors,
  scrollToAndFocusField,
  type FormFieldMeta,
} from '../../../shared/mainPortalUi';

// CSS: Unified Single-Card Layout with Floating Labels & Section Dividers (same as Bihar SRT design)
const SINGLE_CARD_FORM_CSS = `
.mp-single-card-form .ax-card { border: 1px solid var(--ax-border); border-radius: var(--ax-radius-xl); background: var(--ax-surface-solid); box-shadow: var(--ax-shadow-sm); overflow: hidden; }
.mp-single-card-form .ax-card__header { padding: var(--ax-space-5) var(--ax-space-6); border-bottom: 1px solid var(--ax-border-subtle); background: var(--ax-surface-subtle); display: flex; flex-direction: column; gap: var(--ax-space-4); }
.mp-single-card-form .ax-card__body { padding: var(--ax-space-6); }

.mp-section-pills { display: flex; gap: var(--ax-space-2); overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
.mp-section-pill-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: var(--ax-radius-pill); font-size: var(--ax-text-xs); font-weight: 500; white-space: nowrap; background: var(--ax-surface-solid); border: 1px solid var(--ax-border); color: var(--ax-text); cursor: pointer; transition: all var(--ax-motion-fast) var(--ax-ease-standard); text-decoration: none; }
.mp-section-pill-btn:hover { border-color: var(--ax-accent); color: var(--ax-accent); background: color-mix(in srgb, var(--ax-accent) 6%, var(--ax-surface-solid)); }
.mp-section-pill-btn .pill-num { width: 18px; height: 18px; border-radius: 50%; background: var(--ax-surface-subtle); display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; }

.mp-section-block { padding-top: var(--ax-space-2); scroll-margin-top: 80px; }
.mp-section-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: var(--ax-space-2); margin-bottom: var(--ax-space-5); padding-bottom: var(--ax-space-3); border-bottom: 1px solid var(--ax-border-subtle); }
.mp-section-title-wrap { display: flex; flex-direction: column; gap: 4px; }
.mp-section-divider { border: 0; border-top: 1px dashed var(--ax-border); margin: var(--ax-space-8) 0 var(--ax-space-6); }

.ax-float { position: relative; width: 100%; }
.ax-float__input { width: 100%; height: 46px; padding: 12px 14px 4px 14px; font-size: var(--ax-text-sm); background: var(--ax-surface-solid); border: 1px solid var(--ax-border); border-radius: var(--ax-radius-md); color: var(--ax-text); outline: none; transition: border-color var(--ax-motion-fast) var(--ax-ease-standard), box-shadow var(--ax-motion-fast) var(--ax-ease-standard); }
.ax-float__input::placeholder { color: transparent; }
.ax-float__input:focus { border-color: var(--ax-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ax-accent) 20%, transparent); }
.ax-float__input[readonly] { background: var(--ax-surface-subtle); }
.ax-float__input:disabled { opacity: .7; cursor: not-allowed; background: var(--ax-surface-subtle); }

.ax-float__label { position: absolute; inset-inline-start: 12px; top: 50%; transform: translateY(-50%); margin: 0; padding: 0 4px; font-size: var(--ax-text-sm); color: var(--ax-text-subtle); background: var(--ax-surface-solid); border-radius: var(--ax-radius-xs); pointer-events: none; transition: top var(--ax-motion-fast) var(--ax-ease-standard), font-size var(--ax-motion-fast) var(--ax-ease-standard), color var(--ax-motion-fast) var(--ax-ease-standard); z-index: 2; white-space: nowrap; max-width: calc(100% - 24px); overflow: hidden; text-overflow: ellipsis; }

.ax-float__input:focus + .ax-float__label,
.ax-float__input:not(:placeholder-shown) + .ax-float__label,
.ax-float--select .ax-float__label,
.ax-float--file .ax-float__label { top: 0; transform: translateY(-50%); font-size: var(--ax-text-2xs); font-weight: 500; color: var(--ax-text-muted); }
.ax-float__input:focus + .ax-float__label { color: var(--ax-accent); }

.ax-float__input.is-invalid { border-color: var(--ax-danger-500) !important; }
.ax-float__input.is-invalid:focus { box-shadow: 0 0 0 3px color-mix(in srgb, var(--ax-danger-500) 24%, transparent) !important; }
.ax-float__input.is-invalid + .ax-float__label { color: var(--ax-danger-500) !important; }

.ax-float--area .ax-float__input { height: auto; min-height: 84px; padding-top: 18px; resize: vertical; }
.ax-float--area .ax-float__label { top: 18px; transform: none; }
.ax-float--area .ax-float__input:focus + .ax-float__label,
.ax-float--area .ax-float__input:not(:placeholder-shown) + .ax-float__label { top: 0; transform: translateY(-50%); }

.ax-field-feedback { display: flex; align-items: center; gap: 4px; margin-top: 4px; font-size: var(--ax-text-2xs); min-height: 16px; }
.ax-field-feedback--error { color: var(--ax-danger-500); }

.mp-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--ax-space-4); }
@media (min-width: 1024px) { .mp-form-grid--3col { grid-template-columns: repeat(3, 1fr); } }
.mp-form-col-span-full { grid-column: 1 / -1; }
@media (min-width: 1024px) { .mp-form-col-span-2 { grid-column: span 2; } }
.mp-gps-cell { height: 46px; }

.mp-form-sticky-bar { position: sticky; bottom: var(--ax-space-4); z-index: 30; margin-top: var(--ax-space-6); padding: var(--ax-space-3) var(--ax-space-5); background: var(--ax-surface-solid); border: 1px solid var(--ax-border); border-radius: var(--ax-radius-xl); box-shadow: var(--ax-shadow-lg); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--ax-space-3); backdrop-filter: blur(12px); }

.ax-field-triggered { animation: ax-field-error-pulse 1.15s ease-out; }
@keyframes ax-field-error-pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45); border-radius: 10px; } 45% { box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.18); border-radius: 10px; } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); border-radius: 10px; } }
@keyframes mp-spin { to { transform: rotate(360deg); } }
`;

type Option = { value: string; label: string };

const extractSerials = (res: any): string[] => {
  const raw = res?.data ?? res?.serials ?? res;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any) => {
      if (typeof item === 'string' || typeof item === 'number') return String(item).trim();
      if (item && typeof item === 'object') {
        return String(item.serail_no ?? item.serial_no ?? item.serial ?? item.value ?? item.id ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);
};

const INITIAL_FORM = {
  state: '',
  district: '',
  block: '',
  ward_no: '',
  latitude: '',
  longitude: '',
  pole_no: '',
  beneficiary_name: '',
  battery_serial: '',
  luminary_serial: '',
  panel_serial: '',
  sim_no: '',
};
type FormKey = keyof typeof INITIAL_FORM;

const SECTIONS = [
  { id: 'sec-1', num: '1', title: 'आवेदन संख्या' },
  { id: 'sec-2', num: '2', title: 'स्थान विवरण' },
  { id: 'sec-3', num: '3', title: 'पोल व उपकरण विवरण' },
  { id: 'sec-4', num: '4', title: 'तस्वीर' },
];

export default function MainPortalPage() {
  const [serialSearch, setSerialSearch] = useState('');
  const [serialOptions, setSerialOptions] = useState<string[]>([]);
  const [selectedSerial, setSelectedSerial] = useState('');
  const [loadingSerials, setLoadingSerials] = useState(true);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [recordId, setRecordId] = useState('');
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [oldImagePath, setOldImagePath] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const amcFieldMeta: FormFieldMeta[] = useMemo(
    () => [
      { name: 'serial', label: 'लाभार्थी आवेदन संख्या', aliases: ['id', 'serail_no', 'serial_no'] },
      { name: 'latitude', label: 'अक्षांश' },
      { name: 'longitude', label: 'देशांतर' },
      { name: 'pole_no', label: 'पोल नं.', aliases: ['pole_i_no'] },
      { name: 'beneficiary_name', label: 'लाभार्थी का नाम', aliases: ['family_member_name'] },
      { name: 'battery_serial', label: 'बैटरी सीरियल' },
      { name: 'luminary_serial', label: 'ल्यूमिनेरी सीरियल' },
      { name: 'panel_serial', label: 'पैनल सीरियल' },
      { name: 'sim_no', label: 'सिम नंबर' },
      { name: 'photo', label: 'तस्वीर' },
    ],
    []
  );

  const AMC_FIELD_ID_MAP: Record<string, string> = {
    serial: 'mp-serial-select',
    latitude: 'mp-lat',
    longitude: 'mp-lng',
    pole_no: 'mp-pole',
    beneficiary_name: 'mp-name',
    battery_serial: 'mp-battery',
    luminary_serial: 'mp-luminary',
    panel_serial: 'mp-panel',
    sim_no: 'mp-sim',
    photo: 'mp-photo',
  };

  const triggerFieldError = (fieldName: string) => {
    const domId = AMC_FIELD_ID_MAP[fieldName];
    const target = domId ? document.getElementById(domId) : null;
    const container = (target?.closest('.ax-float')?.parentElement || target?.parentElement) as HTMLElement | null;
    scrollToAndFocusField(container || target);
  };

  const setField = (name: FormKey, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };
  const f = (name: FormKey) => ({
    value: formData[name],
    error: validationErrors[name],
    onChange: (v: string) => setField(name, v),
  });

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    let active = true;
    const loadSerials = async () => {
      setLoadingSerials(true);
      try {
        const res = await mainPortalService.fetchRaw(BIHAR_MAIN_APIS.SSL_AMC.actions.serials);
        if (active) setSerialOptions(extractSerials(res));
      } catch (err: any) {
        if (active) setErrorMsg(err?.message || 'Failed to load serial numbers.');
      } finally {
        if (active) setLoadingSerials(false);
      }
    };
    void loadSerials();
    return () => {
      active = false;
    };
  }, []);

  const filteredSerials = useMemo(() => {
    const q = serialSearch.trim().toLowerCase();
    if (!q) return serialOptions;
    return serialOptions.filter((s) => s.toLowerCase().includes(q));
  }, [serialOptions, serialSearch]);

  const handleSelectSerial = async (serial: string) => {
    setSelectedSerial(serial);
    setErrorMsg('');
    setSuccessMsg('');
    setValidationErrors({});
    if (!serial) {
      setRecordId('');
      setFormData({ ...INITIAL_FORM });
      setOldImagePath('');
      return;
    }

    setLoadingRecord(true);
    try {
      const res = await mainPortalService.fetchRaw(BIHAR_MAIN_APIS.SSL_AMC.actions.fetchRecords(serial));
      const rec = Array.isArray(res?.data) ? res.data[0] : res?.data ?? res?.record ?? res;
      if (!rec || typeof rec !== 'object') {
        setErrorMsg('Record not found for selected serial number.');
        return;
      }
      setRecordId(String(rec.id ?? ''));
      setFormData({
        state: String(rec.state ?? ''),
        district: String(rec.district ?? ''),
        block: String(rec.block ?? ''),
        ward_no: String(rec.ward_no ?? ''),
        latitude: String(rec.latitude ?? ''),
        longitude: String(rec.longitude ?? ''),
        pole_no: String(rec.pole_i_no ?? rec.pole_no ?? ''),
        beneficiary_name: String(rec.family_member_name ?? rec.beneficiary_name ?? ''),
        battery_serial: String(rec.battery_serial ?? ''),
        luminary_serial: String(rec.luminary_serial ?? ''),
        panel_serial: String(rec.panel_serial ?? ''),
        sim_no: String(rec.sim_no ?? ''),
      });
      setOldImagePath(String(rec.photo_url ?? rec.photo ?? ''));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to fetch SSL AMC record.');
    } finally {
      setLoadingRecord(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    if (!recordId) {
      setValidationErrors({ serial: 'कृपया पहले लाभार्थी आवेदन संख्या चुनें।' });
      setErrorMsg('कृपया पहले लाभार्थी आवेदन संख्या चुनें।');
      window.requestAnimationFrame(() => triggerFieldError('serial'));
      return;
    }
    setValidationErrors({});
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('id', recordId);
      fd.append('pole_i_no', formData.pole_no);
      fd.append('family_member_name', formData.beneficiary_name);
      fd.append('battery_serial', formData.battery_serial);
      fd.append('luminary_serial', formData.luminary_serial);
      fd.append('panel_serial', formData.panel_serial);
      fd.append('sim_no', formData.sim_no);
      fd.append('latitude', formData.latitude);
      fd.append('longitude', formData.longitude);
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      const res = await mainPortalService.submitForm(BIHAR_MAIN_APIS.SSL_AMC.update!, fd, 'POST');
      setSuccessMsg(res?.message || 'SSL AMC details updated successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setPhotoFile(null);
      if (selectedSerial) {
        await handleSelectSerial(selectedSerial);
        setSuccessMsg(res?.message || 'SSL AMC details updated successfully.');
      }
    } catch (err: any) {
      const matched = matchFormFieldErrors(err, amcFieldMeta);
      setValidationErrors(matched);
      setErrorMsg(err?.message || 'Failed to update SSL AMC details.');
      const firstMatched = amcFieldMeta.find((item) => Boolean(matched[item.name]))?.name;
      if (firstMatched) {
        window.requestAnimationFrame(() => triggerFieldError(firstMatched));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const oldImageUrl = resolveMainPortalMediaUrl(oldImagePath);
  const serialSelectOptions: Option[] = filteredSerials.map((s) => ({ value: s, label: s }));

  return (
    <div className="mp-single-card-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="SSL Pole Add Form"
        subtitle={
          <span style={{ fontSize: 'var(--ax-text-sm)', color: 'var(--ax-text-muted)' }}>
            Update Bihar SSL AMC pole and equipment details
          </span>
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Bihar', href: '/state/bihar' },
          { label: 'SSL • SSL AMC' },
          { label: 'Add AMC Data' },
        ]}
        actions={
          <Link to="/main-portal/bihar/ssl/amc/view" className="ax-btn ax-btn--secondary ax-btn--pill">
            <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l14 0" /><path d="M5 12l6 6" /><path d="M5 12l6 -6" /></svg>
            <span className="ax-btn__label">View AMCSSL Data</span>
          </Link>
        }
      />

      {/* Success Banner */}
      {successMsg && (
        <div className="ax-alert ax-alert--success" role="status" style={{ marginBottom: 'var(--ax-space-6)' }}>
          <span className="ax-alert__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5l10 -10" /></svg>
          </span>
          <div className="ax-alert__content">
            <h3 className="ax-alert__title" style={{ fontSize: 'var(--ax-text-base)', fontWeight: 600 }}>{successMsg}</h3>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="ax-alert ax-alert--danger" role="alert" style={{ marginBottom: 'var(--ax-space-6)' }}>
          <span className="ax-alert__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" /><path d="M12 16h.01" /></svg>
          </span>
          <div className="ax-alert__content">
            <h4 className="ax-alert__title" style={{ fontWeight: 600 }}>{errorMsg}</h4>
            {Object.keys(validationErrors).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {amcFieldMeta
                  .filter((item) => Boolean(validationErrors[item.name]))
                  .map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => triggerFieldError(item.name)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: '1px solid #fca5a5',
                        background: '#ffffff',
                        color: '#991b1b',
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.label}:</span>
                      <span style={{ fontWeight: 400 }}>{validationErrors[item.name]}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Single Card Form */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="ax-card">
          {/* Card Header with Title and Section Pills */}
          <div className="ax-card__header">
            <div>
              <span className="ax-card__eyebrow">SSL AMC</span>
              <h2 className="ax-card__title" style={{ margin: 0 }}>SSL Pole Add Form</h2>
              <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
                लाभार्थी आवेदन संख्या चुनें और विवरण अपडेट करें
              </p>
            </div>

            <div className="mp-section-pills" role="navigation" aria-label="Jump to section">
              {SECTIONS.map((s) => (
                <button key={s.id} type="button" onClick={() => scrollToSection(s.id)} className="mp-section-pill-btn">
                  <span className="pill-num">{s.num}</span>
                  <span>{s.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ax-card__body">
            {/* Section 1: Serial search & select */}
            <div id="sec-1" className="mp-section-block">
              <SectionHeader
                num="1"
                total={4}
                title="लाभार्थी आवेदन संख्या खोजें"
                desc={loadingRecord ? 'Fetching record details…' : 'सीरियल नंबर खोजें और सूची से चुनें'}
              />
              <div className="mp-form-grid mp-form-grid--3col">
                <FloatingInput
                  id="mp-serial-search"
                  label="सीरियल नंबर खोजें..."
                  placeholder="सीरियल नंबर खोजें..."
                  value={serialSearch}
                  onChange={setSerialSearch}
                />
                <div className="mp-form-col-span-2">
                  <FloatingSelect
                    id="mp-serial-select"
                    label="लाभार्थी आवेदन संख्या"
                    placeholder={loadingSerials ? 'Loading...' : 'Select...'}
                    value={selectedSerial}
                    options={serialSelectOptions}
                    disabled={loadingSerials}
                    onChange={(v) => void handleSelectSerial(v)}
                    error={validationErrors.serial}
                  />
                </div>
              </div>
            </div>

            <hr className="mp-section-divider" />

            {/* Section 2: Location details (read-only) */}
            <div id="sec-2" className="mp-section-block">
              <SectionHeader num="2" total={4} title="स्थान विवरण" desc="चुने गए रिकॉर्ड से स्वतः भरा गया (केवल पढ़ने हेतु)।" />
              <div className="mp-form-grid mp-form-grid--3col">
                <FloatingInput id="mp-state" label="राज्य" readOnly {...f('state')} />
                <FloatingInput id="mp-district" label="ज़िला" readOnly {...f('district')} />
                <FloatingInput id="mp-block" label="ब्लॉक" readOnly {...f('block')} />
                <FloatingInput id="mp-ward" label="वार्ड नं." readOnly {...f('ward_no')} />
              </div>
            </div>

            <hr className="mp-section-divider" />

            {/* Section 3: Pole & equipment details */}
            <div id="sec-3" className="mp-section-block">
              <SectionHeader num="3" total={4} title="पोल व उपकरण विवरण" desc="निर्देशांक, पोल नंबर और उपकरण सीरियल अपडेट करें।" />
              <div className="mp-form-grid mp-form-grid--3col">
                <FloatingInput id="mp-lat" label="अक्षांश" {...f('latitude')} />
                <FloatingInput id="mp-lng" label="देशांतर" {...f('longitude')} />
                <FloatingInput id="mp-pole" label="पोल नं." {...f('pole_no')} />
                <FloatingInput id="mp-name" label="लाभार्थी का नाम" {...f('beneficiary_name')} />
                <FloatingInput id="mp-battery" label="बैटरी सीरियल" {...f('battery_serial')} />
                <FloatingInput id="mp-luminary" label="ल्यूमिनेरी सीरियल" {...f('luminary_serial')} />
                <FloatingInput id="mp-panel" label="पैनल सीरियल" {...f('panel_serial')} />
                <FloatingInput id="mp-sim" label="सिम नंबर" {...f('sim_no')} />
              </div>
            </div>

            <hr className="mp-section-divider" />

            {/* Section 4: Photos */}
            <div id="sec-4" className="mp-section-block">
              <SectionHeader num="4" total={4} title="तस्वीर" desc="पुरानी छवि देखें और नई तस्वीर अपलोड करें।" />
              <div className="mp-form-grid mp-form-grid--3col">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--ax-text-strong, #334155)' }}>पुरानी छवि</span>
                  {oldImageUrl ? (
                    <a href={oldImageUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block' }}>
                      <img
                        src={oldImageUrl}
                        alt="पुरानी छवि"
                        style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 0, border: '1px solid var(--ax-border)' }}
                      />
                    </a>
                  ) : (
                    <div style={{ padding: '22px 16px', minHeight: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px dashed var(--ax-border)', borderRadius: 8, color: 'var(--ax-text-muted)', fontSize: 'var(--ax-text-sm)' }}>
                      कोई छवि उपलब्ध नहीं है
                    </div>
                  )}
                </div>
                <FloatingFileInput
                  id="mp-photo"
                  label="तस्विर अपलोड करें"
                  accept="image/*"
                  hint="JPG, PNG या WEBP"
                  file={photoFile}
                  error={validationErrors.photo}
                  onChange={(file) => {
                    setPhotoFile(file);
                    setValidationErrors((prev) => {
                      if (!prev.photo) return prev;
                      const next = { ...prev };
                      delete next.photo;
                      return next;
                    });
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="mp-form-sticky-bar">
          <span className="ax-badge ax-badge--soft ax-badge--primary ax-badge--pill">AMC Update</span>
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-3)' }}>
            <button type="submit" disabled={submitting || !recordId} className="ax-btn ax-btn--primary" style={{ minWidth: 200 }}>
              {submitting ? (
                <>
                  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ animation: 'mp-spin 1s linear infinite' }}><path d="M12 3a9 9 0 1 0 9 9" /></svg>
                  <span className="ax-btn__label">Saving…</span>
                </>
              ) : (
                <>
                  <svg className="ax-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5l10 -10" /></svg>
                  <span className="ax-btn__label">Submit</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

  
    </div>
  );
}

/* =========================================================================
 * Reusable Floating Components (same as Bihar SRT)
 * ========================================================================= */

function SectionHeader({ num, total, title, desc }: { num: string; total: number; title: string; desc?: ReactNode }) {
  return (
    <div className="mp-section-header">
      <div className="mp-section-title-wrap">
        <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
          <span className="ax-badge ax-badge--soft ax-badge--primary ax-badge--pill" style={{ fontWeight: 600 }}>
            Section {num} of {total}
          </span>
          <h3 style={{ fontSize: 'var(--ax-text-base)', fontWeight: 600, margin: 0, color: 'var(--ax-text-strong)' }}>{title}</h3>
        </div>
        {desc && <p style={{ margin: '4px 0 0', fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-muted)' }}>{desc}</p>}
      </div>
    </div>
  );
}

const Asterisk = () => <span style={{ color: 'var(--ax-danger-500)', marginLeft: 3 }}>*</span>;

function FieldFeedback({ error }: { error?: string }) {
  if (error) {
    return (
      <span className="ax-field-feedback ax-field-feedback--error" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 12, height: 12 }}>
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        {error}
      </span>
    );
  }
  return <span className="ax-field-feedback" />;
}

interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  placeholder?: string;
  value: string;
  onChange?: (val: string) => void;
  error?: string;
}

function FloatingInput({ id, label, type = 'text', required, readOnly, maxLength, placeholder = ' ', value, onChange, error }: FloatingInputProps) {
  return (
    <div>
      <div className="ax-float">
        <input
          id={id}
          type={type}
          className={`ax-input ax-float__input ${error ? 'is-invalid' : ''}`}
          placeholder={placeholder}
          value={value}
          readOnly={readOnly}
          maxLength={maxLength}
          onChange={(e) => onChange?.(e.target.value)}
          aria-invalid={Boolean(error)}
        />
        <label className="ax-float__label" htmlFor={id}>
          {label}
          {required && <Asterisk />}
        </label>
      </div>
      <FieldFeedback error={error} />
    </div>
  );
}

interface FloatingSelectProps {
  id: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  value: string;
  options: Option[];
  onChange: (val: string) => void;
  error?: string;
}

function FloatingSelect({ id, label, required, disabled, placeholder = '-- Select --', value, options, onChange, error }: FloatingSelectProps) {
  return (
    <div>
      <div className="ax-float ax-float--select">
        <select
          id={id}
          className={`ax-select ax-float__input ${error ? 'is-invalid' : ''}`}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <label className="ax-float__label" htmlFor={id}>
          {label}
          {required && <Asterisk />}
        </label>
      </div>
      <FieldFeedback error={error} />
    </div>
  );
}

interface FloatingTextareaProps {
  id: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  rows?: number;
  onChange: (val: string) => void;
  error?: string;
}

function FloatingTextarea({ id, label, required, placeholder = 'Enter Remarks...', value, rows = 3, onChange, error }: FloatingTextareaProps) {
  return (
    <div>
      <div className="ax-float ax-float--area">
        <textarea
          id={id}
          rows={rows}
          className={`ax-textarea ax-float__input ${error ? 'is-invalid' : ''}`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
        />
        <label className="ax-float__label" htmlFor={id}>
          {label}
          {required && <Asterisk />}
        </label>
      </div>
      <FieldFeedback error={error} />
    </div>
  );
}

interface FloatingFileInputProps {
  id: string;
  label: string;
  required?: boolean;
  accept?: string;
  capture?: 'user' | 'environment';
  file: File | null;
  existingUrl?: string | null;
  hint?: string;
  onChange: (file: File | null) => void;
  error?: string;
}

function FloatingFileInput({ id, label, required, accept, capture, file, existingUrl, hint, onChange, error }: FloatingFileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const chosen = e.dataTransfer.files?.[0];
    if (chosen) onChange(chosen);
  };

  const existingClean = existingUrl ? existingUrl.split('?')[0] : '';
  const existingName = existingClean ? existingClean.split('/').pop() : null;

  return (
    <div className={error ? 'is-invalid' : undefined} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label
        htmlFor={id}
        style={{
          fontSize: '12px',
          fontWeight: 600,
          color: error ? 'var(--ax-danger-500, #ef4444)' : 'var(--ax-text-strong, #334155)',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <span>{label}</span>
        {required && <Asterisk />}
      </label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        capture={capture}
        style={{ display: 'none' }}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        style={{
          border: isDragging
            ? '1.5px dashed #2563eb'
            : error
            ? '1.5px dashed var(--ax-danger-500, #ef4444)'
            : isHovered ? '1.5px dashed #94a3b8' : '1.5px dashed #cbd5e1',
          borderRadius: 8,
          background: isDragging
            ? '#eff6ff'
            : error
            ? '#fef2f2'
            : isHovered ? '#fbfcfd' : '#ffffff',
          padding: file || existingName ? '12px 16px' : '22px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          minHeight: 110,
        }}
      >
        {file ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, textAlign: 'left' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', marginTop: 2 }}>
                  {(file.size / 1024).toFixed(0)} KB · अपलोड के लिए तैयार
                </div>
              </div>
            </div>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={handleClear} style={{ color: '#ef4444', flexShrink: 0 }} title="Remove file">
              हटाएँ
            </button>
          </div>
        ) : existingName ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, textAlign: 'left' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {existingName}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted)', marginTop: 2 }}>
                  Existing file · Click to replace
                </div>
              </div>
            </div>
            <span className="ax-btn ax-btn--secondary ax-btn--sm" style={{ flexShrink: 0, pointerEvents: 'none' }}>
              Replace
            </span>
          </div>
        ) : (
          <>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#eff6ff', color: '#3b82f6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                <path d="M12 12v9" />
                <path d="m8 16 4-4 4 4" />
              </svg>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)' }}>
              अपलोड करने के लिए क्लिक करें या खींचकर छोड़ें
            </div>
            <div style={{ fontSize: 11, color: 'var(--ax-text-muted, #64748b)', marginTop: 3 }}>
              {hint || (accept === 'application/pdf' || accept === '.pdf' ? 'PDF file up to 5MB' : 'JPG, PNG or WEBP up to 5MB')}
            </div>
          </>
        )}
      </div>

      <FieldFeedback error={error} />
    </div>
  );
}