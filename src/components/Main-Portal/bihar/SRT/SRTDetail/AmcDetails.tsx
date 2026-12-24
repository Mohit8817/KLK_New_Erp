import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MainPortalTableTemplate } from '../../../shared/MainPortalTableTemplate';
import { mainPortalService } from '../../../shared/mainPortalService';
import type { MainPortalModuleConfig, MainPortalRecord } from '../../../shared/mainPortalTypes';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS/Bihar_Main_API';

function txt(val: unknown, fallback = '—'): string {
  if (val === null || val === undefined || val === '') return fallback;
  const s = String(val).trim();
  return s || fallback;
}

const YEAR_OPTIONS = [
  { value: '2026', label: '2026 (Current Year)' },
  { value: '2025', label: '2025' },
  { value: '2024', label: '2024' },
  { value: '2023', label: '2023' },
  { value: '2022', label: '2022' },
  { value: '2021', label: '2021' },
  { value: '2020', label: '2020' },
  { value: 'all', label: 'All Years' },
];

export default function AmcDetails() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || searchParams.get('siteId') || '';
  const [siteInfo, setSiteInfo] = useState<MainPortalRecord | null>(null);
  const [selectedYear, setSelectedYear] = useState('2026');

  useEffect(() => {
    if (!siteId) return;
    let active = true;
    mainPortalService
      .fetchRecord(BIHAR_MAIN_APIS.SRT_DETAIL.editFetch(siteId))
      .then((res: any) => {
        if (active && res) setSiteInfo(res?.srt || res);
      })
      .catch(() => {
        // Keep fallback values if site fetch fails
      });
    return () => {
      active = false;
    };
  }, [siteId]);

  const listEndpoint = useMemo(() => {
    if (!siteId) return '';
    const base = BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcDocumentDetails(siteId);
    if (selectedYear === 'all') return `${base}&year=all`;
    return `${base}&year=${encodeURIComponent(selectedYear)}`;
  }, [siteId, selectedYear]);

  const siteInfoCard = useMemo(
    () => (
      <section className="ax-card" style={{ marginBottom: 16 }}>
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
          <div>
            <h2 className="ax-card__title" style={{ margin: 0 }}>
              Site Information
            </h2>
            <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
              {txt(siteInfo?.site_name, siteId ? `Site #${siteId}` : 'Bihar SRT Site')}
            </p>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/main-portal/bihar/srt/amc" className="ax-btn ax-btn--secondary ax-btn--sm">
              Back to Sites
            </Link>
            {siteId && (
              <Link
                to={`/main-portal/bihar/srt/amc/invoices?id=${encodeURIComponent(siteId)}`}
                className="ax-btn ax-btn--primary ax-btn--sm"
              >
                Invoices
              </Link>
            )}
          </div>
        </div>
        <div className="ax-card__body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '10px 14px',
            }}
          >
            {[
              { label: 'Site Name', value: txt(siteInfo?.site_name) },
              { label: 'District', value: txt(siteInfo?.district) },
              { label: 'Department', value: txt(siteInfo?.dept_name ?? siteInfo?.department) },
              { label: 'Firm Name', value: txt(siteInfo?.firm_name) },
              { label: 'CA No.', value: txt(siteInfo?.ca_no) },
              { label: 'WO No.', value: txt(siteInfo?.wo_no) },
              { label: 'Plant SC', value: txt(siteInfo?.plant_sc ?? siteInfo?.plant_capacity) },
              { label: 'Installation Date', value: txt(siteInfo?.installation_date ?? siteInfo?.inst_date) },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--ax-border-subtle, #e2e8f0)',
                  background: 'var(--ax-surface-subtle, #f8fafc)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
                  {item.label}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0f172a', wordBreak: 'break-word' }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),
    [siteId, siteInfo]
  );

  const yearFilterBar = useMemo(
    () => (
      <div
        style={{
          marginBottom: 14,
          padding: '8px 16px',
          borderRadius: 10,
          border: '1px solid var(--ax-border, #e2e8f0)',
          background: 'var(--ax-surface, #ffffff)',
          boxShadow: 'var(--ax-shadow-xs, 0 1px 2px rgba(15,23,42,0.04))',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', margin: 0 }}>
          AMC Visits - {selectedYear === 'all' ? 'All Years' : selectedYear}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <label htmlFor="amc-visit-year" style={{ fontSize: 12.5, fontWeight: 600, color: '#64748b', margin: 0 }}>
            Year
          </label>
          <select
            id="amc-visit-year"
            className="ax-input"
            style={{ width: 'auto', minWidth: 170, height: 32, padding: '2px 10px', fontSize: 12.5 }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {YEAR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    ),
    [selectedYear]
  );

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `bihar_srt_amc_details_${siteId || 'none'}_${selectedYear}`,
      state: 'bihar',
      stateLabel: 'Bihar',
      category: 'SRT',
      subCategory: 'SRT AMC Sites',
      title: 'AMC Details',
      subtitle: txt(siteInfo?.site_name, siteId ? `Site #${siteId}` : 'AMC Visit Schedule & Compliance'),
      mode: 'table',
      route: `/main-portal/bihar/srt/amc/details${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: listEndpoint,
      },
      breadcrumbs: [
        { label: 'Bihar', to: '/state/bihar' },
        { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc' },
        { label: 'AMC Details' },
      ],
      kpis: [
        {
          key: 'amc_completed',
          label: 'AMC Completed',
          tone: 'emerald',
          icon: 'completed',
          getValue: (summary, rows) => {
            const total = Number(summary.total ?? summary.total_visits ?? (rows.length || 20));
            const done = Number(
              summary.completed ??
                summary.completed_visits ??
                summary.amc_completed ??
                rows.filter((r) => ['1', 'completed', 'done', 'approved'].includes(String(r.status ?? '').toLowerCase())).length
            );
            return `${done} / ${total}`;
          },
          sub: 'Completed / Total Visits',
        },
        {
          key: 'amc_pending',
          label: 'AMC Pending',
          tone: 'amber',
          icon: 'pending',
          getValue: (summary, rows) => {
            if (summary.pending !== undefined) return Number(summary.pending);
            if (summary.pending_visits !== undefined) return Number(summary.pending_visits);
            if (summary.amc_pending !== undefined) return Number(summary.amc_pending);
            const total = Number(summary.total ?? summary.total_visits ?? (rows.length || 20));
            const done = Number(
              summary.completed ??
                summary.completed_visits ??
                summary.amc_completed ??
                rows.filter((r) => ['1', 'completed', 'done', 'approved'].includes(String(r.status ?? '').toLowerCase())).length
            );
            return Math.max(0, total - done);
          },
          sub: 'Remaining AMC Visits',
        },
        {
          key: 'due_this_month',
          label: 'Due This Month',
          tone: 'cyan',
          icon: 'active',
          getValue: (summary) => Number(summary.current ?? summary.due_this_month ?? 0),
          sub: 'Scheduled This Month',
        },
        {
          key: 'overdue',
          label: 'Overdue',
          tone: 'violet',
          icon: 'alert',
          getValue: (summary, rows) => {
            if (summary.overdue !== undefined) return Number(summary.overdue);
            if (summary.overdue_visits !== undefined) return Number(summary.overdue_visits);
            return rows.filter((r) => String(r.status ?? '').toLowerCase() === 'overdue').length;
          },
          sub: 'Past Due Date',
        },
      ],
      table: {
        searchPlaceholder: 'Search visit no., status, completed by...',
        emptyTitle: 'No AMC Visits Found',
        emptyMessage: 'No AMC visits found for the selected year.',
        rowIdKey: 'id',
        allowActions: false,
        allowEdit: false,
        allowDelete: false,
        tabs: [],
        columns: [
          {
            key: 'visit_no',
            header: 'Visit No.',
            keys: ['visit_no', 'visit_number', 'amc_no', 'id'],
            kind: 'strong',
          },
          {
            key: 'amc_year',
            header: 'AMC Year',
            keys: ['amc_year', 'year', 'amc'],
            kind: 'text',
          },
          {
            key: 'due_date',
            header: 'Due Date',
            keys: ['due_date'],
            kind: 'date',
          },
          {
            key: 'status',
            header: 'Status',
            keys: ['status', 'visit_status'],
            kind: 'badge',
            badgeMap: {
              '0': { label: 'Pending', tone: 'warning' },
              '1': { label: 'Completed', tone: 'success' },
              '2': { label: 'Overdue', tone: 'danger' },
              pending: { label: 'Pending', tone: 'warning' },
              completed: { label: 'Completed', tone: 'success' },
              done: { label: 'Completed', tone: 'success' },
              overdue: { label: 'Overdue', tone: 'danger' },
            },
          },
          {
            key: 'visit_date',
            header: 'Visit Date',
            keys: ['visit_date', 'amc_date', 'completed_date'],
            kind: 'date',
          },
          {
            key: 'document_1',
            header: 'Document 1',
            keys: ['document1', 'document_1', 'doc1', 'amc_image1', 'file1'],
            kind: 'image',
          },
          {
            key: 'document_2',
            header: 'Document 2',
            keys: ['document2', 'document_2', 'doc2', 'amc_image2', 'file2'],
            kind: 'image',
          },
          {
            key: 'completed_by',
            header: 'Completed By',
            keys: ['completed_by_name', 'completed_by', 'vendor_name'],
            kind: 'text',
          },
        ],
      },
    }),
    [listEndpoint, selectedYear, siteId, siteInfo]
  );

  return (
    <MainPortalTableTemplate
      config={config}
      aboveKpiSlot={siteInfoCard}
      topFilterSlot={yearFilterBar}
    />
  );
}
