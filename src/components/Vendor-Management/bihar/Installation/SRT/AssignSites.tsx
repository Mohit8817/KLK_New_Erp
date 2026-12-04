import { useState, useEffect, useRef, useMemo, useCallback, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { biharAdminService } from '../../bihar-services/biharAdminService';

import { DropzonePreviewButton } from '../../../../../common';

// Unified Single-Card Layout with Floating Labels & Section Dividers (same pattern as Karnataka SWP assign page)
const SINGLE_CARD_FORM_CSS = `
.swp-inst-form .ax-card {
  border: 1px solid var(--ax-border, #e2e8f0);
  border-radius: var(--ax-radius-xl, 16px);
  background: var(--ax-surface-solid, #ffffff);
  box-shadow: var(--ax-shadow-sm, 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  overflow: hidden;
}
.swp-inst-form .ax-card__header {
  padding: var(--ax-space-5, 20px) var(--ax-space-6, 24px);
  border-bottom: 1px solid var(--ax-border-subtle, #e2e8f0);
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
  border: 1px solid var(--ax-border, #e2e8f0);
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
.swp-section-block { padding-top: var(--ax-space-2, 8px); scroll-margin-top: 80px; }
.swp-section-header {
  display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap;
  gap: var(--ax-space-2, 8px);
  margin-bottom: var(--ax-space-5, 20px);
  padding-bottom: var(--ax-space-3, 12px);
  border-bottom: 1px solid var(--ax-border-subtle, #e2e8f0);
}
.swp-section-title-wrap { display: flex; flex-direction: column; gap: 4px; }
.swp-section-divider {
  border: 0;
  border-top: 1px dashed var(--ax-border, #e2e8f0);
  margin: var(--ax-space-8, 32px) 0 var(--ax-space-6, 24px);
}

/* Floating Label Core */
.ax-float { position: relative; width: 100%; }
.ax-float__input {
  width: 100%;
  height: 46px;
  padding: 12px 14px 4px 14px;
  font-size: var(--ax-text-sm, 14px);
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
.ax-float__input[readonly] { background: var(--ax-surface-subtle, #f8fafc); }
.ax-float__input:disabled { opacity: .7; cursor: not-allowed; background: var(--ax-surface-subtle, #f8fafc); }

.ax-float__label {
  position: absolute;
  inset-inline-start: 12px;
  top: 50%;
  transform: translateY(-50%);
  margin: 0;
  padding: 0 4px;
  font-size: var(--ax-text-sm, 14px);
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
  font-weight: 500;
  color: #2563eb;
}
.ax-float__label.has-val:not(.floating) {
  top: 0;
  font-size: 11px;
  font-weight: 500;
  color: var(--ax-text-muted, #64748b);
}

@keyframes swp-spin { to { transform: rotate(360deg); } }
`;

type SiteItem = { value: string; name: string; code: string };

// State is always Bihar for this page. The API's /assign response may return a
// different state (e.g. jharkhand), so it is intentionally ignored.
const STATE_VALUE = 'bihar';
const VIEW_ASSIGN_PATH = '/vendor-management/bihar/srt/installation/view-assign';

function extractApiError(res: any): string | null {
  if (!res || typeof res !== 'object') return null;
  const hasValidationErrors =
    res.errors && typeof res.errors === 'object' && Object.keys(res.errors).length > 0;
  const isFailed =
    res.success === false ||
    res.status === false ||
    res.status === 'error' ||
    hasValidationErrors;

  if (!isFailed) return null;

  if (hasValidationErrors) {
    const details = Object.values(res.errors)
      .flat()
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
    if (details.length > 0) return details.join(' ');
  }
  return res.message || res.error || 'Request failed.';
}

/* ───────── Floating Input ───────── */
interface FloatingInputProps {
  label: string;
  name: string;
  value: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  type?: string;
  placeholder?: string;
}

function FloatingInput({ label, name, value, onChange, required, disabled, readOnly, type = 'text', placeholder }: FloatingInputProps) {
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
        readOnly={readOnly}
        placeholder={placeholder || label}
        className="ax-float__input"
      />
      <label htmlFor={name} className={`ax-float__label ${focused ? 'floating' : hasVal ? 'has-val' : ''}`}>
        {label} {required && <span style={{ color: 'var(--ax-danger, #ef4444)' }}>*</span>}
      </label>
    </div>
  );
}

/* ───────── Modern Upload Dropzone ───────── */
interface UploadDropzoneProps {
  id: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
  accept?: string;
  file: File | null;
  preview?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
  error?: string;
}

function UploadDropzone({
  id,
  label,
  required,
  disabled,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg',
  file,
  preview,
  onSelect,
  onRemove,
  error,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    onRemove();
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(false);
    const chosen = e.dataTransfer.files?.[0];
    if (chosen) onSelect(chosen);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label
        htmlFor={id}
        style={{
          fontSize: '12.5px',
          fontWeight: 600,
          color: error ? 'var(--ax-danger-500, #ef4444)' : 'var(--ax-text-strong, #334155)',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <span>{label}</span>
        {required && <span style={{ color: 'var(--ax-danger-500, #ef4444)' }}>*</span>}
      </label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        style={{ display: 'none' }}
        onChange={(e) => {
          if (disabled) return;
          const f = e.target.files?.[0];
          if (f) onSelect(f);
        }}
      />

      <div
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onMouseEnter={() => {
          if (!disabled) setIsHovered(true);
        }}
        onMouseLeave={() => setIsHovered(false)}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        style={{
          border: disabled
            ? '1.5px dashed #cbd5e1'
            : isDragging
            ? '1.5px dashed #2563eb'
            : error
            ? '1.5px dashed var(--ax-danger-500, #ef4444)'
            : isHovered
            ? '1.5px dashed #94a3b8'
            : '1.5px dashed #cbd5e1',
          borderRadius: 8,
          background: disabled
            ? 'var(--ax-surface-subtle, #f8fafc)'
            : isDragging
            ? '#eff6ff'
            : error
            ? '#fef2f2'
            : isHovered
            ? '#fbfcfd'
            : '#ffffff',
          opacity: disabled ? 0.75 : 1,
          padding: file || preview ? '12px 14px' : '22px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          minHeight: 110,
        }}
      >
        {file || preview ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, textAlign: 'left' }}>
              {preview ? (
                <img
                  src={preview}
                  alt={label}
                  style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--ax-border, #cbd5e1)' }}
                />
              ) : (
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
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file ? file.name : label}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ax-text-muted, #64748b)', marginTop: 2 }}>
                  {file ? `${(file.size / 1024).toFixed(0)} KB · Ready to upload` : 'File selected'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <DropzonePreviewButton file={file} />
              <button
              type="button"
              className="ax-btn ax-btn--ghost ax-btn--sm"
              onClick={handleClear}
              style={{ color: '#ef4444', flexShrink: 0 }}
              title="Remove file"
            >
              Remove
            </button>
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: '#eff6ff',
                color: '#3b82f6',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 6,
              }}
            >
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                <path d="M12 12v9" />
                <path d="m8 16 4-4 4 4" />
              </svg>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-text-strong, #1e293b)' }}>
              Click to upload or drag & drop
            </div>
            <div style={{ fontSize: 11, color: 'var(--ax-text-muted, #64748b)', marginTop: 3 }}>
              PDF, Excel, Word or Images up to 20MB - single file
            </div>
          </>
        )}
      </div>

      {error && (
        <span style={{ fontSize: 11, color: 'var(--ax-danger-500, #ef4444)', marginTop: 2 }}>
          {error}
        </span>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
export function BiharSRTInstallationAssignSites() {
  const navigate = useNavigate();

  // Master datasets
  const [vendorList, setVendorList] = useState<Array<{ id: string; vendorCode?: string; name: string }>>([]);
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [sites, setSites] = useState<SiteItem[]>([]);

  // Form values
  const [vendor, setVendor] = useState('');
  const [district, setDistrict] = useState('');
  const [selectedSiteValues, setSelectedSiteValues] = useState<string[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | undefined>(undefined);
  const [remarks, setRemarks] = useState('');
  const [siteFilterQuery, setSiteFilterQuery] = useState('');

  // Loading / status
  const [loadingMaster, setLoadingMaster] = useState(true);
  const [loadingSites, setLoadingSites] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Section refs for navigation pills
  const sec1 = useRef<HTMLDivElement>(null);
  const sec2 = useRef<HTMLDivElement>(null);
  const sec3 = useRef<HTMLDivElement>(null);
  const sec4 = useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 1. Initial load: vendors from /assign, districts from fetch-district?state=bihar
  const loadMasterData = useCallback(async () => {
    try {
      setLoadingMaster(true);
      setErrorMsg('');

      try {
        const assignData = await biharAdminService.getSrtAssignMaster();

        // Backend returns data.vendor (singular) - also support plural/fallback shapes
        const vendorsRaw =
          assignData?.data?.vendor ??
          assignData?.data?.vendors ??
          assignData?.vendor ??
          assignData?.vendors ??
          assignData?.vendor_list ??
          assignData?.data?.vendor_list ??
          (Array.isArray(assignData?.data) ? assignData.data : Array.isArray(assignData) ? assignData : []);

        if (Array.isArray(vendorsRaw)) {
          const mappedVendors = vendorsRaw
            .map((v: any) => {
              if (typeof v === 'string') return { id: v, name: v };
              const name = String(v?.name || v?.vendor_name || v?.agency_name || v?.firm_name || '').trim();
              const id = String(v?.id ?? v?.vendor_id ?? name).trim();
              const vendorCode = v?.vendor_id ? String(v.vendor_id).trim() : '';
              return { id, vendorCode, name: name || id };
            })
            .filter((v) => Boolean(v.id && v.name));
          setVendorList(mappedVendors);
        }
      } catch (err: any) {
        console.error('Failed to load Bihar SRT vendors:', err);
      }

      // Districts with fixed state param: fetch-district?state=bihar
      try {
        const distRes = await biharAdminService.getSrtDistricts(STATE_VALUE);
        const distErr = extractApiError(distRes);
        if (distErr) {
          console.error('Fetch districts validation/API error:', distRes);
          setErrorMsg(distErr);
          setDistrictList([]);
        } else {
          const distsRaw =
            distRes?.data?.districts ??
            distRes?.data?.district ??
            distRes?.districts ??
            distRes?.district ??
            (Array.isArray(distRes?.data) ? distRes.data : Array.isArray(distRes) ? distRes : []);

          if (Array.isArray(distsRaw)) {
            const list = Array.from(
              new Set(
                distsRaw
                  .map((d: any) =>
                    typeof d === 'string'
                      ? d.trim()
                      : String(d?.district || d?.district_name || d?.name || '').trim()
                  )
                  .filter(Boolean)
              )
            );
            setDistrictList(list);
          }
        }
      } catch (err: any) {
        console.error('Failed to load Bihar SRT districts:', err);
      }
    } catch (err: any) {
      console.error('Failed to load Bihar SRT assignment master data:', err);
    } finally {
      setLoadingMaster(false);
    }
  }, []);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

  // 2. District change -> fetch sites
  useEffect(() => {
    setSelectedSiteValues([]);
    setSiteFilterQuery('');

    if (!district) {
      setSites([]);
      return;
    }

    let active = true;
    setLoadingSites(true);
    biharAdminService
      .getSrtSites(district, STATE_VALUE)
      .then((res: any) => {
        if (!active) return;
        const siteErr = extractApiError(res);
        if (siteErr) {
          console.error('Fetch sites validation/API error:', res);
          setSites([]);
          return;
        }
        const sitesRaw =
          res?.data?.sites ??
          res?.data?.site ??
          res?.data?.sitename ??
          res?.data?.site_name ??
          res?.sites ??
          res?.site ??
          res?.sitename ??
          res?.site_name ??
          (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);

        if (Array.isArray(sitesRaw)) {
          const seen = new Set<string>();
          const list: SiteItem[] = [];
          sitesRaw.forEach((s: any) => {
            if (typeof s === 'string') {
              const clean = s.trim();
              if (clean && !seen.has(clean)) {
                seen.add(clean);
                list.push({ value: clean, name: clean, code: '' });
              }
              return;
            }
            const name = String(s?.site_name || s?.sitename || s?.name || s?.site || '').trim();
            const value =
              s?.id !== undefined && s?.id !== null && String(s.id).trim() !== ''
                ? String(s.id).trim()
                : name;
            const code = String(s?.site_code || s?.ca_no || '').trim();
            if (value && !seen.has(value)) {
              seen.add(value);
              list.push({ value, name: name || value, code });
            }
          });
          setSites(list);
        } else {
          setSites([]);
        }
      })
      .catch((err) => {
        console.error('Failed to load sites for district:', district, err);
        if (active) setSites([]);
      })
      .finally(() => {
        if (active) setLoadingSites(false);
      });

    return () => {
      active = false;
    };
  }, [district]);

  const handleToggleSite = (value: string) => {
    setSelectedSiteValues((prev) => (prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]));
  };

  const handleSelectAll = () => {
    if (selectedSiteValues.length === sites.length) {
      setSelectedSiteValues([]);
    } else {
      setSelectedSiteValues(sites.map((s) => s.value));
    }
  };

  const filteredSites = useMemo(() => {
    const q = siteFilterQuery.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.value.toLowerCase().includes(q)
    );
  }, [sites, siteFilterQuery]);

  // Submit
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!vendor) return setErrorMsg('Vendor Name is required.');
    if (!district) return setErrorMsg('District is required.');
    if (selectedSiteValues.length === 0) return setErrorMsg('Please select at least one site.');
    if (!uploadedFile) return setErrorMsg('Please upload Work Order / Allotment File.');

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('vendor', vendor);
      fd.append('state', STATE_VALUE);
      fd.append('district', district);
      selectedSiteValues.forEach((v) => fd.append('site[]', v));
      fd.append('site_name', selectedSiteValues[0]); // kept for backend compatibility (first selected site)
      fd.append('file', uploadedFile);
      if (remarks.trim()) fd.append('remarks', remarks.trim());

      const res = await biharAdminService.storeSrtAssign(fd);
      const apiErr = extractApiError(res);
      if (apiErr) {
        setErrorMsg(apiErr);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setSuccessMsg(res?.message || `${selectedSiteValues.length} site(s) successfully assigned for Bihar SRT Installation!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      setTimeout(() => {
        navigate(VIEW_ASSIGN_PATH);
      }, 1500);
    } catch (err: any) {
      console.error('Failed to submit Bihar SRT assignment:', err);
      setErrorMsg(err?.message || 'Failed to submit site assignment to server.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const stateDisplay = STATE_VALUE.charAt(0).toUpperCase() + STATE_VALUE.slice(1); // "Bihar"

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      {/* Page Head */}
      <PageHead
        title="Assign Bihar SRT Installation"
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Vendor Management', href: '/vendor-management' },
          { label: 'Bihar SRT', href: '/vendor-management/bihar/srt/installation/dashboard' },
          { label: 'Assign Bihar SRT Installation' },
        ]}
        actions={
          <Link to={VIEW_ASSIGN_PATH} className="ax-btn ax-btn--secondary ax-btn--sm">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ marginRight: 6 }}
            >
              <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
              <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
            </svg>
            View Assigned Sites
          </Link>
        }
      />

      {/* Status Banners */}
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
            onClick={() => setErrorMsg('')}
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

      <form onSubmit={handleSubmit} className="ax-card" noValidate>
        {/* Header with Section Pills */}
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}>
                Assign Bihar SRT Installation
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                The field labels marked with * are required input fields.
                {loadingMaster && <span style={{ marginLeft: 8, color: '#2563eb' }}>Loading API options...</span>}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {selectedSiteValues.length > 0 && (
                <span className="ax-badge ax-badge--soft ax-badge--info" style={{ fontWeight: 600, padding: '4px 12px', fontSize: 12 }}>
                  {selectedSiteValues.length} Site(s) Selected
                </span>
              )}
            </div>
          </div>

          {/* Quick Nav Pills */}
          <div className="swp-section-pills">
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec1)}>
              <span className="pill-num">1</span> Vendor & State
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec2)}>
              <span className="pill-num">2</span> District
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec3)}>
              <span className="pill-num">3</span> Site Name
            </button>
            <button type="button" className="swp-section-pill-btn" onClick={() => scrollTo(sec4)}>
              <span className="pill-num">4</span> Work Order & Remarks
            </button>
          </div>
        </div>

        <div className="ax-card__body">
          {/* Section 1: Vendor & State */}
          <div ref={sec1} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>1. Vendor & State</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Select authorized partner vendor for Bihar SRT installation
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {/* Vendor Name * */}
              <div className="ax-float">
                <select
                  id="vendor_select"
                  className="ax-float__input"
                  value={vendor}
                  onChange={(e) => { setVendor(e.target.value); setErrorMsg(''); }}
                  disabled={loadingMaster || submitting}
                  required
                >
                  <option value="">-- Select Vendor --</option>
                  {vendorList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vendorCode ? `${v.name} (${v.vendorCode})` : v.name}
                    </option>
                  ))}
                </select>
                <label htmlFor="vendor_select" className="ax-float__label floating">
                  Vendor Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>

              {/* State (fixed) */}
              <FloatingInput name="state" label="State" required readOnly value={stateDisplay} />
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 2: District */}
          <div ref={sec2} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>2. District</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Select target district jurisdiction
                </span>
              </div>
            </div>

            <div style={{ maxWidth: '480px' }}>
              <div className="ax-float">
                <select
                  id="district_select"
                  className="ax-float__input"
                  value={district}
                  onChange={(e) => { setDistrict(e.target.value); setErrorMsg(''); }}
                  disabled={loadingMaster || submitting || districtList.length === 0}
                  required
                >
                  <option value="">
                    {loadingMaster ? 'Loading Districts...' : '-- Select District --'}
                  </option>
                  {districtList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <label htmlFor="district_select" className="ax-float__label floating">
                  District <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="swp-section-divider" />

          {/* Section 3: Site Name * */}
          <div ref={sec3} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                  3. Site Name <span style={{ color: '#ef4444' }}>*</span>
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Choose one or more sites of the selected district for installation
                </span>
              </div>
              {sites.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#2563eb' }}>
                    {selectedSiteValues.length} of {sites.length} Selected
                  </span>
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="ax-btn ax-btn--secondary ax-btn--sm"
                    style={{ fontSize: 11, padding: '3px 10px' }}
                  >
                    {selectedSiteValues.length === sites.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
              )}
            </div>

            {/* Quick dropdown for Site Name */}
            <div className="ax-float" style={{ marginBottom: 16, maxWidth: '640px' }}>
              <select
                id="site_dropdown"
                className="ax-float__input"
                value=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (val && !selectedSiteValues.includes(val)) {
                    setSelectedSiteValues((prev) => [...prev, val]);
                  }
                }}
                disabled={!district || loadingSites || sites.length === 0 || submitting}
              >
                <option value="">
                  {!district
                    ? '-- Select District First --'
                    : loadingSites
                    ? 'Loading Sites...'
                    : sites.length === 0
                    ? 'No site available'
                    : '-- Select Site Name --'}
                </option>
                {sites.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.name}
                    {s.code ? ` (${s.code})` : ''}
                  </option>
                ))}
              </select>
              <label htmlFor="site_dropdown" className="ax-float__label floating">
                Site Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            {!district ? (
              <div
                style={{
                  padding: '24px',
                  background: 'var(--ax-surface-subtle, #f8fafc)',
                  border: '1.5px dashed var(--ax-border, #cbd5e1)',
                  borderRadius: 10,
                  color: 'var(--ax-text-muted, #64748b)',
                  fontSize: 13,
                  textAlign: 'center',
                }}
              >
                -- Select District to Load Sites --
              </div>
            ) : loadingSites ? (
              <div style={{ padding: '28px', textAlign: 'center', color: '#2563eb', fontSize: 13 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 14,
                    height: 14,
                    marginRight: 8,
                    verticalAlign: 'middle',
                    border: '2px solid #bfdbfe',
                    borderTopColor: '#2563eb',
                    borderRadius: '50%',
                    animation: 'swp-spin 0.8s linear infinite',
                  }}
                />
                Fetching sites for district &ldquo;{district}&rdquo;...
              </div>
            ) : sites.length === 0 ? (
              <div
                style={{
                  padding: '16px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: 8,
                  color: '#b91c1c',
                  fontSize: 13,
                  textAlign: 'center',
                }}
              >
                No site available
              </div>
            ) : (
              <div style={{ border: '1px solid var(--ax-border, #e2e8f0)', borderRadius: 10, overflow: 'hidden', background: 'var(--ax-surface-solid, #ffffff)' }}>
                <div style={{ padding: '8px 12px', background: 'var(--ax-surface-subtle, #f8fafc)', borderBottom: '1px solid var(--ax-border, #e2e8f0)' }}>
                  <input
                    type="text"
                    className="ax-form-input"
                    value={siteFilterQuery}
                    onChange={(e) => setSiteFilterQuery(e.target.value)}
                    placeholder="Search site name or site code..."
                    style={{ width: '100%', padding: '6px 12px', fontSize: 12, borderRadius: 6 }}
                  />
                </div>

                <div style={{ maxHeight: 260, overflowY: 'auto', padding: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
                    {filteredSites.map((s) => {
                      const isSelected = selectedSiteValues.includes(s.value);
                      return (
                        <div
                          key={s.value}
                          onClick={() => handleToggleSite(s.value)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: `1.5px solid ${isSelected ? '#3b82f6' : 'var(--ax-border, #e2e8f0)'}`,
                            background: isSelected ? '#eff6ff' : 'var(--ax-surface-solid, #ffffff)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            fontSize: 12,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSite(s.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: 'var(--ax-text-strong, #1e293b)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {s.name}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--ax-text-muted, #64748b)' }}>
                              {s.code ? `Code: ${s.code} • ` : ''}
                              {district}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {filteredSites.length === 0 && (
                      <div style={{ gridColumn: '1 / -1', padding: 12, textAlign: 'center', fontSize: 12, color: 'var(--ax-text-muted, #64748b)' }}>
                        No sites match your search.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <hr className="swp-section-divider" />

          {/* Section 4: Work Order & Remarks */}
          <div ref={sec4} className="swp-section-block">
            <div className="swp-section-header">
              <div className="swp-section-title-wrap">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>4. Work Order & Remarks</h3>
                <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                  Attach work order / allotment document and add vendor instructions
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'start' }}>
              {/* File Dropzone */}
              <UploadDropzone
                id="assign_file"
                label="Work Order / Allotment File"
                required
                disabled={submitting}
                file={uploadedFile}
                preview={filePreview}
                onSelect={(selected) => {
                  setUploadedFile(selected);
                  setErrorMsg('');
                  if (filePreview) URL.revokeObjectURL(filePreview);
                  if (selected.type.startsWith('image/')) {
                    setFilePreview(URL.createObjectURL(selected));
                  } else {
                    setFilePreview(undefined);
                  }
                }}
                onRemove={() => {
                  setUploadedFile(null);
                  if (filePreview) {
                    URL.revokeObjectURL(filePreview);
                    setFilePreview(undefined);
                  }
                }}
              />

              {/* Remarks */}
              <div style={{ paddingTop: 22 }}>
                <FloatingInput
                  label="Remarks"
                  name="remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  disabled={submitting}
                  placeholder="Optional assignment remarks"
                />
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--ax-border, #e2e8f0)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
            <Link to={VIEW_ASSIGN_PATH} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={submitting || selectedSiteValues.length === 0}
              style={{ minWidth: 180, fontWeight: 700 }}
            >
              {submitting ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ animation: 'swp-spin 1s linear infinite' }}>
                    <path d="M12 3a9 9 0 1 0 9 9" />
                  </svg>
                  Assigning...
                </span>
              ) : (
                'Assign Bihar SRT Installation'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default BiharSRTInstallationAssignSites;