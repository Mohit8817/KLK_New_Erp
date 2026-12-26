import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { UP_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import { StatusFeedbackBanners } from '../../shared/mainPortalUi';

const KC_GROUPS = [
  { key: 'KC-1', label: 'KC-1', orderDate: '08-05-2025' },
  { key: 'KC-2', label: 'KC-2', orderDate: '05-06-2025' },
  { key: 'KC-3', label: 'KC-3', orderDate: '00-01-1900' },
  { key: 'KC-4', label: 'KC-4', orderDate: '00-01-1900' },
  { key: 'KC-5', label: 'KC-5', orderDate: '06-08-2025' },
];

const METRIC_ROWS = [
  { label: 'Total Allocated', key: 'allocate' },
  { label: 'Survey Done', key: 'sd_survey_done' },
  { label: 'Material Supplied', key: 'material_supplied' },
  { label: 'Material Not Supplied', key: 'not_supplied' },
  { label: 'Total Installed', key: 'total_installed' },
  { label: 'Pending Installation', key: 'pending_installed' },
  { label: 'Installed With VFD', key: 'total_install_with_vfd' },
  { label: 'Installed Without VFD', key: 'total_install_without_vfd' },
  { label: 'Net Metering Slip Done', key: 'net_metering_slip_done' },
  { label: 'Net Metering Slip Pending', key: 'net_metering_slip_pending' },
  { label: 'Net Metering Done', key: 'net_metering_done' },
  { label: 'Net Metering Pending', key: 'net_metering_pending' },
  { label: 'Sealing Slip Done', key: 'sealing_slip_done' },
  { label: 'Sealing Slip Pending', key: 'sealing_slip_pending' },
  { label: '70% Payment Done (Pay 1)', key: 'pay1_done' },
  { label: '70% Pending (Inst Done)', key: 'pay1_pending_installation_done' },
  { label: '70% Pending (Supply Done)', key: 'pay1_pending_supply_done' },
  { label: '70% Pending (Net Metering Slip Done)', key: 'pay1_pending_net_metering_slip_done' },
  { label: '15% Payment Done (Pay 2)', key: 'pay2_done' },
  { label: '15% Pending (Inst Done)', key: 'pay2_pending_installation_done' },
  { label: '15% Pending (Supply Done)', key: 'pay2_pending_supply_done' },
  { label: '15% Pending (Net Metering Slip Done)', key: 'pay2_pending_net_metering_slip_done' },
];

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isNaN(n) ? 0 : n;
};

export default function MainPortalPage() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [kcMap, setKcMap] = useState<Record<string, Record<string, any>>>({});
  const [totalMetrics, setTotalMetrics] = useState<Record<string, any>>({});

  const loadReport = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchRaw(UP_MAIN_APIS.SWP.PHASE_3_DATA.list!);
      const data = res?.data ?? res ?? {};
      const map: Record<string, Record<string, any>> = {};
      if (Array.isArray(data.kcwise)) {
        data.kcwise.forEach((row: any) => {
          const k = String(row.kc_wise ?? '').trim().toUpperCase();
          if (k) map[k] = row;
        });
      }
      setKcMap(map);
      setTotalMetrics(data.totalkcwise || {});
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load Phase 3 Data Report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleExportCsv = () => {
    const headers = ['Particulars', ...KC_GROUPS.map((g) => g.label), 'TOTAL'];
    const lines = [
      headers.join(','),
      ...METRIC_ROWS.map((m) =>
        [
          `"${m.label}"`,
          ...KC_GROUPS.map((g) => num(kcMap[g.key]?.[m.key])),
          num(totalMetrics[m.key]),
        ].join(',')
      ),
    ];
    const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'up-kusum-c-phase3-report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).replace(/ /g, '-');

  return (
    <div className="ax-page">
      <PageHead
        title="View Phase 3 Data Report Data"
        subtitle="Kusum C • PHASE 3"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'SWP' },
          { label: 'View Phase 3 Data Report Data' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8 }}>
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={handleExportCsv}>
              Export
            </button>
            <Link to="/main-portal/up/swp/kusum-c/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Kusum C Data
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

      <section className="ax-card" aria-label="View Phase 3 Data Report Data">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">Kusum C — PHASE 3</h2>
            <p className="ax-card__subtitle">DATE OF REPORT: {todayLabel}</p>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table
            className="ax-table"
            style={{
              borderCollapse: 'collapse',
              width: '100%',
              minWidth: 820,
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  DATE OF REPORT
                </th>
                <th
                  colSpan={KC_GROUPS.length}
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                  }}
                >
                  Kusum C
                </th>
                <th
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {todayLabel}
                </th>
              </tr>
              <tr>
                <th
                  rowSpan={2}
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  DATE OF ORDER
                </th>
                <th
                  colSpan={KC_GROUPS.length}
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                  }}
                >
                  PHASE 3
                </th>
                <th
                  rowSpan={2}
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                    border: '1px solid var(--ax-border, #e2e8f0)',
                    fontWeight: 700,
                    padding: '10px 12px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  TOTAL
                </th>
              </tr>
              <tr>
                {KC_GROUPS.map((g) => (
                  <th
                    key={g.key}
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      border: '1px solid var(--ax-border, #e2e8f0)',
                      fontWeight: 700,
                      padding: '8px 12px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <div>{g.label}</div>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--ax-text-muted, #64748b)', marginTop: 2 }}>
                      {g.orderDate}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={KC_GROUPS.length + 2}
                    style={{
                      textAlign: 'center',
                      padding: 32,
                      border: '1px solid var(--ax-border, #e2e8f0)',
                    }}
                  >
                    Loading Phase 3 KC Report…
                  </td>
                </tr>
              ) : (
                METRIC_ROWS.map((row) => (
                  <tr key={row.key}>
                    <td style={{ border: '1px solid var(--ax-border, #e2e8f0)', padding: '10px 12px' }}>
                      <strong>{row.label}</strong>
                    </td>
                    {KC_GROUPS.map((g) => (
                      <td
                        key={g.key}
                        style={{
                          textAlign: 'center',
                          border: '1px solid var(--ax-border, #e2e8f0)',
                          padding: '10px 12px',
                        }}
                      >
                        {num(kcMap[g.key]?.[row.key])}
                      </td>
                    ))}
                    <td
                      style={{
                        textAlign: 'center',
                        border: '1px solid var(--ax-border, #e2e8f0)',
                        padding: '10px 12px',
                      }}
                    >
                      <strong>{num(totalMetrics[row.key])}</strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
