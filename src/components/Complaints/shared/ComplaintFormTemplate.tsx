import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
<<<<<<< HEAD
import { SkeletonLine, SkeletonRect } from '../../../common';
=======
<<<<<<< HEAD
import { SkeletonLine, SkeletonRect } from '../../../common';
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
} from '../../Vendor-Management/up/Installation/upInstallationShared';
import {
  complaintPortalService,
  normalizeOptions,
  resolveComplaintMediaUrl,
  toDdMmYyyy,
  toInputDate,
} from './complaintPortalService';
import type {
  ChecklistItem,
  ComplaintFormFieldConfig,
  ComplaintFormSectionConfig,
  ComplaintModuleConfig,
  SelectOption,
} from './complaintTypes';

const FORM_EXTRA_CSS = `
  .swp-inst-form .ax-float textarea.ax-float__input {
    height: auto;
    min-height: 92px;
    padding-top: 20px;
    padding-bottom: 10px;
    resize: vertical;
  }
  .swp-inst-form .ax-float textarea.ax-float__input + .ax-float__label {
    top: 18px;
    transform: translateY(-50%);
  }
  .swp-inst-form .ax-float textarea.ax-float__input:focus + .ax-float__label,
  .swp-inst-form .ax-float textarea.ax-float__input:not(:placeholder-shown) + .ax-float__label,
  .swp-inst-form .ax-float__label.floating,
  .swp-inst-form .ax-float__label.has-val {
    top: 0;
    transform: translateY(-50%);
    font-size: 11px;
    font-weight: 500;
  }
  .swp-inst-form .swp-field-span-2 {
    grid-column: span 2;
  }
  .swp-inst-form .swp-field-span-full {
    grid-column: 1 / -1;
  }
  @media (max-width: 720px) {
    .swp-inst-form .swp-field-span-2,
    .swp-inst-form .swp-field-span-full {
      grid-column: 1 / -1;
    }
  }
  .swp-radio-group {
    display: flex;
    align-items: center;
    gap: 16px;
    min-height: 46px;
    padding: 8px 14px;
    border: 1px solid var(--ax-border, #cbd5e1);
    border-radius: var(--ax-radius-md, 8px);
    background: var(--ax-surface-solid, #ffffff);
  }
  .swp-radio-label-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--ax-text-muted, #64748b);
    margin-right: 4px;
  }
  .swp-radio-option {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 500;
    color: var(--ax-text, #0f172a);
    cursor: pointer;
  }
`;

function toOptionList(raw?: SelectOption[] | string[]): SelectOption[] {
  if (!raw || !Array.isArray(raw)) return [];
  return raw.map((item) =>
    typeof item === 'string' ? { value: item, label: item } : item
  );
}

export interface ComplaintFormTemplateProps {
  config: ComplaintModuleConfig;
}

export function ComplaintFormTemplate({ config }: ComplaintFormTemplateProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit') || searchParams.get('id');
  const isEditing = Boolean(editId);

  const [sections, setSections] = useState<ComplaintFormSectionConfig[]>(config.form.sections);
  const [values, setValues] = useState<Record<string, any>>({});
  const [dynamicOptions, setDynamicOptions] = useState<Record<string, SelectOption[]>>({});
  const [checklistOptions, setChecklistOptions] = useState<Record<string, ChecklistItem[]>>({});
  const [checklistSearch, setChecklistSearch] = useState<Record<string, string>>({});
  const [quickAddValue, setQuickAddValue] = useState<Record<string, string>>({});
  const [loadingField, setLoadingField] = useState<Record<string, boolean>>({});

  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [filePreviews, setFilePreviews] = useState<Record<string, string | undefined>>({});
  const [existingFiles, setExistingFiles] = useState<Record<string, string | undefined>>({});

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const defaultValues = useMemo(() => {
    const out: Record<string, any> = { state: config.stateLabel };
    sections.forEach((sec) => {
      sec.fields.forEach((f) => {
        if (f.type === 'checklist') {
          out[f.name] = [];
        } else if (f.defaultValue !== undefined) {
          out[f.name] = f.defaultValue;
        } else if (f.name === 'state') {
          out[f.name] = config.stateLabel;
        } else if (f.type === 'date' && f.name.includes('complaint_date')) {
          out[f.name] = new Date().toISOString().slice(0, 10);
        } else {
          out[f.name] = '';
        }
      });
    });
    return out;
  }, [config.stateLabel, sections]);

  useEffect(() => {
    setSections(config.form.sections);
  }, [config]);

  // Initial load: master options + edit record hydration
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setValues(defaultValues);
    setDynamicOptions({});
    setFiles({});
    setFilePreviews({});
    setExistingFiles({});

    const load = async () => {
      try {
        if (editId && config.api.editFetch) {
          const editRes = await complaintPortalService.fetchEditRecord(
            config.api.editFetch,
            editId
          );
          if (cancelled) return;
          if (editRes) {
            if (Object.keys(editRes.optionsByKey).length > 0) {
              setDynamicOptions((prev) => ({ ...prev, ...editRes.optionsByKey }));
            } else if (config.api.formInit) {
              try {
                const initRes = await complaintPortalService.fetchFormInit(config.api.formInit);
                if (!cancelled && initRes?.optionsByKey) {
                  setDynamicOptions((prev) => ({ ...prev, ...initRes.optionsByKey }));
                }
              } catch {
                // ignore optional init fallback on edit
              }
            }
            const rec = editRes.record || {};
            const hydrated: Record<string, any> = { ...defaultValues };

            // Copy raw record fields first
            Object.keys(rec).forEach((k) => {
              if (rec[k] !== undefined && rec[k] !== null) {
                hydrated[k] = rec[k];
              }
            });

            // Apply explicit hydrateKeys & date formatting
            config.form.sections.forEach((sec) => {
              sec.fields.forEach((f) => {
                const keys = [f.name, ...(f.hydrateKeys || [])];
                for (const k of keys) {
                  if (rec[k] !== undefined && rec[k] !== null && String(rec[k]).trim() !== '') {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                    let s = String(rec[k]).trim();
                    while ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
                      s = s.slice(1, -1).trim();
                    }
<<<<<<< HEAD
                    hydrated[f.name] =
                      f.type === 'date' ? toInputDate(s) || s : s;
=======
                    hydrated[f.name] =
                      f.type === 'date' ? toInputDate(s) || s : s;
=======
                    hydrated[f.name] =
                      f.type === 'date' ? toInputDate(rec[k]) || String(rec[k]) : String(rec[k]);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                    break;
                  }
                }
              });
            });

            setValues(hydrated);

            // Load dependent dropdowns for hydrated parent values
            for (const f of config.form.sections.flatMap((s) => s.fields)) {
              if (f.loadOptions && f.dependsOn?.every((d) => hydrated[d])) {
                try {
                  const loaded = await f.loadOptions(hydrated);
                  if (!cancelled && Array.isArray(loaded) && loaded.length > 0) {
<<<<<<< HEAD
                    const normalized = normalizeOptions(loaded);
=======
<<<<<<< HEAD
                    const normalized = normalizeOptions(loaded);
                    setDynamicOptions((p) => ({
                      ...p,
                      [f.name]: normalized,
                    }));
                    if (!hydrated[f.name] && f.alsoSubmitOptionLabelAs && hydrated[f.alsoSubmitOptionLabelAs]) {
                      const targetLbl = String(hydrated[f.alsoSubmitOptionLabelAs]).trim().toLowerCase();
                      const match = normalized.find((o) => o.label.trim().toLowerCase() === targetLbl);
                      if (match) {
                        setValues((p) => ({ ...p, [f.name]: match.value }));
                      }
                    }
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                    setDynamicOptions((p) => ({
                      ...p,
                      [f.name]: normalized,
                    }));
<<<<<<< HEAD
                    if (!hydrated[f.name] && f.alsoSubmitOptionLabelAs && hydrated[f.alsoSubmitOptionLabelAs]) {
                      const targetLbl = String(hydrated[f.alsoSubmitOptionLabelAs]).trim().toLowerCase();
                      const match = normalized.find((o) => o.label.trim().toLowerCase() === targetLbl);
                      if (match) {
                        setValues((p) => ({ ...p, [f.name]: match.value }));
                      }
                    }
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                  }
                } catch {
                  // keep edit response options
                }
              }
            }

            // Resolve existing file labels
            const existingMap: Record<string, string | undefined> = {};
            config.form.sections.forEach((sec) => {
              sec.fields.forEach((f) => {
                if (f.type === 'file') {
                  const keys = [f.name, ...(f.existingFileKeys || ['file', 'document', 'file1'])];
                  for (const k of keys) {
                    const raw = rec[k];
                    if (raw && typeof raw === 'string' && raw.trim() && raw !== 'null') {
                      existingMap[f.name] = raw.split('/').pop() || resolveComplaintMediaUrl(raw);
                      break;
                    }
                  }
                }
              });
            });
            setExistingFiles(existingMap);
          }
        } else {
          const initRes = await complaintPortalService.fetchFormInit(config.api.formInit);
          if (cancelled) return;
          if (initRes.dynamicSections && initRes.dynamicSections.length > 0) {
            setSections(initRes.dynamicSections);
          }
          if (Object.keys(initRes.optionsByKey).length > 0) {
            setDynamicOptions(initRes.optionsByKey);
          }
          if (initRes.initialValues) {
            setValues((prev) => ({ ...prev, ...initRes.initialValues }));
          }

          const independentFields = config.form.sections
            .flatMap((s) => s.fields)
            .filter((f) => f.loadOptions && (!f.dependsOn || f.dependsOn.length === 0));

          for (const field of independentFields) {
            setLoadingField((p) => ({ ...p, [field.name]: true }));
            try {
              const loaded = await field.loadOptions!(defaultValues);
              if (cancelled) return;
              if (field.type === 'checklist') {
                setChecklistOptions((p) => ({ ...p, [field.name]: loaded as ChecklistItem[] }));
              } else {
                setDynamicOptions((p) => ({ ...p, [field.name]: loaded as SelectOption[] }));
              }
            } catch {
              // ignore non-critical
            } finally {
              if (!cancelled) setLoadingField((p) => ({ ...p, [field.name]: false }));
            }
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setErrorMsg(err?.message || `Failed to load ${config.categoryLabel} form data.`);
        }
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [config.id, editId]);

  const scrollToSection = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getFieldOptions = (field: ComplaintFormFieldConfig): SelectOption[] => {
<<<<<<< HEAD
    const prep = field.prependOptions || [];
    if (dynamicOptions[field.name]?.length) return [...prep, ...dynamicOptions[field.name]];
=======
<<<<<<< HEAD
    const prep = field.prependOptions || [];
    if (dynamicOptions[field.name]?.length) return [...prep, ...dynamicOptions[field.name]];
    if (field.optionsKey && dynamicOptions[field.optionsKey]?.length) {
      return [...prep, ...dynamicOptions[field.optionsKey]];
    }
    return [...prep, ...toOptionList(field.options)];
=======
    if (dynamicOptions[field.name]?.length) return dynamicOptions[field.name];
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    if (field.optionsKey && dynamicOptions[field.optionsKey]?.length) {
      return [...prep, ...dynamicOptions[field.optionsKey]];
    }
<<<<<<< HEAD
    return [...prep, ...toOptionList(field.options)];
=======
    return toOptionList(field.options);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  };

  const handleFieldChange = async (field: ComplaintFormFieldConfig, nextVal: string) => {
    setErrorMsg('');
    const updatedValues: Record<string, any> = { ...values, [field.name]: nextVal };

    if (field.alsoSubmitOptionLabelAs) {
      const opts = getFieldOptions(field);
      const chosen = opts.find((o) => o.value === nextVal);
      if (chosen) {
        updatedValues[field.alsoSubmitOptionLabelAs] = chosen.label;
      }
    }

    const allFields = sections.flatMap((s) => s.fields);
<<<<<<< HEAD
    // Collect direct + transitive dependent fields (e.g., district -> block -> village -> beneficiary)
    const depNames = new Set<string>();
    const queue = [field.name];
    while (queue.length > 0) {
      const parent = queue.shift()!;
      allFields.forEach((f) => {
        if (f.dependsOn?.includes(parent) && !depNames.has(f.name)) {
          depNames.add(f.name);
          queue.push(f.name);
        }
      });
    }
    const dependents = allFields.filter((f) => depNames.has(f.name));
=======
    const dependents = allFields.filter((f) => f.dependsOn?.includes(field.name));
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    dependents.forEach((dep) => {
      updatedValues[dep.name] = dep.type === 'checklist' ? [] : '';
    });

    setValues(updatedValues);

    if (dependents.length > 0) {
      setDynamicOptions((prev) => {
        const next = { ...prev };
        dependents.forEach((dep) => {
          if (dep.type !== 'checklist') delete next[dep.name];
        });
        return next;
      });
      setChecklistOptions((prev) => {
        const next = { ...prev };
        dependents.forEach((dep) => {
          if (dep.type === 'checklist') next[dep.name] = [];
        });
        return next;
      });
    }

    if (field.onChangeAutoFill && nextVal) {
      try {
        const opts = getFieldOptions(field);
        const auto = await field.onChangeAutoFill(nextVal, updatedValues, opts);
        if (auto && typeof auto === 'object') {
          setValues((prev) => ({ ...prev, ...auto }));
        }
      } catch (err: any) {
        setErrorMsg(err?.message || `Failed to fetch details for ${field.label}.`);
      }
    }

    if (nextVal) {
      for (const dep of dependents) {
        if (!dep.loadOptions) continue;
<<<<<<< HEAD
        // Only trigger cascading lookup once every required parent dependency is selected
        const allParentsSelected =
          !dep.dependsOn ||
          dep.dependsOn.every((parent) => String(updatedValues[parent] ?? '').trim() !== '');
        if (!allParentsSelected) continue;

=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        setLoadingField((p) => ({ ...p, [dep.name]: true }));
        try {
          const loaded = await dep.loadOptions(updatedValues);
          if (dep.type === 'checklist') {
            setChecklistOptions((p) => ({ ...p, [dep.name]: loaded as ChecklistItem[] }));
          } else {
            setDynamicOptions((p) => ({
              ...p,
              [dep.name]: normalizeOptions(loaded),
            }));
          }
        } catch (err: any) {
          setErrorMsg(err?.message || `Failed to load ${dep.label}.`);
        } finally {
          setLoadingField((p) => ({ ...p, [dep.name]: false }));
        }
      }
    }
  };

  const toggleChecklistItem = (fieldName: string, id: string | number) => {
    setValues((prev) => {
      const current: (string | number)[] = Array.isArray(prev[fieldName]) ? prev[fieldName] : [];
      const exists = current.some((x) => String(x) === String(id));
      return {
        ...prev,
        [fieldName]: exists
          ? current.filter((x) => String(x) !== String(id))
          : [...current, id],
      };
    });
  };

  const handleChecklistSelectAll = (fieldName: string, filtered: ChecklistItem[]) => {
    setValues((prev) => {
      const current: (string | number)[] = Array.isArray(prev[fieldName]) ? prev[fieldName] : [];
      const allSelected =
        filtered.length > 0 &&
        filtered.every((item) => current.some((c) => String(c) === String(item.id)));
      return {
        ...prev,
        [fieldName]: allSelected ? [] : filtered.map((i) => i.id),
      };
    });
  };

  const allFields = useMemo(() => sections.flatMap((s) => s.fields), [sections]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    for (const f of allFields) {
      if (!f.required) continue;
<<<<<<< HEAD
      if (f.visibleWhen && !f.visibleWhen(values, isEditing)) continue;
=======
<<<<<<< HEAD
      if (f.visibleWhen && !f.visibleWhen(values, isEditing)) continue;
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      if (f.type === 'file') {
        if (!isEditing && !files[f.name] && !existingFiles[f.name]) {
          setErrorMsg(`${f.label} is required.`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      } else if (f.type === 'checklist') {
        const arr = values[f.name];
        if (!Array.isArray(arr) || arr.length === 0) {
          setErrorMsg(`Please select at least one ${f.label}.`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      } else {
        const val = values[f.name];
        if (val === undefined || val === null || String(val).trim() === '') {
          setErrorMsg(`${f.label} is required.`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
    }

    for (const f of allFields) {
<<<<<<< HEAD
      if (f.visibleWhen && !f.visibleWhen(values, isEditing)) continue;
=======
<<<<<<< HEAD
      if (f.visibleWhen && !f.visibleWhen(values, isEditing)) continue;
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      if (f.type === 'file' && files[f.name]) {
        const maxMb = f.maxSizeMb ?? 5;
        if (files[f.name]!.size > maxMb * 1024 * 1024) {
          setErrorMsg(`${f.label} file size must not exceed ${maxMb} MB.`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      const raw = values[f.name];
      const str = raw !== undefined && raw !== null ? String(raw).trim() : '';
      if (str && f.exactDigits && (!/^\d+$/.test(str) || str.length !== f.exactDigits)) {
        setErrorMsg(`${f.label} must be exactly ${f.exactDigits} digits.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (str && f.numericOnly && !/^-?\d+(\.\d+)?$/.test(str)) {
        setErrorMsg(`${f.label} must be a valid number.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    }

    setLoading(true);
    try {
      const fd = new FormData();
      if (isEditing && editId) {
        fd.append('id', editId);
      }

      // Include any extra auto-filled hidden values (like kbid, kcid, ogid)
      const submittedKeys = new Set<string>();

      const skipOnUpdateNames = new Set(
        isEditing
          ? allFields.filter((f) => f.skipOnUpdate).map((f) => f.name)
          : []
      );

      allFields.forEach((f) => {
        if (skipOnUpdateNames.has(f.name)) return;
        if (f.type === 'file') {
          if (files[f.name]) {
            fd.append(f.name, files[f.name]!);
            submittedKeys.add(f.name);
          }
        } else if (f.type === 'checklist') {
          const arr: (string | number)[] = Array.isArray(values[f.name]) ? values[f.name] : [];
          const key = f.submitArrayKey || `${f.name}[]`;
          arr.forEach((itemId: string | number) => fd.append(key, String(itemId)));
          submittedKeys.add(f.name);
        } else {
          const val = values[f.name];
          if (val !== undefined && val !== null && String(val).trim() !== '') {
            let formatted = String(val).trim();
            if (f.type === 'date' && f.submitDateFormat === 'dd-mm-yyyy') {
              formatted = toDdMmYyyy(formatted);
            }
<<<<<<< HEAD
            const targetKey = isEditing && f.editSubmitKey ? f.editSubmitKey : f.name;
            fd.append(targetKey, formatted);
            submittedKeys.add(targetKey);
=======
<<<<<<< HEAD
            const targetKey = isEditing && f.editSubmitKey ? f.editSubmitKey : f.name;
            fd.append(targetKey, formatted);
            submittedKeys.add(targetKey);
=======
            fd.append(f.name, formatted);
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            submittedKeys.add(f.name);
          }
        }
      });

      // Append any remaining auto-filled values (e.g. kbid, kcid, ogid, farmer_name, beneficiary_name)
      Object.entries(values).forEach(([k, v]) => {
        if (submittedKeys.has(k) || skipOnUpdateNames.has(k) || k === 'state') return;
        if (v !== undefined && v !== null && typeof v !== 'object' && String(v).trim() !== '') {
          fd.append(k, String(v).trim());
        }
      });

      const targetEndpoint =
        isEditing && config.api.update
          ? typeof config.api.update === 'function'
            ? config.api.update(editId!)
            : config.api.update
          : config.api.create;

      const res = await complaintPortalService.submitForm(targetEndpoint, fd);
      if (res.success) {
        setSuccessMsg(
          res.message ||
            `${config.categoryLabel} successfully ${isEditing ? 'updated' : 'registered'}!`
        );
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          navigate(config.routes.view);
        }, 1200);
      } else {
        setErrorMsg(res.message || 'Validation failed. Please check form inputs.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message || `Failed to ${isEditing ? 'update' : 'submit'} ${config.categoryLabel}.`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: ComplaintFormFieldConfig) => {
<<<<<<< HEAD
    if (field.visibleWhen && !field.visibleWhen(values, isEditing)) return null;
=======
<<<<<<< HEAD
    if (field.visibleWhen && !field.visibleWhen(values, isEditing)) return null;
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    const val = values[field.name] ?? '';
    const spanClass =
      field.colSpan === 'full'
        ? 'swp-field-span-full'
        : field.colSpan === 2
        ? 'swp-field-span-2'
        : '';

    if (field.type === 'radio') {
      const opts = getFieldOptions(field);
      return (
        <div key={field.name} className={`swp-radio-group ${spanClass}`}>
          <span className="swp-radio-label-title">
            {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}:
          </span>
          {opts.map((opt) => (
            <label key={opt.value} className="swp-radio-option">
              <input
                type="radio"
                name={`${config.id}_${field.name}`}
                value={opt.value}
                checked={String(val) === opt.value}
                onChange={(e) => handleFieldChange(field, e.target.value)}
                disabled={loading || field.disabled}
                style={{ accentColor: '#2563eb' }}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      );
    }

    if (field.type === 'checklist') {
      const items = checklistOptions[field.name] || [];
      const selected: (string | number)[] = Array.isArray(val) ? val : [];
      const q = (checklistSearch[field.name] || '').trim().toLowerCase();
      const filtered = !q
        ? items
        : items.filter(
            (item) =>
              String(item.id).toLowerCase().includes(q) ||
              item.title.toLowerCase().includes(q) ||
              (item.code || '').toLowerCase().includes(q) ||
              (item.subtitle || '').toLowerCase().includes(q)
          );
      const isFetching = Boolean(loadingField[field.name]);
      const parentMissing = field.dependsOn?.some((dep) => !values[dep]);

      return (
        <div key={field.name} className="swp-field-span-full">
          {items.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span className="ax-badge ax-badge--soft ax-badge--accent" style={{ fontWeight: 600 }}>
                {selected.length} of {items.length} selected
              </span>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--xs"
                onClick={() => handleChecklistSelectAll(field.name, filtered)}
              >
                {selected.length === filtered.length && filtered.length > 0
                  ? 'Deselect All'
                  : 'Select All'}
              </button>
            </div>
          )}

          {parentMissing ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
              -- Select required parent fields above to load {field.label} --
            </div>
          ) : isFetching ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, color: '#2563eb', fontSize: 13 }}>
              <span className="ax-spinner" style={{ marginRight: 8 }} />
              Fetching {field.label}...
            </div>
          ) : items.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
              No {field.label.toLowerCase()} records available.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                <select
                  className="ax-input ax-input--sm"
                  style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                  value={quickAddValue[field.name] || ''}
                  onChange={(e) => {
                    const picked = e.target.value;
                    setQuickAddValue((p) => ({ ...p, [field.name]: picked }));
                    if (picked && !selected.some((x) => String(x) === picked)) {
                      toggleChecklistItem(field.name, picked);
                    }
                  }}
                  disabled={loading}
                >
                  <option value="">-- Quick Add {field.label} ({items.length}) --</option>
                  {items.map((item) => {
                    const checked = selected.some((x) => String(x) === String(item.id));
                    return (
                      <option key={item.id} value={String(item.id)}>
                        {checked ? '✓ ' : ''}
                        {item.title} {item.code ? `(${item.code})` : ''} — #{item.id}
                      </option>
                    );
                  })}
                </select>

                <input
                  type="text"
                  value={checklistSearch[field.name] || ''}
                  onChange={(e) =>
                    setChecklistSearch((p) => ({ ...p, [field.name]: e.target.value }))
                  }
                  placeholder={`Search ${field.label.toLowerCase()} by ID, code or name...`}
                  className="ax-input ax-input--sm"
                  style={{ width: '100%', height: 38, borderRadius: 6, fontSize: 13 }}
                />
              </div>

              <div className="swp-site-list">
                {filtered.map((item) => {
                  const isChecked = selected.some((x) => String(x) === String(item.id));
                  return (
                    <div
                      key={item.id}
                      className={`swp-site-item ${isChecked ? 'selected' : ''}`}
                      onClick={() => toggleChecklistItem(field.name, item.id)}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleChecklistItem(field.name, item.id)}
                        onClick={(e) => e.stopPropagation()}
                        style={{ width: 16, height: 16, marginTop: 2, cursor: 'pointer', accentColor: '#2563eb' }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                          <span>ID: <b>#{item.id}</b></span>
                          {item.code && <span>Code: <b>{item.code}</b></span>}
                          {item.subtitle && <span>{item.subtitle}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (field.type === 'file') {
      const fObj = files[field.name] || null;
      return (
        <div
          key={field.name}
          className={spanClass || 'swp-field-span-full'}
          style={{ maxWidth: field.maxWidth ?? 540 }}
        >
          <UploadDropzone
            id={`${config.id}_${field.name}`}
            label={field.label}
            required={!isEditing && field.required}
            accept={field.accept || '.pdf,.jpg,.jpeg,.png'}
            helperText={field.helperText || `PDF, JPG, JPEG or PNG (Max ${field.maxSizeMb ?? 5} MB)`}
            existingFileLabel={existingFiles[field.name]}
            disabled={loading || field.disabled}
            file={fObj}
            preview={filePreviews[field.name]}
            onSelect={(selected) => {
              setFiles((p) => ({ ...p, [field.name]: selected }));
              if (selected.type.startsWith('image/')) {
                setFilePreviews((p) => ({
                  ...p,
                  [field.name]: URL.createObjectURL(selected),
                }));
              } else {
                setFilePreviews((p) => ({ ...p, [field.name]: undefined }));
              }
            }}
            onRemove={() => {
              setFiles((p) => ({ ...p, [field.name]: null }));
              const prevUrl = filePreviews[field.name];
              if (prevUrl) URL.revokeObjectURL(prevUrl);
              setFilePreviews((p) => ({ ...p, [field.name]: undefined }));
            }}
          />
        </div>
      );
    }

    if (field.type === 'select') {
      const baseOpts = getFieldOptions(field);
      const strVal = String(val).trim();
      const opts =
        strVal && !baseOpts.some((o) => o.value === strVal)
          ? [{ value: strVal, label: strVal }, ...baseOpts]
          : baseOpts;
      const isFetching = Boolean(loadingField[field.name]);
      const parentMissing = field.dependsOn?.some((dep) => !values[dep]);
      return (
        <div key={field.name} className={`ax-float ${spanClass}`} style={field.maxWidth ? { maxWidth: field.maxWidth } : undefined}>
          <select
            id={`${config.id}_${field.name}`}
            className="ax-float__input"
            value={String(val)}
            onChange={(e) => handleFieldChange(field, e.target.value)}
            disabled={loading || initialLoading || isFetching || field.disabled || parentMissing}
            required={field.required}
          >
            <option value="">
              {isFetching
                ? `Loading ${field.label.toLowerCase()}...`
                : `-- Select ${field.label} --`}
            </option>
            {opts.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <label htmlFor={`${config.id}_${field.name}`} className="ax-float__label floating">
            {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
          </label>
        </div>
      );
    }

    if (field.type === 'textarea') {
      const hasVal = String(val).length > 0;
      return (
        <div key={field.name} className={`ax-float ${spanClass}`}>
          <textarea
            id={`${config.id}_${field.name}`}
            name={field.name}
            rows={field.rows || 3}
            className="ax-float__input"
            value={String(val)}
            onChange={(e) => handleFieldChange(field, e.target.value)}
            disabled={loading || field.disabled}
            readOnly={field.readOnly}
            required={field.required}
            placeholder={field.placeholder || field.label}
          />
          <label
            htmlFor={`${config.id}_${field.name}`}
            className={`ax-float__label ${hasVal ? 'has-val' : ''}`}
          >
            {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
          </label>
        </div>
      );
    }

    return (
      <div key={field.name} className={spanClass} style={field.maxWidth ? { maxWidth: field.maxWidth } : undefined}>
        <FloatingInput
          label={field.label}
          name={`${config.id}_${field.name}`}
          type={field.type === 'readonly' ? 'text' : field.type}
          value={String(val)}
          onChange={(e) => handleFieldChange(field, e.target.value)}
          required={field.required}
          disabled={loading || field.disabled || field.type === 'readonly'}
          readOnly={field.readOnly || field.type === 'readonly'}
          placeholder={field.placeholder || field.label}
        />
      </div>
    );
  };

  const pageTitle = isEditing
    ? `${config.form.editTitle || `Edit ${config.categoryLabel}`} #${editId}`
    : config.form.title;

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>
      <style>{FORM_EXTRA_CSS}</style>

      <PageHead
        title={pageTitle}
        subtitle={config.form.subtitle || 'The field labels marked with * are required input fields.'}
        breadcrumbs={[
          ...config.breadcrumbsBase,
          { label: isEditing ? 'Edit Complaint' : 'Add Complaint' },
        ]}
        actions={
          <Link
            to={config.routes.view}
            className="ax-btn ax-btn--primary ax-btn--sm"
          >
            View {config.categoryLabel}
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} className="ax-card">
        <div className="ax-card__header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2
                className="ax-card__title"
                style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--ax-text-strong, #0f172a)' }}
              >
                {pageTitle}
              </h2>
              <p
                className="ax-card__subtitle"
                style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}
              >
                {config.form.cardSubtitle || 'The field labels marked with * are required input fields.'}
              </p>
            </div>
            {initialLoading && (
              <span style={{ fontSize: 12, color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" /> Loading master data...
              </span>
            )}
          </div>

          <div className="swp-section-pills">
            {sections.map((sec, idx) => (
              <button
                key={sec.id}
                type="button"
                className="swp-section-pill-btn"
                onClick={() => scrollToSection(sec.id)}
              >
                <span className="pill-num">{idx + 1}</span> {sec.pillLabel || sec.title}
              </button>
            ))}
          </div>
        </div>

        <div className="ax-card__body">
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          {initialLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }} aria-busy="true" aria-label="Loading form">
              {sections.map((sec, idx) => (
                <div key={sec.id}>
                  {idx > 0 && <hr className="swp-section-divider" />}
                  <div style={{ marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <SkeletonLine width={220} height="1.05em" />
                    <SkeletonLine width={340} height="0.8em" />
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        sec.columns === 1 ? '1fr' : 'repeat(auto-fit, minmax(260px, 1fr))',
                      gap: 16,
                    }}
                  >
                    {Array.from({ length: Math.min(sec.fields.length || 4, 8) }).map((_, fIdx) => (
                      <SkeletonRect key={fIdx} width="100%" height={44} borderRadius="var(--ax-radius-md)" />
                    ))}
<<<<<<< HEAD
=======
                  </div>
                </div>
              ))}
              <div
                style={{
                  marginTop: 12,
                  paddingTop: 20,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 12,
                }}
              >
                <SkeletonRect width={96} height={38} borderRadius="var(--ax-radius-md)" />
                <SkeletonRect width={200} height={38} borderRadius="var(--ax-radius-md)" />
              </div>
            </div>
          ) : (
            <>
              {sections.map((sec, idx) => (
                <div key={sec.id}>
                  {idx > 0 && <hr className="swp-section-divider" />}

                  <div
                    ref={(el) => {
                      sectionRefs.current[sec.id] = el;
                    }}
                    className="swp-section-block"
                  >
                    <div className="swp-section-header">
                      <div className="swp-section-title-wrap">
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                          {idx + 1}. {sec.title}
                        </h3>
                        {sec.description && (
                          <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                            {sec.description}
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          sec.columns === 1
                            ? '1fr'
                            : 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 16,
                      }}
                    >
                      {sec.fields.map((field) => renderField(field))}
                    </div>
                  </div>
                </div>
              ))}

              <div
                style={{
                  marginTop: 32,
                  paddingTop: 20,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 12,
                }}
              >
                <Link to={config.routes.view} className="ax-btn ax-btn--secondary">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="ax-btn ax-btn--primary"
                  disabled={loading}
                  style={{ minWidth: 200, fontWeight: 700 }}
                >
                  {loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span className="ax-spinner" /> {isEditing ? 'Updating...' : 'Submitting...'}
                    </span>
                  ) : isEditing ? (
                    config.form.editSubmitLabel || `Update ${config.categoryLabel}`
                  ) : (
                    config.form.submitLabel || `Submit ${config.categoryLabel} →`
                  )}
                </button>
              </div>
            </>
          )}
=======
          {sections.map((sec, idx) => (
            <div key={sec.id}>
              {idx > 0 && <hr className="swp-section-divider" />}

              <div
                ref={(el) => {
                  sectionRefs.current[sec.id] = el;
                }}
                className="swp-section-block"
              >
                <div className="swp-section-header">
                  <div className="swp-section-title-wrap">
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                      {idx + 1}. {sec.title}
                    </h3>
                    {sec.description && (
                      <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                        {sec.description}
                      </span>
                    )}
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
                  </div>
                </div>
              ))}
              <div
                style={{
                  marginTop: 12,
                  paddingTop: 20,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 12,
                }}
              >
                <SkeletonRect width={96} height={38} borderRadius="var(--ax-radius-md)" />
                <SkeletonRect width={200} height={38} borderRadius="var(--ax-radius-md)" />
              </div>
            </div>
          ) : (
            <>
              {sections.map((sec, idx) => (
                <div key={sec.id}>
                  {idx > 0 && <hr className="swp-section-divider" />}

<<<<<<< HEAD
                  <div
                    ref={(el) => {
                      sectionRefs.current[sec.id] = el;
                    }}
                    className="swp-section-block"
                  >
                    <div className="swp-section-header">
                      <div className="swp-section-title-wrap">
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                          {idx + 1}. {sec.title}
                        </h3>
                        {sec.description && (
                          <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                            {sec.description}
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          sec.columns === 1
                            ? '1fr'
                            : 'repeat(auto-fit, minmax(260px, 1fr))',
                        gap: 16,
                      }}
                    >
                      {sec.fields.map((field) => renderField(field))}
                    </div>
                  </div>
                </div>
              ))}

              <div
                style={{
                  marginTop: 32,
                  paddingTop: 20,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 12,
                }}
              >
                <Link to={config.routes.view} className="ax-btn ax-btn--secondary">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="ax-btn ax-btn--primary"
                  disabled={loading}
                  style={{ minWidth: 200, fontWeight: 700 }}
                >
                  {loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span className="ax-spinner" /> {isEditing ? 'Updating...' : 'Submitting...'}
                    </span>
                  ) : isEditing ? (
                    config.form.editSubmitLabel || `Update ${config.categoryLabel}`
                  ) : (
                    config.form.submitLabel || `Submit ${config.categoryLabel} →`
                  )}
                </button>
              </div>
            </>
          )}
=======
          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to={config.routes.view} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> {isEditing ? 'Updating...' : 'Submitting...'}
                </span>
              ) : isEditing ? (
                config.form.editSubmitLabel || `Update ${config.categoryLabel}`
              ) : (
                config.form.submitLabel || `Submit ${config.categoryLabel} →`
              )}
            </button>
          </div>
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        </div>
      </form>
    </div>
  );
}

export default ComplaintFormTemplate;
