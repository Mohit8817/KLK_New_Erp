import { useCallback, useEffect, useMemo, useState } from 'react';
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

function getNotificationActionState(
  row: any,
  todayIso: string
): { mode: 'approve_reject' | 'reassign' | 'locked'; lockReason?: string } {
  const taskVal = Number(row?.task_status ?? 0);
  const appVal = Number(row?.approval_status ?? 0);
  const deadline = String(row?.deadline_date || '').slice(0, 10);
  const isDeadlinePassed = Boolean(deadline) && deadline < todayIso;

  if (taskVal === 1 && appVal === 0) {
    return { mode: 'approve_reject' };
  }
  if (taskVal === 0 && appVal === 0 && isDeadlinePassed) {
    return { mode: 'reassign' };
  }
  if (appVal === 1) return { mode: 'locked', lockReason: 'Task is approved and locked' };
  if (appVal === 2) return { mode: 'locked', lockReason: 'Task is rejected and locked' };
  if (appVal === 3) return { mode: 'locked', lockReason: 'Task was reassigned / cancelled and locked' };
  return { mode: 'locked', lockReason: 'Deadline has not passed yet — locked while awaiting response' };
}

export function CommonTaskAssignByMe({ state, stateLabel }: NotificationTaskProps) {
  const label = getNotificationStateLabel(state, stateLabel);
  const routes = getNotificationTaskRoutes(state);
  const todayIso = getLocalTodayIso();

  const [activeTab, setActiveTab] = useState<'tasks' | 'claims'>('tasks');
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title?: string } | null>(null);

  // Task Approve / Reassign Modal (2.7 POST /notification/approve-update)
  const [taskModal, setTaskModal] = useState<any | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<'1' | '2' | '3'>('1');
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const [reassignUserId, setReassignUserId] = useState('');
  const [reassignEmail, setReassignEmail] = useState('');
  const [reassignDate, setReassignDate] = useState(todayIso);
  const [busy, setBusy] = useState(false);

  // Claim Approval Modal (3.4 POST /notification/update-task-claim-approval)
  const [claimModal, setClaimModal] = useState<any | null>(null);
  const [claimDecision, setClaimDecision] = useState<'0' | '1' | '2'>('1');
  const [claimRemarks, setClaimRemarks] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [taskRes, claimRes] = await Promise.all([
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.viewApprove),
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.viewTaskClaimApproval).catch(() => null),
      ]);
      const td = taskRes?.data ?? taskRes ?? {};
      const list = td.notification ?? td.tasks ?? [];
      setTasks(Array.isArray(list) ? list : []);

      if (Array.isArray(td.user) && td.user.length > 0) {
        setUsers(td.user);
      } else {
        const metaRes = await mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.add).catch(() => null);
        const metaUsers = metaRes?.data?.user;
        setUsers(Array.isArray(metaUsers) ? metaUsers : []);
      }

      const cd = claimRes?.data ?? claimRes ?? {};
      setClaims(Array.isArray(cd.payments) ? cd.payments : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load tasks created by you.');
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
      [t.task_id, t.name, t.email, t.task_type, t.frequency, t.task, t.instruction, t.remarks, t.approve_remarks]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [tasks, search]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return claims;
    return claims.filter((c) =>
      [
        c.id,
        c.claim_amount,
        c.remarks,
        c.approve_remarks,
        c.formatted_date,
        ...(c.task_details || []).map((d: any) => `${d.task_id} ${d.task_type} ${d.task}`),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [claims, search]);

  const taskPagination = usePagination({ data: filteredTasks, initialPageSize: 25 });
  const claimPagination = usePagination({ data: filteredClaims, initialPageSize: 25 });

  // 2.7 POST /notification/approve-update
  const handleTaskApprovalSubmit = async () => {
    if (!taskModal?.id) return;
    const actionState = getNotificationActionState(taskModal, todayIso);
    if (actionState.mode === 'locked') {
      setModalError(actionState.lockReason || 'This task is locked and cannot be modified.');
      return;
    }
    if (actionState.mode === 'reassign') {
      if (!reassignUserId || !reassignDate) {
        setModalError('Name and Deadline Date are required to reassign.');
        return;
      }
      if (reassignDate < todayIso) {
        setModalError('Deadline Date must be today or later.');
        return;
      }
    } else if (approvalStatus !== '1' && approvalStatus !== '2') {
      setModalError('Select Approve or Reject decision.');
      return;
    }

    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const payload: Record<string, any> = {
        id: taskModal.id,
        approval_status: actionState.mode === 'reassign' ? 3 : Number(approvalStatus),
      };
      if (actionState.mode === 'reassign') {
        payload.userId = Number(reassignUserId);
        payload.date = reassignDate;
        if (reassignEmail.trim()) payload.email = reassignEmail.trim();
        if (approvalRemarks.trim()) payload.remarks = approvalRemarks.trim();
      } else if (approvalRemarks.trim()) {
        payload.remarks = approvalRemarks.trim();
      }

      const res = await mainPortalService.submitForm(MAIN_PORTAL_NOTIFICATION_API.approveUpdate, payload, 'POST');
      setSuccessMsg(res?.message || 'Task Updated Successfully!');
      setTaskModal(null);
      setApprovalRemarks('');
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update task status.');
    } finally {
      setBusy(false);
    }
  };

  // 3.4 POST /notification/update-task-claim-approval
  const handleClaimApprovalSubmit = async () => {
    if (!claimModal?.id) return;
    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const payload: Record<string, any> = {
        id: claimModal.id,
        status: Number(claimDecision),
      };
      if (claimRemarks.trim()) payload.remarks = claimRemarks.trim();

      const res = await mainPortalService.submitForm(
        MAIN_PORTAL_NOTIFICATION_API.updateTaskClaimApproval,
        payload,
        'POST'
      );
      setSuccessMsg(res?.message || 'Claim status updated successfully.');
      setClaimModal(null);
      setClaimRemarks('');
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update claim approval status.');
    } finally {
      setBusy(false);
    }
  };

  // 3.5 POST /notification/payment-status
  const handleMarkPaid = async (claimId: number) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        MAIN_PORTAL_NOTIFICATION_API.paymentStatus,
        { id: claimId },
        'POST'
      );
      setSuccessMsg(res?.message || 'Payment Completed Successfully!');
      void loadAll();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to complete claim payment.');
    } finally {
      setBusy(false);
    }
  };

  // 3.6 GET /notification/claim-pdf
  const handleDownloadClaimPdf = async (claimId: number | string) => {
    setErrorMsg('');
    try {
      await mainPortalService.openPdfInNewTab(MAIN_PORTAL_NOTIFICATION_API.claimPdf(claimId));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to download claim PDF.');
    }
  };

  return (
    <div className="ax-page solar-erp-page">
      <style>{`${TABLE_PAGE_CSS}\n${OVERLAY_CSS}`}</style>

      <PageHead
        title={`${label} — Task Assign By Me`}
        subtitle="Review tasks created by you, approve/reject or reassign overdue tasks & settle task claims."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label, href: `/state/${state.toLowerCase()}` },
          { label: 'Other • Task Assign' },
          { label: 'Task Assign By Me' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to={routes.view} className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Task Assign
            </Link>
            <Link to={routes.add} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              + Add Task Assign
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

      <div className="asw-cards-row">
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="2" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" /></svg>}
          tone="accent"
          label="Created Tasks"
          value={tasks.length}
          sub="Tasks assigned by you"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Submitted"
          value={tasks.filter((t) => Number(t.task_status) === 1).length}
          sub="Response submitted"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 12 11 14 15 10" /></svg>}
          tone="cyan"
          label="Approved Tasks"
          value={tasks.filter((t) => Number(t.approval_status) === 1).length}
          sub="Verified approved"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
          tone="violet"
          label="Pending Claims"
          value={claims.filter((c) => Number(c.approve_status ?? 0) === 0).length}
          sub={`${claims.length} total claims`}
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>}
          tone="amber"
          label="Paid Claims"
          value={claims.filter((c) => Number(c.payment_status) === 1).length}
          sub="Payment completed"
        />
      </div>

      <div className="asw-bifurcation-row">
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'tasks' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Tasks Assigned By Me ({tasks.length})
        </button>
        <button
          type="button"
          className={`asw-pill-btn ${activeTab === 'claims' ? 'active ax-btn--primary' : ''}`}
          onClick={() => setActiveTab('claims')}
        >
          Claim Approvals & Payments ({claims.length})
        </button>
      </div>

      <section className="ax-card ax-col--12">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {activeTab === 'tasks' ? 'Tasks Assigned By Me' : 'Task Claim Approvals & Payments'}
            </h2>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <SearchInput value={search} onChange={setSearch} placeholder="Search task, assignee, type..." size="sm" />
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
                  <th className="ax-table__th">Assigned To</th>
                  <th className="ax-table__th">Task Type</th>
                  <th className="ax-table__th">Frequency</th>
                  <th className="ax-table__th">Task</th>
                  <th className="ax-table__th">Instruction</th>
                  <th className="ax-table__th">Before Date</th>
                  <th className="ax-table__th">Deadline Date</th>
                  <th className="ax-table__th">Audio</th>
                  <th className="ax-table__th">Task Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Task Remarks</th>
                  <th className="ax-table__th">Approval Remarks</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={15} style={centerCell}>Loading created tasks...</td></tr>
                ) : taskPagination.paged.length === 0 ? (
                  <tr><td colSpan={15} style={centerCell}><TableEmptyState title="No Created Tasks" message="No tasks created by you." /></td></tr>
                ) : (
                  taskPagination.paged.map((row, idx) => {
                    const srNo = (taskPagination.curPage - 1) * taskPagination.pageSize + idx + 1;
                    const taskVal = Number(row.task_status ?? 0);
                    const appVal = Number(row.approval_status ?? 0);
                    const audioSrc = resolveMainPortalMediaUrl(row.audio_url || row.audio_file || '');
                    const actionState = getNotificationActionState(row, todayIso);

                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.task_id || row.id}</td>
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
                        <td className="ax-table__td">
                          {taskVal === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Submitted</span>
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
                        <td className="ax-table__td">{row.remarks || DASH}</td>
                        <td className="ax-table__td">{row.approve_remarks || DASH}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {actionState.mode === 'approve_reject' ? (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.approve}
                              tone="accent"
                              title="Approve / Reject"
                              onClick={() => {
                                setModalError('');
                                setTaskModal(row);
                                setApprovalStatus('1');
                                setApprovalRemarks('');
                                setReassignUserId('');
                                setReassignEmail('');
                                setReassignDate(todayIso);
                              }}
                            />
                          ) : actionState.mode === 'reassign' ? (
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.reassign}
                              tone="warning"
                              title="Reassign Task"
                              onClick={() => {
                                setModalError('');
                                setTaskModal(row);
                                setApprovalStatus('3');
                                setApprovalRemarks('');
                                setReassignUserId('');
                                setReassignEmail('');
                                setReassignDate(todayIso);
                              }}
                            />
                          ) : (
                            <LockedBadgeIcon title={actionState.lockReason || 'Locked'} />
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1280 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">S.No.</th>
                  <th className="ax-table__th">Claim ID</th>
                  <th className="ax-table__th">Date</th>
                  <th className="ax-table__th">Amount</th>
                  <th className="ax-table__th">Task Details</th>
                  <th className="ax-table__th">Remarks</th>
                  <th className="ax-table__th">File</th>
                  <th className="ax-table__th">Claim Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Approve Remarks</th>
                  <th className="ax-table__th">Payment Status</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={12} style={centerCell}>Loading claim approvals...</td></tr>
                ) : claimPagination.paged.length === 0 ? (
                  <tr><td colSpan={12} style={centerCell}><TableEmptyState title="No Data Available" message="No notification task claims pending review." /></td></tr>
                ) : (
                  claimPagination.paged.map((c, idx) => {
                    const srNo = (claimPagination.curPage - 1) * claimPagination.pageSize + idx + 1;
                    const docUrl = c.file_url || c.file;
                    const claimVal = Number(c.claim_status ?? 0);
                    const appVal = Number(c.approve_status ?? 0);
                    const payVal = Number(c.payment_status ?? 0);
                    return (
                      <tr key={c.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>#{c.id}</td>
                        <td className="ax-table__td">{c.formatted_date || fmtDate(c.date)}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>₹{c.claim_amount}</td>
                        <td className="ax-table__td">{formatNotificationClaimTasks(c)}</td>
                        <td className="ax-table__td">{c.remarks || DASH}</td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <MediaFileThumbnail
                            url={docUrl ? resolveMainPortalMediaUrl(docUrl) || null : null}
                            alt="Claim Document"
                            onClick={(url, title) => setLightbox({ url, title: title || `Claim #${c.id}` })}
                          />
                        </td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ${claimVal === 1 ? 'ax-badge--info' : 'ax-badge--warning'}`}>
                            {c.claim_status_label || (claimVal === 1 ? 'Claim Raised' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td">
                          <span
                            className={`ax-badge ax-badge--soft ${
                              appVal === 1 ? 'ax-badge--success' : appVal === 2 ? 'ax-badge--danger' : 'ax-badge--warning'
                            }`}
                          >
                            {c.approve_status_label || (appVal === 1 ? 'Approved' : appVal === 2 ? 'Rejected' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td">{c.approve_remarks || DASH}</td>
                        <td className="ax-table__td">
                          <span className={`ax-badge ax-badge--soft ${payVal === 1 ? 'ax-badge--success' : 'ax-badge--warning'}`}>
                            {c.payment_status_label || (payVal === 1 ? 'Paid' : 'Pending')}
                          </span>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.approve}
                              tone="accent"
                              title="Approve / Reject Claim"
                              onClick={() => {
                                setModalError('');
                                setClaimModal(c);
                                setClaimDecision(appVal === 2 ? '2' : appVal === 1 ? '1' : '1');
                                setClaimRemarks(c.approve_remarks || '');
                              }}
                            />
                            {payVal !== 1 && (
                              <ActionBadgeIcon
                                icon={ACTION_ICONS.paid}
                                tone="success"
                                title="Mark Paid"
                                disabled={busy}
                                onClick={() => void handleMarkPaid(c.id)}
                              />
                            )}
                            <ActionBadgeIcon
                              icon={ACTION_ICONS.pdf}
                              tone="info"
                              title="Download Claim PDF"
                              onClick={() => void handleDownloadClaimPdf(c.id)}
                            />
                          </div>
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

      {/* 2.7 Task Approval / Reassign Modal */}
      <Modal
        open={Boolean(taskModal)}
        onClose={() => {
          setTaskModal(null);
          setModalError('');
        }}
        title={
          approvalStatus === '3'
            ? `Reassign Task — ${taskModal?.task_id || ''}`
            : `Approve / Reject Task — ${taskModal?.task_id || ''}`
        }
        subtitle={taskModal?.task || ''}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setTaskModal(null); setModalError(''); }}>Cancel</button>
            <button type="button" className="ax-btn ax-btn--primary" disabled={busy} onClick={() => void handleTaskApprovalSubmit()}>
              {busy ? 'Saving...' : approvalStatus === '3' ? 'Reassign Task' : 'Submit Decision'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              {modalError}
            </div>
          )}
          {approvalStatus === '3' ? (
            <>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Name *</label>
                <select
                  className="ax-input"
                  value={reassignUserId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setReassignUserId(nextId);
                    const found = users.find((u) => String(u.id) === nextId);
                    setReassignEmail(found?.email || '');
                  }}
                  style={{ width: '100%' }}
                >
                  <option value="">-- Select Name --</option>
                  {users.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Email</label>
                <input
                  type="email"
                  className="ax-input"
                  value={reassignEmail}
                  onChange={(e) => setReassignEmail(e.target.value)}
                  placeholder="Assignee email address"
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Deadline Date *</label>
                <input
                  type="date"
                  className="ax-input"
                  value={reassignDate}
                  min={todayIso}
                  onChange={(e) => setReassignDate(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Decision *</label>
                <select
                  className="ax-input"
                  value={approvalStatus}
                  onChange={(e) => setApprovalStatus(e.target.value as '1' | '2')}
                  style={{ width: '100%' }}
                >
                  <option value="1">1 - Approve</option>
                  <option value="2">2 - Reject</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks</label>
                <textarea
                  rows={3}
                  className="ax-input"
                  value={approvalRemarks}
                  onChange={(e) => setApprovalRemarks(e.target.value)}
                  placeholder="Enter approval remarks (optional)..."
                  style={{ width: '100%' }}
                />
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* 3.4 Claim Approval Modal */}
      <Modal
        open={Boolean(claimModal)}
        onClose={() => {
          setClaimModal(null);
          setModalError('');
        }}
        title={`Claim Decision #${claimModal?.id || ''}`}
        subtitle={`Amount: ₹${claimModal?.claim_amount || 0}`}
        footer={
          <>
            <button type="button" className="ax-btn ax-btn--secondary" onClick={() => { setClaimModal(null); setModalError(''); }}>Cancel</button>
            <button type="button" className="ax-btn ax-btn--primary" disabled={busy} onClick={() => void handleClaimApprovalSubmit()}>
              {busy ? 'Saving...' : 'Submit Decision'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              {modalError}
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Decision *</label>
            <select
              className="ax-input"
              value={claimDecision}
              onChange={(e) => setClaimDecision(e.target.value as '0' | '1' | '2')}
              style={{ width: '100%' }}
            >
              <option value="1">1 - Approved</option>
              <option value="2">2 - Rejected</option>
              <option value="0">0 - Pending</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks</label>
            <textarea
              rows={3}
              className="ax-input"
              value={claimRemarks}
              onChange={(e) => setClaimRemarks(e.target.value)}
              placeholder="Enter approval remarks (optional)..."
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default CommonTaskAssignByMe;
