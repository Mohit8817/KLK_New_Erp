import { useCallback, useEffect, useMemo, useState, useDeferredValue, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PageHead } from '../../../shell/PageHead';
import { TableExportToolbar, type ColumnDef } from '../../../../common/TableExportToolbar';
import { SearchInput } from '../../../../common/search/SearchInput';
import { Pagination } from '../../../../common/pagination/Pagination';
import {
  APPROVAL_APPROVED,
  APPROVAL_REJECTED,
  dleService,
  extractList,
} from '../../dle-services';
import {
  approvalClass,
  normalizeJkSrtRow,
  parseDMY,
  type JkSrtSurveyRow,
} from './jkSrtTypes';

type SortKey =
  | 'siteName'
  | 'department'
  | 'district'
  | 'region'
  | 'capacity'
  | 'surveyDate'
  | 'userName'
  | 'approval';

const DATE_KEYS = ['surveyDate'];

const PAGE_CSS = `
  .ax-jk-srt-page {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  .ax-jk-srt-page .ax-table-wrap {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .jk-kpi-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--ax-space-4);
    margin-bottom: var(--ax-space-5);
  }
  @media (max-width: 900px) {
    .jk-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 520px) {
    .jk-kpi-row { grid-template-columns: 1fr; }
  }
`;

const svg = (children: ReactElement | ReactElement[]) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export default function JKSRTSurveyViewData() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<JkSrtSurveyRow[]>(() => {
    const snap = dleService.peekJkSrtList();
    return snap?.data ? extractList(snap.data).map(normalizeJkSrtRow) : [];
  });
  const [report, setReport] = useState<Record<string, any> | null>(() => {
    const snap = dleService.peekJkSrtReport();
    return snap?.data ? (snap.data?.report ?? snap.data?.data ?? snap.data) : null;
  });

  const [loading, setLoading] = useState(!rows.length);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [districtFilter, setDistrictFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('surveyDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set());

  const [modalRow, setModalRow] = useState<JkSrtSurveyRow | null>(null);
  const [modalType, setModalType] = useState<'approve' | 'reject' | null>(null);
  const [modalRemark, setModalRemark] = useState('');
  const [modalError, setModalError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    if (force || !dleService.peekJkSrtList()) setLoading(true);
    setError(null);
    try {
      const [listRes, repRes] = await Promise.all([
        dleService.getJkSrtList(signal, { force }),
        dleService.getJkSrtReport(signal, { force }).catch(() => null),
      ]);
      setRows(extractList(listRes).map(normalizeJkSrtRow));
      if (repRes) {
        setReport(repRes?.report ?? repRes?.data ?? repRes);
      }
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === 'AbortError') return;
      setError(e instanceof Error ? e.message : 'Failed to load J&K SRT surveys.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const totals = useMemo(() => {
    const pendingCount = rows.filter((r) => r.approval === 'Pending').length;
    const approvedCount = rows.filter((r) => r.approval === 'Approved').length;
    const rejectedCount = rows.filter((r) => r.approval === 'Rejected').length;
    return {
      total: Number(report?.total ?? report?.total_surveys ?? rows.length),
      pending: Number(report?.pending ?? report?.pending_surveys ?? pendingCount),
      approved: Number(report?.approved ?? report?.approved_surveys ?? approvedCount),
      rejected: Number(report?.rejected ?? report?.rejected_surveys ?? rejectedCount),
    };
  }, [report, rows]);

  const districts = useMemo(
    () => Array.from(new Set(rows.map((r) => r.district).filter(Boolean))).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (districtFilter && r.district !== districtFilter) return false;
      if (statusFilter && r.approval !== statusFilter) return false;
      if (!q) return true;
      return [
        r.id,
        r.siteId,
        r.siteName,
        r.department,
        r.district,
        r.region,
        r.userName,
        r.approval,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return [...list].sort((a, b) => {
      const av = String(a[sortKey] ?? '');
      const bv = String(b[sortKey] ?? '');
      const cmp = DATE_KEYS.includes(sortKey)
        ? parseDMY(av) - parseDMY(bv)
        : av.localeCompare(bv, undefined, { numeric: true, sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, deferredSearch, districtFilter, statusFilter, sortKey, sortDir]);

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, districtFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(k);
      setSortDir('asc');
    }
  };

  const openModal = (row: JkSrtSurveyRow, type: 'approve' | 'reject') => {
    setModalRow(row);
    setModalType(type);
    setModalRemark('');
    setModalError('');
  };

  const closeModal = () => {
    setModalRow(null);
    setModalType(null);
    setModalRemark('');
    setModalError('');
  };

  const submitApproval = async () => {
    if (!modalRow || !modalType) return;
    if (modalType === 'reject' && !modalRemark.trim()) {
      setModalError('Remarks are required when rejecting a survey.');
      return;
    }
    setBusyId(modalRow.id);
    setModalError('');
    try {
      await dleService.updateJkSrtApproval(
        {
          id: modalRow.id,
          approval_status: modalType === 'approve' ? APPROVAL_APPROVED : APPROVAL_REJECTED,
          remarks: modalRemark.trim(),
        },
        { method: 'POST', useIdPath: false }
      );
      closeModal();
      await load(undefined, true);
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Approval update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const columns: ColumnDef[] = [
    { key: 'siteName', label: 'Site / Building', visible: !hiddenCols.has('siteName') },
    { key: 'department', label: 'Department', visible: !hiddenCols.has('department') },
    { key: 'district', label: 'District', visible: !hiddenCols.has('district') },
    { key: 'region', label: 'Region', visible: !hiddenCols.has('region') },
    { key: 'capacity', label: 'Capacity', visible: !hiddenCols.has('capacity') },
    { key: 'surveyDate', label: 'Survey Date', visible: !hiddenCols.has('surveyDate') },
    { key: 'userName', label: 'DLE', visible: !hiddenCols.has('userName') },
    { key: 'photoCount', label: 'Photos', visible: !hiddenCols.has('photoCount') },
    { key: 'approval', label: 'Status', visible: !hiddenCols.has('approval') },
  ];

  const isVisible = (k: string) => !hiddenCols.has(k);

  return (
    <div className="ax-jk-srt-page">
      <style>{PAGE_CSS}</style>
      <PageHead
        title="J&K SRT Surveys"
        subtitle="All Jammu & Kashmir Solar Rooftop surveys submitted through the DLE portal."
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Survey' },
          { label: 'View Surveys' },
        ]}
        actions={
          <div className="ax-cluster">
            <button
              type="button"
              className="ax-btn ax-btn--outline ax-btn--sm"
              onClick={() => navigate('/dle/jk/srt/assignments')}
            >
              Assign Sites
            </button>
            <button
              type="button"
              className="ax-btn ax-btn--primary ax-btn--sm"
              onClick={() => navigate('/dle/jk/srt/create-survey')}
            >
              + New SRT Survey
            </button>
          </div>
        }
      />

      {error && (
        <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-4)' }}>
          {error}
        </div>
      )}

      {/* Report KPI Cards */}
      <div className="jk-kpi-row">
        <div className="ax-card" style={{ padding: 'var(--ax-space-4)' }}>
          <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-text-subtle)', fontWeight: 600 }}>
            TOTAL SURVEYS
          </div>
          <div style={{ fontSize: 'var(--ax-text-2xl)', fontWeight: 700, marginTop: 4 }}>
            {totals.total}
          </div>
        </div>
        <div className="ax-card" style={{ padding: 'var(--ax-space-4)' }}>
          <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-warning-600, #d97706)', fontWeight: 600 }}>
            PENDING
          </div>
          <div style={{ fontSize: 'var(--ax-text-2xl)', fontWeight: 700, marginTop: 4 }}>
            {totals.pending}
          </div>
        </div>
        <div className="ax-card" style={{ padding: 'var(--ax-space-4)' }}>
          <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-success-600, #16a34a)', fontWeight: 600 }}>
            APPROVED
          </div>
          <div style={{ fontSize: 'var(--ax-text-2xl)', fontWeight: 700, marginTop: 4 }}>
            {totals.approved}
          </div>
        </div>
        <div className="ax-card" style={{ padding: 'var(--ax-space-4)' }}>
          <div style={{ fontSize: 'var(--ax-text-xs)', color: 'var(--ax-danger-600, #dc2626)', fontWeight: 600 }}>
            REJECTED
          </div>
          <div style={{ fontSize: 'var(--ax-text-2xl)', fontWeight: 700, marginTop: 4 }}>
            {totals.rejected}
          </div>
        </div>
      </div>

      <div className="ax-card">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">SRT Survey Records ({filtered.length})</h2>
          </div>
          <div className="ax-card__actions">
            <select
              className="ax-select ax-select--sm"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              style={{ maxWidth: 160 }}
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              className="ax-select ax-select--sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ maxWidth: 140 }}
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <SearchInput value={search} onChange={setSearch} placeholder="Search surveys..." />
            <button
              type="button"
              className="ax-btn ax-btn--ghost ax-btn--sm"
              onClick={() => load(undefined, true)}
              disabled={loading}
              title="Refresh"
            >
              Refresh
            </button>
            <TableExportToolbar
              columns={columns}
              onToggleColumn={(key) =>
                setHiddenCols((prev) => {
                  const next = new Set(prev);
                  if (next.has(key)) next.delete(key);
                  else next.add(key);
                  return next;
                })
              }
            />
          </div>
        </div>

        <div className="ax-card__body" style={{ padding: 0 }}>
          <div className="ax-table-wrap">
            <table className="ax-table">
              <thead>
                <tr>
                  <th>#</th>
                  {isVisible('siteName') && (
                    <th onClick={() => toggleSort('siteName')} style={{ cursor: 'pointer' }}>
                      Site / Building
                    </th>
                  )}
                  {isVisible('department') && (
                    <th onClick={() => toggleSort('department')} style={{ cursor: 'pointer' }}>
                      Department
                    </th>
                  )}
                  {isVisible('district') && (
                    <th onClick={() => toggleSort('district')} style={{ cursor: 'pointer' }}>
                      District
                    </th>
                  )}
                  {isVisible('region') && (
                    <th onClick={() => toggleSort('region')} style={{ cursor: 'pointer' }}>
                      Region
                    </th>
                  )}
                  {isVisible('capacity') && (
                    <th onClick={() => toggleSort('capacity')} style={{ cursor: 'pointer' }}>
                      Capacity
                    </th>
                  )}
                  {isVisible('surveyDate') && (
                    <th onClick={() => toggleSort('surveyDate')} style={{ cursor: 'pointer' }}>
                      Survey Date
                    </th>
                  )}
                  {isVisible('userName') && (
                    <th onClick={() => toggleSort('userName')} style={{ cursor: 'pointer' }}>
                      DLE
                    </th>
                  )}
                  {isVisible('photoCount') && <th>Photos</th>}
                  {isVisible('approval') && (
                    <th onClick={() => toggleSort('approval')} style={{ cursor: 'pointer' }}>
                      Status
                    </th>
                  )}
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && !pageRows.length ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: 'var(--ax-space-6)' }}>
                      Loading J&K SRT surveys...
                    </td>
                  </tr>
                ) : !pageRows.length ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: 'center', padding: 'var(--ax-space-6)' }}>
                      No J&K SRT surveys found.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((r, i) => (
                    <tr key={r.id || i}>
                      <td>{(safePage - 1) * pageSize + i + 1}</td>
                      {isVisible('siteName') && (
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.siteName || '—'}</div>
                          {r.siteId && (
                            <div style={{ fontSize: 'var(--ax-text-2xs)', color: 'var(--ax-text-subtle)', fontFamily: 'var(--ax-font-mono)' }}>
                              {r.siteId}
                            </div>
                          )}
                        </td>
                      )}
                      {isVisible('department') && <td>{r.department || '—'}</td>}
                      {isVisible('district') && <td>{r.district || '—'}</td>}
                      {isVisible('region') && <td>{r.region || '—'}</td>}
                      {isVisible('capacity') && <td>{r.capacity || '—'}</td>}
                      {isVisible('surveyDate') && <td>{r.surveyDate || '—'}</td>}
                      {isVisible('userName') && <td>{r.userName || '—'}</td>}
                      {isVisible('photoCount') && <td>{r.photoCount}</td>}
                      {isVisible('approval') && (
                        <td>
                          <span className={`ax-badge ${approvalClass(r.approval)}`}>{r.approval}</span>
                        </td>
                      )}
                      <td style={{ textAlign: 'right' }}>
                        <div className="ax-cluster" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="ax-btn ax-btn--ghost ax-btn--xs"
                            title="View Details"
                            onClick={() =>
                              navigate(`/dle/jk/srt/view-survey/${r.id}`, { state: { row: r.raw } })
                            }
                          >
                            {svg(
                              <>
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="ax-btn ax-btn--ghost ax-btn--xs"
                            title="Download Photos ZIP"
                            onClick={() => dleService.downloadJkSrtImagesZip(r.id)}
                          >
                            ZIP
                          </button>
                          {r.approval !== 'Approved' && (
                            <button
                              type="button"
                              className="ax-btn ax-btn--success ax-btn--xs"
                              disabled={busyId === r.id}
                              onClick={() => openModal(r, 'approve')}
                            >
                              Approve
                            </button>
                          )}
                          {r.approval !== 'Rejected' && (
                            <button
                              type="button"
                              className="ax-btn ax-btn--danger ax-btn--xs"
                              disabled={busyId === r.id}
                              onClick={() => openModal(r, 'reject')}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ax-card__footer">
          <Pagination
            page={safePage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
          />
        </div>
      </div>

      {modalRow &&
        modalType &&
        createPortal(
          <div className="ax-modal-backdrop" role="dialog" aria-modal="true">
            <div className="ax-modal" style={{ maxWidth: 460 }}>
              <div className="ax-modal__header">
                <h3 className="ax-modal__title">
                  {modalType === 'approve' ? 'Approve J&K SRT Survey' : 'Reject J&K SRT Survey'}
                </h3>
                <button type="button" className="ax-btn ax-btn--ghost ax-btn--xs" onClick={closeModal}>
                  ✕
                </button>
              </div>
              <div className="ax-modal__body">
                <p style={{ marginBottom: 'var(--ax-space-3)', fontSize: 'var(--ax-text-sm)' }}>
                  Site: <strong>{modalRow.siteName || modalRow.id}</strong>
                </p>
                {modalError && (
                  <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-3)' }}>
                    {modalError}
                  </div>
                )}
                <label className="ax-label" htmlFor="jk-srt-modal-remark">
                  Remarks {modalType === 'reject' ? '*' : '(Optional)'}
                </label>
                <textarea
                  id="jk-srt-modal-remark"
                  className="ax-textarea"
                  rows={3}
                  placeholder={modalType === 'reject' ? 'Enter rejection reason...' : 'Optional approval remarks...'}
                  value={modalRemark}
                  onChange={(e) => setModalRemark(e.target.value)}
                />
              </div>
              <div className="ax-modal__footer">
                <button type="button" className="ax-btn ax-btn--outline" onClick={closeModal}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={`ax-btn ${modalType === 'approve' ? 'ax-btn--success' : 'ax-btn--danger'}`}
                  disabled={busyId === modalRow.id}
                  onClick={submitApproval}
                >
                  {busyId === modalRow.id
                    ? 'Updating...'
                    : modalType === 'approve'
                    ? 'Confirm Approve'
                    : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
