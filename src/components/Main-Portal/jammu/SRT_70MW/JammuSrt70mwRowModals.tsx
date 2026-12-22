import { useEffect, useState, type FormEvent } from 'react';
import { Modal, StatusFeedbackBanners } from '../../../Vendor-Management/up/Installation/upInstallationShared';
import { JAMMU_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import type { MainPortalRecord } from '../../shared/mainPortalTypes';

export type JammuSrt70mwModalMode =
  | 'view-dispatch'
  | 'edit-dispatch'
  | 'excel-import'
  | 'add-amc'
  | 'view-amc'
  | null;

interface Props {
  mode: JammuSrt70mwModalMode;
  row: MainPortalRecord | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function JammuSrt70mwRowModals({ mode, row, onClose, onUpdated }: Props) {
  const siteId = String(row?.id ?? row?.uid ?? '');
  const siteName = String(row?.site_name ?? row?.site_code ?? `#${siteId}`);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // View Dispatch State
  const [dispatchData, setDispatchData] = useState<Record<string, any> | null>(null);

  // Edit / Add Dispatch State
  const [isUpdateDispatch, setIsUpdateDispatch] = useState(false);
  const [dispatchId, setDispatchId] = useState<string>('');
  const [warehouses, setWarehouses] = useState<string[]>([]);
  const [products, setProducts] = useState<Array<{ id: number; name: string; warehouse?: string }>>([]);
  const [dForm, setDForm] = useState({
    dispatch_date: '',
    warehouse: '',
    truck: '',
    challan: '',
    c_person: '',
    c_contact: '',
    phone: '',
    solarmeter_no: '',
    nm_sm_no: '',
    loger_no: '',
    inverter_no: '',
  });
  const [panelRows, setPanelRows] = useState<Array<{ id: string; panel_no: string }>>([
    { id: '', panel_no: '' },
  ]);
  const [matRows, setMatRows] = useState<
    Array<{ id: string; product: string; quantity: string; unit: string }>
  >([{ id: '', product: '', quantity: '', unit: 'Nos' }]);

  // Excel Import State
  const [panelFile, setPanelFile] = useState<File | null>(null);

  // AMC State
  const [fullSiteRecord, setFullSiteRecord] = useState<Record<string, any> | null>(null);
  const [amcFlags, setAmcFlags] = useState<Record<string, string>>({
    amc1pay4: '0',
    amc2pay4: '0',
    amc3pay4: '0',
    amc4pay4: '0',
    amc5pay4: '0',
  });

  useEffect(() => {
    if (!mode || !siteId) return;
    setErrorMsg('');
    setSuccessMsg('');
    setPanelFile(null);

    if (mode === 'view-dispatch') {
      setLoading(true);
      mainPortalService
        .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.actions.viewDispatch(siteId))
        .then((rec) => setDispatchData(rec || {}))
        .catch(() => setErrorMsg('Unable to fetch dispatch details.'))
        .finally(() => setLoading(false));
      return;
    }

    if (mode === 'edit-dispatch') {
      setLoading(true);
      mainPortalService
        .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchUpdate(siteId))
        .then(async (rawRec) => {
          const rec = (rawRec || {}) as Record<string, any>;
          const dm = rec.dispatchmaterial || (Array.isArray(rec.dispatches) ? rec.dispatches[0] : null);
          if (dm && dm.id) {
            setIsUpdateDispatch(true);
            setDispatchId(String(dm.id));
            setDForm({
              dispatch_date: String(dm.date ?? dm.dispatch_date ?? '').slice(0, 10),
              warehouse: String(dm.warehouse ?? ''),
              truck: String(dm.truck_no ?? dm.truck ?? ''),
              challan: String(dm.challan_no ?? dm.challan ?? ''),
              c_person: String(dm.concern_person ?? dm.c_person ?? ''),
              c_contact: String(dm.concern_person_conatct ?? dm.concern_person_contact ?? dm.c_contact ?? ''),
              phone: String(dm.driver_no ?? dm.phone ?? ''),
              solarmeter_no: String(dm.solarmeter_no ?? ''),
              nm_sm_no: String(dm.nm_sm_no ?? ''),
              loger_no: String(dm.loger_no ?? ''),
              inverter_no: String(dm.inverter_no ?? ''),
            });
            const panels = Array.isArray(rec.dispatchpanel) ? rec.dispatchpanel : [];
            setPanelRows(
              panels.length > 0
                ? panels.map((p: any) => ({ id: String(p.id ?? ''), panel_no: String(p.panel_no ?? '') }))
                : [{ id: '', panel_no: '' }]
            );
            const firstDispMats =
              Array.isArray(rec.dispatches) && Array.isArray(rec.dispatches[0]?.material)
                ? rec.dispatches[0].material
                : [];
            const mats =
              Array.isArray(dm.material) && dm.material.length > 0 ? dm.material : firstDispMats;
            setMatRows(
              mats.length > 0
                ? mats.map((m: any) => ({
                    id: String(m.id ?? ''),
                    product: String(m.product ?? ''),
                    quantity: String(m.quantity ?? ''),
                    unit: String(m.unit ?? 'Nos'),
                  }))
                : [{ id: '', product: '', quantity: '', unit: 'Nos' }]
            );
          } else {
            // Fallback to fresh dispatch metadata
            const addRec = (await mainPortalService.fetchRecord(
              JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatch(siteId)
            )) as Record<string, any> | null;
            if (addRec) Object.assign(rec, addRec);
            setIsUpdateDispatch(false);
            setDispatchId('');
            setDForm({
              dispatch_date: new Date().toISOString().slice(0, 10),
              warehouse: '',
              truck: '',
              challan: '',
              c_person: '',
              c_contact: '',
              phone: '',
              solarmeter_no: '',
              nm_sm_no: '',
              loger_no: '',
              inverter_no: '',
            });
            setPanelRows([{ id: '', panel_no: '' }]);
            setMatRows([{ id: '', product: '', quantity: '', unit: 'Nos' }]);
          }
          const whList = Array.isArray(rec.warehouse)
            ? rec.warehouse.map((w: any) => String(w.warehouse ?? w.name ?? w)).filter(Boolean)
            : [];
          setWarehouses(whList);
          const prodList = Array.isArray(rec.products) ? rec.products : [];
          setProducts(prodList);
        })
        .catch(() => setErrorMsg('Unable to load dispatch form metadata.'))
        .finally(() => setLoading(false));
      return;
    }

    if (mode === 'add-amc' || mode === 'view-amc') {
      setLoading(true);
      mainPortalService
        .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.editFetch(siteId))
        .then((rawRec) => {
          const rec = (rawRec?.srt70mw || rawRec || row || {}) as Record<string, any>;
          setFullSiteRecord(rec);
          setAmcFlags({
            amc1pay4: String(rec.amc1pay4 ?? '0'),
            amc2pay4: String(rec.amc2pay4 ?? '0'),
            amc3pay4: String(rec.amc3pay4 ?? '0'),
            amc4pay4: String(rec.amc4pay4 ?? '0'),
            amc5pay4: String(rec.amc5pay4 ?? '0'),
          });
        })
        .catch(() => {
          if (row) {
            setFullSiteRecord(row);
            setAmcFlags({
              amc1pay4: String(row.amc1pay4 ?? '0'),
              amc2pay4: String(row.amc2pay4 ?? '0'),
              amc3pay4: String(row.amc3pay4 ?? '0'),
              amc4pay4: String(row.amc4pay4 ?? '0'),
              amc5pay4: String(row.amc5pay4 ?? '0'),
            });
          }
        })
        .finally(() => setLoading(false));
    }
  }, [mode, siteId, row]);

  if (!mode || !row) return null;

  const handleDispatchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const cleanPanels = panelRows.filter((p) => p.panel_no.trim() !== '');
      const cleanMats = matRows.filter((m) => m.product !== '' || m.quantity !== '');
      const payload: Record<string, any> = {
        id: isUpdateDispatch ? Number(dispatchId) || dispatchId : Number(siteId) || siteId,
        ...dForm,
        panel_no: cleanPanels.map((p) => p.panel_no.trim()),
        product: cleanMats.map((m) => Number(m.product) || m.product),
        quantity: cleanMats.map((m) => Number(m.quantity) || m.quantity),
        unit: cleanMats.map((m) => m.unit || 'Nos'),
      };
      if (isUpdateDispatch) {
        payload.panel_id = cleanPanels.map((p) => (p.id ? Number(p.id) || p.id : ''));
        payload.material_id = cleanMats.map((m) => (m.id ? Number(m.id) || m.id : ''));
      }
      const endpoint = isUpdateDispatch
        ? JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchUpdateStore
        : JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchStore;
      const res = await mainPortalService.submitForm(endpoint, payload, 'POST');
      setSuccessMsg(res?.message || 'Dispatch saved successfully!');
      onUpdated();
      setTimeout(() => onClose(), 800);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save dispatch.');
    } finally {
      setSaving(false);
    }
  };

  const handleExcelImportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!panelFile) {
      setErrorMsg('Please select an Excel or CSV file.');
      return;
    }
    const ext = panelFile.name.split('.').pop()?.toLowerCase() || '';
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      setErrorMsg('Invalid file type. Please upload a .xlsx, .xls, or .csv file.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const fd = new FormData();
      fd.append('id', siteId);
      fd.append('panel_file', panelFile);
      const res = await mainPortalService.submitForm(
        JAMMU_MAIN_APIS.SRT_70MW.actions.excelImportStore,
        fd,
        'POST'
      );
      setSuccessMsg(res?.message || 'Panel numbers imported successfully!');
      onUpdated();
      setTimeout(() => onClose(), 900);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Panel Excel import failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleAmcSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const base = fullSiteRecord || row || {};
      const fd = new FormData();
      fd.append('id', siteId);
      const scalarFields = [
        'district',
        'location',
        'volume',
        'site_name',
        'dept_name',
        'site_code',
        'feasible_site',
        'wo_no',
        'wo_date',
        'loa_no',
        'phase',
        'sanction_load',
        'plant_sc',
        'connection_phase',
        'ca_no',
        'pay70',
        'pay10',
        'material_status',
        'm_dispatch_date',
        'site_inst_status',
        'metering_status',
        'rms_status',
        'inst_verify_status',
        'inst_claim_status',
        'inst_pay80_status',
        'inst_doc_submit',
        'inst_pay20_status',
      ];
      scalarFields.forEach((k) => {
        if (base[k] !== undefined && base[k] !== null && base[k] !== '') {
          fd.append(k, String(base[k]));
        }
      });
      Object.entries(amcFlags).forEach(([k, v]) => fd.append(k, v));
      const res = await mainPortalService.submitForm(JAMMU_MAIN_APIS.SRT_70MW.update, fd, 'POST');
      setSuccessMsg(res?.message || 'AMC status updated successfully!');
      onUpdated();
      setTimeout(() => onClose(), 800);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update AMC status.');
    } finally {
      setSaving(false);
    }
  };

  const titleMap: Record<Exclude<JammuSrt70mwModalMode, null>, string> = {
    'view-dispatch': `View Dispatch — ${siteName}`,
    'edit-dispatch': `${isUpdateDispatch ? 'Edit' : 'Add'} Dispatch — ${siteName}`,
    'excel-import': `Excel Panel Import — ${siteName}`,
    'add-amc': `Add / Update AMC — ${siteName}`,
    'view-amc': `View AMC Details — ${siteName}`,
  };

  return (
    <Modal open={Boolean(mode)} title={titleMap[mode]} onClose={onClose}>
      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      {loading ? (
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--ax-text-muted)' }}>
          Loading...
        </div>
      ) : mode === 'view-dispatch' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(() => {
            const dm =
              dispatchData?.dispatchmaterial ||
              (Array.isArray(dispatchData?.dispatches) ? dispatchData.dispatches[0] : null);
            const dispatches = Array.isArray(dispatchData?.dispatches) ? dispatchData.dispatches : [];
            const panels = Array.isArray(dispatchData?.dispatchpanel) ? dispatchData.dispatchpanel : [];
            if (!dm && dispatches.length === 0 && panels.length === 0) {
              return (
                <div style={{ padding: 16, color: 'var(--ax-text-muted)' }}>
                  No dispatch record found for this site yet.
                </div>
              );
            }
            return (
              <>
                {dm && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                      gap: 10,
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--ax-surface-alt, #f8fafc)',
                      border: '1px solid var(--ax-border)',
                    }}
                  >
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Challan No</small><div style={{ fontWeight: 600 }}>{dm.challan_no || '—'}</div></div>
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Dispatch Date</small><div style={{ fontWeight: 600 }}>{dm.date || dm.dispatch_date || '—'}</div></div>
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Warehouse</small><div style={{ fontWeight: 600 }}>{dm.warehouse || '—'}</div></div>
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Truck No</small><div style={{ fontWeight: 600 }}>{dm.truck_no || '—'}</div></div>
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Concern Person</small><div style={{ fontWeight: 600 }}>{dm.c_person || '—'}</div></div>
                    <div><small style={{ color: 'var(--ax-text-muted)' }}>Contact</small><div style={{ fontWeight: 600 }}>{dm.c_contact || '—'}</div></div>
                  </div>
                )}
                {dispatches.some((d: any) => Array.isArray(d.material) && d.material.length > 0) && (
                  <div className="ax-table-wrap">
                    <table className="ax-table">
                      <thead>
                        <tr>
                          <th className="ax-table__th">Product</th>
                          <th className="ax-table__th">Quantity</th>
                          <th className="ax-table__th">Unit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dispatches.flatMap((d: any) =>
                          (Array.isArray(d.material) ? d.material : []).map((m: any, idx: number) => (
                            <tr key={`${d.id}-${idx}`} className="ax-table__row">
                              <td className="ax-table__td">{m.product_name || m.product}</td>
                              <td className="ax-table__td">{m.quantity}</td>
                              <td className="ax-table__td">{m.unit}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
                {panels.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Dispatched Panel Numbers ({panels.length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                      {panels.map((p: any, i: number) => (
                        <span
                          key={p.id || i}
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 12,
                            padding: '3px 8px',
                            borderRadius: 6,
                            background: '#f1f5f9',
                            border: '1px solid #cbd5e1',
                          }}
                        >
                          {p.panel_no}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      ) : mode === 'edit-dispatch' ? (
        <form onSubmit={handleDispatchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <label style={{ fontSize: 12 }}>Dispatch Date *<input type="date" required className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.dispatch_date} onChange={(e) => setDForm({ ...dForm, dispatch_date: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Warehouse
              <select className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.warehouse} onChange={(e) => setDForm({ ...dForm, warehouse: e.target.value })}>
                <option value="">-- Select Warehouse --</option>
                {warehouses.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </label>
            <label style={{ fontSize: 12 }}>Truck No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.truck} onChange={(e) => setDForm({ ...dForm, truck: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Challan No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.challan} onChange={(e) => setDForm({ ...dForm, challan: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Concern Person<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.c_person} onChange={(e) => setDForm({ ...dForm, c_person: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Contact<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.c_contact} onChange={(e) => setDForm({ ...dForm, c_contact: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Driver Phone<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.phone} onChange={(e) => setDForm({ ...dForm, phone: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Solar Meter No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.solarmeter_no} onChange={(e) => setDForm({ ...dForm, solarmeter_no: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Net/Smart Meter No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.nm_sm_no} onChange={(e) => setDForm({ ...dForm, nm_sm_no: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>RMS Loger No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.loger_no} onChange={(e) => setDForm({ ...dForm, loger_no: e.target.value })} /></label>
            <label style={{ fontSize: 12 }}>Inverter No<input type="text" className="ax-float__input" style={{ height: 38, marginTop: 4 }} value={dForm.inverter_no} onChange={(e) => setDForm({ ...dForm, inverter_no: e.target.value })} /></label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <strong style={{ fontSize: 12.5 }}>Products</strong>
            <button type="button" className="ax-btn ax-btn--outline ax-btn--xs" onClick={() => setMatRows([...matRows, { id: '', product: '', quantity: '', unit: 'Nos' }])}>+ Add Product</button>
          </div>
          {matRows.map((m, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, alignItems: 'center' }}>
              <select className="ax-float__input" style={{ height: 36 }} value={m.product} onChange={(e) => { const n = [...matRows]; n[idx].product = e.target.value; setMatRows(n); }}>
                <option value="">-- Select Product --</option>
                {products.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
              </select>
              <input type="number" placeholder="Qty" className="ax-float__input" style={{ height: 36 }} value={m.quantity} onChange={(e) => { const n = [...matRows]; n[idx].quantity = e.target.value; setMatRows(n); }} />
              <input type="text" placeholder="Unit" className="ax-float__input" style={{ height: 36 }} value={m.unit} onChange={(e) => { const n = [...matRows]; n[idx].unit = e.target.value; setMatRows(n); }} />
              {matRows.length > 1 && <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setMatRows(matRows.filter((_, i) => i !== idx))}>×</button>}
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <strong style={{ fontSize: 12.5 }}>Panel Numbers</strong>
            <button type="button" className="ax-btn ax-btn--outline ax-btn--xs" onClick={() => setPanelRows([...panelRows, { id: '', panel_no: '' }])}>+ Add Panel</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}>
            {panelRows.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 4 }}>
                <input type="text" placeholder={`Panel #${idx + 1}`} className="ax-float__input" style={{ height: 36 }} value={p.panel_no} onChange={(e) => { const n = [...panelRows]; n[idx].panel_no = e.target.value; setPanelRows(n); }} />
                {panelRows.length > 1 && <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={() => setPanelRows(panelRows.filter((_, i) => i !== idx))}>×</button>}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={saving}>{saving ? 'Saving...' : 'Save Dispatch'}</button>
          </div>
        </form>
      ) : mode === 'excel-import' ? (
        <form onSubmit={handleExcelImportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, color: 'var(--ax-text-muted)' }}>
              Upload Excel/CSV (<code>.xlsx</code>, <code>.xls</code>, <code>.csv</code>) with panel serial numbers for <b>{siteName}</b>.
            </div>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => {
                const blob = new Blob(['\ufeffpanel_no\r\nPN001\r\n'], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'jammu-panel-import-sample.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
            >
              Download Sample CSV
            </button>
          </div>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            required
            onChange={(e) => setPanelFile(e.target.files?.[0] ?? null)}
          />
          {panelFile && (
            <div style={{ fontSize: 12, color: 'var(--ax-text-muted)' }}>
              Selected: <strong>{panelFile.name}</strong>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={saving}>{saving ? 'Uploading...' : 'Upload Panels'}</button>
          </div>
        </form>
      ) : mode === 'add-amc' ? (
        <form onSubmit={handleAmcSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
            {[
              { key: 'amc1pay4', label: '1st AMC 4%' },
              { key: 'amc2pay4', label: '2nd AMC 4%' },
              { key: 'amc3pay4', label: '3rd AMC 4%' },
              { key: 'amc4pay4', label: '4th AMC 4%' },
              { key: 'amc5pay4', label: '5th AMC 4%' },
            ].map((item) => (
              <label key={item.key} style={{ fontSize: 12.5, fontWeight: 600 }}>
                {item.label}
                <select
                  className="ax-float__input"
                  style={{ height: 38, marginTop: 4 }}
                  value={amcFlags[item.key] ?? '0'}
                  onChange={(e) => setAmcFlags((prev) => ({ ...prev, [item.key]: e.target.value }))}
                >
                  <option value="0">NO (Pending)</option>
                  <option value="1">YES (Done)</option>
                </select>
              </label>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="ax-btn ax-btn--primary ax-btn--sm" disabled={saving}>{saving ? 'Saving...' : 'Save AMC'}</button>
          </div>
        </form>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
          {[
            { key: 'amc1pay4', label: '1st AMC 4%' },
            { key: 'amc2pay4', label: '2nd AMC 4%' },
            { key: 'amc3pay4', label: '3rd AMC 4%' },
            { key: 'amc4pay4', label: '4th AMC 4%' },
            { key: 'amc5pay4', label: '5th AMC 4%' },
          ].map((item) => {
            const done = String(amcFlags[item.key]) === '1';
            return (
              <div
                key={item.key}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--ax-border)',
                  background: 'var(--ax-surface-alt, #f8fafc)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--ax-text-muted)', marginBottom: 6 }}>{item.label}</div>
                <span className={`ax-badge ax-badge--soft ax-badge--${done ? 'success' : 'warning'} ax-badge--pill`}>
                  {done ? 'YES (Done)' : 'NO (Pending)'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
