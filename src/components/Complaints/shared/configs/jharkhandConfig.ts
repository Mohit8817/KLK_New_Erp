import { COMPLAINT_APIS } from '../../Complaint_APIS';
import { complaintPortalService, normalizeOptions } from '../complaintPortalService';
import type {
  ComplaintActionFieldConfig,
  ComplaintColumnConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
} from '../complaintTypes';
import {
  CLOSER_BADGE_MAP,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  renderSummaryCell,
} from './sharedHelpers';

const CLOSURE_FIELDS_JHARKHAND_SHL: ComplaintActionFieldConfig[] = [
  { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
  { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
  { name: 'resolver_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'tech@example.com' },
  { name: 'resolver_contact', label: 'Resolver Phone', type: 'tel', required: true, exactDigits: 10, placeholder: '10-digit mobile number' },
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

const JHARKHAND_SHL_CLOSED_COLUMNS: ComplaintColumnConfig[] = [
  {
    key: 'complaint_details',
    header: 'Complaint Details',
    render: (row: ComplaintRecord, ctx) =>
      renderSummaryCell(
        [
          { label: 'Complaint ID', value: row.complaint_id ?? row.id },
          { label: 'Complaint Date', value: row.complaint_date },
          { label: 'Complaint', value: row.complaint },
          { label: 'Complaint By', value: row.created_by_name ?? row.user?.name ?? row.complaint_by },
          { label: 'District', value: row.district },
          { label: 'Block', value: row.block },
          { label: 'Location', value: row.location ?? row.village },
          { label: 'UID', value: row.uid },
          { label: 'Beneficiary Name', value: row.beneficiary_name },
          { label: 'Luminary No', value: row.luminary_no ?? row.luminiary_no },
          { label: 'Contact No', value: row.contact_no ?? row.mobile },
          { label: 'Complaint Document', imagePath: row.complaint_image ?? row.complaint_document },
        ],
        ctx.openLightbox
      ),
    exportAccessor: (r) =>
      `ID: ${r.complaint_id ?? r.id ?? ''} | Date: ${r.complaint_date ?? ''} | District: ${r.district ?? ''} | Block: ${r.block ?? ''} | Location: ${r.location ?? r.village ?? ''} | Beneficiary: ${r.beneficiary_name ?? ''} | Complaint: ${r.complaint ?? ''}`,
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
 * JHARKHAND SHL (LIVE API)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const JHARKHAND_SHL_CONFIG: ComplaintModuleConfig = {
  id: 'jharkhand.shl',
  state: 'jharkhand',
  stateLabel: 'Jharkhand',
  category: 'shl',
  categoryLabel: 'SHL Complaint',
  routes: {
    dashboard: '/shl-complaint-dashboard/jharkhand',
    add: '/jharkhand-shl-complaint',
    view: '/view-jharkhand-shl-complaint',
  },
  api: COMPLAINT_APIS.JHARKHAND.SHL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Jharkhand' },
    { label: 'SHL Complaint', href: '/shl-complaint-dashboard/jharkhand' },
  ],
  form: {
    title: 'Add Jharkhand SHL Complaint',
    editTitle: 'Edit Jharkhand SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Location to auto-populate UID and luminary details.',
    submitLabel: 'Submit Jharkhand SHL Complaint →',
    editSubmitLabel: 'Update Jharkhand SHL Complaint',
    sections: [
      {
        id: 'jh-shl-sec-1',
        title: 'Location, Site & Contact Details',
        pillLabel: 'Location & Site',
        description: 'Cascading District, Block and Location lookup with UID & Luminary auto-fill',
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
                COMPLAINT_APIS.JHARKHAND.SHL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data?.block ?? data);
            },
          },
          {
            name: 'site_id',
            label: 'Select Location',
            type: 'select',
            optionsKey: 'location',
            dependsOn: ['district', 'block'],
            required: false,
            visibleWhen: (_vals, editing) => !editing,
            placeholder: '-- Select Location --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.JHARKHAND.SHL.lookups!.locations(vals) as string
              );
              return normalizeOptions(data?.location ?? data);
            },
            onChangeAutoFill: async (sid, vals, opts) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.JHARKHAND.SHL.lookups!.details as (p: Record<string, any>) => string)({
                  district: vals.district,
                  block: vals.block,
                  sid,
                })
              );
              const selectedOpt = opts?.find((o) => String(o.value) === String(sid));
              const locationName = String(selectedOpt?.meta?.location || selectedOpt?.label || '');
              const raw = d && typeof d === 'object' && 'details' in d ? d.details : d;
              if (!raw || typeof raw !== 'object') {
                return locationName ? { location: locationName } : {};
              }
              const rawDigits = pickDetailValue(raw, ['contact_no', 'mobile']).replace(/\D/g, '');
              const cleanContact = rawDigits.length >= 10 ? rawDigits.slice(-10) : rawDigits;
              const benName = pickDetailValue(raw, ['beneficiary_name', 'name']);
              return {
                location: locationName || pickDetailValue(raw, ['location']),
                uid: pickDetailValue(raw, ['id', 'uid']),
                luminary_no: pickDetailValue(raw, ['luminiary_no', 'luminary_no']),
                ...(benName ? { beneficiary_name: benName } : {}),
                ...(cleanContact ? { contact_no: cleanContact } : {}),
              };
            },
          },
          { name: 'location', label: 'Location', type: 'text', required: false, placeholder: 'Village / Site location' },
          { name: 'uid', label: 'Site UID', type: 'text', required: true, placeholder: 'Auto-filled site UID' },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: false },
          {
            name: 'luminary_no',
            label: 'Luminary No',
            type: 'text',
            required: false,
            hydrateKeys: ['luminary_no', 'luminiary_no'],
          },
          {
            name: 'contact_no',
            label: 'Contact No',
            type: 'tel',
            required: true,
            exactDigits: 10,
            hydrateKeys: ['contact_no', 'mobile'],
            placeholder: '10-digit mobile number',
          },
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
        id: 'jh-shl-sec-2',
        title: 'Document, Complaint & Send SMS',
        pillLabel: 'Document & Complaint',
        description: 'Attach proof file (max 5 MB), describe complaint, and select Send SMS',
        fields: [
          {
            name: 'complaint_document',
            label: 'Complaint Document',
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
            placeholder: 'Describe the Jharkhand SHL complaint in detail...',
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Jharkhand SHL Complaints',
    subtitle: 'Manage Jharkhand SHL complaints, vendor assignment, closure & approval status',
    cardTitle: 'Jharkhand SHL Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, district, block, location, luminary...',
    exportFileBase: 'Jharkhand_SHL_Complaints',
    exportTitle: 'Jharkhand SHL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: JHARKHAND_SHL_CLOSED_COLUMNS,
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
      { key: 'location', header: 'Location', keys: ['location', 'village'] },
      { key: 'uid', header: 'UID', kind: 'monospace', keys: ['uid'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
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
      title: 'Close Jharkhand SHL Complaint',
      submitLabel: 'Close Complaint',
      fields: CLOSURE_FIELDS_JHARKHAND_SHL,
    },
    actionModal: {
      buttonLabel: 'Closer Status',
      title: 'Change Jharkhand SHL Closer Status',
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
    detailTitle: 'Jharkhand SHL Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact No', keys: ['contact_no', 'mobile'], type: 'phone' },
          { label: 'UID', keys: ['uid'], type: 'monospace' },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Location', keys: ['block', 'location', 'village'] },
          { label: 'Luminary No', keys: ['luminary_no', 'luminiary_no'], type: 'monospace' },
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
    title: 'Jharkhand SHL Complaint Dashboard',
    subtitle: 'Live Jharkhand SHL complaint counts and district / block / village breakdown from API',
    cardTitle: 'Jharkhand SHL Complaints Summary',
    breakdowns: [
      {
        key: 'district_shl',
        title: 'District Wise Jharkhand SHL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_shl',
        title: 'Block Wise Jharkhand SHL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'village_shl',
        title: 'Village Wise Jharkhand SHL Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};
