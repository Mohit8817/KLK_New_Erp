import { COMPLAINT_APIS } from '../../Complaint_APIS';
<<<<<<< HEAD
import { complaintPortalService, normalizeOptions, toInputDate } from '../complaintPortalService';
=======
<<<<<<< HEAD
import { complaintPortalService, normalizeOptions, toInputDate } from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
} from '../complaintTypes';
import {
  buildSslClosedColumns,
=======
<<<<<<< HEAD
import { complaintPortalService, normalizeOptions } from '../complaintPortalService';
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
} from '../complaintTypes';
import {
<<<<<<< HEAD
  buildSslClosedColumns,
=======
=======
import type { ComplaintColumnConfig, ComplaintFormSectionConfig, ComplaintModuleConfig } from '../complaintTypes';
import {
  buildSrtColumns,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  buildSslColumns,
  CLOSER_BADGE_MAP,
  CLOSE_STATUS_MODAL,
  CLOSURE_FIELDS_OPTIONAL_FILES,
  LIVE_KPIS,
  LIVE_TABS,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  pickDetailValue,
  renderSummaryCell,
  SOURCE_BADGE_MAP,
  SSL_CLOSE_STATUS_MODAL,
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
} from './sharedHelpers';

const CLOSURE_FIELDS_JK_SWP: ComplaintActionFieldConfig[] = [
<<<<<<< HEAD
=======
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: false, placeholder: 'resolver@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Resolver contact number' },
  { name: 'close_date', label: 'Close Date', type: 'date', required: true },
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
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'image', label: 'Resolved Document', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
];

const RAISED_BY_COLUMN: ComplaintColumnConfig = {
  key: 'raised_complaint',
  header: 'Raised BY',
  kind: 'badge',
  keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
  badgeMap: SOURCE_BADGE_MAP,
};

function buildJkSwpColumns(includeCloserApproval: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    RAISED_BY_COLUMN,
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'customer_no', header: 'Customer Number', kind: 'monospace', keys: ['customer_no', 'customer_number'] },
    { key: 'name', header: 'Name', kind: 'strong', keys: ['name', 'beneficiary_name'] },
    { key: 'father_name', header: "Father's Name", keys: ['father_name'] },
    { key: 'email', header: 'Email', keys: ['email'] },
    { key: 'mobile', header: 'Mobile', kind: 'monospace', keys: ['mobile', 'contact_no', 'contact_number'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'village', header: 'Village', keys: ['village'] },
    { key: 'tehsil', header: 'Tehsil', keys: ['tehsil', 'taluka'] },
    { key: 'post', header: 'Post', keys: ['post'] },
    { key: 'pin', header: 'Pin', kind: 'monospace', keys: ['pin'] },
    { key: 'pump_type', header: 'Pump Type', keys: ['pump_type'] },
    { key: 'pump_capacity', header: 'Pump Capacity', keys: ['pump_capacity'] },
    { key: 'pump_subtype', header: 'Pump Subtype', keys: ['pump_subtype', 'pump_sub_type'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'image', header: 'Document', kind: 'image', keys: ['image_url', 'image', 'document', 'file1'] },
    { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
    { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'close_date', header: 'Resolved Date', keys: ['close_date', 'resolved_date', 'manual_close_date'] },
    { key: 'r_email', header: 'Resolver Email', keys: ['r_email', 'resolver_email'] },
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
    { key: 'file', header: 'Resolved Document', kind: 'image', keys: ['file_url', 'file', 'r_file', 'resolved_document'] },
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
<<<<<<< HEAD
=======
    { key: 'status', header: 'Closer Aproved', kind: 'badge', keys: ['status', 'closer_approved', 'close_status'], badgeMap: CLOSER_BADGE_MAP },
<<<<<<< HEAD
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  ];
  if (includeCloserApproval) {
    cols.push({
      key: 'close_status',
      header: 'Closer Aproved',
      kind: 'closerApproval',
      keys: ['close_status', 'closer_approved', 'status'],
      badgeMap: CLOSER_BADGE_MAP,
    });
  }
  cols.push({
    key: 'created_by',
    header: 'Created By',
    keys: ['created_by_name', 'user.name', 'created_by'],
  });
  return cols;
}

function buildJkSwpConfig(state: 'kashmir' | 'jammu', stateLabel: string): ComplaintModuleConfig {
  const api = state === 'kashmir' ? COMPLAINT_APIS.KASHMIR.SWP : COMPLAINT_APIS.JAMMU.SWP;
  const secPrefix = state === 'kashmir' ? 'km' : 'jm';

  return {
    id: `${state}.swp`,
    state,
    stateLabel,
    category: 'swp',
    categoryLabel: 'SWP Complaint',
    routes: {
      dashboard: `/swp-complaint-dashboard/${state}`,
      add: `/${state}-swp-complaint`,
      view: `/view-${state}-swp-complaint`,
    },
    api,
    breadcrumbsBase: [
      { label: 'ERP Dashboard', href: '/' },
      { label: 'Complaints', href: '/complaint-dashboard' },
      { label: stateLabel },
      { label: 'SWP Complaint', href: `/swp-complaint-dashboard/${state}` },
    ],
    form: {
      title: `Add ${stateLabel} SWP Complaint`,
      editTitle: `Edit ${stateLabel} SWP Complaint`,
      subtitle: 'The field labels marked with * are required input fields.',
      cardSubtitle: 'Select Customer No to auto-populate farmer & pump details, or choose New to enter manually.',
      submitLabel: `Submit ${stateLabel} SWP Complaint →`,
      editSubmitLabel: `Update ${stateLabel} SWP Complaint`,
      sections: [
        {
          id: `${secPrefix}-swp-sec-1`,
          title: 'Complaint Date & Customer Details',
          pillLabel: 'Date & Customer',
          description: 'Select Complaint Date and Customer No to load customer details',
          fields: [
            {
              name: 'complaint_date',
              label: 'Complaint Date',
              type: 'date',
              required: state === 'kashmir',
              defaultValue: new Date().toISOString().slice(0, 10),
              hydrateKeys: ['start_date', 'complaint_date'],
            },
            {
              name: 'site_id',
              label: 'Customer No',
              type: 'select',
              optionsKey: state,
              prependOptions: [{ value: 'new', label: 'New' }],
              required: false,
              visibleWhen: (_vals, editing) => !editing,
              placeholder: '-- Select Customer --',
              onChangeAutoFill: async (id, _vals, opts) => {
                if (id === 'new') {
                  return {
                    customer_no: '',
                    name: '',
                    father_name: '',
                    mobile: '',
                    district: '',
                    village: '',
                    tehsil: '',
                    post: '',
                    pin: '',
                    pump_capacity: '',
                    pump_type: '',
                    pump_subtype: '',
                  };
                }
                const d = await complaintPortalService.fetchLookup(
                  (api.lookups!.details as (p: Record<string, any>) => string)({ id })
                );
                const selectedOpt = opts?.find((o) => String(o.value) === String(id));
                const rawDigits = pickDetailValue(d, ['contact_number', 'mobile', 'contact_no']).replace(/\D/g, '');
                const cleanMobile = rawDigits.length >= 10 ? rawDigits.slice(-10) : rawDigits;
                return {
                  customer_no:
                    pickDetailValue(d, ['f_customer_no', 'customer_no']) ||
                    String(selectedOpt?.meta?.f_customer_no || selectedOpt?.label || ''),
                  name: pickDetailValue(d, ['f_farmer_name', 'name']),
                  father_name: pickDetailValue(d, ['f_father_name', 'father_name']),
                  mobile: cleanMobile,
                  district: pickDetailValue(d, ['district']),
                  village: pickDetailValue(d, ['village', 'f_village']),
                  tehsil: pickDetailValue(d, ['tehsil', 'f_tehsil']),
                  post: pickDetailValue(d, ['post']),
                  pin: pickDetailValue(d, ['f_pin', 'pin']),
                  pump_capacity: pickDetailValue(d, ['p_pump_capacity', 'pump_capacity']),
                  pump_type: pickDetailValue(d, ['p_pump_type', 'pump_type']),
                  pump_subtype: pickDetailValue(d, ['p_pump_subtype', 'pump_subtype']),
                };
              },
            },
            {
              name: 'customer_no',
              label: 'Customer No (Manual / Edit)',
              type: 'text',
              required: true,
              visibleWhen: (vals, editing) =>
                vals.site_id === 'new' || editing || (Boolean(vals.site_id) && !String(vals.customer_no || '').trim()),
              placeholder: 'e.g. CUST1001',
            },
            { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'Beneficiary / Farmer Name' },
            {
              name: 'mobile',
              label: 'Mobile',
              type: 'tel',
              required: true,
              exactDigits: 10,
              placeholder: '10-digit mobile number',
            },
            { name: 'email', label: 'Email', type: 'email', required: false, placeholder: 'Optional email address' },
            { name: 'father_name', label: 'Father Name', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-2`,
          title: 'Location Details',
          pillLabel: 'Location',
          description: 'District, Post, Village, Tehsil and Pin code',
          fields: [
            { name: 'district', label: 'District', type: 'text', required: true },
            { name: 'post', label: 'Post', type: 'text', required: false },
            { name: 'village', label: 'Village', type: 'text', required: false },
            { name: 'tehsil', label: 'Tehsil', type: 'text', required: false, hydrateKeys: ['tehsil', 'taluka'] },
            { name: 'pin', label: 'Pin', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-3`,
          title: 'Pump Specifications',
          pillLabel: 'Pump Details',
          description: 'Pump Capacity/Kw, Pump Type and Pump Subtype',
          fields: [
            { name: 'pump_capacity', label: 'Pump Capacity/Kw', type: 'text', required: false },
            { name: 'pump_type', label: 'Pump Type', type: 'text', required: false },
            { name: 'pump_subtype', label: 'Pump Subtype', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-4`,
          title: 'Complaint, Document & Send SMS',
          pillLabel: 'Complaint & File',
          description: 'Upload supporting document (optional), enter complaint, and select Send SMS preference',
          fields: [
            {
              name: 'document',
              label: 'Document',
              type: 'file',
              required: false,
              maxSizeMb: 5,
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
              existingFileKeys: ['image_url', 'image', 'document'],
            },
            {
              name: 'complaint',
              label: 'Complaint',
              type: 'textarea',
              required: true,
              colSpan: 'full',
              placeholder: 'Describe the complaint in detail...',
            },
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
          ],
        },
      ],
    },
    table: {
      title: `View ${stateLabel} SWP Complaints`,
      subtitle: `Manage ${stateLabel} SWP complaints, vendor assignment, closure & approval status`,
      cardTitle: `${stateLabel} SWP Complaints`,
      searchPlaceholder: 'Search complaint ID, customer no, name, mobile, district, village...',
      exportFileBase: `${stateLabel}_SWP_Complaints`,
      exportTitle: `${stateLabel} SWP Complaints`,
      kpis: LIVE_KPIS,
      tabs: [
        LIVE_TABS[0],
        {
          ...LIVE_TABS[1],
          columns: buildJkSwpColumns(false),
        },
      ],
      filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
      columns: buildJkSwpColumns(true),
      inlineAssign: {
        enabled: true,
        includeSelf: true,
        includeOnsite: true,
        payloadComplaintKey: 'id',
        payloadVendorKey: 'assign',
        payloadStatusKey: '',
      },
      closeModal: {
        enabled: true,
        buttonLabel: 'Close',
        title: `Close ${stateLabel} SWP Complaint`,
        submitLabel: 'Close Complaint',
        fields: CLOSURE_FIELDS_JK_SWP,
      },
      actionModal: {
        ...SSL_CLOSE_STATUS_MODAL,
        title: `Change ${stateLabel} SWP Closer Status`,
      },
      allowEdit: true,
      allowDelete: true,
      detailTitle: `${stateLabel} SWP Complaint Details`,
      detailGroups: [
        {
          title: 'Customer & Location',
          fields: [
            { label: 'Customer No', keys: ['customer_no', 'customer_number'], type: 'monospace' },
            { label: 'Name', keys: ['name', 'beneficiary_name'] },
            { label: "Father's Name", keys: ['father_name'] },
            { label: 'Mobile', keys: ['mobile', 'contact_no'], type: 'phone' },
            { label: 'Email', keys: ['email'] },
            { label: 'District / Tehsil', keys: ['district', 'tehsil', 'taluka'] },
            { label: 'Village / Post / Pin', keys: ['village', 'post', 'pin'] },
          ],
        },
        {
          title: 'Pump & Resolution',
          fields: [
            { label: 'Pump Capacity', keys: ['pump_capacity'] },
            { label: 'Pump Type / Subtype', keys: ['pump_type', 'pump_subtype'] },
            { label: 'Complaint', keys: ['complaint'] },
            { label: 'Resolved By', keys: ['resolved_by'] },
            { label: 'Resolved Date', keys: ['close_date', 'resolved_date', 'manual_close_date'] },
            { label: 'Resolver Phone', keys: ['r_mobile'], type: 'phone' },
            { label: 'Resolver Email', keys: ['r_email'] },
            { label: 'Resolved Remark', keys: ['remarks', 'resolved_remark'] },
<<<<<<< HEAD
            { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
<<<<<<< HEAD
            { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
            { label: 'Created By', keys: ['created_by_name', 'created_by'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          ],
        },
      ],
      photoFields: [
        { key: 'image', keys: ['image_url', 'image', 'document'], label: 'Complaint Document' },
        { key: 'file', keys: ['file_url', 'file', 'r_file', 'resolved_document'], label: 'Resolved Document' },
      ],
    },
    dashboard: {
      title: `${stateLabel} SWP Complaint Dashboard`,
      subtitle: `Live ${stateLabel} SWP complaint counts and district / village / tehsil breakdown from API`,
      cardTitle: `${stateLabel} SWP Complaints Summary`,
      breakdowns: [
        {
          key: 'district_swp',
          title: `District Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'District',
          labelKeys: ['district', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
        {
          key: 'village_swp',
          title: `Village Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'Village',
          labelKeys: ['village', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
        {
          key: 'tehsil_swp',
          title: `Tehsil Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'Tehsil',
          labelKeys: ['tehsil', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
      ],
    },
  };
}

<<<<<<< HEAD
export const KASHMIR_SWP_CONFIG: ComplaintModuleConfig = buildJkSwpConfig('kashmir', 'Kashmir');

export const JAMMU_SWP_CONFIG: ComplaintModuleConfig = buildJkSwpConfig('jammu', 'Jammu');
=======
<<<<<<< HEAD
const CLOSURE_FIELDS_KASHMIR_SWP: ComplaintActionFieldConfig[] = [
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: false, placeholder: 'resolver@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Resolver contact number' },
  { name: 'close_date', label: 'Close Date', type: 'date', required: true },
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
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'image', label: 'Resolved Document', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
];

const RAISED_BY_COLUMN: ComplaintColumnConfig = {
  key: 'raised_complaint',
  header: 'Raised BY',
  kind: 'badge',
  keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
  badgeMap: SOURCE_BADGE_MAP,
};

function buildJkSwpColumns(includeCloserApproval: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    RAISED_BY_COLUMN,
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'customer_no', header: 'Customer Number', kind: 'monospace', keys: ['customer_no', 'customer_number'] },
    { key: 'name', header: 'Name', kind: 'strong', keys: ['name', 'beneficiary_name'] },
    { key: 'father_name', header: "Father's Name", keys: ['father_name'] },
    { key: 'email', header: 'Email', keys: ['email'] },
    { key: 'mobile', header: 'Mobile', kind: 'monospace', keys: ['mobile', 'contact_no', 'contact_number'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'village', header: 'Village', keys: ['village'] },
    { key: 'tehsil', header: 'Tehsil', keys: ['tehsil', 'taluka'] },
    { key: 'post', header: 'Post', keys: ['post'] },
    { key: 'pin', header: 'Pin', kind: 'monospace', keys: ['pin'] },
    { key: 'pump_type', header: 'Pump Type', keys: ['pump_type'] },
    { key: 'pump_capacity', header: 'Pump Capacity', keys: ['pump_capacity'] },
    { key: 'pump_subtype', header: 'Pump Subtype', keys: ['pump_subtype', 'pump_sub_type'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'image', header: 'Document', kind: 'image', keys: ['image_url', 'image', 'document', 'file1'] },
    { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
    { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'close_date', header: 'Resolved Date', keys: ['close_date', 'resolved_date', 'manual_close_date'] },
    { key: 'r_email', header: 'Resolver Email', keys: ['r_email', 'resolver_email'] },
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
    { key: 'file', header: 'Resolved Document', kind: 'image', keys: ['file_url', 'file', 'r_file', 'resolved_document'] },
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
  ];
  if (includeCloserApproval) {
    cols.push({
      key: 'close_status',
      header: 'Closer Aproved',
      kind: 'closerApproval',
      keys: ['close_status', 'closer_approved', 'status'],
      badgeMap: CLOSER_BADGE_MAP,
    });
  }
  cols.push({
    key: 'created_by',
    header: 'Created By',
    keys: ['created_by_name', 'user.name', 'created_by'],
  });
  return cols;
}

function buildJkSwpConfig(state: 'kashmir' | 'jammu', stateLabel: string): ComplaintModuleConfig {
  const api = state === 'kashmir' ? COMPLAINT_APIS.KASHMIR.SWP : COMPLAINT_APIS.JAMMU.SWP;
  const secPrefix = state === 'kashmir' ? 'km' : 'jm';

<<<<<<< HEAD
  return {
    id: `${state}.swp`,
    state,
    stateLabel,
    category: 'swp',
    categoryLabel: 'SWP Complaint',
    routes: {
      dashboard: `/swp-complaint-dashboard/${state}`,
      add: `/${state}-swp-complaint`,
      view: `/view-${state}-swp-complaint`,
    },
    api,
    breadcrumbsBase: [
      { label: 'ERP Dashboard', href: '/' },
      { label: 'Complaints', href: '/complaint-dashboard' },
      { label: stateLabel },
      { label: 'SWP Complaint', href: `/swp-complaint-dashboard/${state}` },
    ],
    form: {
      title: `Add ${stateLabel} SWP Complaint`,
      editTitle: `Edit ${stateLabel} SWP Complaint`,
      subtitle: 'The field labels marked with * are required input fields.',
      cardSubtitle: 'Select Customer No to auto-populate farmer & pump details, or choose New to enter manually.',
      submitLabel: `Submit ${stateLabel} SWP Complaint →`,
      editSubmitLabel: `Update ${stateLabel} SWP Complaint`,
      sections: [
        {
          id: `${secPrefix}-swp-sec-1`,
          title: 'Complaint Date & Customer Details',
          pillLabel: 'Date & Customer',
          description: 'Select Complaint Date and Customer No to load customer details',
          fields: [
            {
              name: 'complaint_date',
              label: 'Complaint Date',
              type: 'date',
              required: state === 'kashmir',
              defaultValue: new Date().toISOString().slice(0, 10),
              hydrateKeys: ['start_date', 'complaint_date'],
            },
            {
              name: 'site_id',
              label: 'Customer No',
              type: 'select',
              optionsKey: state,
              prependOptions: [{ value: 'new', label: 'New' }],
              required: false,
              visibleWhen: (_vals, editing) => !editing,
              placeholder: '-- Select Customer --',
              onChangeAutoFill: async (id, _vals, opts) => {
                if (id === 'new') {
                  return {
                    customer_no: '',
                    name: '',
                    father_name: '',
                    mobile: '',
                    district: '',
                    village: '',
                    tehsil: '',
                    post: '',
                    pin: '',
                    pump_capacity: '',
                    pump_type: '',
                    pump_subtype: '',
                  };
                }
                const d = await complaintPortalService.fetchLookup(
                  (api.lookups!.details as (p: Record<string, any>) => string)({ id })
                );
                const selectedOpt = opts?.find((o) => String(o.value) === String(id));
                const rawDigits = pickDetailValue(d, ['contact_number', 'mobile', 'contact_no']).replace(/\D/g, '');
                const cleanMobile = rawDigits.length >= 10 ? rawDigits.slice(-10) : rawDigits;
                return {
                  customer_no:
                    pickDetailValue(d, ['f_customer_no', 'customer_no']) ||
                    String(selectedOpt?.meta?.f_customer_no || selectedOpt?.label || ''),
                  name: pickDetailValue(d, ['f_farmer_name', 'name']),
                  father_name: pickDetailValue(d, ['f_father_name', 'father_name']),
                  mobile: cleanMobile,
                  district: pickDetailValue(d, ['district']),
                  village: pickDetailValue(d, ['village', 'f_village']),
                  tehsil: pickDetailValue(d, ['tehsil', 'f_tehsil']),
                  post: pickDetailValue(d, ['post']),
                  pin: pickDetailValue(d, ['f_pin', 'pin']),
                  pump_capacity: pickDetailValue(d, ['p_pump_capacity', 'pump_capacity']),
                  pump_type: pickDetailValue(d, ['p_pump_type', 'pump_type']),
                  pump_subtype: pickDetailValue(d, ['p_pump_subtype', 'pump_subtype']),
                };
              },
            },
            {
              name: 'customer_no',
              label: 'Customer No (Manual / Edit)',
              type: 'text',
              required: true,
              visibleWhen: (vals, editing) =>
                vals.site_id === 'new' || editing || (Boolean(vals.site_id) && !String(vals.customer_no || '').trim()),
              placeholder: 'e.g. CUST1001',
            },
            { name: 'name', label: 'Name', type: 'text', required: true, placeholder: 'Beneficiary / Farmer Name' },
            {
              name: 'mobile',
              label: 'Mobile',
              type: 'tel',
              required: true,
              exactDigits: 10,
              placeholder: '10-digit mobile number',
            },
            { name: 'email', label: 'Email', type: 'email', required: false, placeholder: 'Optional email address' },
            { name: 'father_name', label: 'Father Name', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-2`,
          title: 'Location Details',
          pillLabel: 'Location',
          description: 'District, Post, Village, Tehsil and Pin code',
          fields: [
            { name: 'district', label: 'District', type: 'text', required: true },
            { name: 'post', label: 'Post', type: 'text', required: false },
            { name: 'village', label: 'Village', type: 'text', required: false },
            { name: 'tehsil', label: 'Tehsil', type: 'text', required: false, hydrateKeys: ['tehsil', 'taluka'] },
            { name: 'pin', label: 'Pin', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-3`,
          title: 'Pump Specifications',
          pillLabel: 'Pump Details',
          description: 'Pump Capacity/Kw, Pump Type and Pump Subtype',
          fields: [
            { name: 'pump_capacity', label: 'Pump Capacity/Kw', type: 'text', required: false },
            { name: 'pump_type', label: 'Pump Type', type: 'text', required: false },
            { name: 'pump_subtype', label: 'Pump Subtype', type: 'text', required: false },
          ],
        },
        {
          id: `${secPrefix}-swp-sec-4`,
          title: 'Complaint, Document & Send SMS',
          pillLabel: 'Complaint & File',
          description: 'Upload supporting document (optional), enter complaint, and select Send SMS preference',
          fields: [
            {
              name: 'document',
              label: 'Document',
              type: 'file',
              required: false,
              maxSizeMb: 5,
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
              existingFileKeys: ['image_url', 'image', 'document'],
            },
            {
              name: 'complaint',
              label: 'Complaint',
              type: 'textarea',
              required: true,
              colSpan: 'full',
              placeholder: 'Describe the complaint in detail...',
            },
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
          ],
        },
      ],
    },
    table: {
      title: `View ${stateLabel} SWP Complaints`,
      subtitle: `Manage ${stateLabel} SWP complaints, vendor assignment, closure & approval status`,
      cardTitle: `${stateLabel} SWP Complaints`,
      searchPlaceholder: 'Search complaint ID, customer no, name, mobile, district, village...',
      exportFileBase: `${stateLabel}_SWP_Complaints`,
      exportTitle: `${stateLabel} SWP Complaints`,
      kpis: LIVE_KPIS,
      tabs: [
        LIVE_TABS[0],
        {
          ...LIVE_TABS[1],
          columns: buildJkSwpColumns(false),
        },
      ],
      filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
      columns: buildJkSwpColumns(true),
      inlineAssign: {
        enabled: true,
        includeSelf: true,
        includeOnsite: true,
        payloadComplaintKey: 'id',
        payloadVendorKey: 'assign',
        payloadStatusKey: '',
      },
      closeModal: {
        enabled: true,
        buttonLabel: 'Close',
        title: `Close ${stateLabel} SWP Complaint`,
        submitLabel: 'Close Complaint',
        fields: CLOSURE_FIELDS_JK_SWP,
      },
      actionModal: {
        ...SSL_CLOSE_STATUS_MODAL,
        title: `Change ${stateLabel} SWP Closer Status`,
      },
      allowEdit: true,
      allowDelete: true,
      detailTitle: `${stateLabel} SWP Complaint Details`,
      detailGroups: [
        {
          title: 'Customer & Location',
          fields: [
            { label: 'Customer No', keys: ['customer_no', 'customer_number'], type: 'monospace' },
            { label: 'Name', keys: ['name', 'beneficiary_name'] },
            { label: "Father's Name", keys: ['father_name'] },
            { label: 'Mobile', keys: ['mobile', 'contact_no'], type: 'phone' },
            { label: 'Email', keys: ['email'] },
            { label: 'District / Tehsil', keys: ['district', 'tehsil', 'taluka'] },
            { label: 'Village / Post / Pin', keys: ['village', 'post', 'pin'] },
          ],
        },
        {
          title: 'Pump & Resolution',
          fields: [
            { label: 'Pump Capacity', keys: ['pump_capacity'] },
            { label: 'Pump Type / Subtype', keys: ['pump_type', 'pump_subtype'] },
            { label: 'Complaint', keys: ['complaint'] },
            { label: 'Resolved By', keys: ['resolved_by'] },
            { label: 'Resolved Date', keys: ['close_date', 'resolved_date', 'manual_close_date'] },
            { label: 'Resolver Phone', keys: ['r_mobile'], type: 'phone' },
            { label: 'Resolver Email', keys: ['r_email'] },
            { label: 'Resolved Remark', keys: ['remarks', 'resolved_remark'] },
            { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
          ],
        },
      ],
      photoFields: [
        { key: 'image', keys: ['image_url', 'image', 'document'], label: 'Complaint Document' },
        { key: 'file', keys: ['file_url', 'file', 'r_file', 'resolved_document'], label: 'Resolved Document' },
      ],
    },
    dashboard: {
      title: `${stateLabel} SWP Complaint Dashboard`,
      subtitle: `Live ${stateLabel} SWP complaint counts and district / village / tehsil breakdown from API`,
      cardTitle: `${stateLabel} SWP Complaints Summary`,
      breakdowns: [
        {
          key: 'district_swp',
          title: `District Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'District',
          labelKeys: ['district', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
        {
          key: 'village_swp',
          title: `Village Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'Village',
          labelKeys: ['village', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
        {
          key: 'tehsil_swp',
          title: `Tehsil Wise ${stateLabel} SWP Complaints`,
          labelColumnHeader: 'Tehsil',
          labelKeys: ['tehsil', 'name'],
          countKeys: ['total_complaints', 'total', 'count'],
        },
      ],
    },
  };
}

export const KASHMIR_SWP_CONFIG: ComplaintModuleConfig = buildJkSwpConfig('kashmir', 'Kashmir');

export const JAMMU_SWP_CONFIG: ComplaintModuleConfig = buildJkSwpConfig('jammu', 'Jammu');
=======
export const JAMMU_SWP_CONFIG = buildSwpModule('jammu', 'Jammu');
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926

const CLOSURE_FIELDS_JAMMU_SHL: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'resolver_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'tech@example.com' },
  { name: 'resolver_contact', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Contact number' },
  { name: 'close_complaint_date', label: 'Close Date', type: 'date', required: false },
  {
    name: 'close_sms',
    label: 'Send Closure SMS',
    type: 'radio',
    required: false,
    defaultValue: 'Yes',
    options: [
      { value: 'Yes', label: 'Yes' },
      { value: 'No', label: 'No' },
    ],
  },
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'resolved_document', label: 'Resolved Document', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf', maxSizeMb: 5 },
];

const JAMMU_SHL_CLOSED_COLUMNS: ComplaintColumnConfig[] = [
<<<<<<< HEAD
  RAISED_BY_COLUMN,
=======
<<<<<<< HEAD
  RAISED_BY_COLUMN,
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  {
    key: 'complaint_details',
    header: 'Complaint Details',
    render: (row: ComplaintRecord, ctx) =>
      renderSummaryCell(
        [
          { label: 'Complaint ID', value: row.complaint_id ?? row.id },
          { label: 'Complaint Date', value: row.complaint_date },
          { label: 'Complaint', value: row.complaint },
          { label: 'Complaint By', value: row.user?.name ?? row.created_by_name ?? row.complaint_by },
          { label: 'District', value: row.district },
          { label: 'Block', value: row.block },
          { label: 'Location', value: row.location ?? row.address ?? row.village },
          { label: 'UID', value: row.uid },
          { label: 'Beneficiary Name', value: row.beneficiary_name },
          { label: 'Phase', value: row.phase },
          { label: 'Application No', value: row.application_no },
          { label: 'Contact No', value: row.contact_no ?? row.mobile },
          { label: 'Complaint Document', imagePath: row.complaint_image ?? row.complaint_document },
        ],
        ctx.openLightbox
      ),
    exportAccessor: (r) =>
      `ID: ${r.complaint_id ?? r.id ?? ''} | Date: ${r.complaint_date ?? ''} | District: ${r.district ?? ''} | Block: ${r.block ?? ''} | Location: ${r.location ?? r.address ?? ''} | Beneficiary: ${r.beneficiary_name ?? ''} | Complaint: ${r.complaint ?? ''}`,
  },
  {
    key: 'closing_details',
    header: 'Complaint Closing Details',
    render: (row: ComplaintRecord, ctx) =>
      renderSummaryCell(
        [
          {
            label: 'Assigned Vendor',
            value:
              row.vendors?.name ??
              (String(row.assigned_to ?? '') === '0'
                ? 'Self'
                : String(row.assigned_to ?? '') === '1'
                ? 'Onsite'
                : row.assigned_to),
          },
          { label: 'Assigned Date', value: row.assigned_date },
          { label: 'Resolved By', value: row.resolved_by },
          { label: 'Closed Date', value: row.resolved_date ?? row.close_complaint_date },
          { label: 'Resolver Phone', value: row.resolver_contact ?? row.r_mobile },
          { label: 'Resolver Email', value: row.resolver_email ?? row.r_email },
          { label: 'Resolver Remark', value: row.resolved ?? row.remarks },
          { label: 'Resolver Document', imagePath: row.resolved_image ?? row.resolved_document },
          { label: 'Closer Approval', badgeKey: row.status },
        ],
        ctx.openLightbox
      ),
    exportAccessor: (r) =>
      `Resolved By: ${r.resolved_by ?? ''} | Closed Date: ${r.resolved_date ?? r.close_complaint_date ?? ''} | Phone: ${r.resolver_contact ?? ''} | Remark: ${r.resolved ?? ''}`,
  },
];
<<<<<<< HEAD

/* ═══════════════════════════════════════════════════════════════════════════
 * JAMMU SHL (LIVE API)
=======

/* ═══════════════════════════════════════════════════════════════════════════
 * JAMMU SHL (LIVE API)
=======
export const KASHMIR_SWP_CONFIG = buildSwpModule('kashmir', 'Kashmir');
export const JAMMU_SWP_CONFIG = buildSwpModule('jammu', 'Jammu');

/* ═══════════════════════════════════════════════════════════════════════════
 * JAMMU SHL
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
 * ═══════════════════════════════════════════════════════════════════════════ */
export const JAMMU_SHL_CONFIG: ComplaintModuleConfig = {
  id: 'jammu.shl',
  state: 'jammu',
  stateLabel: 'Jammu',
  category: 'shl',
  categoryLabel: 'SHL Complaint',
  routes: {
    dashboard: '/shl-complaint-dashboard/jammu',
    add: '/jammu-shl-complaint',
    view: '/view-jammu-shl-complaint',
  },
  api: COMPLAINT_APIS.JAMMU.SHL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Jammu' },
    { label: 'SHL Complaint', href: '/shl-complaint-dashboard/jammu' },
  ],
  form: {
<<<<<<< HEAD
    title: 'Add Jammu SHL Complaint',
    editTitle: 'Edit Jammu SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Location → Beneficiary Name to auto-populate SHL details.',
    submitLabel: 'Submit Jammu SHL Complaint →',
    editSubmitLabel: 'Update Jammu SHL Complaint',
=======
<<<<<<< HEAD
    title: 'Add Jammu SHL Complaint',
    editTitle: 'Edit Jammu SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Location → Beneficiary Name to auto-populate SHL details.',
    submitLabel: 'Submit Jammu SHL Complaint →',
    editSubmitLabel: 'Update Jammu SHL Complaint',
=======
    title: 'Add Jammu SHL Complaints',
    editTitle: 'Edit Jammu SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit SHL Complaint →',
    editSubmitLabel: 'Update SHL Complaint',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    sections: [
      {
        id: 'jshl-sec-1',
        title: 'Location & Beneficiary Selection',
        pillLabel: 'Location & Beneficiary',
<<<<<<< HEAD
        description: 'Cascading District, Block, Location (Address) and Beneficiary Name lookup',
        fields: [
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
                COMPLAINT_APIS.JAMMU.SHL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data?.block ?? data);
            },
          },
          {
            name: 'address',
            label: 'Location / Address',
            type: 'select',
            optionsKey: 'address',
            dependsOn: ['district', 'block'],
            required: false,
            hydrateKeys: ['address', 'location'],
            placeholder: '-- Select Location --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SHL.lookups!.locations(vals) as string
              );
              return normalizeOptions(data?.address ?? data?.location ?? data);
            },
          },
          {
            name: 'beneficiary_name',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district', 'block', 'address'],
            required: true,
            placeholder: '-- Select Beneficiary Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SHL.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data?.beneficiary_name ?? data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JAMMU.SHL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  address: vals.address,
                  sid,
                })
              );
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                phase: pickDetailValue(d, ['phase']),
                project: pickDetailValue(d, ['project']),
                application_no: pickDetailValue(d, ['application_no']),
                installation: pickDetailValue(d, ['installation']),
              };
            },
          },
=======
<<<<<<< HEAD
        description: 'Cascading District, Block, Location (Address) and Beneficiary Name lookup',
        fields: [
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
                COMPLAINT_APIS.JAMMU.SHL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data?.block ?? data);
            },
          },
          {
            name: 'address',
            label: 'Location / Address',
            type: 'select',
            optionsKey: 'address',
            dependsOn: ['district', 'block'],
            required: false,
            hydrateKeys: ['address', 'location'],
            placeholder: '-- Select Location --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SHL.lookups!.locations(vals) as string
              );
              return normalizeOptions(data?.address ?? data?.location ?? data);
            },
          },
          {
            name: 'beneficiary_name',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district', 'block', 'address'],
            required: true,
            placeholder: '-- Select Beneficiary Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SHL.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data?.beneficiary_name ?? data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JAMMU.SHL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  address: vals.address,
                  sid,
                })
              );
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                phase: pickDetailValue(d, ['phase']),
                project: pickDetailValue(d, ['project']),
                application_no: pickDetailValue(d, ['application_no']),
                installation: pickDetailValue(d, ['installation']),
              };
            },
          },
=======
        description: 'Select District, Block, Location and Beneficiary Name',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'block', label: 'Block', type: 'select', optionsKey: 'block', dependsOn: ['district'], required: true },
          { name: 'location', label: 'Location', type: 'select', optionsKey: 'location', dependsOn: ['block'], required: true },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'select', optionsKey: 'beneficiary_name', dependsOn: ['location'], required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
      {
        id: 'jshl-sec-2',
<<<<<<< HEAD
        title: 'Project, Contact & Installation Details',
=======
<<<<<<< HEAD
        title: 'Project, Contact & Installation Details',
        pillLabel: 'Project Details',
        description: 'UID, Contact No, Phase, Project, Application No and Installation date',
        fields: [
          { name: 'uid', label: 'Beneficiary UID', type: 'text', required: true, placeholder: 'Auto-filled from beneficiary' },
          { name: 'contact_no', label: 'Contact No', type: 'tel', required: true, hydrateKeys: ['contact_no', 'mobile'], placeholder: 'Enter contact number' },
          { name: 'phase', label: 'Phase', type: 'text', required: false },
          { name: 'project', label: 'Project', type: 'text', required: false },
          { name: 'application_no', label: 'Application No', type: 'text', required: false },
          { name: 'installation', label: 'Installation Date', type: 'text', required: false },
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: false,
            visibleWhen: (_vals, editing) => editing,
            hydrateKeys: ['complaint_date', 'created_at'],
          },
=======
        title: 'Project & Installation Details',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        pillLabel: 'Project Details',
        description: 'UID, Contact No, Phase, Project, Application No and Installation date',
        fields: [
<<<<<<< HEAD
          { name: 'uid', label: 'Beneficiary UID', type: 'text', required: true, placeholder: 'Auto-filled from beneficiary' },
          { name: 'contact_no', label: 'Contact No', type: 'tel', required: true, hydrateKeys: ['contact_no', 'mobile'], placeholder: 'Enter contact number' },
          { name: 'phase', label: 'Phase', type: 'text', required: false },
          { name: 'project', label: 'Project', type: 'text', required: false },
          { name: 'application_no', label: 'Application No', type: 'text', required: false },
          { name: 'installation', label: 'Installation Date', type: 'text', required: false },
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: false,
            visibleWhen: (_vals, editing) => editing,
            hydrateKeys: ['complaint_date', 'created_at'],
          },
=======
          { name: 'phase', label: 'Phase', type: 'text' },
          { name: 'mobile', label: 'Mobile', type: 'tel' },
          { name: 'project', label: 'Project', type: 'text' },
          { name: 'application_no', label: 'Application No', type: 'text' },
          { name: 'installation', label: 'Installation', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
      {
        id: 'jshl-sec-3',
        title: 'Document, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
<<<<<<< HEAD
        description: 'Upload supporting document (max 5 MB), enter complaint details, and choose Send SMS option',
=======
<<<<<<< HEAD
        description: 'Upload supporting document (max 5 MB), enter complaint details, and choose Send SMS option',
        fields: [
          {
            name: 'complaint_document',
            label: 'Complaint Document',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            maxSizeMb: 5,
            helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['complaint_image', 'complaint_document', 'document'],
          },
          {
            name: 'send_sms',
            label: 'Send SMS',
            type: 'radio',
            required: true,
            defaultValue: 'No',
            hydrateKeys: ['send_sms', 'sms'],
=======
        description: 'Upload supporting document, enter complaint details, and choose Send SMS option',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        fields: [
          {
            name: 'complaint_document',
            label: 'Complaint Document',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            maxSizeMb: 5,
            helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['complaint_image', 'complaint_document', 'document'],
          },
          {
            name: 'send_sms',
            label: 'Send SMS',
            type: 'radio',
            required: true,
            defaultValue: 'No',
<<<<<<< HEAD
            hydrateKeys: ['send_sms', 'sms'],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
<<<<<<< HEAD
          {
            name: 'complaint',
            label: 'Complaint',
            type: 'textarea',
            required: true,
            colSpan: 'full',
            placeholder: 'Describe the Jammu SHL complaint in detail...',
=======
<<<<<<< HEAD
          {
            name: 'complaint',
            label: 'Complaint',
            type: 'textarea',
            required: true,
            colSpan: 'full',
            placeholder: 'Describe the Jammu SHL complaint in detail...',
=======
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the SHL complaint...' },
          {
            name: 'document',
            label: 'Document',
            type: 'file',
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB)',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Jammu SHL Complaints',
    subtitle: 'Manage Jammu SHL complaints, assignment, closure & approval status',
    cardTitle: 'Jammu SHL Complaints',
<<<<<<< HEAD
    searchPlaceholder: 'Search complaint ID, beneficiary, district, block, location, application...',
=======
<<<<<<< HEAD
    searchPlaceholder: 'Search complaint ID, beneficiary, district, block, location, application...',
    exportFileBase: 'Jammu_SHL_Complaints',
    exportTitle: 'Jammu SHL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: JAMMU_SHL_CLOSED_COLUMNS,
      },
    ],
    filters: [
      { key: 'district', label: 'Districts', rowKey: 'district' },
      { key: 'block', label: 'Blocks', rowKey: 'block' },
    ],
    columns: [
      RAISED_BY_COLUMN,
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', kind: 'date', keys: ['complaint_date', 'created_at'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'complaint_by', header: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by', 'created_by'] },
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'location', header: 'Location', keys: ['location', 'address', 'village'] },
      { key: 'uid', header: 'UID', kind: 'monospace', keys: ['uid'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
      { key: 'phase', header: 'Phase', keys: ['phase'] },
      { key: 'application_no', header: 'Application', kind: 'monospace', keys: ['application_no', 'application'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'mobile'] },
      { key: 'complaint_image', header: 'Complaint Document', kind: 'image', keys: ['complaint_image', 'complaint_document', 'document'] },
      { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'resolved_date', header: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
      { key: 'resolver_contact', header: 'Resolver Phone', kind: 'monospace', keys: ['resolver_contact', 'r_mobile'] },
      { key: 'resolved', header: 'Resolver Remark', kind: 'clamp', keys: ['resolved', 'remarks'] },
      { key: 'resolver_email', header: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
      { key: 'resolved_image', header: 'Resolver Document', kind: 'image', keys: ['resolved_image', 'resolved_document'] },
      { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'close_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: '',
    },
=======
    searchPlaceholder: 'Search complaint ID, district, block, location, application, luminary...',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    exportFileBase: 'Jammu_SHL_Complaints',
    exportTitle: 'Jammu SHL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: JAMMU_SHL_CLOSED_COLUMNS,
      },
    ],
    filters: [
      { key: 'district', label: 'Districts', rowKey: 'district' },
      { key: 'block', label: 'Blocks', rowKey: 'block' },
    ],
    columns: [
      RAISED_BY_COLUMN,
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', kind: 'date', keys: ['complaint_date', 'created_at'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'complaint_by', header: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by', 'created_by'] },
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'location', header: 'Location', keys: ['location', 'address', 'village'] },
      { key: 'uid', header: 'UID', kind: 'monospace', keys: ['uid'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
      { key: 'phase', header: 'Phase', keys: ['phase'] },
      { key: 'application_no', header: 'Application', kind: 'monospace', keys: ['application_no', 'application'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'mobile'] },
      { key: 'complaint_image', header: 'Complaint Document', kind: 'image', keys: ['complaint_image', 'complaint_document', 'document'] },
      { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'resolved_date', header: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
      { key: 'resolver_contact', header: 'Resolver Phone', kind: 'monospace', keys: ['resolver_contact', 'r_mobile'] },
      { key: 'resolved', header: 'Resolver Remark', kind: 'clamp', keys: ['resolved', 'remarks'] },
      { key: 'resolver_email', header: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
      { key: 'resolved_image', header: 'Resolver Document', kind: 'image', keys: ['resolved_image', 'resolved_document'] },
      { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status', 'close_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
<<<<<<< HEAD
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: '',
    },
=======
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Jammu SHL Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      fields: CLOSURE_FIELDS_JAMMU_SHL,
    },
    actionModal: {
      buttonLabel: 'Closer Status',
      title: 'Change Jammu SHL Closer Status',
      submitLabel: 'Update Status',
      fields: [
        {
          name: 'status',
          label: 'Closer Approval Status',
          type: 'select',
          required: true,
          options: [
            { value: '1', label: 'Approved (1)' },
            { value: '2', label: 'Rejected (2)' },
          ],
        },
      ],
<<<<<<< HEAD
    },
=======
    },
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
    },
    actionModal: CLOSE_STATUS_MODAL,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Jammu SHL Complaint Details',
    detailGroups: [
      {
        title: 'Location & Application',
        fields: [
<<<<<<< HEAD
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'UID', keys: ['uid'], type: 'monospace' },
=======
<<<<<<< HEAD
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'UID', keys: ['uid'], type: 'monospace' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Location', keys: ['block', 'location', 'address'] },
          { label: 'Phase', keys: ['phase'] },
          { label: 'Application No', keys: ['application_no', 'application'], type: 'monospace' },
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          { label: 'District', keys: ['district'] },
          { label: 'Block / Location', keys: ['block', 'location', 'address'] },
          { label: 'Phase', keys: ['phase'] },
          { label: 'Application No', keys: ['application_no', 'application'], type: 'monospace' },
<<<<<<< HEAD
=======
          { label: 'Luminary No', keys: ['luminary_no'], type: 'monospace' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
          { label: 'Contact No', keys: ['contact_no', 'mobile'], type: 'phone' },
        ],
      },
      {
        title: 'Complaint & Resolution',
        fields: [
          { label: 'Complaint', keys: ['complaint'] },
<<<<<<< HEAD
          { label: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by', 'created_by'] },
          { label: 'Assigned Date', keys: ['assigned_date'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
          { label: 'Resolver Phone', keys: ['resolver_contact', 'r_mobile'], type: 'phone' },
          { label: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
          { label: 'Resolver Remark', keys: ['resolved', 'remarks'] },
=======
<<<<<<< HEAD
          { label: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by', 'created_by'] },
          { label: 'Assigned Date', keys: ['assigned_date'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
          { label: 'Resolver Phone', keys: ['resolver_contact', 'r_mobile'], type: 'phone' },
          { label: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
          { label: 'Resolver Remark', keys: ['resolved', 'remarks'] },
=======
          { label: 'Assigned Date', keys: ['assigned_date'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'complaint_image', keys: ['complaint_image', 'complaint_document', 'document'], label: 'Complaint Document' },
      { key: 'resolved_image', keys: ['resolved_image', 'resolved_document'], label: 'Resolver Document' },
=======
<<<<<<< HEAD
      { key: 'complaint_image', keys: ['complaint_image', 'complaint_document', 'document'], label: 'Complaint Document' },
      { key: 'resolved_image', keys: ['resolved_image', 'resolved_document'], label: 'Resolver Document' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolver Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    ],
  },
  dashboard: {
    title: 'Jammu SHL Complaint Dashboard',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    subtitle: 'Live Jammu SHL complaint counts and district / block / village breakdown from API',
    cardTitle: 'Jammu SHL Complaints Summary',
    breakdowns: [
      {
        key: 'district_shl',
        title: 'District Wise Jammu SHL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_shl',
        title: 'Block Wise Jammu SHL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'village_shl',
        title: 'Village Wise Jammu SHL Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
<<<<<<< HEAD
=======
  },
};

const CLOSURE_FIELDS_JAMMU_SRT: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'tech@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Contact number' },
  { name: 'manual_close_date', label: 'Manual Close Date', type: 'date', required: false },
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
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file3', label: 'Resolved Document 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file4', label: 'Resolved Document 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
];

function buildJammuSrtColumns(isOpenTab: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    RAISED_BY_COLUMN,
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
 * JAMMU SRT 70MW (LIVE API)
=======
    subtitle: 'Overview of open and resolved Jammu SHL complaints',
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  },
};

const CLOSURE_FIELDS_JAMMU_SRT: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'tech@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Contact number' },
  { name: 'manual_close_date', label: 'Manual Close Date', type: 'date', required: false },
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
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file3', label: 'Resolved Document 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
  { name: 'r_file4', label: 'Resolved Document 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10 },
];

function buildJammuSrtColumns(isOpenTab: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    RAISED_BY_COLUMN,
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
 * JAMMU SRT 70MW (LIVE API)
=======
 * JAMMU SRT 70MW
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
 * ═══════════════════════════════════════════════════════════════════════════ */
export const JAMMU_SRT_70MW_CONFIG: ComplaintModuleConfig = {
  id: 'jammu.srt_70mw',
  state: 'jammu',
  stateLabel: 'Jammu',
  category: 'srt_70mw',
  categoryLabel: 'SRT 70MW Complaint',
  routes: {
    dashboard: '/srt-complaint-dashboard/jammu',
    add: '/jammu-srt-70mw-complaint',
    view: '/view-jammu-srt-70mw-complaint',
  },
  api: COMPLAINT_APIS.JAMMU.SRT_70MW,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Jammu' },
    { label: 'SRT 70MW Complaint', href: '/srt-complaint-dashboard/jammu' },
  ],
  form: {
    title: 'Add Jammu SRT Complaint',
    editTitle: 'Edit Jammu SRT Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
<<<<<<< HEAD
    cardSubtitle: 'Select District and Site Name to auto-populate rooftop installation details.',
=======
<<<<<<< HEAD
    cardSubtitle: 'Select District and Site Name to auto-populate rooftop installation details.',
=======
    cardSubtitle: 'The field labels marked with * are required input fields.',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    submitLabel: 'Submit Jammu SRT Complaint →',
    editSubmitLabel: 'Update Jammu SRT Complaint',
    sections: [
      {
        id: 'jsrt-sec-1',
        title: 'District & Site Information',
        pillLabel: 'District & Site',
<<<<<<< HEAD
        description: 'Select District and Site Name to auto-populate site & department details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'districts', required: true },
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
                COMPLAINT_APIS.JAMMU.SRT_70MW.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JAMMU.SRT_70MW.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  sid,
                })
              );
              return {
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                location: pickDetailValue(d, ['location']),
                firm_name: pickDetailValue(d, ['firm_name']),
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc']),
                wo_no: pickDetailValue(d, ['wo_no']),
                phase: pickDetailValue(d, ['phase']),
              };
            },
          },
          { name: 'discom', label: 'DISCOM', type: 'text', required: false },
          { name: 'dept_name', label: 'Department', type: 'text', required: false, hydrateKeys: ['dept_name', 'department'] },
          { name: 'location', label: 'Location', type: 'text', required: false },
          { name: 'firm_name', label: 'Firm Name', type: 'text', required: false },
=======
<<<<<<< HEAD
        description: 'Select District and Site Name to auto-populate site & department details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'districts', required: true },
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
                COMPLAINT_APIS.JAMMU.SRT_70MW.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JAMMU.SRT_70MW.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  district: vals.district,
                  sid,
                })
              );
              return {
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                location: pickDetailValue(d, ['location']),
                firm_name: pickDetailValue(d, ['firm_name']),
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc']),
                wo_no: pickDetailValue(d, ['wo_no']),
                phase: pickDetailValue(d, ['phase']),
              };
            },
          },
          { name: 'discom', label: 'DISCOM', type: 'text', required: false },
          { name: 'dept_name', label: 'Department', type: 'text', required: false, hydrateKeys: ['dept_name', 'department'] },
          { name: 'location', label: 'Location', type: 'text', required: false },
          { name: 'firm_name', label: 'Firm Name', type: 'text', required: false },
=======
        description: 'Select District and enter rooftop site & department details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'site_name', label: 'Name of the Site', type: 'text', required: true },
          { name: 'discom', label: 'DISCOM', type: 'text' },
          { name: 'department', label: 'Department', type: 'text' },
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'firm_name', label: 'Firm Name', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
      {
        id: 'jsrt-sec-2',
        title: 'Technical & Work Order Details',
        pillLabel: 'Technical & WO',
<<<<<<< HEAD
        description: 'CA No., Sanction Load, Plant SPP Capacity, Work Order No., Phase and WhatsApp Contact',
        fields: [
          { name: 'ca_no', label: 'CA no.', type: 'text', required: false },
          { name: 'sanction_load', label: 'Sanction load in kwp', type: 'text', required: false },
          { name: 'plant_sc', label: 'PLANT SPP Capacity', type: 'text', required: false },
          { name: 'wo_no', label: 'Work Order No.', type: 'text', required: false },
          { name: 'phase', label: 'Phase', type: 'text', required: false },
          { name: 'mobile', label: 'Contact Mobile (WhatsApp)', type: 'tel', required: false, placeholder: 'Optional WhatsApp number' },
=======
<<<<<<< HEAD
        description: 'CA No., Sanction Load, Plant SPP Capacity, Work Order No., Phase and WhatsApp Contact',
        fields: [
          { name: 'ca_no', label: 'CA no.', type: 'text', required: false },
          { name: 'sanction_load', label: 'Sanction load in kwp', type: 'text', required: false },
          { name: 'plant_sc', label: 'PLANT SPP Capacity', type: 'text', required: false },
          { name: 'wo_no', label: 'Work Order No.', type: 'text', required: false },
          { name: 'phase', label: 'Phase', type: 'text', required: false },
          { name: 'mobile', label: 'Contact Mobile (WhatsApp)', type: 'tel', required: false, placeholder: 'Optional WhatsApp number' },
=======
        description: 'CA No., Sanction Load, Plant SPP Capacity, Work Order No., Phase and Vendor',
        fields: [
          { name: 'ca_no', label: 'CA no.', type: 'text' },
          { name: 'sanction_load', label: 'Sanction load in kwp', type: 'text' },
          { name: 'plant_sc', label: 'PLANT SPP Capacity', type: 'text' },
          { name: 'wo_no', label: 'Work Order No.', type: 'text' },
          { name: 'phase', label: 'Phase', type: 'text' },
          { name: 'vendor', label: 'Vendor', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
      {
        id: 'jsrt-sec-3',
        title: 'Upload Files (1 to 4)',
        pillLabel: 'Attachments',
<<<<<<< HEAD
        description: 'Attach supporting documents or site photos (File 1 required, max 10 MB each)',
        fields: [
          { name: 'file', label: 'Upload File - 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file_url', 'file', 'document'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file2_url', 'file2'] },
          { name: 'file3', label: 'Upload File - 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file3_url', 'file3'] },
          { name: 'file4', label: 'Upload File - 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file4_url', 'file4'] },
=======
<<<<<<< HEAD
        description: 'Attach supporting documents or site photos (File 1 required, max 10 MB each)',
        fields: [
          { name: 'file', label: 'Upload File - 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file_url', 'file', 'document'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file2_url', 'file2'] },
          { name: 'file3', label: 'Upload File - 3', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file3_url', 'file3'] },
          { name: 'file4', label: 'Upload File - 4', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf', maxSizeMb: 10, existingFileKeys: ['file4_url', 'file4'] },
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
        id: 'jsrt-sec-4',
        title: 'Complaint & Send SMS',
        pillLabel: 'Complaint & SMS',
        description: 'Describe the complaint and choose SMS notification option',
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: false,
=======
<<<<<<< HEAD
            required: false,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
<<<<<<< HEAD
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Jammu SRT complaint...' },
=======
<<<<<<< HEAD
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Jammu SRT complaint...' },
=======
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the SRT complaint...' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
    ],
  },
  table: {
    title: 'View Jammu SRT Complaints',
    subtitle: 'Manage Jammu SRT 70MW complaints, vendor assignment, closure & approval status',
    cardTitle: 'Jammu SRT Complaints',
    searchPlaceholder: 'Search complaint ID, site name, district, CA no, WO no...',
    exportFileBase: 'Jammu_SRT_Complaints',
    exportTitle: 'Jammu SRT Complaints',
    kpis: LIVE_KPIS,
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildJammuSrtColumns(false),
      },
    ],
<<<<<<< HEAD
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildJammuSrtColumns(true),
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
    columns: buildJammuSrtColumns(true),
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
    columns: buildSrtColumns('jammu'),
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Jammu SRT Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      fields: CLOSURE_FIELDS_JAMMU_SRT,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Jammu SRT Closer Status',
<<<<<<< HEAD
    },
=======
    },
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
    },
    actionModal: CLOSE_STATUS_MODAL,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Jammu SRT 70MW Complaint Details',
    detailGroups: [
      {
        title: 'Site & DISCOM Info',
        fields: [
          { label: 'Site Name', keys: ['site_name'] },
          { label: 'DISCOM', keys: ['discom'] },
          { label: 'Department', keys: ['dept_name', 'department'] },
          { label: 'District / Location', keys: ['district', 'location'] },
          { label: 'Firm Name', keys: ['firm_name'] },
        ],
      },
      {
        title: 'Capacity & Resolution',
        fields: [
          { label: 'CA No', keys: ['ca_no'], type: 'monospace' },
          { label: 'Sanction Load', keys: ['sanction_load'] },
          { label: 'Plant SC', keys: ['plant_sc'] },
          { label: 'WO No', keys: ['wo_no'], type: 'monospace' },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
<<<<<<< HEAD
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
          { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
<<<<<<< HEAD
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
          { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
          { label: 'Resolved Remark', keys: ['remarks'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'file', keys: ['file_url', 'file', 'document', 'file1'], label: 'Document 1' },
      { key: 'file2', keys: ['file2_url', 'file2'], label: 'Document 2' },
      { key: 'file3', keys: ['file3_url', 'file3'], label: 'Document 3' },
      { key: 'file4', keys: ['file4_url', 'file4'], label: 'Document 4' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_document'], label: 'Resolved Doc 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolved Doc 2' },
      { key: 'r_file3', keys: ['r_file3_url', 'r_file3'], label: 'Resolved Doc 3' },
      { key: 'r_file4', keys: ['r_file4_url', 'r_file4'], label: 'Resolved Doc 4' },
<<<<<<< HEAD
=======
=======
      { key: 'file1', keys: ['document', 'file1', 'file'], label: 'Document 1' },
      { key: 'file2', keys: ['file2'], label: 'Document 2' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    ],
  },
  dashboard: {
    title: 'Jammu SRT 70MW Complaint Dashboard',
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    subtitle: 'Live Jammu SRT 70MW complaint counts and district breakdown from API',
    cardTitle: 'Jammu SRT Complaints Summary',
    breakdowns: [
      {
        key: 'district_srt',
        title: 'District Wise Jammu SRT Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
<<<<<<< HEAD
=======
=======
    subtitle: 'Overview of open and resolved Jammu SRT 70MW complaints',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * JAMMU SSL (VIEW + VIEW ALL)
 * ═══════════════════════════════════════════════════════════════════════════ */
const CLOSURE_FIELDS_JAMMU_SSL: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  {
    name: 'complaint_type',
    label: 'Complaint Type / Resolution Category',
    type: 'text',
    required: false,
    placeholder: 'Optional complaint type (text)',
  },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: false, placeholder: 'tech@example.com' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: 'Resolver contact number' },
  { name: 'manual_close_date', label: 'Manual Close Date', type: 'date', required: false },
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
  { name: 'remarks', label: 'Resolution Remarks', type: 'textarea', required: true, placeholder: 'Enter resolution remarks...' },
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: false, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
];

export const JAMMU_SSL_CONFIG: ComplaintModuleConfig = {
  id: 'jammu.ssl',
  state: 'jammu',
  stateLabel: 'Jammu',
  category: 'ssl',
  categoryLabel: 'SSL Complaint',
  routes: {
    dashboard: '/ssl-complaint-dashboard/jammu',
    add: '/jammu-ssl-complaint',
    view: '/view-jammu-ssl-complaint',
    viewAll: '/view-all-jammu-ssl-complaint',
  },
  api: COMPLAINT_APIS.JAMMU.SSL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Jammu' },
    { label: 'SSL Complaint', href: '/ssl-complaint-dashboard/jammu' },
  ],
  form: {
    title: 'Add Jammu SSL Complaint',
    editTitle: 'Edit Jammu SSL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Village → Phase → Address to auto-populate pole & hardware details.',
    submitLabel: 'Submit Jammu SSL Complaint →',
    editSubmitLabel: 'Update Jammu SSL Complaint',
    sections: [
      {
        id: 'jssl-sec-1',
        title: 'Location & Pole Selection',
        pillLabel: 'Location & Pole',
        description: 'Cascading District, Block, Village, Phase and Address lookup',
        fields: [
          {
            name: 'district',
            label: 'District',
            type: 'select',
            optionsKey: 'district',
            required: true,
          },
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
                COMPLAINT_APIS.JAMMU.SSL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'village',
            label: 'Village / Panchayat',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district', 'block'],
            hydrateKeys: ['panchyat', 'village', 'panchayat'],
            required: true,
            placeholder: '-- Select Village --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SSL.lookups!.villages(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'phase',
            label: 'Phase',
            type: 'select',
            optionsKey: 'phase',
            dependsOn: ['district', 'block', 'village'],
            required: true,
            placeholder: '-- Select Phase --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SSL.lookups!.phases(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'address',
            label: 'Address / Ward',
            type: 'select',
            optionsKey: 'address',
            dependsOn: ['district', 'block', 'village', 'phase'],
            required: true,
            placeholder: '-- Select Address --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JAMMU.SSL.lookups!.addresses(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JAMMU.SSL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  village: vals.village,
                  phase: vals.phase,
                  sid,
                })
              );
              if (!d || typeof d !== 'object') return null;
              const rawDigits = pickDetailValue(d, ['contact_no', 'mobile']).replace(/\D/g, '');
              const cleanContact = rawDigits.length >= 10 ? rawDigits.slice(-10) : rawDigits;
              const rawInst = pickDetailValue(d, ['installation_date', 'date_of_installation']);
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                beneficiary_name: pickDetailValue(d, ['beneficiary_name']),
                contact_no: cleanContact,
                latitude: pickDetailValue(d, ['latitude']),
                longitude: pickDetailValue(d, ['longitude', 'longitute']),
                pole_no: pickDetailValue(d, ['pole_no', 'along_with_pole']),
                sim_no: pickDetailValue(d, ['sim_no']),
                battery_serial_no: pickDetailValue(d, ['battery_serial_no']),
                module_no: pickDetailValue(d, ['module_no']),
                installation_date: toInputDate(rawInst) || rawInst,
              };
            },
          },
          {
            name: 'uid',
            label: 'Pole UID',
            type: 'text',
            required: true,
            visibleWhen: (_vals, editing) => !editing,
            skipOnUpdate: true,
            placeholder: 'Auto-filled Pole ID',
          },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: false },
          {
            name: 'contact_no',
            label: 'Contact No.',
            type: 'tel',
            required: true,
            exactDigits: 10,
            hydrateKeys: ['contact_no', 'mobile'],
            placeholder: '10-digit contact number',
          },
        ],
      },
      {
        id: 'jssl-sec-2',
        title: 'Pole, GPS & Hardware Details',
        pillLabel: 'Hardware & GPS',
        description: 'GPS coordinates, Pole No, SIM, Battery, Module and Installation Date',
        fields: [
          { name: 'latitude', label: 'Latitude', type: 'text', required: false },
          {
            name: 'longitude',
            label: 'Longitude',
            type: 'text',
            required: false,
            hydrateKeys: ['longitude', 'longitute'],
          },
          {
            name: 'pole_no',
            label: 'Along With Pole / Pole No',
            type: 'text',
            required: false,
            hydrateKeys: ['pole_no', 'along_with_pole'],
          },
          { name: 'sim_no', label: 'SIM No.', type: 'text', required: false },
          { name: 'battery_serial_no', label: 'Battery Serial No.', type: 'text', required: false },
          { name: 'module_no', label: 'Module No.', type: 'text', required: false },
          {
            name: 'installation_date',
            label: 'Date of Installation',
            type: 'date',
            required: false,
            hydrateKeys: ['installation_date', 'date_of_installation'],
          },
        ],
      },
      {
        id: 'jssl-sec-3',
        title: 'Complaint Date, Issue, File & Send SMS',
        pillLabel: 'Complaint & File',
        description: 'Select complaint date, issue/source, attach proof file (max 5 MB), and choose Send SMS',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            defaultValue: new Date().toISOString().slice(0, 10),
            hydrateKeys: ['start_date', 'complaint_date'],
          },
          {
            name: 'complaint_source',
            label: 'Complaint Source',
            type: 'text',
            required: false,
            placeholder: 'e.g. Phone / Field / Self',
          },
          {
            name: 'complaint_issue',
            label: 'Complaint Issue',
            type: 'text',
            required: false,
            placeholder: 'e.g. Light off / Battery issue',
          },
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
          {
            name: 'complaint',
            label: 'Complaint',
            type: 'textarea',
            required: true,
            colSpan: 'full',
            placeholder: 'Describe the street light complaint...',
          },
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: false,
            maxSizeMb: 5,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['file_url', 'file'],
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Jammu SSL Complaints',
    subtitle: 'Manage Jammu SSL complaints (latest 500 closed + all open), vendor assignment & closer approval',
    cardTitle: 'Jammu SSL Complaints',
    viewAllTitle: 'View Jammu SSL All Complaints',
    viewAllSubtitle: 'Complete Jammu SSL complaint register across all blocks & villages',
    searchPlaceholder: 'Search complaint ID, district, block, pole no, beneficiary, contact...',
    exportFileBase: 'Jammu_SSL_Complaints',
    exportTitle: 'Jammu SSL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildSslClosedColumns('jammu', false),
        viewAllColumns: buildSslClosedColumns('jammu', true),
      },
    ],
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildSslColumns('jammu', true),
    viewAllColumns: buildSslColumns('jammu', false),
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: '',
    },
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Jammu SSL Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_JAMMU_SSL,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Jammu SSL Closer Status',
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Jammu SSL Complaint Details',
    detailGroups: [
      {
        title: 'Location & Beneficiary',
        fields: [
          { label: 'District / Block', keys: ['district', 'block'] },
          { label: 'Panchayat / Village', keys: ['panchyat', 'panchayat', 'village'] },
          { label: 'Phase / Address', keys: ['phase', 'address'] },
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no'], type: 'phone' },
        ],
      },
      {
        title: 'Hardware & Resolution',
        fields: [
          { label: 'Pole No', keys: ['along_with_pole', 'pole_no'], type: 'monospace' },
          { label: 'SIM / Battery / Module', keys: ['sim_no', 'battery_serial_no', 'module_no'], type: 'monospace' },
          { label: 'Complaint Issue / Source', keys: ['complaint_issue', 'complaint_source'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Resolver Phone / Email', keys: ['r_mobile', 'r_email'], type: 'phone' },
          { label: 'Resolved Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolved Remark', keys: ['remarks'] },
          { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
        ],
      },
    ],
    photoFields: [
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2', 'resolved_document'], label: 'Resolved Document' },
    ],
  },
  dashboard: {
    title: 'Jammu SSL Complaint Dashboard',
    subtitle: 'Live Jammu SSL complaint counts and district / block / village breakdown from API',
    cardTitle: 'Jammu SSL Complaints Summary',
    breakdowns: [
      {
        key: 'district_ssl',
        title: 'District Wise Jammu SSL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_ssl',
        title: 'Block Wise Jammu SSL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'panchyat_ssl',
        title: 'Village / Panchayat Wise Jammu SSL Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['panchyat', 'panchayat', 'village', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};
