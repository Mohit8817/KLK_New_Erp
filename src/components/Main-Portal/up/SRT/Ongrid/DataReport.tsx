import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { UP_MAIN_APIS } from '../../../Main_Portal_APIS';
import { mainPortalService } from '../../../shared/mainPortalService';
import { StatusFeedbackBanners } from '../../../shared/mainPortalUi';

interface ReportRowDef {
  label: string;
  countKey: string;
  kwKey: string;
  statusKey: string;
}

const REPORT_ROWS: ReportRowDef[] = [
  { label: 'Total Sites', countKey: 'site_count', kwKey: 'sum_sites', statusKey: 'total-sites' },
  { label: 'Material Supply Done', countKey: 'supply_done', kwKey: 'supply_kw_done', statusKey: 'supplied' },
  { label: 'Material Supply Pending', countKey: 'supply_not_done', kwKey: 'supply_kw_pending', statusKey: 'not-supplied' },
  { label: 'Installation Done', countKey: 'installation_done', kwKey: 'installation_kw_done', statusKey: 'installation-done' },
  { label: 'Installation Pending', countKey: 'installation_not_done', kwKey: 'installation_kw_pending', statusKey: 'installation-not-done' },
  { label: 'Site With Smart Meter', countKey: 'site_with_smart_meter', kwKey: 'site_with_smart_meter_kw', statusKey: 'already-smart-meter-install' },
  { label: 'Site Without Smart Meter', countKey: 'site_without_smart_meter', kwKey: 'site_without_smart_meter_kw', statusKey: 'site-without-smart-meter' },
  { label: 'Smart Meter Installed', countKey: 'meter_install', kwKey: 'meter_install_kw', statusKey: 'smart-meter-install' },
  { label: 'Smart Meter Pending', countKey: 'meter_not_install', kwKey: 'meter_not_install_kw', statusKey: 'smart-meter-pending' },
  { label: 'Smart Meter Configured', countKey: 'site_configure', kwKey: 'site_configure_kw', statusKey: 'smart-meter-install-and-configure' },
  { label: 'Smart Meter Configuration Pending', countKey: 'site_not_configure', kwKey: 'site_not_configure_kw', statusKey: 'smart-meter-install-and-configuration-pending' },
  { label: 'Normal Meter Installed', countKey: 'site_normal_meter_install', kwKey: 'site_normal_meter_install_kw', statusKey: 'normal-meter-install' },
  { label: 'Normal Meter Pending', countKey: 'site_normal_meter_pending', kwKey: 'site_normal_meter_pending_kw', statusKey: 'normal-meter-pending' },
  { label: 'Billing Completed at District Level', countKey: 'meter_slip_done', kwKey: 'meter_slip_done_kw', statusKey: 'billing-completed-at-district-level' },
  { label: 'Billing Pending at District Level', countKey: 'meter_slip_not_done', kwKey: 'meter_slip_not_done_kw', statusKey: 'billing-pending-at-district-level' },
  { label: 'Smart Meter Billing Completed', countKey: 'meter_slip_done_smart', kwKey: 'meter_slip_done_smart_kw', statusKey: 'smart-meter-billing-completed-at-district-level' },
  { label: 'Smart Meter Billing Pending', countKey: 'smart_meter_slip_pending', kwKey: 'smart_meter_slip_pending_kw', statusKey: 'smart-meter-billing-pending-at-district-level' },
  { label: 'Normal Meter Billing Completed', countKey: 'meter_slip_done_normal', kwKey: 'meter_slip_done_normal_kw', statusKey: 'normal-meter-billing-completed-at-district-level' },
  { label: 'Normal Meter Billing Pending', countKey: 'normal_meter_slip_pending', kwKey: 'normal_meter_slip_pending_kw', statusKey: 'normal-meter-billing-pending-at-district-level' },
];

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isNaN(n) ? 0 : n;
};

export default function MainPortalPage() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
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

  return (
    <div className="ax-page">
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

      <section className="ax-card" aria-label="On Grid Data Report">
        <div className="ax-card__header">
          <div className="ax-card__titles">
            <h2 className="ax-card__title">On Grid Data Report</h2>
            <p className="ax-card__subtitle">KLK VENTURES PRIVATE LIMITED</p>
          </div>
        </div>

        <div className="ax-table-wrap">
          <table className="ax-table">
            <thead>
              <tr>
                <th rowSpan={2} style={{ verticalAlign: 'middle' }}>KLK VENTURES PRIVATE LIMITED</th>
                <th colSpan={2} style={{ textAlign: 'center' }}>PHASE 1 2</th>
                <th colSpan={2} style={{ textAlign: 'center' }}>PHASE 3</th>
                <th colSpan={2} style={{ textAlign: 'center' }}>TOTAL</th>
              </tr>
              <tr>
                <th style={{ textAlign: 'right' }}>SITES</th>
                <th style={{ textAlign: 'right' }}>KWP</th>
                <th style={{ textAlign: 'right' }}>SITES</th>
                <th style={{ textAlign: 'right' }}>KWP</th>
                <th style={{ textAlign: 'right' }}>SITES</th>
                <th style={{ textAlign: 'right' }}>KWP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32 }}>
                    Loading On Grid Data Report…
                  </td>
                </tr>
              ) : (
                REPORT_ROWS.map((row) => (
                  <tr key={row.statusKey}>
                    <td><strong>{row.label}</strong></td>
                    <td style={{ textAlign: 'right' }}>{num(v12[row.countKey])}</td>
                    <td style={{ textAlign: 'right' }}>{num(v12[row.kwKey]).toFixed(2)}</td>
                    <td style={{ textAlign: 'right' }}>{num(v3[row.countKey])}</td>
                    <td style={{ textAlign: 'right' }}>{num(v3[row.kwKey]).toFixed(2)}</td>
                    <td style={{ textAlign: 'right' }}><strong>{num(total[row.countKey])}</strong></td>
                    <td style={{ textAlign: 'right' }}><strong>{num(total[row.kwKey]).toFixed(2)}</strong></td>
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
