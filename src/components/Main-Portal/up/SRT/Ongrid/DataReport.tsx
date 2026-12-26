import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import {
  SearchInput,
  TableEmptyState,
  TableExportToolbar,
  copyTableDataToClipboard,
  exportDataToCSV,
  exportDataToExcel,
  printTableData,
  type ExportColumn,
} from '../../../../../common';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import { StatusFeedbackBanners } from '../../../shared/mainPortalUi';

interface ReportRowDef {
  label: string;
  countKey: string;
  kwKey: string;
  statusKey: string;
  isSection?: boolean;
  isSubRow?: boolean;
}

const REPORT_ROWS: ReportRowDef[] = [
  { label: 'TOTAL ORDER RECEIVED FROM UPNEDA', countKey: 'site_count', kwKey: 'sum_sites', statusKey: 'total-sites' },
  { label: 'SUPPLY OF MATERIAL TO SITE (COMPLETE SET)', countKey: 'supply_done', kwKey: 'supply_kw_done', statusKey: 'supplied' },
  { label: 'PENDING SUPPLY', countKey: 'supply_not_done', kwKey: 'supply_kw_pending', statusKey: 'not-supplied' },
  { label: 'TOTAL SITES INSTALLED BY KLK', countKey: 'installation_done', kwKey: 'installation_kw_done', statusKey: 'installation-done' },
  { label: 'PENDING INSTALLATION VS ORDER', countKey: 'installation_not_done', kwKey: 'installation_kw_pending', statusKey: 'installation-not-done' },
  { label: 'SITES WITH SMART METER', countKey: 'site_with_smart_meter', kwKey: 'site_with_smart_meter_kw', statusKey: 'already-smart-meter-install' },
  { label: 'SITES WITHOUT SMART METER - NORMAL METER', countKey: 'site_without_smart_meter', kwKey: 'site_without_smart_meter_kw', statusKey: 'site-without-smart-meter' },
  { label: 'SITES WERE SMART METER ARE INSTALLED', countKey: 'meter_install', kwKey: 'meter_install_kw', statusKey: 'smart-meter-install' },
  { label: 'SITES WERE SMART METER IS PENDING TO BE INSTALLED', countKey: 'meter_not_install', kwKey: 'meter_not_install_kw', statusKey: 'smart-meter-pending' },
  { label: 'SITES WHERE SMART METER IS INSTALLED & CONFIGURED', countKey: 'site_configure', kwKey: 'site_configure_kw', statusKey: 'smart-meter-install-and-configure' },
  { label: 'SITES WHERE SMART METER IS INSTALLED BUT CONFIGURATION PENDING', countKey: 'site_not_configure', kwKey: 'site_not_configure_kw', statusKey: 'smart-meter-install-and-configuration-pending' },
  { label: 'SITES WHERE NORMAL METER ARE INSTALLED', countKey: 'site_normal_meter_install', kwKey: 'site_normal_meter_install_kw', statusKey: 'normal-meter-install' },
  { label: 'SITES WHERE NORMAL METER INSTALLATION IS PENDING', countKey: 'site_normal_meter_pending', kwKey: 'site_normal_meter_pending_kw', statusKey: 'normal-meter-pending' },
  { label: 'BILLING', countKey: '', kwKey: '', statusKey: 'billing-section', isSection: true },
  { label: 'BILLING COMPLETED AT DISTRICT LEVEL', countKey: 'meter_slip_done', kwKey: 'meter_slip_done_kw', statusKey: 'billing-completed-at-district-level' },
  { label: 'SMART METER CASE', countKey: 'meter_slip_done_smart', kwKey: 'meter_slip_done_smart_kw', statusKey: 'smart-meter-billing-completed-at-district-level', isSubRow: true },
  { label: 'NON SMART / NORMAL METER CASE', countKey: 'meter_slip_done_normal', kwKey: 'meter_slip_done_normal_kw', statusKey: 'normal-meter-billing-completed-at-district-level', isSubRow: true },
  { label: 'BILLING PENDING AT DISTRICT LEVEL', countKey: 'meter_slip_not_done', kwKey: 'meter_slip_not_done_kw', statusKey: 'billing-pending-at-district-level' },
  { label: 'SMART METER CASE', countKey: 'smart_meter_slip_pending', kwKey: 'smart_meter_slip_pending_kw', statusKey: 'smart-meter-billing-pending-at-district-level', isSubRow: true },
  { label: 'NON SMART / NORMAL METER CASE', countKey: 'normal_meter_slip_pending', kwKey: 'normal_meter_slip_pending_kw', statusKey: 'normal-meter-billing-pending-at-district-level', isSubRow: true },
];

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isNaN(n) ? 0 : n;
};

const PAGE_CSS = `
  .ongrid-report-page {
    --asw-primary: #2559bf;
  }
  .ongrid-report-page .ax-btn--primary {
    background-color: #2559bf !important;
    border-color: #2559bf !important;
    color: #ffffff !important;
  }
  .ongrid-report-page .ax-table-grouped thead th {
    background: var(--ax-surface-subtle, #f8fafc);
    color: #334155;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    border-bottom: 1px solid var(--ax-border, #e2e8f0);
    border-right: 1px solid var(--ax-border, #e2e8f0);
    padding: 10px 14px;
  }
  .ongrid-report-page .ax-table-grouped thead th:last-child {
    border-right: none;
  }
  .ongrid-report-page .ax-table-grouped tbody td {
    border-right: 1px solid var(--ax-border-subtle, #f1f5f9);
    padding: 10px 14px;
  }
  .ongrid-report-page .ax-table-grouped tbody td:last-child {
    border-right: none;
  }
  .ongrid-report-page .ongrid-total-col {
    background-color: #e0f2fe !important;
    color: #0f172a !important;
  }
`;

interface ExportRow {
  label: string;
  p12_sites: number;
  p12_kwp: string;
  p3_sites: number;
  p3_kwp: string;
  total_sites: number;
  total_kwp: string;
}

const EXPORT_COLUMNS: ExportColumn<ExportRow>[] = [
  { header: 'KLK VENTURES PRIVATE LIMITED', accessor: (r) => r.label },
  { header: 'PHASE 1 2 - SITES', accessor: (r) => r.p12_sites },
  { header: 'PHASE 1 2 - KWP', accessor: (r) => r.p12_kwp },
  { header: 'PHASE 3 - SITES', accessor: (r) => r.p3_sites },
  { header: 'PHASE 3 - KWP', accessor: (r) => r.p3_kwp },
  { header: 'TOTAL - SITES', accessor: (r) => r.total_sites },
  { header: 'TOTAL - KWP', accessor: (r) => r.total_kwp },
];

export default function MainPortalPage() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [v12, setV12] = useState<Record<string, any>>({});
  const [v3, setV3] = useState<Record<string, any>>({});
  const [total, setTotal] = useState<Record<string, any>>({});

  const loadReport = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchRaw(UP_MAIN_APIS.SRT.ONGRID.REPORT.list!);
      const data = res?.data ?? res ?? {};
      setV12(data.volumewise_12 || {});
      setV3(data.volumewise_3 || {});
      setTotal(data.total_volumewise || {});
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load On Grid Data Report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return REPORT_ROWS;
    return REPORT_ROWS.filter((r) => r.label.toLowerCase().includes(q));
  }, [search]);

  const exportRows = useMemo<ExportRow[]>(
    () =>
      filteredRows
        .filter((r) => !r.isSection)
        .map((row) => ({
          label: row.isSubRow ? `  ${row.label}` : row.label,
          p12_sites: num(v12[row.countKey]),
          p12_kwp: num(v12[row.kwKey]).toFixed(2),
          p3_sites: num(v3[row.countKey]),
          p3_kwp: num(v3[row.kwKey]).toFixed(2),
          total_sites: num(total[row.countKey]),
          total_kwp: num(total[row.kwKey]).toFixed(2),
        })),
    [filteredRows, total, v12, v3]
  );

  return (
    <div className="ax-page solar-erp-page ongrid-report-page">
      <style>{PAGE_CSS}</style>

      <PageHead
        title="On Grid Data Report"
        subtitle="Phase-wise & Total Sites / kWp Summary"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'SRT • Ongrid' },
          { label: 'Data Report' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadReport()}>
              Refresh
            </button>
            <Link to="/main-portal/up/srt/ongrid/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Ongrid Data
            </Link>
          </div>
        }
      />

      <StatusFeedbackBanners
        errorMsg={errorMsg}
        successMsg=""
        onClearError={() => setErrorMsg('')}
        onClearSuccess={() => {}}
      />

      <section className="ax-card ax-col--12" aria-label="On Grid Data Report">
        <div
          className="ax-card__header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div className="ax-card__titles">
            <h2 className="ax-card__title">On Grid Data Report</h2>
            <p className="ax-card__subtitle">
              Showing {filteredRows.length} metric{filteredRows.length === 1 ? '' : 's'} — KLK VENTURES PRIVATE LIMITED
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search metric..."
                ariaLabel="Search On Grid Data Report"
              />
              <TableExportToolbar
                onCopy={() => {
                  void copyTableDataToClipboard(exportRows, EXPORT_COLUMNS);
                }}
                onExportCSV={() => exportDataToCSV(exportRows, EXPORT_COLUMNS, 'UP_Ongrid_Data_Report')}
                onExportExcel={() => exportDataToExcel(exportRows, EXPORT_COLUMNS, 'UP_Ongrid_Data_Report')}
                onExportPDF={() => printTableData(exportRows, EXPORT_COLUMNS, 'UP On Grid Data Report')}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="ax-table ax-table--hover ax-table-grouped" style={{ whiteSpace: 'nowrap' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>KLK VENTURES PRIVATE LIMITED</th>
                <th colSpan={2} style={{ textAlign: 'center' }}>PHASE 1 2</th>
                <th colSpan={2} style={{ textAlign: 'center' }}>PHASE 3</th>
                <th colSpan={2} className="ongrid-total-col" style={{ textAlign: 'center' }}>TOTAL</th>
              </tr>
              <tr>
                <th aria-label="Metric" />
                <th style={{ textAlign: 'right' }}>SITES</th>
                <th style={{ textAlign: 'right' }}>KWP</th>
                <th style={{ textAlign: 'right' }}>SITES</th>
                <th style={{ textAlign: 'right' }}>KWP</th>
                <th className="ongrid-total-col" style={{ textAlign: 'right' }}>SITES</th>
                <th className="ongrid-total-col" style={{ textAlign: 'right' }}>KWP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)' }}>
                    Loading On Grid Data Report…
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 0 }}>
                    <TableEmptyState
                      title="No Matching Metrics"
                      message="No report rows match your search."
                      onClear={search ? () => setSearch('') : undefined}
                    />
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) =>
                  row.isSection ? (
                    <tr key={row.statusKey} style={{ background: 'var(--ax-surface-subtle, #f8fafc)' }}>
                      <td
                        colSpan={7}
                        className="ax-table__td"
                        style={{
                          fontWeight: 800,
                          letterSpacing: '0.04em',
                          color: 'var(--ax-text-strong)',
                          borderTop: '1px solid var(--ax-border, #e2e8f0)',
                          borderBottom: '1px solid var(--ax-border, #e2e8f0)',
                        }}
                      >
                        {row.label}
                      </td>
                    </tr>
                  ) : (
                    <tr key={row.statusKey} className="ax-table__row">
                      <td
                        className="ax-table__td"
                        style={{
                          fontWeight: row.isSubRow ? 500 : 700,
                          color: 'var(--ax-text-strong)',
                          paddingLeft: row.isSubRow ? 32 : 14,
                        }}
                      >
                        {row.label}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ textAlign: 'right' }}>
                        {num(v12[row.countKey])}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ textAlign: 'right' }}>
                        {num(v12[row.kwKey]).toFixed(2)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ textAlign: 'right' }}>
                        {num(v3[row.countKey])}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num" style={{ textAlign: 'right' }}>
                        {num(v3[row.kwKey]).toFixed(2)}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num ongrid-total-col" style={{ textAlign: 'right', fontWeight: 700, color: '#2559bf' }}>
                        {num(total[row.countKey])}
                      </td>
                      <td className="ax-table__td ax-table__td--num ax-num ongrid-total-col" style={{ textAlign: 'right', fontWeight: 700, color: '#2559bf' }}>
                        {num(total[row.kwKey]).toFixed(2)}
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
