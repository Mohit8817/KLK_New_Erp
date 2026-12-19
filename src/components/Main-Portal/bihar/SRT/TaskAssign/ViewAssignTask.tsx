import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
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
  UploadDropzone,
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

function formatClaimTasks(row: any): string {
  const matched: any[] = Array.isArray(row?.matched_tasks) ? row.matched_tasks : [];
  let amountById = new Map<string, string>();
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

export function ViewAssignTask({
  stateLabel = 'Bihar',
  shortLabel = 'Bihar',
  stateHref = '/state/bihar',
  categoryLabel = 'SRT • Task Assign',
  apis = BIHAR_MAIN_APIS.SRT_TASK,
}: SrtTaskAssignConfig = {}) {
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

  // Task Status Update Modal
  const [respTask, setRespTask] = useState<any | null>(null);
  const [taskStatus, setTaskStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [respImages, setRespImages] = useState<(File | null)[]>([null, null, null, null]);
  const [respPreviews, setRespPreviews] = useState<(string | undefined)[]>([undefined, undefined, undefined, undefined]);
  const [busy, setBusy] = useState(false);

  // Add Payment (Claim) Modal
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimRows, setClaimRows] = useState<Array<{ taskId: string; amount: string }>>([{ taskId: '', amount: '' }]);
  const [claimRemarks, setClaimRemarks] = useState('');
  const [claimFile, setClaimFile] = useState<File | null>(null);
  const [claimFilePreview, setClaimFilePreview] = useState<string | undefined>(undefined);

  // Claim Approval Modal (from View Task Claim)
  const [approveClaimRow, setApproveClaimRow] = useState<any | null>(null);
  const [approveDecision, setApproveDecision] = useState<'1' | '2' | '0'>('1');
  const [approveRemarks, setApproveRemarks] = useState('');

  const pickRespImage = (idx: number, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setModalError(`Image${idx + 1} exceeds 5 MB limit.`);
      return;
    }
    setModalError('');
    setRespImages((prev) => prev.map((x, i) => (i === idx ? file : x)));
    setRespPreviews((prev) =>
      prev.map((u, i) => {
        if (i !== idx) return u;
        if (u?.startsWith('blob:')) URL.revokeObjectURL(u);
        return file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
      })
    );
  };

  const clearRespImage = (idx: number) => {
    setRespImages((prev) => prev.map((x, i) => (i === idx ? null : x)));
    setRespPreviews((prev) =>
      prev.map((u, i) => {
        if (i !== idx) return u;
        if (u?.startsWith('blob:')) URL.revokeObjectURL(u);
        return undefined;
      })
    );
  };

  const pickClaimFile = (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setModalError('Invoice file exceeds maximum size of 10 MB.');
      return;
    }
    setModalError('');
    setClaimFile(file);
    setClaimFilePreview((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
    });
  };

  const clearClaimFile = () => {
    setClaimFile(null);
    setClaimFilePreview((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return undefined;
    });
  };

  const openAddPaymentModal = () => {
    setModalError('');
    setClaimRows([{ taskId: '', amount: '' }]);
    setClaimRemarks('');
    clearClaimFile();
    setClaimModalOpen(true);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const assignRes = await mainPortalService.fetchRaw(apis.VIEW_ASSIGN.list!);
      const ad = assignRes?.data ?? assignRes ?? {};
      setTasks(Array.isArray(ad.tasks) ? ad.tasks : []);
    } catch (err: any) {
      setErrorMsg(err?.message || `Unable to load assigned ${shortLabel} SRT tasks.`);
    } finally {
      setLoading(false);
    }
  }, [apis.VIEW_ASSIGN.list, shortLabel]);

  const loadClaims = useCallback(async () => {
    try {
      const claimRes = await mainPortalService
        .fetchRaw(apis.VIEW_ASSIGN.actions!.viewClaim as string)
        .catch(() => null);
      const cd = claimRes?.data ?? claimRes ?? {};
      setClaimableTasks(Array.isArray(cd.tasks) ? cd.tasks : []);
      setPayments(Array.isArray(cd.payments) ? cd.payments : []);
    } catch {
      // Keep empty claims if unavailable
    }
  }, [apis.VIEW_ASSIGN.actions]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if ((activeTab === 'claims' || claimModalOpen) && payments.length === 0 && claimableTasks.length === 0) {
      void loadClaims();
    }
  }, [activeTab, claimModalOpen, claimableTasks.length, loadClaims, payments.length]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      [
        t.task_id,
        t.srtdata?.volume,
        t.srtdata?.dept_name,
        t.srtdata?.district,
        t.srtdata?.site_name,
        t.srtdata?.location,
        t.srtdata?.sanction_load,
        t.assignby?.name,
        t.user?.name,
        t.task,
        t.instruction,
        t.task_remarks,
        t.approval_remarks,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [tasks, search]);

  const taskPagination = usePagination({ data: filteredTasks, initialPageSize: 25 });

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      [
        p.id,
        p.claim_amount,
        p.remarks,
        p.approve_remarks,
        ...(p.matched_tasks || []).map((m: any) => `${m.task_id} ${m.site_name} ${m.task}`),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [payments, search]);

  const claimPagination = usePagination({ data: filteredClaims, initialPageSize: 25 });

  const handleDownloadClaimPdf = async (claimId: number | string) => {
    setErrorMsg('');
    try {
      await mainPortalService.openPdfInNewTab(
        (apis.VIEW_ASSIGN.actions!.downloadClaimPdf as (id: string) => string)(String(claimId))
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to download claim PDF.');
    }
  };

  const handleSubmitResponse = async (e: FormEvent) => {
    e.preventDefault();
    if (!respTask?.id) return;
    const rowDeadline = String(respTask.deadline_date || '').slice(0, 10);
    if (
      Number(respTask.task_status ?? 0) !== 0 ||
      Number(respTask.approval_status ?? 0) === 1 ||
      !rowDeadline ||
      rowDeadline < todayIso
    ) {
      setErrorMsg('This task is locked (either already submitted, approved, or deadline has expired).');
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
    if (respImages.some((f) => !f)) {
      setModalError('All 4 response images (Image 1 to Image 4) are required.');
      return;
    }
    const oversizedIdx = respImages.findIndex((f) => f && f.size > 5 * 1024 * 1024);
    if (oversizedIdx !== -1) {
      setModalError(`Image ${oversizedIdx + 1} exceeds maximum size of 5 MB.`);
      return;
    }

    const fd = new FormData();
    fd.append('id', String(respTask.id));
    fd.append('task_status', taskStatus);
    fd.append('remarks', remarks.trim());
    if (respTask.srtdata?.site_name) fd.append('site_name', String(respTask.srtdata.site_name));
    respImages.forEach((f, idx) => {
      if (f) fd.append(`image${idx + 1}`, f);
    });

    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        apis.VIEW_ASSIGN.actions!.statusStore as string,
        fd,
        'POST'
      );
      setSuccessMsg(res?.message || 'Task Response Submitted!');
      setRespTask(null);
      setRemarks('');
      setRespImages([null, null, null, null]);
      void loadAll();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to submit task response.');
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
      setModalError('Invoice file exceeds maximum size of 10 MB.');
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
      const res = await mainPortalService.submitForm(
        apis.VIEW_ASSIGN.actions!.claimStore as string,
        fd,
        'POST'
      );
      setSuccessMsg(res?.message || 'Payment Raised Successfully!');
      setClaimModalOpen(false);
      setClaimRows([{ taskId: '', amount: '' }]);
      setClaimRemarks('');
      clearClaimFile();
      void loadClaims();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to raise task claim.');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveClaim = async (e: FormEvent) => {
    e.preventDefault();
    if (!approveClaimRow) return;
    setBusy(true);
    setModalError('');
    setErrorMsg('');
    try {
      const res = await mainPortalService.submitForm(
        apis.VIEW_ASSIGN.actions!.claimApprovals as string,
        {
          id: approveClaimRow.id,
          claim_id: approveClaimRow.id,
          approve_status: approveDecision,
          status: approveDecision,
          approve_remarks: approveRemarks.trim(),
          remarks: approveRemarks.trim(),
        },
        'POST'
      );
      setSuccessMsg(res?.message || 'Claim approval updated successfully.');
      setApproveClaimRow(null);
      setApproveRemarks('');
      void loadClaims();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to update claim approval.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ax-page solar-erp-page">
      <style>{`${TABLE_PAGE_CSS}\n${OVERLAY_CSS}`}</style>

      <PageHead
        title={activeTab === 'tasks' ? `${shortLabel} View Assigned SRT Tasks` : `${shortLabel} View SRT Task Claim`}
        subtitle={
          activeTab === 'tasks'
            ? 'View SRT tasks assigned to you, update task status with 4 photos & manage task claims.'
            : 'View raised SRT task claims, approval status, payment status & raise new payment claims.'
        }
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: stateLabel, href: stateHref },
          { label: categoryLabel },
          { label: activeTab === 'tasks' ? 'View Assign Task' : 'Task Claim' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            {activeTab === 'tasks' ? (
              <button
                type="button"
                className="ax-btn ax-btn--primary ax-btn--sm"
                onClick={() => setActiveTab('claims')}
              >
                Task Claim ({payments.length})
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="ax-btn ax-btn--secondary ax-btn--sm"
                  onClick={() => setActiveTab('tasks')}
                >
                  View Task
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  onClick={openAddPaymentModal}
                >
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
          label="Submitted"
          value={tasks.filter((t) => Number(t.task_status) === 1).length}
          sub="Response uploaded"
        />
        <KpiCard
          icon={<svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
          tone="amber"
          label="Pending"
          value={tasks.filter((t) => Number(t.task_status) !== 1).length}
          sub="Awaiting response"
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
          label="My Claims"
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
          View Assign Task ({tasks.length})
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
              {activeTab === 'tasks' ? 'View Assign Task' : 'View Task Claim'}
            </h2>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={actionsRowStyle}>
              {activeTab === 'claims' && (
                <button
                  type="button"
                  className="ax-btn ax-btn--primary ax-btn--sm"
                  onClick={openAddPaymentModal}
                >
                  + Add Payment
                </button>
              )}
              <SearchInput value={search} onChange={setSearch} placeholder="Search task, site, district..." size="sm" />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap">
          {activeTab === 'tasks' ? (
            <table className="ax-table ax-table--hover ula-table--wide" style={{ whiteSpace: 'nowrap', minWidth: 2100 }}>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th">Sr. No.</th>
                  <th className="ax-table__th">Task ID</th>
                  <th className="ax-table__th">Task Status</th>
                  <th className="ax-table__th">Approval Status</th>
                  <th className="ax-table__th">Created Date</th>
                  <th className="ax-table__th">Deadline Date</th>
                  <th className="ax-table__th">Task Assign By</th>
                  <th className="ax-table__th">Volume</th>
                  <th className="ax-table__th">Department</th>
                  <th className="ax-table__th">District Name</th>
                  <th className="ax-table__th">Site Name</th>
                  <th className="ax-table__th">Location</th>
                  <th className="ax-table__th">Capacity</th>
                  <th className="ax-table__th">Task</th>
                  <th className="ax-table__th">Instruction</th>
                  <th className="ax-table__th">Task Remarks</th>
                  <th className="ax-table__th">Image 1</th>
                  <th className="ax-table__th">Image 2</th>
                  <th className="ax-table__th">Image 3</th>
                  <th className="ax-table__th">Image 4</th>
                  <th className="ax-table__th">Approval Remark</th>
                  <th className="ax-table__th" style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={22} style={centerCell}>Loading assigned tasks...</td></tr>
                ) : taskPagination.paged.length === 0 ? (
                  <tr><td colSpan={22} style={centerCell}><TableEmptyState title="No Assigned Tasks" message={`No ${shortLabel} SRT tasks assigned to you.`} /></td></tr>
                ) : (
                  taskPagination.paged.map((row, idx) => {
                    const srNo = (taskPagination.curPage - 1) * taskPagination.pageSize + idx + 1;
                    const taskVal = Number(row.task_status ?? 0);
                    const appVal = Number(row.approval_status ?? 0);
                    const deadline = String(row.deadline_date || '').slice(0, 10);
                    const canUpdateStatus = taskVal === 0 && appVal === 0 && Boolean(deadline) && deadline >= todayIso;
                    const lockReason =
                      appVal === 1
                        ? 'Approved & locked'
                        : appVal === 2
                        ? 'Rejected & locked'
                        : appVal === 3
                        ? 'Reassigned / cancelled & locked'
                        : taskVal !== 0
                        ? 'Task response already submitted'
                        : 'Deadline expired — task status update locked';

                    const renderImgCell = (n: number) => {
                      const rawImg = row[`image${n}_url`] || row[`image${n}`];
                      const url = rawImg ? resolveMainPortalMediaUrl(rawImg) || null : null;
                      return (
                        <td key={`img-${n}`} className="ax-table__td" style={{ textAlign: 'center' }}>
                          {url ? (
                            <MediaFileThumbnail
                              url={url}
                              alt={`Image ${n}`}
                              onClick={(u, title) => setLightbox({ url: u, title: title || `Task ${row.task_id} Image ${n}` })}
                            />
                          ) : (
                            DASH
                          )}
                        </td>
                      );
                    };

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
                        <td className="ax-table__td">{fmtDate(row.task_date || row.created_at)}</td>
                        <td className="ax-table__td">{fmtDate(row.deadline_date)}</td>
                        <td className="ax-table__td">{row.assignby?.name || DASH}</td>
                        <td className="ax-table__td">{row.srtdata?.volume || DASH}</td>
                        <td className="ax-table__td">{row.srtdata?.dept_name || DASH}</td>
                        <td className="ax-table__td">{row.srtdata?.district || DASH}</td>
                        <td className="ax-table__td" style={{ fontWeight: 600 }}>{row.srtdata?.site_name || DASH}</td>
                        <td className="ax-table__td">{row.srtdata?.location || DASH}</td>
                        <td className="ax-table__td">{row.srtdata?.sanction_load || row.srtdata?.plant_sc || DASH}</td>
                        <td className="ax-table__td">{row.task || DASH}</td>
                        <td className="ax-table__td">{row.instruction || DASH}</td>
                        <td className="ax-table__td">{row.task_remarks || DASH}</td>
                        {renderImgCell(1)}
                        {renderImgCell(2)}
                        {renderImgCell(3)}
                        {renderImgCell(4)}
                        <td className="ax-table__td">{row.approval_remarks || DASH}</td>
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
                                setRespImages([null, null, null, null]);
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
                  <tr><td colSpan={11} style={centerCell}>Loading claim history...</td></tr>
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
                      <td className="ax-table__td">{fmtDate(p.date)}</td>
                      <td className="ax-table__td">{formatClaimTasks(p)}</td>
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
                        {claimVal === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info">Raised</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">
                        {approveVal === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Approved</span>
                        ) : approveVal === 2 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--danger">Rejected</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td">{p.approve_remarks || DASH}</td>
                      <td className="ax-table__td">
                        {payVal === 1 ? (
                          <span className="ax-badge ax-badge--soft ax-badge--success">Paid</span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--warning">Pending</span>
                        )}
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.approve}
                            tone="success"
                            title="Approve / Reject Claim"
                            onClick={() => {
                              setModalError('');
                              setApproveDecision(String(p.approve_status ?? '1') as '1' | '2' | '0');
                              setApproveRemarks(p.approve_remarks || '');
                              setApproveClaimRow(p);
                            }}
                          />
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.pdf}
                            tone="info"
                            title="Download Claim PDF"
                            onClick={() => void handleDownloadClaimPdf(p.id)}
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

      {/* Task Status Update Modal */}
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
            <button type="submit" form="Bihar-task-resp-form" className="ax-btn ax-btn--primary" disabled={busy}>
              {busy ? 'Submitting...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="Bihar-task-resp-form" key={respTask?.id || 'none'} onSubmit={handleSubmitResponse} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              <div>{modalError}</div>
              {modalError.toLowerCase().includes('reporting head') && (
                <div style={{ marginTop: 4, fontWeight: 500, color: '#7f1d1d' }}>
                  Current logged-in user ke profile me <strong>Reporting Head</strong> set nahi hai.{' '}
                  <Link to="/settings" onClick={() => setClaimModalOpen(false)} style={{ color: '#2559bf', fontWeight: 700, textDecoration: 'underline' }}>
                    Settings → View Employee
                  </Link>{' '}
                  me jakar apna Reporting Head assign karein.
                </div>
              )}
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Site Name</label>
            <input
              type="text"
              className="ax-input"
              readOnly
              value={respTask?.srtdata?.site_name || ''}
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx}>
                <UploadDropzone
                  label={`Image ${idx + 1} *`}
                  name={`image${idx + 1}`}
                  required
                  accept=".jpg,.jpeg,.png,.pdf,.webp"
                  helperText="JPG, PNG, WEBP or PDF (Max 5 MB)"
                  file={respImages[idx]}
                  previewUrl={respPreviews[idx]}
                  onFileSelect={(f) => pickRespImage(idx, f)}
                  onClear={() => clearRespImage(idx)}
                />
              </div>
            ))}
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
            <textarea rows={3} className="ax-input" required maxLength={2000} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Enter remarks..." style={{ width: '100%' }} />
          </div>
        </form>
      </Modal>

      {/* Add Payment Modal */}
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
            <button type="submit" form="Bihar-raise-claim-form" className="ax-btn ax-btn--primary" disabled={busy || claimableTasks.length === 0}>
              {busy ? 'Submitting...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="Bihar-raise-claim-form" key={claimModalOpen ? 'open' : 'closed'} onSubmit={handleRaiseClaim} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              <div>{modalError}</div>
              {modalError.toLowerCase().includes('reporting head') && (
                <div style={{ marginTop: 4, fontWeight: 500, color: '#7f1d1d' }}>
                  Current logged-in user ke profile me <strong>Reporting Head</strong> set nahi hai.{' '}
                  <Link to="/settings" onClick={() => setClaimModalOpen(false)} style={{ color: '#2559bf', fontWeight: 700, textDecoration: 'underline' }}>
                    Settings → View Employee
                  </Link>{' '}
                  me jakar apna Reporting Head assign karein.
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
            <UploadDropzone
              label="Invoice *"
              name="file"
              required
              accept=".jpg,.jpeg,.png,.pdf,.webp"
              helperText="JPG, PNG, WEBP or PDF (Max 10 MB)"
              file={claimFile}
              previewUrl={claimFilePreview}
              onFileSelect={pickClaimFile}
              onClear={clearClaimFile}
            />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Remarks *</label>
            <textarea rows={2} className="ax-input" required maxLength={2000} value={claimRemarks} onChange={(e) => setClaimRemarks(e.target.value)} placeholder="Enter remarks..." style={{ width: '100%' }} />
          </div>
        </form>
      </Modal>

      {/* Claim Approval Modal */}
      <Modal
        open={Boolean(approveClaimRow)}
        onClose={() => {
          setApproveClaimRow(null);
          setModalError('');
        }}
        title="Claim Approval"
        subtitle={approveClaimRow ? `Claim #${approveClaimRow.id} — ₹${approveClaimRow.claim_amount}` : undefined}
        footer={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--secondary"
              onClick={() => {
                setApproveClaimRow(null);
                setModalError('');
              }}
            >
              Cancel
            </button>
            <button type="submit" form="bihar-srt-claim-approve-form" className="ax-btn ax-btn--primary" disabled={busy}>
              {busy ? 'Saving...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="bihar-srt-claim-approve-form" onSubmit={handleApproveClaim} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {modalError && (
            <div style={{ padding: '8px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: 12.5, fontWeight: 600 }}>
              {modalError}
            </div>
          )}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Approval Status *</label>
            <select
              className="ax-input"
              required
              value={approveDecision}
              onChange={(e) => setApproveDecision(e.target.value as '1' | '2' | '0')}
              style={{ width: '100%' }}
            >
              <option value="1">Approve</option>
              <option value="2">Reject</option>
              <option value="0">Pending</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Approval Remarks</label>
            <textarea
              rows={3}
              className="ax-input"
              maxLength={1000}
              value={approveRemarks}
              onChange={(e) => setApproveRemarks(e.target.value)}
              placeholder="Enter claim approval remarks..."
              style={{ width: '100%' }}
            />
          </div>
        </form>
      </Modal>

      <MediaLightbox url={lightbox?.url || null} title={lightbox?.title} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default ViewAssignTask;
