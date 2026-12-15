import { COMPLAINT_APIS } from '../../Complaint_APIS';
<<<<<<< HEAD
=======
<<<<<<< HEAD
import {
  complaintPortalService,
  normalizeOptions,
  toInputDate,
} from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
} from '../complaintTypes';
import {
  buildSslClosedColumns,
  buildSslColumns,
  CLOSER_BADGE_MAP,
  CLOSURE_FIELDS_STRICT,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  SOURCE_BADGE_MAP,
  SSL_CLOSE_STATUS_MODAL,
  SSL_COMPLAINT_ISSUES,
} from './sharedHelpers';

const CLOSURE_FIELDS_BIHAR_SRT: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'resolver@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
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
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file3', label: 'Resolved Document 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file4', label: 'Resolved Document 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
];

const CLOSURE_FIELDS_BIHAR_SSL: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) => {
  if (f.name === 'assign_to') return { ...f, name: 'assign', label: 'Assign To Vendor', required: false };
  if (f.name === 'r_email' || f.name === 'manual_close_date') return { ...f, required: false };
  return f;
});

function withCloserApprovalColumn(cols: ComplaintColumnConfig[]): ComplaintColumnConfig[] {
  return cols.map((col) =>
    col.key === 'closer_approved'
      ? {
          ...col,
          key: 'close_status',
          header: 'Closer Approval',
          kind: 'closerApproval',
          keys: ['close_status', 'closer_approved', 'status'],
          badgeMap: CLOSER_BADGE_MAP,
        }
      : col
  );
}

function buildBiharSrtColumns(isOpenTab: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    {
      key: 'raised_complaint',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'state', header: 'State', keys: ['state'] },
    { key: 'discom', header: 'Discom', keys: ['discom'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'dept_name', header: 'Dept Name', keys: ['dept_name', 'department'] },
    { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name'] },
    { key: 'location', header: 'Location', keys: ['location'] },
    { key: 'firm_name', header: 'Firm Name', keys: ['firm_name'] },
    { key: 'contact_person', header: 'Contact Person', keys: ['contact_person'] },
    { key: 'contact_number', header: 'Contact No', kind: 'monospace', keys: ['contact_number', 'contact_no'] },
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
 * BIHAR SRT (LIVE API)
=======
import type { ComplaintModuleConfig } from '../complaintTypes';
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
import {
  complaintPortalService,
  normalizeOptions,
  toInputDate,
} from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
} from '../complaintTypes';
import {
  buildSslClosedColumns,
  buildSslColumns,
  CLOSER_BADGE_MAP,
  CLOSURE_FIELDS_STRICT,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  SOURCE_BADGE_MAP,
  SSL_CLOSE_STATUS_MODAL,
  SSL_COMPLAINT_ISSUES,
} from './sharedHelpers';

const CLOSURE_FIELDS_BIHAR_SRT: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'resolver@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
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
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file3', label: 'Resolved Document 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file4', label: 'Resolved Document 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
];

const CLOSURE_FIELDS_BIHAR_SSL: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) => {
  if (f.name === 'assign_to') return { ...f, name: 'assign', label: 'Assign To Vendor', required: false };
  if (f.name === 'r_email' || f.name === 'manual_close_date') return { ...f, required: false };
  return f;
});

function withCloserApprovalColumn(cols: ComplaintColumnConfig[]): ComplaintColumnConfig[] {
  return cols.map((col) =>
    col.key === 'closer_approved'
      ? {
          ...col,
          key: 'close_status',
          header: 'Closer Approval',
          kind: 'closerApproval',
          keys: ['close_status', 'closer_approved', 'status'],
          badgeMap: CLOSER_BADGE_MAP,
        }
      : col
  );
}

function buildBiharSrtColumns(isOpenTab: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    {
      key: 'raised_complaint',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'state', header: 'State', keys: ['state'] },
    { key: 'discom', header: 'Discom', keys: ['discom'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'dept_name', header: 'Dept Name', keys: ['dept_name', 'department'] },
    { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name'] },
    { key: 'location', header: 'Location', keys: ['location'] },
    { key: 'firm_name', header: 'Firm Name', keys: ['firm_name'] },
    { key: 'contact_person', header: 'Contact Person', keys: ['contact_person'] },
    { key: 'contact_number', header: 'Contact No', kind: 'monospace', keys: ['contact_number', 'contact_no'] },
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
<<<<<<< HEAD
 * BIHAR SRT (LIVE API)
=======
 * BIHAR SRT
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
 * ═══════════════════════════════════════════════════════════════════════════ */
export const BIHAR_SRT_CONFIG: ComplaintModuleConfig = {
  id: 'bihar.srt',
  state: 'bihar',
  stateLabel: 'Bihar',
  category: 'srt',
  categoryLabel: 'SRT Complaint',
  routes: {
    dashboard: '/srt-complaint-dashboard/bihar',
    add: '/bihar-srt-complaint',
    view: '/view-bihar-srt-complaint',
  },
  api: COMPLAINT_APIS.BIHAR.SRT,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Bihar' },
    { label: 'SRT Complaint', href: '/srt-complaint-dashboard/bihar' },
  ],
  form: {
    title: 'Add Bihar SRT Complaint',
    editTitle: 'Edit Bihar SRT Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
<<<<<<< HEAD
    cardSubtitle: 'Select District and Site Name to auto-populate DISCOM, CA No & technical details.',
=======
<<<<<<< HEAD
    cardSubtitle: 'Select District and Site Name to auto-populate DISCOM, CA No & technical details.',
=======
    cardSubtitle: 'The field labels marked with * are required input fields.',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    submitLabel: 'Submit Bihar SRT Complaint →',
    editSubmitLabel: 'Update Bihar SRT Complaint',
    sections: [
      {
        id: 'bsrt-sec-1',
        title: 'District & Site Information',
        pillLabel: 'District & Site',
<<<<<<< HEAD
        description: 'Select District and Site Name to fetch rooftop installation details',
=======
<<<<<<< HEAD
        description: 'Select District and Site Name to fetch rooftop installation details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'site_name',
            label: 'Name of the Site',
            type: 'select',
            optionsKey: 'site_name',
            dependsOn: ['district'],
            required: true,
            placeholder: '-- Select Site Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SRT.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.BIHAR.SRT.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  sid,
                })
              );
              const rawDigits = pickDetailValue(d, ['contact_number', 'contact_no']).replace(/\D/g, '');
              const cleanContactNumber = rawDigits.length >= 10 ? rawDigits.slice(-10) : '';
              return {
                discom: pickDetailValue(d, ['discom']),
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                location: pickDetailValue(d, ['location']),
                firm_name: pickDetailValue(d, ['firm_name']),
                contact_person: pickDetailValue(d, ['contact_person']),
                contact_number: cleanContactNumber,
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc', 'plant_capacity']),
                wo_no: pickDetailValue(d, ['wo_no', 'work_order_no']),
                phase: pickDetailValue(d, ['phase']),
                vendor: pickDetailValue(d, ['vendor']),
              };
            },
          },
          { name: 'discom', label: 'DISCOM', type: 'text' },
          { name: 'dept_name', label: 'Department', type: 'text', hydrateKeys: ['dept_name', 'department'] },
=======
        description: 'Select District and enter rooftop site, DISCOM, department, location & firm',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'site_name',
            label: 'Name of the Site',
            type: 'select',
            optionsKey: 'site_name',
            dependsOn: ['district'],
            required: true,
            placeholder: '-- Select Site Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SRT.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.BIHAR.SRT.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  sid,
                })
              );
              const rawDigits = pickDetailValue(d, ['contact_number', 'contact_no']).replace(/\D/g, '');
              const cleanContactNumber = rawDigits.length >= 10 ? rawDigits.slice(-10) : '';
              return {
                discom: pickDetailValue(d, ['discom']),
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                location: pickDetailValue(d, ['location']),
                firm_name: pickDetailValue(d, ['firm_name']),
                contact_person: pickDetailValue(d, ['contact_person']),
                contact_number: cleanContactNumber,
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc', 'plant_capacity']),
                wo_no: pickDetailValue(d, ['wo_no', 'work_order_no']),
                phase: pickDetailValue(d, ['phase']),
                vendor: pickDetailValue(d, ['vendor']),
              };
            },
          },
          { name: 'discom', label: 'DISCOM', type: 'text' },
<<<<<<< HEAD
          { name: 'dept_name', label: 'Department', type: 'text', hydrateKeys: ['dept_name', 'department'] },
=======
          { name: 'department', label: 'Department', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'firm_name', label: 'Firm Name', type: 'text' },
        ],
      },
      {
        id: 'bsrt-sec-2',
        title: 'Technical & Work Order Details',
        pillLabel: 'Technical & WO',
        description: 'CA No., Sanction load in kwp, PLANT SPP Capacity, Work Order No., Phase & Vendor',
        fields: [
          { name: 'ca_no', label: 'CA no.', type: 'text' },
          { name: 'sanction_load', label: 'Sanction load in kwp', type: 'text' },
          { name: 'plant_sc', label: 'PLANT SPP Capacity', type: 'text' },
          { name: 'wo_no', label: 'Work Order No.', type: 'text' },
          { name: 'phase', label: 'Phase', type: 'text' },
          { name: 'vendor', label: 'Vendor', type: 'text' },
        ],
      },
      {
        id: 'bsrt-sec-3',
        title: 'Upload Files (1 to 4)',
        pillLabel: 'Attachments',
<<<<<<< HEAD
        description: 'Attach up to 4 supporting documents or site photos (Max 10 MB each)',
        fields: [
          { name: 'file', label: 'Upload File - 1', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file_url', 'file', 'document'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file2_url', 'file2'] },
          { name: 'file3', label: 'Upload File - 3', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file3_url', 'file3'] },
          { name: 'file4', label: 'Upload File - 4', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file4_url', 'file4'] },
=======
<<<<<<< HEAD
        description: 'Attach up to 4 supporting documents or site photos (Max 10 MB each)',
        fields: [
          { name: 'file', label: 'Upload File - 1', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file_url', 'file', 'document'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file2_url', 'file2'] },
          { name: 'file3', label: 'Upload File - 3', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file3_url', 'file3'] },
          { name: 'file4', label: 'Upload File - 4', type: 'file', accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file4_url', 'file4'] },
=======
        description: 'Attach up to 4 supporting documents or site photos (Max 5 MB each)',
        fields: [
          { name: 'file1', label: 'Upload File - 1', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
          { name: 'file2', label: 'Upload File - 2', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
          { name: 'file3', label: 'Upload File - 3', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
          { name: 'file4', label: 'Upload File - 4', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
      {
        id: 'bsrt-sec-4',
        title: 'Complaint & Send SMS',
        pillLabel: 'Complaint & SMS',
        description: 'Describe the complaint and select SMS notification option',
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Bihar SRT complaint...' },
        ],
      },
    ],
  },
  table: {
    title: 'View Bihar SRT Complaints',
    subtitle: 'Manage Bihar SRT complaints, vendor assignment, closure & approval status',
    cardTitle: 'Bihar SRT Complaints',
    searchPlaceholder: 'Search complaint ID, site name, district, CA no, WO no...',
    exportFileBase: 'Bihar_SRT_Complaints',
    exportTitle: 'Bihar SRT Complaints',
    kpis: LIVE_KPIS,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildBiharSrtColumns(false),
      },
    ],
<<<<<<< HEAD
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildBiharSrtColumns(true),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
=======
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildBiharSrtColumns(true),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
=======
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildSrtColumns('bihar'),
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Bihar SRT Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      fields: CLOSURE_FIELDS_BIHAR_SRT,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Bihar SRT Closer Status',
<<<<<<< HEAD
=======
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Bihar SRT Complaint Details',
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
          { label: 'Contact Person', keys: ['contact_person'] },
          { label: 'Contact Number', keys: ['contact_number', 'contact_no'], type: 'phone' },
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
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Bihar SRT Complaint Details',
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
          { label: 'Contact Person', keys: ['contact_person'] },
          { label: 'Contact Number', keys: ['contact_number', 'contact_no'], type: 'phone' },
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
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document', 'file1'], label: 'Document 1' },
      { key: 'file2', keys: ['file2_url', 'file2'], label: 'Document 2' },
      { key: 'file3', keys: ['file3_url', 'file3'], label: 'Document 3' },
      { key: 'file4', keys: ['file4_url', 'file4'], label: 'Document 4' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_document'], label: 'Resolved Doc 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolved Doc 2' },
      { key: 'r_file3', keys: ['r_file3_url', 'r_file3'], label: 'Resolved Doc 3' },
      { key: 'r_file4', keys: ['r_file4_url', 'r_file4'], label: 'Resolved Doc 4' },
=======
      { key: 'file1', keys: ['document', 'file1', 'file'], label: 'Document 1' },
      { key: 'file2', keys: ['file2'], label: 'Document 2' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    ],
  },
  dashboard: {
    title: 'Bihar SRT Complaint Dashboard',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    subtitle: 'Live Bihar SRT complaint counts and district breakdown from API',
    breakdowns: [
      {
        key: 'district_srt',
        title: 'District Wise Bihar SRT Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
<<<<<<< HEAD
=======
=======
    subtitle: 'Overview of open and resolved Bihar SRT complaints',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
<<<<<<< HEAD
 * BIHAR SSL (LIVE API + VIEW + VIEW ALL)
=======
<<<<<<< HEAD
 * BIHAR SSL (LIVE API + VIEW + VIEW ALL)
=======
 * BIHAR SSL (VIEW + VIEW ALL)
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
 * ═══════════════════════════════════════════════════════════════════════════ */
export const BIHAR_SSL_CONFIG: ComplaintModuleConfig = {
  id: 'bihar.ssl',
  state: 'bihar',
  stateLabel: 'Bihar',
  category: 'ssl',
  categoryLabel: 'SSL Complaint',
  routes: {
    dashboard: '/ssl-complaint-dashboard/bihar',
    add: '/bihar-ssl-complaint',
    view: '/view-bihar-ssl-complaint',
    viewAll: '/view-all-bihar-ssl-complaint',
  },
  api: COMPLAINT_APIS.BIHAR.SSL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Bihar' },
    { label: 'SSL Complaint', href: '/ssl-complaint-dashboard/bihar' },
  ],
  form: {
    title: 'Add Bihar SSL Complaint',
    editTitle: 'Edit Bihar SSL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
<<<<<<< HEAD
    cardSubtitle: 'Select District → Block → Panchayat → Ward → Pole to auto-fill pole hardware details.',
=======
<<<<<<< HEAD
    cardSubtitle: 'Select District → Block → Panchayat → Ward → Pole to auto-fill pole hardware details.',
=======
    cardSubtitle: 'The field labels marked with * are required input fields.',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    submitLabel: 'Submit Bihar SSL Complaint →',
    editSubmitLabel: 'Update Bihar SSL Complaint',
    sections: [
      {
        id: 'bssl-sec-1',
<<<<<<< HEAD
        title: 'Complaint Date & Pole Lookup',
=======
<<<<<<< HEAD
        title: 'Complaint Date & Pole Lookup',
        pillLabel: 'Date & Location',
        description: 'Cascading District, Block, Panchyat, Ward and Pole lookup',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            submitDateFormat: 'dd-mm-yyyy',
            hydrateKeys: ['complaint_date', 'start_date'],
          },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'block',
            label: 'Block',
            type: 'select',
            optionsKey: 'block',
            dependsOn: ['district'],
            required: true,
            placeholder: '-- Select Block --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'panchyat',
            label: 'Panchyat',
            type: 'select',
            optionsKey: 'panchyat',
            dependsOn: ['district', 'block'],
            required: true,
            hydrateKeys: ['panchyat', 'panchayat'],
            placeholder: '-- Select Panchyat --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.panchyats(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'ward_no',
            label: 'Ward No',
            type: 'select',
            optionsKey: 'ward_no',
            dependsOn: ['district', 'block', 'panchyat'],
            required: true,
            placeholder: '-- Select Ward --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.wards(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'pole_no',
            label: 'Pole No',
            type: 'select',
            optionsKey: 'pole_no',
            dependsOn: ['district', 'block', 'panchyat', 'ward_no'],
            required: true,
            placeholder: '-- Select Pole --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.poles(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (pid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.BIHAR.SSL.lookups!.poleDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  panchyat: vals.panchyat,
                  ward_no: vals.ward_no,
                  pid,
                })
              );
              const rawInst = pickDetailValue(d, ['date_of_installation', 'installation_date']);
              const digitsPhone = pickDetailValue(d, ['contact_no']).replace(/\D/g, '');
              const cleanPhone = digitsPhone.length >= 10 ? digitsPhone.slice(-10) : '';
              const rawLat = pickDetailValue(d, ['latitude']);
              const cleanLat = /^-?\d+(\.\d+)?$/.test(rawLat) ? rawLat : '';
              const rawLng = pickDetailValue(d, ['longitude']);
              const cleanLng = /^-?\d+(\.\d+)?$/.test(rawLng) ? rawLng : '';
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                beneficiary_name: pickDetailValue(d, ['beneficiary_name']),
                contact_no: cleanPhone,
                latitude: cleanLat,
                longitude: cleanLng,
                along_with_pole: pickDetailValue(d, ['along_with_pole', 'along_pole']),
                light_no: pickDetailValue(d, ['light_no']),
                luminary_no: pickDetailValue(d, ['luminary_no']),
                sim_no: pickDetailValue(d, ['sim_no']),
                battery_serial_no: pickDetailValue(d, ['battery_serial_no']),
                module_no: pickDetailValue(d, ['module_no']),
                date_of_installation: toInputDate(rawInst) || rawInst,
              };
            },
          },
=======
        title: 'Complaint Date & Location',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        pillLabel: 'Date & Location',
        description: 'Cascading District, Block, Panchyat, Ward and Pole lookup',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            submitDateFormat: 'dd-mm-yyyy',
            hydrateKeys: ['complaint_date', 'start_date'],
          },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
<<<<<<< HEAD
          {
            name: 'block',
            label: 'Block',
            type: 'select',
            optionsKey: 'block',
            dependsOn: ['district'],
            required: true,
            placeholder: '-- Select Block --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'panchyat',
            label: 'Panchyat',
            type: 'select',
            optionsKey: 'panchyat',
            dependsOn: ['district', 'block'],
            required: true,
            hydrateKeys: ['panchyat', 'panchayat'],
            placeholder: '-- Select Panchyat --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.panchyats(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'ward_no',
            label: 'Ward No',
            type: 'select',
            optionsKey: 'ward_no',
            dependsOn: ['district', 'block', 'panchyat'],
            required: true,
            placeholder: '-- Select Ward --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.wards(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'pole_no',
            label: 'Pole No',
            type: 'select',
            optionsKey: 'pole_no',
            dependsOn: ['district', 'block', 'panchyat', 'ward_no'],
            required: true,
            placeholder: '-- Select Pole --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.BIHAR.SSL.lookups!.poles(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (pid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.BIHAR.SSL.lookups!.poleDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  panchyat: vals.panchyat,
                  ward_no: vals.ward_no,
                  pid,
                })
              );
              const rawInst = pickDetailValue(d, ['date_of_installation', 'installation_date']);
              const digitsPhone = pickDetailValue(d, ['contact_no']).replace(/\D/g, '');
              const cleanPhone = digitsPhone.length >= 10 ? digitsPhone.slice(-10) : '';
              const rawLat = pickDetailValue(d, ['latitude']);
              const cleanLat = /^-?\d+(\.\d+)?$/.test(rawLat) ? rawLat : '';
              const rawLng = pickDetailValue(d, ['longitude']);
              const cleanLng = /^-?\d+(\.\d+)?$/.test(rawLng) ? rawLng : '';
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                beneficiary_name: pickDetailValue(d, ['beneficiary_name']),
                contact_no: cleanPhone,
                latitude: cleanLat,
                longitude: cleanLng,
                along_with_pole: pickDetailValue(d, ['along_with_pole', 'along_pole']),
                light_no: pickDetailValue(d, ['light_no']),
                luminary_no: pickDetailValue(d, ['luminary_no']),
                sim_no: pickDetailValue(d, ['sim_no']),
                battery_serial_no: pickDetailValue(d, ['battery_serial_no']),
                module_no: pickDetailValue(d, ['module_no']),
                date_of_installation: toInputDate(rawInst) || rawInst,
              };
            },
          },
=======
          { name: 'block', label: 'Block', type: 'text' },
          { name: 'panchyat', label: 'Panchyat', type: 'text', hydrateKeys: ['panchayat', 'panchyat'] },
          { name: 'ward_no', label: 'Ward No', type: 'text' },
          { name: 'pole_no', label: 'Pole No', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          { name: 'light_no', label: 'Light No', type: 'text' },
        ],
      },
      {
        id: 'bssl-sec-2',
        title: 'Beneficiary, GPS & Luminary Hardware',
        pillLabel: 'Hardware & GPS',
<<<<<<< HEAD
        description: 'Auto-populated Beneficiary, Contact, GPS, Luminary, SIM, Battery & Module details',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true, exactDigits: 10, placeholder: '10-digit mobile number' },
          { name: 'latitude', label: 'Latitude', type: 'text', numericOnly: true },
          { name: 'longitude', label: 'Longitude', type: 'text', numericOnly: true },
=======
<<<<<<< HEAD
        description: 'Auto-populated Beneficiary, Contact, GPS, Luminary, SIM, Battery & Module details',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true, exactDigits: 10, placeholder: '10-digit mobile number' },
          { name: 'latitude', label: 'Latitude', type: 'text', numericOnly: true },
          { name: 'longitude', label: 'Longitude', type: 'text', numericOnly: true },
=======
        description: 'Beneficiary Name, Contact No., GPS, Along With Pole, Luminary, SIM, Battery, Module & Installation Date',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel' },
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitude', label: 'Longitude', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          { name: 'along_with_pole', label: 'Along With Pole', type: 'text' },
          { name: 'luminary_no', label: 'Luminary No.', type: 'text' },
          { name: 'sim_no', label: 'SIM No.', type: 'text' },
          { name: 'battery_serial_no', label: 'Battery Serial No.', type: 'text' },
          { name: 'module_no', label: 'Module No.', type: 'text' },
          { name: 'date_of_installation', label: 'Date of Installation', type: 'date' },
        ],
      },
      {
        id: 'bssl-sec-3',
        title: 'Upload File, Source, Issue & Send SMS',
        pillLabel: 'Issue & File',
<<<<<<< HEAD
        description: 'Upload File (Required, Max 5 MB), Complaint Source, Complaint Issue, Complaint & Send SMS',
        fields: [
          { name: 'complaint_source', label: 'Complaint Source', type: 'text', placeholder: 'e.g. Phone / Self / Onsite' },
          { name: 'complaint_issue', label: 'Complaint Issue', type: 'select', required: true, options: SSL_COMPLAINT_ISSUES },
=======
<<<<<<< HEAD
        description: 'Upload File (Required, Max 5 MB), Complaint Source, Complaint Issue, Complaint & Send SMS',
        fields: [
          { name: 'complaint_source', label: 'Complaint Source', type: 'text', placeholder: 'e.g. Phone / Self / Onsite' },
          { name: 'complaint_issue', label: 'Complaint Issue', type: 'select', required: true, options: SSL_COMPLAINT_ISSUES },
=======
        description: 'Upload File, Complaint Source (Self/Onsite), Complaint Issue, Complaint & Send SMS',
        fields: [
          { name: 'complaint_source', label: 'Complaint Source', type: 'select', options: SSL_SOURCE_OPTIONS },
          { name: 'complaint_issue', label: 'Complaint Issue', type: 'select', options: SSL_COMPLAINT_ISSUES },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: true,
=======
<<<<<<< HEAD
            required: true,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Bihar SSL complaint...' },
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB)',
            existingFileKeys: ['file_url', 'file', 'document'],
          },
<<<<<<< HEAD
=======
=======
          { name: 'file', label: 'Upload File', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
    ],
  },
  table: {
<<<<<<< HEAD
    title: 'View Bihar SSL Complaints',
    subtitle: 'Manage Bihar SSL complaints, source (Self/Onsite), assignment & closer approval',
    cardTitle: 'Bihar SSL Complaints',
    viewAllTitle: 'View Bihar SSL All Complaints',
=======
<<<<<<< HEAD
    title: 'View Bihar SSL Complaints',
    subtitle: 'Manage Bihar SSL complaints, source (Self/Onsite), assignment & closer approval',
    cardTitle: 'Bihar SSL Complaints',
    viewAllTitle: 'View Bihar SSL All Complaints',
=======
    title: 'View bihar SSL Complaints',
    subtitle: 'Manage Bihar SSL complaints, source (Self/Onsite), assignment & closer approval',
    cardTitle: 'Bihar SSL Complaints',
    viewAllTitle: 'View bihar SSL All Complaints',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    viewAllSubtitle: 'Complete Bihar SSL complaint register across all districts & blocks',
    searchPlaceholder: 'Search complaint ID, district, block, pole no, luminary, beneficiary...',
    exportFileBase: 'Bihar_SSL_Complaints',
    exportTitle: 'Bihar SSL Complaints',
    kpis: LIVE_KPIS,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildSslClosedColumns('bihar', false),
        viewAllColumns: buildSslClosedColumns('bihar', true),
      },
    ],
<<<<<<< HEAD
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: withCloserApprovalColumn(buildSslColumns('bihar', true)),
    viewAllColumns: withCloserApprovalColumn(buildSslColumns('bihar', false)),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
=======
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: withCloserApprovalColumn(buildSslColumns('bihar', true)),
    viewAllColumns: withCloserApprovalColumn(buildSslColumns('bihar', false)),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
=======
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildSslColumns('bihar', true),
    viewAllColumns: buildSslColumns('bihar', false),
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Bihar SSL Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      fields: CLOSURE_FIELDS_BIHAR_SSL,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Bihar SSL Closer Status',
<<<<<<< HEAD
=======
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Bihar SSL Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Panchyat', keys: ['block', 'panchyat'] },
          { label: 'Ward / Pole / Light', keys: ['ward_no', 'pole_no', 'light_no'] },
        ],
      },
      {
        title: 'Hardware & Resolution',
        fields: [
          { label: 'Luminary No', keys: ['luminary_no'], type: 'monospace' },
          { label: 'SIM / Battery / Module', keys: ['sim_no', 'battery_serial_no', 'module_no'], type: 'monospace' },
          { label: 'Complaint Issue', keys: ['complaint_issue'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
      { key: 'document', keys: ['file_url', 'document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2', 'resolved_document'], label: 'Resolved Document' },
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Bihar SSL Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Panchyat', keys: ['block', 'panchyat'] },
          { label: 'Ward / Pole / Light', keys: ['ward_no', 'pole_no', 'light_no'] },
        ],
      },
      {
        title: 'Hardware & Resolution',
        fields: [
          { label: 'Luminary No', keys: ['luminary_no'], type: 'monospace' },
          { label: 'SIM / Battery / Module', keys: ['sim_no', 'battery_serial_no', 'module_no'], type: 'monospace' },
          { label: 'Complaint Issue', keys: ['complaint_issue'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'document', keys: ['file_url', 'document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2', 'resolved_document'], label: 'Resolved Document' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2', 'resolved_document'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    ],
  },
  dashboard: {
    title: 'Bihar SSL Complaint Dashboard',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    subtitle: 'Live Bihar SSL complaint counts and district / block / panchayat breakdown from API',
    breakdowns: [
      {
        key: 'district_ssl',
        title: 'District Wise Bihar SSL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_ssl',
        title: 'Block Wise Bihar SSL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'panchyat_ssl',
        title: 'Panchayat Wise Bihar SSL Complaints',
        labelColumnHeader: 'Panchayat',
        labelKeys: ['panchyat', 'panchayat', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
<<<<<<< HEAD
=======
=======
    subtitle: 'Overview of open and resolved Bihar SSL complaints',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  },
};
