import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SINGLE_CARD_FORM_CSS,
  FloatingInput,
  StatusFeedbackBanners,
} from '../../../../Vendor-Management/up/Installation/upInstallationShared';
import { GOA_MAIN_APIS } from '../../../Main_Portal_APIS';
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

export function AddSrtTask() {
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
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true);
    setErrorMsg('');
    mainPortalService
      .fetchRaw(GOA_MAIN_APIS.SRT_TASK.ADD.formInit!)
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
        if (!cancelled) setErrorMsg(err?.message || 'Failed to load Goa SRT task metadata.');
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
      .fetchRaw(GOA_MAIN_APIS.SRT_TASK.ADD.lookups!.fetchDistrict({ volume }))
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
      .fetchRaw(GOA_MAIN_APIS.SRT_TASK.ADD.lookups!.fetchSiteName({ district }))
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
    const found = users.find((u) => String(u.id) === nextId);
    setEmail(found?.email || '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!volume || !district || !siteId || !userId || !date || !task.trim() || !instruction.trim()) {
      setErrorMsg('Please fill all required fields marked with *.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await mainPortalService.submitForm(
        GOA_MAIN_APIS.SRT_TASK.ADD.create!,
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
      setTimeout(() => navigate('/main-portal/goa/srt/task-assign/view-created'), 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to assign Goa SRT task.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ax-page swp-inst-form">
      <style>{SINGLE_CARD_FORM_CSS}</style>

      <PageHead
        title="Goa Add SRT Task"
        subtitle="Assign Goa Solar RoofTop field task to an employee or engineer."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Goa', href: '/state/goa' },
          { label: 'SRT • Task Assign', href: '/main-portal/goa/srt/task-assign/view-created' },
          { label: 'Add SRT Task' },
        ]}
        actions={
          <Link to="/main-portal/goa/srt/task-assign/view-created" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
            View Created Tasks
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
          <div>
            <h2 className="ax-card__title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
              Goa SRT Task Assignment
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
                id="volume"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                required
                disabled={initialLoading || submitting}
                className="ax-float__input"
              >
                <option value="">-- Select Volume --</option>
                {volumes.map((v) => (
                  <option key={v} value={v}>Volume {v}</option>
                ))}
              </select>
              <label htmlFor="volume" className="ax-float__label floating">
                Volume <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float">
              <select
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
                disabled={!volume || loadingDistricts || submitting}
                className="ax-float__input"
              >
                <option value="">{loadingDistricts ? 'Loading districts...' : '-- Select District --'}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <label htmlFor="district" className="ax-float__label floating">
                District <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float">
              <select
                id="site_id"
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                required
                disabled={!district || loadingSites || submitting}
                className="ax-float__input"
              >
                <option value="">{loadingSites ? 'Loading sites...' : '-- Select Site --'}</option>
                {sites.map((s) => (
                  <option key={s.id} value={String(s.id)}>{s.site_name}</option>
                ))}
              </select>
              <label htmlFor="site_id" className="ax-float__label floating">
                Site Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float">
              <select
                id="userId"
                value={userId}
                onChange={(e) => handleUserChange(e.target.value)}
                required
                disabled={initialLoading || submitting}
                className="ax-float__input"
              >
                <option value="">-- Select User --</option>
                {users.map((u) => (
                  <option key={u.id} value={String(u.id)}>{u.name}</option>
                ))}
              </select>
              <label htmlFor="userId" className="ax-float__label floating">
                Assign To <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <FloatingInput
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />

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
              <textarea
                id="task"
                rows={3}
                value={task}
                maxLength={2000}
                required
                disabled={submitting}
                placeholder="Task details"
                onChange={(e) => setTask(e.target.value)}
                className="ax-float__input"
                style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
              />
              <label htmlFor="task" className="ax-float__label floating">
                Task <span style={{ color: '#ef4444' }}>*</span>
              </label>
            </div>

            <div className="ax-float" style={{ gridColumn: '1 / -1' }}>
              <textarea
                id="instruction"
                rows={3}
                value={instruction}
                maxLength={5000}
                required
                disabled={submitting}
                placeholder="Execution instructions"
                onChange={(e) => setInstruction(e.target.value)}
                className="ax-float__input"
                style={{ height: 'auto', minHeight: 88, paddingTop: 20 }}
              />
              <label htmlFor="instruction" className="ax-float__label floating">
                Instruction <span style={{ color: '#ef4444' }}>*</span>
              </label>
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
            <Link to="/main-portal/goa/srt/task-assign/view-created" className="ax-btn ax-btn--secondary">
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
