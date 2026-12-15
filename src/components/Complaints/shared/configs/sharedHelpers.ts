<<<<<<< HEAD
import { createElement, type ReactNode } from 'react';
import { resolveComplaintMediaUrl } from '../complaintPortalService';
=======
<<<<<<< HEAD
import { createElement, type ReactNode } from 'react';
import { resolveComplaintMediaUrl } from '../complaintPortalService';
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintKpiConfig,
  ComplaintTabConfig,
} from '../complaintTypes';

export const LIVE_KPIS: ComplaintKpiConfig[] = [
  {
    key: 'total_complaint',
    label: 'Total Complaints',
    tone: 'accent',
    icon: 'total',
    getValue: (s, rows) => s.total_complaint ?? s.total ?? rows.length,
    sub: 'Total registered complaints',
  },
  {
    key: 'open_complaint',
    label: 'Open Complaints',
    tone: 'amber',
    icon: 'open',
    getValue: (s, rows) =>
      s.open_complaint ??
      s.open ??
<<<<<<< HEAD
      rows.filter((r) => String(r.close_status ?? r.status ?? r.complaint_status ?? '0') !== '1').length,
=======
      rows.filter((r) => String(r.status ?? r.complaint_status ?? '0') !== '1').length,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    sub: 'Pending / In-progress',
  },
  {
    key: 'close_complaint',
    label: 'Resolved Complaints',
    tone: 'emerald',
    icon: 'resolved',
    getValue: (s, rows) =>
      s.close_complaint ??
      s.closed ??
<<<<<<< HEAD
      rows.filter((r) => String(r.close_status ?? r.status ?? r.complaint_status ?? '0') === '1').length,
=======
      rows.filter((r) => String(r.status ?? r.complaint_status ?? '0') === '1').length,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    sub: 'Closed & resolved',
  },
];

export const LIVE_TABS: ComplaintTabConfig[] = [
  {
    key: 'open',
    label: 'Open',
    responseListKey: 'open',
<<<<<<< HEAD
    filter: (r) => String(r.close_status ?? r.status ?? r.complaint_status ?? '0') !== '1',
=======
    filter: (r) => String(r.status ?? r.complaint_status ?? '0') !== '1',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
  {
    key: 'closed',
    label: 'Closed',
    responseListKey: 'closed',
<<<<<<< HEAD
    hideActionColumn: true,
    filter: (r) => String(r.close_status ?? r.status ?? r.complaint_status ?? '0') === '1',
=======
    filter: (r) => String(r.status ?? r.complaint_status ?? '0') === '1',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
];

export const SOURCE_BADGE_MAP: ComplaintColumnConfig['badgeMap'] = {
  '0': { label: 'Self', tone: 'info' },
  self: { label: 'Self', tone: 'info' },
  '1': { label: 'Onsite', tone: 'accent' },
  onsite: { label: 'Onsite', tone: 'accent' },
<<<<<<< HEAD
  '2': { label: 'Portal', tone: 'neutral' },
=======
<<<<<<< HEAD
  '2': { label: 'Portal', tone: 'neutral' },
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
};

export const CLOSER_BADGE_MAP: ComplaintColumnConfig['badgeMap'] = {
  '0': { label: 'Pending', tone: 'warning' },
  pending: { label: 'Pending', tone: 'warning' },
  '1': { label: 'Approved', tone: 'success' },
  approved: { label: 'Approved', tone: 'success' },
  '2': { label: 'Rejected', tone: 'danger' },
  rejected: { label: 'Rejected', tone: 'danger' },
};

export const CLOSURE_FIELDS_STRICT: ComplaintActionFieldConfig[] = [
  { name: 'assign_to', label: 'Assign To Vendor', type: 'select', required: true, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
  { name: 'r_email', label: 'Resolver Email', type: 'email', required: false, placeholder: 'Optional email address' },
  { name: 'manual_close_date', label: 'Resolved Date', type: 'date', required: true },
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
  { name: 'r_file', label: 'Resolved Document 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.pdf' },
  { name: 'r_file2', label: 'Resolved Document 2', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.pdf' },
];

export const CLOSURE_FIELDS_OPTIONAL_FILES: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) =>
  f.name === 'r_file' || f.name === 'r_file2' || f.name === 'manual_close_date' || f.name === 'close_sms'
    ? { ...f, required: false }
    : f
);

export const CLOSURE_FIELDS_ONGRID: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) =>
  f.name === 'r_file2' ? { ...f, required: false } : f
);

<<<<<<< HEAD
export const CLOSURE_FIELDS_OFFGRID: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) =>
  f.name === 'assign_to' || f.name === 'r_file2' ? { ...f, required: false } : f
);

export const CLOSURE_FIELDS_POWERPACK: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) => {
  if (f.name === 'assign_to') return { ...f, name: 'assign', label: 'Assign To Vendor / Self', required: false };
  if (f.name === 'r_file') return { ...f, label: 'Resolved File (r_file)', required: true };
  if (f.name === 'r_file2') return { ...f, name: 'r_file1', label: 'Resolved Document (r_file1)', required: true };
  return f;
});

export const CLOSURE_FIELDS_SRLM: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_STRICT.map((f) => {
  if (f.name === 'assign_to') return { ...f, required: false };
  if (f.name === 'r_email') return { ...f, required: true };
  if (f.name === 'r_file') return { ...f, name: 'r_file1', label: 'Resolved Document 1', required: true };
  return f;
});

export const CLOSURE_FIELDS_RESCO: ComplaintActionFieldConfig[] = CLOSURE_FIELDS_SRLM.map((f) =>
  f.name === 'assign_to' ? { ...f, name: 'assign', label: 'Assign To Vendor / Self', required: false } : f
);

export const SSL_COMPLAINT_ISSUES = [
  'Dim Light',
  'Not Working',
  'Battery Malfunction',
  'Solar Panel Issues',
  'Physical Damage',
  'Others',
];

export const UP_SSL_MATERIAL_TYPES = [
  'Battery 30ah',
  'Controller 12w',
  'Led 12w',
  'Panel 75w',
  'Controller 18w',
  'Controller 18w RMS',
  'Solar Light 12w',
  'Battery 48ah',
  'Controller - 20Amp',
  'Fan - 12V',
  'Battery - 84ah',
  'BMS',
  'FULL LED 18w',
  'NA',
<<<<<<< HEAD
];

export const CLOSURE_FIELDS_UP_SSL: ComplaintActionFieldConfig[] = [
  {
    name: 'assign',
    label: 'Assign To',
    type: 'select',
    required: false,
    useVendorsList: true,
    alsoSubmitKeys: ['assign_to'],
  },
  {
    name: 'complaint_type',
    label: 'Material Type',
    type: 'multiselect',
    required: true,
    options: UP_SSL_MATERIAL_TYPES.map((v) => ({ value: v, label: v })),
    alsoSubmitArrayKeys: ['material_type'],
  },
  {
    name: 'resolved_by',
    label: 'Resolved By',
    type: 'text',
    required: true,
    placeholder: 'Technician / Engineer Name',
  },
  {
    name: 'r_email',
    label: 'Email',
    type: 'email',
    required: false,
    placeholder: 'Optional email address',
    alsoSubmitKeys: ['email'],
  },
  {
    name: 'r_mobile',
    label: 'Mobile',
    type: 'tel',
    required: true,
    placeholder: '10-digit mobile number',
    alsoSubmitKeys: ['mobile'],
  },
  {
    name: 'r_file',
    label: 'Light Image',
    type: 'file',
    required: true,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['light_image'],
  },
  {
    name: 'r_file2',
    label: 'Document',
    type: 'file',
    required: false,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['document'],
  },
  {
    name: 'manual_close_date',
    label: 'Closing Date',
    type: 'date',
    required: false,
    alsoSubmitKeys: ['closing_date', 'close_date'],
  },
  {
    name: 'remarks',
    label: 'Remarks',
    type: 'textarea',
    required: true,
    placeholder: 'Enter resolution remarks...',
  },
  {
    name: 'close_sms',
    label: 'Send SMS',
    type: 'radio',
    required: false,
    defaultValue: 'Yes',
    options: [
      { value: 'Yes', label: 'Yes' },
      { value: 'No', label: 'No' },
    ],
    alsoSubmitKeys: ['sms'],
  },
=======
<<<<<<< HEAD
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
];

export const CLOSURE_FIELDS_UP_SSL: ComplaintActionFieldConfig[] = [
  {
    name: 'assign',
    label: 'Assign To',
    type: 'select',
    required: false,
    useVendorsList: true,
    alsoSubmitKeys: ['assign_to'],
  },
  {
    name: 'complaint_type',
    label: 'Material Type',
    type: 'multiselect',
    required: true,
    options: UP_SSL_MATERIAL_TYPES.map((v) => ({ value: v, label: v })),
    alsoSubmitArrayKeys: ['material_type'],
  },
  {
    name: 'resolved_by',
    label: 'Resolved By',
    type: 'text',
    required: true,
    placeholder: 'Technician / Engineer Name',
  },
  {
    name: 'r_email',
    label: 'Email',
    type: 'email',
    required: false,
    placeholder: 'Optional email address',
    alsoSubmitKeys: ['email'],
  },
  {
    name: 'r_mobile',
    label: 'Mobile',
    type: 'tel',
    required: true,
    placeholder: '10-digit mobile number',
    alsoSubmitKeys: ['mobile'],
  },
  {
    name: 'r_file',
    label: 'Light Image',
    type: 'file',
    required: true,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['light_image'],
  },
  {
    name: 'r_file2',
    label: 'Document',
    type: 'file',
    required: false,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['document'],
  },
  {
    name: 'manual_close_date',
    label: 'Closing Date',
    type: 'date',
    required: false,
    alsoSubmitKeys: ['closing_date', 'close_date'],
  },
  {
    name: 'remarks',
    label: 'Remarks',
    type: 'textarea',
    required: true,
    placeholder: 'Enter resolution remarks...',
  },
  {
    name: 'close_sms',
    label: 'Send SMS',
    type: 'radio',
    required: false,
    defaultValue: 'Yes',
    options: [
      { value: 'Yes', label: 'Yes' },
      { value: 'No', label: 'No' },
    ],
    alsoSubmitKeys: ['sms'],
  },
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
];

export const CLOSURE_FIELDS_UP_SSL: ComplaintActionFieldConfig[] = [
  {
    name: 'assign',
    label: 'Assign To',
    type: 'select',
    required: false,
    useVendorsList: true,
    alsoSubmitKeys: ['assign_to'],
  },
  {
    name: 'complaint_type',
    label: 'Material Type',
    type: 'multiselect',
    required: true,
    options: UP_SSL_MATERIAL_TYPES.map((v) => ({ value: v, label: v })),
    alsoSubmitArrayKeys: ['material_type'],
  },
  {
    name: 'resolved_by',
    label: 'Resolved By',
    type: 'text',
    required: true,
    placeholder: 'Technician / Engineer Name',
  },
  {
    name: 'r_email',
    label: 'Email',
    type: 'email',
    required: false,
    placeholder: 'Optional email address',
    alsoSubmitKeys: ['email'],
  },
  {
    name: 'r_mobile',
    label: 'Mobile',
    type: 'tel',
    required: true,
    placeholder: '10-digit mobile number',
    alsoSubmitKeys: ['mobile'],
  },
  {
    name: 'r_file',
    label: 'Light Image',
    type: 'file',
    required: true,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['light_image'],
  },
  {
    name: 'r_file2',
    label: 'Document',
    type: 'file',
    required: false,
    accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
    alsoSubmitKeys: ['document'],
  },
  {
    name: 'manual_close_date',
    label: 'Closing Date',
    type: 'date',
    required: false,
    alsoSubmitKeys: ['closing_date', 'close_date'],
  },
  {
    name: 'remarks',
    label: 'Remarks',
    type: 'textarea',
    required: true,
    placeholder: 'Enter resolution remarks...',
  },
  {
    name: 'close_sms',
    label: 'Send SMS',
    type: 'radio',
    required: false,
    defaultValue: 'Yes',
    options: [
      { value: 'Yes', label: 'Yes' },
      { value: 'No', label: 'No' },
    ],
    alsoSubmitKeys: ['sms'],
  },
];

=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
export const CLOSE_STATUS_MODAL = {
  buttonLabel: 'Closer Status',
  title: 'Change Complaint Closer Status',
  submitLabel: 'Update Status',
  fields: [
    {
      name: 'status',
      label: 'Closer Approval Status',
      type: 'select' as const,
      required: true,
      options: [
        { value: '1', label: 'Approved (1)' },
        { value: '2', label: 'Rejected (2)' },
        { value: '0', label: 'Pending (0)' },
      ],
    },
  ],
};

<<<<<<< HEAD
export const SSL_CLOSE_STATUS_MODAL = {
  buttonLabel: 'Closer Status',
  title: 'Change UP SSL Closer Status',
  submitLabel: 'Update Status',
  fields: [
    {
      name: 'close_status',
      label: 'Closer Approval Status',
      type: 'select' as const,
      required: true,
      options: [
        { value: '1', label: 'Approved (1)' },
        { value: '2', label: 'Rejected (2)' },
      ],
    },
  ],
};
=======
export const SSL_COMPLAINT_ISSUES = [
  'Dim Light',
  'Not Working',
  'Battery Malfunction',
  'Solar Panel Issues',
  'Physical Damage',
  'Others',
];
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107

export const SSL_SOURCE_OPTIONS = [
  { value: '0', label: 'Self (0)' },
  { value: '1', label: 'Onsite (1)' },
];

<<<<<<< HEAD
export function buildSslColumns(_stateFallback: string, includeCreatedBy: boolean): ComplaintColumnConfig[] {
=======
<<<<<<< HEAD
export function buildSslColumns(_stateFallback: string, includeCreatedBy: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    {
      key: 'raised_by',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['complaint_raised_by', 'raised_complaint', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'start_date', 'created_date'] },
    { key: 'complaint_issue', header: 'Complaint Issue', keys: ['complaint_issue', 'issue'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'complaint_source', header: 'Complaint Source', kind: 'badge', keys: ['complaint_source', 'source'], badgeMap: SOURCE_BADGE_MAP },
    { key: 'state', header: 'State', keys: ['state'] },
    { key: 'type', header: 'Type', keys: ['ssl_type', 'type', 'project_type'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'block', header: 'Block', keys: ['block'] },
    { key: 'panchayat', header: 'Panchayat', keys: ['panchyat', 'panchayat', 'village'] },
=======
export function buildSslColumns(stateFallback: string, includeCreatedBy: boolean): ComplaintColumnConfig[] {
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  const cols: ComplaintColumnConfig[] = [
    {
      key: 'raised_by',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['complaint_raised_by', 'raised_complaint', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'start_date', 'created_date'] },
    { key: 'complaint_issue', header: 'Complaint Issue', keys: ['complaint_issue', 'issue'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'complaint_source', header: 'Complaint Source', kind: 'badge', keys: ['complaint_source', 'source'], badgeMap: SOURCE_BADGE_MAP },
<<<<<<< HEAD
    { key: 'state', header: 'State', keys: ['state'] },
    { key: 'type', header: 'Type', keys: ['ssl_type', 'type', 'project_type'] },
=======
    { key: 'state', header: 'State', keys: ['state'], fallback: stateFallback },
    { key: 'type', header: 'Type', keys: ['type', 'project_type'], fallback: 'SSL' },
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'block', header: 'Block', keys: ['block'] },
    { key: 'panchayat', header: 'Panchayat', keys: ['panchayat', 'panchyat', 'village'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    { key: 'phase', header: 'Phase', keys: ['phase'] },
    { key: 'address', header: 'Address', keys: ['address'] },
    { key: 'ward_no', header: 'Ward No', keys: ['ward_no'] },
    { key: 'pole_no', header: 'Pole No', kind: 'monospace', keys: ['pole_no', 'uid'] },
    { key: 'light_no', header: 'Light No', kind: 'monospace', keys: ['light_no'] },
    { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name', 'name'] },
    { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'contact_number', 'mobile'] },
    { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
    { key: 'longitude', header: 'Longitude', kind: 'gps', keys: ['longitude'], latKey: 'latitude', lngKey: 'longitude' },
    { key: 'along_with_pole', header: 'Along with Pole', keys: ['along_with_pole', 'along_pole'] },
    { key: 'luminary_no', header: 'Luminary No', kind: 'monospace', keys: ['luminary_no'] },
    { key: 'sim_no', header: 'SIM No', kind: 'monospace', keys: ['sim_no'] },
    { key: 'battery_serial_no', header: 'Battery Serial No', kind: 'monospace', keys: ['battery_serial_no', 'battery_no'] },
    { key: 'module_no', header: 'Module No', kind: 'monospace', keys: ['module_no', 'panel_no'] },
    { key: 'date_of_installation', header: 'Date of Installation', keys: ['date_of_installation', 'installation_date', 'inst_date'] },
<<<<<<< HEAD
    { key: 'document', header: 'Document', kind: 'image', keys: ['file_url', 'document', 'file', 'file1'] },
    { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'closed_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'manual_close_date'] },
<<<<<<< HEAD
=======
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
    { key: 'r_file', header: 'Resolved Image', kind: 'image', keys: ['r_file_url', 'r_file', 'resolved_image'] },
    { key: 'r_file2', header: 'Resolved Document', kind: 'image', keys: ['r_file2_url', 'r_file2', 'resolved_document'] },
=======
    { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file', 'file1'] },
    { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
    { key: 'r_file', header: 'Resolved Image', kind: 'image', keys: ['r_file', 'resolved_image'] },
    { key: 'r_file2', header: 'Resolved Document', kind: 'image', keys: ['r_file2', 'resolved_document'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
  ];

  if (includeCreatedBy) {
<<<<<<< HEAD
    cols.push({ key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] });
=======
    cols.push({ key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] });
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  }
  cols.push({
    key: 'closer_approved',
    header: 'Closer Aproved',
<<<<<<< HEAD
    kind: 'closerApproval',
=======
<<<<<<< HEAD
    kind: 'closerApproval',
=======
    kind: 'badge',
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
    keys: ['close_status', 'closer_approved', 'status'],
=======
    keys: ['closer_approved', 'close_status', 'status'],
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    badgeMap: CLOSER_BADGE_MAP,
  });
  return cols;
}

<<<<<<< HEAD
export function buildSrtColumns(_stateFallback: string): ComplaintColumnConfig[] {
=======
<<<<<<< HEAD
export function buildSrtColumns(_stateFallback: string): ComplaintColumnConfig[] {
  return [
    {
      key: 'raised_by',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'state', header: 'State', keys: ['state'] },
=======
export function buildSrtColumns(stateFallback: string): ComplaintColumnConfig[] {
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  return [
    {
      key: 'raised_by',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['raised_complaint', 'complaint_raised_by', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
<<<<<<< HEAD
    { key: 'state', header: 'State', keys: ['state'] },
=======
    { key: 'state', header: 'State', keys: ['state'], fallback: stateFallback },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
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
    { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file1', 'file'] },
    { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'resolved_date', header: 'Resolved Date', keys: ['resolved_date', 'manual_close_date', 'close_date'] },
    { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
    { key: 'r_file', header: 'Resolved Document', kind: 'image', keys: ['r_file', 'resolved_document'] },
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
<<<<<<< HEAD
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
<<<<<<< HEAD
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
=======
    { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    { key: 'closer_approved', header: 'Closer Aproved', kind: 'badge', keys: ['closer_approved', 'close_status', 'status'], badgeMap: CLOSER_BADGE_MAP },
  ];
}

export function pickDetailValue(details: any, keys: string[]): string {
  if (!details) return '';
  const obj = Array.isArray(details) ? details[0] : details;
  if (!obj || typeof obj !== 'object') return '';
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return String(obj[k]).trim();
    }
  }
  return '';
}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

export type DetailSummaryLine = {
  label: string;
  value?: unknown;
  imagePath?: unknown;
  badgeKey?: unknown;
};

export function renderSummaryCell(
  lines: DetailSummaryLine[],
  openLightbox: (url: string, title?: string) => void
): ReactNode {
  return createElement(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        minWidth: 260,
        maxWidth: 420,
        fontSize: 12,
        lineHeight: 1.45,
        whiteSpace: 'normal',
      },
    },
    lines.map((item, idx) => {
      if (item.imagePath !== undefined) {
        const url = resolveComplaintMediaUrl(item.imagePath ? String(item.imagePath) : '');
        if (!url) return null;
        return createElement(
          'div',
          { key: idx, style: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 } },
          createElement('strong', { style: { color: '#475569' } }, `${item.label}:`),
          createElement(
            'button',
            {
              type: 'button',
              onClick: () => openLightbox(url, item.label),
              style: {
                padding: '2px 8px',
                fontSize: 11,
                fontWeight: 600,
                borderRadius: 5,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#2563eb',
                cursor: 'pointer',
              },
            },
            'View Document'
          )
        );
      }

      if (item.badgeKey !== undefined) {
        const norm = String(item.badgeKey ?? '0').toLowerCase().trim();
        const meta = CLOSER_BADGE_MAP?.[norm] || { label: norm || 'Pending', tone: 'neutral' as const };
        return createElement(
          'div',
          { key: idx, style: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 } },
          createElement('strong', { style: { color: '#475569' } }, `${item.label}:`),
          createElement(
            'span',
            {
              className: `ax-badge ax-badge--soft ax-badge--${meta.tone}`,
              style: { padding: '2px 8px', fontSize: 11, fontWeight: 700 },
            },
            meta.label
          )
        );
      }

      const raw = item.value;
      const str =
        raw !== undefined && raw !== null && String(raw).trim() !== '' && String(raw).toLowerCase() !== 'null'
          ? String(raw).trim()
          : '';
      const isCreatorSummary = item.label === 'Complaint By' || item.label === 'Created By';
      const text = isCreatorSummary && /^\d+$/.test(str) ? '' : str;
      if (!text) return null;
      return createElement(
        'div',
        { key: idx },
        createElement('strong', { style: { color: '#475569' } }, `${item.label}: `),
        createElement('span', { style: { color: '#0f172a' } }, text)
      );
    })
  );
}

export function buildSslClosedColumns(_stateFallback: string, isViewAll: boolean): ComplaintColumnConfig[] {
  const cols: ComplaintColumnConfig[] = [
    {
      key: 'raised_by',
      header: 'Raised BY',
      kind: 'badge',
      keys: ['complaint_raised_by', 'raised_complaint', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
      badgeMap: SOURCE_BADGE_MAP,
    },
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'start_date', 'created_date'] },
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
    { key: 'complaint_source', header: 'Complaint Source', kind: 'badge', keys: ['complaint_source', 'source'], badgeMap: SOURCE_BADGE_MAP },
    { key: 'state', header: 'State', keys: ['state'] },
    { key: 'type', header: 'Type', keys: ['ssl_type', 'type', 'project_type'] },
    { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
    { key: 'block', header: 'Block', keys: ['block'] },
    { key: 'panchyat', header: 'Panchyat', keys: ['panchyat', 'panchayat', 'village'] },
    { key: 'ward_no', header: 'Ward No', keys: ['ward_no'] },
    { key: 'pole_no', header: 'Pole No', kind: 'monospace', keys: ['pole_no', 'uid'] },
    { key: 'light_no', header: 'Light No', kind: 'monospace', keys: ['light_no'] },
    { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name', 'name'] },
    { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'contact_number', 'mobile'] },
    { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
    { key: 'longitude', header: 'Longitude', kind: 'gps', keys: ['longitude'], latKey: 'latitude', lngKey: 'longitude' },
    { key: 'along_with_pole', header: 'Along with Pole', keys: ['along_with_pole', 'along_pole'] },
    { key: 'luminary_no', header: 'Luminary No', kind: 'monospace', keys: ['luminary_no'] },
    { key: 'sim_no', header: 'SIM No', kind: 'monospace', keys: ['sim_no'] },
    { key: 'battery_serial_no', header: 'Battery Serial No', kind: 'monospace', keys: ['battery_serial_no', 'battery_no'] },
    { key: 'module_no', header: 'Module No', kind: 'monospace', keys: ['module_no', 'panel_no'] },
    { key: 'date_of_installation', header: 'Date of Installation', keys: ['date_of_installation', 'installation_date', 'inst_date'] },
    { key: 'document', header: 'Document', kind: 'image', keys: ['file_url', 'document', 'file', 'file1'] },
    { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
    { key: 'closed_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'manual_close_date'] },
  ];
  if (!isViewAll) {
    cols.push({ key: 'complaint_type', header: 'Complaint Type', keys: ['complaint_type', 'complaint_issue'] });
  }
  cols.push(
    { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
    { key: 'r_file', header: 'Resolved Image', kind: 'image', keys: ['r_file_url', 'r_file', 'resolved_image'] },
    { key: 'r_file2', header: 'Resolved Document', kind: 'image', keys: ['r_file2_url', 'r_file2', 'resolved_document'] },
    { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] }
  );
  return cols;
}
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
