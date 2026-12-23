import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { dleService, extractList, filterApproved, filterByCompany } from '../../dle-services';
import { extractJkAssignees, normalizeJkAssignee, type JkSrtAssignee } from '../SRT/jkSrtTypes';

// Values backend ke Sets se match karti hain
const OPTIONS: Record<string, [string, string][]> = {
  state: [['Jammu', 'Jammu'], ['Kashmir', 'Kashmir']],
  substation_type: [['dedicated', 'Dedicated'], ['common', 'Common']],
  meter_type: [['smart', 'Smart'], ['normal', 'Normal'], ['none', 'No Meter']],
  meter_supply: [['lt', 'LT'], ['ht', 'HT']],
  meter_status: [['functional', 'Functional'], ['non_functional', 'Non Functional']],
  billing_basis: [['metered', 'Metered'], ['flat', 'Flat']],
  connection_type: [['1_phase', '1 Phase'], ['3_phase', '3 Phase'], ['ht', 'HT']],
  existing_spp: [['false', 'No'], ['true', 'Yes']],
};

const INITIAL = {
  user_id: '', state: 'Jammu', district: '', department: '', building_name: '', address: '',
  latitude: '', longitude: '', nodal_name: '', nodal_designation: '', nodal_contact: '',
  consumer_id: '', consumer_name: '', sanctioned_load: '', shadow_free_area: '',
  substation_type: '', substation_capacity: '', meter_type: '', meter_supply: '', meter_status: '',
  billing_basis: '', average_consumption: '', connected_load: '', connection_type: '',
  existing_spp: 'false', existing_spp_detail: '', proposed_capacity: '',
};
type Key = keyof typeof INITIAL;
type Photo = 'terrace_image' | 'meter_image' | 'bill_image';

const CSS = `
.jk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ax-space-4)}
.jk-field{display:flex;flex-direction:column;gap:4px;font-size:var(--ax-text-sm)}
.jk-preview{width:100%;height:160px;object-fit:cover;border-radius:var(--ax-radius-sm)}
.jk-actions{display:flex;justify-content:space-between;gap:var(--ax-space-3);margin-top:var(--ax-space-6)}
@media (max-width:640px){.jk-grid{grid-template-columns:minmax(0,1fr)}}
`;

export default function JKPreSurveyCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL);
  const [files, setFiles] = useState<Partial<Record<Photo, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<Photo, string>>>({});
  const [assignees, setAssignees] = useState<JkSrtAssignee[]>([]);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const set = (key: Key, value: string) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await dleService.getJkSrtAssignees(ctrl.signal).catch(async () =>
          filterApproved(filterByCompany(extractList(await dleService.getAdminUsers(ctrl.signal))))
        );
        setAssignees(extractJkAssignees(res).map(normalizeJkAssignee).filter((u) => u.id));
      } catch {
        if (!ctrl.signal.aborted) setError('DLE list load nahi hui. Page refresh karein.');
      }
    })();
    return () => ctrl.abort();
  }, []);

  const setPhoto = (name: Photo, file?: File) => {
    if (previews[name]) URL.revokeObjectURL(previews[name]!);
    setFiles((f) => ({ ...f, [name]: file }));
    setPreviews((p) => ({ ...p, [name]: file ? URL.createObjectURL(file) : undefined }));
  };

  const captureGps = () => {
    if (!navigator.geolocation) return setError('Geolocation is not supported by this browser.');
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        set('latitude', coords.latitude.toFixed(6));
        set('longitude', coords.longitude.toFixed(6));
        setGpsBusy(false);
      },
      (err) => {
        setError(`GPS Error: ${err.message}`);
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!/^\d{10}$/.test(form.nodal_contact)) return setError('10 digit ka contact number daalein.');
    if (!files.terrace_image) return setError('Terrace photo zaroori hai.');

    // Jo field is selection par lagu nahi hoti, wo nahi bhejni
    const skip: Key[] = [];
    if (form.meter_type === 'none') skip.push('meter_supply', 'meter_status');
    if (form.billing_basis !== 'metered') skip.push('average_consumption');
    if (form.billing_basis !== 'flat') skip.push('connected_load');
    if (form.existing_spp !== 'true') skip.push('existing_spp_detail');

    const fd = new FormData();
    (Object.keys(form) as Key[]).forEach((k) => {
      if (!skip.includes(k)) fd.append(k, form[k].trim());
    });
    (Object.keys(files) as Photo[]).forEach((k) => files[k] && fd.append(k, files[k]!));

    setSubmitting(true);
    try {
      await dleService.storeJkPreSurvey(fd);
      setNotice('J&K SRT Pre Survey submitted successfully.');
      setTimeout(() => navigate('/dle/jk/pre-survey/view'), 700);
    } catch (err: any) {
      // Backend ka asli message dikhao
      setError(err?.response?.data?.message || err?.message || 'Submit failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const input = (key: Key, label: string, required = true, type = 'text') => (
    <label className="jk-field">
      {label}{required && ' *'}
      <input className="ax-input" type={type} value={form[key]} required={required}
        onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  const select = (key: Key, label: string) => (
    <label className="jk-field">
      {label} *
      <select className="ax-select" value={form[key]} required onChange={(e) => set(key, e.target.value)}>
        <option value="">Select</option>
        {OPTIONS[key].map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  const photo = (name: Photo, label: string, required = false) => (
    <label className="jk-field">
      {label}{required && ' *'}
      {previews[name] && <img className="jk-preview" src={previews[name]} alt={label} />}
      <input className="ax-input" type="file" accept="image/*" required={required}
        onChange={(e) => setPhoto(name, e.target.files?.[0])} />
    </label>
  );

  return (
    <>
      <style>{CSS}</style>
      <PageHead
        title="Create J&K SRT Pre Survey"
        subtitle="Create a pre-survey for a building in Jammu or Kashmir."
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Pre Survey', to: '/dle/jk/pre-survey/view' },
          { label: 'Create Pre Survey' },
        ]}
      />
      {error && <div className="ax-alert ax-alert--danger">{error}</div>}
      {notice && <div className="ax-alert ax-alert--success">{notice}</div>}

      <div className="ax-card">
        <div className="ax-card__body">
          <form onSubmit={handleSubmit}>
            <div className="jk-grid">
              <label className="jk-field">
                DLE (Surveyor) *
                <select className="ax-select" value={form.user_id} required
                  onChange={(e) => set('user_id', e.target.value)}>
                  <option value="">Select DLE</option>
                  {assignees.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}{u.district ? ` (${u.district})` : ''}</option>
                  ))}
                </select>
              </label>
              {select('state', 'Region')}
              {input('district', 'District')}
              {input('department', 'Department')}
              {input('building_name', 'Building Name')}
              {input('address', 'Address')}
              {input('latitude', 'Latitude')}
              {input('longitude', 'Longitude')}
              <button type="button" className="ax-btn ax-btn--outline" onClick={captureGps} disabled={gpsBusy}>
                {gpsBusy ? 'Capturing...' : 'Capture GPS'}
              </button>
              {input('nodal_name', 'Nodal Officer Name')}
              {input('nodal_designation', 'Nodal Designation', false)}
              {input('nodal_contact', 'Nodal Contact (10 digit)', true, 'tel')}
              {input('consumer_id', 'Consumer ID')}
              {input('consumer_name', 'Consumer Name')}
              {input('sanctioned_load', 'Sanctioned Load (kW)', true, 'number')}
              {input('shadow_free_area', 'Shadow-Free Area (sq. ft)', true, 'number')}
              {select('substation_type', 'Substation Type')}
              {input('substation_capacity', 'Substation Capacity')}
              {select('meter_type', 'Meter Type')}
              {form.meter_type !== 'none' && select('meter_supply', 'Meter Supply')}
              {form.meter_type !== 'none' && select('meter_status', 'Meter Status')}
              {select('billing_basis', 'Billing Basis')}
              {form.billing_basis === 'metered' && input('average_consumption', 'Average Consumption (kWh)', true, 'number')}
              {form.billing_basis === 'flat' && input('connected_load', 'Connected Load (kW)', true, 'number')}
              {select('connection_type', 'Connection Type')}
              {select('existing_spp', 'Existing Solar Plant')}
              {form.existing_spp === 'true' && input('existing_spp_detail', 'Existing Plant Details')}
              {input('proposed_capacity', 'Proposed Capacity (kWp)', true, 'number')}
              {photo('terrace_image', 'Terrace Photo', true)}
              {photo('meter_image', 'Meter Photo')}
              {photo('bill_image', 'Electricity Bill Photo')}
            </div>

            <div className="jk-actions">
              <button type="button" className="ax-btn ax-btn--outline"
                onClick={() => navigate('/dle/jk/pre-survey/view')}>
                Cancel
              </button>
              <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Pre Survey'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}