import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MainPortalTableTemplate } from '../../../shared/MainPortalTableTemplate';
import { mainPortalService } from '../../../shared/mainPortalService';
import type { MainPortalModuleConfig, MainPortalRecord } from '../../../shared/mainPortalTypes';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS/Bihar_Main_API';

function formatText(val: unknown, fallback = '—'): string {
  if (val === null || val === undefined || val === '') return fallback;
  const s = String(val).trim();
  return s || fallback;
}

export default function AmcInvoices() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || searchParams.get('siteId') || '';
  const [siteInfo, setSiteInfo] = useState<MainPortalRecord | null>(null);

  useEffect(() => {
    if (!siteId) return;
    let active = true;
    mainPortalService
      .fetchRecord(BIHAR_MAIN_APIS.SRT_DETAIL.editFetch(siteId))
      .then((res) => {
        if (active && res) setSiteInfo(res);
      })
      .catch(() => {
        // Fallback subtitle stays clean if site fetch fails
      });
    return () => {
      active = false;
    };
  }, [siteId]);

  const subtitle = useMemo(() => {
    if (!siteInfo) {
      return siteId ? `Site #${siteId} — AMC Invoice & Payment Schedule` : 'AMC Invoice & Payment Schedule';
    }
    const siteName = formatText(siteInfo.site_name);
    const district = formatText(siteInfo.district);
    const woNo = formatText(siteInfo.wo_no);
    return ;
  }, [siteId, siteInfo]);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `bihar_srt_amc_invoices_${siteId || 'none'}`,
      state: 'bihar',
      stateLabel: 'Bihar',
      category: 'SRT',
      subCategory: 'SRT AMC Sites',
      title: 'SRT AMC Invoices',
      subtitle,
      mode: 'table',
      route: `/main-portal/bihar/srt/amc/invoices${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: siteId ? BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcInvoices(siteId) : '',
      },
      breadcrumbs: [
        { label: 'Bihar', to: '/state/bihar' },
        { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc' },
        { label: 'Invoices' },
      ],
      quickLinks: [
        { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc', tone: 'secondary' },
        ...(siteId
          ? [
              {
                label: 'AMC Details',
                to: `/main-portal/bihar/srt/amc/details?id=${encodeURIComponent(siteId)}`,
                tone: 'primary' as const,
              },
            ]
          : []),
      ],
      kpis: [],
      table: {
        searchPlaceholder: 'Search invoice no., AMC year, status...',
        emptyTitle: 'No AMC Invoices Found',
        emptyMessage: siteId
          ? 'No AMC invoices have been generated for this site yet.'
          : 'No site selected. Please open invoices from SRT AMC Sites.',
        rowIdKey: 'id',
        allowActions: true,
        allowEdit: false,
        allowDelete: false,
        tabs: [],
        columns: [
          {
            key: 'amc_year',
            header: 'AMC Year',
            keys: ['amc_year', 'year', 'amc_no', 'amc'],
            kind: 'strong',
          },
          {
            key: 'due_date',
            header: 'Due Date',
            keys: ['due_date'],
            kind: 'date',
          },
          {
            key: 'visits_completed',
            header: 'Visits Completed',
            keys: ['visits_completed', 'visits_count', 'completed_visits'],
            kind: 'text',
          },
          {
            key: 'invoice_no',
            header: 'Invoice No.',
            keys: ['invoice_no', 'bill_no'],
            kind: 'monospace',
          },
          {
            key: 'invoice_date',
            header: 'Invoice Date',
            keys: ['invoice_date', 'bill_date'],
            kind: 'date',
          },
          {
            key: 'amount',
            header: 'Amount',
            keys: ['amount', 'invoice_amount', 'total_amount'],
            kind: 'text',
          },
          {
            key: 'invoice_status',
            header: 'Invoice Status',
            keys: ['invoice_status', 'status'],
            kind: 'badge',
            badgeMap: {
              '0': { label: 'Pending', tone: 'warning' },
              '1': { label: 'Generated', tone: 'info' },
              '2': { label: 'Approved', tone: 'success' },
              '3': { label: 'Rejected', tone: 'danger' },
              pending: { label: 'Pending', tone: 'warning' },
              generated: { label: 'Generated', tone: 'info' },
              submitted: { label: 'Submitted', tone: 'info' },
              approved: { label: 'Approved', tone: 'success' },
              rejected: { label: 'Rejected', tone: 'danger' },
            },
          },
          {
            key: 'payment_date',
            header: 'Payment Date',
            keys: ['payment_date', 'pay_date'],
            kind: 'date',
          },
          {
            key: 'amount_paid',
            header: 'Amount Paid',
            keys: ['amount_paid', 'paid_amount'],
            kind: 'text',
          },
          {
            key: 'payment_status',
            header: 'Payment Status',
            keys: ['payment_status', 'pay_status'],
            kind: 'badge',
            badgeMap: {
              '0': { label: 'Pending', tone: 'warning' },
              '1': { label: 'Paid', tone: 'success' },
              '2': { label: 'Partially Paid', tone: 'info' },
              '3': { label: 'Rejected', tone: 'danger' },
              pending: { label: 'Pending', tone: 'warning' },
              paid: { label: 'Paid', tone: 'success' },
              partially_paid: { label: 'Partially Paid', tone: 'info' },
              rejected: { label: 'Rejected', tone: 'danger' },
            },
          },
        ],
      },
    }),
    [siteId, subtitle]
  );

  return <MainPortalTableTemplate config={config} />;
}
