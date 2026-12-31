import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  FloatingInput,
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
} from '../../shared/mainPortalUi';
import { mainPortalService, normalizeOptions } from '../../shared/mainPortalService';
import type { SelectOption } from '../../shared/mainPortalTypes';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS/Kashmir_Main_API';

interface ProductRow {
  product: string;
  unit: string;
  quantity: string;
}

const DEFAULT_UNITS: SelectOption[] = [
  { value: 'Nos', label: 'Nos' },
  { value: 'Pcs', label: 'Pcs' },
  { value: 'Set', label: 'Set' },
  { value: 'Meter', label: 'Meter' },
  { value: 'Kg', label: 'Kg' },
  { value: 'Box', label: 'Box' },
];

export default function MaterialDispatch() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || searchParams.get('site_id') || searchParams.get('srt_id') || '';
  const dispatchId = searchParams.get('dispatchId') || '';
  const isEditing = Boolean(dispatchId);

  const [siteName, setSiteName] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [concernPerson, setConcernPerson] = useState('');
  const [contact, setContact] = useState('');
  const [truckNumber, setTruckNumber] = useState('');
  const [challanNumber, setChallanNumber] = useState('');
  const [driverNumber, setDriverNumber] = useState('');
  const [warehouseName, setWarehouseName] = useState('');

  const [products, setProducts] = useState<ProductRow[]>([{ product: '', unit: '', quantity: '' }]);

  const [netMeterNumber, setNetMeterNumber] = useState('');
  const [solarMeterNumber, setSolarMeterNumber] = useState('');
  const [inverterNo, setInverterNo] = useState('');
  const [rmsLogerNumber, setRmsLogerNumber] = useState('');
  const [panelNumbers, setPanelNumbers] = useState<string[]>(['']);

  const [warehouseOptions, setWarehouseOptions] = useState<SelectOption[]>([]);
  const [productOptions, setProductOptions] = useState<SelectOption[]>([]);
  const [unitOptions, setUnitOptions] = useState<SelectOption[]>(DEFAULT_UNITS);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const dispatchApi = KASHMIR_MAIN_APIS.SRT_70MW.MATERIAL_DISPATCH;
    const updateFetchFn = dispatchApi.actions?.updateFetch;
    const initUrl = isEditing && typeof updateFetchFn === 'function'
      ? updateFetchFn(dispatchId)
      : siteId && dispatchApi.editFetch
        ? dispatchApi.editFetch(siteId)
        : dispatchApi.formInit;

    Promise.all([
      initUrl ? mainPortalService.fetchFormInit(initUrl, 'GET').catch(() => null) : Promise.resolve(null),
      siteId && KASHMIR_MAIN_APIS.SRT_70MW.editFetch
        ? mainPortalService.fetchRecord(KASHMIR_MAIN_APIS.SRT_70MW.editFetch(siteId)).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([initRes, siteRec]) => {
        if (!active) return;
        const initData = (initRes?.data || {}) as Record<string, any>;
        const siteObj =
          (siteRec as any)?.srt70mw ||
          (siteRec as any)?.record ||
          (siteRec as any)?.site ||
          (siteRec && typeof siteRec === 'object' ? siteRec : {});
        const initRec =
          initData.srt70mw || initData.record || initData.site || {};
        const rec = { ...siteObj, ...initRec } as Record<string, any>;

        if (rec && typeof rec === 'object') {
          if (rec.site_name || rec.beneficiary_name) {
            setSiteName(String(rec.site_name ?? rec.beneficiary_name ?? ''));
          }
          if (rec.m_dispatch_date || rec.material_i_date || rec.dispatch_date) {
            setDispatchDate(String(rec.m_dispatch_date ?? rec.material_i_date ?? rec.dispatch_date).slice(0, 10));
          }
          if (rec.c_person || rec.contact_person) {
            setConcernPerson(String(rec.c_person ?? rec.contact_person));
          }
          if (rec.c_contact || rec.contact_number) {
            setContact(String(rec.c_contact ?? rec.contact_number));
          }
          if (rec.nm_sm_no || rec.net_meter_number) setNetMeterNumber(String(rec.nm_sm_no ?? rec.net_meter_number));
          if (rec.solarmeter_no || rec.solar_meter_number) setSolarMeterNumber(String(rec.solarmeter_no ?? rec.solar_meter_number));
          if (rec.inverter_no) setInverterNo(String(rec.inverter_no));
          if (rec.loger_no || rec.rms_loger_number) setRmsLogerNumber(String(rec.loger_no ?? rec.rms_loger_number));
          if (rec.panel_no && !Array.isArray(initData.dispatchpanel)) {
            let parsedPanels: string[] = [];
            if (Array.isArray(rec.panel_no)) {
              parsedPanels = rec.panel_no.map((p: any) => String(p ?? '').trim()).filter(Boolean);
            } else if (typeof rec.panel_no === 'string' && rec.panel_no.trim()) {
              try {
                const jsonP = JSON.parse(rec.panel_no);
                if (Array.isArray(jsonP)) parsedPanels = jsonP.map((p: any) => String(p ?? '').trim()).filter(Boolean);
              } catch {
                parsedPanels = rec.panel_no.split(',').map((p: string) => p.trim()).filter(Boolean);
              }
            }
            if (parsedPanels.length > 0) setPanelNumbers(parsedPanels);
          }
        }

        const dm = initData.dispatchmaterial as Record<string, any> | undefined;
        if (dm && typeof dm === 'object') {
          if (dm.date || dm.dispatch_date) setDispatchDate(String(dm.date ?? dm.dispatch_date).slice(0, 10));
          if (dm.c_person) setConcernPerson(String(dm.c_person));
          if (dm.c_contact) setContact(String(dm.c_contact));
          if (dm.truck_no || dm.truck) setTruckNumber(String(dm.truck_no ?? dm.truck));
          if (dm.challan_no || dm.challan) setChallanNumber(String(dm.challan_no ?? dm.challan));
          if (dm.phone) setDriverNumber(String(dm.phone));
          if (dm.warehouse) setWarehouseName(String(dm.warehouse));
        }

        if (Array.isArray(initData.dispatches) && initData.dispatches.length > 0) {
          setProducts(
            initData.dispatches.map((d: Record<string, any>) => ({
              product: String(d.product ?? ''),
              unit: String(d.unit ?? ''),
              quantity: String(d.quantity ?? ''),
            }))
          );
        }

        if (Array.isArray(initData.dispatchpanel) && initData.dispatchpanel.length > 0) {
          setPanelNumbers(initData.dispatchpanel.map((p: any) => String(p?.panel_no ?? p ?? '')));
        }

        const wh = initData.warehouse || initData.warehouses || initData.warehouse_list;
        if (wh) setWarehouseOptions(normalizeOptions(wh));

        const pr = initData.products || initData.product || initData.product_list;
        if (pr) setProductOptions(normalizeOptions(pr));

        const un = initData.units || initData.unit || initData.unit_list;
        if (un) {
          const normalized = normalizeOptions(un);
          if (normalized.length > 0) setUnitOptions(normalized);
        }
      })
      .catch(() => {
        // Keep defaults if backend init is unavailable
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [siteId]);

  const handleProductChange = (idx: number, field: keyof ProductRow, val: string) => {
    setProducts((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const handleAddProductRow = () => {
    setProducts((prev) => [...prev, { product: '', unit: '', quantity: '' }]);
  };

  const handleRemoveProductRow = (idx: number) => {
    setProducts((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handlePanelChange = (idx: number, val: string) => {
    setPanelNumbers((prev) => prev.map((p, i) => (i === idx ? val : p)));
  };

  const handleAddPanel = () => {
    setPanelNumbers((prev) => [...prev, '']);
  };

  const handleRemovePanel = (idx: number) => {
    setPanelNumbers((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const hasInvalidProduct = products.some((p) => !p.product.trim() || !p.unit.trim() || !p.quantity.trim());
    if (hasInvalidProduct) {
      setErrorMsg('Please fill Product, Unit, and Quantity for all Product Requirement rows.');
      return;
    }

    const cleanedPanels = panelNumbers.map((p) => p.trim()).filter(Boolean);
    if (new Set(cleanedPanels).size !== cleanedPanels.length) {
      setErrorMsg('Panel numbers must be unique. Please remove duplicate panel numbers.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        id: isEditing ? dispatchId : siteId,
        dispatch_date: dispatchDate,
        panel_no: cleanedPanels,
        product: products.map((p) => p.product.trim()),
        quantity: products.map((p) => Number(p.quantity) || 0),
        unit: products.map((p) => p.unit.trim()),
        solarmeter_no: solarMeterNumber.trim(),
        nm_sm_no: netMeterNumber.trim(),
        loger_no: rmsLogerNumber.trim(),
        inverter_no: inverterNo.trim(),
        c_person: concernPerson.trim(),
        c_contact: contact.trim(),
        truck: truckNumber.trim(),
        challan: challanNumber.trim(),
        phone: driverNumber.trim(),
        warehouse: warehouseName,
      };

      const endpoint = isEditing
        ? KASHMIR_MAIN_APIS.SRT_70MW.MATERIAL_DISPATCH.update!
        : KASHMIR_MAIN_APIS.SRT_70MW.MATERIAL_DISPATCH.create!;
      const res = await mainPortalService.submitForm(endpoint, payload, 'POST');
      setSuccessMsg(res?.message || 'Material dispatch saved successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        navigate('/main-portal/kashmir/srt-70mw/view');
      }, 900);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save material dispatch.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>
      <PageHead
        title="Material Dispatch — Kashmir SRT 70MW"
        subtitle="Dispatch material, meters, inverter, RMS logger & panels for Kashmir 70MW SRT site"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Kashmir', href: '/state/kashmir' },
          { label: 'Kashmir SRT 70MW', href: '/main-portal/kashmir/srt-70mw/view' },
          { label: 'Material Dispatch' },
        ]}
        actions={
          <Link to="/main-portal/kashmir/srt-70mw/view" className="ax-btn ax-btn--secondary">
            ← Back to View Data
          </Link>
        }
      />

      <StatusFeedbackBanners
        successMsg={successMsg}
        errorMsg={errorMsg}
        onClearSuccess={() => setSuccessMsg('')}
        onClearError={() => setErrorMsg('')}
      />

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title" style={{ margin: 0 }}>
              Kashmir SRT 70MW — Material Dispatch
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
              The field labels marked with * are required input fields.
            </p>
          </div>
          {loading && <span className="ax-badge ax-badge--soft ax-badge--info">Loading site details...</span>}
        </div>

        <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Dispatch & Transport Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <FloatingInput
              id="md_site_name"
              name="site_name"
              label="Site Name"
              required
              readOnly
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="Enter Site Name"
              style={{ background: 'var(--ax-bg-subtle)', cursor: 'not-allowed' }}
            />
            <FloatingInput
              id="md_dispatch_date"
              name="dispatch_date"
              label="Dispatch Date"
              type="date"
              required
              value={dispatchDate}
              onChange={(e) => setDispatchDate(e.target.value)}
            />
            <FloatingInput
              id="md_concern_person"
              name="c_person"
              label="Concern Person"
              required
              value={concernPerson}
              onChange={(e) => setConcernPerson(e.target.value)}
              placeholder="Enter the Name"
            />
            <FloatingInput
              id="md_contact"
              name="c_contact"
              label="Contact"
              type="tel"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Enter Contact Number"
            />
            <FloatingInput
              id="md_truck_number"
              name="truck"
              label="Truck Number"
              required
              value={truckNumber}
              onChange={(e) => setTruckNumber(e.target.value)}
              placeholder="Enter Truck Number"
            />
            <FloatingInput
              id="md_challan_number"
              name="challan"
              label="Challan Number"
              required
              value={challanNumber}
              onChange={(e) => setChallanNumber(e.target.value)}
              placeholder="Enter Challan Number"
            />
            <FloatingInput
              id="md_driver_number"
              name="phone"
              label="Driver Number"
              required
              value={driverNumber}
              onChange={(e) => setDriverNumber(e.target.value)}
              placeholder="Enter Driver Number"
            />
            <div className="ax-float">
              <select
                id="md_warehouse_name"
                className="ax-float__input"
                required
                value={warehouseName}
                onChange={(e) => setWarehouseName(e.target.value)}
              >
                <option value="">-- Select Warehouse --</option>
                {warehouseOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <label htmlFor="md_warehouse_name" className="ax-float__label floating">
                Warehouse Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>
          </div>

          {/* Product Requirement Table */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <label style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                Product Requirement <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={handleAddProductRow}
              >
                + Add Product Row
              </button>
            </div>
            <div className="ax-table-wrap" style={{ border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 10 }}>
              <table className="ax-table">
                <thead>
                  <tr>
                    <th className="ax-table__th">Product</th>
                    <th className="ax-table__th">Unit</th>
                    <th className="ax-table__th">Quantity</th>
                    <th className="ax-table__th" style={{ width: 90, textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((row, idx) => (
                    <tr key={idx}>
                      <td className="ax-table__td">
                        {productOptions.length > 0 ? (
                          <select
                            className="ax-input"
                            required
                            value={row.product}
                            onChange={(e) => handleProductChange(idx, 'product', e.target.value)}
                          >
                            <option value="">-- Choose Product --</option>
                            {productOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="ax-input"
                            required
                            placeholder="-- Choose Product --"
                            value={row.product}
                            onChange={(e) => handleProductChange(idx, 'product', e.target.value)}
                          />
                        )}
                      </td>
                      <td className="ax-table__td">
                        <select
                          className="ax-input"
                          required
                          value={row.unit}
                          onChange={(e) => handleProductChange(idx, 'unit', e.target.value)}
                        >
                          <option value="">-- Select Unit --</option>
                          {unitOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="ax-table__td">
                        <input
                          type="number"
                          className="ax-input"
                          required
                          min={1}
                          placeholder="Enter Quantity"
                          value={row.quantity}
                          onChange={(e) => handleProductChange(idx, 'quantity', e.target.value)}
                        />
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="ax-btn ax-btn--danger ax-btn--xs"
                          disabled={products.length === 1}
                          onClick={() => handleRemoveProductRow(idx)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Equipment Serial Numbers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <FloatingInput
              id="md_net_meter_number"
              name="nm_sm_no"
              label="Net Meter/Smart Meter Number"
              required
              value={netMeterNumber}
              onChange={(e) => setNetMeterNumber(e.target.value)}
              placeholder="Enter Net/Smart Meter Number"
            />
            <FloatingInput
              id="md_solar_meter_number"
              name="solarmeter_no"
              label="Solar Meter Number"
              required
              value={solarMeterNumber}
              onChange={(e) => setSolarMeterNumber(e.target.value)}
              placeholder="Enter Solar Meter Number"
            />
            <FloatingInput
              id="md_inverter_no"
              name="inverter_no"
              label="Inverter No"
              required
              value={inverterNo}
              onChange={(e) => setInverterNo(e.target.value)}
              placeholder="Enter Inverter Number"
            />
            <FloatingInput
              id="md_rms_loger_number"
              name="loger_no"
              label="RMS Loger Number"
              required
              value={rmsLogerNumber}
              onChange={(e) => setRmsLogerNumber(e.target.value)}
              placeholder="Enter RMS Loger Number"
            />
          </div>

          {/* Panel Numbers */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>Panel Numbers</span>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={handleAddPanel}
              >
                + Add Panel
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              {panelNumbers.map((panelVal, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <FloatingInput
                      id={`md_panel_no_${idx + 1}`}
                      name={`panel_no_${idx + 1}`}
                      label={`Panel No ${idx + 1}`}
                      value={panelVal}
                      onChange={(e) => handlePanelChange(idx, e.target.value)}
                      placeholder="Enter Panel Number"
                    />
                  </div>
                  {panelNumbers.length > 1 && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--danger ax-btn--xs"
                      onClick={() => handleRemovePanel(idx)}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="ax-card__footer"
          style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '16px 24px' }}
        >
          <Link to="/main-portal/kashmir/srt-70mw/view" className="ax-btn ax-btn--secondary">
            Cancel
          </Link>
          <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Material Dispatch →'}
          </button>
        </div>
      </form>
    </div>
  );
}
