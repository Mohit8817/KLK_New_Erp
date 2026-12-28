import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
import { UP_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import { StatusFeedbackBanners } from '../../shared/mainPortalUi';

interface KcGroupDef {
  key: string;
  label: string;
  orderDate: string;
}

const DEFAULT_KC_GROUPS: KcGroupDef[] = [
  { key: 'KC-1', label: 'KC-1', orderDate: '08-05-2025' },
  { key: 'KC-2', label: 'KC-2', orderDate: '05-06-2025' },
  { key: 'KC-3', label: 'KC-3', orderDate: '00-01-1900' },
  { key: 'KC-4', label: 'KC-4', orderDate: '00-01-1900' },
  { key: 'KC-5', label: 'KC-5', orderDate: '06-08-2025' },
];

interface MetricRowDef {
  label: string;
  key: string;
  highlight?: boolean;
}

const METRIC_ROWS: MetricRowDef[] = [
  { label: 'TOTAL QTY OF ORDER', key: 'allocate' },
  { label: 'SUPPLY - SET (DRIVE INCL/ NOT)', key: 'material_supplied' },
  { label: 'PENDING SUPPLY', key: 'not_supplied' },
  { label: 'SYSTEM INSTALL', key: 'total_installed' },
  { label: 'PENDING INSTALLATION VS SUPPLY', key: 'pending_installed', highlight: true },
  { label: 'SYSTEM INSTALL WITH DRIVE', key: 'total_install_with_vfd' },
  { label: 'SYSTEM INSTALL BUT DRIVE PENDING', key: 'total_install_without_vfd' },
  { label: 'NET METERING FEES PAID DONE', key: 'net_metering_slip_done' },
  { label: 'NET METER FEES PENDING VS ORDER', key: 'net_metering_slip_pending', highlight: true },
  { label: 'NET METERING DONE', key: 'net_metering_done' },
  { label: 'NET METER PENDING VS INSTALLED', key: 'net_metering_pending', highlight: true },
  { label: 'SEALING SLIP RECEIVED', key: 'sealing_slip_done' },
  { label: 'SEALING SLIP VS METER INSTALLED', key: 'sealing_slip_pending', highlight: true },
  { label: 'BILLING DONE 70% AT DISTRICT', key: 'pay1_done' },
  { label: 'BILLING DONE 15% AT DISTRICT', key: 'pay2_done' },
  { label: 'BILLING PENDING VS INSTALLED 70%', key: 'pay1_pending_installation_done' },
  { label: 'BILLING PENDING VS SUPPLY 70%', key: 'pay1_pending_supply_done' },
  { label: 'BILLING PENDING VS METER FEES 70%', key: 'pay1_pending_net_metering_slip_done' },
  { label: 'BILLING PENDING VS INSTALLED 15%', key: 'pay2_pending_installation_done' },
  { label: 'BILLING PENDING VS SUPPLY 15%', key: 'pay2_pending_supply_done' },
  { label: 'BILLING PENDING VS NET METER 15%', key: 'pay2_pending_net_metering_slip_done' },
];

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isNaN(n) ? 0 : n;
};

const normKcKey = (v: unknown) => {
  const raw = String(v ?? '').trim().toUpperCase();
  if (!raw) return 'NA';
  const kcMatch = raw.match(/^KC[\s_-]?(\d+)$/);
  return kcMatch ? `KC-${kcMatch[1]}` : raw;
};

const PAGE_CSS = `
  .phase3-report-page .ax-table-grouped {
    border-collapse: collapse;
    width: 100%;
    min-width: 820px;
  }
  .phase3-report-page .ax-table-grouped thead th {
    background: var(--ax-surface-subtle, #f8fafc);
    color: #334155;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    text-align: center;
    vertical-align: middle;
    border: 1px solid var(--ax-border, #e2e8f0);
    padding: 10px 12px;
    white-space: nowrap;
  }
  .phase3-report-page .ax-table-grouped tbody td {
    border: 1px solid var(--ax-border, #e2e8f0);
    padding: 10px 12px;
    font-size: 12.5px;
  }
  .phase3-report-page .phase3-row-highlight td {
    background-color: #e0f2fe !important;
    color: #0f172a !important;
  }
`;

export default function MainPortalPage() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [kcMap, setKcMap] = useState<Record<string, Record<string, any>>>({});
  const [extraKeys, setExtraKeys] = useState<string[]>([]);
  const [totalMetrics, setTotalMetrics] = useState<Record<string, any>>({});

  const loadReport = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await mainPortalService.fetchRaw(UP_MAIN_APIS.SWP.PHASE_3_DATA.list!);
      const data = res?.data ?? res ?? {};
      const map: Record<string, Record<string, any>> = {};
      const defaultSet = new Set(DEFAULT_KC_GROUPS.map((g) => g.key));
      const extras: string[] = [];

      if (Array.isArray(data.kcwise)) {
        data.kcwise.forEach((row: any) => {
          const k = normKcKey(row.kc_wise);
          map[k] = row;
          if (!defaultSet.has(k) && !extras.includes(k)) {
            extras.push(k);
          }
        });
      }

      setKcMap(map);
      setExtraKeys(extras);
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

  const kcColumns = useMemo<KcGroupDef[]>(
    () => [
      ...DEFAULT_KC_GROUPS,
      ...extraKeys.map((k) => ({ key: k, label: k, orderDate: '—' })),
    ],
    [extraKeys]
  );

  const handleExportCsv = () => {
    const headers = ['Particulars', ...kcColumns.map((g) => g.label), 'TOTAL'];
    const lines = [
      headers.join(','),
      ...METRIC_ROWS.map((m) =>
        [
          `"${m.label}"`,
          ...kcColumns.map((g) => num(kcMap[g.key]?.[m.key])),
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

  const todayLabel = new Date()
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .replace(/ /g, '-');

  return (
    <div className="ax-page phase3-report-page">
      <style>{PAGE_CSS}</style>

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
            <button type="button" className="ax-btn ax-btn--secondary ax-btn--sm" onClick={() => void loadReport()}>
              Refresh
            </button>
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
          <table className="ax-table ax-table--hover ax-table-grouped">
            <thead>
              <tr>
                <th>DATE OF REPORT</th>
                <th colSpan={kcColumns.length}>Kusum C</th>
                <th>{todayLabel}</th>
              </tr>
              <tr>
                <th rowSpan={2}>DATE OF ORDER</th>
                <th colSpan={kcColumns.length}>PHASE 3</th>
                <th rowSpan={2}>TOTAL</th>
              </tr>
              <tr>
                {kcColumns.map((g) => (
                  <th key={g.key}>
                    <div>{g.label}</div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 500,
                        color: 'var(--ax-text-muted, #64748b)',
                        marginTop: 2,
                      }}
                    >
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
                    colSpan={kcColumns.length + 2}
                    style={{ textAlign: 'center', padding: 32, color: 'var(--ax-text-muted)' }}
                  >
                    Loading Phase 3 KC Report…
                  </td>
                </tr>
              ) : (
                METRIC_ROWS.map((row) => (
                  <tr
                    key={row.key}
                    className={row.highlight ? 'phase3-row-highlight' : undefined}
                  >
                    <td>
                      <strong>{row.label}</strong>
                    </td>
                    {kcColumns.map((g) => (
                      <td key={g.key} style={{ textAlign: 'center' }} className="ax-num">
                        {num(kcMap[g.key]?.[row.key])}
                      </td>
                    ))}
                    <td style={{ textAlign: 'center' }} className="ax-num">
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
