import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../../../shell/PageHead';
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
import { UP_MAIN_APIS } from '../../Main_Portal_APIS';
import { mainPortalService } from '../../shared/mainPortalService';
import { KpiCard, StatusFeedbackBanners, TABLE_PAGE_CSS } from '../../shared/mainPortalUi';

type OpsTab = 'finance' | 'district' | 'vendor' | 'phase';
type BillingTab =
  | 'district_readings'
  | 'site_readings'
  | 'monthly_billing'
  | 'site_yearly'
  | 'bank_comparison'
  | 'district_collection';

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const fmtDec = (v: unknown) =>
  num(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtCurrencyCompact = (v: unknown): string => {
  const n = num(v);
  if (n >= 1e7) return `₹${(n / 1e7).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L`;
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DASHBOARD_CSS = `
  ${TABLE_PAGE_CSS}
  .up-resco-notice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 10px;
    background: linear-gradient(90deg, rgba(37, 89, 191, 0.08), rgba(14, 165, 233, 0.06));
    border: 1px solid rgba(37, 89, 191, 0.18);
    margin-bottom: 16px;
    font-size: 13px;
    color: #1e293b;
  }
  .up-resco-kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }
  .up-resco-charts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 22px;
  }
  @media (max-width: 1280px) {
    .up-resco-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .up-resco-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .up-resco-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .up-resco-charts { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .up-resco-kpis { grid-template-columns: 1fr; }
  }
  .up-resco-chart-card {
    background: var(--ax-surface, #ffffff);
    border: 1px solid var(--ax-border, #e2e8f0);
    border-radius: 14px;
    padding: 16px 18px;
    box-shadow: var(--ax-shadow-sm, 0 1px 3px rgba(15, 23, 42, 0.04));
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .up-resco-chart-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .up-resco-chart-title {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
  }
  .up-resco-chart-sub {
    font-size: 11.5px;
    color: #64748b;
  }
  .up-resco-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    font-size: 11.5px;
    color: #475569;
  }
  .up-resco-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
  }
  .up-resco-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    display: inline-block;
  }
`;

export default function UpRescoDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [volume, setVolume] = useState('all');
  const [bank, setBank] = useState('all');
  const [readingYear, setReadingYear] = useState('2026');

  const [payload, setPayload] = useState<Record<string, any>>({});
  const [opsTab, setOpsTab] = useState<OpsTab>('district');
  const [opsSearch, setOpsSearch] = useState('');
  const [billingTab, setBillingTab] = useState<BillingTab>('district_readings');
  const [billingSearch, setBillingSearch] = useState('');

  const loadDashboard = useCallback(async (vol: string, bnk: string, yr: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const base = UP_MAIN_APIS.DASHBOARDS.RESCO.dashboard!;
      const urlObj = new URL(base, window.location.origin);
      urlObj.searchParams.set('volume', vol);
      if (bnk !== 'all') urlObj.searchParams.set('bank', bnk);
      if (yr) urlObj.searchParams.set('reading_year', yr);
      const endpoint = base.startsWith('http') ? urlObj.toString() : `${urlObj.pathname}${urlObj.search}`;
      const res = await mainPortalService.fetchRaw(endpoint);
      setPayload(res?.data ?? res ?? {});
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load UP Resco Dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(volume, bank, readingYear);
  }, [bank, loadDashboard, readingYear, volume]);

  const volumes = useMemo<string[]>(() => {
    const raw = Array.isArray(payload.vol) ? payload.vol : [];
    return raw.map((v: unknown) => String(v ?? '').trim()).filter(Boolean);
  }, [payload.vol]);

  const banks = useMemo<string[]>(() => {
    const raw = Array.isArray(payload.banks) ? payload.banks : [];
    return raw.map((b: unknown) => String(b ?? '').trim()).filter(Boolean);
  }, [payload.banks]);

  const query = useMemo<Record<string, any>>(
    () => (payload.query && typeof payload.query === 'object' ? payload.query : {}),
    [payload.query]
  );

  const financewise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.financewise) ? payload.financewise : []),
    [payload.financewise]
  );
  const districtwise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.districtwise) ? payload.districtwise : []),
    [payload.districtwise]
  );
  const vendorwise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.vendorwise) ? payload.vendorwise : []),
    [payload.vendorwise]
  );
  const phasewise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.phasewise) ? payload.phasewise : []),
    [payload.phasewise]
  );
  const districtBillReadings = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.districtwise_bill_readings) ? payload.districtwise_bill_readings : []),
    [payload.districtwise_bill_readings]
  );
  const siteBillReadings = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.sitewise_bill_readings) ? payload.sitewise_bill_readings : []),
    [payload.sitewise_bill_readings]
  );
  const monthsData = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.months) ? payload.months : []),
    [payload.months]
  );
  const siteYearlyReadings = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.sitewise_yearly_readings) ? payload.sitewise_yearly_readings : []),
    [payload.sitewise_yearly_readings]
  );
  const bankwise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.bankwise) ? payload.bankwise : []),
    [payload.bankwise]
  );
  const billingDistrictwise = useMemo<Record<string, any>[]>(
    () => (Array.isArray(payload.billing_districtwise) ? payload.billing_districtwise : []),
    [payload.billing_districtwise]
  );

  // ── Operations Breakdown Table ─────────────────────────────────────────────
  const opsSource = useMemo(() => {
    const map: Record<OpsTab, Record<string, any>[]> = {
      finance: financewise,
      district: districtwise,
      vendor: vendorwise,
      phase: phasewise,
    };
    const list = map[opsTab];
    const q = opsSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      const label =
        opsTab === 'finance'
          ? r.finance_by
          : opsTab === 'district'
          ? r.district
          : opsTab === 'vendor'
          ? r.vendor_name ?? r.inst_vendor
          : r.phase;
      return String(label ?? '').toLowerCase().includes(q);
    });
  }, [districtwise, financewise, opsSearch, opsTab, phasewise, vendorwise]);

  const opsPag = usePagination({ data: opsSource, initialPageSize: 10 });
  const opsLabelHeader =
    opsTab === 'finance'
      ? 'Finance By'
      : opsTab === 'district'
      ? 'District'
      : opsTab === 'vendor'
      ? 'Vendor Name'
      : 'Phase';

  const opsGetLabel = (r: Record<string, any>) => {
    if (opsTab === 'finance') return String(r.finance_by || 'NA');
    if (opsTab === 'district') return String(r.district || 'Unknown');
    if (opsTab === 'vendor') return String(r.vendor_name || r.inst_vendor || 'NA');
    return String(r.phase || 'NA');
  };

  const opsExportCols = useMemo<ExportColumn<Record<string, any>>[]>(
    () => [
      { header: opsLabelHeader, accessor: (r) => opsGetLabel(r) },
      { header: 'Installed', accessor: (r) => num(r.installed) },
      { header: 'Material Supplied', accessor: (r) => num(r.material_done) },
      { header: 'Material Pending', accessor: (r) => num(r.material_pending) },
      { header: 'DOC Submit', accessor: (r) => num(r.doc_submit) },
      { header: 'DOC Pending', accessor: (r) => num(r.doc_pending) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [opsLabelHeader, opsTab]
  );

  // ── Billing & Readings Table ───────────────────────────────────────────────
  const billingSource = useMemo(() => {
    const map: Record<BillingTab, Record<string, any>[]> = {
      district_readings: districtBillReadings,
      site_readings: siteBillReadings,
      monthly_billing: monthsData,
      site_yearly: siteYearlyReadings,
      bank_comparison: bankwise,
      district_collection: billingDistrictwise,
    };
    const list = map[billingTab];
    const q = billingSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) =>
      Object.values(r).some((v) => v !== null && v !== undefined && String(v).toLowerCase().includes(q))
    );
  }, [
    bankwise,
    billingDistrictwise,
    billingSearch,
    billingTab,
    districtBillReadings,
    monthsData,
    siteBillReadings,
    siteYearlyReadings,
  ]);

  const billingPag = usePagination({ data: billingSource, initialPageSize: 10 });

  // ── Chart Computations ─────────────────────────────────────────────────────
  const barChartItems = useMemo(() => districtwise.slice(0, 8), [districtwise]);
  const barMax = useMemo(() => {
    const vals = barChartItems.flatMap((d) => [num(d.installed), num(d.material_done), num(d.doc_submit)]);
    return Math.max(1, ...vals);
  }, [barChartItems]);

  const donutSegments = useMemo(() => {
    const installed = num(query.installed);
    const matDone = num(query.material_done);
    const docDone = num(query.doc_submit);
    const docPend = num(query.doc_pending);
    const total = Math.max(1, installed + matDone + docDone + docPend);
    const items = [
      { label: 'Installed', value: installed, color: '#2559bf' },
      { label: 'Material Supplied', value: matDone, color: '#06b6d4' },
      { label: 'DOC Submit', value: docDone, color: '#10b981' },
      { label: 'DOC Pending', value: docPend, color: '#f59e0b' },
    ];
    let offset = 0;
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    return items.map((seg) => {
      const len = (seg.value / total) * circumference;
      const out = { ...seg, len, offset, circumference, radius };
      offset += len;
      return out;
    });
  }, [query]);

  const linePoints = useMemo(() => {
    const pts = monthsData.length
      ? monthsData.map((m, i) => ({
          label: String(m.label || MONTH_LABELS[i] || i + 1),
          sites: num(m.sites),
          readings: num(m.readings),
        }))
      : MONTH_LABELS.map((label) => ({ label, sites: 0, readings: 0 }));
    const maxVal = Math.max(1, ...pts.map((p) => Math.max(p.sites, p.readings)));
    return { pts, maxVal };
  }, [monthsData]);

  const totalBilled = num(payload.total_amount);
  const totalPaid = num(payload.total_paid);
  const outstanding = Math.max(0, totalBilled - totalPaid);

  const billingCols = useMemo<ExportColumn<Record<string, any>>[]>(() => {
    if (billingTab === 'district_readings') {
      return [
        { header: 'District', accessor: (r) => r.district || '—' },
        { header: 'Installed', accessor: (r) => num(r.total_site) },
        { header: 'Bills', accessor: (r) => num(r.total_bills) },
        { header: 'Readings', accessor: (r) => num(r.total_readings) },
        { header: 'Sites With Readings', accessor: (r) => num(r.sites_with_readings) },
        { header: 'Previous Reading', accessor: (r) => fmtDec(r.total_previous_reading) },
        { header: 'Current Reading', accessor: (r) => fmtDec(r.total_current_reading) },
        { header: 'Generated', accessor: (r) => fmtDec(r.total_generated_reading) },
        { header: 'Amount', accessor: (r) => fmtDec(r.total_reading_amount) },
      ];
    }
    if (billingTab === 'site_readings') {
      return [
        { header: 'Site', accessor: (r) => r.site_name || '—' },
        { header: 'District', accessor: (r) => r.district || '—' },
        { header: 'Volume', accessor: (r) => r.volume || '—' },
        { header: 'Bills', accessor: (r) => num(r.total_bills) },
        { header: 'Readings', accessor: (r) => num(r.total_readings) },
        { header: 'Previous Reading', accessor: (r) => fmtDec(r.total_previous_reading) },
        { header: 'Current Reading', accessor: (r) => fmtDec(r.total_current_reading) },
        { header: 'Generated', accessor: (r) => fmtDec(r.total_generated_reading) },
        { header: 'Amount', accessor: (r) => fmtDec(r.total_reading_amount) },
      ];
    }
    if (billingTab === 'monthly_billing') {
      return [
        { header: 'Month', accessor: (r) => r.label || '—' },
        { header: 'Sites Read', accessor: (r) => num(r.sites) },
        { header: 'Readings', accessor: (r) => num(r.readings) },
        { header: 'Generated', accessor: (r) => fmtDec(r.generated) },
        { header: 'Payment', accessor: (r) => fmtDec(r.amount) },
      ];
    }
    if (billingTab === 'site_yearly') {
      return [
        { header: 'Site', accessor: (r) => r.site_name || '—' },
        { header: 'District', accessor: (r) => r.district || '—' },
        { header: 'Bank', accessor: (r) => r.bank || 'NA' },
        { header: 'Volume', accessor: (r) => r.volume || '—' },
        ...MONTH_LABELS.map((m, idx) => ({
          header: m,
          accessor: (r: Record<string, any>) => num(r.months?.[String(idx + 1)]),
        })),
        { header: 'Generated', accessor: (r) => fmtDec(r.generated) },
        { header: 'Payment', accessor: (r) => fmtDec(r.total) },
      ];
    }
    if (billingTab === 'bank_comparison') {
      return [
        { header: 'Bank', accessor: (r) => r.finance_by || 'NA' },
        { header: 'Installed', accessor: (r) => num(r.installed_sites) },
        { header: 'Sites Billed', accessor: (r) => num(r.sites_billed) },
        { header: 'No Reading', accessor: (r) => Math.max(0, num(r.installed_sites) - num(r.sites_billed)) },
        { header: 'Bills', accessor: (r) => num(r.total_bills) },
        { header: 'Readings', accessor: (r) => num(r.total_readings) },
        { header: 'Generated', accessor: (r) => fmtDec(r.generated) },
        { header: 'Payment', accessor: (r) => fmtDec(r.amount) },
      ];
    }
    return [
      { header: 'District', accessor: (r) => r.district || '—' },
      { header: 'Installed', accessor: (r) => num(r.installed_sites) },
      { header: 'Sites Billed', accessor: (r) => num(r.sites_billed) },
      { header: 'No Reading', accessor: (r) => Math.max(0, num(r.installed_sites) - num(r.sites_billed)) },
      { header: 'Readings', accessor: (r) => num(r.total_readings) },
      { header: 'Generated', accessor: (r) => fmtDec(r.generated) },
      { header: 'Payment', accessor: (r) => fmtDec(r.amount) },
    ];
  }, [billingTab]);

  return (
    <div className="ax-page solar-erp-page">
      <style>{DASHBOARD_CSS}</style>

      <PageHead
        title="Resco Dashboard"
        subtitle="Track, Manage & Monitor Resco Installation Efficiently"
        breadcrumbs={[
          { label: 'ERP Dashboard', href: '/' },
          { label: 'Uttar Pradesh', href: '/state/up' },
          { label: 'Dashboard' },
          { label: 'Resco Dashboard' },
        ]}
        actions={
          <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by Volume"
              className="ax-input"
              style={{ width: 'auto', minWidth: 120, height: 32, padding: '2px 10px', fontSize: 12.5 }}
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
            >
              <option value="all">All Volume</option>
              {volumes.map((v) => (
                <option key={v} value={v}>
                  Volume {v}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by Bank"
              className="ax-input"
              style={{ width: 'auto', minWidth: 115, height: 32, padding: '2px 10px', fontSize: 12.5 }}
              value={bank}
              onChange={(e) => setBank(e.target.value)}
            >
              <option value="all">All Banks</option>
              {banks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <select
              aria-label="Reading Year"
              className="ax-input"
              style={{ width: 'auto', minWidth: 105, height: 32, padding: '2px 10px', fontSize: 12.5 }}
              value={readingYear}
              onChange={(e) => setReadingYear(e.target.value)}
            >
              {['2026', '2025', '2024', '2023', '2022'].map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="ax-btn ax-btn--secondary ax-btn--sm"
              onClick={() => void loadDashboard(volume, bank, readingYear)}
            >
              Sync Data
            </button>
            <Link to="/main-portal/up/srt/resco/view" className="ax-btn ax-btn--primary ax-btn--sm" style={{ textDecoration: 'none' }}>
              View Resco Sites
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

      {/* Live Notice */}
      <div className="up-resco-notice">
        <span>
          <strong>Notice:</strong> Resco installation tracking is live.{' '}
          <strong>{num(payload.total_resco_sites ?? query.total_site)}</strong> sites, survey done{' '}
          <strong>{num(query.survey_done)}</strong>.
        </span>
        <span style={{ fontSize: 12, color: '#475569' }}>
          Reading Year: <strong>{readingYear}</strong> • Workable Sites:{' '}
          <strong>{num(payload.workableSites)}</strong>
        </span>
      </div>

      {/* 12 KPI Cards */}
      <div className="up-resco-kpis">
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Total Sites"
          value={num(payload.total_resco_sites ?? query.total_site)}
          sub="All Volume Total Sites"
          onClick={() => navigate('/main-portal/up/srt/resco/view')}
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Survey Done"
          value={num(query.survey_done)}
          sub={`${num(query.survey_load_done).toLocaleString('en-IN')} KW Survey Done`}
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Installed"
          value={num(query.installed)}
          sub={`${num(query.install_load_done).toLocaleString('en-IN')} KW Installed`}
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="Workable Site"
          value={num(payload.workableSites)}
          sub={`${num(query.install_load_done).toLocaleString('en-IN')} KW Ready`}
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Commissioned"
          value={num(query.commissioned_done)}
          sub={`${num(query.commissioned_done_capacity)} KW of Installed`}
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="Handover Pending"
          value={num(query.doc_pending)}
          sub={`${num(query.doc_load_pending).toLocaleString('en-IN')} KW of Installed`}
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Material Status"
          value={`${num(query.material_done)} / ${num(query.material_pending)}`}
          sub="Supplied / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="violet"
          label="DOC Status"
          value={`${num(query.doc_submit)} / ${num(query.doc_pending)}`}
          sub="Submit / Pending"
        />
        <KpiCard
          icon={<span />}
          tone="accent"
          label="Total Billed"
          value={fmtCurrencyCompact(totalBilled)}
          sub={`${num(payload.sites_billed)} Sites billed (${readingYear})`}
        />
        <KpiCard
          icon={<span />}
          tone="emerald"
          label="Payment Received"
          value={fmtCurrencyCompact(totalPaid)}
          sub={`${totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0}% Collected`}
        />
        <KpiCard
          icon={<span />}
          tone="amber"
          label="Outstanding"
          value={fmtCurrencyCompact(outstanding)}
          sub="Billed, not yet paid"
        />
        <KpiCard
          icon={<span />}
          tone="cyan"
          label="Bills Verified"
          value={num(payload.total_resco_bill_generate)}
          sub={`Monthly Verified: ${num(payload.monthly_resco_bill_generate)}`}
        />
      </div>

      {/* 3 Professional SVG Charts: Bar Chart, Pie/Donut Chart, Line Chart */}
      <div className="up-resco-charts">
        {/* 1. District Wise Bar Chart */}
        <div className="up-resco-chart-card">
          <div className="up-resco-chart-head">
            <h3 className="up-resco-chart-title">District Wise Progress</h3>
            <span className="up-resco-chart-sub">Bar Chart</span>
          </div>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 360 180" style={{ width: '100%', height: 180, display: 'block' }}>
              {[0, 0.5, 1].map((t) => {
                const y = 140 - t * 110;
                return (
                  <g key={t}>
                    <line x1={24} y1={y} x2={348} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <text x={4} y={y + 4} fontSize={9} fill="#64748b">
                      {Math.round(barMax * t)}
                    </text>
                  </g>
                );
              })}
              {barChartItems.length === 0 ? (
                <text x={180} y={92} textAnchor="middle" fontSize={11} fill="#94a3b8">
                  No district data
                </text>
              ) : (
                barChartItems.map((d, idx) => {
                  const groupW = 320 / Math.max(1, barChartItems.length);
                  const gx = 28 + idx * groupW;
                  const bw = Math.min(10, Math.max(5, groupW / 4.5));
                  const h1 = (num(d.installed) / barMax) * 110;
                  const h2 = (num(d.material_done) / barMax) * 110;
                  const h3 = (num(d.doc_submit) / barMax) * 110;
                  const label = String(d.district || '').slice(0, 7);
                  return (
                    <g key={idx}>
                      <rect x={gx} y={140 - h1} width={bw} height={Math.max(2, h1)} rx={2} fill="#2559bf" />
                      <rect x={gx + bw + 2} y={140 - h2} width={bw} height={Math.max(2, h2)} rx={2} fill="#06b6d4" />
                      <rect x={gx + (bw + 2) * 2} y={140 - h3} width={bw} height={Math.max(2, h3)} rx={2} fill="#10b981" />
                      <text x={gx + bw * 1.5} y={156} textAnchor="middle" fontSize={9} fill="#475569">
                        {label}
                      </text>
                    </g>
                  );
                })
              )}
            </svg>
          </div>
          <div className="up-resco-legend">
            <span className="up-resco-legend-item">
              <span className="up-resco-dot" style={{ background: '#2559bf' }} /> Installed
            </span>
            <span className="up-resco-legend-item">
              <span className="up-resco-dot" style={{ background: '#06b6d4' }} /> Material
            </span>
            <span className="up-resco-legend-item">
              <span className="up-resco-dot" style={{ background: '#10b981' }} /> DOC Submit
            </span>
          </div>
        </div>

        {/* 2. Installed & DOC Pie/Donut Chart */}
        <div className="up-resco-chart-card">
          <div className="up-resco-chart-head">
            <h3 className="up-resco-chart-title">Installed &amp; DOC Breakdown</h3>
            <span className="up-resco-chart-sub">Pie / Donut Chart</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, flexWrap: 'wrap', flex: 1 }}>
            <svg viewBox="0 0 140 140" style={{ width: 148, height: 148, flexShrink: 0 }}>
              <circle cx={70} cy={70} r={54} fill="none" stroke="#f1f5f9" strokeWidth={18} />
              {donutSegments.map((s) => (
                <circle
                  key={s.label}
                  cx={70}
                  cy={70}
                  r={s.radius}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={18}
                  strokeDasharray={`${s.len} ${s.circumference - s.len}`}
                  strokeDashoffset={-s.offset}
                  transform="rotate(-90 70 70)"
                />
              ))}
              <text x={70} y={66} textAnchor="middle" fontSize={18} fontWeight={800} fill="#0f172a">
                {num(query.installed)}
              </text>
              <text x={70} y={82} textAnchor="middle" fontSize={10} fill="#64748b">
                Installed
              </text>
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {donutSegments.map((s) => (
                <div key={s.label} className="up-resco-legend-item" style={{ justifyContent: 'space-between', minWidth: 140 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="up-resco-dot" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <strong style={{ color: '#0f172a' }}>{s.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Monthly Billing & Readings Line Chart */}
        <div className="up-resco-chart-card">
          <div className="up-resco-chart-head">
            <h3 className="up-resco-chart-title">Monthly Readings Trend ({readingYear})</h3>
            <span className="up-resco-chart-sub">Line Chart</span>
          </div>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 360 180" style={{ width: '100%', height: 180, display: 'block' }}>
              {[0, 0.5, 1].map((t) => {
                const y = 140 - t * 110;
                return (
                  <g key={t}>
                    <line x1={26} y1={y} x2={348} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                    <text x={4} y={y + 4} fontSize={9} fill="#64748b">
                      {Math.round(linePoints.maxVal * t)}
                    </text>
                  </g>
                );
              })}
              {(() => {
                const step = 310 / Math.max(1, linePoints.pts.length - 1);
                const readingsPoly = linePoints.pts
                  .map((p, i) => `${32 + i * step},${140 - (p.readings / linePoints.maxVal) * 110}`)
                  .join(' ');
                const sitesPoly = linePoints.pts
                  .map((p, i) => `${32 + i * step},${140 - (p.sites / linePoints.maxVal) * 110}`)
                  .join(' ');
                return (
                  <>
                    <polyline fill="none" stroke="#2559bf" strokeWidth={2.4} points={readingsPoly} />
                    <polyline fill="none" stroke="#10b981" strokeWidth={2.2} strokeDasharray="4 2" points={sitesPoly} />
                    {linePoints.pts.map((p, i) => {
                      const cx = 32 + i * step;
                      const cy = 140 - (p.readings / linePoints.maxVal) * 110;
                      return (
                        <g key={p.label}>
                          <circle cx={cx} cy={cy} r={3} fill="#2559bf" />
                          <text x={cx} y={156} textAnchor="middle" fontSize={8.5} fill="#475569">
                            {p.label}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
          <div className="up-resco-legend">
            <span className="up-resco-legend-item">
              <span className="up-resco-dot" style={{ background: '#2559bf' }} /> Readings
            </span>
            <span className="up-resco-legend-item">
              <span className="up-resco-dot" style={{ background: '#10b981' }} /> Sites Read
            </span>
          </div>
        </div>
      </div>

      {/* Section A: Operations Breakdown Tabs (Finance / District / Vendor / Phase) */}
      <div className="asw-bifurcation-row" style={{ marginBottom: 12 }}>
        {(
          [
            { key: 'district', label: `District Wise (${districtwise.length})` },
            { key: 'finance', label: `Finance Wise (${financewise.length})` },
            { key: 'vendor', label: `Vendor Wise (${vendorwise.length})` },
            { key: 'phase', label: `Phase Wise (${phasewise.length})` },
          ] as { key: OpsTab; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            className={`asw-pill-btn ${opsTab === t.key ? 'active ax-btn--primary' : ''}`}
            onClick={() => {
              setOpsTab(t.key);
              opsPag.setPage(1);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="ax-card ax-col--12" style={{ marginBottom: 22 }} aria-label="Resco Operations Summary">
        <div
          className="ax-card__header"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
        >
          <div className="ax-card__titles">
            <h2 className="ax-card__title">{opsLabelHeader} Wise</h2>
            <p className="ax-card__subtitle">
              Installed sites, material and DOC by {opsLabelHeader.toLowerCase()} ({opsSource.length} rows)
            </p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
              <SearchInput
                value={opsSearch}
                onChange={(v) => {
                  setOpsSearch(v);
                  opsPag.setPage(1);
                }}
                placeholder={`Search ${opsLabelHeader.toLowerCase()}...`}
                ariaLabel={`Search ${opsLabelHeader}`}
              />
              <TableExportToolbar
                onCopy={() => {
                  void copyTableDataToClipboard(opsSource, opsExportCols);
                }}
                onExportCSV={() => exportDataToCSV(opsSource, opsExportCols, `UP_Resco_${opsTab}`)}
                onExportExcel={() => exportDataToExcel(opsSource, opsExportCols, `UP_Resco_${opsTab}`)}
                onExportPDF={() => printTableData(opsSource, opsExportCols, `UP Resco — ${opsLabelHeader} Wise`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                <th className="ax-table__th">Sr. No.</th>
                <th className="ax-table__th">{opsLabelHeader}</th>
                <th className="ax-table__th ax-table__th--num">Installed</th>
                <th className="ax-table__th ax-table__th--num">Material Supplied</th>
                <th className="ax-table__th ax-table__th--num">Material Pending</th>
                <th className="ax-table__th ax-table__th--num">DOC Submit</th>
                <th className="ax-table__th ax-table__th--num">DOC Pending</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                    Loading Resco operations…
                  </td>
                </tr>
              ) : opsPag.paged.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 0 }}>
                    <TableEmptyState title="No Records Found" message="No breakdown data available." />
                  </td>
                </tr>
              ) : (
                opsPag.paged.map((r, idx) => (
                  <tr key={idx} className="ax-table__row">
                    <td className="ax-table__td ax-num">{(opsPag.curPage - 1) * opsPag.pageSize + idx + 1}</td>
                    <td className="ax-table__td" style={{ fontWeight: 700, color: '#0f172a' }}>{opsGetLabel(r)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(r.installed)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_done)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(r.material_pending)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(r.doc_submit)}</td>
                    <td className="ax-table__td ax-table__td--num ax-num">{num(r.doc_pending)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid var(--ax-border, #e2e8f0)' }}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={opsPag.curPage}
              totalItems={opsPag.totalItems}
              pageSize={opsPag.pageSize}
              onPageChange={opsPag.setPage}
              onPageSizeChange={(s) => {
                opsPag.setPageSize(s);
                opsPag.setPage(1);
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </div>
        </div>
      </section>

      {/* Section B: Billing & Readings Tabs */}
      <div className="asw-bifurcation-row" style={{ marginBottom: 12 }}>
        {(
          [
            { key: 'district_readings', label: `District Bill Readings (${districtBillReadings.length})` },
            { key: 'site_readings', label: `Site Bill Readings (${siteBillReadings.length})` },
            { key: 'monthly_billing', label: `Monthly Billing ${readingYear}` },
            { key: 'site_yearly', label: `Site Yearly Readings ${readingYear}` },
            { key: 'bank_comparison', label: `Funding Bank Comparison (${bankwise.length})` },
            { key: 'district_collection', label: `District Wise Collection (${billingDistrictwise.length})` },
          ] as { key: BillingTab; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            className={`asw-pill-btn ${billingTab === t.key ? 'active ax-btn--primary' : ''}`}
            onClick={() => {
              setBillingTab(t.key);
              billingPag.setPage(1);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="ax-card ax-col--12" id="monthly-billing" aria-label="Resco Billing & Readings">
        <div
          className="ax-card__header"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
        >
          <div className="ax-card__titles">
            <h2 className="ax-card__title">
              {billingTab === 'district_readings'
                ? 'District Bill Readings'
                : billingTab === 'site_readings'
                ? 'Site Bill Readings'
                : billingTab === 'monthly_billing'
                ? `Monthly Billing ${readingYear}`
                : billingTab === 'site_yearly'
                ? `Site Yearly Readings ${readingYear}`
                : billingTab === 'bank_comparison'
                ? `Funding Bank Comparison ${readingYear}`
                : `District Wise Collection ${readingYear}`}
            </h2>
            <p className="ax-card__subtitle">Showing {billingSource.length} record{billingSource.length === 1 ? '' : 's'}</p>
          </div>
          <div className="ax-card__actions">
            <div className="ax-cluster" style={{ gap: 8, flexWrap: 'wrap' }}>
              <SearchInput
                value={billingSearch}
                onChange={(v) => {
                  setBillingSearch(v);
                  billingPag.setPage(1);
                }}
                placeholder="Search billing records..."
                ariaLabel="Search billing records"
              />
              <TableExportToolbar
                onCopy={() => {
                  void copyTableDataToClipboard(billingSource, billingCols);
                }}
                onExportCSV={() => exportDataToCSV(billingSource, billingCols, `UP_Resco_${billingTab}`)}
                onExportExcel={() => exportDataToExcel(billingSource, billingCols, `UP_Resco_${billingTab}`)}
                onExportPDF={() => printTableData(billingSource, billingCols, `UP Resco — ${billingTab}`)}
              />
            </div>
          </div>
        </div>

        <div className="ax-table-wrap" style={{ overflowX: 'auto' }}>
          <table className="ax-table ax-table--hover" style={{ whiteSpace: 'nowrap' }}>
            <thead className="ax-table__head">
              <tr>
                {billingTab !== 'monthly_billing' && <th className="ax-table__th">Sr. No.</th>}
                {billingCols.map((c) => (
                  <th key={c.header} className="ax-table__th">
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={billingCols.length + 1} style={{ textAlign: 'center', padding: 28, color: 'var(--ax-text-muted)' }}>
                    Loading billing data…
                  </td>
                </tr>
              ) : billingPag.paged.length === 0 ? (
                <tr>
                  <td colSpan={billingCols.length + 1} style={{ padding: 0 }}>
                    <TableEmptyState title="No Billing Data Found" message="No billing or reading records returned." />
                  </td>
                </tr>
              ) : (
                billingPag.paged.map((r, idx) => (
                  <tr key={idx} className="ax-table__row">
                    {billingTab !== 'monthly_billing' && (
                      <td className="ax-table__td ax-num">{(billingPag.curPage - 1) * billingPag.pageSize + idx + 1}</td>
                    )}
                    {billingCols.map((c) => (
                      <td key={c.header} className="ax-table__td ax-num">
                        {String(typeof c.accessor === 'function' ? c.accessor(r, idx) : r[c.accessor] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="ax-card__footer" style={{ padding: '12px 16px', borderTop: '1px solid var(--ax-border, #e2e8f0)' }}>
          <div className="ula-pagination-left">
            <Pagination
              currentPage={billingPag.curPage}
              totalItems={billingPag.totalItems}
              pageSize={billingPag.pageSize}
              onPageChange={billingPag.setPage}
              onPageSizeChange={(s) => {
                billingPag.setPageSize(s);
                billingPag.setPage(1);
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
