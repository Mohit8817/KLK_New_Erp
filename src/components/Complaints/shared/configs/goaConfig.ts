import { COMPLAINT_APIS } from '../../Complaint_APIS';
import { complaintPortalService, normalizeOptions } from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
} from '../complaintTypes';
import {
  CLOSER_BADGE_MAP,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  SSL_CLOSE_STATUS_MODAL,
} from './sharedHelpers';

const GOA_FILE_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf';

const CLOSURE_FIELDS_GOA_SRT: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: false, placeholder: 'Optional email address' },
  { name: 'manual_close_date', label: 'Resolved Date', type: 'date', required: false },
  {
    name: 'close_sms',
    label: 'Send Closure SMS',
    type: 'radio',
    required: true,
    defaultValue: 'Yes',
    options: [
      { value: 'Yes', label: 'Yes' },
      { value: 'No', label: 'No' },
    ],
  },
  { name: 'remarks', label: 'Resolved Remark', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: GOA_FILE_ACCEPT, maxSizeMb: 5 },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5 },
  { name: 'r_file3', label: 'Resolved Document 3', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5 },
  { name: 'r_file4', label: 'Resolved Document 4', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5 },
];

function buildGoaSrtColumns(isOpenTab: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name'] },
    { key: 'contact_person', header: 'Contact Person', keys: ['contact_person', 'beneficiary_name'] },
    { key: 'contact_number', header: 'Contact No', kind: 'monospace', keys: ['contact_number', 'beneficiary_mobile', 'contact_no'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'discom', header: 'Discom', keys: ['discom'] },
    { key: 'dept_name', header: 'Dept Name', keys: ['dept_name', 'department'] },
    { key: 'location', header: 'Location', keys: ['location'] },
    { key: 'firm_name', header: 'Firm Name', keys: ['firm_name'] },
    { key: 'ca_no', header: 'CA No', kind: 'monospace', keys: ['ca_no'] },
    { key: 'sanction_load', header: 'Sanction Load', keys: ['sanction_load'] },
    { key: 'plant_sc', header: 'Plant SC', keys: ['plant_sc', 'plant_capacity', 'plant_spp_capacity'] },
    { key: 'wo_no', header: 'WO No', kind: 'monospace', keys: ['wo_no', 'work_order_no'] },
    { key: 'phase', header: 'Phase', keys: ['phase'] },
    { key: 'file', header: 'Document 1', kind: 'image', keys: ['file_url', 'file', 'document', 'file1'] },
    { key: 'file2', header: 'Document 2', kind: 'image', keys: ['file2_url', 'file2'] },
    { key: 'file3', header: 'Document 3', kind: 'image', keys: ['file3_url', 'file3'] },
    { key: 'file4', header: 'Document 4', kind: 'image', keys: ['file4_url', 'file4'] },
  ];
  if (isOpenTab) {
    cols.push({ key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' });
  }
  cols.push(
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'close_date', header: 'Closed Date', keys: ['close_date', 'manual_close_date', 'resolved_date'] },
    { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
    { key: 'r_file', header: 'Resolved Doc 1', kind: 'image', keys: ['r_file_url', 'r_file', 'resolved_document'] },
    { key: 'r_file2', header: 'Resolved Doc 2', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
    { key: 'r_file3', header: 'Resolved Doc 3', kind: 'image', keys: ['r_file3_url', 'r_file3'] },
    { key: 'r_file4', header: 'Resolved Doc 4', kind: 'image', keys: ['r_file4_url', 'r_file4'] },
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] }
  );
  if (isOpenTab) {
    cols.push({
      key: 'close_status',
      header: 'Closer Approval',
      kind: 'closerApproval',
      keys: ['close_status', 'closer_approved', 'status'],
      badgeMap: CLOSER_BADGE_MAP,
    });
  }
  return cols;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * GOA SRT (LIVE API)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const GOA_SRT_CONFIG: ComplaintModuleConfig = {
  id: 'goa.srt',
  state: 'goa',
  stateLabel: 'Goa',
  category: 'srt',
  categoryLabel: 'SRT Complaint',
  routes: {
    dashboard: '/srt-complaint-dashboard/goa',
    add: '/goa-srt-complaint',
    view: '/view-goa-srt-complaint',
  },
  api: COMPLAINT_APIS.GOA.SRT,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Goa' },
    { label: 'SRT Complaint', href: '/srt-complaint-dashboard/goa' },
  ],
  form: {
    title: 'Add Goa SRT Complaint',
    editTitle: 'Edit Goa SRT Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District and Site Name to auto-populate DISCOM, CA No & technical details.',
    submitLabel: 'Submit Goa SRT Complaint →',
    editSubmitLabel: 'Update Goa SRT Complaint',
    sections: [
      {
        id: 'gsrt-sec-1',
        title: 'District & Site Information',
        pillLabel: 'District & Site',
        description: 'Select District and Site Name to fetch rooftop installation details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'site_name',
            label: 'Site Name',
            type: 'select',
            optionsKey: 'site_name',
            dependsOn: ['district'],
            required: true,
            placeholder: '-- Select Site Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.GOA.SRT.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const raw = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.GOA.SRT.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  sid,
                })
              );
              const d = raw?.details || raw;
              return {
                discom: pickDetailValue(d, ['discom']),
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                location: pickDetailValue(d, ['location']),
                firm_name: pickDetailValue(d, ['firm_name']),
                contact_person: pickDetailValue(d, ['contact_person', 'beneficiary_name']),
                contact_number: pickDetailValue(d, ['contact_number', 'beneficiary_mobile', 'contact_no']),
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc', 'plant_capacity']),
                wo_no: pickDetailValue(d, ['wo_no', 'work_order_no']),
                phase: pickDetailValue(d, ['phase']),
              };
            },
          },
          {
            name: 'contact_person',
            label: 'Contact Person',
            type: 'text',
            required: true,
            hydrateKeys: ['contact_person', 'beneficiary_name'],
          },
          {
            name: 'contact_number',
            label: 'Contact Number',
            type: 'tel',
            required: true,
            hydrateKeys: ['contact_number', 'beneficiary_mobile', 'contact_no'],
          },
          { name: 'discom', label: 'DISCOM', type: 'text' },
          { name: 'dept_name', label: 'Department', type: 'text', hydrateKeys: ['dept_name', 'department'] },
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'firm_name', label: 'Firm Name', type: 'text' },
        ],
      },
      {
        id: 'gsrt-sec-2',
        title: 'Technical & Work Order Details',
        pillLabel: 'Technical & WO',
        description: 'CA No., Sanction Load, Plant SC, Work Order No., Phase & Complaint Date',
        fields: [
          { name: 'ca_no', label: 'CA No.', type: 'text' },
          { name: 'sanction_load', label: 'Sanction Load', type: 'text' },
          { name: 'plant_sc', label: 'Plant SC', type: 'text' },
          { name: 'wo_no', label: 'Work Order No.', type: 'text' },
          { name: 'phase', label: 'Phase', type: 'text' },
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            visibleWhen: (_v, isEditing) => Boolean(isEditing),
            hydrateKeys: ['complaint_date', 'start_date', 'created_date'],
            submitDateFormat: 'dd-mm-yyyy',
          },
        ],
      },
      {
        id: 'gsrt-sec-3',
        title: 'Upload Files (1 to 4)',
        pillLabel: 'Attachments',
        description: 'Document 1 is required on registration; attach up to 4 files (jpg, jpeg, png, webp, pdf; Max 5 MB each)',
        fields: [
          { name: 'file', label: 'Upload File - 1', type: 'file', required: true, accept: GOA_FILE_ACCEPT, maxSizeMb: 5, existingFileKeys: ['file_url', 'file', 'document', 'file1'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5, existingFileKeys: ['file2_url', 'file2'] },
          { name: 'file3', label: 'Upload File - 3', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5, existingFileKeys: ['file3_url', 'file3'] },
          { name: 'file4', label: 'Upload File - 4', type: 'file', required: false, accept: GOA_FILE_ACCEPT, maxSizeMb: 5, existingFileKeys: ['file4_url', 'file4'] },
        ],
      },
      {
        id: 'gsrt-sec-4',
        title: 'Complaint & Send SMS',
        pillLabel: 'Complaint & SMS',
        description: 'Describe the complaint and select SMS notification option',
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
            required: true,
            defaultValue: 'Yes',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Goa SRT complaint...' },
        ],
      },
    ],
  },
  table: {
    title: 'View Goa SRT Complaints',
    subtitle: 'Manage Goa SRT complaints, vendor assignment, closure & approval status',
    cardTitle: 'Goa SRT Complaints',
    searchPlaceholder: 'Search complaint ID, site name, district, CA no, WO no...',
    exportFileBase: 'Goa_SRT_Complaints',
    exportTitle: 'Goa SRT Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildGoaSrtColumns(false),
      },
    ],
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildGoaSrtColumns(true),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: false,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Goa SRT Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_GOA_SRT,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Goa SRT Closer Status',
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Goa SRT Complaint Details',
    detailGroups: [
      {
        title: 'Site & Contact Details',
        fields: [
          { label: 'Site Name', keys: ['site_name'] },
          { label: 'District', keys: ['district'] },
          { label: 'Discom', keys: ['discom'] },
          { label: 'Department', keys: ['dept_name', 'department'] },
          { label: 'Location', keys: ['location'] },
          { label: 'Firm Name', keys: ['firm_name'] },
          { label: 'Contact Person', keys: ['contact_person', 'beneficiary_name'] },
          { label: 'Contact Number', keys: ['contact_number', 'beneficiary_mobile', 'contact_no'], type: 'phone' },
        ],
      },
      {
        title: 'Technical & Resolution',
        fields: [
          { label: 'CA No', keys: ['ca_no'], type: 'monospace' },
          { label: 'Sanction Load', keys: ['sanction_load'] },
          { label: 'Plant Capacity', keys: ['plant_sc'] },
          { label: 'WO No', keys: ['wo_no'], type: 'monospace' },
          { label: 'Phase', keys: ['phase'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
      { key: 'file', keys: ['file_url', 'file', 'document', 'file1'], label: 'Document 1' },
      { key: 'file2', keys: ['file2_url', 'file2'], label: 'Document 2' },
      { key: 'file3', keys: ['file3_url', 'file3'], label: 'Document 3' },
      { key: 'file4', keys: ['file4_url', 'file4'], label: 'Document 4' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_document'], label: 'Resolved Doc 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolved Doc 2' },
      { key: 'r_file3', keys: ['r_file3_url', 'r_file3'], label: 'Resolved Doc 3' },
      { key: 'r_file4', keys: ['r_file4_url', 'r_file4'], label: 'Resolved Doc 4' },
    ],
  },
  dashboard: {
    title: 'Goa SRT Complaint Dashboard',
    subtitle: 'Live Goa SRT complaint counts and district breakdown from API',
    breakdowns: [
      {
        key: 'district_srt',
        title: 'District Wise Goa SRT Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};
