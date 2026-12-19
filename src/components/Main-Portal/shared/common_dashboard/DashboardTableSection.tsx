import { useEffect, useMemo, useState } from 'react';
import {
  Pagination,
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  usePagination,
  type ExportColumn,
} from '../../../../common';
import type { MainPortalDashboardTableSectionDef } from '../mainPortalTypes';

const FOOTER_STYLE = {
  borderTop: '1px solid var(--ax-border, #e2e8f0)',
  padding: 'var(--ax-space-3) var(--ax-space-4)',
  display: 'flex',
  justifyContent: 'flex-start',
  alignItems: 'center',
  width: '100%',
  boxSizing: 'border-box',
} as const;

export function DashboardTableSection({
  section,
  payload,
  loading,
  exportBaseName,
  selectedDistrict,
  onDrillDown,
}: {
  section: MainPortalDashboardTableSectionDef;
  payload: Record<string, any>;
  loading: boolean;
  exportBaseName: string;
  selectedDistrict?: string;
  onDrillDown?: (
    statusKey: string,
    label?: string,
    district?: string,
    drillMode?: 'district' | 'block' | 'vendor' | 'phase' | 'lot' | 'division' | 'volume' | 'project' | 'wono',
    drillValue?: string
  ) => void;
}) {
  const [activeTabKey, setActiveTabKey] = useState(section.tabs[0]?.key || '');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!section.tabs.some((t) => t.key === activeTabKey)) {
      setActiveTabKey(section.tabs[0]?.key || '');
    }
  }, [activeTabKey, section.tabs]);

  const activeTab = useMemo(
    () => section.tabs.find((t) => t.key === activeTabKey) || section.tabs[0],
    [activeTabKey, section.tabs]
  );

  const rawRows = useMemo<Record<string, any>[]>(() => {
    if (!activeTab) return [];
    const primary = payload[activeTab.dataKey];
    let list: Record<string, any>[] = [];
    if (Array.isArray(primary)) {
      list = primary;
    } else if (activeTab.fallbackDataKey && Array.isArray(payload[activeTab.fallbackDataKey])) {
      list = payload[activeTab.fallbackDataKey];
    }
    if (
      !activeTab.skipDistrictFilter &&
      selectedDistrict &&
      selectedDistrict !== 'All' &&
      activeTab.drillMode === 'district'
    ) {
      const target = selectedDistrict.toLowerCase();
      return list.filter((r) => {
        const dVal = String(
          r.district ?? r.division_name ?? r.f_district ?? r.installation_dsitrict ?? ''
        )
          .trim()
          .toLowerCase();
        return !dVal || dVal === target;
      });
    }
    return list;
  }, [activeTab, payload, selectedDistrict]);

  const filteredRows = useMemo(() => {
    if (!activeTab) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rawRows;
    return rawRows.filter((r, idx) =>
      activeTab.columns.some((c) => String(c.getValue(r, idx) ?? '').toLowerCase().includes(q))
    );
  }, [activeTab, rawRows, search]);

  const { paged, curPage, pageSize, totalItems, setPage, setPageSize } = usePagination({
    data: filteredRows,
    initialPageSize: activeTab?.initialPageSize ?? 25,
  });

  useEffect(() => {
    if (activeTab?.initialPageSize) {
      setPageSize(activeTab.initialPageSize);
    }
  }, [activeTab?.key, activeTab?.initialPageSize, setPageSize]);

  useEffect(() => {
    setPage(1);
  }, [search, activeTabKey, selectedDistrict, setPage]);

  const exportCols = useMemo<ExportColumn<Record<string, any>>[]>(
    () =>
      activeTab
        ? activeTab.columns.map((c) => ({
            header: c.header,
            accessor: (r, idx) => c.getValue(r, idx),
          }))
        : [],
    [activeTab]
  );

  if (!activeTab) return null;

  const colCount = activeTab.columns.length + (activeTab.showSrNo !== false ? 1 : 0);

  return (
    <section className="ax-card ax-col--12 mp-table-card" role="region" aria-label={activeTab.title}>
      <div className="ax-card__header">
        <div className="ax-card__titles">
          <span className="ax-card__eyebrow">{section.eyebrow}</span>
          <h2 className="ax-card__title">
            {activeTab.title} ({filteredRows.length})
          </h2>
          <p className="ax-card__subtitle">
            {activeTab.subtitle ||
              (activeTab.drillMode && onDrillDown
                ? 'Click any row or count cell to view matching site records'
                : `${filteredRows.length} records summarized`)}
          </p>
        </div>

        <div className="ax-card__actions">
          <div className="ax-cluster" style={{ gap: 'var(--ax-space-2)', alignItems: 'center' }}>
            {section.tabs.length > 1 && (
              <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {section.tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`asw-pill-btn ${activeTab.key === tab.key ? 'active' : ''}`}
                    style={{ padding: '5px 12px', fontSize: 12 }}
                    onClick={() => {
                      setActiveTabKey(tab.key);
                      setPage(1);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
            {!activeTab.hideSearch && (
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder={section.searchPlaceholder || 'Search records...'}
                size="sm"
                style={{ marginLeft: 0, width: 'auto', flex: '0 1 190px', minWidth: 145, maxWidth: 210 }}
              />
            )}
            {!activeTab.hideExport && (
              <TableExportToolbar
                onCopy={() => void copyTableDataToClipboard(filteredRows, exportCols)}
                onExportCSV={() => exportDataToCSV(filteredRows, exportCols, `${exportBaseName}_${activeTab.key}`)}
                onExportExcel={() => exportDataToExcel(filteredRows, exportCols, `${exportBaseName}_${activeTab.key}`)}
                onExportPDF={() => printTableData(filteredRows, exportCols, activeTab.title)}
              />
            )}
          </div>
        </div>
      </div>

      <div className="ax-table-wrap">
        <table
          className="ax-table ax-table--hover"
          style={activeTab.minWidth ? { whiteSpace: 'nowrap', minWidth: activeTab.minWidth } : { whiteSpace: 'nowrap' }}
        >
          <thead className="ax-table__head">
            {activeTab.extraHeadRows}
            <tr>
              {activeTab.showSrNo !== false && (
                <th className="ax-table__th" scope="col">
                  Sr. No.
                </th>
              )}
              {activeTab.columns.map((c) => (
                <th
                  key={c.key}
                  className={`ax-table__th ${c.numeric ? 'ax-table__th--num' : ''}`}
                  scope="col"
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && rawRows.length === 0 ? (
              <tr>
                <td colSpan={colCount} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                  Loading records...
                </td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={colCount} style={{ padding: 0 }}>
                  <TableEmptyState
                    title="No Records Found"
                    message={search ? 'No records match your search.' : 'No data returned by server.'}
                    onClear={search ? () => setSearch('') : undefined}
                  />
                </td>
              </tr>
            ) : (
              <>
                {paged.map((r, idx) => {
                  const srNo = (curPage - 1) * pageSize + idx + 1;
                  const drillVal = activeTab.getDrillValue ? activeTab.getDrillValue(r) : '';
                  const rowLabel = activeTab.getRowLabel ? activeTab.getRowLabel(r) : drillVal;
                  const customRowClick = activeTab.onRowClick;
                  const rowDrillClickable = Boolean(activeTab.drillMode && drillVal && onDrillDown);
                  const rowClickable = Boolean(customRowClick || rowDrillClickable);
                  const rowKey = activeTab.getRowKey
                    ? activeTab.getRowKey(r, srNo - 1)
                    : `${activeTab.key}-${drillVal || srNo}-${idx}`;
                  const cellDrill = (stKey: string, desc: string) => {
                    if (!onDrillDown || !activeTab.drillMode || !drillVal) return;
                    onDrillDown(
                      stKey,
                      `${rowLabel || drillVal} — ${desc}`,
                      activeTab.drillMode === 'district' ? drillVal : undefined,
                      activeTab.drillMode,
                      drillVal
                    );
                  };
                  const handleRowClick = () => {
                    if (customRowClick) {
                      customRowClick(r);
                      return;
                    }
                    if (rowDrillClickable) {
                      onDrillDown!(
                        activeTab.rowDrillStatusKey || 'total',
                        `${activeTab.title}: ${rowLabel || drillVal}`,
                        activeTab.drillMode === 'district' ? drillVal : undefined,
                        activeTab.drillMode,
                        drillVal
                      );
                    }
                  };
                  return (
                    <tr
                      key={rowKey}
                      className="ax-table__row"
                      role={rowClickable ? 'button' : undefined}
                      tabIndex={rowClickable ? 0 : undefined}
                      style={rowClickable ? { cursor: 'pointer' } : undefined}
                      onClick={rowClickable ? handleRowClick : undefined}
                      onKeyDown={
                        rowClickable
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleRowClick();
                              }
                            }
                          : undefined
                      }
                    >
                      {activeTab.showSrNo !== false && <td className="ax-table__td ax-num">{srNo}</td>}
                      {activeTab.columns.map((c) => {
                        const cellClickable = Boolean(
                          !c.renderCell && c.statusKey && activeTab.drillMode && drillVal && onDrillDown
                        );
                        return (
                          <td
                            key={c.key}
                            className={`ax-table__td ${c.numeric ? 'ax-table__td--num ax-num' : ''}`}
                            style={{
                              ...(c.bold ? { fontWeight: 700, color: 'var(--ax-text-strong)' } : {}),
                              ...(c.accent ? { fontWeight: 600, color: '#2559bf' } : {}),
                              ...(c.color ? { fontWeight: 700, color: c.color } : {}),
                              ...(cellClickable ? { cursor: 'pointer' } : {}),
                            }}
                            onClick={
                              c.renderCell
                                ? (e) => e.stopPropagation()
                                : cellClickable
                                ? (e) => {
                                    e.stopPropagation();
                                    cellDrill(c.statusKey!, c.header);
                                  }
                                : undefined
                            }
                          >
                            {c.renderCell ? c.renderCell(r, srNo - 1, cellDrill) : c.getValue(r, srNo - 1)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {(() => {
                  const hasFooter =
                    Boolean(activeTab.totalLabel) || activeTab.columns.some((c) => Boolean(c.getFooterValue));
                  if (!hasFooter) return null;
                  const totalText =
                    typeof activeTab.totalLabel === 'function'
                      ? activeTab.totalLabel(filteredRows)
                      : activeTab.totalLabel || `Total (${filteredRows.length})`;
                  const showSr = activeTab.showSrNo !== false;
                  const firstFooterIdx = activeTab.columns.findIndex((c) => Boolean(c.getFooterValue));
                  const splitAt = firstFooterIdx > 0 ? firstFooterIdx : 1;
                  const leadColSpan = (showSr ? 1 : 0) + splitAt;
                  const restCols = activeTab.columns.slice(splitAt);
                  return (
                    <tr
                      className="ax-table__row"
                      style={{ background: 'var(--ax-surface-subtle, #f8fafc)', fontWeight: 700 }}
                    >
                      <td className="ax-table__td" colSpan={leadColSpan} style={{ color: 'var(--ax-text-strong)' }}>
                        {totalText}
                      </td>
                      {restCols.map((c) => (
                        <td
                          key={`tot-${c.key}`}
                          className={`ax-table__td ${c.numeric ? 'ax-table__td--num ax-num' : ''}`}
                          style={c.footerColor || c.color ? { color: c.footerColor || c.color } : undefined}
                        >
                          {c.getFooterValue ? c.getFooterValue(filteredRows, payload) : ''}
                        </td>
                      ))}
                    </tr>
                  );
                })()}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="ax-card__footer" style={FOOTER_STYLE}>
        <div className="ula-pagination-left">
          <Pagination
            currentPage={curPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setPage(1);
            }}
            pageSizeOptions={activeTab.pageSizeOptions || [10, 25, 50, 100]}
          />
        </div>
      </div>
    </section>
  );
}

export default DashboardTableSection;
