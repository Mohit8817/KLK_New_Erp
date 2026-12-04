import { useState, useRef, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import { toHtmlDateValue, vendorOperationsService } from './vendorOperationsService';

/* ───────── Responsive page CSS (Exact Solar ERP Design Standard) ───────── */
const PAGE_CSS = `
  .solar-erp-page {
    --asw-primary: var(--ax-accent, #2563eb);
    --asw-primary-rgb: var(--ax-accent-rgb, 37, 99, 235);
  }
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
`;

/* Unified Single-Card Layout with Floating Labels & Section Dividers (matching Assam SWP reference) */
const SINGLE_CARD_FORM_CSS = `
.swp-inst-form .ax-card {
  border: 1px solid var(--ax-border, #e2e8f0);
  border-radius: var(--ax-radius-xl, 16px);
  background: var(--ax-surface-solid, #ffffff);
  box-shadow: var(--ax-shadow-sm, 0 1px 3px rgba(0,0,0,0.05));
  overflow: hidden;
}
.swp-inst-form .ax-card__header {
  padding: var(--ax-space-5, 20px) var(--ax-space-6, 24px);
  border-bottom: 1px solid var(--ax-border-subtle, #f1f5f9);
  background: var(--ax-surface-subtle, #f8fafc);
  display: flex;
  flex-direction: column;
  gap: var(--ax-space-4, 16px);
}
.swp-inst-form .ax-card__body { padding: var(--ax-space-6, 24px); }

/* Quick Section Nav Pills */
.swp-section-pills {
  display: flex;
  gap: var(--ax-space-2, 8px);
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: thin;
}
.swp-section-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--ax-radius-pill, 9999px);
  font-size: var(--ax-text-xs, 12px);
  font-weight: 500;
  white-space: nowrap;
  background: var(--ax-surface-solid, #ffffff);
  border: 1px solid var(--ax-border, #cbd5e1);
  color: var(--ax-text, #1e293b);
  cursor: pointer;
  transition: all var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease);
}
.swp-section-pill-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
  background: color-mix(in srgb, #2563eb 6%, var(--ax-surface-solid, #ffffff));
}
.swp-section-pill-btn .pill-num {
  width: 18px; height: 18px; border-radius: 50%;
  background: var(--ax-surface-subtle, #f1f5f9);
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700;
}

/* Section Block */
.swp-section-block { padding-top: var(--ax-space-2, 8px); }
.swp-section-header {
  display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap;
  gap: var(--ax-space-2, 8px);
  margin-bottom: var(--ax-space-5, 20px);
  padding-bottom: var(--ax-space-3, 12px);
  border-bottom: 1px solid var(--ax-border-subtle, #f1f5f9);
}
.swp-section-title-wrap { display: flex; flex-direction: column; gap: 4px; }
.swp-section-divider {
  border: 0;
  border-top: 1px dashed var(--ax-border, #cbd5e1);
  margin: var(--ax-space-8, 32px) 0 var(--ax-space-6, 24px);
}

/* Floating Label Core */
.ax-float { position: relative; width: 100%; }
.ax-float__input {
  width: 100%;
  height: 46px;
  padding: 14px 14px 4px 14px;
  font-size: var(--ax-text-sm, 13px);
  background: var(--ax-surface-solid, #ffffff);
  border: 1px solid var(--ax-border, #cbd5e1);
  border-radius: var(--ax-radius-md, 8px);
  color: var(--ax-text, #0f172a);
  outline: none;
  transition: border-color var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease),
              box-shadow var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease);
}
.ax-float__input::placeholder { color: transparent; }
.ax-float__input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px color-mix(in srgb, #2563eb 20%, transparent);
}
.ax-float__input:disabled { opacity: .7; cursor: not-allowed; background: var(--ax-surface-subtle, #f8fafc); }

.ax-float__label {
  position: absolute;
  inset-inline-start: 12px;
  top: 50%;
  transform: translateY(-50%);
  margin: 0;
  padding: 0 4px;
  font-size: var(--ax-text-sm, 13px);
  color: var(--ax-text-subtle, #64748b);
  background: var(--ax-surface-solid, #ffffff);
  border-radius: var(--ax-radius-xs, 4px);
  pointer-events: none;
  transition: top var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease),
              font-size var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease),
              color var(--ax-motion-fast, 0.15s) var(--ax-ease-standard, ease);
  z-index: 2;
  white-space: nowrap;
  max-width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
}
.ax-float__label.floating {
  top: 0;
  font-size: 11px;
  font-weight: 600;
  color: #2563eb;
}
.ax-float__label.has-val:not(.floating) {
  top: 0;
  font-size: 11px;
  font-weight: 600;
  color: var(--ax-text-muted, #64748b);
}
`;

const INDIAN_STATES = [
  'Assam',
  'Bihar',
  'Haryana',
  'Himachal Pradesh',
  'Jammu',
  'Karnataka',
  'Kashmir',
  'Tripura',
  'Jharkhand',
  'Uttar Pradesh',
  'Goa',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Chhattisgarh',
  'Gujarat',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttarakhand',
  'West Bengal',
  'Delhi',
];

interface FloatingFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  disabled?: boolean;
  type?: string;
  placeholder?: string;
}

function FloatingInput({ label, name, value, onChange, required, disabled, type = 'text', placeholder }: FloatingFieldProps) {
  const [focused, setFocused] = useState(false);
  const hasVal = Boolean(value && String(value).length > 0);

  return (
    <div className="ax-float">
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        disabled={disabled}
        placeholder={placeholder || label}
        className="ax-float__input"
      />
      <label htmlFor={name} className={`ax-float__label ${focused ? 'floating' : hasVal ? 'has-val' : ''}`}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
    </div>
  );
}

export function VendorWorkOrderAdd() {
  const navigate = useNavigate();
  const { id: paramId } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const editIdRaw = paramId || searchParams.get('id') || '';
  const editIdNum = Number(editIdRaw);
  const isEditMode = Boolean(editIdRaw && Number.isFinite(editIdNum) && editIdNum > 0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    vendor_id: '',
    workorder: '',
    type: '',
    workorder_number: '',
    state: '',
    project_head: '',
    order_quantity: '',
    email: '',
    phone: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const [vendors, setVendors] = useState<Array<{ id: number; name: string }>>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [fileName, setFileName] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingMeta(true);

    const metaPromise = vendorOperationsService
      .getAddWorkOrderMeta()
      .then((meta) => {
        if (!active) return meta;
        setVendors(Array.isArray(meta?.vendor) ? meta.vendor : []);
        if (!isEditMode && meta?.state) {
          const matched = INDIAN_STATES.find(
            (st) => st.toLowerCase() === String(meta.state).trim().toLowerCase()
          );
          if (matched) {
            setFormData((prev) => (prev.state ? prev : { ...prev, state: matched }));
          }
        }
        return meta;
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoadingMeta(false);
      });

    if (isEditMode) {
      setLoadingRecord(true);
      setErrorMsg(null);
      Promise.all([vendorOperationsService.getWorkOrderById(editIdNum), metaPromise])
        .then(([wo, meta]) => {
          if (!active) return;
          const matchedState =
            INDIAN_STATES.find((st) => st.toLowerCase() === String(wo.state || '').trim().toLowerCase()) ||
            String(wo.state || '').trim();
          const vendorList = Array.isArray(meta?.vendor) ? meta.vendor : [];
          const explicitVendor =
            wo.vendor_id ??
            (typeof wo.vendor === 'object' ? (wo.vendor as any)?.id : wo.vendor);
          const createdByMatch =
            wo.created_by !== undefined &&
            wo.created_by !== null &&
            vendorList.some((v) => String(v.id) === String(wo.created_by))
              ? wo.created_by
              : '';
          const resolvedVendorId =
            explicitVendor !== undefined && explicitVendor !== null && String(explicitVendor).trim() !== ''
              ? String(explicitVendor)
              : createdByMatch !== ''
              ? String(createdByMatch)
              : '';

          setFormData({
            vendor_id: resolvedVendorId,
            workorder: wo.workorder || wo.work_order || '',
            type: wo.type || '',
            workorder_number: wo.workorder_number || wo.wo_number || '',
            state: matchedState,
            project_head: wo.project_head || '',
            order_quantity: wo.order_quantity ? String(wo.order_quantity) : '',
            email: wo.email || '',
            phone: wo.phone || '',
            date: toHtmlDateValue(wo.date || wo.created_at, new Date().toISOString().slice(0, 10)),
          });
          setFileName(wo.file_input || wo.file || '');
          setSelectedFile(null);
        })
        .catch((err: any) => {
          if (!active) return;
          setErrorMsg(err?.message || 'Failed to load work order details.');
        })
        .finally(() => {
          if (active) setLoadingRecord(false);
        });
    }

    return () => {
      active = false;
    };
  }, [isEditMode, editIdNum]);

  // Section Refs for Quick Nav Pills
  const sec1 = useRef<HTMLDivElement>(null);
  const sec2 = useRef<HTMLDivElement>(null);
  const sec3 = useRef<HTMLDivElement>(null);
  const sec4 = useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Attachment file size must not exceed 5 MB.');
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
    setFileName(file.name);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isEditMode && vendors.length > 0 && !formData.vendor_id) {
      setErrorMsg('Please select a Vendor.');
      return;
    }
    if (!formData.workorder.trim()) {
      setErrorMsg('Work Order Name is required.');
      return;
    }
    if (!formData.workorder_number.trim()) {
      setErrorMsg('Work Order Number is required.');
      return;
    }
    if (!formData.state) {
      setErrorMsg('Please select a target State.');
      return;
    }
    if (!formData.project_head.trim()) {
      setErrorMsg('Project Head is required.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Email is required.');
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg('Phone number is required.');
      return;
    }
    if (!formData.order_quantity || Number(formData.order_quantity) <= 0) {
      setErrorMsg('Valid Order Quantity is required (minimum 1).');
      return;
    }

    try {
      setSubmitting(true);
      const basePayload = {
        ...(formData.vendor_id ? { vendor: Number(formData.vendor_id) } : {}),
        workorder: formData.workorder.trim(),
        type: formData.type.trim() || undefined,
        wo_number: formData.workorder_number.trim(),
        state: formData.state.trim(),
        project_head: formData.project_head.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        order_qty: Number(formData.order_quantity),
        file_input: selectedFile,
      };
      const res = isEditMode
        ? await vendorOperationsService.updateWorkOrder({ wid: editIdNum, ...basePayload })
        : await vendorOperationsService.createWorkOrder(basePayload);

      setSuccessMsg(
        res.message ||
          (isEditMode
            ? 'Work Order details updated successfully! Redirecting...'
            : 'Work order registered successfully! Redirecting to Work Orders list...')
      );
      setTimeout(() => {
        navigate('/vendor-management/workorder/view');
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err?.errors && typeof err.errors === 'object') {
        const firstErr = Object.values(err.errors).flat()[0];
        setErrorMsg(firstErr ? String(firstErr) : err?.message || 'Failed to save work order.');
      } else {
        setErrorMsg(err?.message || 'Failed to save work order.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="solar-erp-page swp-inst-form" style={{ padding: '24px' }}>
      <style>{PAGE_CSS}</style>
      <style>{SINGLE_CARD_FORM_CSS}</style>

      {/* Header */}
      <PageHead
        title={isEditMode ? 'Edit Work Order' : 'Add Work Order'}
        subtitle={
          isEditMode
            ? 'Update state tender work order details, quotas, and project lead contacts'
            : 'Register new state tender work orders, allotment quotas, and executive leads'
        }
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Work Order', href: '/vendor-management/workorder/view' },
          { label: isEditMode ? 'Edit Work Order' : 'Add Work Order' },
        ]}
        actions={
          <Link
            to="/vendor-management/workorder/view"
            className="ax-btn ax-btn--primary ax-btn--sm"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 32,
              padding: '0 12px',
              fontSize: 12,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
              <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
            </svg>
            View Work Orders
          </Link>
        }
      />

      {/* Status Alerts */}
      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✕ {errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 16 }}
          >
            ×
          </button>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: '12px 16px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>✓ {successMsg}</span>
          <span style={{ fontSize: 12, opacity: 0.8 }}>Redirecting...</span>
        </div>
      )}

      {/* Main Single Card Form */}
      <form onSubmit={handleSubmit} className="ax-card">
        {/* Header with Section Navigation Pills */}
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}>
                {isEditMode ? 'Edit Work Order' : 'Add Work Order'}
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                The field labels marked with * are required input fields.
              </p>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                padding: '4px 10px',
                borderRadius: '9999px',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
              }}
            >
              {isEditMode ? `Editing Work Order #${editIdNum}` : 'Tender & Project Entry'}
            </span>
          </div>

          <div className="swp-section-pills">
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec1)}>
              <span className="pill-num">1</span> Work Order Details
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec2)}>
              <span className="pill-num">2</span> Executive & Contacts
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec3)}>
              <span className="pill-num">3</span> Tender Volume & Date
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec4)}>
              <span className="pill-num">4</span> Document Attachment
            </button>
          </div>
        </div>

        {loadingRecord ? (
          <div className="ax-card__body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 48 }}>
            <span className="ax-spinner" aria-hidden="true" />
            <span>Loading work order details...</span>
          </div>
        ) : (
        <div className="ax-card__body">
          {/* Section 1: Work Order Details */}
          <div ref={sec1} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>1. Work Order Details</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Scheme title, official tender work order number, and designated state jurisdiction
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {/* Vendor * */}
              <div className="ax-float">
                <select
                  id="vendor_select"
                  name="vendor_id"
                  className="ax-float__input"
                  value={formData.vendor_id}
                  onChange={handleChange}
                  required={!isEditMode && vendors.length > 0}
                  disabled={loadingMeta || submitting}
                >
                  <option value="">{loadingMeta ? 'Loading vendors...' : 'Select Vendor...'}</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={String(v.id)}>
                      {v.name} (#{v.id})
                    </option>
                  ))}
                </select>
                <label htmlFor="vendor_select" className="ax-float__label floating">
                  Vendor {!isEditMode && vendors.length > 0 && <span style={{ color: '#ef4444' }}>*</span>}
                </label>
              </div>

              {/* Work Order Name * */}
              <FloatingInput
                label="Work Order Name"
                name="workorder"
                value={formData.workorder}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="e.g. Assam SWP Phase-II Tender"
              />

              {/* Work Order Number * */}
              <FloatingInput
                label="Work Order Number"
                name="workorder_number"
                value={formData.workorder_number}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="e.g. WO-2025-KLK-902"
              />

              {/* State * */}
              <div className="ax-float">
                <select
                  id="state"
                  name="state"
                  className="ax-float__input"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                >
                  <option value="">Select State...</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <label htmlFor="state" className="ax-float__label floating">
                  State <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              {/* Type (Optional) */}
              <div className="ax-float">
                <select
                  id="type"
                  name="type"
                  className="ax-float__input"
                  value={formData.type}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="">Select Type (Optional)...</option>
                  <option value="Installation">Installation</option>
                  <option value="Survey">Survey</option>
                  <option value="AMC">AMC</option>
                  <option value="Complaint">Complaint</option>
                </select>
                <label htmlFor="type" className="ax-float__label floating">
                  Work Order Type
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 2: Executive & Contacts */}
          <div ref={sec2} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>2. Executive & Contacts</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Project lead executive and operational contact info
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {/* Project Head * */}
              <FloatingInput
                label="Project Head"
                name="project_head"
                value={formData.project_head}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="Enter Project Head Full Name"
              />

              {/* Email * */}
              <FloatingInput
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="head@klkerp.com"
              />

              {/* Phone * */}
              <FloatingInput
                label="Phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="10-digit mobile number"
              />
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 3: Tender Volume & Date */}
          <div ref={sec3} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>3. Tender Volume & Date</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Total contracted installations volume and official work order issuance date
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {/* Work Order Quantity * */}
              <FloatingInput
                label="Work Order Quantity (Sites / Units)"
                name="order_quantity"
                type="number"
                value={formData.order_quantity}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="e.g. 500"
              />

              {/* Date * */}
              <FloatingInput
                label="Work Order Date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 4: Document Attachment */}
          <div ref={sec4} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>4. Document Attachment</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Upload signed tender agreement, government sanction order, or technical specification document
                </span>
              </div>
            </div>

            <div style={{ maxWidth: 540 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx"
                onChange={handleFileChange}
                disabled={submitting}
                style={{ display: 'none' }}
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '1.5px dashed #cbd5e1',
                  borderRadius: 10,
                  background: '#f8fafc',
                  padding: '24px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#2563eb')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#cbd5e1')}
              >
                {fileName ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: '#ecfdf5',
                          color: '#10b981',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{fileName}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>Ready to submit with work order</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ax-btn ax-btn--ghost ax-btn--sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFileName('');
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      style={{ color: '#ef4444', flexShrink: 0 }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        background: '#eff6ff',
                        color: '#2563eb',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 8,
                      }}
                    >
                      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                        <path d="M12 12v9" />
                        <path d="m8 16 4-4 4 4" />
                      </svg>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                      Click to upload tender document or drag & drop
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>
                      PDF, JPG, JPEG, PNG, XLSX, XLS, DOC or DOCX (Max 5 MB)
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions Footer */}
          <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--ax-border, #e2e8f0)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
            <Link to="/vendor-management/workorder/view" className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={submitting}
              style={{
                minWidth: 160,
                fontWeight: 700,
              }}
            >
              {submitting ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> {isEditMode ? 'Updating...' : 'Submitting...'}
                </span>
              ) : isEditMode ? (
                'Update Work Order'
              ) : (
                'Add Work Order'
              )}
            </button>
          </div>
        </div>
        )}
      </form>
    </div>
  );
}

export default VendorWorkOrderAdd;
