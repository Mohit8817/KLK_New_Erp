import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MainPortalFormTemplate } from '../../shared/MainPortalFormTemplate';
import type { MainPortalModuleConfig } from '../../shared/mainPortalTypes';
import { KASHMIR_MAIN_APIS } from '../../Main_Portal_APIS/Kashmir_Main_API';

export default function AddAmc() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get('id') || '';
  const amcRecordId = searchParams.get('amcId') || '';
  const isEditing = Boolean(amcRecordId);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: isEditing ? `kashmir_srt70mw_amc_edit_${amcRecordId}` : `kashmir_srt70mw_amc_add_${siteId || 'new'}`,
      state: 'kashmir',
      stateLabel: 'Kashmir',
      category: 'Kashmir SRT 70MW',
      subCategory: 'AMC Details',
      title: isEditing ? 'Edit Kashmir SRT 70MW AMC' : 'Add Kashmir SRT 70MW AMC',
      subtitle: 'Record AMC inspection, beneficiary confirmation, coordinates & documents',
      mode: 'form',
      route: isEditing
        ? `/main-portal/kashmir/srt-70mw/add-amc?amcId=${encodeURIComponent(amcRecordId)}`
        : `/main-portal/kashmir/srt-70mw/add-amc${siteId ? `?id=${encodeURIComponent(siteId)}` : ''}`,
      viewRoute: siteId
        ? `/main-portal/kashmir/srt-70mw/view-amc?id=${encodeURIComponent(siteId)}`
        : '/main-portal/kashmir/srt-70mw/view',
      apis: {
        editFetch: (id) =>
          isEditing && amcRecordId
            ? KASHMIR_MAIN_APIS.SRT_70MW.AMC.actions!.amcEdit(amcRecordId)
            : KASHMIR_MAIN_APIS.SRT_70MW.AMC.actions!.amcCreate(id),
        create: KASHMIR_MAIN_APIS.SRT_70MW.AMC.create,
        update: isEditing
          ? KASHMIR_MAIN_APIS.SRT_70MW.AMC.update
          : KASHMIR_MAIN_APIS.SRT_70MW.AMC.create,
      },
      breadcrumbs: [
        { label: 'ERP Dashboard', href: '/' },
        { label: 'Kashmir', href: '/state/kashmir' },
        { label: 'Kashmir SRT 70MW', href: '/main-portal/kashmir/srt-70mw/view' },
        { label: isEditing ? 'Edit AMC' : 'Add AMC' },
      ],
      form: {
        submitLabel: isEditing ? 'Update AMC Details' : 'Save AMC Details',
        resetLabel: 'Reset Form',
        sections: [
          {
            id: 'information',
            title: 'Information',
            pillLabel: 'Information',
            description: 'Read-only site details fetched from the selected Kashmir SRT 70MW installation.',
            columns: 3,
            fields: [
              { name: 'state', label: 'State', type: 'readonly', readOnly: true, disabled: true, defaultValue: 'kashmir' },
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
            ],
          },
          {
            id: 'fill_this_form',
            title: 'Fill this Form',
            pillLabel: 'AMC Details',
            description: 'Enter AMC type, beneficiary details, coordinates, documents, and remarks.',
            columns: 3,
            fields: [
              {
                name: 'amc_type',
                label: 'SRT AMC',
                type: 'select',
                required: true,
                placeholder: 'Selected AMC',
                options: [
                  { value: '1', label: '1st AMC' },
                  { value: '2', label: '2nd AMC' },
                  { value: '3', label: '3rd AMC' },
                  { value: '4', label: '4th AMC' },
                  { value: '5', label: '5th AMC' },
                ],
              },
              {
                name: 'beneficiary_name',
                label: 'Beneficiary Name',
                type: 'text',
                required: true,
                placeholder: 'Enter Beneficiary Name',
              },
              {
                name: 'beneficiary_contact',
                label: 'Beneficiary Contact',
                type: 'tel',
                required: true,
                maxLength: 10,
                pattern: '^\\d{10}$',
                patternMessage: 'Beneficiary Contact must be a 10-digit number.',
                placeholder: 'Enter Beneficiary Contact',
              },
              {
                name: 'amc_latitude',
                label: 'Amc Latitude',
                type: 'text',
                placeholder: 'Enter Amc Latitude',
              },
              {
                name: 'amc_longitude',
                label: 'Amc Longitude',
                type: 'text',
                placeholder: 'Enter Amc Longitude',
              },
              {
                name: 'document_1',
                label: 'Document 1',
                type: 'file',
                accept: 'image/*,.pdf',
              },
              {
                name: 'document_2',
                label: 'Document 2',
                type: 'file',
                accept: 'image/*,.pdf',
              },
              {
                name: 'remarks',
                label: 'Remarks',
                type: 'textarea',
                colSpan: 'full',
                rows: 3,
                placeholder: 'Enter Remarks...',
              },
            ],
          },
        ],
      },
    }),
    [amcRecordId, isEditing, siteId]
  );

  return <MainPortalFormTemplate config={config} />;
}
