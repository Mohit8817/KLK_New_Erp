import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  StatusFeedbackBanners,
  matchFormFieldErrors,
  scrollToAndFocusField,
  type FormFieldMeta,
} from '../mainPortalUi';
import { MAIN_PORTAL_NOTIFICATION_API } from '../../Main_Portal_APIS';
import { mainPortalService } from '../mainPortalService';
import {
  getLocalTodayIso,
  getNotificationStateLabel,
  getNotificationTaskRoutes,
  type NotificationTaskProps,
} from './notificationTaskShared';

interface NotificationUser {
  id: number;
  name: string;
  email?: string;
  role?: string;
  state?: string;
  whatsapp_number?: string;
}

const TASK_TYPE_SUGGESTIONS = [
  'Site Visit',
  'Inspection',
  'Installation',
  'Maintenance',
  'Documentation',
  'Material Dispatch',
  'Survey',
  'Follow-up',
];

const FREQUENCY_OPTIONS = ['Once', 'Daily', 'Weekly', 'Monthly'];

export function CommonAddTaskAssign({ state, stateLabel }: NotificationTaskProps) {
  const navigate = useNavigate();
  const label = getNotificationStateLabel(state, stateLabel);
  const routes = getNotificationTaskRoutes(state);
  const todayIso = getLocalTodayIso();

  const [users, setUsers] = useState<NotificationUser[]>([]);
  const [userId, setUserId] = useState('');
  const [selectedUserInfo, setSelectedUserInfo] = useState<NotificationUser | null>(null);
  const [loadingUserDetail, setLoadingUserDetail] = useState(false);

  const [taskType, setTaskType] = useState('');
  const [frequency, setFrequency] = useState('Once');
  const [date, setDate] = useState(todayIso);
  const [task, setTask] = useState('');
  const [instruction, setInstruction] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const taskAssignFields: FormFieldMeta[] = useMemo(
    () => [
      { name: 'userId', label: 'Assign To User', aliases: ['user_id', 'user'] },
      { name: 'task_type', label: 'Task Type' },
      { name: 'frequency', label: 'Frequency' },
      { name: 'date', label: 'Deadline Date' },
      { name: 'task', label: 'Task' },
      { name: 'instruction', label: 'Instruction' },
      { name: 'audioFile', label: 'Audio Instruction', aliases: ['audio_file', 'audio'] },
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

  // 2.1 GET /notification/add — Load non-admin users for company & state
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');
    mainPortalService
      .fetchRaw(MAIN_PORTAL_NOTIFICATION_API.add)
      .then((res) => {
        if (cancelled) return;
        const d = res?.data ?? res ?? {};
        setUsers(Array.isArray(d.user) ? d.user : []);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Failed to load Task Assign user list.');
        }
      })
      .finally(() => {
        if (!cancelled) setInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 2.2 GET /notification/get-users?id={userId}
  const handleUserChange = async (nextId: string) => {
    setUserId(nextId);
    clearFieldError('userId');
    if (!nextId) {
      setSelectedUserInfo(null);
      return;
    }
    const localMatch = users.find((u) => String(u.id) === nextId) || null;
    setSelectedUserInfo(localMatch);
    setLoadingUserDetail(true);
    try {
      const res = await mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.getUsers(nextId));
      const detail = res?.data ?? res;
      if (detail && typeof detail === 'object' && detail.id != null) {
        setSelectedUserInfo(detail);
      }
    } catch {
      // Keep local list fallback if get-users fails silently
    } finally {
      setLoadingUserDetail(false);
    }
  };

  // 2.3 POST /notification/create
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});
    setSuccessMsg('');

    const nextErrors: Record<string, string> = {};
    if (!userId) nextErrors.userId = 'Assign To User is required.';
    if (!taskType.trim()) nextErrors.task_type = 'Task Type is required.';
    if (!frequency.trim()) nextErrors.frequency = 'Frequency is required.';
    if (!date) nextErrors.date = 'Deadline Date is required.';
    if (!task.trim()) nextErrors.task = 'Task is required.';
    if (!instruction.trim()) nextErrors.instruction = 'Instruction is required.';
    if (audioFile && audioFile.size > 10 * 1024 * 1024) {
      nextErrors.audioFile = 'Audio file must be 10 MB or smaller.';
    }

    const firstInvalid = taskAssignFields.find((f) => Boolean(nextErrors[f.name]))?.name;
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

    const fd = new FormData();
    fd.append('userId', userId);
    fd.append('task_type', taskType.trim());
    fd.append('frequency', frequency.trim());
    fd.append('task', task.trim());
    fd.append('instruction', instruction.trim());
    fd.append('date', date);
    if (audioFile) {
      fd.append('audioFile', audioFile);
    }

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(MAIN_PORTAL_NOTIFICATION_API.create, fd, 'POST');
      const smsStatus = res?.data?.sms_status ? ` (WhatsApp: ${res.data.sms_status})` : '';
      setSuccessMsg(`${res?.message || 'New Task Assign Successfully!'}${smsStatus}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate(routes.byMe), 1200);
    } catch (err: any) {
      const matched = matchFormFieldErrors(err, taskAssignFields);
      setFieldErrors(matched);
      setErrorMsg(err?.message || 'Failed to assign task.');
      const firstMatched = taskAssignFields.find((f) => Boolean(matched[f.name]))?.name;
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
        title={`${label} — Add Task Assign`}
        subtitle="Assign task & send WhatsApp notification with optional voice instruction."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label, href: `/state/${state.toLowerCase()}` },
          { label: 'Other • Task Assign', href: routes.view },
          { label: 'Add Task Assign' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to={routes.view} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Task Assign
            </Link>
            <Link to={routes.byMe} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Task Assign By Me
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        fieldErrors={taskAssignFields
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
              Add Task Assign
            </h2>
            <p className="ax-card__subtitle" style={{ fontSize: '0.85rem', color: '#ef4444', margin: '4px 0 0' }}>
              The field labels marked with * are required input fields.
            </p>
          </div>
        </div>

        <div className="ax-card__body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div ref={(el) => { fieldRefs.current.userId = el; }} data-field-name="userId">
              <div className="ax-float">
                <select
                  id="notif-userId"
                  value={userId}
                  onChange={(e) => void handleUserChange(e.target.value)}
                  required
                  disabled={initialLoading || submitting}
                  aria-invalid={Boolean(fieldErrors.userId)}
                  className={`ax-float__input${fieldErrors.userId ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">{initialLoading ? 'Loading users...' : '-- Select Employee --'}</option>
                  {users.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.name}
                      {u.state ? ` (${u.state})` : ''}
                    </option>
                  ))}
                </select>
                <label htmlFor="notif-userId" className={`ax-float__label floating${fieldErrors.userId ? ' ax-float__label--error' : ''}`}>
                  Assign To User <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.userId && <span className="ax-float__error" role="alert">{fieldErrors.userId}</span>}
            </div>

            <FloatingInput
              label={loadingUserDetail ? 'Email (Loading...)' : 'Email'}
              name="email"
              value={selectedUserInfo?.email || ''}
              onChange={() => {}}
              readOnly
              placeholder="Auto-filled from selected user"
            />

            <FloatingInput
              label="WhatsApp Number"
              name="whatsapp_number"
              value={selectedUserInfo?.whatsapp_number || ''}
              onChange={() => {}}
              readOnly
              placeholder="Auto-filled from selected user"
            />

            <div ref={(el) => { fieldRefs.current.task_type = el; }} data-field-name="task_type">
              <div className="ax-float">
                <input
                  id="notif-task_type"
                  list="notif-task-type-list"
                  type="text"
                  required
                  maxLength={255}
                  disabled={submitting}
                  value={taskType}
                  onChange={(e) => { setTaskType(e.target.value); clearFieldError('task_type'); }}
                  placeholder="e.g. Site Visit"
                  aria-invalid={Boolean(fieldErrors.task_type)}
                  className={`ax-float__input${fieldErrors.task_type ? ' ax-float__input--error' : ''}`}
                />
                <datalist id="notif-task-type-list">
                  {TASK_TYPE_SUGGESTIONS.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                <label htmlFor="notif-task_type" className={`ax-float__label floating${fieldErrors.task_type ? ' ax-float__label--error' : ''}`}>
                  Task Type <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.task_type && <span className="ax-float__error" role="alert">{fieldErrors.task_type}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.frequency = el; }} data-field-name="frequency">
              <div className="ax-float">
                <select
                  id="notif-frequency"
                  value={frequency}
                  onChange={(e) => { setFrequency(e.target.value); clearFieldError('frequency'); }}
                  required
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.frequency)}
                  className={`ax-float__input${fieldErrors.frequency ? ' ax-float__input--error' : ''}`}
                >
                  <option value="">-- Select Frequency --</option>
                  {FREQUENCY_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <label htmlFor="notif-frequency" className={`ax-float__label floating${fieldErrors.frequency ? ' ax-float__label--error' : ''}`}>
                  Frequency <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.frequency && <span className="ax-float__error" role="alert">{fieldErrors.frequency}</span>}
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
                <input
                  id="notif-task"
                  type="text"
                  required
                  maxLength={255}
                  disabled={submitting}
                  value={task}
                  onChange={(e) => { setTask(e.target.value); clearFieldError('task'); }}
                  placeholder="Enter task title / summary"
                  aria-invalid={Boolean(fieldErrors.task)}
                  className={`ax-float__input${fieldErrors.task ? ' ax-float__input--error' : ''}`}
                />
                <label htmlFor="notif-task" className={`ax-float__label floating${fieldErrors.task ? ' ax-float__label--error' : ''}`}>
                  Task <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.task && <span className="ax-float__error" role="alert">{fieldErrors.task}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.instruction = el; }} data-field-name="instruction" style={{ gridColumn: '1 / -1' }}>
              <div className="ax-float">
                <textarea
                  id="notif-instruction"
                  rows={3}
                  required
                  disabled={submitting}
                  value={instruction}
                  onChange={(e) => { setInstruction(e.target.value); clearFieldError('instruction'); }}
                  placeholder="Enter detailed execution instructions"
                  aria-invalid={Boolean(fieldErrors.instruction)}
                  className={`ax-float__input${fieldErrors.instruction ? ' ax-float__input--error' : ''}`}
                  style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
                />
                <label htmlFor="notif-instruction" className={`ax-float__label floating${fieldErrors.instruction ? ' ax-float__label--error' : ''}`}>
                  Instruction <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              {fieldErrors.instruction && <span className="ax-float__error" role="alert">{fieldErrors.instruction}</span>}
            </div>

            <div ref={(el) => { fieldRefs.current.audioFile = el; }} data-field-name="audioFile" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="notif-audio" style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6, color: fieldErrors.audioFile ? '#dc2626' : '#334155' }}>
                Audio Instruction (Optional — mp3, wav, ogg, m4a, aac, webm, max 10 MB)
              </label>
              <input
                id="notif-audio"
                type="file"
                accept=".mp3,.wav,.ogg,.m4a,.aac,.webm,audio/*"
                disabled={submitting}
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file && file.size > 10 * 1024 * 1024) {
                    const msg = 'Audio file must be 10 MB or smaller.';
                    setErrorMsg(msg);
                    setFieldErrors((prev) => ({ ...prev, audioFile: msg }));
                    e.target.value = '';
                    setAudioFile(null);
                    triggerFieldError('audioFile');
                    return;
                  }
                  clearFieldError('audioFile');
                  setAudioFile(file);
                }}
              />
              {fieldErrors.audioFile && <span className="ax-float__error" role="alert">{fieldErrors.audioFile}</span>}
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
            <Link to={routes.view} className="ax-btn ax-btn--secondary">
              Cancel
            </Link>
            <button type="submit" className="ax-btn ax-btn--primary" disabled={initialLoading || submitting} style={{ minWidth: 200, fontWeight: 700 }}>
              {submitting ? 'Assigning...' : 'Assign Task →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CommonAddTaskAssign;
