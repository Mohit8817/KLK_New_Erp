import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ACTION_ICONS, ActionBadgeIcon, MainPortalTableTemplate } from '../../shared';
import type { MainPortalModuleConfig } from '../../shared/mainPortalTypes';
import { JAMMU_MAIN_APIS } from '../../Main_Portal_APIS';

export default function ViewAmc() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const siteNameParam = searchParams.get('name') || '';

  const listEndpoint = useMemo(() => {
    if (siteId) return JAMMU_MAIN_APIS.SRT_70MW.AMC.actions!.amcDetails(siteId);
    return JAMMU_MAIN_APIS.SRT_70MW.AMC.list;
  }, [siteId]);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `jammu_srt70mw_view_amc_${siteId || 'all'}`,
      state: 'jammu',
      stateLabel: 'Jammu',
      category: 'Jammu SRT70MW AMC',
      subCategory: 'AMC Details',
      title: 'View jammu SRT70MW AMC',
      subtitle: siteNameParam ? `View AMC Deatils — ${siteNameParam}` : siteId ? `View AMC Deatils — Site #${siteId}` : 'View AMC Deatils',
      mode: 'table',
      route: `/main-portal/jammu/srt-70mw/view-amc${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      addRoute: `/main-portal/jammu/srt-70mw/add-amc${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: listEndpoint,
      },
      breadcrumbs: [
        { label: 'ERP Dashboard', href: '/' },
        { label: 'Jammu', href: '/state/jammu' },
        { label: 'Jammu SRT 70MW', href: '/main-portal/jammu/srt-70mw/view' },
        { label: 'View jammu SRT70MW AMC' },
      ],
      table: {
        searchPlaceholder: 'Search AMC type, site name, beneficiary...',
        emptyTitle: 'No AMC Records Found',
        emptyMessage: 'No AMC entries have been recorded for this site yet.',
        rowIdKey: 'id',
        allowActions: true,
        allowEdit: false,
        allowDelete: false,
        columns: [
          { key: 'amc_type', header: 'AMC Type', keys: ['amc', 'amc_type', 'amc_name'], kind: 'strong' },
          {
            key: 'site_name',
            header: 'Site Name',
            keys: ['site_name', 'beneficiary_site'],
            kind: 'strong',
            render: (r) => String(r.site_name || r.beneficiary_site || siteNameParam || '—'),
          },
          { key: 'beneficiary_name', header: 'Beneficiary Name', keys: ['amc_beneficiary_name', 'beneficiary_name'] },
          { key: 'contact_number', header: 'Contact Number', keys: ['amc_beneficiary_contact', 'beneficiary_contact', 'contact_number'], kind: 'monospace' },
          { key: 'latitude', header: 'Latitude', keys: ['amc_latitude', 'latitude'], kind: 'monospace' },
          { key: 'longitude', header: 'Longitude', keys: ['amc_longitude', 'longitude'], kind: 'monospace' },
          { key: 'date', header: 'Date', keys: ['amc_date', 'date', 'created_at'], kind: 'date' },
          { key: 'amc_remarks', header: 'Amc Remarks', keys: ['amc_remark', 'amc_remarks', 'remarks'], kind: 'clamp' },
          { key: 'document_1', header: 'Document 1', keys: ['amc_doc1', 'document_1', 'doc1'], kind: 'image' },
          { key: 'document_2', header: 'Document 2', keys: ['amc_doc2', 'document_2', 'doc2'], kind: 'image' },
        ],
      },
    }),
    [listEndpoint, siteId, siteNameParam]
  );

  return (
    <MainPortalTableTemplate
      config={config}
      aboveKpiSlot={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12 }}>
          <Link to="/main-portal/jammu/srt-70mw/view" className="ax-btn ax-btn--secondary ax-btn--sm">
            ← Back to View Data
          </Link>
        </div>
      }
      renderExtraActions={(row) => {
        const amcId = String(row.id ?? '');
        if (!amcId) return null;
        return (
          <ActionBadgeIcon
            icon={ACTION_ICONS.edit}
            tone="warning"
            title="Edit AMC"
            onClick={() =>
              navigate(
                `/main-portal/jammu/srt-70mw/add-amc?amcId=${encodeURIComponent(amcId)}${siteId ? `&id=${encodeURIComponent(siteId)}` : ''}`
              )
            }
          />
        );
      }}
    />
  );
}
