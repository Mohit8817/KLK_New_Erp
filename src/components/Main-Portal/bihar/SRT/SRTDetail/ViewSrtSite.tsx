import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { PageHead } from '../../../../shell/PageHead';
import { ACTION_ICONS, ActionBadgeIcon } from '../../../shared/MainPortalActionIcons';
import { MainPortalTableTemplate } from '../../../shared/MainPortalTableTemplate';
import { MediaFileThumbnail, MediaLightbox, StatusFeedbackBanners } from '../../../shared/mainPortalUi';
import { mainPortalService, resolveMainPortalMediaCandidates } from '../../../shared/mainPortalService';
import type { MainPortalModuleConfig, MainPortalRecord } from '../../../shared/mainPortalTypes';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS/Bihar_Main_API';

function pickVal(row: MainPortalRecord | null, keys: string[], fallback = '—'): string {
  if (!row) return fallback;
  for (const k of keys) {
    const v = row[k];
    if (v !== null && v !== undefined && v !== '' && typeof v !== 'object') {
      const s = String(v).trim();
      if (s && s.toLowerCase() !== 'null' && s.toLowerCase() !== 'undefined') return s;
    }
  }
  return fallback;
}

interface SrtFieldDef {
  label: string;
  keys: string[];
  isLink?: boolean;
}

const SRT_DETAIL_FIELDS: SrtFieldDef[] = [
  { label: 'DISCOM', keys: ['discom'] },
  { label: 'District', keys: ['district'] },
  { label: 'Department', keys: ['dept_name', 'department'] },
  { label: 'Name of the Site', keys: ['site_name'] },
  { label: 'Location', keys: ['location', 'address'] },
  { label: 'Firm Name', keys: ['firm_name'] },
  { label: 'CA no.', keys: ['ca_no'] },
  { label: 'Sanction load in kwp', keys: ['sanction_load'] },
  { label: 'PLANT SPP Capacity', keys: ['plant_sc', 'plant_capacity'] },
  { label: 'Work Order No.', keys: ['wo_no', 'work_order_no'] },
  { label: 'Phase', keys: ['phase'] },
  { label: 'Vendor', keys: ['vendor_name', 'vendor'] },
  { label: 'Date', keys: ['date', 'wo_date'] },
  { label: 'Material Inspection Date', keys: ['material_inspection_date', 'material_i_date', 'm_i_date'] },
  { label: 'Material Bill Invoice', keys: ['material_bill_invoice', 'mb_invoice', 'm_b_invoice'] },
  { label: 'Material Payment', keys: ['material_payment'] },
  { label: 'Installation Status', keys: ['installation_status', 'inst_status'] },
  { label: 'Installation Remarks', keys: ['installation_remarks', 'inst_remarks'] },
  { label: 'I & C Bill Submitted', keys: ['ic_bill_submit', 'i_c_bill_submitted'] },
  { label: 'Bill Invoice No', keys: ['bill_invoice_no', 'bill_i_no'] },
  { label: 'I & C Payment', keys: ['ic_payment', 'i_c_payment'] },
  { label: 'Date', keys: ['ic_date', 'i_c_date'] },
  { label: 'Net Meter Submission Date', keys: ['net_meter_submit_date', 'nm_submit_date'] },
  { label: 'Metering Status', keys: ['metering_status'] },
  { label: 'Smart Meter', keys: ['smart_meter'] },
  { label: 'Convert to Net Meter', keys: ['convert_nm', 'convert_to_net_meter'] },
  { label: 'Net Meter Required', keys: ['nm_required', 'net_meter_required'] },
  { label: 'Firm Name', keys: ['firm_name'] },
  { label: 'Net Meter Installed', keys: ['nm_install', 'nm_installed', 'net_meter_installed'] },
  { label: 'Testing Slip (Y/N)', keys: ['test_slip', 'testing_slip_yn', 'testing_slip'] },
  { label: 'Fixing Slip (Y/N)', keys: ['fix_slip', 'fixing_slip_yn', 'fixing_slip'] },
  { label: 'Meter Installation Date', keys: ['meter_i_date', 'meter_installation_date', 'meter_install_date'] },
  { label: 'RMS URL', keys: ['rms_url'], isLink: true },
  { label: 'RMS Status', keys: ['rms_status'] },
  { label: 'Geo tag Photo (Y/N)', keys: ['geo_image_status', 'geo_tag_photo_yn', 'geo_tag_photo'] },
  { label: 'ABC Format', keys: ['abc_format'] },
  { label: 'Commision Report', keys: ['comm_report', 'commision_report', 'commission_report'] },
  { label: 'IV Curv', keys: ['iv_curv', 'iv_curve'] },
  { label: 'Inspection Photo', keys: ['inspect_image', 'inspection_photo'] },
  { label: 'Insurance', keys: ['insurance'] },
  { label: 'WMS', keys: ['wms'] },
  { label: 'WMS Login Detail', keys: ['wms_login_detail', 'wms_login'] },
  { label: 'Final Inspection Dt.', keys: ['final_i_dt', 'final_inspection_dt', 'final_inspection_date'] },
  { label: 'Agency Remarks', keys: ['agency_remarks', 'remarks'] },
];

const MEDIA_SLOTS: { label: string; keys: string[] }[] = [
  { label: 'Panel Image', keys: ['panel_image_url', 'panel_image'] },
  { label: 'System Image', keys: ['system_image_url', 'system_image'] },
  { label: 'Inverter Image', keys: ['inverter_image_url', 'inverter_image'] },
  { label: 'NM / SM Image', keys: ['nm_sm_image_url', 'nm_sm_image', 'net_smart_meter_image'] },
  { label: 'Logger Image', keys: ['loger_image_url', 'loger_image'] },
  { label: 'Testing Slip(photo)', keys: ['testing_slip_photo', 'testing_slip_image', 'testing_slip_doc', 'ts_image_url', 'ts_image'] },
  { label: 'Fixing Slip(photo)', keys: ['fixing_slip_photo', 'fixing_slip_image', 'fixing_slip_doc', 'fs_image_url', 'fs_image'] },
  {
    label: 'Geo tag Photo',
    keys: ['geo_image1_url', 'geo_image1', 'geo_image2_url', 'geo_image2', 'geo_image3_url', 'geo_image3', 'geo_image4_url', 'geo_image4', 'geo_tag_photo1', 'geo_tag_photo_1', 'geo_photo1'],
  },
  { label: 'ABC Photo', keys: ['abc_photo_url', 'abc_photo', 'abc_image', 'abc_doc'] },
  {
    label: 'Commision Report document',
    keys: ['cr_doc_url', 'cr_doc', 'commision_report_doc', 'commission_report_doc', 'commision_report_document', 'commission_report_file'],
  },
  { label: 'IV Curv Document', keys: ['iv_curv_doc_url', 'iv_curv_doc'] },
  { label: 'Insurance Copy', keys: ['insurance_copy_url', 'insurance_copy', 'insurance_doc', 'insurance_file'] },
];

const AMC_IMAGE_INDICES = Array.from({ length: 10 }, (_, i) => i + 1);

export default function ViewSrtSite() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || searchParams.get('siteId') || '';

  const [site, setSite] = useState<MainPortalRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewMedia, setPreviewMedia] = useState<{ url: string; title: string; candidates?: string[] } | null>(null);

  const loadData = useCallback(async () => {
    if (!siteId) {
      setErrorMsg('No site ID provided.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const siteRes = (await mainPortalService.fetchRecord(BIHAR_MAIN_APIS.SRT_DETAIL.editFetch(siteId))) as Record<string, any> | null;
      const srtObj = (siteRes?.srt || siteRes) as MainPortalRecord | null;
      if (srtObj && Array.isArray(siteRes?.vendor) && !srtObj.vendor_name && srtObj.vendor) {
        const matched = siteRes.vendor.find((v: any) => String(v?.id) === String(srtObj.vendor));
        if (matched?.name) srtObj.vendor_name = String(matched.name);
      }
      setSite(srtObj);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load site details.');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!loading && location.hash === '#amc-details') {
      const el = document.getElementById('amc-details');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [loading, location.hash]);

  const headerTitle = pickVal(site, ['site_name', 'location'], siteId ? `Site #${siteId}` : 'View SRT');

  const amcTableConfig = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `bihar_srt_view_amc_details_${siteId || 'none'}`,
      state: 'bihar',
      stateLabel: 'Bihar',
      category: 'SRT',
      subCategory: 'View AMC Details',
      title: 'View AMC Details',
      subtitle: headerTitle,
      mode: 'table',
      route: `/main-portal/bihar/srt/view-site${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      apis: {
        list: siteId ? BIHAR_MAIN_APIS.SRT_DETAIL.actions.amcDetails(siteId) : '',
      },
      breadcrumbs: [],
      kpis: [],
      table: {
        searchPlaceholder: 'Search AMC records...',
        emptyTitle: 'No AMC Details Found',
        emptyMessage: 'No AMC entries have been submitted for this site yet.',
        rowIdKey: 'id',
        allowActions: false,
        allowEdit: false,
        allowDelete: false,
        tabs: [],
        columns: [
          { key: 'amc', header: 'AMC', keys: ['amc', 'amc_no', 'amc_number', 'amc_type'], kind: 'strong' },
          { key: 'site_name', header: 'Site Name', keys: ['site_name'], kind: 'text' },
          { key: 'beneficiary_name', header: 'Beneficiary Name', keys: ['beneficiary_name'], kind: 'text' },
          { key: 'contact_number', header: 'Contact Number', keys: ['contact_number', 'beneficiary_contact'], kind: 'text' },
          { key: 'latitude', header: 'Latitude', keys: ['latitude', 'amc_latitude'], kind: 'monospace' },
          { key: 'longitude', header: 'Longitude', keys: ['longitude', 'amc_longitude'], kind: 'monospace' },
          { key: 'date', header: 'Date', keys: ['date', 'amc_date', 'created_at'], kind: 'date' },
          { key: 'amc_remarks', header: 'Amc Remarks', keys: ['amc_remarks', 'remarks'], kind: 'clamp' },
          ...AMC_IMAGE_INDICES.map((n) => ({
            key: `amc_image${n}`,
            header: `Amc Image ${n}`,
            keys: [`amc_image${n}`, `amc_image_${n}`, `image${n}`],
            kind: 'image' as const,
          })),
          {
            key: 'action',
            header: 'Action',
            render: (row: MainPortalRecord) => {
              const rowId = row.id ?? row.amc_id;
              return rowId ? (
                <ActionBadgeIcon
                  tone="accent"
                  title="Edit AMC"
                  icon={ACTION_ICONS.edit}
                  onClick={() =>
                    navigate(
                      `/main-portal/bihar/srt/amc-form?amcId=${encodeURIComponent(
                        String(rowId)
                      )}&id=${encodeURIComponent(siteId)}`
                    )
                  }
                />
              ) : (
                '—'
              );
            },
          },
        ],
      },
    }),
    [headerTitle, navigate, siteId]
  );

  return (
    <div className="ax-page solar-erp-page">
      <PageHead
        title="View SRT"
        subtitle={headerTitle}
        breadcrumbs={[
          { label: 'Bihar', to: '/state/bihar' },
          { label: 'SRT AMC Sites', to: '/main-portal/bihar/srt/amc' },
          { label: 'View SRT' },
        ]}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/main-portal/bihar/srt/amc" className="ax-btn ax-btn--secondary ax-btn--sm">
              SRT AMC Sites
            </Link>
            {siteId && (
              <Link
                to={`/main-portal/bihar/srt/amc/details?id=${encodeURIComponent(siteId)}`}
                className="ax-btn ax-btn--secondary ax-btn--sm"
              >
                AMC Details
              </Link>
            )}
            {siteId && (
              <Link
                to={`/main-portal/bihar/srt/amc/invoices?id=${encodeURIComponent(siteId)}`}
                className="ax-btn ax-btn--secondary ax-btn--sm"
              >
                AMC Invoices
              </Link>
            )}
            {siteId && (
              <Link
                to={`/main-portal/bihar/srt/amc-form?id=${encodeURIComponent(siteId)}`}
                className="ax-btn ax-btn--primary ax-btn--sm"
              >
                + Add AMC
              </Link>
            )}
          </div>
        }
      />

      <StatusFeedbackBanners errorMsg={errorMsg} onClearError={() => setErrorMsg('')} />

      {/* Site Information Card */}
      <div className="ax-card" style={{ marginBottom: 20 }}>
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
              {headerTitle}
            </h2>
            <p className="ax-card__subtitle" style={{ margin: '4px 0 0' }}>
              Unique ID: {pickVal(site, ['unique_id', 'id'], siteId || '—')} • District:{' '}
              {pickVal(site, ['district'])}
            </p>
          </div>
        </div>

        <div className="ax-card__body">
          {loading ? (
            <div style={{ padding: '24px 0', color: 'var(--ax-text-muted, #64748b)', fontSize: 13.5 }}>
              Loading site details...
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '12px 16px',
                  marginBottom: 24,
                }}
              >
                {SRT_DETAIL_FIELDS.map((field, idx) => {
                  const value = pickVal(site, field.keys, '');
                  const isUrl = field.isLink && /^https?:\/\//i.test(value);
                  return (
                    <div
                      key={`${field.label}-${idx}`}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--ax-border-subtle, #e2e8f0)',
                        background: 'var(--ax-surface-subtle, #f8fafc)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 600,
                          color: 'var(--ax-text-muted, #64748b)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.02em',
                        }}
                      >
                        {field.label}
                      </span>
                      {isUrl ? (
                        <a
                          href={value}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: '#2559bf',
                            wordBreak: 'break-all',
                          }}
                        >
                          {value}
                        </a>
                      ) : (
                        <span
                          style={{
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: 'var(--ax-text, #0f172a)',
                            wordBreak: 'break-word',
                          }}
                        >
                          {value || '—'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Photo & Document Previews */}
              <div
                style={{
                  borderTop: '1px solid var(--ax-border-subtle, #e2e8f0)',
                  paddingTop: 18,
                }}
              >
                <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 700, color: '#0f172a' }}>
                  Site Documents &amp; Photos
                </h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: 14,
                  }}
                >
                  {MEDIA_SLOTS.map((slot) => {
                    const raw = pickVal(site, slot.keys, '');
                    const candidates = raw ? resolveMainPortalMediaCandidates(raw) : [];
                    const resolved = candidates[0] || '';
                    return (
                      <div
                        key={slot.label}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          border: '1px solid var(--ax-border-subtle, #e2e8f0)',
                          background: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: '#334155' }}>
                          {slot.label}
                        </span>
                        {resolved ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <MediaFileThumbnail
                              url={resolved}
                              candidates={candidates}
                              alt={slot.label}
                              title={slot.label}
                              onClick={(url, title, cands) =>
                                setPreviewMedia({ url, title: title || slot.label, candidates: cands })
                              }
                            />
                            <button
                              type="button"
                              className="ax-btn ax-btn--ghost ax-btn--sm"
                              style={{ fontSize: 12 }}
                              onClick={() => setPreviewMedia({ url: resolved, title: slot.label, candidates })}
                            >
                              View File
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12.5, color: '#94a3b8', fontStyle: 'italic' }}>
                            No image available
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* View AMC Details Table using MainPortalTableTemplate */}
      <div id="amc-details">
        <MainPortalTableTemplate config={amcTableConfig} embedded />
      </div>

      {previewMedia && (
        <MediaLightbox
          url={previewMedia.url}
          title={previewMedia.title}
          candidates={previewMedia.candidates}
          onClose={() => setPreviewMedia(null)}
        />
      )}
    </div>
  );
}
