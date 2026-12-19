import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  StatusFeedbackBanners,
  matchFormFieldErrors,
  scrollToAndFocusField,
  type FormFieldMeta,
} from '../../../shared/mainPortalUi';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';

interface TaskUserOption {
  id: number;
  name: string;
  email?: string;
  whatsapp_number?: string;
}

interface SiteOption {
  id: number;
  site_name: string;
}

const getLocalTodayIso = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

export interface SrtTaskAssignConfig {
  stateLabel?: string;
  shortLabel?: string;
  stateHref?: string;
  categoryLabel?: string;
  addRoute?: string;
  viewCreatedRoute?: string;
  viewAssignRoute?: string;
  apis?: typeof BIHAR_MAIN_APIS.SRT_TASK;
}

export function AddSrtTask({
  stateLabel = 'Bihar',
  shortLabel = 'Bihar',
  stateHref = '/state/bihar',
  categoryLabel = 'SRT • Task Assign',
  viewCreatedRoute = '/main-portal/bihar/srt/task-assign/view-created',
  apis = BIHAR_MAIN_APIS.SRT_TASK,
}: SrtTaskAssignConfig = {}) {
  const navigate = useNavigate();
  const todayIso = getLocalTodayIso();
  const [users, setUsers] = useState<TaskUserOption[]>([]);
  const [volumes, setVolumes] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [sites, setSites] = useState<SiteOption[]>([]);

  const [volume, setVolume] = useState('');
  const [district, setDistrict] = useState('');
  const [siteId, setSiteId] = useState('');
  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(todayIso);
  const [task, setTask] = useState('');
  const [instruction, setInstruction] = useState('');

  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingSites, setLoadingSites] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const srtTaskFields: FormFieldMeta[] = useMemo(
    () => [
      { name: 'volume', label: 'Volume' },
      { name: 'district', label: 'District' },
      { name: 'site_id', label: 'Site Name', aliases: ['site'] },
      { name: 'userId', label: 'Assign To', aliases: ['user_id', 'user'] },
      { name: 'email', label: 'Email' },
      { name: 'date', label: 'Deadline Date' },
      { name: 'task', label: 'Task' },
      { name: 'instruction', label: 'Instruction' },
    ],
    []
  );

  const triggerFieldError = (fieldName: string) => {
    const el =
      fieldRefs.current[fieldName] ||
      (document.querySelector(`[data-field-name="${fieldName}"]`) as HTMLDivElement | null);
    scrollToAndFocusField(el);
  };

  const clearFieldError = (fieldName: string) => {
    setFieldErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');
    mainPortalService
      .fetchRaw(apis.ADD.formInit!)
      .then((res) => {
        if (cancelled) return;
        const d = res?.data ?? res ?? {};
        setUsers(Array.isArray(d.user) ? d.user : []);
        const rawVol = Array.isArray(d.volume) ? d.volume : [];
        setVolumes(
          rawVol
            .map((v: any) => String(typeof v === 'object' ? v.volume ?? '' : v))
            .filter(Boolean)
        );
      })
      .catch((err: any) => {
        if (!cancelled) setErrorMsg(err?.message || `Failed to load ${shortLabel} SRT task metadata.`);
      })
      .finally(() => {
        if (!cancelled) setInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setDistrict('');
    setDistricts([]);
    setSiteId('');
    setSites([]);
    if (!volume) {
      setLoadingDistricts(false);
      return;
    }
    let cancelled = false;
    setLoadingDistricts(true);
    mainPortalService
      .fetchRaw(apis.ADD.lookups!.fetchDistrict({ volume }))
      .then((res) => {
        if (cancelled) return;
        const raw = res?.data?.districts ?? res?.districts ?? [];
        setDistricts(
          Array.isArray(raw)
            ? raw.map((d: any) => String(typeof d === 'object' ? d.district ?? '' : d)).filter(Boolean)
            : []
        );
      })
      .catch((err: any) => {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to fetch districts for selected volume.');
      })
      .finally(() => {
        if (!cancelled) setLoadingDistricts(false);
      });
    return () => {
      cancelled = true;
    };
  }, [volume]);

  useEffect(() => {
    setSiteId('');
    setSites([]);
    if (!district) {
      setLoadingSites(false);
      return;
    }
    let cancelled = false;
    setLoadingSites(true);
    mainPortalService
      .fetchRaw(apis.ADD.lookups!.fetchSiteName({ district }))
      .then((res) => {
        if (cancelled) return;
        const raw = res?.data?.sites ?? res?.sites ?? [];
        setSites(Array.isArray(raw) ? raw : []);
      })
      .catch((err: any) => {
        if (!cancelled) setErrorMsg(err?.message || 'Failed to fetch sites for selected district.');
      })
      .finally(() => {
        if (!cancelled) setLoadingSites(false);
      });
    return () => {
      cancelled = true;
    };
  }, [district]);

  const handleUserChange = (nextId: string) => {
    setUserId(nextId);
    clearFieldError('userId');
    clearFieldError('email');
    const found = users.find((u) => String(u.id) === nextId);
    setEmail(found?.email || '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});
    setSuccessMsg('');

    const nextErrors: Record<string, string> = {};
    if (!volume) nextErrors.volume = 'Volume is required.';
    if (!district) nextErrors.district = 'District is required.';
    if (!siteId) nextErrors.site_id = 'Site Name is required.';
    if (!userId) nextErrors.userId = 'Assign To user is required.';
    if (!date) nextErrors.date = 'Deadline Date is required.';
    if (!task.trim()) nextErrors.task = 'Task is required.';
    if (!instruction.trim()) nextErrors.instruction = 'Instruction is required.';

    const firstInvalid = srtTaskFields.find((f) => Boolean(nextErrors[f.name]))?.name;
    if (firstInvalid) {
      const count = Object.keys(nextErrors).length;
      setFieldErrors(nextErrors);
      setErrorMsg(
        count > 1
          ? `${nextErrors[firstInvalid]} (+${count - 1} more field${count - 1 > 1 ? 's' : ''} highlighted below)`
          : nextErrors[firstInvalid]
      );
      window.requestAnimationFrame(() => triggerFieldError(firstInvalid));
      return;
    }

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(
        apis.ADD.create!,
        {
          volume,
          district,
          site_id: Number(siteId),
          userId: Number(userId),
          email: email.trim() || null,
          date,
          task: task.trim(),
          instruction: instruction.trim(),
        },
        'POST'
      );
      setSuccessMsg(res?.message || 'New Task Assign Successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate(viewCreatedRoute), 1200);
    } catch (err: any) {
      const matched = matchFormFieldErrors(err, srtTaskFields);
      setFieldErrors(matched);
      setErrorMsg(err?.message || `Failed to assign ${shortLabel} SRT task.`);
      const firstMatched = srtTaskFields.find((f) => Boolean(matched[f.name]))?.name;
      if (firstMatched) {
        window.requestAnimationFrame(() => triggerFieldError(firstMatched));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title={`${shortLabel} Add SRT Task`}
        subtitle={`Assign ${stateLabel} Solar RoofTop field task to an employee or engineer.`}
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: stateLabel, href: stateHref },
          { label: categoryLabel, href: viewCreatedRoute },
          { label: 'Add SRT Task' },
        ]}
        actions={
          <Link to={viewCreatedRoute} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
            View Created Tasks
          </Link>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        fieldErrors={srtTaskFields
          .filter((f) => Boolean(fieldErrors[f.name]))
          .map((f) => ({ name: f.name, label: f.label, message: fieldErrors[f.name] }))}
        onFocusField={triggerFieldError}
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
              {shortLabel} SRT Task Assignment
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
              The field labels marked with * are required input fields.
            </p>
          </div>
        </div>

        <div className="ax-card__body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div ref={(el) => { fieldRefs.current.volume = el; }} data-field-name="volume">
              <div className="ax-float">
                <select
                  id="volume"
                  value={volume}
                  onChange={(e) => { setVolume(e.target.value); clearFieldError('volume'); }}
                  required
                  disabled={initialLoading || submitting}
                  aria-invalid={Boolean(fieldErrors.volume)}
                  className={`ax-float__input${fieldErrors.volume ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">-- Select Volume --</option>
                  {volumes.map((v) => (
                    <option key={v} value={v}>Volume {v}</option>
                  ))}
                </select>
                <label htmlFor="volume" className={`ax-float__label floating${fieldErrors.volume ? ' ax-float__label--error' : ''}`}>
                  Volume <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.volume && <span className="ax-float__error" role="alert">{fieldErrors.volume}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.district = el; }} data-field-name="district">
              <div className="ax-float">
                <select
                  id="district"
                  value={district}
                  onChange={(e) => { setDistrict(e.target.value); clearFieldError('district'); }}
                  required
                  disabled={!volume || loadingDistricts || submitting}
                  aria-invalid={Boolean(fieldErrors.district)}
                  className={`ax-float__input${fieldErrors.district ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">{loadingDistricts ? 'Loading districts...' : '-- Select District --'}</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <label htmlFor="district" className={`ax-float__label floating${fieldErrors.district ? ' ax-float__label--error' : ''}`}>
                  District <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.district && <span className="ax-float__error" role="alert">{fieldErrors.district}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.site_id = el; }} data-field-name="site_id">
              <div className="ax-float">
                <select
                  id="site_id"
                  value={siteId}
                  onChange={(e) => { setSiteId(e.target.value); clearFieldError('site_id'); }}
                  required
                  disabled={!district || loadingSites || submitting}
                  aria-invalid={Boolean(fieldErrors.site_id)}
                  className={`ax-float__input${fieldErrors.site_id ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">{loadingSites ? 'Loading sites...' : '-- Select Site --'}</option>
                  {sites.map((s) => (
                    <option key={s.id} value={String(s.id)}>{s.site_name}</option>
                  ))}
                </select>
                <label htmlFor="site_id" className={`ax-float__label floating${fieldErrors.site_id ? ' ax-float__label--error' : ''}`}>
                  Site Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.site_id && <span className="ax-float__error" role="alert">{fieldErrors.site_id}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.userId = el; }} data-field-name="userId">
              <div className="ax-float">
                <select
                  id="userId"
                  value={userId}
                  onChange={(e) => handleUserChange(e.target.value)}
                  required
                  disabled={initialLoading || submitting}
                  aria-invalid={Boolean(fieldErrors.userId)}
                  className={`ax-float__input${fieldErrors.userId ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">-- Select User --</option>
                  {users.map((u) => (
                    <option key={u.id} value={String(u.id)}>{u.name}</option>
                  ))}
                </select>
                <label htmlFor="userId" className={`ax-float__label floating${fieldErrors.userId ? ' ax-float__label--error' : ''}`}>
                  Assign To <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.userId && <span className="ax-float__error" role="alert">{fieldErrors.userId}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.email = el; }} data-field-name="email">
              <FloatingInput
                label="Email"
                name="email"
                type="email"
                value={email}
                error={fieldErrors.email}
                onChange={(e) => { setEmail(e.target.value); clearFieldError('email'); }}
                disabled={submitting}
              />
            </div>

            <div ref={(el) => { fieldRefs.current.date = el; }} data-field-name="date">
              <FloatingInput
                label="Deadline Date"
                name="date"
                type="date"
                required
                min={todayIso}
                value={date}
                error={fieldErrors.date}
                onChange={(e) => { setDate(e.target.value); clearFieldError('date'); }}
                disabled={submitting}
              />
            </div>

            <div ref={(el) => { fieldRefs.current.task = el; }} data-field-name="task" style={{ gridColumn: '1 / -1' }}>
              <div className="ax-float">
                <textarea
                  id="task"
                  rows={3}
                  value={task}
                  maxLength={2000}
                  required
                  disabled={submitting}
                  placeholder="Task details"
                  onChange={(e) => { setTask(e.target.value); clearFieldError('task'); }}
                  aria-invalid={Boolean(fieldErrors.task)}
                  className={`ax-float__input${fieldErrors.task ? ' ax-float__input--error' : ''}`}
                  style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
                />
                <label htmlFor="task" className={`ax-float__label floating${fieldErrors.task ? ' ax-float__label--error' : ''}`}>
                  Task <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.task && <span className="ax-float__error" role="alert">{fieldErrors.task}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.instruction = el; }} data-field-name="instruction" style={{ gridColumn: '1 / -1' }}>
              <div className="ax-float">
                <textarea
                  id="instruction"
                  rows={3}
                  value={instruction}
                  maxLength={5000}
                  required
                  disabled={submitting}
                  placeholder="Execution instructions"
                  onChange={(e) => { setInstruction(e.target.value); clearFieldError('instruction'); }}
                  aria-invalid={Boolean(fieldErrors.instruction)}
                  className={`ax-float__input${fieldErrors.instruction ? ' ax-float__input--error' : ''}`}
                  style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
                />
                <label htmlFor="instruction" className={`ax-float__label floating${fieldErrors.instruction ? ' ax-float__label--error' : ''}`}>
                  Instruction <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.instruction && <span className="ax-float__error" role="alert">{fieldErrors.instruction}</span>}
            </div>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <Link to={viewCreatedRoute} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={initialLoading || submitting} style={{ minWidth: 200, fontWeight: 700 }}>
              {submitting ? 'Assigning...' : 'Assign SRT Task →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddSrtTask;
