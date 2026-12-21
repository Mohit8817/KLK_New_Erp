import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import { mainPortalService, normalizeOptions } from '../mainPortalService';
import {
  FloatingInput,
  SINGLE_CARD_FORM_CSS,
  StatusFeedbackBanners,
  matchFormFieldErrors,
  scrollToAndFocusField,
  type FormFieldMeta,
} from '../mainPortalUi';
import type { SelectOption } from '../mainPortalTypes';
import {
  DEFAULT_MATERIAL_UNITS,
  DEFAULT_WAREHOUSES,
  getMaterialRoutes,
  getMaterialStateLabel,
  normalizeVendorOptions,
  type MaterialOrderMode,
  type MaterialProductRow,
} from './commonMaterialsShared';

const MODE_META: Record<
  MaterialOrderMode,
  {
    pageTitle: string;
    cardTitle: string;
    subCategory: string;
    viewLabel: string;
    submitLabel: string;
    viewPath: (state: string) => string;
  }
> = {
  request: {
    pageTitle: 'Add Product Request Data',
    cardTitle: 'Add Product Request Data',
    subCategory: 'Request Details',
    viewLabel: 'View Product Request Data',
    submitLabel: 'Submit Request',
    viewPath: (s) => getMaterialRoutes(s).requestView,
  },
  inhouse: {
    pageTitle: 'Add Inhouse Dispatch Data',
    cardTitle: 'Add Inhouse Dispatch Data',
    subCategory: 'Dispatch Details',
    viewLabel: 'View Inhouse Dispatch',
    submitLabel: 'Submit Inhouse Dispatch',
    viewPath: (s) => getMaterialRoutes(s).inhouseView,
  },
  outer: {
    pageTitle: 'Add Outer Dispatch Data',
    cardTitle: 'Add Outer Dispatch Data',
    subCategory: 'Dispatch Details',
    viewLabel: 'View Outer Dispatch',
    submitLabel: 'Submit Outer Dispatch',
    viewPath: (s) => getMaterialRoutes(s).outerView,
  },
};

const getLocalTodayIso = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

export function CommonMaterialOrderForm({
  state,
  mode,
}: {
  state: string;
  mode: MaterialOrderMode;
}) {
  const navigate = useNavigate();
  const stateLabel = getMaterialStateLabel(state);
  const meta = MODE_META[mode];
  const viewRoute = meta.viewPath(state);
  const apiSet =
    mode === 'request'
      ? COMMON_MATERIALS_API.REQUEST_DETAILS
      : mode === 'inhouse'
      ? COMMON_MATERIALS_API.DISPATCH_DETAILS.INHOUSE_DISPATCH
      : COMMON_MATERIALS_API.DISPATCH_DETAILS.PRODUCT_DISPATCH;

  const [warehouses, setWarehouses] = useState<SelectOption[]>(DEFAULT_WAREHOUSES);
  const [productsList, setProductsList] = useState<SelectOption[]>([]);
  const [unitsList, setUnitsList] = useState<SelectOption[]>(DEFAULT_MATERIAL_UNITS);
  const [vendorsList, setVendorsList] = useState<SelectOption[]>([]);

  const [dateVal, setDateVal] = useState(getLocalTodayIso());
  const [warehouse, setWarehouse] = useState('');
  const [vendor, setVendor] = useState('');
  const [truck, setTruck] = useState('');
  const [challan, setChallan] = useState('');
  const [phone, setPhone] = useState('');
  const [siteName, setSiteName] = useState('');
  const [location, setLocation] = useState('');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState<MaterialProductRow[]>([{ product: '', quantity: '', unit: '' }]);

  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const formFields: FormFieldMeta[] = useMemo(() => {
    const base: FormFieldMeta[] = [
      {
        name: mode === 'request' ? 'required_date' : 'datedispatch',
        label: mode === 'request' ? 'Product Required Date' : 'Date of Dispatch',
        aliases: ['date', 'dispatch_date'],
      },
      { name: 'warehouse', label: 'Warehouse Name', aliases: ['d_warehouse', 'warehouse_id'] },
      { name: 'remarks', label: 'Remarks' },
    ];
    if (mode !== 'request') {
      base.push(
        { name: 'truck', label: 'Truck Number', aliases: ['truck_no'] },
        { name: 'challan', label: 'Challan Number', aliases: ['challan_no'] },
        { name: 'phone', label: 'Driver Number', aliases: ['driver_number'] }
      );
    }
    if (mode === 'outer') {
      base.push(
        { name: 'vendor', label: 'Vendor Name', aliases: ['vendor_id'] },
        { name: 'site_name', label: 'Site Name' },
        { name: 'location', label: 'Location' }
      );
    }
    base.push({ name: 'products', label: 'Products', aliases: ['product', 'quantity', 'unit'] });
    return base;
  }, [mode]);

  const clearFieldError = (name: string) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const triggerFieldFocus = (name: string) => {
    const el =
      fieldRefs.current[name] ||
      (document.querySelector(`[data-field-name="${name}"]`) as HTMLDivElement | null);
    scrollToAndFocusField(el);
  };

  useEffect(() => {
    let active = true;
    setLoadingInit(true);
    setErrorMsg('');
    mainPortalService
      .fetchFormInit(apiSet.formInit, 'GET')
      .then((res) => {
        if (!active) return;
        const d = (res?.data || {}) as Record<string, any>;
        const wh = d.warehouses ?? d.warehouse ?? d.warehouse_list;
        const whOpts = wh ? normalizeOptions(wh) : [];
        if (whOpts.length > 0) setWarehouses(whOpts);

        const pr = Array.isArray(d) ? d : d.products ?? d.product ?? d.product_list ?? d.items;
        if (pr) {
          const pOpts = normalizeOptions(pr);
          if (pOpts.length > 0) setProductsList(pOpts);
        }

        const un = d.units ?? d.unit ?? d.unit_list;
        if (un) {
          const uOpts = normalizeOptions(un);
          if (uOpts.length > 0) setUnitsList(uOpts);
        }

        if (mode === 'outer') {
          const vn = d.vendors ?? d.vendor ?? d.vendor_list;
          if (vn) setVendorsList(normalizeVendorOptions(vn));
        }
      })
      .catch((err: any) => {
        if (active) setErrorMsg(err?.message || 'Unable to load material form options.');
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [apiSet.formInit, mode]);

  // Fetch products filtered by selected warehouse for Dispatch forms
  useEffect(() => {
    if (mode === 'request' || !warehouse) return;
    const getProductsUrl = (apiSet as any).actions?.getProducts;
    if (!getProductsUrl) return;
    let active = true;
    const sep = String(getProductsUrl).includes('?') ? '&' : '?';
    mainPortalService
      .fetchFormInit(`${getProductsUrl}${sep}warehouse=${encodeURIComponent(warehouse)}`, 'GET')
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        const rawProducts = Array.isArray(d)
          ? d
          : d?.products ?? d?.product ?? d?.data ?? [];
        if (Array.isArray(rawProducts) && rawProducts.length > 0) {
          setProductsList(normalizeOptions(rawProducts));
        }
      })
      .catch(() => {
        // Keep initial product list if warehouse filter fails
      });
    return () => {
      active = false;
    };
  }, [apiSet, mode, warehouse]);

  const updateItem = (idx: number, patch: Partial<MaterialProductRow>) => {
    clearFieldError('products');
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const addItemRow = () => {
    setItems((prev) => [...prev, { product: '', quantity: '', unit: '' }]);
  };

  const removeItemRow = (idx: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setFieldErrors({});

    const nextErrors: Record<string, string> = {};
    const dateKey = mode === 'request' ? 'required_date' : 'datedispatch';
    if (!dateVal) {
      nextErrors[dateKey] = `${mode === 'request' ? 'Product Required Date' : 'Date of Dispatch'} is required.`;
    }
    if (mode === 'outer' && !vendor) nextErrors.vendor = 'Vendor Name is required.';
    if (mode !== 'request') {
      if (!truck.trim()) nextErrors.truck = 'Truck Number is required.';
      if (!challan.trim()) nextErrors.challan = 'Challan Number is required.';
      if (!phone.trim()) nextErrors.phone = 'Driver Number is required.';
      if (!remarks.trim()) nextErrors.remarks = 'Remarks is required.';
    }
    if (mode === 'outer') {
      if (!siteName.trim()) nextErrors.site_name = 'Site Name is required.';
      if (!location.trim()) nextErrors.location = 'Location is required.';
    }
    if (!warehouse) nextErrors.warehouse = 'Warehouse Name is required.';

    if (mode === 'request' && !remarks.trim()) {
      nextErrors.remarks = 'Remarks is required.';
    }
    const badRow = items.findIndex(
      (r) => !r.product.trim() || !r.quantity.trim() || Number(r.quantity) <= 0 || !r.unit.trim()
    );
    if (badRow !== -1) {
      nextErrors.products = `Row ${badRow + 1}: Product Name, Quantity (> 0), and Unit are required.`;
    }

    const firstBad = formFields.find((f) => Boolean(nextErrors[f.name]))?.name;
    if (firstBad) {
      setFieldErrors(nextErrors);
      setErrorMsg(nextErrors[firstBad]);
      window.requestAnimationFrame(() => triggerFieldFocus(firstBad));
      return;
    }

    const payload: Record<string, any> =
      mode === 'request'
        ? {
            required_date: dateVal,
            warehouse,
            remarks: remarks.trim(),
            products: items.map((r) => Number(r.product) || r.product),
            quantitiess: items.map((r) => Number(r.quantity)),
            units: items.map((r) => r.unit),
          }
        : mode === 'inhouse'
        ? {
            datedispatch: dateVal,
            truck: truck.trim(),
            challan: challan.trim(),
            phone: phone.trim(),
            warehouse,
            remarks: remarks.trim(),
            products: items.map((r) => Number(r.product) || r.product),
            quantitiess: items.map((r) => Number(r.quantity)),
            units: items.map((r) => r.unit),
          }
        : {
            d_warehouse: warehouse,
            datedispatch: dateVal,
            ...(vendor ? { vendor } : {}),
            truck: truck.trim(),
            challan: challan.trim(),
            phone: phone.trim(),
            site_name: siteName.trim(),
            location: location.trim(),
            remarks: remarks.trim(),
            products: items.map((r) => Number(r.product) || r.product),
            quantitiess: items.map((r) => Number(r.quantity)),
            units: items.map((r) => r.unit),
          };

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(apiSet.create!, payload, 'POST');
      setSuccessMsg(res?.message || `${meta.cardTitle} saved successfully!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate(viewRoute), 1000);
    } catch (err: any) {
      const matched = matchFormFieldErrors(err, formFields);
      setFieldErrors(matched);
      setErrorMsg(err?.message || `Failed to submit ${meta.cardTitle}.`);
      const firstServerBad = formFields.find((f) => Boolean(matched[f.name]))?.name;
      if (firstServerBad) {
        window.requestAnimationFrame(() => triggerFieldFocus(firstServerBad));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const dateFieldKey = mode === 'request' ? 'required_date' : 'datedispatch';

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title={meta.pageTitle}
        subtitle={`Welcome to, ${meta.pageTitle}`}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: stateLabel, href: `/state/${state}` },
          { label: `Materials Detail • ${meta.subCategory}`, href: viewRoute },
          { label: meta.cardTitle },
        ]}
        actions={
          <Link to={viewRoute} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
            {meta.viewLabel}
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        fieldErrors={formFields
          .filter((f) => Boolean(fieldErrors[f.name]))
          .map((f) => ({ name: f.name, label: f.label, message: fieldErrors[f.name] }))}
        onFocusField={triggerFieldFocus}
        onClearError={() => {
          setErrorMsg('');
          setFieldErrors({});
        }}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} noValidate className="ax-card">
        <div className="ax-card__header">
          <div>
            <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              {meta.cardTitle}
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
              * marked filled must be filled.
            </p>
          </div>
          {loadingInit && (
            <span className="ax-badge ax-badge--soft ax-badge--info">Loading options...</span>
          )}
        </div>

        <div className="ax-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div ref={(el) => { fieldRefs.current[dateFieldKey] = el; }} data-field-name={dateFieldKey}>
              <FloatingInput
                label={mode === 'request' ? 'Product Required Date' : 'Date of Dispatch'}
                name={dateFieldKey}
                type="date"
                required
                value={dateVal}
                error={fieldErrors[dateFieldKey]}
                onChange={(e) => {
                  setDateVal(e.target.value);
                  clearFieldError(dateFieldKey);
                }}
                disabled={submitting}
              />
            </div>

            {mode === 'outer' && (
              <div ref={(el) => { fieldRefs.current.vendor = el; }} data-field-name="vendor">
                <div className="ax-float">
                  <select
                    id="vendor"
                    value={vendor}
                    onChange={(e) => {
                      setVendor(e.target.value);
                      clearFieldError('vendor');
                    }}
                    required
                    disabled={loadingInit || submitting}
                    aria-invalid={Boolean(fieldErrors.vendor)}
                    className={`ax-float__input${fieldErrors.vendor ? ' ax-float__input--error' : ''}`}
                  >
                    <option value="">Select...</option>
                    {vendorsList.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="vendor" className={`ax-float__label floating${fieldErrors.vendor ? ' ax-float__label--error' : ''}`}>
                    Vendor Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                </div>
                {fieldErrors.vendor && <span className="ax-float__error" role="alert">{fieldErrors.vendor}</span>}
              </div>
            )}

            {mode !== 'request' && (
              <>
                <div ref={(el) => { fieldRefs.current.truck = el; }} data-field-name="truck">
                  <FloatingInput
                    label="Truck Number"
                    name="truck"
                    required
                    value={truck}
                    error={fieldErrors.truck}
                    onChange={(e) => {
                      setTruck(e.target.value);
                      clearFieldError('truck');
                    }}
                    disabled={submitting}
                  />
                </div>
                <div ref={(el) => { fieldRefs.current.challan = el; }} data-field-name="challan">
                  <FloatingInput
                    label="Challan Number"
                    name="challan"
                    required
                    value={challan}
                    error={fieldErrors.challan}
                    onChange={(e) => {
                      setChallan(e.target.value);
                      clearFieldError('challan');
                    }}
                    disabled={submitting}
                  />
                </div>
                <div ref={(el) => { fieldRefs.current.phone = el; }} data-field-name="phone">
                  <FloatingInput
                    label="Driver Number"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    error={fieldErrors.phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    disabled={submitting}
                  />
                </div>
              </>
            )}

            {mode === 'outer' && (
              <>
                <div ref={(el) => { fieldRefs.current.site_name = el; }} data-field-name="site_name">
                  <FloatingInput
                    label="Site Name"
                    name="site_name"
                    required
                    value={siteName}
                    error={fieldErrors.site_name}
                    onChange={(e) => {
                      setSiteName(e.target.value);
                      clearFieldError('site_name');
                    }}
                    disabled={submitting}
                  />
                </div>
                <div ref={(el) => { fieldRefs.current.location = el; }} data-field-name="location">
                  <FloatingInput
                    label="Location"
                    name="location"
                    required
                    value={location}
                    error={fieldErrors.location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      clearFieldError('location');
                    }}
                    disabled={submitting}
                  />
                </div>
              </>
            )}

            <div ref={(el) => { fieldRefs.current.warehouse = el; }} data-field-name="warehouse">
              <div className="ax-float">
                <select
                  id="warehouse"
                  value={warehouse}
                  onChange={(e) => {
                    setWarehouse(e.target.value);
                    clearFieldError('warehouse');
                  }}
                  required
                  disabled={loadingInit || submitting}
                  aria-invalid={Boolean(fieldErrors.warehouse)}
                  className={`ax-float__input${fieldErrors.warehouse ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">Select...</option>
                  {warehouses.map((w) => (
                    <option key={w.value} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
                <label htmlFor="warehouse" className={`ax-float__label floating${fieldErrors.warehouse ? ' ax-float__label--error' : ''}`}>
                  Warehouse Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.warehouse && <span className="ax-float__error" role="alert">{fieldErrors.warehouse}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.remarks = el; }} data-field-name="remarks" style={{ gridColumn: '1 / -1' }}>
              <div className="ax-float">
                <textarea
                  id="remarks"
                  rows={2}
                  value={remarks}
                  required={mode !== 'request'}
                  disabled={submitting}
                  placeholder="Enter remarks..."
                  onChange={(e) => {
                    setRemarks(e.target.value);
                    clearFieldError('remarks');
                  }}
                  aria-invalid={Boolean(fieldErrors.remarks)}
                  className={`ax-float__input${fieldErrors.remarks ? ' ax-float__input--error' : ''}`}
                  style={{ height: 'auto', minHeight: 74, paddingTop: 20 }}
                />
                <label htmlFor="remarks" className={`ax-float__label floating${fieldErrors.remarks ? ' ax-float__label--error' : ''}`}>
                  Remarks {mode !== 'request' && <span style={{ color: '#ef4444' }}>*</span>}
                </label>
              </div>
              {fieldErrors.remarks && <span className="ax-float__error" role="alert">{fieldErrors.remarks}</span>}
            </div>
          </div>

          {/* Product Items Repeater */}
          <div
            ref={(el) => { fieldRefs.current.products = el; }}
            data-field-name="products"
            style={{
              border: `1px solid ${fieldErrors.products ? '#ef4444' : '#e2e8f0'}`,
              borderRadius: 12,
              padding: 16,
              background: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: '#0f172a' }}>
                Product Items ({items.length})
              </h3>
              <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={addItemRow}>
                + Add Product
              </button>
            </div>

            {fieldErrors.products && (
              <div style={{ marginBottom: 10, color: '#dc2626', fontSize: 12.5, fontWeight: 600 }} role="alert">
                {fieldErrors.products}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {items.map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(180px, 2fr) minmax(110px, 1fr) minmax(120px, 1fr) auto',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                      Product Name <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      className="ax-input"
                      value={row.product}
                      onChange={(e) => updateItem(idx, { product: e.target.value })}
                      required
                      disabled={submitting || loadingInit}
                    >
                      <option value="">
                        {loadingInit ? 'Loading products…' : productsList.length > 0 ? 'Select Product' : 'No products available'}
                      </option>
                      {productsList.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                      Quantity <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      className="ax-input"
                      placeholder="Quantity"
                      value={row.quantity}
                      onChange={(e) => updateItem(idx, { quantity: e.target.value })}
                      required
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                      Unit <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      className="ax-input"
                      value={row.unit}
                      onChange={(e) => updateItem(idx, { unit: e.target.value })}
                      required
                      disabled={submitting}
                    >
                      <option value="">Select...</option>
                      {unitsList.map((u) => (
                        <option key={u.value} value={u.value}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ paddingTop: 20 }}>
                    {items.length > 1 && (
                      <button
                        type="button"
                        className="ax-btn ax-btn--ghost ax-btn--sm"
                        style={{ color: '#dc2626' }}
                        onClick={() => removeItemRow(idx)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              paddingTop: 16,
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to={viewRoute} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={submitting} style={{ minWidth: 190, fontWeight: 700 }}>
              {submitting ? 'Submitting...' : meta.submitLabel}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
