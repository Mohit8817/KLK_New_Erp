import { COMPLAINT_APIS } from '../../Complaint_APIS';
import {
  complaintPortalService,
  normalizeOptions,
  toInputDate,
} from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
} from '../complaintTypes';
import {
  buildSslClosedColumns,
  buildSslColumns,
  CLOSER_BADGE_MAP,
  CLOSURE_FIELDS_STRICT,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  renderSummaryCell,
  SSL_CLOSE_STATUS_MODAL,
  SSL_COMPLAINT_ISSUES,
} from './sharedHelpers';

const CLOSURE_FIELDS_HIMACHAL_SHL: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'resolver_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'tech@example.com' },
  { name: 'resolver_contact', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
  { name: 'close_complaint_date', label: 'Close Date', type: 'date', required: true },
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
  { name: 'resolved_document', label: 'Resolved Document', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
];

const CLOSURE_FIELDS_HIMACHAL_SSL: ComplaintActionFieldConfig[] = [
  {
    name: 'complaint_type',
    label: 'Complaint Issue / Type',
    type: 'multiselect',
    required: false,
    options: SSL_COMPLAINT_ISSUES.map((v) => ({ value: v, label: v })),
  },
  ...CLOSURE_FIELDS_STRICT.map((f) => {
    if (f.name === 'assign_to') return { ...f, name: 'assign', label: 'Assign To Vendor', required: false };
    if (f.name === 'r_email' || f.name === 'manual_close_date' || f.name === 'r_file2') {
      return { ...f, required: false };
    }
    return f;
  }),
];

function withHimachalSslCloserColumn(cols: ComplaintColumnConfig[]): ComplaintColumnConfig[] {
  return cols.map((col) =>
    col.key === 'closer_approved'
      ? {
          ...col,
          key: 'close_status',
          header: 'Closer Aproved',
          kind: 'closerApproval',
          keys: ['close_status', 'closer_approved', 'status'],
          badgeMap: CLOSER_BADGE_MAP,
        }
      : col
  );
}

const HIMACHAL_SHL_CLOSED_COLUMNS: ComplaintColumnConfig[] = [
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
          { label: 'Village', value: row.village },
          { label: 'Beneficiary Name', value: row.beneficiary_name },
          { label: 'Work Order No.', value: row.wo_no ?? row.work_order_number },
          { label: 'Luminary No', value: row.luminary_no ?? row.luminiary_no },
          { label: 'Contact No', value: row.contact_no ?? row.mobile },
          { label: 'Complaint Document', imagePath: row.complaint_image ?? row.complaint_document },
        ],
        ctx.openLightbox
      ),
    exportAccessor: (r) =>
      `ID: ${r.complaint_id ?? r.id ?? ''} | Date: ${r.complaint_date ?? ''} | Beneficiary: ${r.beneficiary_name ?? ''} | District: ${r.district ?? ''} | Block: ${r.block ?? ''} | Village: ${r.village ?? ''} | Complaint: ${r.complaint ?? ''}`,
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

/* ═══════════════════════════════════════════════════════════════════════════
 * HIMACHAL SHL (LIVE API)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const HIMACHAL_SHL_CONFIG: ComplaintModuleConfig = {
  id: 'himachal.shl',
  state: 'himachal',
  stateLabel: 'Himachal',
  category: 'shl',
  categoryLabel: 'SHL Complaint',
  routes: {
    dashboard: '/shl-complaint-dashboard/himachal',
    add: '/himachal-shl-complaint',
    view: '/view-himachal-shl-complaint',
  },
  api: COMPLAINT_APIS.HIMACHAL.SHL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Himachal' },
    { label: 'SHL Complaint', href: '/shl-complaint-dashboard/himachal' },
  ],
  form: {
    title: 'Add Himachal SHL Complaint',
    editTitle: 'Edit Himachal SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Village → Beneficiary Name to auto-populate SHL details.',
    submitLabel: 'Submit SHL Complaint →',
    editSubmitLabel: 'Update Himachal SHL Complaint',
    sections: [
      {
        id: 'hp-shl-sec-1',
        title: 'Location, Beneficiary & Hardware Details',
        pillLabel: 'Location & Hardware',
        description: 'Cascading District, Block, Village and Beneficiary lookup with auto-filled SHL fields',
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
                COMPLAINT_APIS.HIMACHAL.SHL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data?.block ?? data);
            },
          },
          {
            name: 'village',
            label: 'Village',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district', 'block'],
            required: true,
            placeholder: '-- Select Village --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.HIMACHAL.SHL.lookups!.villages(vals) as string
              );
              return normalizeOptions(data?.village ?? data);
            },
          },
          {
            name: 'beneficiary_name',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district', 'block', 'village'],
            required: true,
            placeholder: '-- Select Beneficiary Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.HIMACHAL.SHL.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data?.beneficiary_name ?? data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.HIMACHAL.SHL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  village: vals.village,
                  sid,
                })
              );
              const rawDigits = pickDetailValue(d, ['contact_no', 'mobile']).replace(/\D/g, '');
              const cleanContact = rawDigits.length >= 10 ? rawDigits.slice(-10) : '';
              const rawInst = pickDetailValue(d, ['installation_date', 'date_of_installation']);
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                contact_no: cleanContact,
                qty: pickDetailValue(d, ['qty']),
                company_name: pickDetailValue(d, ['company_name']),
                work_order_number: pickDetailValue(d, ['work_order_number', 'wo_no']),
                luminary_no: pickDetailValue(d, ['luminary_no', 'luminiary_no']),
                module_no: pickDetailValue(d, ['module_no']),
                battery_no: pickDetailValue(d, ['battery_no']),
                installation_date: toInputDate(rawInst) || rawInst,
              };
            },
          },
          {
            name: 'contact_no',
            label: 'Mobile',
            type: 'tel',
            required: true,
            exactDigits: 10,
            hydrateKeys: ['contact_no', 'mobile'],
            placeholder: '10-digit mobile number',
          },
          { name: 'qty', label: 'Qty', type: 'number', required: false },
          { name: 'company_name', label: 'Company Name', type: 'text', required: false },
          {
            name: 'work_order_number',
            label: 'Work Order No',
            type: 'text',
            required: false,
            hydrateKeys: ['work_order_number', 'wo_no'],
          },
          { name: 'luminary_no', label: 'Luminary No', type: 'text', required: false },
          { name: 'module_no', label: 'Module No', type: 'text', required: false },
          { name: 'battery_no', label: 'Battery No', type: 'text', required: false },
          { name: 'installation_date', label: 'Installation Date', type: 'date', required: false },
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            visibleWhen: (_vals, editing) => editing,
            hydrateKeys: ['complaint_date', 'created_at'],
          },
        ],
      },
      {
        id: 'hp-shl-sec-2',
        title: 'Document, Complaint & Send SMS',
        pillLabel: 'Document & Complaint',
        description: 'Attach proof file (max 5 MB), describe complaint, and select Send SMS',
        fields: [
          {
            name: 'complaint_document',
            label: 'Document',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['complaint_image', 'complaint_document'],
          },
          {
            name: 'send_sms',
            label: 'Send SMS',
            type: 'radio',
            required: true,
            defaultValue: 'No',
            hydrateKeys: ['send_sms', 'sms'],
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
            placeholder: 'Describe the Himachal SHL complaint in detail...',
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Himachal SHL Complaints',
    subtitle: 'Manage Himachal SHL complaints, vendor assignment, closure & approval status',
    cardTitle: 'Himachal SHL Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, district, block, village, luminary...',
    exportFileBase: 'Himachal_SHL_Complaints',
    exportTitle: 'Himachal SHL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: HIMACHAL_SHL_CLOSED_COLUMNS,
      },
    ],
    filters: [
      { key: 'district', label: 'Districts', rowKey: 'district' },
      { key: 'block', label: 'Blocks', rowKey: 'block' },
    ],
    columns: [
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', kind: 'date', keys: ['complaint_date', 'created_at'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'complaint_by', header: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by'] },
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'village', header: 'Village', keys: ['village'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
      { key: 'wo_no', header: 'Work Order No.', kind: 'monospace', keys: ['wo_no', 'work_order_number'] },
      { key: 'luminary_no', header: 'Luminary No', kind: 'monospace', keys: ['luminary_no', 'luminiary_no'] },
      { key: 'contact_no', header: 'Contact No', kind: 'monospace', keys: ['contact_no', 'mobile'] },
      { key: 'complaint_image', header: 'Complaint Document', kind: 'image', keys: ['complaint_image', 'complaint_document'] },
      { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'resolved_date', header: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
      { key: 'resolver_contact', header: 'Resolver Phone', kind: 'monospace', keys: ['resolver_contact', 'r_mobile'] },
      { key: 'resolved', header: 'Resolver Remark', kind: 'clamp', keys: ['resolved', 'remarks'] },
      { key: 'resolver_email', header: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
      { key: 'resolved_image', header: 'Resolver Document', kind: 'image', keys: ['resolved_image', 'resolved_document'] },
      { key: 'status', header: 'Closer Approval', kind: 'closerApproval', keys: ['status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign_to',
      payloadStatusKey: '',
    },
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Himachal SHL Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_HIMACHAL_SHL,
    },
    actionModal: {
      buttonLabel: 'Closer Status',
      title: 'Change Himachal SHL Closer Status',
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
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Himachal SHL Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no', 'mobile'], type: 'phone' },
          { label: 'UID', keys: ['uid'], type: 'monospace' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Village', keys: ['block', 'village'] },
          { label: 'Luminary No', keys: ['luminary_no', 'luminiary_no'], type: 'monospace' },
          { label: 'Work Order No.', keys: ['wo_no', 'work_order_number'], type: 'monospace' },
        ],
      },
      {
        title: 'Complaint & Resolution',
        fields: [
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['resolved_date', 'close_complaint_date'] },
          { label: 'Resolver Phone', keys: ['resolver_contact', 'r_mobile'], type: 'phone' },
          { label: 'Resolver Email', keys: ['resolver_email', 'r_email'] },
          { label: 'Resolver Remark', keys: ['resolved', 'remarks'] },
        ],
      },
    ],
    photoFields: [
      { key: 'complaint_image', keys: ['complaint_image', 'complaint_document'], label: 'Complaint Document' },
      { key: 'resolved_image', keys: ['resolved_image', 'resolved_document'], label: 'Resolver Document' },
    ],
  },
  dashboard: {
    title: 'Himachal SHL Complaint Dashboard',
    subtitle: 'Live Himachal SHL complaint counts and district / block / village breakdown from API',
    cardTitle: 'Himachal SHL Complaints Summary',
    breakdowns: [
      {
        key: 'district_shl',
        title: 'District Wise Himachal SHL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_shl',
        title: 'Block Wise Himachal SHL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'village_shl',
        title: 'Village Wise Himachal SHL Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * HIMACHAL SSL (LIVE API + VIEW + VIEW ALL)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const HIMACHAL_SSL_CONFIG: ComplaintModuleConfig = {
  id: 'himachal.ssl',
  state: 'himachal',
  stateLabel: 'Himachal',
  category: 'ssl',
  categoryLabel: 'SSL Complaint',
  routes: {
    dashboard: '/ssl-complaint-dashboard/himachal',
    add: '/himachal-ssl-complaint',
    view: '/view-himachal-ssl-complaint',
    viewAll: '/view-all-himachal-ssl-complaint',
  },
  api: COMPLAINT_APIS.HIMACHAL.SSL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Himachal' },
    { label: 'SSL Complaint', href: '/ssl-complaint-dashboard/himachal' },
  ],
  form: {
    title: 'Add Himachal Pradesh SSL Complaint',
    editTitle: 'Edit Himachal Pradesh SSL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Panchayat → Address to auto-fill SSL hardware details.',
    submitLabel: 'Submit Himachal SSL Complaint →',
    editSubmitLabel: 'Update Himachal SSL Complaint',
    sections: [
      {
        id: 'hp-ssl-sec-1',
        title: 'Location & Pole Hardware Lookup',
        pillLabel: 'Location & Hardware',
        description: 'Cascading District, Block, Panchayat and Address lookup',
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
                COMPLAINT_APIS.HIMACHAL.SSL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'panchyat',
            label: 'Panchayat',
            type: 'select',
            optionsKey: 'panchyat',
            dependsOn: ['district', 'block'],
            required: true,
            hydrateKeys: ['panchyat', 'panchayat'],
            placeholder: '-- Select Panchayat --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.HIMACHAL.SSL.lookups!.panchyats(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'address',
            label: 'Address',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district', 'block', 'panchyat'],
            required: true,
            hydrateKeys: ['address', 'village'],
            placeholder: '-- Select Address --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.HIMACHAL.SSL.lookups!.villages(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (sid, vals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.HIMACHAL.SSL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  panchyat: vals.panchyat,
                  sid,
                })
              );
              const rawInst = pickDetailValue(d, ['installation_date', 'date_of_installation']);
              return {
                uid: pickDetailValue(d, ['id', 'uid']),
                beneficiary_name: pickDetailValue(d, ['beneficiary_name']),
                luminary_no: pickDetailValue(d, ['luminary_no']),
                sim_no: pickDetailValue(d, ['sim_no']),
                battery_no: pickDetailValue(d, ['battery_no', 'battery_serial_no']),
                module_no: pickDetailValue(d, ['module_no']),
                installation_date: toInputDate(rawInst) || rawInst,
              };
            },
          },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: false },
          {
            name: 'contact_no',
            label: 'Contact No.',
            type: 'tel',
            required: true,
            exactDigits: 10,
            placeholder: '10-digit mobile number',
          },
          { name: 'latitude', label: 'Latitude', type: 'text', numericOnly: true },
          { name: 'longitude', label: 'Longitude', type: 'text', numericOnly: true },
          { name: 'along_with_pole', label: 'Along With Pole', type: 'text', required: false },
          { name: 'luminary_no', label: 'Luminary No.', type: 'text' },
          { name: 'sim_no', label: 'SIM No.', type: 'text' },
          {
            name: 'battery_no',
            label: 'Battery Serial No.',
            type: 'text',
            hydrateKeys: ['battery_no', 'battery_serial_no'],
          },
          { name: 'module_no', label: 'Module No.', type: 'text' },
          {
            name: 'installation_date',
            label: 'Date of Installation',
            type: 'date',
            hydrateKeys: ['installation_date', 'date_of_installation'],
          },
        ],
      },
      {
        id: 'hp-ssl-sec-2',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'File & Complaint',
        description: 'Upload File (Required, Max 5 MB), describe complaint & select SMS option',
        fields: [
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            helperText: 'JPG, JPEG, PNG or PDF (Max 5 MB)',
            existingFileKeys: ['file_url', 'file', 'document'],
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
            placeholder: 'Describe the Himachal SSL complaint...',
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Himachal SSL Complaints',
    subtitle: 'Manage Himachal SSL complaints, vendor assignment, closure & approval status',
    cardTitle: 'Himachal SSL Complaints',
    viewAllTitle: 'View Himachal SSL All Complaints',
    viewAllSubtitle: 'Complete Himachal SSL complaint register across all districts & blocks',
    searchPlaceholder: 'Search complaint ID, district, block, panchyat, luminary, beneficiary...',
    exportFileBase: 'Himachal_SSL_Complaints',
    exportTitle: 'Himachal SSL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: buildSslClosedColumns('himachal', false),
        viewAllColumns: buildSslClosedColumns('himachal', true),
      },
    ],
    filters: [
      { key: 'district', label: 'Districts', rowKey: 'district' },
      { key: 'block', label: 'Blocks', rowKey: 'block' },
    ],
    columns: withHimachalSslCloserColumn(buildSslColumns('himachal', true)),
    viewAllColumns: withHimachalSslCloserColumn(buildSslColumns('himachal', false)),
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
      title: 'Close Himachal SSL Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_HIMACHAL_SSL,
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Himachal SSL Closer Status',
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Himachal SSL Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'UID / Pole Ref', keys: ['uid', 'pole_no'], type: 'monospace' },
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Panchyat', keys: ['block', 'panchyat'] },
          { label: 'Address', keys: ['address', 'village'] },
          { label: 'Latitude', keys: ['latitude'], type: 'monospace' },
          { label: 'Longitude', keys: ['longitude'], type: 'monospace' },
        ],
      },
      {
        title: 'Hardware & Resolution',
        fields: [
          { label: 'Luminary No', keys: ['luminary_no'], type: 'monospace' },
          { label: 'Battery Serial No', keys: ['battery_serial_no', 'battery_no'], type: 'monospace' },
          { label: 'Module No', keys: ['module_no'], type: 'monospace' },
          { label: 'Date of Installation', keys: ['date_of_installation', 'installation_date'] },
          { label: 'Complaint Date', keys: ['complaint_date', 'start_date'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date', 'manual_close_date'] },
          { label: 'Resolver Phone', keys: ['r_mobile'], type: 'phone' },
          { label: 'Resolver Email', keys: ['r_email'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
      { key: 'document', keys: ['file_url', 'file', 'document'], label: 'Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2', 'resolved_document'], label: 'Resolved Document' },
    ],
  },
  dashboard: {
    title: 'Himachal SSL Complaint Dashboard',
    subtitle: 'Live Himachal SSL complaint counts and district / block / panchayat breakdown from API',
    cardTitle: 'Himachal SSL Complaints Summary',
    breakdowns: [
      {
        key: 'district_ssl',
        title: 'District Wise Himachal SSL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_ssl',
        title: 'Block Wise Himachal SSL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'panchyat_ssl',
        title: 'Panchayat Wise Himachal SSL Complaints',
        labelColumnHeader: 'Panchayat',
        labelKeys: ['panchyat', 'panchayat', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};
