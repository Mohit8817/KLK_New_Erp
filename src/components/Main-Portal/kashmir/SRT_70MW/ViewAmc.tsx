import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ACTION_ICONS, ActionBadgeIcon, MainPortalTableTemplate } from '../../shared';
import type { MainPortalModuleConfig } from '../../shared/mainPortalTypes';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS/Kashmir_Main_API';

export default function ViewAmc() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';

  const listEndpoint = useMemo(() => {
    if (siteId) return KASHMIR_MAIN_APIS.SRT_70MW.AMC.actions!.amcDetails(siteId);
    return KASHMIR_MAIN_APIS.SRT_70MW.AMC.list;
  }, [siteId]);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `kashmir_srt70mw_view_amc_${siteId || 'all'}`,
      state: 'kashmir',
      stateLabel: 'Kashmir',
      category: 'Kashmir SRT 70MW',
      subCategory: 'AMC Details',
      title: 'View AMC Details',
      subtitle: siteId ? `AMC records for Kashmir SRT 70MW Site #${siteId}` : 'All Kashmir SRT 70MW AMC records',
      mode: 'table',
      route: `/main-portal/kashmir/srt-70mw/view-amc${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      addRoute: `/main-portal/kashmir/srt-70mw/add-amc${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: listEndpoint,
        deleteRecord: KASHMIR_MAIN_APIS.SRT_70MW.AMC.deleteRecord,
      },
      breadcrumbs: [
        { label: 'ERP Dashboard', href: '/' },
        { label: 'Kashmir', href: '/state/kashmir' },
        { label: 'Kashmir SRT 70MW', href: '/main-portal/kashmir/srt-70mw/view' },
        { label: 'View AMC Details' },
      ],
      table: {
        searchPlaceholder: 'Search AMC type, site name, beneficiary...',
        emptyTitle: 'No AMC Records Found',
        emptyMessage: 'No AMC entries have been recorded for this site yet.',
        rowIdKey: 'id',
        allowActions: true,
        allowEdit: false,
        allowDelete: true,
        columns: [
          { key: 'amc_type', header: 'AMC Type', keys: ['amc_type', 'amc', 'amc_name'], kind: 'strong' },
          { key: 'site_name', header: 'Site Name', keys: ['site_name', 'beneficiary_site'], kind: 'strong' },
          { key: 'beneficiary_name', header: 'Beneficiary Name', keys: ['beneficiary_name', 'amc_beneficiary_name'] },
          { key: 'contact_number', header: 'Contact Number', keys: ['contact_number', 'beneficiary_contact', 'amc_beneficiary_contact', 'contact_no'], kind: 'monospace' },
          { key: 'latitude', header: 'Latitude', keys: ['latitude', 'amc_latitude'], kind: 'monospace' },
          { key: 'longitude', header: 'Longitude', keys: ['longitude', 'amc_longitude'], kind: 'monospace' },
          { key: 'date', header: 'Date', keys: ['date', 'amc_date', 'created_at'], kind: 'date' },
          { key: 'amc_remarks', header: 'Amc Remarks', keys: ['amc_remarks', 'remarks', 'amc_remark'], kind: 'clamp' },
          { key: 'document_1', header: 'Document 1', keys: ['document_1', 'doc1', 'amc_image1'], kind: 'image' },
          { key: 'document_2', header: 'Document 2', keys: ['document_2', 'doc2', 'amc_image2'], kind: 'image' },
        ],
      },
    }),
    [listEndpoint, siteId]
  );

  return (
    <MainPortalTableTemplate
      config={config}
      aboveKpiSlot={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12 }}>
          <Link to="/main-portal/kashmir/srt-70mw/view" className="ax-btn ax-btn--secondary ax-btn--sm">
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
                `/main-portal/kashmir/srt-70mw/add-amc?amcId=${encodeURIComponent(amcId)}${siteId ? `&id=${encodeURIComponent(siteId)}` : ''}`
              )
            }
          />
        );
      }}
    />
  );
}
