import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  UploadDropzone,
  StatusFeedbackBanners,
  matchFormFieldErrors,
  scrollToAndFocusField,
  type BannerFieldErrorLink,
} from './mainPortalUi';
import { mainPortalService, normalizeOptions } from './mainPortalService';
import type {
  MainPortalFormFieldConfig,
  MainPortalModuleConfig,
  SelectOption,
} from './mainPortalTypes';

export const FORM_EXTRA_CSS = `
  ${SINGLE_CARD_FORM_CSS}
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
  .swp-inst-form .swp-field-span-2 { grid-column: span 2; }
  .swp-inst-form .swp-field-span-full { grid-column: 1 / -1; }
  .swp-inst-form .mp-form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 16px;
    align-items: end;
  }
  .swp-inst-form .mp-form-grid--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .swp-inst-form .mp-form-grid--4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .swp-inst-form .mp-form-grid--1 {
    grid-template-columns: 1fr;
  }
  @media (max-width: 1100px) {
    .swp-inst-form .mp-form-grid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 900px) {
    .swp-inst-form .mp-form-grid--3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 720px) {
    .swp-inst-form .swp-field-span-2,
    .swp-inst-form .swp-field-span-full { grid-column: 1 / -1; }
    .swp-inst-form .mp-form-grid,
    .swp-inst-form .mp-form-grid--3,
    .swp-inst-form .mp-form-grid--4 { grid-template-columns: 1fr; }
  }
`;

function toOptionList(raw?: SelectOption[] | string[]): SelectOption[] {
  if (!raw || !Array.isArray(raw)) return [];
  return raw.map((item) => (typeof item === 'string' ? { value: item, label: item } : item));
}

function downloadSampleCsv(headers: string[], filename: string) {
  const csv = `${headers.join(',')}\r\n`;
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MainPortalFormTemplate({ config }: { config: MainPortalModuleConfig }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit') || searchParams.get('id');
  const isEditing = Boolean(editId);

  const sections = config.form?.sections || [];
  const [values, setValues] = useState<Record<string, any>>({});
  const [dynamicOptions, setDynamicOptions] = useState<Record<string, SelectOption[]>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [filePreviews, setFilePreviews] = useState<Record<string, string | undefined>>({});
  const [existingFileNames, setExistingFileNames] = useState<Record<string, string | undefined>>({});
  const [initialLoading, setInitialLoading] = useState(true);
  const [editLoadFailed, setEditLoadFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scrollTo = (id: string) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const triggerFieldError = (fieldName: string) => {
    const el =
      fieldRefs.current[fieldName] ||
      (document.querySelector(`[data-field-name="${fieldName}"]`) as HTMLDivElement | null);
    scrollToAndFocusField(el);
  };

  useEffect(() => {
    let cancelled = false;
    const defaults: Record<string, any> = {};
    sections.forEach((sec) => {
      sec.fields.forEach((f) => {
        if (f.defaultValue !== undefined) defaults[f.name] = f.defaultValue;
        else if (f.type === 'repeater') defaults[f.name] = [''];
        else if (f.type === 'date') defaults[f.name] = new Date().toISOString().slice(0, 10);
        else defaults[f.name] = '';
      });
    });

    const load = async () => {
      setInitialLoading(true);
      setEditLoadFailed(false);
      setErrorMsg('');
      try {
        const initEndpoint =
          isEditing && editId && config.apis.editFetch
            ? config.apis.editFetch(editId)
            : config.apis.formInit;

        const initMethod =
          isEditing && editId && config.apis.editFetch
            ? 'GET'
            : config.apis.formInitMethod || 'GET';

        const [initRes, extraFormInitRes] = await Promise.all([
          mainPortalService.fetchFormInit(initEndpoint, initMethod),
          isEditing && config.apis.formInit && config.apis.formInit !== initEndpoint
            ? mainPortalService.fetchFormInit(config.apis.formInit, config.apis.formInitMethod || 'GET')
            : Promise.resolve(null),
        ]);
        if (cancelled) return;

        if (isEditing && initEndpoint && !initRes.apiConnected) {
          setEditLoadFailed(true);
          setErrorMsg(initRes.notice || `Unable to load ${config.title} record #${editId}.`);
        }

        const initData = initRes.data || {};
        const optionsSource = extraFormInitRes?.data ?? initData;
        const optsMap: Record<string, SelectOption[]> = {};
        sections.forEach((sec) => {
          sec.fields.forEach((f) => {
            if (f.optionsKey === '__root__' && optionsSource) {
              optsMap[f.name] = normalizeOptions(optionsSource, f.optionValueKey, f.optionLabelKey);
            } else if (f.optionsKey && optionsSource && !Array.isArray(optionsSource)) {
              const rawOpts =
                optionsSource[f.optionsKey] ??
                initData?.[f.optionsKey] ??
                (f.optionsKey === 'vendors'
                  ? optionsSource.vendor ?? initData?.vendor
                  : f.optionsKey === 'vendor'
                    ? optionsSource.vendors ?? initData?.vendors
                    : undefined);
              if (rawOpts) {
                optsMap[f.name] = normalizeOptions(rawOpts, f.optionValueKey, f.optionLabelKey);
              }
            }
          });
        });

        const hydrated = { ...defaults };
        const existingFiles: Record<string, string | undefined> = {};
        if (isEditing && initData && typeof initData === 'object') {
          const record =
            initData.record ||
            initData.item ||
            initData.survey ||
            initData.srt70mw ||
            initData.kashmir ||
            initData.jammu ||
            initData.srt ||
            initData.swp ||
            initData.ssl ||
            initData.shl ||
            initData.ula ||
            initData.site ||
            initData.kusumc ||
            initData.product ||
            initData.complaint ||
            initData.amcsrt ||
            initData.treda ||
            initData.data ||
            initData;
          sections.forEach((sec) => {
            sec.fields.forEach((f) => {
              let rawVal = record[f.name];
              if (rawVal === undefined || rawVal === null) {
                const aliasMap: Record<string, string> = {
                  type: 'unip_type',
                  customer_no: 'f_customer_no',
                  beneficiary_name: 'f_farmer_name',
                  father_name: 'f_father_name',
                  caste_category: 'caste',
                  aadhaar: 'f_aadhar',
                  mobile: 'f_contact',
                  taluka: 'f_tehsil',
                  post: 'f_post',
                  village: 'f_village',
                  pincode: 'f_pincode',
                  document: 'inst_doc_status',
                  wo_no: 'work_order_no',
                  contact_no: 'beneficiary_contact',
                  installation: 'inst_status',
                  date_of_installation: 'inst_date',
                  installed_by: 'inst_vendor',
                  remarks: 'inst_remarks',
                  survey: 'survey_status',
                  longitude: 'longitute',
                  sys_inspectby: 'sys_inspect_by',
                  survey_by: 'survey_done_by',
                  irrigationmode: 'irrigation_mode',
                  doc_hoc: 'hoc_data',
                  doc_hoc_date: 'hoc_date',
                  doc_hoc_photo: 'photo_data',
                  doc_hoc_photo_date: 'photo_date',
                  mt_date: 'material_dispatch_date',
                  c_payment__date: 'c_payment_date',
                  claim_invoice: 'inst_claim_invoice',
                };
                const altKey = aliasMap[f.name] || (f.name === 'pincode' ? 'pin' : '');
                if (altKey && record[altKey] !== undefined) rawVal = record[altKey];
                else if (f.name === 'pincode' && record.pin !== undefined) rawVal = record.pin;
              }
              if (f.type === 'file') {
                const fileOrUrl = rawVal || record[`${f.name}_url`];
                if (fileOrUrl) existingFiles[f.name] = String(fileOrUrl).split('/').pop();
              } else if (f.type === 'repeater') {
                let listSource = rawVal ?? record.jammu_modulee ?? record.modules;
                if (typeof listSource === 'string') {
                  const trimmed = listSource.trim();
                  if (trimmed.startsWith('[')) {
                    try {
                      listSource = JSON.parse(trimmed);
                    } catch {
                      listSource = trimmed ? [trimmed] : [];
                    }
                  } else {
                    listSource = trimmed ? trimmed.split(',').map((s) => s.trim()).filter(Boolean) : [];
                  }
                }
                if (Array.isArray(listSource) && listSource.length > 0) {
                  const mapped = listSource
                    .map((item: any) =>
                      typeof item === 'string'
                        ? item
                        : String(item?.sr_no ?? item?.serial_no ?? item?.module_no ?? item?.panel_no ?? item?.value ?? '')
                    )
                    .map((s: string) => s.trim())
                    .filter(Boolean);
                  if (mapped.length > 0) hydrated[f.name] = mapped;
                }
              } else if (rawVal !== undefined && rawVal !== null) {
                let valStr = String(rawVal).trim();
                if (f.type === 'date') {
                  if (/^\d{2}-\d{2}-\d{4}$/.test(valStr)) {
                    const [dd, mm, yyyy] = valStr.split('-');
                    valStr = `${yyyy}-${mm}-${dd}`;
                  } else if (/^\d{4}-\d{2}-\d{2}/.test(valStr)) {
                    valStr = valStr.slice(0, 10);
                  }
                }
                hydrated[f.name] = valStr;
              }
            });
          });
        }

        setValues(hydrated);
        setDynamicOptions(optsMap);
        setExistingFileNames(existingFiles);
      } catch (err: any) {
        if (!cancelled) setErrorMsg(err?.message || `Failed to load ${config.title} form data.`);
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [config.apis, config.title, editId, isEditing, sections]);

  const depFields = useMemo(
    () => sections.flatMap((s) => s.fields).filter((f) => typeof f.loadOptions === 'function'),
    [sections]
  );

  const depKey = useMemo(
    () =>
      depFields
        .map((f) => `${f.name}:${(f.dependsOn || []).map((d) => String(values[d] ?? '')).join('|')}`)
        .join(';'),
    [depFields, values]
  );

  useEffect(() => {
    if (!depFields.length) return;
    let cancelled = false;
    depFields.forEach((f) => {
      const hasAllDeps = !f.dependsOn?.length || f.dependsOn.every((d) => Boolean(String(values[d] ?? '').trim()));
      if (!hasAllDeps || !f.loadOptions) return;
      void f.loadOptions(values).then((opts) => {
        if (!cancelled) {
          setDynamicOptions((prev) => ({ ...prev, [f.name]: opts }));
        }
      }).catch(() => {});
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depKey]);

  useEffect(() => {
    return () => {
      Object.values(filePreviews).forEach((url) => {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [filePreviews]);

  const handleFieldChange = (field: MainPortalFormFieldConfig, nextVal: any) => {
    setValues((prev) => ({ ...prev, [field.name]: nextVal }));
    setFieldErrors((prev) => {
      if (!prev[field.name]) return prev;
      const next = { ...prev };
      delete next[field.name];
      return next;
    });
  };

  const handleFileSelect = (fieldName: string, selected: File) => {
    setFiles((prev) => ({ ...prev, [fieldName]: selected }));
    setFieldErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
    setFilePreviews((prev) => {
      const oldUrl = prev[fieldName];
      if (oldUrl && oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
      return {
        ...prev,
        [fieldName]: selected.type.startsWith('image/') ? URL.createObjectURL(selected) : undefined,
      };
    });
  };

  const handleFileRemove = (fieldName: string) => {
    setFiles((prev) => ({ ...prev, [fieldName]: null }));
    setFilePreviews((prev) => {
      const oldUrl = prev[fieldName];
      if (oldUrl && oldUrl.startsWith('blob:')) URL.revokeObjectURL(oldUrl);
      return { ...prev, [fieldName]: undefined };
    });
  };

  const visibleFieldsMeta = useMemo(
    () =>
      sections.flatMap((sec) =>
        sec.fields
          .filter((f) => !f.visibleWhen || f.visibleWhen(values, isEditing))
          .map((f) => ({ name: f.name, label: f.label }))
      ),
    [sections, values, isEditing]
  );

  const bannerFieldErrors: BannerFieldErrorLink[] = useMemo(
    () =>
      visibleFieldsMeta
        .filter((f) => Boolean(fieldErrors[f.name]))
        .map((f) => ({
          name: f.name,
          label: f.label,
          message: fieldErrors[f.name],
        })),
    [visibleFieldsMeta, fieldErrors]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});
    setSuccessMsg('');

    const validationMap: Record<string, string> = {};
    let firstInvalidField = '';
    const recordError = (name: string, msg: string) => {
      if (!validationMap[name]) {
        validationMap[name] = msg;
        if (!firstInvalidField) firstInvalidField = name;
      }
    };

    for (const sec of sections) {
      for (const f of sec.fields) {
        if (f.visibleWhen && !f.visibleWhen(values, isEditing)) continue;
        if (f.type === 'file') {
          const picked = files[f.name];
          if (f.required && !picked && !isEditing && !existingFileNames[f.name]) {
            recordError(f.name, `${f.label} is required.`);
            continue;
          }
          const maxBytes = (f.maxSizeMb ?? (config.form?.isBulkUpload ? 10 : 5)) * 1024 * 1024;
          if (picked && picked.size > maxBytes) {
            recordError(
              f.name,
              `${f.label} size must not exceed ${f.maxSizeMb ?? (config.form?.isBulkUpload ? 10 : 5)} MB.`
            );
          }
        } else if (f.type === 'repeater') {
          const items = Array.isArray(values[f.name])
            ? (values[f.name] as string[]).map((s) => String(s ?? '').trim()).filter(Boolean)
            : [];
          if (f.required && items.length === 0) {
            recordError(f.name, `At least one ${f.label} is required.`);
          }
        } else {
          const valStr = String(values[f.name] ?? '').trim();
          if (f.required && !valStr) {
            recordError(f.name, `${f.label} is required.`);
            continue;
          }
          if (valStr) {
            if (f.type === 'number') {
              const numVal = Number(valStr);
              if (Number.isNaN(numVal)) {
                recordError(f.name, `${f.label} must be a valid number.`);
                continue;
              }
              if (f.min !== undefined && numVal < f.min) {
                recordError(f.name, `${f.label} must be at least ${f.min}.`);
                continue;
              }
              if (f.max !== undefined && numVal > f.max) {
                recordError(f.name, `${f.label} must not exceed ${f.max}.`);
                continue;
              }
            }
            if (f.minLength !== undefined && valStr.length < f.minLength) {
              recordError(f.name, `${f.label} must be at least ${f.minLength} characters.`);
              continue;
            }
            if (f.maxLength !== undefined && valStr.length > f.maxLength) {
              recordError(f.name, `${f.label} must not exceed ${f.maxLength} characters.`);
              continue;
            }
            if (f.pattern && !new RegExp(f.pattern).test(valStr)) {
              recordError(f.name, f.patternMessage || `${f.label} format is invalid.`);
            }
          }
        }
      }
    }

    if (firstInvalidField) {
      const errorCount = Object.keys(validationMap).length;
      const firstMsg = validationMap[firstInvalidField];
      setFieldErrors(validationMap);
      setErrorMsg(
        errorCount > 1
          ? `${firstMsg} (+${errorCount - 1} more field${errorCount - 1 > 1 ? 's' : ''} highlighted below)`
          : firstMsg
      );
      window.requestAnimationFrame(() => triggerFieldError(firstInvalidField));
      return;
    }

    const endpoint = isEditing
      ? config.apis.update || config.apis.create
      : config.mode === 'upload'
      ? config.apis.upload || config.apis.create
      : config.apis.create;

    if (!endpoint) {
      setErrorMsg('API endpoint is not configured for this form.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const hasSelectedFile = sections.some((sec) =>
      sec.fields.some((f) => f.type === 'file' && Boolean(files[f.name]))
    );
    const useJsonSubmit =
      !config.form?.isBulkUpload &&
      (config.apis.submitFormat === 'json' ||
        (config.apis.submitFormat === 'auto' && !hasSelectedFile));

    const submitMethod = isEditing ? (config.apis.updateMethod || 'POST') : 'POST';
    let payload: FormData | Record<string, any>;

    if (useJsonSubmit) {
      const jsonBody: Record<string, any> = {};
      const idKey = config.apis.editIdKey || 'id';
      if (isEditing && editId) jsonBody[idKey] = Number(editId) || editId;
      if (!config.apis.submitFormat) jsonBody.state = config.state;

      sections.forEach((sec) => {
        sec.fields.forEach((f) => {
          if (f.visibleWhen && !f.visibleWhen(values, isEditing)) return;
          if (f.type === 'file') return;
          if (f.type === 'repeater') {
            jsonBody[f.name] = Array.isArray(values[f.name])
              ? (values[f.name] as string[]).map((s) => String(s ?? '').trim()).filter(Boolean)
              : [];
            return;
          }
          let valStr = String(values[f.name] ?? '').trim();
          if (f.type === 'date' && f.dateFormat === 'd-m-Y' && /^\d{4}-\d{2}-\d{2}$/.test(valStr)) {
            const [yyyy, mm, dd] = valStr.split('-');
            valStr = `${dd}-${mm}-${yyyy}`;
          }
          if (!valStr && !f.required) {
            jsonBody[f.name] = null;
          } else if (f.type === 'number' && valStr !== '') {
            const parsed = Number(valStr);
            jsonBody[f.name] = Number.isNaN(parsed) ? valStr : parsed;
          } else {
            jsonBody[f.name] = valStr;
          }
        });
      });
      payload = jsonBody;
    } else {
      const fd = new FormData();
      const fdIdKey = config.apis.editIdKey || 'id';
      if (isEditing && editId) fd.append(fdIdKey, editId);
      fd.append('state', config.state);

      sections.forEach((sec) => {
        sec.fields.forEach((f) => {
          if (f.visibleWhen && !f.visibleWhen(values, isEditing)) return;
          if (f.type === 'file') {
            if (files[f.name]) fd.append(f.name, files[f.name] as File);
          } else if (f.type === 'repeater') {
            const items = Array.isArray(values[f.name])
              ? (values[f.name] as string[]).map((s) => String(s ?? '').trim()).filter(Boolean)
              : [];
            items.forEach((item) => fd.append(`${f.name}[]`, item));
          } else {
            let valStr = String(values[f.name] ?? '').trim();
            if (f.type === 'date' && f.dateFormat === 'd-m-Y' && /^\d{4}-\d{2}-\d{2}$/.test(valStr)) {
              const [yyyy, mm, dd] = valStr.split('-');
              valStr = `${dd}-${mm}-${yyyy}`;
            }
            if (valStr !== '' || f.required) {
              fd.append(f.name, valStr);
            }
          }
        });
      });
      payload = fd;
    }

    setLoading(true);
    try {
      const res = await mainPortalService.submitForm(endpoint, payload, submitMethod);
      setSuccessMsg(res?.message || `${config.title} ${isEditing ? 'updated' : 'saved'} successfully!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (config.viewRoute) {
        setTimeout(() => {
          navigate(config.viewRoute!);
        }, 1200);
      }
    } catch (err: any) {
      const matchedFields = matchFormFieldErrors(err, visibleFieldsMeta);
      setFieldErrors(matchedFields);
      setErrorMsg(err?.message || `Failed to ${isEditing ? 'update' : 'submit'} ${config.title}.`);
      const firstMatched = visibleFieldsMeta.find((f) => Boolean(matchedFields[f.name]))?.name;
      if (firstMatched) {
        window.requestAnimationFrame(() => triggerFieldError(firstMatched));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setLoading(false);
    }
  };

  const allOptionsFor = useMemo(() => {
    const map: Record<string, SelectOption[]> = {};
    sections.forEach((sec) => {
      sec.fields.forEach((f) => {
        const dynOpts = dynamicOptions[f.name] || [];
        const staticOpts = toOptionList(f.options);
        const base: SelectOption[] = [];
        const seen = new Set<string>();
        [...dynOpts, ...staticOpts].forEach((o) => {
          if (!seen.has(o.value)) {
            seen.add(o.value);
            base.push(o);
          }
        });
        const curVal = String(values[f.name] ?? '').trim();
        if (f.type === 'select' && curVal && !base.some((o) => o.value === curVal)) {
          base.unshift({ value: curVal, label: curVal });
        }
        map[f.name] = base;
      });
    });
    return map;
  }, [dynamicOptions, sections, values]);

  const editBaseTitle = config.title.replace(/^Edit\s+/i, '');
  const pageTitle = isEditing ? `Edit ${config.stateLabel} ${editBaseTitle}` : `${config.stateLabel} ${config.title}`;

  return (
    <div className="ax-page swp-inst-form">
      <style>{FORM_EXTRA_CSS}</style>

      <PageHead
        title={pageTitle}
        subtitle="The field labels marked with * are required input fields."
        breadcrumbs={config.breadcrumbs}
        actions={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {config.form?.isBulkUpload && config.form?.sampleHeaders?.length && (
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() =>
                  downloadSampleCsv(
                    config.form!.sampleHeaders!,
                    config.form!.sampleFilename || `${config.key}-sample.csv`
                  )
                }
              >
                Download Sample CSV
              </button>
            )}
            {config.viewRoute && (
              <Link to={config.viewRoute} className="ax-btn ax-btn--primary ax-btn--sm">
                View {config.subCategory || config.category} Data
              </Link>
            )}
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        fieldErrors={bannerFieldErrors}
        onFocusField={triggerFieldError}
        onClearError={() => {
          setErrorMsg('');
          setFieldErrors({});
        }}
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
                {isEditing ? `Edit ${editBaseTitle}` : `${config.stateLabel} — ${config.title}`}
              </h2>
              <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
                The field labels marked with * are required input fields.
              </p>
            </div>
            {initialLoading ? (
              <span style={{ fontSize: 12, color: '#2563eb', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="ax-spinner" /> Loading master data...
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
                {config.stateLabel} • {config.subCategory || config.category}
              </span>
            )}
          </div>

          {sections.length > 0 && (
            <div className="swp-section-pills">
              {sections.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  className="swp-section-pill-btn"
                  onClick={() => scrollTo(sec.id)}
                >
                  <span className="pill-num">{idx + 1}</span> {sec.pillLabel || sec.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ax-card__body">
          {sections.map((sec, sIdx) => {
            const secHasRequired = sec.fields.some((f) => f.required);
            return (
              <div key={sec.id}>
                {sIdx > 0 && <hr className="swp-section-divider" />}

                <div
                  ref={(el) => {
                    sectionRefs.current[sec.id] = el;
                  }}
                  className="swp-section-block"
                >
                  <div className="swp-section-header">
                    <div className="swp-section-title-wrap">
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                        {sIdx + 1}. {sec.title}{' '}
                        {secHasRequired && <span style={{ color: '#ef4444' }}>*</span>}
                      </h3>
                      {sec.description && (
                        <span style={{ fontSize: '12px', color: 'var(--ax-text-muted, #64748b)' }}>
                          {sec.description}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`mp-form-grid ${
                      sec.columns === 4
                        ? 'mp-form-grid--4'
                        : sec.columns === 3
                        ? 'mp-form-grid--3'
                        : sec.columns === 1
                        ? 'mp-form-grid--1'
                        : ''
                    }`}
                  >
                    {(() => {
                      const visFields = sec.fields.filter((f) => !f.visibleWhen || f.visibleWhen(values, isEditing));
                      const hasNonFileInSection = visFields.some((f) => f.type !== 'file');
                      return visFields.map((field) => {
                      const isInlineFile = field.colSpan !== 'full' && hasNonFileInSection;
                      const spanClass =
                        field.colSpan === 'full'
                          ? 'swp-field-span-full'
                          : field.colSpan === 2
                          ? 'swp-field-span-2'
                          : '';

                      const fieldErr = fieldErrors[field.name];
                      if (field.type === 'file') {
                        return (
                          <div
                            key={field.name}
                            ref={(el) => {
                              fieldRefs.current[field.name] = el;
                            }}
                            data-field-name={field.name}
                            className={spanClass}
                          >
                            <div style={{ width: '100%' }}>
                              <UploadDropzone
                                id={`mp-file-${field.name}`}
                                label={field.label}
                                required={field.required && !isEditing}
                                accept={field.accept || '.pdf,.jpg,.jpeg,.png'}
                                helperText={field.helperText || 'PDF, JPG, JPEG or PNG (Max 5 MB)'}
                                existingFileLabel={existingFileNames[field.name]}
                                disabled={loading}
                                file={files[field.name] || null}
                                preview={filePreviews[field.name]}
                                error={fieldErr}
                                compact={Boolean(isInlineFile)}
                                onSelect={(f) => handleFileSelect(field.name, f)}
                                onRemove={() => handleFileRemove(field.name)}
                              />
                            </div>
                          </div>
                        );
                      }

                      if (field.type === 'textarea') {
                        const val = String(values[field.name] ?? '');
                        return (
                          <div
                            key={field.name}
                            ref={(el) => {
                              fieldRefs.current[field.name] = el;
                            }}
                            data-field-name={field.name}
                            className={spanClass || 'swp-field-span-full'}
                          >
                            <div className="ax-float">
                              <textarea
                                id={`mp-${field.name}`}
                                name={field.name}
                                rows={field.rows || 3}
                                value={val}
                                required={field.required}
                                disabled={loading || field.disabled}
                                readOnly={field.readOnly}
                                placeholder={field.placeholder || field.label}
                                onChange={(e) => handleFieldChange(field, e.target.value)}
                                aria-invalid={Boolean(fieldErr)}
                                className={`ax-float__input${fieldErr ? ' ax-float__input--error' : ''}`}
                              />
                              <label
                                htmlFor={`mp-${field.name}`}
                                className={`ax-float__label ${val ? 'has-val' : ''}${fieldErr ? ' ax-float__label--error' : ''}`}
                              >
                                {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
                              </label>
                            </div>
                            {fieldErr && (
                              <span className="ax-float__error" role="alert">
                                {fieldErr}
                              </span>
                            )}
                          </div>
                        );
                      }

                      if (field.type === 'select') {
                        const opts = allOptionsFor[field.name] || [];
                        const val = String(values[field.name] ?? '');
                        return (
                          <div
                            key={field.name}
                            ref={(el) => {
                              fieldRefs.current[field.name] = el;
                            }}
                            data-field-name={field.name}
                            className={spanClass}
                          >
                            <div className="ax-float">
                              <select
                                id={`mp-${field.name}`}
                                name={field.name}
                                value={val}
                                required={field.required}
                                disabled={loading || initialLoading || field.disabled}
                                onChange={(e) => handleFieldChange(field, e.target.value)}
                                aria-invalid={Boolean(fieldErr)}
                                className={`ax-float__input${fieldErr ? ' ax-float__input--error' : ''}`}
                              >
                                <option value="">-- Select {field.label} --</option>
                                {opts.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <label
                                htmlFor={`mp-${field.name}`}
                                className={`ax-float__label floating${fieldErr ? ' ax-float__label--error' : ''}`}
                              >
                                {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
                              </label>
                            </div>
                            {fieldErr && (
                              <span className="ax-float__error" role="alert">
                                {fieldErr}
                              </span>
                            )}
                          </div>
                        );
                      }

                      if (field.type === 'repeater') {
                        const items: string[] = Array.isArray(values[field.name]) && values[field.name].length > 0
                          ? values[field.name]
                          : [''];
                        const updateItems = (next: string[]) => {
                          handleFieldChange(field, next as any);
                        };
                        return (
                          <div
                            key={field.name}
                            ref={(el) => {
                              fieldRefs.current[field.name] = el;
                            }}
                            data-field-name={field.name}
                            className="ax-col--full"
                            style={{ gridColumn: '1 / -1' }}
                          >
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                                gap: 12,
                              }}
                            >
                              {items.map((itemVal, idx) => (
                                <div
                                  key={idx}
                                  style={{
                                    border: fieldErr && idx === 0
                                      ? '1px dashed #ef4444'
                                      : '1px dashed var(--ax-border, #cbd5e1)',
                                    borderRadius: 8,
                                    padding: '10px 12px',
                                    background: 'var(--ax-bg-surface, #ffffff)',
                                  }}
                                >
                                  <label
                                    htmlFor={idx === 0 ? `mp-${field.name}` : `mp-${field.name}-${idx}`}
                                    style={{
                                      display: 'block',
                                      fontSize: 12,
                                      fontWeight: 600,
                                      color: 'var(--ax-text-strong, #1e293b)',
                                      marginBottom: 6,
                                    }}
                                  >
                                    {field.label} {idx + 1}
                                    {idx === 0 && field.required && <span style={{ color: '#ef4444' }}> *</span>}
                                  </label>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <input
                                      id={idx === 0 ? `mp-${field.name}` : `mp-${field.name}-${idx}`}
                                      type="text"
                                      className={`ax-input${fieldErr && idx === 0 ? ' ax-input--error' : ''}`}
                                      style={{ flex: 1, minWidth: 0, height: 38 }}
                                      placeholder={field.placeholder || `Enter ${field.label}`}
                                      value={itemVal}
                                      onChange={(e) => {
                                        const next = [...items];
                                        next[idx] = e.target.value;
                                        updateItems(next);
                                      }}
                                    />
                                    {idx === 0 ? (
                                      <button
                                        type="button"
                                        className="ax-btn ax-btn--secondary"
                                        style={{
                                          height: 38,
                                          width: 38,
                                          padding: 0,
                                          flexShrink: 0,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: 18,
                                          fontWeight: 600,
                                        }}
                                        onClick={() => updateItems([...items, ''])}
                                        title={`Add ${field.label}`}
                                        aria-label={`Add ${field.label}`}
                                      >
                                        +
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className="ax-btn ax-btn--secondary"
                                        style={{
                                          height: 38,
                                          width: 38,
                                          padding: 0,
                                          flexShrink: 0,
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          fontSize: 18,
                                          fontWeight: 600,
                                        }}
                                        onClick={() => updateItems(items.filter((_, i) => i !== idx))}
                                        title="Remove"
                                        aria-label={`Remove ${field.label} ${idx + 1}`}
                                      >
                                        −
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                            {fieldErr && (
                              <span className="ax-float__error" role="alert">
                                {fieldErr}
                              </span>
                            )}
                          </div>
                        );
                      }

                      if (field.type === 'radio') {
                        const opts = toOptionList(field.options);
                        return (
                          <div
                            key={field.name}
                            ref={(el) => {
                              fieldRefs.current[field.name] = el;
                            }}
                            data-field-name={field.name}
                            className={spanClass}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 16,
                                padding: '8px 14px',
                                border: fieldErr
                                  ? '1px solid #ef4444'
                                  : '1px solid var(--ax-border, #cbd5e1)',
                                boxShadow: fieldErr ? '0 0 0 3px rgba(239, 68, 68, 0.16)' : undefined,
                                background: fieldErr ? '#fffafa' : undefined,
                                borderRadius: 8,
                                minHeight: 46,
                              }}
                            >
                              <span style={{ fontSize: 12, fontWeight: 600, color: fieldErr ? '#dc2626' : 'var(--ax-text-muted)' }}>
                                {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
                              </span>
                              {opts.map((opt) => (
                                <label
                                  key={opt.value}
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}
                                >
                                  <input
                                    type="radio"
                                    name={field.name}
                                    value={opt.value}
                                    checked={String(values[field.name] ?? '') === opt.value}
                                    onChange={(e) => handleFieldChange(field, e.target.value)}
                                    style={{ accentColor: '#2563eb' }}
                                  />
                                  <span>{opt.label}</span>
                                </label>
                              ))}
                            </div>
                            {fieldErr && (
                              <span className="ax-float__error" role="alert">
                                {fieldErr}
                              </span>
                            )}
                          </div>
                        );
                      }

                      return (
                        <div
                          key={field.name}
                          ref={(el) => {
                            fieldRefs.current[field.name] = el;
                          }}
                          data-field-name={field.name}
                          className={spanClass}
                        >
                          <FloatingInput
                            id={`mp-${field.name}`}
                            label={field.label}
                            name={field.name}
                            type={field.type === 'readonly' ? 'text' : field.type}
                            min={field.min}
                            value={String(values[field.name] ?? '')}
                            required={field.required}
                            disabled={loading || field.disabled}
                            readOnly={field.readOnly || field.type === 'readonly'}
                            placeholder={field.placeholder}
                            error={fieldErr}
                            onChange={(e) => handleFieldChange(field, e.target.value)}
                          />
                        </div>
                      );
                    });
                    })()}
                  </div>
                </div>
              </div>
            );
          })}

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
            {config.viewRoute ? (
              <Link to={config.viewRoute} className="ax-btn ax-btn--secondary">
                Cancel
              </Link>
            ) : (
              <button
                type="button"
                className="ax-btn ax-btn--secondary"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="ax-btn ax-btn--primary"
              disabled={loading || initialLoading || editLoadFailed}
              style={{ minWidth: 200, fontWeight: 700 }}
            >
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span className="ax-spinner" /> {isEditing ? 'Updating...' : 'Submitting...'}
                </span>
              ) : isEditing ? (
                `Update ${config.title}`
              ) : (
                `${config.form?.submitLabel || `Submit ${config.title}`} →`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default MainPortalFormTemplate;
