import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  StatusFeedbackBanners,
} from '../../../Vendor-Management/up/Installation/upInstallationShared';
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
  const [successMsg, setSuccessMsg] = useState('');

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
    setSuccessMsg('');

    if (!userId || !taskType.trim() || !frequency.trim() || !task.trim() || !instruction.trim() || !date) {
      setErrorMsg('Please fill all required fields marked with *.');
      return;
    }
    if (audioFile && audioFile.size > 10 * 1024 * 1024) {
      setErrorMsg('Audio file must be 10 MB or smaller.');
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
      setErrorMsg(err?.message || 'Failed to assign task.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <form onSubmit={handleSubmit} className="ax-card">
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
            <div className="ax-float">
              <select
                id="notif-userId"
                value={userId}
                onChange={(e) => void handleUserChange(e.target.value)}
                required
                disabled={initialLoading || submitting}
                className="ax-float__input"
              >
                <option value="">{initialLoading ? 'Loading users...' : '-- Select Employee --'}</option>
                {users.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.name}
                    {u.state ? ` (${u.state})` : ''}
                  </option>
                ))}
              </select>
              <label htmlFor="notif-userId" className="ax-float__label floating">
                Assign To User <span style={{ color: '#ef4444' }}>*</span>
              </label>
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

            <div className="ax-float">
              <input
                id="notif-task_type"
                list="notif-task-type-list"
                type="text"
                required
                maxLength={255}
                disabled={submitting}
                value={taskType}
                onChange={(e) => setTaskType(e.target.value)}
                placeholder="e.g. Site Visit"
                className="ax-float__input"
              />
              <datalist id="notif-task-type-list">
                {TASK_TYPE_SUGGESTIONS.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              <label htmlFor="notif-task_type" className="ax-float__label floating">
                Task Type <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float">
              <select
                id="notif-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                required
                disabled={submitting}
                className="ax-float__input"
              >
                <option value="">-- Select Frequency --</option>
                {FREQUENCY_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <label htmlFor="notif-frequency" className="ax-float__label floating">
                Frequency <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <FloatingInput
              label="Deadline Date"
              name="date"
              type="date"
              required
              min={todayIso}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={submitting}
            />

            <div className="ax-float" style={{ gridColumn: '1 / -1' }}>
              <input
                id="notif-task"
                type="text"
                required
                maxLength={255}
                disabled={submitting}
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="Enter task title / summary"
                className="ax-float__input"
              />
              <label htmlFor="notif-task" className="ax-float__label floating">
                Task <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float" style={{ gridColumn: '1 / -1' }}>
              <textarea
                id="notif-instruction"
                rows={3}
                required
                disabled={submitting}
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Enter detailed execution instructions"
                className="ax-float__input"
                style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
              />
              <label htmlFor="notif-instruction" className="ax-float__label floating">
                Instruction <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="notif-audio" style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6, color: '#334155' }}>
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
                    setErrorMsg('Audio file must be 10 MB or smaller.');
                    e.target.value = '';
                    setAudioFile(null);
                    return;
                  }
                  setAudioFile(file);
                }}
              />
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
