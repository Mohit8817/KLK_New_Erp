import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../../shared/mainPortalService';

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

export default function MainPortalPage() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [serialSearch, setSerialSearch] = useState('');
  const [serialOptions, setSerialOptions] = useState<string[]>([]);
  const [selectedSerial, setSelectedSerial] = useState('');
  const [loadingSerials, setLoadingSerials] = useState(true);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [recordId, setRecordId] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [block, setBlock] = useState('');
  const [wardNo, setWardNo] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [poleNo, setPoleNo] = useState('');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [batterySerial, setBatterySerial] = useState('');
  const [luminarySerial, setLuminarySerial] = useState('');
  const [panelSerial, setPanelSerial] = useState('');
  const [simNo, setSimNo] = useState('');
  const [oldImagePath, setOldImagePath] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    const loadSerials = async () => {
      setLoadingSerials(true);
      try {
        const res = await mainPortalService.fetchRaw(BIHAR_MAIN_APIS.SSL_AMC.actions.serials);
        if (active) setSerialOptions(extractSerials(res));
      } catch (err: any) {
        if (active) setError(err?.message || 'Failed to load serial numbers.');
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
    setError('');
    setSuccess('');
    if (!serial) {
      setRecordId('');
      setStateVal('');
      setDistrict('');
      setBlock('');
      setWardNo('');
      setLatitude('');
      setLongitude('');
      setPoleNo('');
      setBeneficiaryName('');
      setBatterySerial('');
      setLuminarySerial('');
      setPanelSerial('');
      setSimNo('');
      setOldImagePath('');
      return;
    }

    setLoadingRecord(true);
    try {
      const res = await mainPortalService.fetchRaw(BIHAR_MAIN_APIS.SSL_AMC.actions.fetchRecords(serial));
      const rec = Array.isArray(res?.data) ? res.data[0] : res?.data ?? res?.record ?? res;
      if (!rec || typeof rec !== 'object') {
        setError('Record not found for selected serial number.');
        return;
      }
      setRecordId(String(rec.id ?? ''));
      setStateVal(String(rec.state ?? ''));
      setDistrict(String(rec.district ?? ''));
      setBlock(String(rec.block ?? ''));
      setWardNo(String(rec.ward_no ?? ''));
      setLatitude(String(rec.latitude ?? ''));
      setLongitude(String(rec.longitude ?? ''));
      setPoleNo(String(rec.pole_i_no ?? rec.pole_no ?? ''));
      setBeneficiaryName(String(rec.family_member_name ?? rec.beneficiary_name ?? ''));
      setBatterySerial(String(rec.battery_serial ?? ''));
      setLuminarySerial(String(rec.luminary_serial ?? ''));
      setPanelSerial(String(rec.panel_serial ?? ''));
      setSimNo(String(rec.sim_no ?? ''));
      setOldImagePath(String(rec.photo_url ?? rec.photo ?? ''));
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch SSL AMC record.');
    } finally {
      setLoadingRecord(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordId) {
      setError('कृपया पहले लाभार्थी आवेदन संख्या चुनें।');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('id', recordId);
      fd.append('pole_i_no', poleNo);
      fd.append('family_member_name', beneficiaryName);
      fd.append('battery_serial', batterySerial);
      fd.append('luminary_serial', luminarySerial);
      fd.append('panel_serial', panelSerial);
      fd.append('sim_no', simNo);
      fd.append('latitude', latitude);
      fd.append('longitude', longitude);
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      const res = await mainPortalService.submitForm(BIHAR_MAIN_APIS.SSL_AMC.update!, fd, 'POST');
      setSuccess(res?.message || 'SSL AMC details updated successfully.');
      setPhotoFile(null);
      if (fileRef.current) fileRef.current.value = '';
      if (selectedSerial) {
        await handleSelectSerial(selectedSerial);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update SSL AMC details.');
    } finally {
      setSubmitting(false);
    }
  };

  const oldImageUrl = resolveMainPortalMediaUrl(oldImagePath);

  return (
    <div className="ax-page">
      <PageHead
        title="SSL Pole Add Form"
        subtitle="Update Bihar SSL AMC pole and equipment details"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Bihar', href: '/state/bihar' },
          { label: 'SSL • SSL AMC' },
          { label: 'Add AMC Data' },
        ]}
        actions={
          <Link to="/main-portal/bihar/ssl/amc/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
            View AMCSSL Data
          </Link>
        }
      />

      {error && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 16 }}>
          <div className="ax-alert__text">{error}</div>
        </div>
      )}

      {success && (
        <div className="ax-alert ax-alert--success" style={{ marginBottom: 16 }}>
          <div className="ax-alert__text">{success}</div>
        </div>
      )}

      <section className="ax-card" aria-label="SSL Pole Add Form">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">SSL Pole Add Form</h2>
            <p className="ax-card__subtitle">लाभार्थी आवेदन संख्या चुनें और विवरण अपडेट करें</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 16,
              marginBottom: 20,
            }}
          >
            <div className="ax-field" style={{ gridColumn: '1 / -1' }}>
              <label className="ax-label" htmlFor="amcssl-serial-select">
                लाभार्थी आवेदन संख्या खोजें
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <input
                  type="text"
                  className="ax-input"
                  style={{ flex: '1 1 220px' }}
                  placeholder="सीरियल नंबर खोजें..."
                  value={serialSearch}
                  onChange={(e) => setSerialSearch(e.target.value)}
                />
                <select
                  id="amcssl-serial-select"
                  className="ax-select"
                  style={{ flex: '2 1 300px' }}
                  value={selectedSerial}
                  disabled={loadingSerials}
                  onChange={(e) => void handleSelectSerial(e.target.value)}
                >
                  <option value="">{loadingSerials ? 'Loading...' : 'Select...'}</option>
                  {filteredSerials.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {loadingRecord && (
                <small style={{ color: '#64748b', marginTop: 4 }}>Fetching record details…</small>
              )}
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-state">राज्य</label>
              <input id="amcssl-state" className="ax-input" value={stateVal} readOnly />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-district">ज़िला</label>
              <input id="amcssl-district" className="ax-input" value={district} readOnly />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-block">ब्लॉक</label>
              <input id="amcssl-block" className="ax-input" value={block} readOnly />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-ward">वार्ड नं.</label>
              <input id="amcssl-ward" className="ax-input" value={wardNo} readOnly />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-lat">अक्षांश</label>
              <input
                id="amcssl-lat"
                className="ax-input"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-lng">देशांतर</label>
              <input
                id="amcssl-lng"
                className="ax-input"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-pole">पोल नं.</label>
              <input
                id="amcssl-pole"
                className="ax-input"
                value={poleNo}
                onChange={(e) => setPoleNo(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-name">लाभार्थी का नाम</label>
              <input
                id="amcssl-name"
                className="ax-input"
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-battery">बैटरी सीरियल</label>
              <input
                id="amcssl-battery"
                className="ax-input"
                value={batterySerial}
                onChange={(e) => setBatterySerial(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-luminary">ल्यूमिनेरी सीरियल</label>
              <input
                id="amcssl-luminary"
                className="ax-input"
                value={luminarySerial}
                onChange={(e) => setLuminarySerial(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-panel">पैनल सीरियल</label>
              <input
                id="amcssl-panel"
                className="ax-input"
                value={panelSerial}
                onChange={(e) => setPanelSerial(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-sim">सिम नंबर</label>
              <input
                id="amcssl-sim"
                className="ax-input"
                value={simNo}
                onChange={(e) => setSimNo(e.target.value)}
              />
            </div>

            <div className="ax-field">
              <label className="ax-label">पुरानी छवि</label>
              {oldImageUrl ? (
                <a href={oldImageUrl} target="_blank" rel="noopener noreferrer">
                  <img
                    src={oldImageUrl}
                    alt="पुरानी छवि"
                    style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }}
                  />
                </a>
              ) : (
                <div style={{ padding: '10px 12px', border: '1px dashed #cbd5e1', borderRadius: 8, color: '#64748b', fontSize: 13 }}>
                  कोई छवि उपलब्ध नहीं है
                </div>
              )}
            </div>

            <div className="ax-field">
              <label className="ax-label" htmlFor="amcssl-photo">तस्विर अपलोड करें</label>
              <input
                id="amcssl-photo"
                ref={fileRef}
                type="file"
                accept="image/*"
                className="ax-input"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting || !recordId}>
              {submitting ? 'Saving…' : 'Submit'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
