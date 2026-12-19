import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { Pagination, usePagination, SearchInput, TableEmptyState } from '../../../../../common';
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
} from '../../../shared/mainPortalUi';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService, resolveMainPortalMediaUrl } from '../../../shared/mainPortalService';
import { ACTION_ICONS, ActionBadgeIcon, LockedBadgeIcon } from '../../../shared/MainPortalActionIcons';
import type { SrtTaskAssignConfig } from './AddSrtTask';

const getLocalTodayIso = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

function getCreatedTaskActionState(
  row: any,
  todayIso: string
): { mode: 'approve_reject' | 'reassign' | 'locked'; lockReason?: string } {
  const taskVal = Number(row?.task_status ?? 0);
  const appVal = Number(row?.approval_status ?? 0);
  const deadline = String(row?.deadline_date || '').slice(0, 10);
  const isDeadlinePassed = Boolean(deadline) && deadline < todayIso;

  // 1. Task response submitted (task_status === 1) & approval pending (approval_status === 0)
  if (taskVal === 1 && appVal === 0) {
    return { mode: 'approve_reject' };
  }

  // 2. Task not submitted (task_status === 0), approval pending (approval_status === 0) & deadline < today
  if (taskVal === 0 && appVal === 0 && isDeadlinePassed) {
    return { mode: 'reassign' };
  }

  // 3. Otherwise locked (already approved/rejected/reassigned, or active before deadline)
  if (appVal === 1) {
    return { mode: 'locked', lockReason: 'Task is approved and locked' };
  }
  if (appVal === 2) {
    return { mode: 'locked', lockReason: 'Task is rejected and locked' };
  }
  if (appVal === 3) {
    return { mode: 'locked', lockReason: 'Task was reassigned / cancelled and locked' };
  }
  return {
    mode: 'locked',
    lockReason: 'Deadline has not passed yet — locked while waiting for field response',
  };
}

function formatClaimTasks(row: any): string {
  const matched: any[] = Array.isArray(row?.matched_tasks) ? row.matched_tasks : [];
  const amountById = new Map<string, string>();
  try {
    const parsed = typeof row?.task_amounts === 'string' ? JSON.parse(row.task_amounts) : row?.task_amounts;
    if (Array.isArray(parsed)) {
      parsed.forEach((item: any) => {
        if (item?.id != null && item?.amount != null) {
          amountById.set(String(item.id), String(item.amount));
        }
      });
    }
  } catch {
    // Ignore malformed task_amounts JSON
  }
  if (matched.length === 0) return DASH;
  return matched
    .map((m: any) => {
      const amt = amountById.get(String(m.id));
      const base = `${m.task_id || m.id} (${m.site_name || m.task || 'Site'})`;
      return amt != null ? `${base} — ₹${amt}` : base;
    })
    .join(', ');
}

export function ViewCreatedTask({
  stateLabel = 'Bihar',
  shortLabel = 'Bihar',
  stateHref = '/state/bihar',
  categoryLabel = 'SRT • Task Assign',
  addRoute = '/main-portal/bihar/srt/task-assign/add',
  apis = BIHAR_MAIN_APIS.SRT_TASK,
}: SrtTaskAssignConfig = {}) {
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

  // Task Approval / Reassign Modal
  const [taskModal, setTaskModal] = useState<any | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<'1' | '2' | '3'>('1');
  const [approvalRemarks, setApprovalRemarks] = useState('');
  const [reassignUserId, setReassignUserId] = useState('');
  const [reassignEmail, setReassignEmail] = useState('');
  const [reassignDate, setReassignDate] = useState(todayIso);
  const [busy, setBusy] = useState(false);

  // Claim Approval Modal
  const [claimModal, setClaimModal] = useState<any | null>(null);
  const [claimDecision, setClaimDecision] = useState<'1' | '2' | '0'>('1');
  const [claimRemarks, setClaimRemarks] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const taskRes = await mainPortalService.fetchRaw(apis.VIEW_CREATED.list!);
      const td = taskRes?.data ?? taskRes ?? {};
      const loadedTasks = Array.isArray(td.tasks) ? td.tasks : [];
      setTasks(loadedTasks);

      const userMap = new Map<string, any>();
      const addUsers = (list: any[]) => {
        list.forEach((u) => {
          if (u && u.id != null) {
            userMap.set(String(u.id), u);
          }
        });
      };

      if (Array.isArray(td.user) && td.user.length > 0) {
        addUsers(td.user);
      }
      loadedTasks.forEach((t: any) => {
        if (t?.user && t.user.id != null && !userMap.has(String(t.user.id))) {
          userMap.set(String(t.user.id), t.user);
        }
        if (t?.assignby && t.assignby.id != null && !userMap.has(String(t.assignby.id))) {
          userMap.set(String(t.assignby.id), t.assignby);
        }
      });
      setUsers(Array.from(userMap.values()));
    } catch (err: any) {
      setErrorMsg(err?.message || `Unable to load ${shortLabel} SRT created tasks.`);
    } finally {
      setLoading(false);
    }
  }, [apis.VIEW_CREATED.list, shortLabel]);

  const loadClaims = useCallback(async () => {
    try {
      const claimRes = await mainPortalService
        .fetchRaw(apis.VIEW_CREATED.actions!.viewClaimApproval as string)
        .catch(() => null);
      const cd = claimRes?.data ?? claimRes ?? {};
      setClaims(Array.isArray(cd.payments) ? cd.payments : []);
    } catch {
      setClaims([]);
    }
  }, [apis.VIEW_CREATED.actions]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (activeTab === 'claims' && claims.length === 0) {
      void loadClaims();
    }
  }, [activeTab, claims.length, loadClaims]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      [t.task_id, t.srtdata?.site_name, t.user?.name, t.assignby?.name, t.task, t.instruction, t.task_remarks, t.approval_remarks]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [tasks, search]);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return claims;
    return claims.filter((c) =>
      [c.id, c.claim_amount, c.remarks, c.approve_remarks, ...(c.matched_tasks || []).map((m: any) => `${m.task_id} ${m.site_name} ${m.task}`)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [claims, search]);

  const taskPagination = usePagination({ data: filteredTasks, initialPageSize: 25 });
  const claimPagination = usePagination({ data: filteredClaims, initialPageSize: 25 });

  const handleTaskApprovalSubmit = async () => {
    if (!taskModal?.id) return;
    const actionState = getCreatedTaskActionState(taskModal, todayIso);
    if (actionState.mode === 'locked') {
      setModalError(actionState.lockReason || 'This task is locked and cannot be modified.');
      return;
    }
    if (actionState.mode === 'reassign') {
      if (!reassignUserId || !reassignDate) {
        setModalError('User and new deadline date are required to reassign a task.');
        return;
      }
      if (reassignDate < todayIso) {
        setModalError('New deadline date must be today or later.');
        return;
      }
    } else if (approvalStatus !== '1' && approvalStatus !== '2') {
      setModalError('Select Approve or Reject decision.');
      return;
    } else if (!approvalRemarks.trim()) {
      setModalError('Remarks are required for approve/reject.');
      return;
    }

    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('id', String(taskModal.id));
      fd.append('approval_status', actionState.mode === 'reassign' ? '3' : String(approvalStatus));
      if (actionState.mode === 'reassign') {
        fd.append('userId', String(reassignUserId));
        fd.append('date', reassignDate);
      } else {
        fd.append('remarks', approvalRemarks.trim());
      }
      const res = await mainPortalService.submitForm(
        apis.VIEW_CREATED.actions!.approvalStatus as string,
        fd,
        'POST'
      );
      setSuccessMsg(res?.message || 'Task Updated Successfully!');
      setTaskModal(null);
      setApprovalRemarks('');
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update task approval status.');
    } finally {
      setBusy(false);
    }
  };

  const handleClaimApprovalSubmit = async () => {
    if (!claimModal?.id) return;
    if (!claimRemarks.trim()) {
      setModalError('Approval remarks are required.');
      return;
    }
    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        apis.VIEW_CREATED.actions!.claimApprovalStatus as string,
        {
          id: claimModal.id,
          status: Number(claimDecision),
          remarks: claimRemarks.trim(),
        },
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

  const handleDownloadClaimPdf = async (claimId: number | string) => {
    setErrorMsg('');
    try {
      await mainPortalService.openPdfInNewTab(
        (apis.VIEW_CREATED.actions!.downloadClaimPdf as (id: string) => string)(String(claimId))
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to download claim PDF.');
    }
  };

  const handleMarkPaid = async (claimId: number) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        apis.VIEW_CREATED.actions!.claimPaymentStatus as string,
        { id: claimId },
        'POST'
      );
      setSuccessMsg(res?.message || 'Payment Completed Successfully!');
      void loadAll();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to mark claim as paid.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ax-page solar-erp-page">
      <style>{`${TABLE_PAGE_CSS}\n${OVERLAY_CSS}`}</style>

      <PageHead
        title={`${shortLabel} View Created SRT Tasks`}
        subtitle="Track tasks created by you, approve/reject/reassign responses & settle SRT task claims."
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: stateLabel, href: stateHref },
          { label: categoryLabel },
          { label: 'View Created Task' },
        ]}
        actions={
          <Link to={addRoute} className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
            + Add SRT Task
          </Link>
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
          sub="Total created tasks"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
          tone="emerald"
          label="Submitted"
          value={tasks.filter((t) => Number(t.task_status) === 1).length}
          sub="Field response submitted"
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
          Created Tasks ({tasks.length})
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
              {activeTab === 'tasks' ? 'Created SRT Tasks' : 'Task Claim Approvals'}
            </h2>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              <SearchInput value={search} onChange={setSearch} placeholder="Search task, site, user..." size="sm" />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          {activeTab === 'tasks' ? (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1350 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Task ID</th>
                  <th className="ax-table__th">Site Name</th>
                  <th className="ax-table__th">Assigned To</th>
                  <th className="ax-table__th">Task</th>
                  <th className="ax-table__th">Instruction</th>
                  <th className="ax-table__th">Assigned Date</th>
                  <th className="ax-table__th">Deadline</th>
                  <th className="ax-table__th">Task Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Task Remarks</th>
                  <th className="ax-table__th">Approval Remarks</th>
                  <th className="ax-table__th">Images</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={14} style={centerCell}>Loading tasks...</td></tr>
                ) : taskPagination.paged.length === 0 ? (
                  <tr><td colSpan={14} style={centerCell}><TableEmptyState title="No Created Tasks" message={`No ${shortLabel} SRT tasks found.`} /></td></tr>
                ) : (
                  taskPagination.paged.map((row, idx) => {
                    const srNo = (taskPagination.curPage - 1) * taskPagination.pageSize + idx + 1;
                    const imgs = [1, 2, 3, 4]
                      .map((n) => row[`image${n}_url`] || row[`image${n}`])
                      .filter(Boolean);
                    const appVal = Number(row.approval_status ?? 0);
                    return (
                      <tr key={row.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>{row.task_id || row.id}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.srtdata?.site_name || DASH}</td>
                        <td className="ax-table__td">{row.user?.name || DASH}</td>
                        <td className="ax-table__td">{row.task || DASH}</td>
                        <td className="ax-table__td">{row.instruction || DASH}</td>
                        <td className="ax-table__td">{fmtDate(row.task_date)}</td>
                        <td className="ax-table__td">{fmtDate(row.deadline_date)}</td>
                        <td className="ax-table__td">
                          {Number(row.task_status) === 1 ? (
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
                        <td className="ax-table__td">{row.task_remarks || DASH}</td>
                        <td className="ax-table__td">{row.approval_remarks || DASH}</td>
                        <td className="ax-table__td">
                          <div style={{ display: 'inline-flex', gap: 4 }}>
                            {imgs.length > 0 ? (
                              imgs.map((img: string, i: number) => (
                                <MediaFileThumbnail
                                  key={i}
                                  url={resolveMainPortalMediaUrl(img) || null}
                                  alt={`Image ${i + 1}`}
                                  onClick={(url, title) => setLightbox({ url, title: title || `Task ${row.task_id} Photo ${i + 1}` })}
                                />
                              ))
                            ) : (
                              DASH
                            )}
                          </div>
                        </td>
                        <td className="ax-table__td" style={{ textAlign: 'center' }}>
                          {(() => {
                            const actionState = getCreatedTaskActionState(row, todayIso);
                            if (actionState.mode === 'approve_reject') {
                              return (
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
                              );
                            }
                            if (actionState.mode === 'reassign') {
                              return (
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
                              );
                            }
                            return <LockedBadgeIcon title={actionState.lockReason || 'Locked'} />;
                          })()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 1260 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Claim ID</th>
                  <th className="ax-table__th">Date</th>
                  <th className="ax-table__th">Amount</th>
                  <th className="ax-table__th">Tasks Covered</th>
                  <th className="ax-table__th">Remarks</th>
                  <th className="ax-table__th">File</th>
                  <th className="ax-table__th">Approval</th>
                  <th className="ax-table__th">Approve Remarks</th>
                  <th className="ax-table__th">Payment</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={11} style={centerCell}>Loading claims...</td></tr>
                ) : claimPagination.paged.length === 0 ? (
                  <tr><td colSpan={11} style={centerCell}><TableEmptyState title="No Claims Found" message="No task claims pending review." /></td></tr>
                ) : (
                  claimPagination.paged.map((c, idx) => {
                    const srNo = (claimPagination.curPage - 1) * claimPagination.pageSize + idx + 1;
                    const docUrl = c.file_url || c.file;
                    return (
                      <tr key={c.id || idx}>
                        <td className="ax-table__td">{srNo}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700, color: '#2559bf' }}>#{c.id}</td>
                        <td className="ax-table__td">{fmtDate(c.date)}</td>
                        <td className="ax-table__td" style={{ fontWeight: 700 }}>₹{c.claim_amount}</td>
                        <td className="ax-table__td">{formatClaimTasks(c)}</td>
                        <td className="ax-table__td">{c.remarks || DASH}</td>
                        <td className="ax-table__td">
                          <MediaFileThumbnail
                            url={docUrl ? resolveMainPortalMediaUrl(docUrl) || null : null}
                            alt="Claim Document"
                            onClick={(url, title) => setLightbox({ url, title: title || `Claim #${c.id}` })}
                          />
                        </td>
                        <td className="ax-table__td">
                          {Number(c.approve_status ?? 0) === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                          ) : Number(c.approve_status ?? 0) === 2 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
                        </td>
                        <td className="ax-table__td">{c.approve_remarks || DASH}</td>
                        <td className="ax-table__td">
                          {Number(c.payment_status ?? 0) === 1 ? (
                            <span className="ax-badge ax-badge--soft ax-badge--success">Paid</span>
                          ) : (
                            <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                          )}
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
                                setClaimDecision(
                                  Number(c.approve_status ?? 0) === 2
                                    ? '2'
                                    : Number(c.approve_status ?? 0) === 1
                                    ? '1'
                                    : '1'
                                );
                                setClaimRemarks(c.approve_remarks || '');
                              }}
                            />
                            {Number(c.payment_status ?? 0) !== 1 && (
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

      {/* Task Approval / Reassign Modal */}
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
        subtitle={
          approvalStatus === '3'
            ? `${taskModal?.srtdata?.site_name || ''} • Deadline passed: ${fmtDate(taskModal?.deadline_date)}`
            : taskModal?.srtdata?.site_name || ''
        }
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
              <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: 12.5 }}>
                Task status is pending (0) and deadline ({fmtDate(taskModal?.deadline_date)}) has passed. Reassigning cancels this task and creates a new one.
              </div>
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
                <input type="date" className="ax-input" value={reassignDate} min={todayIso} onChange={(e) => setReassignDate(e.target.value)} style={{ width: '100%' }} />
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
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
                <textarea rows={3} className="ax-input" value={approvalRemarks} onChange={(e) => setApprovalRemarks(e.target.value)} placeholder="Enter approval or rejection remarks..." style={{ width: '100%' }} />
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Claim Approval Modal */}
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
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Decision</label>
            <select className="ax-input" value={claimDecision} onChange={(e) => setClaimDecision(e.target.value as '1' | '2' | '0')} style={{ width: '100%' }}>
              <option value="1">1 - Approve Claim</option>
              <option value="2">2 - Reject Claim</option>
              <option value="0">0 - Keep Pending</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
            <textarea rows={3} className="ax-input" value={claimRemarks} maxLength={1000} onChange={(e) => setClaimRemarks(e.target.value)} placeholder="Enter claim approval remarks..." style={{ width: '100%' }} />
          </div>
        </div>
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default ViewCreatedTask;
