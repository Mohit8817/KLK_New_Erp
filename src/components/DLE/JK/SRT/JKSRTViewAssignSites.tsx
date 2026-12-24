import { useCallback, useEffect, useMemo, useState, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import {
  Pagination,
  usePagination,
  SearchInput,
  TableExportToolbar,
  type ExportColumn,
} from '../../../../common';
import { dleService } from '../../dle-services';
import {
  extractJkAssignments,
  extractJkSites,
  normalizeJkSite,
  type JkSrtSiteRow,
} from './jkSrtTypes';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAGE_CSS = `
  .solar-erp-page .ax-card { min-width: 0; }
  .solar-erp-page .ax-card__footer { width: 100%; box-sizing: border-box; }
  .solar-erp-page .ula-pagination-left {
    width: 100%; display: flex; justify-content: flex-start; align-items: center; margin: 0; overflow-x: auto;
  }
  .solar-erp-page .ula-pagination-left > * { margin-left: 0 !important; margin-right: 0 !important; }

  .solar-erp-page .ax-card__header {
    display: flex;
    flex-wrap: nowrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .solar-erp-page .ax-card__titles {
    flex: 1 1 220px;
    min-width: 220px;
    max-width: 100%;
  }
  .solar-erp-page .ax-card__title,
  .solar-erp-page .ax-card__eyebrow,
  .solar-erp-page .ax-card__subtitle {
    max-width: none;
    word-break: normal;
    overflow-wrap: normal;
    hyphens: none;
  }
  .solar-erp-page .ax-card__subtitle { line-height: 1.45; }

  .solar-erp-page .ax-card__actions {
    flex: 0 1 auto;
    min-width: 0;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    gap: 8px;
  }
  .solar-erp-page .ax-card__actions .ax-cluster {
    flex-wrap: nowrap !important;
    min-width: 0;
    justify-content: flex-end;
  }
  .solar-erp-page .ax-card__actions .ax-search,
  .solar-erp-page .ax-card__actions [class*="search"] {
    flex: 1 1 140px;
    min-width: 90px;
    max-width: 260px;
  }
  .solar-erp-page .ax-card__actions input { min-width: 0; width: 100%; }
  .solar-erp-page .ax-card__actions .ax-export-toolbar,
  .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
    flex: 0 1 auto;
    min-width: 0;
    flex-wrap: nowrap;
    gap: 4px;
  }
  .solar-erp-page .ax-export-toolbar__button {
    padding-inline: 8px !important;
    min-width: 0;
  }

  .solar-erp-page .ax-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .solar-erp-page .ula-table--wide { min-width: 900px; }

  @media (max-width: 1100px) {
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 0;
      gap: 0;
      padding: 0 8px !important;
      justify-content: center;
    }
    .solar-erp-page .ax-export-toolbar__button svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] { max-width: 200px; }
  }

  @media (max-width: 760px) {
    .solar-erp-page .ax-card__header {
      flex-direction: column;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 10px;
    }
    .solar-erp-page .ax-card__titles {
      flex: 0 0 auto;
      min-width: 0;
      width: 100%;
      max-width: 100%;
    }
    .solar-erp-page .ax-card__title {
      font-family: var(--ax-font-display);
      font-size: var(--ax-text-md);
      line-height: var(--ax-leading-md);
    }
    .solar-erp-page .ax-card__actions {
      flex: 0 0 auto;
      width: 100%;
      margin-left: 0;
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    .solar-erp-page .ax-card__actions .ax-cluster {
      flex-wrap: wrap !important;
      width: 100%;
      justify-content: flex-start;
      gap: 8px;
    }
    .solar-erp-page .ax-card__actions .ax-search,
    .solar-erp-page .ax-card__actions [class*="search"] {
      flex: 1 1 100%;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .solar-erp-page .ax-card__actions .ax-export-toolbar,
    .solar-erp-page .ax-card__actions [class*="export-toolbar"] {
      flex: 1 1 100%;
      flex-wrap: wrap;
      justify-content: flex-start;
      gap: 6px;
    }
    .solar-erp-page .ax-export-toolbar__button {
      font-size: 12px;
      gap: 4px;
      height: 30px;
      padding: 0 8px !important;
    }
    .solar-erp-page .ula-sticky-first th:first-child,
    .solar-erp-page .ula-sticky-first td:first-child {
      position: sticky; left: 0; z-index: 1;
      background: var(--ax-bg-surface);
      box-shadow: 1px 0 0 var(--ax-border-subtle, #e2e8f0);
    }
  }
`;

const actionsRowStyle = {
  gap: 'var(--ax-space-2)',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  width: '100%',
} as const;

const footerStyle = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;

const centerCell = { textAlign: 'center', padding: 24 } as const;

export default function JKSRTViewAssignSites() {
  const navigate = useNavigate();

  const [sites, setSites] = useState<JkSrtSiteRow[]>([]);
  const [assignments, setAssignments] = useState<JkSrtSiteRow[]>([]);
  const [activeTab, setActiveTab] = useState<'assignments' | 'sites'>('assignments');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);

  const load = useCallback(async (signal?: AbortSignal, force = false) => {
    setLoading(true);
    setError('');
    try {
      const [assignRes, sitesRes] = await Promise.all([
        dleService.getJkSrtAssignments(signal, { force }),
        dleService.getJkSrtSites(signal, { force }),
      ]);
      setAssignments(extractJkAssignments(assignRes).map(normalizeJkSite));
      setSites(extractJkSites(sitesRes).map(normalizeJkSite));
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === 'AbortError') return;
      setError(e instanceof Error ? e.message : 'Failed to load J&K SRT site assignments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
  }, [load]);

  const activeList = activeTab === 'assignments' ? assignments : sites;

  const filtered = useMemo(() => {
    const needle = deferredQ.trim().toLowerCase();
    if (!needle) return activeList;
    return activeList.filter((r) =>
      [r.siteId, r.siteName, r.buildingName, r.department, r.district, r.region, r.capacity, r.assignedUserName]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    );
  }, [activeList, deferredQ]);

  const { currentPage, pageSize, totalItems, paginatedData, setPage, setPageSize } =
    usePagination(filtered, { initialPageSize: 100 });

  useEffect(() => {
    setPage(1);
  }, [deferredQ, activeTab, setPage]);

  const exportCols: ExportColumn<JkSrtSiteRow>[] = [
    { header: 'Site ID', accessor: (r) => r.siteId || '—' },
    { header: 'Site / Building', accessor: (r) => r.siteName || r.buildingName || '—' },
    { header: 'Department', accessor: (r) => r.department || '—' },
    { header: 'District', accessor: (r) => r.district || '—' },
    { header: 'Region', accessor: (r) => r.region || '—' },
    { header: 'Capacity', accessor: (r) => r.capacity || '—' },
    { header: 'Assigned DLE', accessor: (r) => r.assignedUserName || 'Unassigned' },
  ];

  const stamp = new Date().toISOString().slice(0, 10);
  const toolbarColumns = exportCols.map((c, i) => ({
    key: `${c.header}-${i}`,
    label: c.header,
    visible: !hiddenColumns.includes(`${c.header}-${i}`),
  }));
  const activeCols = exportCols.filter((c, i) => !hiddenColumns.includes(`${c.header}-${i}`));
  const toggleColumn = (key: string) =>
    setHiddenColumns((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const getExportValue = (row: JkSrtSiteRow, col: ExportColumn<JkSrtSiteRow>) =>
    typeof col.accessor === 'function' ? String(col.accessor(row) ?? '') : String(row[col.accessor] ?? '');

  const downloadTextFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    if (!filtered.length || !activeCols.length) return;
    const out = [
      activeCols.map((c) => c.header),
      ...filtered.map((row) => activeCols.map((c) => getExportValue(row, c))),
    ];
    const csv = out.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    downloadTextFile(`\ufeff${csv}`, `JK_SRT_Assign_Sites_${stamp}.csv`, 'text/csv');
  };

  const copyToClipboard = async () => {
    if (!filtered.length || !activeCols.length) return;
    const text = [
      activeCols.map((c) => c.header).join('\t'),
      ...filtered.map((row) => activeCols.map((c) => getExportValue(row, c)).join('\t')),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
  };

  const exportToExcel = () => {
    if (!filtered.length || !activeCols.length) return;
    const tableHtml = `<table border="1"><thead><tr>${activeCols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${filtered.map((row) => `<tr>${activeCols.map((c) => `<td>${escapeHtml(getExportValue(row, c))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8" /></head><body>${tableHtml}</body></html>`;
    downloadTextFile(`\ufeff${html}`, `JK_SRT_Assign_Sites_${stamp}.xls`, 'application/vnd.ms-excel');
  };

  const exportToPDF = () => {
    if (!filtered.length || !activeCols.length) return;
    const body = filtered.map((row) => activeCols.map((c) => escapeHtml(getExportValue(row, c))));
    const w = window.open('', '_blank', 'width=1200,height=800');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8" /><title>J&K SRT Assign Sites</title><style>
      *{box-sizing:border-box}body{font-family:Arial,sans-serif;padding:24px;color:#222}h1{font-size:20px;margin:0 0 16px}
      table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #d8dee6;padding:7px 8px;text-align:left;vertical-align:top}
      th{background:#f3f5f7;font-weight:700}@media print{body{padding:0}@page{size:landscape;margin:12mm}}
    </style></head><body><h1>J&K SRT Assign Sites</h1><table><thead><tr>${activeCols.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
    w.focus();
  };

  const COLS = 8;

  return (
    <div className="solar-erp-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="View J&K SRT Assign Sites"
        subtitle="All J&K SRT site assignments and installed sites."
        breadcrumb={[
          { label: 'DLE Portal', to: '/dle/dashboard' },
          { label: 'J&K SRT Survey', to: '/dle/jk/srt/view-survey' },
          { label: 'View Assign Sites' },
        ]}
        actions={
          <button
            type="button"
            className="ax-btn ax-btn--primary ax-btn--sm"
            onClick={() => navigate('/dle/jk/srt/assignments')}
          >
            + Assign Sites
          </button>
        }
      />

      <div className="ax-dash-grid">
        <section className="ax-card ax-col--12" role="region" aria-label="View J&K SRT Assign Sites">
          <div className="ax-card__header">
            <div className="ax-card__titles">
              <h2 className="ax-card__title">View Assign J&K SRT Sites</h2>
              <p className="ax-card__subtitle">
                <span className="ax-num">{filtered.length}</span>{' '}
                {activeTab === 'assignments' ? 'assigned sites' : 'installed sites'}.
              </p>
            </div>
            <div className="ax-card__actions">
              <div className="ax-cluster" style={actionsRowStyle}>
                   <button
                  type="button"
                  className={`ax-btn ax-btn--sm ${activeTab === 'sites' ? 'ax-btn--primary' : 'ax-btn--outline'}`}
                  onClick={() => setActiveTab('sites')}
                >
                  All Installed
                </button>
                
                <button
                  type="button"
                  className={`ax-btn ax-btn--sm ${activeTab === 'assignments' ? 'ax-btn--primary' : 'ax-btn--outline'}`}
                  onClick={() => setActiveTab('assignments')}
                >
                  Assigned ({assignments.length})
                </button>
             
                <SearchInput value={q} onChange={setQ} placeholder="Search…" size="sm" />
                <TableExportToolbar
                  onCopy={copyToClipboard}
                  onExportCSV={exportToCSV}
                  onExportExcel={exportToExcel}
                  onExportPDF={exportToPDF}
                  columns={toolbarColumns}
                  onToggleColumn={toggleColumn}
                />
              </div>
            </div>
          </div>

          <div className="ax-table-wrap">
            <table className="ax-table ax-table--hover ula-table--wide ula-sticky-first">
              <caption className="ax-visually-hidden">View J&K SRT Assign Sites</caption>
              <thead className="ax-table__head">
                <tr>
                  <th className="ax-table__th" scope="col">Sr. No.</th>
                  <th className="ax-table__th" scope="col">Site ID</th>
                  <th className="ax-table__th" scope="col">Site / Building</th>
                  <th className="ax-table__th" scope="col">Department</th>
                  <th className="ax-table__th" scope="col">District</th>
                  <th className="ax-table__th" scope="col">Region</th>
                  <th className="ax-table__th" scope="col">Capacity</th>
                  <th className="ax-table__th" scope="col">Assigned DLE</th>
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading && (
                  <tr>
                    <td className="ax-table__td" colSpan={COLS} style={centerCell}>
                      Loading…
                    </td>
                  </tr>
                )}
                {!loading && error && (
                  <tr>
                    <td className="ax-table__td" colSpan={COLS} style={{ ...centerCell, color: 'var(--ax-danger-500)' }}>
                      {error}
                    </td>
                  </tr>
                )}
                {!loading && !error && !paginatedData.length && (
                  <tr>
                    <td className="ax-table__td" colSpan={COLS} style={centerCell}>
                      No Assignment Found
                    </td>
                  </tr>
                )}
                {!loading &&
                  !error &&
                  paginatedData.map((r, i) => (
                    <tr key={`${r.siteId || r.id}-${i}`} className="ax-table__row">
                      <td className="ax-table__td ax-num">{(currentPage - 1) * pageSize + i + 1}</td>
                      <td className="ax-table__td ax-num">{r.siteId || '—'}</td>
                      <td
                        className="ax-table__td"
                        style={{ fontWeight: 'var(--ax-weight-medium)', color: 'var(--ax-text-strong)' }}
                      >
                        {r.siteName || r.buildingName || '—'}
                      </td>
                      <td className="ax-table__td">{r.department || '—'}</td>
                      <td className="ax-table__td">{r.district || '—'}</td>
                      <td className="ax-table__td">{r.region || '—'}</td>
                      <td className="ax-table__td">{r.capacity || '—'}</td>
                      <td className="ax-table__td">
                        {r.assignedUserName ? (
                          <span className="ax-badge ax-badge--soft ax-badge--info">
                            {r.assignedUserName}
                          </span>
                        ) : (
                          <span className="ax-badge ax-badge--soft ax-badge--neutral">
                            Unassigned
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="ax-card__footer" style={footerStyle}>
            <div className="ula-pagination-left">
              <Pagination
                currentPage={currentPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
                pageSizeOptions={[10, 20, 50, 100]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
