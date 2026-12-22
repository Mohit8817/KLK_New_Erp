import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  FloatingInput,
  StatusFeedbackBanners,
} from '../../shared/mainPortalUi';
import { FORM_EXTRA_CSS } from '../../shared/MainPortalFormTemplate';
import { mainPortalService, normalizeOptions } from '../../shared/mainPortalService';
import type { SelectOption } from '../../shared/mainPortalTypes';
import { JAMMU_MAIN_APIS } from '../../Main_Portal_APIS';

interface MaterialRow {
  id: string;
  product: string;
  unit: string;
  quantity: string;
}

interface PanelRow {
  id: string;
  panel_no: string;
}

const DEFAULT_UNITS: SelectOption[] = [
  { value: 'Nos', label: 'Nos' },
  { value: 'Pcs', label: 'Pcs' },
  { value: 'Set', label: 'Set' },
  { value: 'Meter', label: 'Meter' },
  { value: 'Kg', label: 'Kg' },
  { value: 'Box', label: 'Box' },
];

export function SiteMaterialDispatchForm({ readOnly }: { readOnly: boolean }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const siteNameParam = searchParams.get('name') || '';

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [siteName, setSiteName] = useState(siteNameParam);
  const [dispatchId, setDispatchId] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [concernPerson, setConcernPerson] = useState('');
  const [contact, setContact] = useState('');
  const [truckNumber, setTruckNumber] = useState('');
  const [challanNumber, setChallanNumber] = useState('');
  const [driverNumber, setDriverNumber] = useState('');
  const [warehouseName, setWarehouseName] = useState('');

  const [products, setProducts] = useState<MaterialRow[]>([
    { id: '', product: '', unit: 'Nos', quantity: '' },
  ]);

  const [netMeterNumber, setNetMeterNumber] = useState('');
  const [solarMeterNumber, setSolarMeterNumber] = useState('');
  const [inverterNo, setInverterNo] = useState('');
  const [rmsLogerNumber, setRmsLogerNumber] = useState('');
  const [panelRows, setPanelRows] = useState<PanelRow[]>([{ id: '', panel_no: '' }]);

  const [warehouseOptions, setWarehouseOptions] = useState<SelectOption[]>([]);
  const [productOptions, setProductOptions] = useState<SelectOption[]>([]);
  const [unitOptions, setUnitOptions] = useState<SelectOption[]>(DEFAULT_UNITS);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (!siteId) {
      setErrorMsg('Site ID is missing.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMsg('');

    const load = async () => {
      try {
        let rec = (await mainPortalService
          .fetchRecord(JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchUpdate(siteId))
          .catch(() => null)) as Record<string, any> | null;

        if (!rec || (!rec.srt70mw && !rec.dispatchmaterial && !rec.warehouse)) {
          const fallback = (await mainPortalService
            .fetchRecord(
              readOnly
                ? JAMMU_MAIN_APIS.SRT_70MW.actions.viewDispatch(siteId)
                : JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatch(siteId)
            )
            .catch(() => ({}))) as Record<string, any>;
          rec = fallback;
        }

        if (!active || !rec) return;

        const siteObj = (rec.srt70mw || rec.site || {}) as Record<string, any>;
        if (siteObj.site_name || siteNameParam) {
          setSiteName(String(siteObj.site_name || siteNameParam || ''));
        }

        const wh = rec.warehouse || rec.warehouses;
        if (wh) setWarehouseOptions(normalizeOptions(wh));

        const pr = rec.products || rec.product;
        if (pr) setProductOptions(normalizeOptions(pr));

        const un = rec.units || rec.unit;
        if (un) {
          const normalized = normalizeOptions(un);
          if (normalized.length > 0) setUnitOptions(normalized);
        }

        const dispatchesArr = Array.isArray(rec.dispatches) ? rec.dispatches : [];
        const dm = (rec.dispatchmaterial || dispatchesArr[0] || null) as Record<string, any> | null;

        if (dm && typeof dm === 'object') {
          if (dm.id) setDispatchId(String(dm.id));
          if (dm.date || dm.dispatch_date) setDispatchDate(String(dm.date ?? dm.dispatch_date).slice(0, 10));
          setConcernPerson(String(dm.c_person ?? dm.concern_person ?? ''));
          setContact(String(dm.c_contact ?? dm.concern_person_conatct ?? dm.concern_person_contact ?? ''));
          setTruckNumber(String(dm.truck_no ?? dm.truck ?? ''));
          setChallanNumber(String(dm.challan_no ?? dm.challan ?? ''));
          setDriverNumber(String(dm.driver_no ?? dm.phone ?? ''));
          setWarehouseName(String(dm.warehouse ?? ''));
          setNetMeterNumber(String(dm.nm_sm_no ?? siteObj.nm_sm_no ?? ''));
          setSolarMeterNumber(String(dm.solarmeter_no ?? siteObj.solarmeter_no ?? ''));
          setInverterNo(String(dm.inverter_no ?? siteObj.inverter_no ?? ''));
          setRmsLogerNumber(String(dm.loger_no ?? siteObj.loger_no ?? ''));
        } else if (!readOnly) {
          setDispatchDate(new Date().toISOString().slice(0, 10));
          setNetMeterNumber(String(siteObj.nm_sm_no ?? ''));
          setSolarMeterNumber(String(siteObj.solarmeter_no ?? ''));
          setInverterNo(String(siteObj.inverter_no ?? ''));
          setRmsLogerNumber(String(siteObj.loger_no ?? ''));
        }

        const matList = Array.isArray(dispatchesArr[0]?.material)
          ? dispatchesArr[0].material
          : Array.isArray(dispatchesArr) && dispatchesArr.some((d: any) => d?.product !== undefined)
            ? dispatchesArr
            : [];

        if (matList.length > 0) {
          setProducts(
            matList.map((m: Record<string, any>) => ({
              id: String(m.id ?? ''),
              product: String(m.product ?? ''),
              unit: String(m.unit ?? 'Nos'),
              quantity: String(m.quantity ?? ''),
            }))
          );
        }

        const panels = Array.isArray(rec.dispatchpanel) ? rec.dispatchpanel : [];
        if (panels.length > 0) {
          setPanelRows(
            panels.map((p: any) => ({
              id: String(p?.id ?? ''),
              panel_no: String(p?.panel_no ?? p ?? ''),
            }))
          );
        } else if (readOnly) {
          setPanelRows([
            { id: '', panel_no: '' },
            { id: '', panel_no: '' },
            { id: '', panel_no: '' },
            { id: '', panel_no: '' },
            { id: '', panel_no: '' },
          ]);
        }
      } catch (err: any) {
        if (active) setErrorMsg(err?.message || 'Unable to load dispatch details.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [readOnly, siteId, siteNameParam]);

  const handleProductChange = (idx: number, field: keyof MaterialRow, val: string) => {
    setProducts((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const handleAddProductRow = () => {
    setProducts((prev) => [...prev, { id: '', product: '', unit: 'Nos', quantity: '' }]);
  };

  const handleRemoveProductRow = (idx: number) => {
    setProducts((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handlePanelChange = (idx: number, val: string) => {
    setPanelRows((prev) => prev.map((row, i) => (i === idx ? { ...row, panel_no: val } : row)));
  };

  const handleAddPanel = () => {
    setPanelRows((prev) => [...prev, { id: '', panel_no: '' }]);
  };

  const handleRemovePanel = (idx: number) => {
    setPanelRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (readOnly) return;

    setErrorMsg('');
    setSuccessMsg('');

    const validProducts = products.filter((p) => p.product.trim() || p.quantity.trim());
    const hasInvalidProduct =
      validProducts.length > 0 &&
      validProducts.some((p) => !p.product.trim() || !p.unit.trim() || !p.quantity.trim());
    if (hasInvalidProduct) {
      setErrorMsg('Please fill Product, Unit, and Quantity for all Product Requirement rows.');
      return;
    }

    const activePanels = panelRows
      .map((p) => ({ id: p.id.trim(), panel_no: p.panel_no.trim() }))
      .filter((p) => p.panel_no.length > 0);
    const panelNames = activePanels.map((p) => p.panel_no);
    if (new Set(panelNames).size !== panelNames.length) {
      setErrorMsg('Duplicate panel numbers found. Please remove duplicate panel numbers.');
      return;
    }
    if (dispatchId && activePanels.length === 0) {
      setErrorMsg('Please enter at least one Panel Number.');
      return;
    }

    setSubmitting(true);
    try {
      const isUpdate = Boolean(dispatchId);
      const endpoint = isUpdate
        ? JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchUpdateStore
        : JAMMU_MAIN_APIS.SRT_70MW.actions.materialDispatchStore;

      const payload: Record<string, any> = {
        id: isUpdate ? Number(dispatchId) || dispatchId : Number(siteId) || siteId,
        dispatch_date: dispatchDate,
        panel_no: panelNames,
        product: validProducts.map((p) => (Number.isFinite(Number(p.product)) ? Number(p.product) : p.product.trim())),
        quantity: validProducts.map((p) => Number(p.quantity) || 0),
        unit: validProducts.map((p) => p.unit.trim() || 'Nos'),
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

      if (isUpdate) {
        payload.panel_id = activePanels.map((p) => (p.id ? Number(p.id) || p.id : ''));
        payload.material_id = validProducts.map((p) => (p.id ? Number(p.id) || p.id : ''));
      }

      const res = await mainPortalService.submitForm(endpoint, payload, 'POST');
      setSuccessMsg(res?.message || (isUpdate ? 'Material Updated Successfully!' : 'Material Dispatch Successfully!'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        navigate('/main-portal/jammu/srt-70mw/view');
      }, 900);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save material dispatch.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayName = siteName || (siteId ? `Site #${siteId}` : 'Site');
  const pageTitle = readOnly
    ? 'Jammu SRT 70MW Material Dispatch'
    : dispatchId
      ? 'Edit Jammu SRT 70MW Material Dispatch'
      : 'Add Jammu SRT 70MW Material Dispatch';

  const sectionTabs = [
    { id: 'site-dispatch', label: 'Site & Dispatch' },
    { id: 'product-req', label: 'Product Requirement' },
    { id: 'meter-inverter', label: 'Meter & Inverter' },
    { id: 'panel-numbers', label: 'Panel Numbers' },
  ];

  return (
    <div className="ax-page swp-inst-form">
      <style>{FORM_EXTRA_CSS}</style>

      <PageHead
        title={pageTitle}
        subtitle={
          readOnly
            ? `View dispatched material & serial numbers for ${displayName}`
            : `The field labels marked with * are required input fields.`
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Jammu', href: '/state/jammu' },
          { label: 'Jammu SRT 70MW', href: '/main-portal/jammu/srt-70mw/view' },
          { label: readOnly ? 'View Dispatch' : 'Edit Dispatch' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {readOnly && siteId && (
              <Link
                to={`/main-portal/jammu/srt-70mw/edit-dispatch?id=${encodeURIComponent(siteId)}&name=${encodeURIComponent(displayName)}`}
                className="ax-btn ax-btn--primary ax-btn--sm"
              >
                Edit Dispatch
              </Link>
            )}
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
                {pageTitle}
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: readOnly ? 'var(--ax-text-muted, #64748b)' : '#ef4444', margin: '4px 0 0' }}>
                {readOnly
                  ? 'All fields are locked in read-only mode.'
                  : 'The field labels marked with * are required input fields.'}
              </p>
            </div>
            {loading ? (
              <span style={{ fontSize: 12, color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" /> Loading dispatch data...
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
                Jammu • Material Dispatch
              </span>
            )}
          </div>

          <div className="swp-section-pills">
            {sectionTabs.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className="swp-section-pill-btn"
                onClick={() => scrollTo(sec.id)}
              >
                <span className="pill-num">{idx + 1}</span> {sec.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ax-card__body" style={{ opacity: loading ? 0.65 : 1 }}>
          {/* 1. Site & Dispatch Details */}
          <div
            ref={(el) => {
              sectionRefs.current['site-dispatch'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  1. Site & Dispatch Details <span style={{ color: '#ef4444' }}>*</span>
                </h3>
              </div>
            </div>

            <div className="mp-form-grid mp-form-grid--3">
              <FloatingInput
                id="jm-md-site-name"
                label="Site Name"
                required
                value={siteName}
                readOnly
                disabled
              />
              <FloatingInput
                id="jm-md-dispatch-date"
                label="Dispatch Date"
                type="date"
                required
                value={dispatchDate}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setDispatchDate(e.target.value)}
              />
              <FloatingInput
                id="jm-md-concern-person"
                label="Concern Person"
                required
                placeholder="Enter the Name"
                value={concernPerson}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setConcernPerson(e.target.value)}
              />
              <FloatingInput
                id="jm-md-contact"
                label="Conatct"
                type="tel"
                required
                placeholder="Enter Conatct Number"
                value={contact}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setContact(e.target.value)}
              />
              <FloatingInput
                id="jm-md-truck"
                label="Truck Number"
                required
                placeholder="Enter Truck Number"
                value={truckNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setTruckNumber(e.target.value)}
              />
              <FloatingInput
                id="jm-md-challan"
                label="Challan Number"
                required
                placeholder="Enter Challan Number"
                value={challanNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setChallanNumber(e.target.value)}
              />
              <FloatingInput
                id="jm-md-driver"
                label="Driver Number"
                type="tel"
                required
                placeholder="Enter Driver Number"
                value={driverNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setDriverNumber(e.target.value)}
              />
              <div className="ax-float ax-float--select">
                <select
                  id="jm-md-warehouse"
                  className="ax-float__input ax-float__select"
                  required
                  value={warehouseName}
                  disabled={readOnly}
                  onChange={(e) => setWarehouseName(e.target.value)}
                >
                  <option value="">-- Select Warehouse --</option>
                  {warehouseName &&
                    !warehouseOptions.some((o) => String(o.value) === String(warehouseName)) && (
                      <option value={warehouseName}>{warehouseName}</option>
                    )}
                  {warehouseOptions.map((o) => (
                    <option key={String(o.value)} value={String(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <label
                  htmlFor="jm-md-warehouse"
                  className={`ax-float__label ${warehouseName ? 'has-val' : ''}`}
                >
                  Warehouse Name *
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* 2. Product Requirement */}
          <div
            ref={(el) => {
              sectionRefs.current['product-req'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  2. Product Requirement <span style={{ color: '#ef4444' }}>*</span>
                </h3>
              </div>
              {!readOnly && (
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={handleAddProductRow}
                >
                  + Add Product
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {products.map((row, idx) => (
                <div
                  key={idx}
                  className="mp-form-grid mp-form-grid--3"
                  style={
                    readOnly
                      ? undefined
                      : { gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) auto' }
                  }
                >
                  <div className="ax-float ax-float--select">
                    <select
                      id={`jm-md-product-${idx}`}
                      className="ax-float__input ax-float__select"
                      value={row.product}
                      disabled={readOnly}
                      onChange={(e) => handleProductChange(idx, 'product', e.target.value)}
                    >
                      <option value="">-- Choose Product --</option>
                      {row.product &&
                        !productOptions.some((o) => String(o.value) === String(row.product)) && (
                          <option value={row.product}>{row.product}</option>
                        )}
                      {productOptions.map((o) => (
                        <option key={String(o.value)} value={String(o.value)}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <label
                      htmlFor={`jm-md-product-${idx}`}
                      className={`ax-float__label ${row.product ? 'has-val' : ''}`}
                    >
                      Product
                    </label>
                  </div>

                  <div className="ax-float ax-float--select">
                    <select
                      id={`jm-md-unit-${idx}`}
                      className="ax-float__input ax-float__select"
                      value={row.unit}
                      disabled={readOnly}
                      onChange={(e) => handleProductChange(idx, 'unit', e.target.value)}
                    >
                      <option value="">-- Select Unit --</option>
                      {row.unit &&
                        !unitOptions.some((o) => String(o.value) === String(row.unit)) && (
                          <option value={row.unit}>{row.unit}</option>
                        )}
                      {unitOptions.map((o) => (
                        <option key={String(o.value)} value={String(o.value)}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <label
                      htmlFor={`jm-md-unit-${idx}`}
                      className={`ax-float__label ${row.unit ? 'has-val' : ''}`}
                    >
                      Unit
                    </label>
                  </div>

                  <FloatingInput
                    id={`jm-md-qty-${idx}`}
                    label="Quantity"
                    type="number"
                    placeholder="Enter Quantity"
                    value={row.quantity}
                    readOnly={readOnly}
                    disabled={readOnly}
                    onChange={(e) => handleProductChange(idx, 'quantity', e.target.value)}
                  />

                  {!readOnly && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--secondary"
                      style={{
                        height: 44,
                        minWidth: 44,
                      }}
                      onClick={() => handleRemoveProductRow(idx)}
                      disabled={products.length === 1}
                      title="Remove product row"
                    >
                      −
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* 3. Meter, Inverter & Logger Details */}
          <div
            ref={(el) => {
              sectionRefs.current['meter-inverter'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  3. Meter, Inverter & Logger Details <span style={{ color: '#ef4444' }}>*</span>
                </h3>
              </div>
            </div>

            <div className="mp-form-grid mp-form-grid--3">
              <FloatingInput
                id="jm-md-net-meter"
                label="Net Meter/Smart Meter Number"
                required
                placeholder="Enter Net/Smart Meter Number"
                value={netMeterNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setNetMeterNumber(e.target.value)}
              />
              <FloatingInput
                id="jm-md-solar-meter"
                label="Solar Meter Number"
                required
                placeholder="Enter Solar Meter Number"
                value={solarMeterNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setSolarMeterNumber(e.target.value)}
              />
              <FloatingInput
                id="jm-md-inverter-no"
                label="Inverter No"
                required
                placeholder="Enter Inverter Number"
                value={inverterNo}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setInverterNo(e.target.value)}
              />
              <FloatingInput
                id="jm-md-rms-logger"
                label="RMS Loger Number"
                required
                placeholder="Enter RMS Loger Number"
                value={rmsLogerNumber}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={(e) => setRmsLogerNumber(e.target.value)}
              />
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* 4. Panel Numbers */}
          <div
            ref={(el) => {
              sectionRefs.current['panel-numbers'] = el;
            }}
            className="swp-section-block"
          >
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  4. Panel Numbers
                </h3>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 12,
              }}
            >
              {panelRows.map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px dashed var(--ax-border, #cbd5e1)',
                    borderRadius: 8,
                    padding: '10px 12px',
                    background: 'var(--ax-bg-surface, #ffffff)',
                  }}
                >
                  <label
                    htmlFor={`jm-md-panel-${idx}`}
                    style={{
                      display: 'block',
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--ax-text-strong, #1e293b)',
                      marginBottom: 6,
                    }}
                  >
                    Panel No {idx + 1}
                  </label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      id={`jm-md-panel-${idx}`}
                      type="text"
                      className="ax-float__input"
                      style={{ flex: 1, height: 40, padding: '8px 12px' }}
                      placeholder="Enter Panel Number"
                      value={row.panel_no}
                      readOnly={readOnly}
                      disabled={readOnly}
                      onChange={(e) => handlePanelChange(idx, e.target.value)}
                    />
                    {!readOnly && (idx === 0 ? (
                      <button
                        type="button"
                        className="ax-btn ax-btn--secondary"
                        onClick={handleAddPanel}
                        title="Add Panel No"
                        style={{
                          width: 38,
                          height: 38,
                          padding: 0,
                          flexShrink: 0,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                          fontWeight: 600,
                        }}
                      >
                        +
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ax-btn ax-btn--secondary"
                        onClick={() => handleRemovePanel(idx)}
                        title="Remove Panel No"
                        style={{
                          width: 38,
                          height: 38,
                          padding: 0,
                          flexShrink: 0,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                          fontWeight: 600,
                        }}
                      >
                        −
                      </button>
                    ))}
                  </div>
                </div>
              ))}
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
            <Link to="/main-portal/jammu/srt-70mw/view" className="ax-btn ax-btn--secondary">
              {readOnly ? 'Back to View Data' : 'Cancel'}
            </Link>
            {!readOnly && (
              <button
                type="submit"
                className="ax-btn ax-btn--primary"
                disabled={submitting || loading}
                style={{ minWidth: 200, fontWeight: 700 }}
              >
                {submitting ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="ax-spinner" /> Saving...
                  </span>
                ) : dispatchId ? (
                  'Update Material Dispatch →'
                ) : (
                  'Save Material Dispatch →'
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default function SiteViewDispatch() {
  return <SiteMaterialDispatchForm readOnly={true} />;
}
