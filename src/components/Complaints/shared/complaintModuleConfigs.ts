import { COMPLAINT_APIS } from '../Complaint_APIS';
import type {
  ComplaintActionFieldConfig,
  ComplaintApiEndpoints,
  ComplaintColumnConfig,
  ComplaintDetailGroupConfig,
  ComplaintFilterConfig,
  ComplaintFormSectionConfig,
  ComplaintKpiConfig,
  ComplaintModuleConfig,
  ComplaintRecord,
  ComplaintTabConfig,
} from './complaintTypes';
import {
  KASHMIR_SWP_CONFIG,
  JAMMU_SWP_CONFIG,
  JAMMU_SHL_CONFIG,
  JAMMU_SRT_70MW_CONFIG,
  JAMMU_SSL_CONFIG,
} from './configs/kashmirJammuConfigs';
import {
  UP_KUSUM_B_CONFIG,
  UP_KUSUM_C_CONFIG,
  UP_ONGRID_CONFIG,
} from './configs/upLiveConfigs';
import {
  UP_OFFGRID_CONFIG,
  UP_POWER_PACK_CONFIG,
  UP_SSL_CONFIG,
  UP_RESCO_CONFIG,
  UP_SRLMSRT_CONFIG,
} from './configs/upOtherConfigs';
import {
  BIHAR_SRT_CONFIG,
  BIHAR_SSL_CONFIG,
} from './configs/biharOtherConfigs';
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
import {
  KARNATAKA_SWP_CONFIG,
  TRIPURA_SHL_CONFIG,
} from './configs/karnatakaTripuraConfigs';
import {
  HIMACHAL_SHL_CONFIG,
  HIMACHAL_SSL_CONFIG,
} from './configs/himachalConfigs';
import { JHARKHAND_SHL_CONFIG } from './configs/jharkhandConfig';
<<<<<<< HEAD
import { GOA_SRT_CONFIG } from './configs/goaConfig';
=======
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7

/* ───────── Shared Status Helpers ───────── */
const isResolved = (r: ComplaintRecord) => {
  const st = String(r.status ?? r.complaint_status ?? r.close_status ?? '').toLowerCase().trim();
  return st === '1' || st === '2' || st === 'resolved' || st === 'closed' || st === 'approved';
};

const isRejected = (r: ComplaintRecord) => {
  const st = String(r.status ?? r.complaint_status ?? '').toLowerCase().trim();
  return st === '2' || st === 'rejected';
};

const isAssigned = (r: ComplaintRecord) =>
  Boolean(r.assigned_to || r.assign_to || r.vendor_name || r.assigned_vendor || r.assigned_date);

const DEFAULT_KPIS: ComplaintKpiConfig[] = [
  {
    key: 'total',
    label: 'Total Complaints',
    tone: 'accent',
    icon: 'total',
    getValue: (s, rows) => s.total ?? rows.length,
    sub: (s, rows) => `Active records: ${s.total ?? rows.length}`,
  },
  {
    key: 'open',
    label: 'Open / Pending',
    tone: 'amber',
    icon: 'pending',
    getValue: (s, rows) => s.open ?? s.pending ?? rows.filter((r) => !isResolved(r)).length,
    sub: 'Awaiting resolution',
  },
  {
    key: 'assigned',
    label: 'Assigned',
    tone: 'cyan',
    icon: 'assigned',
    getValue: (s, rows) => s.assigned ?? rows.filter((r) => isAssigned(r) && !isResolved(r)).length,
    sub: 'Assigned to vendor / engineer',
  },
  {
    key: 'resolved',
    label: 'Resolved / Closed',
    tone: 'emerald',
    icon: 'resolved',
    getValue: (s, rows) => s.resolved ?? s.closed ?? rows.filter((r) => isResolved(r) && !isRejected(r)).length,
    sub: 'Completed & verified',
  },
  {
    key: 'rejected',
    label: 'Escalated / Rejected',
    tone: 'violet',
    icon: 'rejected',
    getValue: (s, rows) => s.rejected ?? rows.filter(isRejected).length,
    sub: 'Requires follow-up',
  },
];

const SOURCE_BADGE_MAP: ComplaintColumnConfig['badgeMap'] = {
  '0': { label: 'Self', tone: 'info' },
  self: { label: 'Self', tone: 'info' },
  '1': { label: 'Onsite', tone: 'accent' },
  onsite: { label: 'Onsite', tone: 'accent' },
};

const CLOSER_BADGE_MAP: ComplaintColumnConfig['badgeMap'] = {
  '0': { label: 'Pending', tone: 'warning' },
  pending: { label: 'Pending', tone: 'warning' },
  '1': { label: 'Approved', tone: 'success' },
  approved: { label: 'Approved', tone: 'success' },
  '2': { label: 'Rejected', tone: 'danger' },
  rejected: { label: 'Rejected', tone: 'danger' },
};

const DEFAULT_TABS: ComplaintTabConfig[] = [
  {
    key: 'open',
    label: 'Open',
    responseListKey: 'open',
    filter: (r) => String(r.status ?? r.complaint_status ?? '0') !== '1',
  },
  {
    key: 'closed',
    label: 'Closed',
    responseListKey: 'closed',
    filter: (r) => String(r.status ?? r.complaint_status ?? '0') === '1',
  },
];

const DEFAULT_FILTERS: ComplaintFilterConfig[] = [
  { key: 'district', label: 'Districts', rowKey: 'district' },
  { key: 'status', label: 'Statuses', rowKey: 'status' },
];

const DEFAULT_ACTION_FIELDS: ComplaintActionFieldConfig[] = [
  {
    name: 'status',
    label: 'Closer Approval Status',
    type: 'select',
    required: true,
    options: [
      { value: '1', label: 'Approved (1)' },
      { value: '2', label: 'Rejected (2)' },
      { value: '0', label: 'Pending (0)' },
    ],
  },
  {
    name: 'remarks',
    label: 'Approval / Resolution Remarks',
    type: 'textarea',
    placeholder: 'Enter resolution notes, site observations, or rejection reason...',
  },
];

type SchemePreset = 'swp' | 'shl' | 'ssl' | 'srt' | 'kusum' | 'grid';

function getPresetFormSections(preset: SchemePreset, stateLabel: string, categoryLabel: string): ComplaintFormSectionConfig[] {
  const locationSection: ComplaintFormSectionConfig = {
    id: 'sec-location',
    title: 'State & Location Details',
    pillLabel: 'State & Location',
    description: `Select location hierarchy to load ${categoryLabel.toLowerCase()} site / beneficiary records`,
    fields: [
      { name: 'state', label: 'State', type: 'readonly', defaultValue: stateLabel, required: true },
      { name: 'district', label: 'District', type: 'select', optionsKey: 'districts', required: true },
      ...(preset === 'ssl' || preset === 'grid'
        ? [
            { name: 'block', label: 'Block', type: 'select' as const, optionsKey: 'blocks', dependsOn: ['district'] },
            { name: 'panchayat', label: 'Panchayat / Ward', type: 'select' as const, optionsKey: 'panchayats', dependsOn: ['block'] },
          ]
        : [
            { name: 'village', label: 'Village / Location', type: 'select' as const, optionsKey: 'villages', dependsOn: ['district'] },
          ]),
    ],
  };

  const partySection: ComplaintFormSectionConfig =
    preset === 'srt'
      ? {
          id: 'sec-site',
          title: 'Site & Contact Details',
          pillLabel: 'Site & Contact',
          description: 'Select site and verify contact details',
          fields: [
            { name: 'site_name', label: 'Site Name', type: 'select', optionsKey: 'sites', dependsOn: ['district'], required: true },
            { name: 'site_code', label: 'Site Code / UID', type: 'text' },
            { name: 'ca_no', label: 'CA Number', type: 'text' },
            { name: 'contact_person', label: 'Contact Person', type: 'text', required: true },
            { name: 'contact_number', label: 'Contact Number', type: 'tel', required: true },
            { name: 'sanction_load', label: 'Sanction Load (kW)', type: 'text' },
          ],
        }
      : {
          id: 'sec-beneficiary',
          title: 'Beneficiary & Contact Details',
          pillLabel: 'Beneficiary',
          description: 'Select or enter beneficiary / farmer details',
          fields: [
            { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
            { name: 'father_name', label: 'Father / Guardian Name', type: 'text' },
            { name: 'contact_number', label: 'Contact Number', type: 'tel', required: true },
            ...(preset === 'kusum'
              ? [
                  { name: 'application_no', label: 'Application No.', type: 'text' as const, required: true },
                  { name: 'saral_id', label: 'Saral ID', type: 'text' as const },
                ]
              : []),
            ...(preset === 'ssl'
              ? [
                  { name: 'pole_no', label: 'Pole Number', type: 'text' as const },
                  { name: 'luminary_no', label: 'Luminary Serial No.', type: 'text' as const },
                ]
              : []),
            { name: 'address', label: 'Address / Landmark', type: 'text' },
          ],
        };

  const equipmentSection: ComplaintFormSectionConfig =
    preset === 'swp' || preset === 'kusum'
      ? {
          id: 'sec-equipment',
          title: 'Pump & System Specifications',
          pillLabel: 'Equipment',
          description: 'System capacity, pump & controller serial details',
          fields: [
            { name: 'pump_capacity', label: 'Pump Capacity (HP)', type: 'text' },
            { name: 'pump_type', label: 'Pump Type (AC/DC)', type: 'text' },
            { name: 'pump_make', label: 'Pump Make', type: 'text' },
            { name: 'controller_no', label: 'Controller Serial No.', type: 'text' },
            { name: 'motor_no', label: 'Motor Serial No.', type: 'text' },
            { name: 'inst_date', label: 'Installation Date', type: 'date' },
          ],
        }
      : preset === 'srt' || preset === 'grid'
      ? {
          id: 'sec-equipment',
          title: 'Plant & Equipment Specifications',
          pillLabel: 'Equipment',
          description: 'Inverter, meter, and solar module serial details',
          fields: [
            { name: 'inverter_no', label: 'Inverter Serial No.', type: 'text' },
            { name: 'solarmeter_no', label: 'Solar Meter No.', type: 'text' },
            { name: 'nm_sm_no', label: 'Net / Smart Meter No.', type: 'text' },
            { name: 'loger_no', label: 'Datalogger No.', type: 'text' },
            { name: 'panel_no', label: 'Panel Serial No(s).', type: 'text' },
            { name: 'inst_date', label: 'Installation Date', type: 'date' },
          ],
        }
      : {
          id: 'sec-equipment',
          title: 'Hardware & Luminary Details',
          pillLabel: 'Equipment',
          description: 'Battery, panel, and controller serial numbers',
          fields: [
            { name: 'battery_no', label: 'Battery Serial No.', type: 'text' },
            { name: 'panel_no', label: 'Panel Serial No.', type: 'text' },
            { name: 'controller_no', label: 'Driver / Controller No.', type: 'text' },
            { name: 'inst_date', label: 'Installation Date', type: 'date' },
          ],
        };

  const complaintSection: ComplaintFormSectionConfig = {
    id: 'sec-complaint',
    title: 'Complaint Details, Attachment & Remarks',
    pillLabel: 'Complaint & File',
    description: 'Describe the fault/issue, attach proof image or PDF (max 5 MB), and add remarks',
    fields: [
      { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true },
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        defaultValue: 'Normal',
        options: ['Normal', 'High', 'Urgent'],
      },
      { name: 'vendor_id', label: 'Assign Vendor', type: 'select', optionsKey: 'vendors' },
      { name: 'complaint', label: 'Complaint Description', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the reported issue in detail...' },
      { name: 'remarks', label: 'Remarks', type: 'text', colSpan: 'full', placeholder: 'Optional internal notes' },
      {
        name: 'document',
        label: 'Complaint Attachment / Site Photo',
        type: 'file',
        required: false,
        accept: '.pdf,.jpg,.jpeg,.png',
        helperText: 'PDF, JPG, JPEG or PNG (Max 5 MB)',
      },
    ],
  };

  return [locationSection, partySection, equipmentSection, complaintSection];
}

function getPresetColumns(preset: SchemePreset, stateLabel: string): ComplaintColumnConfig[] {
  if (preset === 'ssl') {
    return [
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      {
        key: 'raised_by',
        header: 'Raised BY',
        kind: 'badge',
        keys: ['complaint_raised_by', 'raised_complaint', 'raised_by', 'raisedBy', 'complaint_source', 'source'],
        badgeMap: SOURCE_BADGE_MAP,
      },
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by', 'raisedBy'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint_issue', header: 'Complaint Issue', keys: ['complaint_issue', 'issue'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'complaint_source', header: 'Complaint Source', kind: 'badge', keys: ['complaint_source', 'source'], badgeMap: SOURCE_BADGE_MAP },
<<<<<<< HEAD
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'type', header: 'Type', keys: ['type', 'project_type'] },
=======
<<<<<<< HEAD
      { key: 'state', header: 'State', keys: ['state'] },
      { key: 'type', header: 'Type', keys: ['type', 'project_type'] },
=======
      { key: 'state', header: 'State', keys: ['state'], fallback: stateLabel.toLowerCase() },
      { key: 'type', header: 'Type', keys: ['type', 'project_type'], fallback: 'SSL' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'panchayat', header: 'Panchayat', keys: ['panchayat'] },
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
      { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file', 'file1'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile', 'resolver_phone'] },
      { key: 'r_file', header: 'Resolved Image', kind: 'image', keys: ['r_file', 'resolved_image'] },
      { key: 'r_file2', header: 'Resolved Document', kind: 'image', keys: ['r_file2', 'resolved_document'] },
      { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'resolved_remark', 'close_remarks'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'closer_approved', header: 'Closer Aproved', kind: 'badge', keys: ['closer_approved', 'close_status', 'status'], badgeMap: CLOSER_BADGE_MAP },
    ];
  }

  const baseHead: ComplaintColumnConfig[] = [
    { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'unique_id', 'id'] },
    { key: 'complaint_date', header: 'Complaint Date', kind: 'date', keys: ['complaint_date', 'created_date', 'created_at'] },
<<<<<<< HEAD
    { key: 'state', header: 'State', keys: ['state'] },
=======
<<<<<<< HEAD
    { key: 'state', header: 'State', keys: ['state'] },
=======
    { key: 'state', header: 'State', keys: ['state'], fallback: stateLabel.toUpperCase() },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
    { key: 'district', header: 'District', kind: 'strong', keys: ['district', 'f_district'] },
  ];

  const midCols: ComplaintColumnConfig[] =
    preset === 'srt' || preset === 'grid'
      ? [
          { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name', 'beneficiary_name'], subKey: 'ca_no', subPrefix: 'CA:' },
          { key: 'contact_person', header: 'Contact Person', keys: ['contact_person', 'beneficiary_name'] },
          { key: 'contact_number', header: 'Contact Number', kind: 'monospace', keys: ['contact_number', 'contact_no'] },
          { key: 'inverter_no', header: 'Inverter No.', kind: 'monospace', keys: ['inverter_no', 'Inverter_no'] },
          { key: 'solarmeter_no', header: 'Solar Meter No.', kind: 'monospace', keys: ['solarmeter_no'] },
          { key: 'panel_no', header: 'Panel No.', kind: 'serialChips', keys: ['panel_no'] },
        ]
      : [
          { key: 'village', header: 'Village', keys: ['village', 'f_village'] },
          { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name', 'farmer_name', 'f_name'] },
          { key: 'contact_number', header: 'Contact Number', kind: 'monospace', keys: ['contact_number', 'contact_no', 'f_mobile'] },
          ...(preset === 'kusum'
            ? [
                { key: 'application_no', header: 'Application No.', kind: 'monospace' as const, keys: ['application_no', 'app_no'] },
                { key: 'saral_id', header: 'Saral ID', kind: 'monospace' as const, keys: ['saral_id'] },
              ]
            : []),
          { key: 'controller_no', header: 'Controller / Serial No.', kind: 'monospace', keys: ['controller_no', 'battery_no', 'panel_no'] },
        ];

  const tailCols: ComplaintColumnConfig[] = [
    { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint', 'issue', 'remarks'] },
    { key: 'document', header: 'Attachment', kind: 'image', keys: ['document', 'file', 'file1', 'system_image'] },
    { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
    { key: 'status', header: 'Closer Aproved', kind: 'badge', keys: ['closer_approved', 'close_status', 'status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
  ];

  return [...baseHead, ...midCols, ...tailCols];
}

function getPresetDetailGroups(): ComplaintDetailGroupConfig[] {
  return [
    {
      title: 'Site & Beneficiary Details',
      fields: [
        { label: 'State', key: 'state' },
        { label: 'District', keys: ['district', 'f_district'] },
        { label: 'Block / Village', keys: ['village', 'block', 'panchayat'] },
        { label: 'Site / Beneficiary', keys: ['site_name', 'beneficiary_name', 'farmer_name'] },
        { label: 'Contact Person', keys: ['contact_person', 'father_name'] },
        { label: 'Contact Number', keys: ['contact_number', 'contact_no', 'f_mobile'], type: 'phone' },
      ],
    },
    {
      title: 'Ticket & Assignment Info',
      fields: [
        { label: 'Complaint ID', keys: ['complaint_id', 'unique_id', 'id'], type: 'monospace' },
        { label: 'Complaint Date', keys: ['complaint_date', 'created_date', 'created_at'] },
        { label: 'Assigned Vendor', keys: ['vendor_name', 'assigned_vendor', 'assigned_to'] },
        { label: 'Assigned Date', keys: ['assigned_date', 'assign_date'] },
        { label: 'Complaint', keys: ['complaint', 'issue'] },
        { label: 'Remarks', keys: ['remarks', 'verify_remarks', 'close_remarks'] },
      ],
    },
  ];
}

interface ModuleSeed {
  id: string;
  state: string;
  stateLabel: string;
  category: string;
  categoryLabel: string;
  preset: SchemePreset;
  routes: {
    dashboard: string;
    add: string;
    view: string;
    viewAll?: string;
  };
  api?: ComplaintApiEndpoints;
}

function createModuleConfig(seed: ModuleSeed): ComplaintModuleConfig {
  const { id, state, stateLabel, category, categoryLabel, preset, routes, api = {} } = seed;
  const exportBase = `${stateLabel.replace(/\s+/g, '_')}_${categoryLabel.replace(/\s+/g, '_')}`;

  return {
    id,
    state,
    stateLabel,
    category,
    categoryLabel,
    routes,
    api,
    breadcrumbsBase: [
      { label: 'ERP Dashboard', href: '/' },
      { label: 'Complaints', href: '/complaint-dashboard' },
      { label: stateLabel },
      { label: categoryLabel, href: routes.dashboard },
    ],
    form: {
      title: `Add ${stateLabel} ${categoryLabel}`,
      editTitle: `Edit ${stateLabel} ${categoryLabel}`,
      subtitle: 'The field labels marked with * are required input fields.',
      cardSubtitle: 'The field labels marked with * are required input fields.',
      submitLabel: `Submit ${categoryLabel} →`,
      editSubmitLabel: `Update ${categoryLabel}`,
      sections: getPresetFormSections(preset, stateLabel, categoryLabel),
    },
    table: {
      title: `View ${stateLabel} ${categoryLabel}`,
      subtitle: `Review ${stateLabel} ${categoryLabel.toLowerCase()} tickets, inspect attachments, and manage resolution status`,
      cardTitle: `${stateLabel} ${categoryLabel} Register`,
      viewAllTitle: `All ${stateLabel} ${categoryLabel}`,
      viewAllSubtitle: `Complete ${stateLabel} ${categoryLabel.toLowerCase()} master view across all districts`,
      searchPlaceholder: 'Search complaint ID, district, name, serials...',
      exportFileBase: exportBase,
      exportTitle: `${stateLabel} ${categoryLabel}`,
      kpis: DEFAULT_KPIS,
      tabs: DEFAULT_TABS,
      filters: DEFAULT_FILTERS,
      columns: getPresetColumns(preset, stateLabel),
      detailTitle: `${stateLabel} ${categoryLabel} Details`,
      detailGroups: getPresetDetailGroups(),
      photoFields: [
        { key: 'document', keys: ['document', 'file', 'file1', 'system_image'], label: 'Complaint Photo / Document' },
        { key: 'r_file', keys: ['r_file', 'r_file1', 'resolved_image'], label: 'Resolved Image' },
        { key: 'r_file2', keys: ['r_file2', 'resolved_document'], label: 'Resolved Document' },
      ],
      inlineAssign: {
        enabled: true,
        includeSelf: true,
        includeOnsite: true,
        payloadStatusKey: 'status',
      },
      actionModal: {
        buttonLabel: 'Closer Status',
        title: `Update ${categoryLabel} Closer Status`,
        submitLabel: 'Submit Status',
        fields: DEFAULT_ACTION_FIELDS,
      },
      allowEdit: true,
      allowDelete: true,
    },
    dashboard: {
      title: `${stateLabel} ${categoryLabel} Dashboard`,
      subtitle: `Live overview of open, assigned, and resolved ${categoryLabel.toLowerCase()} tickets in ${stateLabel}`,
      eyebrow: `${stateLabel} • ${categoryLabel}`,
    },
  };
}

export const COMPLAINT_MODULES = {
  /* ─── KASHMIR ─── */
  'kashmir.swp': KASHMIR_SWP_CONFIG,

  /* ─── JAMMU ─── */
  'jammu.swp': JAMMU_SWP_CONFIG,
  'jammu.shl': JAMMU_SHL_CONFIG,
  'jammu.srt_70mw': JAMMU_SRT_70MW_CONFIG,
  'jammu.ssl': JAMMU_SSL_CONFIG,

  /* ─── UTTAR PRADESH ─── */
  'up.kusum_b': UP_KUSUM_B_CONFIG,
  'up.kusum_c': UP_KUSUM_C_CONFIG,
  'up.ongrid': UP_ONGRID_CONFIG,
  'up.offgrid': UP_OFFGRID_CONFIG,
  'up.power_pack': UP_POWER_PACK_CONFIG,
  'up.ssl': UP_SSL_CONFIG,
  'up.resco': UP_RESCO_CONFIG,
  'up.srlmsrt': UP_SRLMSRT_CONFIG,

  /* ─── BIHAR ─── */
  'bihar.srt': BIHAR_SRT_CONFIG,
  'bihar.ssl': BIHAR_SSL_CONFIG,

  /* ─── KARNATAKA ─── */
<<<<<<< HEAD
  'karnataka.swp': KARNATAKA_SWP_CONFIG,
=======
<<<<<<< HEAD
  'karnataka.swp': KARNATAKA_SWP_CONFIG,

  /* ─── HIMACHAL ─── */
  'himachal.shl': HIMACHAL_SHL_CONFIG,
  'himachal.ssl': HIMACHAL_SSL_CONFIG,

  /* ─── JHARKHAND ─── */
  'jharkhand.shl': JHARKHAND_SHL_CONFIG,

  /* ─── TRIPURA ─── */
  'tripura.shl': TRIPURA_SHL_CONFIG,
<<<<<<< HEAD

  /* ─── GOA ─── */
  'goa.srt': GOA_SRT_CONFIG,
=======
=======
  'karnataka.swp': createModuleConfig({
    id: 'karnataka.swp',
    state: 'karnataka',
    stateLabel: 'Karnataka',
    category: 'swp',
    categoryLabel: 'SWP Complaint',
    preset: 'swp',
    routes: {
      dashboard: '/swp-complaint-dashboard/karnataka',
      add: '/karnataka-swp-complaint',
      view: '/view-karnataka-swp-complaint',
    },
    api: COMPLAINT_APIS.KARNATAKA.SWP,
  }),
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  /* ─── HIMACHAL ─── */
  'himachal.shl': HIMACHAL_SHL_CONFIG,
  'himachal.ssl': HIMACHAL_SSL_CONFIG,

  /* ─── JHARKHAND ─── */
  'jharkhand.shl': JHARKHAND_SHL_CONFIG,

  /* ─── TRIPURA ─── */
<<<<<<< HEAD
  'tripura.shl': TRIPURA_SHL_CONFIG,
=======
  'tripura.shl': createModuleConfig({
    id: 'tripura.shl',
    state: 'tripura',
    stateLabel: 'Tripura',
    category: 'shl',
    categoryLabel: 'SHL Complaint',
    preset: 'shl',
    routes: {
      dashboard: '/shl-complaint-dashboard/tripura',
      add: '/tripura-shl-complaint',
      view: '/view-tripura-shl-complaint',
    },
    api: COMPLAINT_APIS.TRIPURA.SHL,
  }),
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> 240ad63992632e529071a8616119fadf9765efd7
} as const satisfies Record<string, ComplaintModuleConfig>;

export type ComplaintModuleId = keyof typeof COMPLAINT_MODULES;

export const ALL_COMPLAINT_MODULES: ComplaintModuleConfig[] = Object.values(COMPLAINT_MODULES);
