import { createElement, type ReactNode } from 'react';
import { COMPLAINT_APIS } from '../../Complaint_APIS';
import {
  complaintPortalService,
  normalizeOptions,
  resolveComplaintMediaUrl,
  toInputDate,
} from '../complaintPortalService';
import type { ComplaintModuleConfig, ComplaintRecord } from '../complaintTypes';
import {
  CLOSER_BADGE_MAP,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  SSL_CLOSE_STATUS_MODAL,
} from './sharedHelpers';

type DetailLine = {
  label: string;
  value?: unknown;
  imagePath?: unknown;
  badgeKey?: unknown;
};

function renderSummaryCell(
  lines: DetailLine[],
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
      const text =
        raw !== undefined && raw !== null && String(raw).trim() !== '' && String(raw).toLowerCase() !== 'null'
          ? String(raw).trim()
          : '';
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

/* ═══════════════════════════════════════════════════════════════════════════
 * KARNATAKA SWP (LIVE API)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const KARNATAKA_SWP_CONFIG: ComplaintModuleConfig = {
  id: 'karnataka.swp',
  state: 'karnataka',
  stateLabel: 'Karnataka',
  category: 'swp',
  categoryLabel: 'SWP Complaint',
  routes: {
    dashboard: '/swp-complaint-dashboard/karnataka',
    add: '/karnataka-swp-complaint',
    view: '/view-karnataka-swp-complaint',
  },
  api: COMPLAINT_APIS.KARNATAKA.SWP,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Karnataka' },
    { label: 'SWP Complaint', href: '/swp-complaint-dashboard/karnataka' },
  ],
  form: {
    title: 'Add Karnataka SWP Complaint',
    editTitle: 'Edit Karnataka SWP Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select Beneficiary Name to auto-fill details, or choose New to enter manually.',
    submitLabel: 'Submit SWP Complaint →',
    editSubmitLabel: 'Update SWP Complaint',
    sections: [
      {
        id: 'ka-swp-sec-1',
        title: 'Beneficiary, Location & Pump Details',
        pillLabel: 'Complaint Details',
        description: 'Select Complaint Date and Beneficiary Name to populate details automatically',
        fields: [
          {
            name: 'complaint_date',
            label: 'Complaint Date',
            type: 'date',
            required: true,
            hydrateKeys: ['start_date', 'complaint_date'],
            editSubmitKey: 'start_date',
          },
          {
            name: 'site_id',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'karnataka',
            prependOptions: [{ value: 'new', label: 'New' }],
            required: true,
            visibleWhen: (_vals, editing) => !editing,
            placeholder: '-- Select Beneficiary --',
            onChangeAutoFill: async (id) => {
              if (id === 'new') {
                return {
                  customer_no: '',
                  name: '',
                  father_name: '',
                  mobile: '',
                  district: '',
                  taluka: '',
                  tehsil: '',
                  village: '',
                  pin: '',
                  land_address: '',
                  pump_capacity: '',
                  pump_type: '',
                  pump_subtype: '',
                };
              }
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.KARNATAKA.SWP.lookups!.details as (p: Record<string, any>) => string)({ id })
              );
              const tehsil = pickDetailValue(d, ['f_tehsil', 'tehsil']);
              return {
                customer_no: pickDetailValue(d, ['application_no', 'customer_no']),
                name: pickDetailValue(d, ['f_farmer_name', 'name']),
                father_name: pickDetailValue(d, ['f_father_name', 'father_name']),
                mobile: pickDetailValue(d, ['f_contact', 'mobile']),
                district: pickDetailValue(d, ['district']),
                tehsil,
                taluka: pickDetailValue(d, ['taluka']) || tehsil,
                village: pickDetailValue(d, ['f_village', 'village']),
                pin: pickDetailValue(d, ['f_pincode', 'pin']),
                pump_capacity: pickDetailValue(d, ['pump_capacity']),
                pump_type: pickDetailValue(d, ['pump_type']),
                pump_subtype: pickDetailValue(d, ['pump_sub_type', 'pump_subtype']),
              };
            },
          },
          {
            name: 'customer_no',
            label: 'Customer / Application No.',
            type: 'text',
            required: true,
            visibleWhen: (vals, editing) =>
              vals.site_id === 'new' || editing || (Boolean(vals.site_id) && !String(vals.customer_no || '').trim()),
            placeholder: 'e.g. KREDL150218170 / KA-1001',
          },
          {
            name: 'name',
            label: 'Beneficiary Name',
            type: 'text',
            required: true,
            visibleWhen: (vals, editing) =>
              vals.site_id === 'new' || editing || (Boolean(vals.site_id) && !String(vals.name || '').trim()),
            placeholder: 'Enter beneficiary name',
          },
          { name: 'mobile', label: 'Mobile', type: 'tel', required: true, placeholder: '10-digit mobile number' },
          { name: 'email', label: 'Email', type: 'email', required: false, placeholder: 'Optional email address' },
          { name: 'district', label: 'District', type: 'text', required: true },
          {
            name: 'taluka',
            label: 'Block',
            type: 'text',
            required: false,
            hydrateKeys: ['taluka', 'tehsil'],
          },
          { name: 'land_address', label: 'Address', type: 'text', required: false },
          { name: 'village', label: 'Village', type: 'text', required: false },
          { name: 'pump_capacity', label: 'Pump Capacity/Kw', type: 'number', required: false },
          { name: 'pump_type', label: 'Pump Type', type: 'text', required: false },
          { name: 'pump_subtype', label: 'Pump Subtype', type: 'text', required: false },
        ],
      },
      {
        id: 'ka-swp-sec-2',
        title: 'Document, Complaint & SMS',
        pillLabel: 'Document & Complaint',
        description: 'Attach proof file (max 5 MB), describe the complaint, and select Send SMS',
        fields: [
          {
            name: 'document',
            label: 'Document',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            helperText: 'JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['image', 'document', 'file'],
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
            placeholder: 'Describe the SWP complaint in detail...',
          },
        ],
      },
    ],
  },
  table: {
    title: 'View Karnataka SWP Complaints',
    subtitle: 'Manage Karnataka SWP complaints, vendor assignment, closure & approval status',
    cardTitle: 'Karnataka SWP Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, customer no, district...',
    exportFileBase: 'Karnataka_SWP_Complaints',
    exportTitle: 'Karnataka SWP Complaints',
    kpis: LIVE_KPIS,
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: [
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'start_date', header: 'Complaint Date', keys: ['start_date', 'complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'karnataka' },
      { key: 'customer_no', header: 'Customer No', kind: 'monospace', keys: ['customer_no'] },
      { key: 'name', header: 'Beneficiary Name', kind: 'strong', keys: ['name', 'farmer_name'] },
      { key: 'mobile', header: 'Mobile', kind: 'monospace', keys: ['mobile', 'contact_no'] },
      { key: 'email', header: 'Email', keys: ['email'] },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'taluka', header: 'Block', keys: ['taluka', 'tehsil'] },
      { key: 'village', header: 'Village', keys: ['village'] },
      { key: 'land_address', header: 'Address', kind: 'clamp', keys: ['land_address'] },
      { key: 'pump_capacity', header: 'Pump Capacity/Kw', keys: ['pump_capacity'] },
      { key: 'pump_type', header: 'Pump Type', keys: ['pump_type'] },
      { key: 'pump_subtype', header: 'Pump Subtype', keys: ['pump_subtype'] },
      { key: 'image', header: 'Document', kind: 'image', keys: ['image', 'document'] },
      { key: 'assigned_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'close_date', header: 'Closed Date', keys: ['close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Remarks', kind: 'clamp', keys: ['remarks'] },
      { key: 'file', header: 'Resolved Document', kind: 'image', keys: ['file', 'r_file'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
      { key: 'close_status', header: 'Closer Approval', kind: 'closerApproval', keys: ['close_status', 'status'], badgeMap: CLOSER_BADGE_MAP },
    ],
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
      title: 'Close Karnataka SWP Complaint',
      submitLabel: 'Close Complaint',
      fields: [
        { name: 'assign', label: 'Assign To Vendor', type: 'select', required: false, useVendorsList: true },
        { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
        { name: 'r_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'resolver@example.com' },
        { name: 'r_mobile', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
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
      ],
    },
    actionModal: {
      ...SSL_CLOSE_STATUS_MODAL,
      title: 'Change Karnataka SWP Closer Status',
    },
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'Karnataka SWP Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Location',
        fields: [
          { label: 'Beneficiary Name', keys: ['name', 'farmer_name'] },
          { label: 'Customer No', keys: ['customer_no'], type: 'monospace' },
          { label: 'Father Name', keys: ['father_name'] },
          { label: 'Mobile', keys: ['mobile', 'contact_no'], type: 'phone' },
          { label: 'Email', keys: ['email'] },
          { label: 'District', keys: ['district'] },
          { label: 'Block / Taluka', keys: ['taluka', 'tehsil'] },
          { label: 'Village', keys: ['village'] },
          { label: 'Address', keys: ['land_address'] },
        ],
      },
      {
        title: 'Pump & Resolution',
        fields: [
          { label: 'Pump Capacity/Kw', keys: ['pump_capacity'] },
          { label: 'Pump Type', keys: ['pump_type'] },
          { label: 'Pump Subtype', keys: ['pump_subtype'] },
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
      { key: 'image', keys: ['image', 'document'], label: 'Complaint Document' },
      { key: 'file', keys: ['file', 'r_file'], label: 'Resolved Document' },
    ],
  },
  dashboard: {
    title: 'Karnataka SWP Complaint Dashboard',
    subtitle: 'Live Karnataka SWP complaint counts and district / taluka / village breakdown from API',
    cardTitle: 'Karnataka SWP Complaints Summary',
    breakdowns: [
      {
        key: 'district_swp',
        title: 'District Wise Karnataka SWP Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'taluka_swp',
        title: 'Taluka / Block Wise Karnataka SWP Complaints',
        labelColumnHeader: 'Taluka',
        labelKeys: ['taluka', 'block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'village_swp',
        title: 'Village Wise Karnataka SWP Complaints',
        labelColumnHeader: 'Village',
        labelKeys: ['village', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * TRIPURA SHL (LIVE API)
 * ═══════════════════════════════════════════════════════════════════════════ */
const TRIPURA_CLOSED_COLUMNS: ComplaintModuleConfig['table']['columns'] = [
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
          { label: 'UID', value: row.uid },
          { label: 'District', value: row.district },
          { label: 'Block', value: row.block },
          { label: 'Location', value: row.location },
          { label: 'Luminary No', value: row.luminary_no ?? row.luminiary_no },
          { label: 'Contact No', value: row.contact_no ?? row.mobile },
          { label: 'Complaint Document', imagePath: row.complaint_image ?? row.complaint_document },
        ],
        ctx.openLightbox
      ),
    exportAccessor: (r) =>
      `ID: ${r.complaint_id ?? r.id ?? ''} | Date: ${r.complaint_date ?? ''} | District: ${r.district ?? ''} | Block: ${r.block ?? ''} | Location: ${r.location ?? ''} | Complaint: ${r.complaint ?? ''}`,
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

export const TRIPURA_SHL_CONFIG: ComplaintModuleConfig = {
  id: 'tripura.shl',
  state: 'tripura',
  stateLabel: 'Tripura',
  category: 'shl',
  categoryLabel: 'SHL Complaint',
  routes: {
    dashboard: '/shl-complaint-dashboard/tripura',
    add: '/tripura-shl-complaint',
    view: '/view-tripura-shl-complaint',
  },
  api: COMPLAINT_APIS.TRIPURA.SHL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'Tripura' },
    { label: 'SHL Complaint', href: '/shl-complaint-dashboard/tripura' },
  ],
  form: {
    title: 'Add Tripura SHL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'Select District → Block → Location to auto-populate hardware & luminary details.',
    submitLabel: 'Submit SHL Complaint →',
    sections: [
      {
        id: 'tr-shl-sec-1',
        title: 'Location & Luminary Details',
        pillLabel: 'Location & Hardware',
        description: 'Select District, Block and Location to fetch luminary, panel & battery information',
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
                COMPLAINT_APIS.TRIPURA.SHL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data?.block ?? data);
            },
          },
          {
            name: 'location_id',
            label: 'Location',
            type: 'select',
            optionsKey: 'location',
            dependsOn: ['district', 'block'],
            required: true,
            alsoSubmitOptionLabelAs: 'location',
            placeholder: '-- Select Location --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.TRIPURA.SHL.lookups!.locations(vals) as string
              );
              return normalizeOptions(data?.location ?? data);
            },
            onChangeAutoFill: async (id) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.TRIPURA.SHL.lookups!.luminary as (p: Record<string, any>) => string)({ id })
              );
              const rawInst = pickDetailValue(d, ['installation_date']);
              return {
                uid: pickDetailValue(d, ['uid']) || String(id),
                department: pickDetailValue(d, ['department']),
                project: pickDetailValue(d, ['project']),
                qty: pickDetailValue(d, ['qty']),
                luminary_no: pickDetailValue(d, ['luminiary_no', 'luminary_no']),
                panel_no: pickDetailValue(d, ['panel_no']),
                battery_no: pickDetailValue(d, ['battery_no']),
                installation_date: toInputDate(rawInst) || rawInst,
              };
            },
          },
          { name: 'mobile', label: 'Mobile', type: 'tel', required: false, placeholder: '10-digit mobile number' },
          { name: 'department', label: 'Department', type: 'text', required: false },
          { name: 'project', label: 'Project', type: 'text', required: false },
          { name: 'qty', label: 'Qty', type: 'number', required: false },
          { name: 'luminary_no', label: 'Luminary No', type: 'text', required: false },
          { name: 'panel_no', label: 'Panel No', type: 'text', required: false },
          { name: 'battery_no', label: 'Battery No', type: 'text', required: false },
          { name: 'installation_date', label: 'Installation Date', type: 'date', required: false },
        ],
      },
      {
        id: 'tr-shl-sec-2',
        title: 'Document, Complaint & SMS',
        pillLabel: 'Document & Complaint',
        description: 'Optional document upload (max 5 MB), complaint details and SMS preference',
        fields: [
          {
            name: 'complaint_document',
            label: 'Document',
            type: 'file',
            required: false,
            accept: '.jpg,.jpeg,.png,.webp,.pdf',
            helperText: 'Optional — JPG, JPEG, PNG, WEBP or PDF (Max 5 MB)',
            existingFileKeys: ['complaint_image', 'complaint_document'],
          },
          {
            name: 'send_sms',
            label: 'Send SMS',
            type: 'radio',
            required: false,
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the SHL issue...' },
        ],
      },
    ],
  },
  table: {
    title: 'View Tripura SHL Complaints',
    subtitle: 'Manage Tripura SHL complaints, vendor assignment, closure & approval status',
    cardTitle: 'Tripura SHL Complaints',
    searchPlaceholder: 'Search complaint ID, UID, district, block, location, luminary...',
    exportFileBase: 'Tripura_SHL_Complaints',
    exportTitle: 'Tripura SHL Complaints',
    kpis: LIVE_KPIS,
    tabs: [
      LIVE_TABS[0],
      {
        ...LIVE_TABS[1],
        columns: TRIPURA_CLOSED_COLUMNS,
      },
    ],
    filters: [
      { key: 'district', label: 'Districts', rowKey: 'district' },
      { key: 'block', label: 'Blocks', rowKey: 'block' },
    ],
    columns: [
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_at'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'complaint_by', header: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'tripura' },
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'location', header: 'Location', keys: ['location'] },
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
      title: 'Close Tripura SHL Complaint',
      submitLabel: 'Close Complaint',
      fields: [
        { name: 'resolved_by', label: 'Resolved By', type: 'text', required: true, placeholder: 'Technician / Engineer Name' },
        { name: 'resolver_email', label: 'Resolver Email', type: 'email', required: true, placeholder: 'resolver@example.com' },
        { name: 'resolver_contact', label: 'Resolver Phone', type: 'tel', required: true, placeholder: '10-digit mobile number' },
        {
          name: 'close_sms',
          label: 'Send Closure SMS',
          type: 'radio',
          required: false,
          defaultValue: 'No',
          options: [
            { value: 'Yes', label: 'Yes' },
            { value: 'No', label: 'No' },
          ],
        },
        { name: 'resolved', label: 'Resolution Details', type: 'textarea', required: true, placeholder: 'Enter resolution details...' },
        { name: 'resolved_document', label: 'Resolved Document', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.webp,.pdf' },
      ],
    },
    actionModal: {
      buttonLabel: 'Closer Status',
      title: 'Change Tripura SHL Closer Status',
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
    allowEdit: false,
    allowDelete: false,
    detailTitle: 'Tripura SHL Complaint Details',
    detailGroups: [
      {
        title: 'Location & Luminary',
        fields: [
          { label: 'UID', keys: ['uid'], type: 'monospace' },
          { label: 'District', keys: ['district'] },
          { label: 'Block', keys: ['block'] },
          { label: 'Location', keys: ['location'] },
          { label: 'Luminary No', keys: ['luminary_no', 'luminiary_no'], type: 'monospace' },
          { label: 'Contact No', keys: ['contact_no', 'mobile'], type: 'phone' },
        ],
      },
      {
        title: 'Complaint & Resolution',
        fields: [
          { label: 'Complaint By', keys: ['created_by_name', 'user.name', 'complaint_by'] },
          { label: 'Complaint', keys: ['complaint'] },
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
    title: 'Tripura SHL Complaint Dashboard',
    subtitle: 'Live Tripura SHL complaint counts and district / block / village breakdown from API',
    cardTitle: 'Tripura SHL Complaints Summary',
    breakdowns: [
      {
        key: 'district_shl',
        title: 'District Wise Tripura SHL Complaints',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_shl',
        title: 'Block Wise Tripura SHL Complaints',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
  },
};
