import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import { SearchInput, Pagination, TableEmptyState } from '../../../../../common';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import { OVERLAY_CSS, StatusFeedbackBanners, UploadDropzone } from '../../../shared/mainPortalUi';

const DASH = '—';
const txt = (v: unknown) => (v === null || v === undefined || String(v).trim() === '' ? DASH : String(v).trim());

interface PendingVisit {
  visit_number: number;
  amc_year: number;
  due_date: string;
  due_year?: number;
}

export function AmcDocuments() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<any[]>([]);
  const [doneMap, setDoneMap] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [generating, setGenerating] = useState(false);

  const [markModalRow, setMarkModalRow] = useState<any | null>(null);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [pendingError, setPendingError] = useState('');
  const [pendingVisits, setPendingVisits] = useState<PendingVisit[]>([]);
  const [selectedYear, setSelectedYear] = useState('all');
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [visitNumber, setVisitNumber] = useState('');
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [doc1, setDoc1] = useState<File | null>(null);
  const [doc2, setDoc2] = useState<File | null>(null);
  const [marking, setMarking] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await mainPortalService.fetchRaw(BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcDocumentList);
      const data = res?.data ?? res ?? {};
      const list = Array.isArray(data?.srts) ? data.srts : Array.isArray(data) ? data : [];
      const doneRaw = data?.done && !Array.isArray(data.done) && typeof data.done === 'object' ? data.done : {};
      const normalizedDone: Record<string, number> = {};
      Object.entries(doneRaw).forEach(([k, v]) => {
        normalizedDone[String(k)] = Number(v || 0);
      });
      setRows(list);
      setDoneMap(normalizedDone);
    } catch (err: any) {
      setError(err?.message || 'Failed to load Bihar SRT AMC sites.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (!q) return true;
      return [r.unique_id, r.id, r.district, r.dept_name, r.site_name, r.wo_no, r.plant_sc]
        .some((v) => String(v ?? '').toLowerCase().includes(q));
    });
  }, [rows, search]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const handleGenerateSchedule = async () => {
    setGenerating(true);
    setError('');
    setSuccess('');
    try {
      const res = await mainPortalService.submitForm(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcGenerate,
        {},
        'POST'
      );
      setSuccess(res?.message || 'AMC schedule generated successfully.');
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to generate AMC schedule.');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenMarkDone = async (row: any) => {
    setError('');
    setSuccess('');
    setPendingError('');
    setPendingVisits([]);
    setSelectedYear('all');
    setUpcomingCount(0);
    setVisitNumber('');
    setVisitDate(new Date().toISOString().slice(0, 10));
    setDoc1(null);
    setDoc2(null);
    setMarkModalRow(row);
    setPendingLoading(true);
    try {
      const res = await mainPortalService.fetchRaw(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcPending(String(row.id))
      );
      const data = res?.data ?? res ?? {};
      const list: PendingVisit[] = Array.isArray(data?.pending) ? data.pending : [];
      setPendingVisits(list);
      setUpcomingCount(Number(data?.upcoming ?? 0));
      if (list.length > 0) {
        const years = Array.from(
          new Set(list.map((v) => String(v.due_year ?? '')).filter(Boolean))
        ).sort((a, b) => Number(b) - Number(a));
        const defaultYr = years[0] || 'all';
        setSelectedYear(defaultYr);
        const firstInYear = defaultYr === 'all' ? list[0] : list.find((v) => String(v.due_year ?? '') === defaultYr) || list[0];
        setVisitNumber(String(firstInYear.visit_number));
      }
    } catch (err: any) {
      setPendingError(err?.message || 'Unable to load pending AMC visits for this site.');
    } finally {
      setPendingLoading(false);
    }
  };

  const availableYears = useMemo(() => {
    const yrs = Array.from(
      new Set(pendingVisits.map((v) => String(v.due_year ?? '')).filter(Boolean))
    ).sort((a, b) => Number(b) - Number(a));
    return yrs;
  }, [pendingVisits]);

  const filteredPendingVisits = useMemo(() => {
    if (selectedYear === 'all') return pendingVisits;
    return pendingVisits.filter((v) => String(v.due_year ?? '') === selectedYear);
  }, [pendingVisits, selectedYear]);

  const selectedVisitObj = useMemo(
    () => pendingVisits.find((v) => String(v.visit_number) === String(visitNumber)) || null,
    [pendingVisits, visitNumber]
  );

  const handleConfirmMarkDone = async (e: FormEvent) => {
    e.preventDefault();
    if (!markModalRow) return;
    if (!visitNumber) {
      setPendingError('Please select a pending visit.');
      return;
    }
    if (!visitDate) {
      setPendingError('Please select visit date.');
      return;
    }
    if (!doc1) {
      setPendingError('Document 1 (PDF) is required.');
      return;
    }

    setMarking(true);
    setPendingError('');
    try {
      const fd = new FormData();
      fd.append('id', String(markModalRow.id));
      fd.append('visit_number', visitNumber);
      fd.append('visit_date', visitDate);
      fd.append('document1', doc1);
      if (doc2) fd.append('document2', doc2);

      const res = await mainPortalService.submitForm(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcMarkDone,
        fd,
        'POST'
      );
      setSuccess(res?.message || `AMC visit ${visitNumber} has been marked as done.`);
      setMarkModalRow(null);
      await loadData();
    } catch (err: any) {
      setPendingError(err?.message || 'Failed to mark AMC visit as done.');
    } finally {
      setMarking(false);
    }
  };

  return (
    <div className="ax-page">
      <style>{OVERLAY_CSS}</style>

      <PageHead
        title="Bihar SRT AMC Sites"
        subtitle="Installed Sites - AMC"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Bihar', href: '/state/bihar' },
          { label: 'SRT • SRT AMC Sites' },
          { label: 'AMC Documents' },
        ]}
        actions={
          <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ax-btn ax-btn--primary ax-btn--sm"
              onClick={() => void handleGenerateSchedule()}
              disabled={generating}
            >
              {generating ? 'Generating…' : 'Generate Schedule'}
            </button>
            <Link to="/main-portal/bihar/srt/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View SRT Data
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={error}
        successMsg={success}
        onClearError={() => setError('')}
        onClearSuccess={() => setSuccess('')}
      />

      <section className="ax-card" role="region" aria-label="Bihar SRT AMC Sites">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Installed Sites - AMC</h2>
            <p className="ax-card__subtitle">
              {filtered.length} site{filtered.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="ax-card__actions">
            <SearchInput
              value={search}
              onChange={(v) => { setSearch(v); setCurrentPage(1); }}
              placeholder="Search site, district, WO No…"
              ariaLabel="Search AMC sites"
            />
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th" scope="col">Sr. No.</th>
                <th className="ax-table__th" scope="col">Unique ID</th>
                <th className="ax-table__th" scope="col">District</th>
                <th className="ax-table__th" scope="col">Department</th>
                <th className="ax-table__th" scope="col">Site Name</th>
                <th className="ax-table__th" scope="col">WO No.</th>
                <th className="ax-table__th" scope="col">Plant SC</th>
                <th className="ax-table__th" scope="col">Installation Date</th>
                <th className="ax-table__th" scope="col">AMC Completed</th>
                <th className="ax-table__th" scope="col" style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="ax-table__td" style={{ textAlign: 'center', padding: 24 }}>
                    <span className="ax-spinner" /> Loading AMC sites…
                  </td>
                </tr>
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={10} className="ax-table__td" style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No SRT AMC sites found"
                      message={search ? 'No sites match your search.' : 'No Bihar SRT sites available.'}
                      onClear={search ? () => setSearch('') : undefined}
                    />
                  </td>
                </tr>
              ) : (
                paged.map((r, idx) => {
                  const doneCount = doneMap[String(r.id)] ?? 0;
                  return (
                    <tr key={r.id ?? idx} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + idx + 1}</td>
                      <td className="ax-table__td ax-num" style={{ fontWeight: 600, color: 'var(--ax-accent)' }}>
                        {txt(r.unique_id ?? r.id)}
                      </td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{txt(r.district)}</td>
                      <td className="ax-table__td">{txt(r.dept_name)}</td>
                      <td className="ax-table__td" style={{ fontWeight: 600 }}>{txt(r.site_name)}</td>
                      <td className="ax-table__td">{txt(r.wo_no)}</td>
                      <td className="ax-table__td ax-num">{txt(r.plant_sc)}</td>
                      <td className="ax-table__td ax-num">{txt(r.installation_date)}</td>
                      <td className="ax-table__td">
                        <span className="ax-badge ax-badge--soft ax-badge--info">{doneCount} / 20</span>
                      </td>
                      <td className="ax-table__td" style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.amc}
                            tone="success"
                            title="Mark AMC Done"
                            onClick={() => void handleOpenMarkDone(r)}
                          />
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.view}
                            tone="accent"
                            title="AMC Details"
                            onClick={() => navigate(`/main-portal/bihar/srt/amc/details?id=${encodeURIComponent(String(r.id))}`)}
                          />
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.pdf}
                            tone="warning"
                            title="AMC Invoices"
                            onClick={() => navigate(`/main-portal/bihar/srt/amc/invoices?id=${encodeURIComponent(String(r.id))}`)}
                          />
                          <ActionBadgeIcon
                            icon={ACTION_ICONS.install}
                            tone="info"
                            title="View Site"
                            onClick={() => navigate(`/main-portal/bihar/srt/view-site?id=${encodeURIComponent(String(r.id))}`)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid var(--ax-border, #e2e8f0)' }}>
          <Pagination
            currentPage={currentPage}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(s) => { setPageSize(s); setCurrentPage(1); }}
            pageSizeOptions={[25, 50, 100]}
          />
        </div>
      </section>

      {markModalRow && (
        <div
          className="ax-modal-backdrop"
          style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => !marking && setMarkModalRow(null)}
        >
          <form
            onSubmit={handleConfirmMarkDone}
            className="ax-card"
            style={{ width: '100%', maxWidth: 660, maxHeight: '92vh', overflowY: 'auto', background: '#fff', borderRadius: 14 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="ax-card__header"
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'nowrap',
                gap: 12,
              }}
            >
              <h3 className="ax-card__title" style={{ margin: 0, fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>
                Mark AMC Done - {txt(markModalRow.site_name ?? markModalRow.unique_id ?? markModalRow.id)}
                {markModalRow.wo_no ? ` (${txt(markModalRow.wo_no)})` : ''}
              </h3>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--xs"
                style={{ flexShrink: 0, width: 32, height: 32, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setMarkModalRow(null)}
                disabled={marking}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="ax-card__body" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {pendingLoading ? (
                <div style={{ textAlign: 'center', padding: 16 }}>
                  <span className="ax-spinner" /> Loading pending visits…
                </div>
              ) : (
                <>
                  {pendingError && (
                    <div className="ax-alert ax-alert--warning" style={{ marginBottom: 4 }}>
                      <div className="ax-alert__text">{pendingError}</div>
                    </div>
                  )}

                  {pendingVisits.length === 0 && !pendingError ? (
                    <div className="ax-alert ax-alert--info" style={{ marginBottom: 0 }}>
                      <div className="ax-alert__text">
                        No pending AMC visits due up to the current month.
                        {upcomingCount > 0 ? ` (${upcomingCount} upcoming visit${upcomingCount === 1 ? '' : 's'} not due yet.)` : ''}
                      </div>
                    </div>
                  ) : pendingVisits.length > 0 ? (
                    <>
                      <div
                        style={{
                          padding: '9px 12px',
                          borderRadius: 8,
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          color: '#1e40af',
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        {pendingVisits.length} pending visit(s) due up to the current month.
                        {upcomingCount > 0 ? ` (${upcomingCount} upcoming)` : ''}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                        <div className="ax-field">
                          <label className="ax-label" htmlFor="mark-amc-year">Year</label>
                          <select
                            id="mark-amc-year"
                            className="ax-input"
                            value={selectedYear}
                            onChange={(e) => {
                              const yr = e.target.value;
                              setSelectedYear(yr);
                              const nextList = yr === 'all' ? pendingVisits : pendingVisits.filter((v) => String(v.due_year ?? '') === yr);
                              setVisitNumber(nextList.length > 0 ? String(nextList[0].visit_number) : '');
                            }}
                          >
                            <option value="all">All Years</option>
                            {availableYears.map((yr) => (
                              <option key={yr} value={yr}>{yr}</option>
                            ))}
                          </select>
                        </div>

                        <div className="ax-field">
                          <label className="ax-label" htmlFor="mark-amc-visit">Pending AMC Visit *</label>
                          <select
                            id="mark-amc-visit"
                            className="ax-input"
                            required
                            value={visitNumber}
                            onChange={(e) => setVisitNumber(e.target.value)}
                          >
                            {filteredPendingVisits.map((v) => (
                              <option key={v.visit_number} value={String(v.visit_number)}>
                                Visit {v.visit_number} (AMC Year {v.amc_year}) - Due {v.due_date}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="ax-field">
                          <label className="ax-label" htmlFor="mark-amc-due-date">Due Date</label>
                          <input
                            id="mark-amc-due-date"
                            type="text"
                            className="ax-input"
                            value={selectedVisitObj?.due_date || DASH}
                            readOnly
                            disabled
                          />
                        </div>

                        <div className="ax-field">
                          <label className="ax-label" htmlFor="mark-amc-date">Visit Date *</label>
                          <input
                            id="mark-amc-date"
                            type="date"
                            className="ax-input"
                            required
                            max={new Date().toISOString().slice(0, 10)}
                            value={visitDate}
                            onChange={(e) => setVisitDate(e.target.value)}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                        <UploadDropzone
                          id="mark-amc-doc1"
                          label="Document 1 (PDF)"
                          required
                          accept=".pdf,application/pdf"
                          helperText="PDF only (Max 10 MB)"
                          file={doc1}
                          onSelect={(f) => setDoc1(f)}
                          onRemove={() => setDoc1(null)}
                        />
                        <UploadDropzone
                          id="mark-amc-doc2"
                          label="Document 2 (PDF, optional)"
                          accept=".pdf,application/pdf"
                          helperText="PDF only (Max 10 MB)"
                          file={doc2}
                          onSelect={(f) => setDoc2(f)}
                          onRemove={() => setDoc2(null)}
                        />
                      </div>
                    </>
                  ) : null}
                </>
              )}
            </div>
            <div className="ax-card__footer" style={{ padding: '12px 20px', display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #e2e8f0' }}>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--sm"
                onClick={() => setMarkModalRow(null)}
                disabled={marking}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ax-btn ax-btn--primary ax-btn--sm"
                disabled={pendingLoading || pendingVisits.length === 0 || marking}
              >
                {marking ? 'Saving…' : 'Mark as Done'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AmcDocuments;
