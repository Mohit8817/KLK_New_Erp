import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import { SearchInput, Pagination, TableEmptyState } from '../../../../../common';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import { OVERLAY_CSS, StatusFeedbackBanners } from '../../../shared/mainPortalUi';

const DASH = '—';
const txt = (v: unknown) => (v === null || v === undefined || String(v).trim() === '' ? DASH : String(v).trim());

const countCompletedAmcs = (r: any): string => {
  const keys = ['amc_1st_2', 'amc_2nd_2', 'amc_3rd_2', 'amc_4th_2', 'amc_5th_2'];
  const done = keys.filter((k) => {
    const v = String(r?.[k] ?? '').trim().toUpperCase();
    return v === 'YES' || v === '1';
  }).length;
  return `${done} / 5`;
};

export function AmcDocuments() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const [markModalRow, setMarkModalRow] = useState<any | null>(null);
  const [markAmcNum, setMarkAmcNum] = useState('1');
  const [marking, setMarking] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await mainPortalService.fetchList(BIHAR_MAIN_APIS.SRT_DETAIL.list);
      const list = Array.isArray(res.rows) ? res.rows : [];
      setRows(list);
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

  const handleOpenMarkDone = (row: any) => {
    setError('');
    setSuccess('');
    setMarkAmcNum('1');
    setMarkModalRow(row);
  };

  const handleConfirmMarkDone = async () => {
    if (!markModalRow) return;
    const hasInstallDate = Boolean(
      markModalRow.installation_date && String(markModalRow.installation_date).trim() !== ''
    );
    if (!hasInstallDate) return;

    setMarking(true);
    setError('');
    try {
      const res = await mainPortalService.submitForm(
        BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcMarkDone,
        { id: markModalRow.id, site_id: markModalRow.id, amc: markAmcNum },
        'POST'
      );
      setSuccess(res?.message || `AMC ${markAmcNum} marked as done.`);
      setMarkModalRow(null);
      await loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to mark AMC as done.');
      setMarkModalRow(null);
    } finally {
      setMarking(false);
    }
  };

  const hasModalInstallDate = Boolean(
    markModalRow?.installation_date && String(markModalRow.installation_date).trim() !== ''
  );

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
          <Link to="/main-portal/bihar/srt/view" className="ax-btn ax-btn--secondary ax-btn--sm" style={{ textDecoration: 'none' }}>
            View SRT Data
          </Link>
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
                paged.map((r, idx) => (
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
                      <span className="ax-badge ax-badge--soft ax-badge--info">{countCompletedAmcs(r)}</span>
                    </td>
                    <td className="ax-table__td" style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                        <ActionBadgeIcon
                          icon={ACTION_ICONS.amc}
                          tone="success"
                          title="Mark AMC Done"
                          onClick={() => handleOpenMarkDone(r)}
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
                ))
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
          <div
            className="ax-card"
            style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 12, overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ax-card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="ax-card__title" style={{ margin: 0 }}>
                Mark AMC Done - {txt(markModalRow.unique_id ?? markModalRow.id)} ({txt(markModalRow.id)})
              </h3>
              <button
                type="button"
                className="ax-btn ax-btn--secondary ax-btn--xs"
                onClick={() => setMarkModalRow(null)}
                disabled={marking}
              >
                ×
              </button>
            </div>
            <div className="ax-card__body" style={{ padding: '18px 20px' }}>
              {!hasModalInstallDate ? (
                <div className="ax-alert ax-alert--warning" style={{ marginBottom: 0 }}>
                  <div className="ax-alert__text">
                    The installation date is missing for this site, so AMC cannot be recorded.
                  </div>
                </div>
              ) : (
                <div className="ax-field">
                  <label className="ax-label" htmlFor="mark-amc-year">Select AMC Year</label>
                  <select
                    id="mark-amc-year"
                    className="ax-input"
                    value={markAmcNum}
                    onChange={(e) => setMarkAmcNum(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={String(n)}>AMC {n}</option>
                    ))}
                  </select>
                </div>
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
                type="button"
                className="ax-btn ax-btn--primary ax-btn--sm"
                disabled={!hasModalInstallDate || marking}
                onClick={() => void handleConfirmMarkDone()}
              >
                {marking ? 'Saving…' : 'Mark as Done'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AmcDocuments;
