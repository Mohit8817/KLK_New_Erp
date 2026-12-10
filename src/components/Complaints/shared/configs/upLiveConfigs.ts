<<<<<<< HEAD
import { createElement } from 'react';
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
import { COMPLAINT_APIS } from '../../Complaint_APIS';
import {
  complaintPortalService,
  normalizeOptions,
  toInputDate,
} from '../complaintPortalService';
<<<<<<< HEAD
import type { ComplaintColumnConfig, ComplaintModuleConfig } from '../complaintTypes';
=======
import type { ComplaintModuleConfig } from '../complaintTypes';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
import {
  CLOSER_BADGE_MAP,
  CLOSE_STATUS_MODAL,
  CLOSURE_FIELDS_ONGRID,
  CLOSURE_FIELDS_OPTIONAL_FILES,
  CLOSURE_FIELDS_STRICT,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
<<<<<<< HEAD
  SOURCE_BADGE_MAP,
} from './sharedHelpers';

function resolveKusumBBeneficiaryName(row: Record<string, any>): string {
  const flat = row?.beneficiary_name ?? row?.farmer_name;
  const flatStr = flat !== null && flat !== undefined ? String(flat).trim() : '';
  const nested = row?.kusum && typeof row.kusum === 'object' ? row.kusum.beneficiary : undefined;
  const nestedStr = nested !== null && nested !== undefined ? String(nested).trim() : '';
  if (flatStr && !/^\d+$/.test(flatStr) && flatStr.toLowerCase() !== 'null') {
    return flatStr;
  }
  return nestedStr || flatStr || '—';
}

function resolveKusumCFarmerName(row: Record<string, any>): string {
  const flat = row?.farmer_name ?? row?.beneficiary_name;
  const flatStr = flat !== null && flat !== undefined ? String(flat).trim() : '';
  const nested =
    row?.kusum && typeof row.kusum === 'object'
      ? row.kusum.f_farmer_name ?? row.kusum.farmer_name
      : undefined;
  const nestedStr = nested !== null && nested !== undefined ? String(nested).trim() : '';
  if (flatStr && !/^\d+$/.test(flatStr) && flatStr.toLowerCase() !== 'null') {
    return flatStr;
  }
  return nestedStr || flatStr || '—';
}

const KUSUM_B_COMMON_COLUMNS: ComplaintColumnConfig[] = [
  {
    key: 'raised_complaint',
    header: 'Raised By',
    kind: 'badge',
    keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
    badgeMap: SOURCE_BADGE_MAP,
  },
  { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
  { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
  { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
  { key: 'state', header: 'State', keys: ['state'] },
  { key: 'district', header: 'District', kind: 'strong', keys: ['district', 'kusum.installation_dsitrict'] },
  { key: 'village', header: 'Village', keys: ['village', 'kusum.installation_village'] },
  { key: 'location', header: 'Location', keys: ['location', 'kusum.location'] },
  {
    key: 'beneficiary_name',
    header: 'Beneficiary Name',
    kind: 'strong',
    keys: ['beneficiary_name', 'kusum.beneficiary', 'farmer_name'],
    exportAccessor: (row) => resolveKusumBBeneficiaryName(row),
    render: (row) =>
      createElement(
        'div',
        { style: { fontWeight: 600, color: 'var(--ax-text-strong)' } },
        resolveKusumBBeneficiaryName(row)
      ),
  },
  { key: 'father_name', header: 'Father Name', keys: ['father_name', 'kusum.father_name'] },
  { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'contact_number', 'kusum.mobile'] },
  { key: 'saral_id', header: 'Saral ID', kind: 'monospace', keys: ['saral_id', 'kusum.saral_id'] },
  { key: 'application_no', header: 'Application No', kind: 'monospace', keys: ['application_no', 'kusum.application_no'] },
  { key: 'category', header: 'Category', keys: ['category', 'kusum.category'] },
  { key: 'sys_installed', header: 'Installation Date', keys: ['sys_installed', 'kusum.sys_install_date', 'installation_date', 'sys_installed_date'] },
  { key: 'required_pump', header: 'Pumb Type', keys: ['required_pump', 'pump_type', 'pump_sub_type', 'kusum.required_pump', 'kusum.pump_sub_type'] },
  { key: 'pump_make', header: 'Pumb Make', keys: ['pump_make', 'kusum.pump_make'] },
  { key: 'module_make', header: 'Module Make', keys: ['module_make', 'kusum.module_make'] },
  { key: 'spv_capacity', header: 'SPV Capacity', keys: ['spv_capacity', 'kusum.spv_capacity'] },
  { key: 'total_pumb_cost', header: 'Total pumb Cost', keys: ['total_pumb_cost', 'total_pump_cost', 'kusum.total_pump_cost'] },
  { key: 'vendor_name', header: 'Vendor Name', keys: ['vendor_name', 'kusum.vendor'] },
  { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document', 'file1'] },
  { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
  { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
  { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
  { key: 'close_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'close_complaint_date', 'manual_close_date'] },
];

const KUSUM_B_OPEN_COLUMNS: ComplaintColumnConfig[] = [
  ...KUSUM_B_COMMON_COLUMNS,
  { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
  { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
  { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
  { key: 'r_file', header: 'Resolver Document', kind: 'image', keys: ['r_file_url', 'r_file', 'r_file2_url', 'r_file2'] },
  { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
  { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'closer_approved', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
];

const KUSUM_B_CLOSED_COLUMNS: ComplaintColumnConfig[] = [
  ...KUSUM_B_COMMON_COLUMNS,
  { key: 'manual_close_date', header: 'Manual Closed Date', keys: ['manual_close_date'] },
  { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
  { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
  { key: 'r_file', header: 'Resolved File', kind: 'image', keys: ['r_file_url', 'r_file'] },
  { key: 'r_file2', header: 'Document', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
  { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
  { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
  { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'closer_approved', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
];

=======
} from './sharedHelpers';

>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
/* ═══════════════════════════════════════════════════════════════════════════
 * UP KUSUM B (LIVE API + EXACT COLUMNS)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_KUSUM_B_CONFIG: ComplaintModuleConfig = {
  id: 'up.kusum_b',
  state: 'up',
  stateLabel: 'UP',
  category: 'kusum_b',
  categoryLabel: 'Kusum B Complaint',
  routes: {
    dashboard: '/kusum-b-complaint-dashboard/up',
    add: '/up-kusum-b-complaint',
    view: '/view-up-kusum-b-complaint',
  },
  api: COMPLAINT_APIS.UP.KUSUM_B,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Kusum B Complaint', href: '/kusum-b-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP Kusum B Complaint',
    editTitle: 'Edit UP Kusum B Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit Kusum B Complaint →',
    editSubmitLabel: 'Update Kusum B Complaint',
    sections: [
      {
        id: 'kb-sec-1',
        title: 'Complaint Date & Location Lookup',
        pillLabel: 'Date & Location',
        description: 'Select District, Village and Beneficiary to auto-fill Kusum B survey details',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            submitDateFormat: 'dd-mm-yyyy',
            hydrateKeys: ['complaint_date', 'created_date'],
          },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'village',
            label: 'Village',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.KUSUM_B.lookups!.villages(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'kbid',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district', 'village'],
            required: true,
            alsoSubmitOptionLabelAs: 'beneficiary_name',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.KUSUM_B.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data);
            },
<<<<<<< HEAD
            onChangeAutoFill: async (id, _vals, opts) => {
=======
            onChangeAutoFill: async (id) => {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.KUSUM_B.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({ id })
              );
              return {
                kbid: id,
<<<<<<< HEAD
                beneficiary_name:
                  pickDetailValue(d, ['beneficiary', 'beneficiary_name', 'farmer_name', 'f_name', 'name']) ||
                  opts.find((o) => o.value === id)?.label ||
                  '',
=======
                beneficiary_name: pickDetailValue(d, ['beneficiary_name', 'farmer_name', 'f_name', 'name']),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'f_mobile', 'mobile']),
                saral_id: pickDetailValue(d, ['saral_id', 'saral_no']),
                application_no: pickDetailValue(d, ['application_no', 'app_no']),
                gender: pickDetailValue(d, ['gender']),
                father_name: pickDetailValue(d, ['father_name', 'f_father_name']),
                category: pickDetailValue(d, ['category']),
                aadhar_status: pickDetailValue(d, ['aadhar_status']),
                location: pickDetailValue(d, ['location', 'address']),
                required_pump: pickDetailValue(d, ['required_pump', 'pump_type']),
                pump_sub_type: pickDetailValue(d, ['pump_sub_type']),
                pump_make: pickDetailValue(d, ['pump_make']),
                module_make: pickDetailValue(d, ['module_make']),
                spv_capacity: pickDetailValue(d, ['spv_capacity']),
<<<<<<< HEAD
                sys_installed: pickDetailValue(d, ['sys_installed', 'sys_install_date', 'sys_installed_date', 'installation_date']),
                total_pumb_cost: pickDetailValue(d, ['total_pumb_cost', 'total_pump_cost']),
                vendor_name: pickDetailValue(d, ['vendor_name', 'vendor']),
=======
                sys_installed: pickDetailValue(d, ['sys_installed', 'sys_installed_date', 'installation_date']),
                total_pumb_cost: pickDetailValue(d, ['total_pumb_cost', 'total_pump_cost']),
                vendor_name: pickDetailValue(d, ['vendor_name']),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
              };
            },
          },
        ],
      },
      {
        id: 'kb-sec-2',
        title: 'Beneficiary Details',
        pillLabel: 'Beneficiary',
<<<<<<< HEAD
        description: 'Auto-populated from selected beneficiary record',
        fields: [
=======
        description: 'Auto-populated from upsurveys record; editable if needed',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true, hydrateKeys: ['beneficiary_name', 'farmer_name'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'gender', label: 'Gender', type: 'select', required: true, options: ['Male', 'Female'] },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true, hydrateKeys: ['contact_no', 'contact_number'] },
          { name: 'application_no', label: 'Application No.', type: 'text', required: true },
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'father_name', label: 'Father Name', type: 'text' },
          { name: 'category', label: 'Category', type: 'text' },
          { name: 'aadhar_status', label: 'Aadhar Status', type: 'text' },
          { name: 'saral_id', label: 'Saral ID', type: 'text' },
        ],
      },
      {
        id: 'kb-sec-3',
        title: 'Pump & Technical Specifications',
        pillLabel: 'Pump & Tech',
        description: 'Required pump, make, module make, SPV capacity and cost details',
        fields: [
          { name: 'required_pump', label: 'Required Pump', type: 'text' },
          { name: 'pump_sub_type', label: 'Pumb Sub Type', type: 'text' },
          { name: 'pump_make', label: 'Pumb Make', type: 'text' },
          { name: 'module_make', label: 'Module Make', type: 'text' },
          { name: 'spv_capacity', label: 'SPV Capacity', type: 'number' },
          { name: 'sys_installed', label: 'SYS Installed Date', type: 'text' },
          { name: 'total_pumb_cost', label: 'Total Pumb Cost', type: 'number' },
          { name: 'vendor_name', label: 'Vendor Name', type: 'text' },
        ],
      },
      {
        id: 'kb-sec-4',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
        description: 'Attach proof file (JPG, JPEG, PNG, PDF up to 5 MB), describe complaint and choose SMS',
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
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the complaint in detail...' },
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: false,
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB)',
            existingFileKeys: ['file', 'document', 'file1'],
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Up Kusum B Complaints',
    subtitle: 'Manage UP Kusum B solar pump complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP Kusum B Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, district, village, Saral ID...',
    exportFileBase: 'UP_Kusum_B_Complaints',
    exportTitle: 'UP Kusum B Complaints',
    kpis: LIVE_KPIS,
<<<<<<< HEAD
    tabs: LIVE_TABS.map((t) =>
      t.key === 'open'
        ? { ...t, columns: KUSUM_B_OPEN_COLUMNS }
        : t.key === 'closed'
        ? { ...t, columns: KUSUM_B_CLOSED_COLUMNS }
        : t
    ),
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: KUSUM_B_OPEN_COLUMNS,
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: 'status',
    },
<<<<<<< HEAD
=======
=======
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: [
      { key: 'raised_by', header: 'Raised By', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'village', header: 'Village', keys: ['village'] },
      { key: 'location', header: 'Location', keys: ['location'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name', 'farmer_name'] },
      { key: 'father_name', header: 'Father Name', keys: ['father_name'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'contact_number'] },
      { key: 'saral_id', header: 'Saral ID', kind: 'monospace', keys: ['saral_id'] },
      { key: 'application_no', header: 'Application No', kind: 'monospace', keys: ['application_no'] },
      { key: 'category', header: 'Category', keys: ['category'] },
      { key: 'sys_installed', header: 'Installation Date', keys: ['sys_installed', 'installation_date', 'sys_installed_date'] },
      { key: 'required_pump', header: 'Pumb Type', keys: ['required_pump', 'pump_type', 'pump_sub_type'] },
      { key: 'pump_make', header: 'Pumb Make', keys: ['pump_make'] },
      { key: 'module_make', header: 'Module Make', keys: ['module_make'] },
      { key: 'spv_capacity', header: 'SPV Capacity', keys: ['spv_capacity'] },
      { key: 'total_pumb_cost', header: 'Total pumb Cost', keys: ['total_pumb_cost', 'total_pump_cost'] },
      { key: 'vendor_name', header: 'Vendor Name', keys: ['vendor_name'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file', 'document', 'file1'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'r_file', header: 'Resolver Document', kind: 'image', keys: ['r_file', 'r_file2'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Kusum B Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_STRICT,
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP Kusum B Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name', 'farmer_name'] },
          { label: 'Father Name', keys: ['father_name'] },
          { label: 'Contact No', keys: ['contact_no', 'contact_number'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Village / Location', keys: ['village', 'location'] },
          { label: 'Saral ID', keys: ['saral_id'], type: 'monospace' },
          { label: 'Application No', keys: ['application_no'], type: 'monospace' },
        ],
      },
      {
        title: 'Pump & Resolution',
        fields: [
          { label: 'Pumb Type', keys: ['required_pump', 'pump_type'] },
          { label: 'Pumb Make', keys: ['pump_make'] },
          { label: 'Module Make', keys: ['module_make'] },
          { label: 'SPV Capacity', keys: ['spv_capacity'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document', 'file1'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolver Document 2' },
=======
      { key: 'file', keys: ['file', 'document', 'file1'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2'], label: 'Resolver Document 2' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP Kusum B Complaint Dashboard',
    subtitle: 'Live Kusum B complaint counts and district / village breakdown from API',
    breakdowns: [
      {
        key: 'district_kusumb',
        title: 'District Wise Kusum B Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total', 'total_complaint', 'count'],
      },
      {
        key: 'village_kusumb',
        title: 'Village Wise Kusum B Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total', 'total_complaint', 'count'],
      },
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP KUSUM C (LIVE API + EXACT COLUMNS)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_KUSUM_C_CONFIG: ComplaintModuleConfig = {
  id: 'up.kusum_c',
  state: 'up',
  stateLabel: 'UP',
  category: 'kusum_c',
  categoryLabel: 'Kusum C Complaint',
  routes: {
    dashboard: '/kusum-c-complaint-dashboard/up',
    add: '/up-kusum-c-complaint',
    view: '/view-up-kusum-c-complaint',
  },
  api: COMPLAINT_APIS.UP.KUSUM_C,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Kusum C Complaint', href: '/kusum-c-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP Kusum C Complaint',
    editTitle: 'Edit UP Kusum C Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit Kusum C Complaint →',
    editSubmitLabel: 'Update Kusum C Complaint',
    sections: [
      {
        id: 'kc-sec-1',
        title: 'Complaint Date & Location Lookup',
        pillLabel: 'Date & Location',
        description: 'Select District, Post, Village and Farmer Name to auto-fill Kusum C details',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            submitDateFormat: 'dd-mm-yyyy',
            hydrateKeys: ['complaint_date', 'created_date'],
          },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'post',
            label: 'Post',
            type: 'select',
            optionsKey: 'posts',
            dependsOn: ['district'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.KUSUM_C.lookups!.posts as (p: Record<string, any>) => string)(vals)
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'village',
            label: 'Village',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district', 'post'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.KUSUM_C.lookups!.villages as (p: Record<string, any>) => string)(vals)
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'kcid',
            label: 'Farmer Name',
            type: 'select',
            optionsKey: 'farmer_name',
            dependsOn: ['district', 'post', 'village'],
            required: true,
            alsoSubmitOptionLabelAs: 'farmer_name',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.KUSUM_C.lookups!.farmers as (p: Record<string, any>) => string)(vals)
              );
              return normalizeOptions(data);
            },
<<<<<<< HEAD
            onChangeAutoFill: async (id, _vals, opts) => {
=======
            onChangeAutoFill: async (id) => {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.KUSUM_C.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({ id })
              );
              return {
                kcid: id,
<<<<<<< HEAD
                farmer_name:
                  pickDetailValue(d, ['f_farmer_name', 'farmer_name', 'beneficiary_name', 'beneficiary', 'name']) ||
                  opts.find((o) => o.value === id)?.label ||
                  '',
                contact_no: pickDetailValue(d, ['f_contact', 'contact_no', 'contact_number', 'mobile']),
                father_name: pickDetailValue(d, ['f_father_name', 'father_name']),
                lot_no: pickDetailValue(d, ['lot_no']),
                invoice_no: pickDetailValue(d, ['f_invoice_no', 'invoice_no']),
                pump_capicity: pickDetailValue(d, ['pump_capicity', 'pump_capacity']),
                contractor_name: pickDetailValue(d, ['c_contractor_name', 'contractor_name']),
                contractor_mo_no: pickDetailValue(d, ['c_contact_no', 'contractor_mo_no', 'contractor_number']),
                installation_date: toInputDate(pickDetailValue(d, ['inst_date', 'installation_date'])),
=======
                farmer_name: pickDetailValue(d, ['farmer_name', 'beneficiary_name', 'name']),
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                father_name: pickDetailValue(d, ['father_name']),
                lot_no: pickDetailValue(d, ['lot_no']),
                invoice_no: pickDetailValue(d, ['invoice_no']),
                pump_capicity: pickDetailValue(d, ['pump_capicity', 'pump_capacity']),
                contractor_name: pickDetailValue(d, ['contractor_name']),
                contractor_mo_no: pickDetailValue(d, ['contractor_mo_no', 'contractor_number']),
                installation_date: toInputDate(pickDetailValue(d, ['installation_date', 'inst_date'])),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
              };
            },
          },
        ],
      },
      {
        id: 'kc-sec-2',
        title: 'Farmer & Contractor Details',
        pillLabel: 'Farmer Details',
<<<<<<< HEAD
        description: 'Auto-populated from selected farmer record',
        fields: [
=======
        description: 'Auto-populated from c_kusum_details record; editable if needed',
        fields: [
          { name: 'farmer_name', label: 'Farmer Name', type: 'text', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true },
          { name: 'father_name', label: 'Father Name', type: 'text' },
          { name: 'lot_no', label: 'Lot No.', type: 'text' },
          { name: 'invoice_no', label: 'Invoice No.', type: 'text' },
          { name: 'pump_capicity', label: 'Pump Capicity', type: 'text', required: true },
          { name: 'contractor_name', label: 'Contractor Name', type: 'text' },
          { name: 'contractor_mo_no', label: 'Contractor Mobile No', type: 'tel' },
          { name: 'installation_date', label: 'Installation Date', type: 'date' },
        ],
      },
      {
        id: 'kc-sec-3',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
        description: 'Enter complaint description and optional attachment (max 5 MB)',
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
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the complaint in detail...' },
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: false,
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB)',
            existingFileKeys: ['file', 'document', 'file1'],
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Up Kusum C Complaints',
    subtitle: 'Manage UP Kusum C complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP Kusum C Complaints',
    searchPlaceholder: 'Search complaint ID, farmer, district, post, village, lot no...',
    exportFileBase: 'UP_Kusum_C_Complaints',
    exportTitle: 'UP Kusum C Complaints',
    kpis: LIVE_KPIS,
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: [
<<<<<<< HEAD
      {
        key: 'raised_complaint',
        header: 'Raised BY',
        kind: 'badge',
        keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
        badgeMap: SOURCE_BADGE_MAP,
      },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district', 'kusum.f_district'] },
      { key: 'post', header: 'Post', keys: ['post', 'kusum.f_post'] },
      { key: 'village', header: 'Village', keys: ['village', 'kusum.f_village'] },
      {
        key: 'farmer_name',
        header: 'Farmer Name',
        kind: 'strong',
        keys: ['farmer_name', 'kusum.f_farmer_name', 'beneficiary_name'],
        exportAccessor: (row) => resolveKusumCFarmerName(row),
        render: (row) =>
          createElement(
            'div',
            { style: { fontWeight: 600, color: 'var(--ax-text-strong)' } },
            resolveKusumCFarmerName(row)
          ),
      },
      { key: 'father_name', header: 'Father Name', keys: ['father_name', 'kusum.f_father_name'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'kusum.f_contact'] },
      { key: 'lot_no', header: 'Lot No', kind: 'monospace', keys: ['lot_no', 'kusum.lot_no'] },
      { key: 'pump_capicity', header: 'Pump Capacity', keys: ['pump_capicity', 'pump_capacity', 'kusum.pump_capacity'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name', 'kusum.c_contractor_name'] },
      { key: 'contractor_mo_no', header: 'Contractor No', kind: 'monospace', keys: ['contractor_mo_no', 'kusum.c_contact_no'] },
      { key: 'installation_date', header: 'Installation Date', keys: ['installation_date', 'kusum.inst_date'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document', 'file1'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'close_complaint_date', 'manual_close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_file', header: 'Resolved File', kind: 'image', keys: ['r_file_url', 'r_file'] },
      { key: 'r_file2', header: 'Resolved Doc 2', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'closer_approved', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: 'status',
    },
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'post', header: 'Post', keys: ['post'] },
      { key: 'village', header: 'Village', keys: ['village'] },
      { key: 'farmer_name', header: 'Farmer Name', kind: 'strong', keys: ['farmer_name', 'beneficiary_name'] },
      { key: 'father_name', header: 'Father Name', keys: ['father_name'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no'] },
      { key: 'lot_no', header: 'Lot No', kind: 'monospace', keys: ['lot_no'] },
      { key: 'pump_capicity', header: 'Pump Capacity', keys: ['pump_capicity', 'pump_capacity'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name'] },
      { key: 'contractor_mo_no', header: 'Contractor No', kind: 'monospace', keys: ['contractor_mo_no'] },
      { key: 'installation_date', header: 'Installation Date', keys: ['installation_date'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file', 'document', 'file1'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_file', header: 'Resolved File', kind: 'image', keys: ['r_file', 'r_file2'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Kusum C Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP Kusum C Complaint Details',
    detailGroups: [
      {
        title: 'Farmer & Location',
        fields: [
<<<<<<< HEAD
          { label: 'Farmer Name', keys: ['farmer_name', 'kusum.f_farmer_name', 'beneficiary_name'] },
          { label: 'Father Name', keys: ['father_name', 'kusum.f_father_name'] },
          { label: 'Contact No', keys: ['contact_no', 'kusum.f_contact'], type: 'phone' },
          { label: 'District', keys: ['district', 'kusum.f_district'] },
          { label: 'Post / Village', keys: ['post', 'village'] },
          { label: 'Lot No', keys: ['lot_no', 'kusum.lot_no'], type: 'monospace' },
=======
          { label: 'Farmer Name', keys: ['farmer_name', 'beneficiary_name'] },
          { label: 'Father Name', keys: ['father_name'] },
          { label: 'Contact No', keys: ['contact_no'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Post / Village', keys: ['post', 'village'] },
          { label: 'Lot No', keys: ['lot_no'], type: 'monospace' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        title: 'Technical & Resolution',
        fields: [
<<<<<<< HEAD
          { label: 'Pump Capacity', keys: ['pump_capicity', 'pump_capacity', 'kusum.pump_capacity'] },
          { label: 'Contractor', keys: ['contractor_name', 'kusum.c_contractor_name'] },
          { label: 'Contractor No', keys: ['contractor_mo_no', 'kusum.c_contact_no'], type: 'phone' },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks', 'close_remarks'] },
=======
          { label: 'Pump Capacity', keys: ['pump_capicity', 'pump_capacity'] },
          { label: 'Contractor', keys: ['contractor_name'] },
          { label: 'Contractor No', keys: ['contractor_mo_no'], type: 'phone' },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file'], label: 'Resolved File 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolved File 2' },
=======
      { key: 'file', keys: ['file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file'], label: 'Resolved File 1' },
      { key: 'r_file2', keys: ['r_file2'], label: 'Resolved File 2' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP Kusum C Complaint Dashboard',
    subtitle: 'Live Kusum C complaint counts and district / village breakdown from API',
    breakdowns: [
      {
        key: 'district_kusumc',
        title: 'District Wise Kusum C Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total', 'total_complaint', 'count'],
      },
      {
        key: 'village_kusumc',
        title: 'Village Wise Kusum C Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total', 'total_complaint', 'count'],
      },
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP ONGRID (LIVE API + EXACT COLUMNS)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_ONGRID_CONFIG: ComplaintModuleConfig = {
  id: 'up.ongrid',
  state: 'up',
  stateLabel: 'UP',
  category: 'ongrid',
  categoryLabel: 'Ongrid Complaint',
  routes: {
    dashboard: '/ongrid-complaint-dashboard/up',
    add: '/up-ongrid-complaint',
    view: '/view-up-ongrid-complaint',
  },
  api: COMPLAINT_APIS.UP.ONGRID,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Ongrid Complaint', href: '/ongrid-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP On Grid Complaint',
    editTitle: 'Edit UP On Grid Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit OnGrid Complaint →',
    editSubmitLabel: 'Update OnGrid Complaint',
    sections: [
      {
        id: 'og-sec-1',
        title: 'Complaint Date & Beneficiary Lookup',
        pillLabel: 'Date & District',
        description: 'Select District and Beneficiary Name to auto-fill OnGrid installation details',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            submitDateFormat: 'yyyy-mm-dd',
            hydrateKeys: ['complaint_date', 'created_date'],
          },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'ogid',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district'],
            required: true,
            alsoSubmitOptionLabelAs: 'beneficiary_name',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.ONGRID.lookups!.beneficiaries as (p: Record<string, any>) => string)(vals)
              );
              return normalizeOptions(data);
            },
<<<<<<< HEAD
            onChangeAutoFill: async (id, _vals, opts) => {
=======
            onChangeAutoFill: async (id) => {
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.ONGRID.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({ id })
              );
              return {
                ogid: id,
<<<<<<< HEAD
                beneficiary_name:
                  pickDetailValue(d, ['beneficiary_name', 'beneficiary', 'name']) ||
                  opts.find((o) => o.value === id)?.label ||
                  '',
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                plant_capacity: pickDetailValue(d, ['plant_capacity']),
                wo_no: pickDetailValue(d, ['wo_no', 'work_order_no']),
                wo_date: toInputDate(pickDetailValue(d, ['wo_date', 'work_order_date'])),
                firm_name: pickDetailValue(d, ['firm_name', 'firm']),
=======
                beneficiary_name: pickDetailValue(d, ['beneficiary_name', 'name']),
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                plant_capacity: pickDetailValue(d, ['plant_capacity']),
                wo_no: pickDetailValue(d, ['wo_no']),
                wo_date: toInputDate(pickDetailValue(d, ['wo_date'])),
                firm_name: pickDetailValue(d, ['firm_name']),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
                contractor_name: pickDetailValue(d, ['contractor_name']),
                contractor_number: pickDetailValue(d, ['contractor_number', 'contractor_mo_no']),
              };
            },
          },
        ],
      },
      {
        id: 'og-sec-2',
        title: 'Beneficiary & Work Order Details',
        pillLabel: 'Beneficiary & WO',
<<<<<<< HEAD
        description: 'Auto-populated from selected OnGrid beneficiary record',
        fields: [
=======
        description: 'Auto-populated from ongrids table; 10-digit contact number required',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true },
          { name: 'plant_capacity', label: 'Plant Capacity', type: 'number', required: true },
          { name: 'wo_no', label: 'Work Order No.', type: 'text' },
          { name: 'wo_date', label: 'Work Order Date', type: 'date' },
          { name: 'firm_name', label: 'Firm Name', type: 'text' },
          { name: 'contractor_name', label: 'Contractor Name', type: 'text' },
          { name: 'contractor_number', label: 'Contractor No.', type: 'tel' },
        ],
      },
      {
        id: 'og-sec-3',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
        description: 'Upload required document (JPG, JPEG, PNG or PDF, max 5 MB) and enter complaint',
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
            required: true,
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the complaint in detail...' },
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB) — Required',
            existingFileKeys: ['file', 'document', 'file1'],
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Up ON Grid Complaints',
    subtitle: 'Manage UP OnGrid complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP OnGrid Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, district, WO no, contractor...',
    exportFileBase: 'UP_OnGrid_Complaints',
    exportTitle: 'UP OnGrid Complaints',
    kpis: LIVE_KPIS,
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: [
<<<<<<< HEAD
      {
        key: 'raised_complaint',
        header: 'Raised BY',
        kind: 'badge',
        keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
        badgeMap: SOURCE_BADGE_MAP,
      },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district', 'ongrid.district'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name', 'ongrid.beneficiary_name'] },
      { key: 'contact_no', header: 'Contact Number', kind: 'monospace', keys: ['contact_no', 'contact_number', 'ongrid.contact_number'] },
      { key: 'wo_no', header: 'Work Order No.', kind: 'monospace', keys: ['wo_no', 'ongrid.work_order_no'] },
      { key: 'wo_date', header: 'Work Order Date', keys: ['wo_date', 'ongrid.work_order_date'] },
      { key: 'plant_capacity', header: 'Plant Capacity', keys: ['plant_capacity', 'ongrid.plant_capacity'] },
      { key: 'firm_name', header: 'Firm Name', keys: ['firm_name', 'ongrid.firm'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name', 'ongrid.contractor_name'] },
      { key: 'contractor_number', header: 'Contractor Number', kind: 'monospace', keys: ['contractor_number', 'ongrid.contractor_number'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'close_complaint_date', 'manual_close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'r_file', header: 'Resolver Doc 1', kind: 'image', keys: ['r_file_url', 'r_file'] },
      { key: 'r_file2', header: 'Resolver Doc 2', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'closer_approved', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: 'status',
    },
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
      { key: 'contact_no', header: 'Contact Number', kind: 'monospace', keys: ['contact_no', 'contact_number'] },
      { key: 'wo_no', header: 'Work Order No.', kind: 'monospace', keys: ['wo_no'] },
      { key: 'wo_date', header: 'Work Order Date', keys: ['wo_date'] },
      { key: 'plant_capacity', header: 'Plant Capacity', keys: ['plant_capacity'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name'] },
      { key: 'contractor_number', header: 'Contractor Number', kind: 'monospace', keys: ['contractor_number'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file', 'document'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'r_file', header: 'Resolver Document', kind: 'image', keys: ['r_file', 'r_file2'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close OnGrid Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_ONGRID,
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP OnGrid Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & WO Details',
        fields: [
<<<<<<< HEAD
          { label: 'Beneficiary Name', keys: ['beneficiary_name', 'ongrid.beneficiary_name'] },
          { label: 'Contact Number', keys: ['contact_no', 'contact_number', 'ongrid.contact_number'], type: 'phone' },
          { label: 'District', keys: ['district', 'ongrid.district'] },
          { label: 'Plant Capacity', keys: ['plant_capacity', 'ongrid.plant_capacity'] },
          { label: 'Work Order No. / Date', keys: ['wo_no', 'wo_date', 'ongrid.work_order_no'] },
          { label: 'Firm Name', keys: ['firm_name', 'ongrid.firm'] },
=======
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact Number', keys: ['contact_no', 'contact_number'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Plant Capacity', keys: ['plant_capacity'] },
          { label: 'Work Order No. / Date', keys: ['wo_no', 'wo_date'] },
          { label: 'Firm Name', keys: ['firm_name'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        title: 'Contractor & Resolution',
        fields: [
<<<<<<< HEAD
          { label: 'Contractor Name', keys: ['contractor_name', 'ongrid.contractor_name'] },
          { label: 'Contractor Number', keys: ['contractor_number', 'ongrid.contractor_number'], type: 'phone' },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks', 'close_remarks'] },
=======
          { label: 'Contractor Name', keys: ['contractor_name'] },
          { label: 'Contractor Number', keys: ['contractor_number'], type: 'phone' },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolver Document 2' },
=======
      { key: 'file', keys: ['file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2'], label: 'Resolver Document 2' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP OnGrid Complaint Dashboard',
    subtitle: 'Live OnGrid complaint counts and district breakdown from API',
    breakdowns: [
      {
        key: 'district_ongrid',
        title: 'District Wise OnGrid Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total', 'total_complaint', 'count'],
      },
    ],
  },
};
