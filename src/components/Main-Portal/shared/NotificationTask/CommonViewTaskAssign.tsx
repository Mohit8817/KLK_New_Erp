import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { Pagination, usePagination, SearchInput, TableEmptyState } from '../../../../common';
import {
  TABLE_PAGE_CSS,
  OVERLAY_CSS,
  actionsRowStyle,
  footerStyle,
  centerCell,
  Modal,
  KpiCard,
  MediaFileThumbnail,
  MediaLightbox,
  StatusFeedbackBanners,
  fmtDate,
  DASH,
} from '../mainPortalUi';
import { MAIN_PORTAL_NOTIFICATION_API } from '../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaUrl } from '../mainPortalService';
import { ACTION_ICONS, ActionBadgeIcon, LockedBadgeIcon } from '../MainPortalActionIcons';
import {
  formatNotificationClaimTasks,
  getLocalTodayIso,
  getNotificationStateLabel,
  getNotificationTaskRoutes,
  type NotificationTaskProps,
} from './notificationTaskShared';

export function CommonViewTaskAssign({ state, stateLabel }: NotificationTaskProps) {
  const label = getNotificationStateLabel(state, stateLabel);
  const routes = getNotificationTaskRoutes(state);
  const todayIso = getLocalTodayIso();

  const [activeTab, setActiveTab] = useState<'tasks' | 'claims'>('tasks');
  const [tasks, setTasks] = useState<any[]>([]);
  const [claimableTasks, setClaimableTasks] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  // Task Status Update Modal (2.5 POST /notification/update)
  const [respTask, setRespTask] = useState<any | null>(null);
  const [taskStatus, setTaskStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [busy, setBusy] = useState(false);

  // Add Payment Modal (3.2 POST /notification/task-claim-store)
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimRows, setClaimRows] = useState<Array<{ taskId: string; amount: string }>>([
    { taskId: '', amount: '' },
  ]);
  const [claimRemarks, setClaimRemarks] = useState('');
  const [claimFile, setClaimFile] = useState<File | null>(null);

  const openAddPaymentModal = () => {
    setModalError('');
    setClaimRows([{ taskId: '', amount: '' }]);
    setClaimRemarks('');
    setClaimFile(null);
    setClaimModalOpen(true);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [tasksRes, claimRes] = await Promise.all([
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.view),
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.viewTaskClaim).catch(() => null),
      ]);
      const td = tasksRes?.data ?? tasksRes ?? {};
      const list = td.notification ?? td.tasks ?? [];
      setTasks(Array.isArray(list) ? list : []);

      const cd = claimRes?.data ?? claimRes ?? {};
      setClaimableTasks(Array.isArray(cd.tasks) ? cd.tasks : []);
      setPayments(Array.isArray(cd.payments) ? cd.payments : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load assigned tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      [
        t.task_id,
        t.name,
        t.email,
        t.task_type,
        t.frequency,
        t.task,
        t.instruction,
        t.remarks,
        t.approve_remarks,
        t.state,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [tasks, search]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      [
        p.id,
        p.claim_amount,
        p.remarks,
        p.approve_remarks,
        p.formatted_date,
        ...(p.task_details || []).map((d: any) => `${d.task_id} ${d.task_type} ${d.task}`),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [payments, search]);

  const taskPagination = usePagination({ data: filteredTasks, initialPageSize: 25 });
  const claimPagination = usePagination({ data: filteredClaims, initialPageSize: 25 });

  const handleDownloadClaimPdf = async (claimId: number | string) => {
    setErrorMsg('');
    try {
      await mainPortalService.openPdfInNewTab(MAIN_PORTAL_NOTIFICATION_API.claimPdf(claimId));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to download claim PDF.');
    }
  };

  // 2.5 POST /notification/update
  const handleSubmitStatus = async (e: FormEvent) => {
    e.preventDefault();
    if (!respTask?.id) return;
    const deadline = String(respTask.deadline_date || '').slice(0, 10);
    if (
      Number(respTask.task_status ?? 0) !== 0 ||
      Number(respTask.approval_status ?? 0) === 1 ||
      Number(respTask.approval_status ?? 0) === 3 ||
      (Boolean(deadline) && deadline < todayIso)
    ) {
      setErrorMsg('This task is locked (submitted, finalized, or deadline expired).');
      setRespTask(null);
      return;
    }
    if (taskStatus !== '0' && taskStatus !== '1') {
      setModalError('Please select Task Status.');
      return;
    }
    if (!remarks.trim()) {
      setModalError('Remarks are required.');
      return;
    }

    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        MAIN_PORTAL_NOTIFICATION_API.update,
        {
          id: respTask.id,
          task_status: Number(taskStatus),
          remarks: remarks.trim(),
        },
        'POST'
      );
      setSuccessMsg(res?.message || 'Task Response Submitted!');
      setRespTask(null);
      setTaskStatus('');
      setRemarks('');
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update task status.');
    } finally {
      setBusy(false);
    }
  };

  const totalClaimAmount = useMemo(
    () =>
      claimRows.reduce((acc, row) => {
        if (!row.taskId) return acc;
        const n = Number(row.amount);
        return acc + (Number.isNaN(n) || n < 0 ? 0 : n);
      }, 0),
    [claimRows]
  );

  // 3.2 POST /notification/task-claim-store
  const handleRaiseClaim = async (e: FormEvent) => {
    e.preventDefault();
    const validRows = claimRows.filter(
      (r) => r.taskId && r.amount !== '' && !Number.isNaN(Number(r.amount)) && Number(r.amount) >= 0
    );
    if (validRows.length === 0) {
      setModalError('Please select a task and enter a valid amount.');
      return;
    }
    if (totalClaimAmount < 0.01) {
      setModalError('Total amount must be at least ₹0.01.');
      return;
    }
    if (!claimFile) {
      setModalError('Invoice file is required.');
      return;
    }
    if (claimFile.size > 10 * 1024 * 1024) {
      setModalError('Invoice file must be 10 MB or smaller.');
      return;
    }
    if (!claimRemarks.trim()) {
      setModalError('Remarks are required.');
      return;
    }

    const fd = new FormData();
    fd.append('claim_amount', String(Number(totalClaimAmount.toFixed(2))));
    validRows.forEach((r, idx) => {
      fd.append(`task_id[${idx}]`, r.taskId);
      fd.append(`amount[${idx}]`, String(Number(r.amount)));
    });
    fd.append('file', claimFile);
    fd.append('remarks', claimRemarks.trim());

    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(MAIN_PORTAL_NOTIFICATION_API.taskClaimStore, fd, 'POST');
      setSuccessMsg(res?.message || 'Payment Raised Successfully!');
      setClaimModalOpen(false);
      setClaimRows([{ taskId: '', amount: '' }]);
      setClaimRemarks('');
      setClaimFile(null);
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to raise task claim.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ax-page solar-erp-page">
      <style>{`${TABLE_PAGE_CSS}\n${OVERLAY_CSS}`}</style>

      <PageHead
        title={`${label} — ${activeTab === 'tasks' ? 'View Task Assign' : 'View Task Claim'}`}
        subtitle={
          activeTab === 'tasks'
            ? 'Tasks assigned to you via notification workflow — listen to voice notes, submit status & raise claims.'
            : 'Track your raised task claims, approval status, payment status & download claim PDFs.'
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label, href: `/state/${state.toLowerCase()}` },
          { label: 'Other • Task Assign' },
          { label: activeTab === 'tasks' ? 'View Task Assign' : 'Task Claim' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to={routes.add} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Task Assign
            </Link>
            <Link to={routes.byMe} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              Task Assign By Me
            </Link>
            {activeTab === 'tasks' ? (
              <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={() => setActiveTab('claims')}>
                Task Claim ({payments.length})
              </button>
            ) : (
              <>
                <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => setActiveTab('tasks')}>
                  View Task
                </button>
                <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={openAddPaymentModal}>
                  + Add Payment ({claimableTasks.length})
                </button>
              </>
            )}
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg={successMsg}
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => setSuccessMsg('')}
      />

      <div className="asw-cards-row">
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="2" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" /></svg>}
          tone="accent"
          label="Assigned Tasks"
          value={tasks.length}
          sub="Total assigned to you"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Completed"
          value={tasks.filter((t) => Number(t.task_status) === 1).length}
          sub="Status submitted"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
          tone="amber"
          label="Pending"
          value={tasks.filter((t) => Number(t.task_status) !== 1).length}
          sub="Awaiting action"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 12 11 14 15 10" /></svg>}
          tone="cyan"
          label="Claimable Tasks"
          value={claimableTasks.length}
          sub="Approved & unclaimed"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>}
          tone="violet"
          label="Task Claims"
          value={payments.length}
          sub="Claims raised"
        />
      </div>

      <div className="asw-bifurcation-row">
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'tasks' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          View Task Assign ({tasks.length})
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'claims' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('claims')}
        >
          View Task Claim ({payments.length})
        </button>
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'tasks' ? 'View Task Assign' : 'View Task Claim'}
            </h2>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {activeTab === 'claims' && (
                <button type="button" className="ax-btn ax-btn--primary ax-btn--sm" onClick={openAddPaymentModal}>
                  + Add Payment
                </button>
              )}
              <SearchInput value={search} onChange={setSearch} placeholder="Search task, type, remarks..." size="sm" />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          {activeTab === 'tasks' ? (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1620 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Task ID</th>
                  <th className="ax-table__th">Task Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Name</th>
                  <th className="ax-table__th">Task Type</th>
                  <th className="ax-table__th">Frequency</th>
                  <th className="ax-table__th">Task</th>
                  <th className="ax-table__th">Instruction</th>
                  <th className="ax-table__th">Before Date</th>
                  <th className="ax-table__th">Deadline Date</th>
                  <th className="ax-table__th">Audio</th>
                  <th className="ax-table__th">Task Remarks</th>
                  <th className="ax-table__th">Approval Remarks</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={15} style={centerCell}>Loading assigned tasks...</td></tr>
                ) : taskPagination.paged.length === 0 ? (
                  <tr><td colSpan={15} style={centerCell}><TableEmptyState title="No Assigned Tasks" message="No tasks assigned to your account." /></td></tr>
                ) : (
                  taskPagination.paged.map((row, idx) => {
                    const srNo = (taskPagination.curPage - 1) * taskPagination.pageSize + idx + 1;
                    const taskVal = Number(row.task_status ?? 0);
                    const appVal = Number(row.approval_status ?? 0);
                    const deadline = String(row.deadline_date || '').slice(0, 10);
                    const canUpdateStatus =
                      taskVal === 0 &&
                      appVal === 0 &&
                      (!deadline || deadline >= todayIso);
                    const audioSrc = resolveMainPortalMediaUrl(row.audio_url || row.audio_file || '');
                    const lockReason =
                      appVal === 1
                        ? 'Approved & locked'
                        : appVal === 2
                        ? 'Rejected & locked'
                        : appVal === 3
                        ? 'Reassigned & locked'
                        : taskVal !== 0
                        ? 'Task response already submitted'
                        : 'Deadline expired — locked';

                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.task_id || row.id}</td>
                        <td className="ax-table__td">
                          {taskVal === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Complete</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
                        </td>
                        <td className="ax-table__td">
                          {appVal === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                          ) : appVal === 2 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                          ) : appVal === 3 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--info">Reassigned</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
                        </td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.name || DASH}</td>
                        <td className="ax-table__td">{row.task_type || DASH}</td>
                        <td className="ax-table__td">{row.frequency || DASH}</td>
                        <td className="ax-table__td">{row.task || DASH}</td>
                        <td className="ax-table__td">{row.instruction || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.before_date)}</td>
                        <td className="ax-table__td">{fmtDate(row.deadline_date)}</td>
                        <td className="ax-table__td">
                          {audioSrc ? (
                            <audio controls preload="none" src={audioSrc} style={{ height: 30, maxWidth: 200 }} />
                          ) : (
                            DASH
                          )}
                        </td>
                        <td className="ax-table__td">{row.remarks || DASH}</td>
                        <td className="ax-table__td">{row.approve_remarks || DASH}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {canUpdateStatus ? (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.taskStatus}
                              tone="accent"
                              title="Update Task Status"
                              onClick={() => {
                                setModalError('');
                                setRespTask(row);
                                setTaskStatus('');
                                setRemarks('');
                              }}
                            />
                          ) : (
                            <LockedBadgeIcon title={lockReason} />
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1250 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">S.No.</th>
                  <th className="ax-table__th">Date</th>
                  <th className="ax-table__th">Task Details</th>
                  <th className="ax-table__th">File</th>
                  <th className="ax-table__th">Amount</th>
                  <th className="ax-table__th">Remarks</th>
                  <th className="ax-table__th">Claim Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Approval Remarks</th>
                  <th className="ax-table__th">Payment Status</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={11} style={centerCell}>Loading task claims...</td></tr>
                ) : claimPagination.paged.length === 0 ? (
                  <tr><td colSpan={11} style={centerCell}><TableEmptyState title="No Data Available" message="No data available in table." /></td></tr>
                ) : (
                  claimPagination.paged.map((p, idx) => {
                    const srNo = (claimPagination.curPage - 1) * claimPagination.pageSize + idx + 1;
                    const claimVal = Number(p.claim_status ?? 0);
                    const approveVal = Number(p.approve_status ?? 0);
                    const payVal = Number(p.payment_status ?? 0);
                    return (
                      <tr key={p.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td">{p.formatted_date || fmtDate(p.date)}</td>
                        <td className="ax-table__td">{formatNotificationClaimTasks(p)}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <MediaFileThumbnail
                            url={p.file_url || p.file ? resolveMainPortalMediaUrl(p.file_url || p.file) || null : null}
                            alt="Claim File"
                            onClick={(url, title) => setLightbox({ url, title: title || `Claim #${p.id}` })}
                          />
                        </td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>₹{p.claim_amount}</td>
                        <td className="ax-table__td">{p.remarks || DASH}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ${claimVal === 1 ? 'ax-badge--info' : 'ax-badge--warning'}`}>
                            {p.claim_status_label || (claimVal === 1 ? 'Claim Raised' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td">
                          <span
                            className={`ax-badge ax-badge--soft ${
                              approveVal === 1 ? 'ax-badge--success' : approveVal === 2 ? 'ax-badge--danger' : 'ax-badge--warning'
                            }`}
                          >
                            {p.approve_status_label || (approveVal === 1 ? 'Approved' : approveVal === 2 ? 'Rejected' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td">{p.approve_remarks || DASH}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ${payVal === 1 ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                            {p.payment_status_label || (payVal === 1 ? 'Paid' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.pdf}
                            tone="info"
                            title="Download Claim PDF"
                            onClick={() => void handleDownloadClaimPdf(p.id)}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="ax-card__footer" style={footerStyle}>
          <div className="ula-pagination-left">
            {activeTab === 'tasks' ? (
              <Pagination
                currentPage={taskPagination.curPage}
                totalItems={taskPagination.totalItems}
                pageSize={taskPagination.pageSize}
                onPageChange={taskPagination.setPage}
                onPageSizeChange={taskPagination.setPageSize}
              />
            ) : (
              <Pagination
                currentPage={claimPagination.curPage}
                totalItems={claimPagination.totalItems}
                pageSize={claimPagination.pageSize}
                onPageChange={claimPagination.setPage}
                onPageSizeChange={claimPagination.setPageSize}
              />
            )}
          </div>
        </div>
      </section>

      {/* 2.5 Task Status Update Modal */}
      <Modal
        open={Boolean(respTask)}
        onClose={() => {
          setRespTask(null);
          setModalError('');
        }}
        title="Task Status Update"
        subtitle={respTask?.task_id ? `Task ID: ${respTask.task_id}` : ''}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setRespTask(null); setModalError(''); }}>Cancel</button>
            <button type="submit" form="common-notif-status-form" className="ax-btn ax-btn--primary" disabled={busy}>
              {busy ? 'Submitting...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="common-notif-status-form" key={respTask?.id || 'none'} onSubmit={handleSubmitStatus} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              {modalError}
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Task</label>
            <input
              type="text"
              readOnly
              className="ax-input"
              value={respTask?.task || ''}
              style={{ width: '100%', background: '#f8fafc', color: '#334155' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Task Status *</label>
            <select className="ax-input" required value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)} style={{ width: '100%' }}>
              <option value="">Select...</option>
              <option value="1">Complete</option>
              <option value="0">Pending</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
            <textarea rows={3} className="ax-input" required value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Enter response remarks..." style={{ width: '100%' }} />
          </div>
        </form>
      </Modal>

      {/* 3.2 Add Payment Modal */}
      <Modal
        open={claimModalOpen}
        onClose={() => {
          setClaimModalOpen(false);
          setModalError('');
        }}
        title="Add Payment"
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setClaimModalOpen(false); setModalError(''); }}>Cancel</button>
            <button type="submit" form="common-notif-claim-form" className="ax-btn ax-btn--primary" disabled={busy || claimableTasks.length === 0}>
              {busy ? 'Submitting...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="common-notif-claim-form" key={claimModalOpen ? 'open' : 'closed'} onSubmit={handleRaiseClaim} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              <div>{modalError}</div>
              {modalError.toLowerCase().includes('reporting head') && (
                <div style={{ marginTop: 4, fontWeight: 500, color: '#7f1d1d' }}>
                  Current user ke profile me <strong>Reporting Head</strong> set nahi hai.{' '}
                  <Link to="/settings" onClick={() => setClaimModalOpen(false)} style={{ color: '#2559bf', fontWeight: 700, textDecoration: 'underline' }}>
                    Settings → View Employee
                  </Link>{' '}
                  me jakar Reporting Head add karein.
                </div>
              )}
            </div>
          )}
          {claimableTasks.length === 0 && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', fontSize: 12.5 }}>
              No approved unclaimed tasks available right now.
            </div>
          )}
          {claimRows.map((item, rowIdx) => {
            const pickedElsewhere = new Set(
              claimRows.filter((_, i) => i !== rowIdx).map((r) => r.taskId).filter(Boolean)
            );
            return (
              <div key={rowIdx} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: claimRows.length > 1 ? 10 : 0, border: claimRows.length > 1 ? '1px solid #e2e8f0' : 'none', borderRadius: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 0 }}>
                    Select Task {claimRows.length > 1 ? `#${rowIdx + 1}` : ''} *
                  </label>
                  {claimRows.length > 1 && (
                    <button
                      type="button"
                      className="ax-btn ax-btn--secondary ax-btn--xs"
                      style={{ color: '#dc2626' }}
                      onClick={() => setClaimRows((prev) => prev.filter((_, i) => i !== rowIdx))}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <select
                  className="ax-input"
                  required
                  value={item.taskId}
                  onChange={(e) =>
                    setClaimRows((prev) =>
                      prev.map((r, i) => (i === rowIdx ? { ...r, taskId: e.target.value } : r))
                    )
                  }
                  style={{ width: '100%' }}
                >
                  <option value="">-- Select --</option>
                  {claimableTasks
                    .filter((ct) => !pickedElsewhere.has(String(ct.id)))
                    .map((ct) => (
                      <option key={ct.id} value={String(ct.id)}>
                        {ct.task_id}{ct.task ? ` — ${ct.task}` : ''}
                      </option>
                    ))}
                </select>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Amount *</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    placeholder="Enter Amount"
                    className="ax-input"
                    style={{ width: '100%' }}
                    value={item.amount}
                    onChange={(e) =>
                      setClaimRows((prev) =>
                        prev.map((r, i) => (i === rowIdx ? { ...r, amount: e.target.value } : r))
                      )
                    }
                  />
                </div>
              </div>
            );
          })}
          {claimRows.length < claimableTasks.length && (
            <div>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--xs"
                onClick={() => setClaimRows((prev) => [...prev, { taskId: '', amount: '' }])}
              >
                + Add Another Task
              </button>
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Total Amount</label>
            <input
              type="text"
              readOnly
              className="ax-input"
              value={totalClaimAmount > 0 ? String(Number(totalClaimAmount.toFixed(2))) : '0'}
              style={{ width: '100%', background: '#f8fafc', fontWeight: 700, color: '#0f172a' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Invoice * (Max 10 MB)</label>
            <input
              type="file"
              required
              accept=".jpg,.jpeg,.png,.pdf,.webp"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (file && file.size > 10 * 1024 * 1024) {
                  setModalError('Invoice file must be 10 MB or smaller.');
                  e.target.value = '';
                  setClaimFile(null);
                  return;
                }
                setModalError('');
                setClaimFile(file);
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
            <textarea rows={2} className="ax-input" required value={claimRemarks} onChange={(e) => setClaimRemarks(e.target.value)} placeholder="Enter remarks..." style={{ width: '100%' }} />
          </div>
        </form>
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default CommonViewTaskAssign;
