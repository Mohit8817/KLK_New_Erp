import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MainPortalFormTemplate } from '../../../shared/MainPortalFormTemplate';
import type { MainPortalModuleConfig } from '../../../shared/mainPortalTypes';
import { BIHAR_MAIN_APIS } from '../../../Main_Portal_APIS/Bihar_Main_API';

const AMC_IMAGE_FIELDS = Array.from({ length: 10 }, (_, idx) => {
  const num = idx + 1;
  return {
    name: `amc_image${num}`,
    label: `Amc Image ${num}`,
    type: 'file' as const,
    required: num <= 3,
    accept: 'image/*,.pdf',
  };
});

export function SrtAmcPage() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const amcRecordId = searchParams.get('amcId') || '';
  const isEditing = Boolean(amcRecordId);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: isEditing ? `bihar_srt_amc_edit_${amcRecordId}` : `bihar_srt_amc_add_${siteId || 'new'}`,
      state: 'bihar',
      stateLabel: 'Bihar',
      category: 'SRT',
      subCategory: 'AMC Documents',
      title: isEditing ? `Edit BIHAR SRT AMC Site #${amcRecordId}` : 'BIHAR SRT AMC Site',
      subtitle: 'Updated SRT AMC Site Details',
      mode: 'form',
      route: isEditing
        ? `/main-portal/bihar/srt/amc-form?amcId=${encodeURIComponent(amcRecordId)}`
        : `/main-portal/bihar/srt/amc-form${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      viewRoute: '/main-portal/bihar/srt/amc',
      apis: {
        editFetch: (id) =>
          isEditing && amcRecordId
            ? BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcEdit(amcRecordId)
            : BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcCreate(id),
        store: BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcStore,
        update: isEditing
          ? BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcUpdate
          : BIHAR_MAIN_APIS.SRT_DETAIL.actions!.amcStore,
      },
      breadcrumbs: [
        { label: 'Bihar', to: '/state/bihar' },
        { label: 'SRT • AMC Documents', to: '/main-portal/bihar/srt/amc' },
        { label: isEditing ? 'Edit AMC' : 'Add AMC' },
      ],
      form: {
        submitLabel: isEditing ? 'Update AMC Details' : 'Save AMC Details',
        resetLabel: 'Reset Form',
        sections: [
          {
            id: 'site_info',
            title: 'Bihar SRT AMC Site Information',
            pillLabel: 'Site Information',
            description: 'Read-only site details fetched from the selected Bihar SRT installation.',
            columns: 3,
            fields: [
              { name: 'discom', label: 'Discom', type: 'readonly', readOnly: true, disabled: true },
              { name: 'state', label: 'State', type: 'readonly', readOnly: true, disabled: true, defaultValue: 'bihar' },
              { name: 'district', label: 'District', type: 'readonly', readOnly: true, disabled: true },
              { name: 'dept_name', label: 'Department Name', type: 'readonly', readOnly: true, disabled: true },
              { name: 'site_name', label: 'Site Name', type: 'readonly', readOnly: true, disabled: true },
              { name: 'location', label: 'Location', type: 'readonly', readOnly: true, disabled: true },
              { name: 'firm_name', label: 'Firm Name', type: 'readonly', readOnly: true, disabled: true },
              { name: 'ca_no', label: 'CA No.', type: 'readonly', readOnly: true, disabled: true },
              { name: 'sanction_load', label: 'Sanction Load', type: 'readonly', readOnly: true, disabled: true },
              { name: 'plant_sc', label: 'Plant SC', type: 'readonly', readOnly: true, disabled: true },
              { name: 'wo_no', label: 'WO No.', type: 'readonly', readOnly: true, disabled: true },
              { name: 'phase', label: 'Phase', type: 'readonly', readOnly: true, disabled: true },
              { name: 'vendor', label: 'Vendor', type: 'readonly', readOnly: true, disabled: true },
              { name: 'date', label: 'Date', type: 'readonly', readOnly: true, disabled: true },
              { name: 'm_i_date', label: 'Material Invoice Date', type: 'readonly', readOnly: true, disabled: true },
            ],
          },
          {
            id: 'amc_details',
            title: 'Fill this Form',
            pillLabel: 'AMC Details',
            description: 'Enter beneficiary, GPS coordinates, and AMC inspection details.',
            columns: 3,
            fields: [
              {
                name: 'amc',
                label: 'SRT AMC',
                type: 'select',
                required: true,
                defaultValue: '1',
                options: [
                  { value: '1', label: 'AMC 1' },
                  { value: '2', label: 'AMC 2' },
                  { value: '3', label: 'AMC 3' },
                  { value: '4', label: 'AMC 4' },
                  { value: '5', label: 'AMC 5' },
                ],
              },
              {
                name: 'amc_beneficiary_name',
                label: 'Beneficiary Name',
                type: 'text',
                required: true,
                placeholder: 'Enter beneficiary name',
              },
              {
                name: 'amc_beneficiary_contact',
                label: 'Beneficiary Contact',
                type: 'tel',
                required: true,
                maxLength: 10,
                pattern: '^\\d{10}$',
                patternMessage: 'Beneficiary Contact must be a 10-digit number.',
                placeholder: 'Enter 10-digit mobile number',
              },
              {
                name: 'amc_latitude',
                label: 'Amc Latitude',
                type: 'text',
                placeholder: 'e.g. 25.5941',
              },
              {
                name: 'amc_longitude',
                label: 'Amc Longitude',
                type: 'text',
                placeholder: 'e.g. 85.1376',
              },
              {
                name: 'amc_remark',
                label: 'Remarks',
                type: 'textarea',
                colSpan: 'full',
                rows: 3,
                placeholder: 'Enter AMC inspection remarks',
              },
            ],
          },
          {
            id: 'amc_images',
            title: 'AMC Site Photographs',
            pillLabel: 'AMC Images',
            description: 'Upload AMC site photographs (Amc Image 1–3 are required; 4–10 are optional).',
            columns: 3,
            fields: AMC_IMAGE_FIELDS,
          },
        ],
      },
    }),
    [amcRecordId, isEditing, siteId]
  );

  return <MainPortalFormTemplate config={config} />;
}

export default SrtAmcPage;
