import { COMPLAINT_APIS } from '../../Complaint_APIS';
<<<<<<< HEAD
import {
  complaintPortalService,
  normalizeOptions,
  toInputDate,
} from '../complaintPortalService';
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
import type { ComplaintModuleConfig } from '../complaintTypes';
import {
  buildSslColumns,
  CLOSER_BADGE_MAP,
  CLOSE_STATUS_MODAL,
<<<<<<< HEAD
  CLOSURE_FIELDS_OFFGRID,
  CLOSURE_FIELDS_POWERPACK,
  CLOSURE_FIELDS_RESCO,
  CLOSURE_FIELDS_SRLM,
  CLOSURE_FIELDS_UP_SSL,
  LIVE_KPIS,
  LIVE_TABS,
  pickDetailValue,
  SOURCE_BADGE_MAP,
  SSL_CLOSE_STATUS_MODAL,
=======
  CLOSURE_FIELDS_OPTIONAL_FILES,
  LIVE_KPIS,
  LIVE_TABS,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  SSL_COMPLAINT_ISSUES,
  SSL_SOURCE_OPTIONS,
} from './sharedHelpers';

/* ═══════════════════════════════════════════════════════════════════════════
 * UP OFFGRID
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_OFFGRID_CONFIG: ComplaintModuleConfig = {
  id: 'up.offgrid',
  state: 'up',
  stateLabel: 'UP',
  category: 'offgrid',
  categoryLabel: 'Offgrid Complaint',
  routes: {
    dashboard: '/offgrid-complaint-dashboard/up',
    add: '/up-offgrid-complaint',
    view: '/view-up-offgrid-complaint',
  },
  api: COMPLAINT_APIS.UP.OFFGRID,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Offgrid Complaint', href: '/offgrid-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP Off Grid Complaint',
    editTitle: 'Edit UP Off Grid Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit OffGrid Complaint →',
    editSubmitLabel: 'Update OffGrid Complaint',
    sections: [
      {
        id: 'offgrid-sec-1',
        title: 'Complaint Date & Beneficiary Info',
        pillLabel: 'Date & Beneficiary',
<<<<<<< HEAD
        description: 'Select complaint date, district and beneficiary to auto-fill plant & WO details',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true, hydrateKeys: ['complaint_date', 'created_date'] },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'ogid',
            label: 'Select Beneficiary (Auto-Fill)',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district'],
            required: false,
            alsoSubmitOptionLabelAs: 'beneficiary_name',
            hydrateKeys: ['ogid', 'beneficiary_id'],
            placeholder: '-- Select Beneficiary --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.OFFGRID.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (id) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.OFFGRID.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({ id })
              );
              const rawWoDate = pickDetailValue(d, ['wo_date', 'work_order_date']);
              return {
                ogid: id,
                beneficiary_name: pickDetailValue(d, ['beneficiary_name', 'name']),
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                plant_capacity: pickDetailValue(d, ['plant_capacity', 'capacity']),
                wo_no: pickDetailValue(d, ['wo_no', 'work_order_no']),
                wo_date: toInputDate(rawWoDate) || rawWoDate,
                firm_name: pickDetailValue(d, ['firm_name', 'contractor_name']),
                contractor_name: pickDetailValue(d, ['contractor_name', 'firm_name']),
                contractor_number: pickDetailValue(d, ['contractor_number', 'contractor_no']),
              };
            },
          },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'CONTACT NO.', type: 'tel', required: true, hydrateKeys: ['contact_no', 'contact_number'] },
=======
        description: 'Select complaint date, district and enter beneficiary contact details',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'CONTACT NO.', type: 'tel', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'offgrid-sec-2',
        title: 'Plant & Work Order Details',
        pillLabel: 'Plant & WO',
        description: 'Plant capacity, work order and contractor information',
        fields: [
<<<<<<< HEAD
          { name: 'plant_capacity', label: 'PLANT CAPACITY', type: 'number', required: false },
          { name: 'wo_no', label: 'WORK ORDER NO.', type: 'text' },
          { name: 'wo_date', label: 'WORK ORDER DATE.', type: 'date' },
          { name: 'contractor_name', label: 'CONTRACTOR NAME', type: 'text', hydrateKeys: ['contractor_name', 'firm_name'] },
          { name: 'contractor_number', label: 'CONTRACTOR NUMBER', type: 'tel', hydrateKeys: ['contractor_number', 'contractor_no'] },
=======
          { name: 'plant_capacity', label: 'PLANT CAPACITY', type: 'text', required: true },
          { name: 'wo_no', label: 'WORK ORDER NO.', type: 'text' },
          { name: 'wo_date', label: 'WORK ORDER DATE.', type: 'date' },
          { name: 'contractor_name', label: 'CONTRACTOR NAME', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'offgrid-sec-3',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
<<<<<<< HEAD
        description: 'Attach proof file (JPG, JPEG, PNG or PDF up to 5 MB), describe complaint, and select Send SMS',
=======
        description: 'Attach proof file, enter complaint description, and select Send SMS',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: true,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the OffGrid complaint...' },
<<<<<<< HEAD
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            existingFileKeys: ['file', 'file_url', 'document'],
          },
=======
          { name: 'file', label: 'Upload File', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
  },
  table: {
    title: 'View Up OFF Grid Complaints',
    subtitle: 'Manage UP OffGrid complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP OffGrid Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, district, WO no...',
    exportFileBase: 'UP_OffGrid_Complaints',
    exportTitle: 'UP OffGrid Complaints',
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
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
      { key: 'contact_no', header: 'Contact Number', kind: 'monospace', keys: ['contact_no', 'contact_number'] },
      { key: 'plant_capacity', header: 'Plant Capacity', keys: ['plant_capacity'] },
      { key: 'wo_no', header: 'Work Order No.', kind: 'monospace', keys: ['wo_no'] },
      { key: 'wo_date', header: 'Work Order Date', keys: ['wo_date'] },
<<<<<<< HEAD
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name', 'firm_name'] },
      { key: 'contractor_number', header: 'Contractor Number', kind: 'monospace', keys: ['contractor_number'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document'] },
=======
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name'] },
      { key: 'contractor_number', header: 'Contractor Number', kind: 'monospace', keys: ['contractor_number'] },
      { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
<<<<<<< HEAD
      { key: 'r_file', header: 'Resolver Document 1', kind: 'image', keys: ['r_file_url', 'r_file', 'resolved_document'] },
      { key: 'r_file2', header: 'Resolver Document 2', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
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
=======
      { key: 'r_file', header: 'Resolver Document', kind: 'image', keys: ['r_file', 'resolved_document'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close OffGrid Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
      fields: CLOSURE_FIELDS_OFFGRID,
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP OffGrid Complaint Details',
    detailGroups: [
      {
        title: 'Beneficiary & Plant',
        fields: [
          { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
          { label: 'Contact Number', keys: ['contact_no', 'contact_number'], type: 'phone' },
          { label: 'District', keys: ['district'] },
          { label: 'Plant Capacity', keys: ['plant_capacity'] },
          { label: 'Work Order No. / Date', keys: ['wo_no', 'wo_date'] },
        ],
      },
      {
        title: 'Resolution Info',
        fields: [
<<<<<<< HEAD
          { label: 'Contractor Name', keys: ['contractor_name', 'firm_name'] },
=======
          { label: 'Contractor Name', keys: ['contractor_name'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { label: 'Complaint', keys: ['complaint'] },
          { label: 'Resolved By', keys: ['resolved_by'] },
          { label: 'Closed Date', keys: ['closed_date', 'manual_close_date'] },
          { label: 'Resolver Remark', keys: ['remarks'] },
        ],
      },
    ],
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_document'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolver Document 2' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolver Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP OffGrid Complaint Dashboard',
    subtitle: 'Overview of open and resolved UP OffGrid complaints',
<<<<<<< HEAD
    breakdowns: [
      {
        key: 'district_ongrid',
        title: 'District-wise UP OffGrid Breakdown',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total_complaint', 'total', 'count'],
      },
    ],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP POWER PACK
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_POWER_PACK_CONFIG: ComplaintModuleConfig = {
  id: 'up.power_pack',
  state: 'up',
  stateLabel: 'UP',
  category: 'power_pack',
  categoryLabel: 'Power Pack Complaint',
  routes: {
    dashboard: '/power-pack-complaint-dashboard/up',
    add: '/up-power-pack-complaint',
    view: '/view-up-power-pack-complaint',
  },
  api: COMPLAINT_APIS.UP.POWER_PACK,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Power Pack Complaint', href: '/power-pack-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP Power Pack Complaints',
    editTitle: 'Edit UP Power Pack Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit Power Pack Complaint →',
    editSubmitLabel: 'Update Power Pack Complaint',
    sections: [
      {
        id: 'pp-sec-1',
<<<<<<< HEAD
        title: 'Complaint Date & Location Lookup',
        pillLabel: 'Date & Location',
        description: 'Select District, Block, Village and Beneficiary to auto-fill Power Pack details',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true, hydrateKeys: ['complaint_date', 'created_date'] },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'block',
            label: 'Block',
            type: 'select',
            optionsKey: 'block',
            dependsOn: ['district'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.POWER_PACK.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'village',
            label: 'Village',
            type: 'select',
            optionsKey: 'village',
            dependsOn: ['district', 'block'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.POWER_PACK.lookups!.villages(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'ppid',
            label: 'Beneficiary Name',
            type: 'select',
            optionsKey: 'beneficiary_name',
            dependsOn: ['district', 'block', 'village'],
            required: true,
            alsoSubmitOptionLabelAs: 'beneficiary_name',
            hydrateKeys: ['ppid', 'pp_id', 'beneficiary_id'],
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.POWER_PACK.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (id, _vals, opts) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.POWER_PACK.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({ id })
              );
              const rawInstDate = pickDetailValue(d, ['installation_date', 'install_date']);
              return {
                ppid: id,
                beneficiary_name:
                  pickDetailValue(d, ['beneficiary_name', 'beneficiary', 'name']) ||
                  opts.find((o) => o.value === id)?.label ||
                  '',
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                gender: pickDetailValue(d, ['gender']),
                beneficiary_address: pickDetailValue(d, ['beneficiary_address', 'address']),
                latitude: pickDetailValue(d, ['latitude']),
                longitude: pickDetailValue(d, ['longitude']),
                uid: pickDetailValue(d, ['uid', 'uid_no']),
                empanelled_agencies: pickDetailValue(d, ['empanelled_agencies', 'empanelled_agency']),
                installation_status: pickDetailValue(d, ['installation_status', 'installation']),
                installation_date: toInputDate(rawInstDate) || rawInstDate,
                contractor_name: pickDetailValue(d, ['contractor_name', 'firm_name']),
              };
            },
          },
=======
        title: 'Complaint Date & Location',
        pillLabel: 'Date & Location',
        description: 'Select Complaint Date, District, Block and Village',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'block', label: 'Block', type: 'text', required: true },
          { name: 'village', label: 'Village', type: 'text', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'pp-sec-2',
        title: 'Beneficiary & GPS Details',
        pillLabel: 'Beneficiary',
<<<<<<< HEAD
        description: 'Gender, Contact No, Address, Latitude, Longitude & UID No.',
        fields: [
          { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true, hydrateKeys: ['contact_no', 'contact_number'] },
          { name: 'beneficiary_address', label: 'Address', type: 'text', hydrateKeys: ['beneficiary_address', 'address'] },
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitude', label: 'Longitude', type: 'text' },
          { name: 'uid', label: 'UID No.', type: 'text', hydrateKeys: ['uid', 'uid_no'] },
=======
        description: 'Beneficiary Name, Gender, Contact No, Address, Latitude, Longitude & UID No.',
        fields: [
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true },
          { name: 'address', label: 'Address', type: 'text' },
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitude', label: 'Longitude', type: 'text' },
          { name: 'uid', label: 'UID No.', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'pp-sec-3',
        title: 'Agency & Installation Details',
        pillLabel: 'Installation',
        description: 'Empanelled Agencies, Installation Status, Installation Date and Contractor Name',
        fields: [
<<<<<<< HEAD
          { name: 'empanelled_agencies', label: 'Empanelled Agencies', type: 'text', hydrateKeys: ['empanelled_agencies', 'empanelled_agency'] },
          { name: 'installation_status', label: 'Installation Status', type: 'text', hydrateKeys: ['installation_status', 'installation'] },
=======
          { name: 'empanelled_agency', label: 'Empanelled Agencies', type: 'text' },
          { name: 'installation', label: 'Installation Status', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'installation_date', label: 'Installation Date', type: 'date' },
          { name: 'contractor_name', label: 'CONTRACTOR NAME', type: 'text' },
        ],
      },
      {
        id: 'pp-sec-4',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
<<<<<<< HEAD
        description: 'Attach proof file (JPG, JPEG, PNG or PDF up to 5 MB), enter complaint details, and choose SMS',
=======
        description: 'Attach proof file, enter complaint details, and choose SMS option',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: true,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Power Pack complaint...' },
<<<<<<< HEAD
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            existingFileKeys: ['file', 'file_url', 'document'],
          },
=======
          { name: 'file', label: 'Upload File', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
  },
  table: {
    title: 'View Up Power Pack Complaints',
    subtitle: 'Manage UP Power Pack complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP Power Pack Complaints',
    searchPlaceholder: 'Search complaint ID, beneficiary, UID, district, block, village...',
    exportFileBase: 'UP_PowerPack_Complaints',
    exportTitle: 'UP Power Pack Complaints',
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
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'village', header: 'Village', keys: ['village'] },
      { key: 'beneficiary_name', header: 'Beneficiary Name', kind: 'strong', keys: ['beneficiary_name'] },
<<<<<<< HEAD
      { key: 'beneficiary_address', header: 'Address', keys: ['beneficiary_address', 'address'] },
      { key: 'gender', header: 'Gender', keys: ['gender'] },
      { key: 'contact_no', header: 'Contact Number', kind: 'monospace', keys: ['contact_no', 'contact_number'] },
      { key: 'uid', header: 'Uid', kind: 'monospace', keys: ['uid', 'uid_no'] },
      { key: 'empanelled_agencies', header: 'Empanelled Agency', keys: ['empanelled_agencies', 'empanelled_agency'] },
      { key: 'longitude', header: 'Longitude', kind: 'gps', keys: ['longitude'], latKey: 'latitude', lngKey: 'longitude' },
      { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
      { key: 'installation_status', header: 'Installation', keys: ['installation_status', 'installation'] },
      { key: 'installation_date', header: 'Installation Date', keys: ['installation_date'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document'] },
=======
      { key: 'address', header: 'Address', keys: ['address'] },
      { key: 'gender', header: 'Gender', keys: ['gender'] },
      { key: 'contact_no', header: 'Contact Number', kind: 'monospace', keys: ['contact_no', 'contact_number'] },
      { key: 'uid', header: 'Uid', kind: 'monospace', keys: ['uid', 'uid_no'] },
      { key: 'empanelled_agency', header: 'Empanelled Agency', keys: ['empanelled_agency', 'empanelled_agencies'] },
      { key: 'longitude', header: 'Longitude', kind: 'gps', keys: ['longitude'], latKey: 'latitude', lngKey: 'longitude' },
      { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
      { key: 'installation', header: 'Installation', keys: ['installation', 'installation_status'] },
      { key: 'installation_date', header: 'Installation Date', keys: ['installation_date'] },
      { key: 'contractor_name', header: 'Contractor Name', keys: ['contractor_name'] },
      { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
<<<<<<< HEAD
      { key: 'r_file', header: 'Resolved File', kind: 'image', keys: ['r_file_url', 'r_file'] },
      { key: 'r_file1', header: 'Resolved Document', kind: 'image', keys: ['r_file1_url', 'r_file1', 'r_file2', 'resolved_document'] },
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
=======
      { key: 'r_file', header: 'Resolved File', kind: 'image', keys: ['r_file'] },
      { key: 'r_file2', header: 'Document', kind: 'image', keys: ['r_file2', 'resolved_document'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close Power Pack Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
      fields: CLOSURE_FIELDS_POWERPACK,
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP Power Pack Complaint Details',
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file'], label: 'Resolved File (r_file)' },
      { key: 'r_file1', keys: ['r_file1_url', 'r_file1', 'r_file2', 'resolved_document'], label: 'Resolved Document (r_file1)' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Complaint Document' },
      { key: 'r_file', keys: ['r_file'], label: 'Resolved File' },
      { key: 'r_file2', keys: ['r_file2'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP Power Pack Complaint Dashboard',
    subtitle: 'Overview of open and resolved UP Power Pack complaints',
<<<<<<< HEAD
    breakdowns: [
      {
        key: 'district_pp',
        title: 'District-wise UP Power Pack Breakdown',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total_complaint', 'total', 'count'],
      },
    ],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP SSL (VIEW + VIEW ALL)
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_SSL_CONFIG: ComplaintModuleConfig = {
  id: 'up.ssl',
  state: 'up',
  stateLabel: 'UP',
  category: 'ssl',
  categoryLabel: 'SSL Complaint',
  routes: {
    dashboard: '/ssl-complaint-dashboard/up',
    add: '/up-ssl-complaint',
    view: '/view-up-ssl-complaint',
    viewAll: '/view-all-up-ssl-complaint',
  },
  api: COMPLAINT_APIS.UP.SSL,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'SSL Complaint', href: '/ssl-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP SSL Complaint',
    editTitle: 'Edit UP SSL Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit UP SSL Complaint →',
    editSubmitLabel: 'Update UP SSL Complaint',
    sections: [
      {
        id: 'upssl-sec-1',
<<<<<<< HEAD
        title: 'Type & Location Lookup',
        pillLabel: 'Type & Location',
        description: 'Select SSL Type (12W/18W), District, Block, Panchayat and Beneficiary to auto-fill pole & hardware details',
        fields: [
          {
            name: 'ssl_type',
            label: 'SSL Type',
            type: 'select',
            optionsKey: 'ssl_types',
            hydrateKeys: ['ssl_type', 'type'],
            required: true,
            options: [
              { value: 'upssl12w', label: 'UPSSL 12W' },
              { value: 'upssl18w', label: 'UPSSL 18W' },
            ],
          },
          {
            name: 'district',
            label: 'District',
            type: 'select',
            dependsOn: ['ssl_type'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SSL.lookups!.districts(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'block',
            label: 'Block',
            type: 'select',
            dependsOn: ['ssl_type', 'district'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SSL.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'panchyat',
            label: 'Panchayat',
            type: 'select',
            dependsOn: ['ssl_type', 'district', 'block'],
            hydrateKeys: ['panchyat', 'panchayat', 'village'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SSL.lookups!.panchyats(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'beneficiary_id',
            label: 'Select Beneficiary (Auto-Fill)',
            type: 'select',
            dependsOn: ['ssl_type', 'district', 'block', 'panchyat'],
            required: false,
            alsoSubmitOptionLabelAs: 'beneficiary_name',
            placeholder: '-- Select Beneficiary --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SSL.lookups!.beneficiaries(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (id, allVals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.SSL.lookups!.beneficiaryDetails as (p: Record<string, any>) => string)({
                  id,
                  ssl_type: allVals.ssl_type,
                })
              );
              const rawInst = pickDetailValue(d, ['date_of_installation', 'installation_date', 'inst_date']);
              return {
                beneficiary_name: pickDetailValue(d, ['beneficiary_name', 'name']),
                contact_no: pickDetailValue(d, ['contact_no', 'contact_number', 'mobile']),
                uid: pickDetailValue(d, ['uid', 'uid_no', 'pole_no']),
                latitude: pickDetailValue(d, ['latitude']),
                longitude: pickDetailValue(d, ['longitude']),
                along_with_pole: pickDetailValue(d, ['along_with_pole', 'along_pole']),
                luminary_no: pickDetailValue(d, ['luminary_no']),
                sim_no: pickDetailValue(d, ['sim_no']),
                battery_serial_no: pickDetailValue(d, ['battery_serial_no', 'battery_no']),
                module_no: pickDetailValue(d, ['module_no', 'panel_no']),
                date_of_installation: toInputDate(rawInst) || rawInst,
                phase: pickDetailValue(d, ['phase']),
                address: pickDetailValue(d, ['address']),
                ward_no: pickDetailValue(d, ['ward_no']),
                pole_no: pickDetailValue(d, ['pole_no', 'uid']),
                light_no: pickDetailValue(d, ['light_no']),
              };
            },
          },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true, hydrateKeys: ['contact_no', 'contact_number', 'mobile'] },
          { name: 'uid', label: 'UID No.', type: 'text', hydrateKeys: ['uid', 'uid_no'] },
          { name: 'phase', label: 'Phase', type: 'text' },
          { name: 'address', label: 'Address', type: 'text' },
          { name: 'ward_no', label: 'Ward No.', type: 'text' },
          { name: 'pole_no', label: 'Pole No.', type: 'text' },
          { name: 'light_no', label: 'Light No.', type: 'text' },
=======
        title: 'Type & Location Details',
        pillLabel: 'Type & Location',
        description: 'Select SSL Type (12W/18W) and enter District, Block, Panchayat, Beneficiary & UID',
        fields: [
          { name: 'type', label: 'Type', type: 'select', options: ['UPSSL 12W', 'UPSSL 18W'], required: true },
          { name: 'district', label: 'District', type: 'text', required: true },
          { name: 'block', label: 'Block', type: 'text' },
          { name: 'panchayat', label: 'Panchayat', type: 'text' },
          { name: 'beneficiary_name', label: 'Beneficiary Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel' },
          { name: 'uid', label: 'UID No.', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'upssl-sec-2',
        title: 'GPS & Luminary Hardware',
        pillLabel: 'Hardware & GPS',
        description: 'Coordinates, Pole, Luminary, SIM, Battery, Module and Installation Date',
        fields: [
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitude', label: 'Longitude', type: 'text' },
          { name: 'along_with_pole', label: 'Along With Pole', type: 'text' },
          { name: 'luminary_no', label: 'Luminary No.', type: 'text' },
          { name: 'sim_no', label: 'SIM No.', type: 'text' },
          { name: 'battery_serial_no', label: 'Battery Serial No.', type: 'text' },
          { name: 'module_no', label: 'Module No.', type: 'text' },
          { name: 'date_of_installation', label: 'Date of Installation', type: 'date' },
        ],
      },
      {
        id: 'upssl-sec-3',
        title: 'Complaint Issue, Source, File & Send SMS',
        pillLabel: 'Issue & File',
<<<<<<< HEAD
        description: 'Select Complaint Date, Source (Self/Onsite), Issue, Upload File (up to 10 MB) & SMS preference',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', hydrateKeys: ['complaint_date', 'start_date', 'created_date'] },
=======
        description: 'Select Complaint Date, Source (Self/Onsite), Issue, Upload File & SMS preference',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'complaint_source', label: 'Complaint Source', type: 'select', options: SSL_SOURCE_OPTIONS },
          { name: 'complaint_issue', label: 'Complaint Issue', type: 'select', options: SSL_COMPLAINT_ISSUES },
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
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the UP SSL complaint...' },
<<<<<<< HEAD
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: false,
            maxSizeMb: 10,
            accept: '.jpg,.jpeg,.png,.gif,.webp,.pdf',
            helperText: 'JPG, JPEG, PNG, GIF, WEBP or PDF (Max 10 MB)',
            existingFileKeys: ['file_url', 'file', 'document'],
          },
=======
          { name: 'file', label: 'Upload File', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
  },
  table: {
    title: 'View up SSL Complaints',
    subtitle: 'Manage UP SSL complaints, source (Self/Onsite), assignment & closer approval',
    cardTitle: 'UP SSL Complaints',
    viewAllTitle: 'View up SSL All Complaints',
    viewAllSubtitle: 'Complete UP SSL complaint register across all districts',
    searchPlaceholder: 'Search complaint ID, district, block, pole no, luminary, beneficiary...',
    exportFileBase: 'UP_SSL_Complaints',
    exportTitle: 'UP SSL Complaints',
    kpis: LIVE_KPIS,
    tabs: LIVE_TABS,
    filters: [{ key: 'district', label: 'Districts', rowKey: 'district' }],
    columns: buildSslColumns('up', true),
    viewAllColumns: buildSslColumns('up', false),
<<<<<<< HEAD
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: 'status',
    },
=======
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close UP SSL Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
      fields: CLOSURE_FIELDS_UP_SSL,
    },
    actionModal: SSL_CLOSE_STATUS_MODAL,
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
    },
    actionModal: CLOSE_STATUS_MODAL,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP SSL Complaint Details',
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Document' },
      { key: 'r_file', keys: ['r_file_url', 'r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2', 'resolved_document'], label: 'Resolved Document' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file', 'resolved_image'], label: 'Resolved Image' },
      { key: 'r_file2', keys: ['r_file2', 'resolved_document'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP SSL Complaint Dashboard',
    subtitle: 'Overview of open and resolved UP SSL complaints',
<<<<<<< HEAD
    breakdowns: [
      {
        key: 'district_ssl',
        title: 'District-wise UP SSL Breakdown',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'block_ssl',
        title: 'Block-wise UP SSL Breakdown',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'panchyat_ssl',
        title: 'Panchayat-wise UP SSL Breakdown',
        labelColumnHeader: 'Panchayat',
        labelKeys: ['panchyat', 'panchayat', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP RESCO
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_RESCO_CONFIG: ComplaintModuleConfig = {
  id: 'up.resco',
  state: 'up',
  stateLabel: 'UP',
  category: 'resco',
  categoryLabel: 'Resco Complaint',
  routes: {
    dashboard: '/complaint/up/resco-complaint-dashboard/up',
    add: '/complaint/up/resco-add-complaint',
    view: '/complaint/up/resco-view-complaint',
  },
  api: COMPLAINT_APIS.UP.RESCO,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'Resco Complaint', href: '/complaint/up/resco-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP Resco Complaint',
    editTitle: 'Edit UP Resco Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit Resco Complaint →',
    editSubmitLabel: 'Update Resco Complaint',
    sections: [
      {
        id: 'resco-sec-1',
        title: 'District, Site & Contact Details',
        pillLabel: 'Site & Contact',
<<<<<<< HEAD
        description: 'Select District and Site Name to auto-fill plant & contact details, or enter manually',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          {
            name: 'resco_id',
            label: 'Select Site (Auto-Fill)',
            type: 'select',
            optionsKey: 'site_name',
            dependsOn: ['district'],
            required: false,
            alsoSubmitOptionLabelAs: 'site_name',
            hydrateKeys: ['resco_id', 'site_id'],
            placeholder: '-- Select Site Name --',
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.RESCO.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (id, allVals) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.RESCO.lookups!.siteDetails as (p: Record<string, any>) => string)({
                  id,
                  district: allVals.district,
                })
              );
              return {
                resco_id: id,
                district: pickDetailValue(d, ['district']) || allVals.district || '',
                site_name: pickDetailValue(d, ['site_name']),
                dept_name: pickDetailValue(d, ['dept_name', 'department']),
                address: pickDetailValue(d, ['address']),
                contact_person: pickDetailValue(d, ['contact_person']),
                contact_number: pickDetailValue(d, ['contact_number', 'contact_no', 'mobile']),
                mobile: pickDetailValue(d, ['mobile', 'contact_number']),
                ca_no: pickDetailValue(d, ['ca_no']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                plant_sc: pickDetailValue(d, ['plant_sc']),
                inverter_no: pickDetailValue(d, ['inverter_no']),
                solarmeter_no: pickDetailValue(d, ['solarmeter_no']),
                nm_sm_no: pickDetailValue(d, ['nm_sm_no']),
                loger_no: pickDetailValue(d, ['loger_no']),
                panel_no: pickDetailValue(d, ['panel_no']),
                wo_no: pickDetailValue(d, ['wo_no']),
                latitude: pickDetailValue(d, ['latitude']),
                longitude: pickDetailValue(d, ['longitude']),
                phase: pickDetailValue(d, ['phase']),
              };
            },
          },
          { name: 'site_name', label: 'Name of the Site', type: 'text', required: true },
          { name: 'dept_name', label: 'Department', type: 'text', hydrateKeys: ['dept_name', 'department'] },
          { name: 'address', label: 'Address', type: 'text' },
          { name: 'contact_person', label: 'Contact Person', type: 'text', required: true },
          { name: 'contact_number', label: 'Contact Number', type: 'tel', required: true, hydrateKeys: ['contact_number', 'contact_no', 'mobile'] },
          { name: 'mobile', label: 'Alternate Mobile', type: 'tel' },
=======
        description: 'Select District and enter Site, Department, Address and Contact details',
        fields: [
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'site_name', label: 'Name of the Site', type: 'text', required: true },
          { name: 'dept_name', label: 'Department', type: 'text' },
          { name: 'address', label: 'Address', type: 'text' },
          { name: 'contact_person', label: 'Contact Person', type: 'text' },
          { name: 'contact_number', label: 'Contact Number', type: 'tel', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'resco-sec-2',
        title: 'Plant Capacity, Meters & Serial Numbers',
        pillLabel: 'Plant & Meters',
        description: 'CA No., Sanction Load, Inverter, Solar Meter, NM/SM, Logger, Panel, WO & GPS',
        fields: [
          { name: 'ca_no', label: 'CA No.', type: 'text' },
          { name: 'sanction_load', label: 'Sanction Load in KWP', type: 'text' },
          { name: 'plant_sc', label: 'PLANT SPP Capacity', type: 'text' },
          { name: 'inverter_no', label: 'Inverter No.', type: 'text' },
          { name: 'solarmeter_no', label: 'Solar Meter No.', type: 'text' },
          { name: 'nm_sm_no', label: 'NM/SM No.', type: 'text' },
          { name: 'loger_no', label: 'Logger No.', type: 'text' },
          { name: 'panel_no', label: 'Panel No.', type: 'text' },
          { name: 'wo_no', label: 'Work Order No.', type: 'text' },
          { name: 'latitude', label: 'Latitude.', type: 'text' },
          { name: 'longitude', label: 'Longitude.', type: 'text' },
          { name: 'phase', label: 'Phase', type: 'text' },
        ],
      },
      {
        id: 'resco-sec-3',
        title: 'Upload Files, Complaint & Send SMS',
        pillLabel: 'Files & Complaint',
<<<<<<< HEAD
        description: 'Upload File - 1 (required) and File - 2 (required, JPG/JPEG/PNG/PDF up to 5 MB), describe complaint & select SMS',
        fields: [
          { name: 'file1', label: 'Upload File - 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.pdf', existingFileKeys: ['file1', 'document', 'file'] },
          { name: 'file2', label: 'Upload File - 2', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.pdf', existingFileKeys: ['file2'] },
=======
        description: 'Upload File - 1 (required) and File - 2 (optional), describe complaint & select SMS',
        fields: [
          { name: 'file1', label: 'Upload File - 1', type: 'file', required: true, accept: '.jpg,.jpeg,.png,.pdf' },
          { name: 'file2', label: 'Upload File - 2', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: true,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the Resco complaint...' },
        ],
      },
    ],
  },
  table: {
    title: 'View UP Resco Complaints',
    subtitle: 'Manage UP Resco rooftop solar complaints, assignment, closure & approval status',
    cardTitle: 'UP Resco Complaints',
    searchPlaceholder: 'Search complaint ID, site name, CA no, inverter, meter, district...',
    exportFileBase: 'UP_Resco_Complaints',
    exportTitle: 'UP Resco Complaints',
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
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'dept_name', header: 'Dept Name', keys: ['dept_name', 'department'] },
      { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name'] },
      { key: 'address', header: 'Address', keys: ['address'] },
      { key: 'ca_no', header: 'CA No', kind: 'monospace', keys: ['ca_no'] },
      { key: 'sanction_load', header: 'Sanction Load', keys: ['sanction_load'] },
      { key: 'plant_sc', header: 'Plant SC', keys: ['plant_sc'] },
      { key: 'contact_person', header: 'Contact Person', keys: ['contact_person'] },
      { key: 'contact_number', header: 'Contact Number', kind: 'monospace', keys: ['contact_number', 'contact_no'] },
      { key: 'inverter_no', header: 'Inverter No', kind: 'monospace', keys: ['inverter_no'] },
      { key: 'solarmeter_no', header: 'Solarmeter No', kind: 'monospace', keys: ['solarmeter_no'] },
      { key: 'nm_sm_no', header: 'NM SM NO', kind: 'monospace', keys: ['nm_sm_no'] },
      { key: 'loger_no', header: 'Loger No', kind: 'monospace', keys: ['loger_no'] },
      { key: 'panel_no', header: 'Panel No', kind: 'serialChips', keys: ['panel_no'] },
      { key: 'wo_no', header: 'WO No', kind: 'monospace', keys: ['wo_no'] },
      { key: 'phase', header: 'Phase', keys: ['phase'] },
<<<<<<< HEAD
      { key: 'file1', header: 'Document 1', kind: 'image', keys: ['file1_url', 'file_url', 'file1', 'document', 'file'] },
      { key: 'file2', header: 'Document 2', kind: 'image', keys: ['file2_url', 'file2'] },
      { key: 'assign', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'manual_close_date', header: 'Resolved Date', keys: ['manual_close_date', 'resolved_date', 'close_date'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_file1', header: 'Resolved Doc 1', kind: 'image', keys: ['r_file1_url', 'r_file_url', 'r_file1', 'r_file', 'resolved_document'] },
      { key: 'r_file2', header: 'Resolved Doc 2', kind: 'image', keys: ['r_file2_url', 'r_file2'] },
      { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'status', header: 'Closer Aproved', kind: 'closerApproval', keys: ['status', 'closer_approved', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'user.name', 'created_by'] },
    ],
    inlineAssign: {
      enabled: true,
      includeSelf: true,
      includeOnsite: true,
      payloadComplaintKey: 'id',
      payloadVendorKey: 'assign',
      payloadStatusKey: 'status',
    },
=======
      { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file1', 'file'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'resolved_date', header: 'Resolved Date', keys: ['resolved_date', 'manual_close_date', 'close_date'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'r_file', header: 'Resolved Document', kind: 'image', keys: ['r_file', 'resolved_document'] },
      { key: 'remarks', header: 'Resolved Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'status', header: 'Closer Aproved', kind: 'badge', keys: ['status', 'closer_approved', 'close_status'], badgeMap: CLOSER_BADGE_MAP },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
    ],
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close UP Resco Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
      fields: CLOSURE_FIELDS_RESCO,
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP Resco Complaint Details',
    photoFields: [
<<<<<<< HEAD
      { key: 'file1', keys: ['file1', 'document', 'file'], label: 'Document 1' },
      { key: 'file2', keys: ['file2'], label: 'Document 2' },
      { key: 'r_file1', keys: ['r_file1', 'r_file', 'resolved_document'], label: 'Resolved Document 1' },
      { key: 'r_file2', keys: ['r_file2'], label: 'Resolved Document 2' },
=======
      { key: 'file1', keys: ['document', 'file1', 'file'], label: 'Document 1' },
      { key: 'file2', keys: ['file2'], label: 'Document 2' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolved Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP Resco Complaint Dashboard',
    subtitle: 'Overview of open and resolved UP Resco complaints',
<<<<<<< HEAD
    breakdowns: [
      {
        key: 'district_resco',
        title: 'District-wise UP Resco Breakdown',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
 * UP SRLMSRT
 * ═══════════════════════════════════════════════════════════════════════════ */
export const UP_SRLMSRT_CONFIG: ComplaintModuleConfig = {
  id: 'up.srlmsrt',
  state: 'up',
  stateLabel: 'UP',
  category: 'srlmsrt',
  categoryLabel: 'SRLMSRT Complaint',
  routes: {
    dashboard: '/srlmsrt-complaint-dashboard/up',
    add: '/up-srlmsrt-complaint',
    view: '/view-up-srlmsrt-complaint',
  },
  api: COMPLAINT_APIS.UP.SRLMSRT,
  breadcrumbsBase: [
    { label: 'ERP Dashboard', href: '/' },
    { label: 'Complaints', href: '/complaint-dashboard' },
    { label: 'UP' },
    { label: 'SRLMSRT Complaint', href: '/srlmsrt-complaint-dashboard/up' },
  ],
  form: {
    title: 'Add UP SRLMSRT Complaint',
    editTitle: 'Edit UP SRLMSRT Complaint',
    subtitle: 'The field labels marked with * are required input fields.',
    cardSubtitle: 'The field labels marked with * are required input fields.',
    submitLabel: 'Submit SRLMSRT Complaint →',
    editSubmitLabel: 'Update SRLMSRT Complaint',
    sections: [
      {
        id: 'srlm-sec-1',
        title: 'Complaint Date & Site Selection',
        pillLabel: 'Date & Site',
<<<<<<< HEAD
        description: 'Select Complaint Date, District, Block & Site Name to auto-fill SRLM SRT details',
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
            name: 'block',
            label: 'Block',
            type: 'select',
            optionsKey: 'block',
            dependsOn: ['district'],
            required: true,
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SRLMSRT.lookups!.blocks(vals) as string
              );
              return normalizeOptions(data);
            },
          },
          {
            name: 'srlmid',
            label: 'Select Site',
            type: 'select',
            optionsKey: 'site_name',
            dependsOn: ['district', 'block'],
            required: true,
            alsoSubmitOptionLabelAs: 'site_name',
            hydrateKeys: ['srlmid', 'srlm_id', 'site_id'],
            loadOptions: async (vals) => {
              const data = await complaintPortalService.fetchLookup(
                COMPLAINT_APIS.UP.SRLMSRT.lookups!.siteNames(vals) as string
              );
              return normalizeOptions(data);
            },
            onChangeAutoFill: async (id) => {
              const d = await complaintPortalService.fetchLookup(
                (COMPLAINT_APIS.UP.SRLMSRT.lookups!.siteDetails as (p: Record<string, any>) => string)({ id })
              );
              const rawInstallDate = pickDetailValue(d, ['install_date', 'installation_date']);
              return {
                srlmid: id,
                site_name: pickDetailValue(d, ['site_name']),
                customer_name: pickDetailValue(d, ['customer_name']),
                customer_contact: pickDetailValue(d, ['customer_contact', 'contact_no', 'mobile']),
                ca_no: pickDetailValue(d, ['ca_no']),
                capacity: pickDetailValue(d, ['capacity']),
                sanction_load: pickDetailValue(d, ['sanction_load']),
                roof_shed_area: pickDetailValue(d, ['roof_shed_area']),
                roof_type: pickDetailValue(d, ['roof_type']),
                shadow_free_area: pickDetailValue(d, ['shadow_free_area']),
                phase: pickDetailValue(d, ['phase']),
                installation: pickDetailValue(d, ['installation']),
                install_date: toInputDate(rawInstallDate) || rawInstallDate,
                required_sqft: pickDetailValue(d, ['required_sqft']),
                latitude: pickDetailValue(d, ['latitude']),
                longitute: pickDetailValue(d, ['longitute', 'longitude']),
                vendor: pickDetailValue(d, ['vendor', 'vendor_name']),
              };
            },
          },
          { name: 'site_name', label: 'Site Name', type: 'text', required: true },
          { name: 'customer_name', label: 'Customer Name', type: 'text', required: true },
          {
            name: 'customer_contact',
            label: 'Contact No.',
            type: 'tel',
            required: true,
            hydrateKeys: ['customer_contact', 'contact_no', 'mobile'],
          },
=======
        description: 'Select Complaint Date, District, Block, Site Name and Customer details',
        fields: [
          { name: 'complaint_date', label: 'Complaint Date', type: 'date', required: true },
          { name: 'district', label: 'District', type: 'select', optionsKey: 'district', required: true },
          { name: 'block', label: 'Block', type: 'select', optionsKey: 'block', dependsOn: ['district'], required: true },
          { name: 'site_name', label: 'Site Name', type: 'select', optionsKey: 'site_name', dependsOn: ['block'], required: true },
          { name: 'customer_name', label: 'Customer Name', type: 'text', required: true },
          { name: 'contact_no', label: 'Contact No.', type: 'tel', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'ca_no', label: 'CA No.', type: 'text' },
        ],
      },
      {
        id: 'srlm-sec-2',
        title: 'Capacity, Roof & Installation Specs',
        pillLabel: 'Roof & Specs',
        description: 'Capacity, Sanction Load, Roof area/type, Phase, Installation, GPS & Vendor',
        fields: [
<<<<<<< HEAD
          { name: 'capacity', label: 'Capacity', type: 'text' },
          { name: 'sanction_load', label: 'Sanction Load', type: 'text' },
=======
          { name: 'capacity', label: 'Capacity', type: 'text', required: true },
          { name: 'sanction_load', label: 'Sanction Load', type: 'text', required: true },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
          { name: 'roof_shed_area', label: 'Roof Shed Area', type: 'text' },
          { name: 'roof_type', label: 'Roof Type', type: 'text' },
          { name: 'shadow_free_area', label: 'Shadow Free Area', type: 'text' },
          { name: 'phase', label: 'Phase', type: 'text' },
          { name: 'installation', label: 'Installtion', type: 'text' },
<<<<<<< HEAD
          { name: 'install_date', label: 'Installtion Date', type: 'date', hydrateKeys: ['install_date', 'installation_date'] },
          { name: 'required_sqft', label: 'Required Sqft', type: 'text' },
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitute', label: 'Longitute', type: 'text', hydrateKeys: ['longitute', 'longitude'] },
          { name: 'vendor', label: 'Vendor Name', type: 'text', hydrateKeys: ['vendor', 'vendor_name'] },
=======
          { name: 'installation_date', label: 'Installtion Date', type: 'date' },
          { name: 'required_sqft', label: 'Required Sqft', type: 'text' },
          { name: 'latitude', label: 'Latitude', type: 'text' },
          { name: 'longitude', label: 'Longitute', type: 'text' },
          { name: 'vendor_name', label: 'Vendor Name', type: 'text' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
      {
        id: 'srlm-sec-3',
        title: 'Upload File, Complaint & Send SMS',
        pillLabel: 'Complaint & File',
<<<<<<< HEAD
        description: 'Attach proof file (JPG, JPEG, PNG or PDF up to 5 MB), enter complaint description and choose Send SMS',
=======
        description: 'Attach proof file, enter complaint description and choose Send SMS option',
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        fields: [
          {
            name: 'sms',
            label: 'Send SMS',
            type: 'radio',
<<<<<<< HEAD
            required: true,
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
            defaultValue: 'No',
            options: [
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ],
          },
          { name: 'complaint', label: 'Complaint', type: 'textarea', required: true, colSpan: 'full', placeholder: 'Describe the SRLMSRT complaint...' },
<<<<<<< HEAD
          {
            name: 'file',
            label: 'Upload File',
            type: 'file',
            required: true,
            accept: '.jpg,.jpeg,.png,.pdf',
            existingFileKeys: ['file', 'document'],
          },
=======
          { name: 'file', label: 'Upload File', type: 'file', accept: '.jpg,.jpeg,.png,.pdf' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
        ],
      },
    ],
  },
  table: {
    title: 'View Up SRLMSRT Complaints',
    subtitle: 'Manage UP SRLMSRT complaints, vendor assignment, closure & approval status',
    cardTitle: 'UP SRLMSRT Complaints',
    searchPlaceholder: 'Search complaint ID, district, block, site name, customer...',
    exportFileBase: 'UP_SRLMSRT_Complaints',
    exportTitle: 'UP SRLMSRT Complaints',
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
<<<<<<< HEAD
=======
=======
      { key: 'raised_by', header: 'Raised BY', keys: ['raised_by'] },
      { key: 'complaint_id', header: 'Complaint ID', kind: 'accent', keys: ['complaint_id', 'id'] },
      { key: 'complaint_date', header: 'Complaint Date', keys: ['complaint_date', 'created_date'] },
      { key: 'complaint', header: 'Complaint', kind: 'clamp', keys: ['complaint'] },
      { key: 'state', header: 'State', keys: ['state'], fallback: 'up' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
      { key: 'district', header: 'District', kind: 'strong', keys: ['district'] },
      { key: 'block', header: 'Block', keys: ['block'] },
      { key: 'site_name', header: 'Site Name', kind: 'strong', keys: ['site_name'] },
      { key: 'customer_name', header: 'Customer Name', keys: ['customer_name'] },
<<<<<<< HEAD
      { key: 'customer_contact', header: 'Contact No.', kind: 'monospace', keys: ['customer_contact', 'contact_no'] },
      { key: 'ca_no', header: 'CA No.', kind: 'monospace', keys: ['ca_no'] },
      { key: 'capacity', header: 'Capacity', keys: ['capacity'] },
      { key: 'sanction_load', header: 'Sanction Load', keys: ['sanction_load'] },
      { key: 'roof_type', header: 'Roof Type', keys: ['roof_type'] },
=======
      { key: 'contact_no', header: 'Contact No.', kind: 'monospace', keys: ['contact_no'] },
      { key: 'ca_no', header: 'CA No.', kind: 'monospace', keys: ['ca_no'] },
      { key: 'capacity', header: 'Capacity', keys: ['capacity'] },
      { key: 'sanction_load', header: 'Sanction Load', keys: ['sanction_load'] },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
      { key: 'roof_shed_area', header: 'Roof Shed Area', keys: ['roof_shed_area'] },
      { key: 'shadow_free_area', header: 'Shadow Free Area', keys: ['shadow_free_area'] },
      { key: 'phase', header: 'Phase', keys: ['phase'] },
      { key: 'installation', header: 'Installtion', keys: ['installation'] },
<<<<<<< HEAD
      { key: 'install_date', header: 'Installtion Date', keys: ['install_date', 'installation_date'] },
      { key: 'required_sqft', header: 'Required Sqft', keys: ['required_sqft'] },
      { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
      { key: 'longitute', header: 'Longitute', kind: 'monospace', keys: ['longitute', 'longitude'] },
      { key: 'vendor', header: 'Vendor Name', keys: ['vendor', 'vendor_name'] },
      { key: 'file', header: 'Document', kind: 'image', keys: ['file_url', 'file', 'document'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'close_date', header: 'Closed Date', keys: ['close_date', 'closed_date', 'manual_close_date'] },
      { key: 'manual_close_date', header: 'Manual Closed Date', keys: ['manual_close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'close_remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['close_remarks', 'remarks'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_file1', header: 'Resolver Doc 1', kind: 'image', keys: ['r_file1_url', 'r_file1', 'r_file', 'resolved_document'] },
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
=======
      { key: 'installation_date', header: 'Installtion Date', keys: ['installation_date'] },
      { key: 'required_sqft', header: 'Required Sqft', keys: ['required_sqft'] },
      { key: 'latitude', header: 'Latitude', kind: 'monospace', keys: ['latitude'] },
      { key: 'vendor_name', header: 'Vendor Name', keys: ['vendor_name'] },
      { key: 'document', header: 'Document', kind: 'image', keys: ['document', 'file'] },
      { key: 'assign_to', header: 'Assign Complaint', kind: 'assignSelect' },
      { key: 'assigned_date', header: 'Assigned Date', keys: ['assigned_date'] },
      { key: 'resolved_by', header: 'Resolved By', keys: ['resolved_by'] },
      { key: 'closed_date', header: 'Closed Date', keys: ['closed_date', 'manual_close_date', 'close_date'] },
      { key: 'r_mobile', header: 'Resolver Phone', kind: 'monospace', keys: ['r_mobile'] },
      { key: 'remarks', header: 'Resolver Remark', kind: 'clamp', keys: ['remarks', 'close_remarks'] },
      { key: 'r_email', header: 'Resolver Email', keys: ['r_email'] },
      { key: 'r_file', header: 'Resolver Document', kind: 'image', keys: ['r_file', 'resolved_document'] },
      { key: 'created_by', header: 'Created By', keys: ['created_by_name', 'created_by'] },
      { key: 'status', header: 'Closer Approval', kind: 'badge', keys: ['status', 'close_status', 'complaint_status'], badgeMap: CLOSER_BADGE_MAP },
    ],
    inlineAssign: { enabled: true, includeSelf: true, includeOnsite: true, payloadStatusKey: 'status' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    closeModal: {
      enabled: true,
      buttonLabel: 'Close',
      title: 'Close SRLMSRT Complaint',
      submitLabel: 'Close Complaint',
<<<<<<< HEAD
      fields: CLOSURE_FIELDS_SRLM,
=======
      fields: CLOSURE_FIELDS_OPTIONAL_FILES,
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    },
    actionModal: CLOSE_STATUS_MODAL,
    allowEdit: true,
    allowDelete: true,
    detailTitle: 'UP SRLMSRT Complaint Details',
    photoFields: [
<<<<<<< HEAD
      { key: 'file', keys: ['file_url', 'file', 'document'], label: 'Document' },
      { key: 'r_file1', keys: ['r_file1_url', 'r_file1', 'r_file', 'resolved_document'], label: 'Resolver Document 1' },
      { key: 'r_file2', keys: ['r_file2_url', 'r_file2'], label: 'Resolver Document 2' },
=======
      { key: 'document', keys: ['document', 'file'], label: 'Document' },
      { key: 'r_file', keys: ['r_file', 'resolved_document'], label: 'Resolver Document' },
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
    ],
  },
  dashboard: {
    title: 'UP SRLMSRT Complaint Dashboard',
    subtitle: 'Overview of open and resolved UP SRLMSRT complaints',
<<<<<<< HEAD
    breakdowns: [
      {
        key: 'districts',
        title: 'District-wise UP SRLMSRT Breakdown',
        labelColumnHeader: 'District',
        labelKeys: ['district', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
      {
        key: 'blocks',
        title: 'Block-wise UP SRLMSRT Breakdown',
        labelColumnHeader: 'Block',
        labelKeys: ['block', 'name'],
        countKeys: ['total_complaints', 'total', 'count'],
      },
    ],
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  },
};
