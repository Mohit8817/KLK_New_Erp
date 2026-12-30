import { DELHI_MAIN_APIS } from '../../Main_Portal_APIS/Delhi_Main_API';
import type { MainPortalColumnConfig, MainPortalKpiConfig, MainPortalModuleConfig } from '../mainPortalTypes';

const DL_SURVEY_STATUS_BADGE: MainPortalColumnConfig['badgeMap'] = {
  '1': { label: 'Completed', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  '0': { label: 'Pending', tone: 'warning' },
  pending: { label: 'Pending', tone: 'warning' },
};

const DL_FEASIBLE_BADGE: MainPortalColumnConfig['badgeMap'] = {
  '1': { label: 'Feasible', tone: 'success' },
  feasible: { label: 'Feasible', tone: 'success' },
  '0': { label: 'Not Feasible', tone: 'danger' },
  not_feasible: { label: 'Not Feasible', tone: 'danger' },
};

const dlCrumb = (category: string, label: string) => [
  { label: 'ERP Dashboard', href: '/' },
  { label: 'Delhi', href: '/state/delhi' },
  { label: category },
  { label },
];

const DELHI_SURVEY_KPIS: MainPortalKpiConfig[] = [
  {
    key: 'total_survey',
    label: 'Total Surveys',
    tone: 'accent',
    icon: 'total',
    getValue: (s, rows) => Number(s.total_survey ?? rows.length ?? 0).toLocaleString('en-IN'),
    sub: 'All Delhi SRT surveys',
  },
  {
    key: 'completed_survey',
    label: 'Completed',
    tone: 'emerald',
    icon: 'active',
    getValue: (s, rows) =>
      Number(
        s.completed_survey ??
          rows.filter((r) => String(r.survey_status ?? '') === '1').length
      ).toLocaleString('en-IN'),
    sub: 'Survey status completed',
  },
  {
    key: 'pending_survey',
    label: 'Pending',
    tone: 'amber',
    icon: 'pending',
    getValue: (s, rows) =>
      Number(
        s.pending_survey ??
          rows.filter((r) => String(r.survey_status ?? '0') !== '1').length
      ).toLocaleString('en-IN'),
    sub: 'Awaiting completion',
  },
  {
    key: 'feasible_survey',
    label: 'Feasible',
    tone: 'cyan',
    icon: 'completed',
    getValue: (s, rows) =>
      Number(
        s.feasible_survey ??
          rows.filter((r) => String(r.feasible ?? '') === '1').length
      ).toLocaleString('en-IN'),
    sub: 'Technical feasibility yes',
  },
  {
    key: 'not_feasible_survey',
    label: 'Not Feasible',
    tone: 'violet',
    icon: 'alert',
    getValue: (s, rows) =>
      Number(
        s.not_feasible_survey ??
          rows.filter((r) => String(r.feasible ?? '0') !== '1').length
      ).toLocaleString('en-IN'),
    sub: 'Marked non-feasible',
  },
];

const DELHI_SURVEY_COLUMNS: MainPortalColumnConfig[] = [
  { key: 'beneficiary_name', header: 'Beneficiary Name', keys: ['beneficiary_name'], kind: 'strong' },
  { key: 'phone_no', header: 'Phone No', keys: ['phone_no'], kind: 'monospace' },
  { key: 'district', header: 'District', keys: ['district'], kind: 'strong' },
  { key: 'division', header: 'Division', keys: ['division'] },
  { key: 'ca_no', header: 'CA No', keys: ['ca_no'], kind: 'monospace' },
  {
    key: 'capacity',
    header: 'Capacity (kW)',
    keys: ['capacity'],
    render: (r) => (r.capacity !== null && r.capacity !== undefined && r.capacity !== '' ? `${r.capacity} kW` : '—'),
  },
  {
    key: 'sanctioned_load',
    header: 'Sanctioned Load',
    keys: ['sanctioned_load'],
    render: (r) =>
      r.sanctioned_load !== null && r.sanctioned_load !== undefined && r.sanctioned_load !== ''
        ? `${r.sanctioned_load} kW`
        : '—',
  },
  {
    key: 'survey_status',
    header: 'Survey Status',
    keys: ['survey_status'],
    kind: 'badge',
    badgeMap: DL_SURVEY_STATUS_BADGE,
  },
  {
    key: 'feasible',
    header: 'Feasible',
    keys: ['feasible'],
    kind: 'badge',
    badgeMap: DL_FEASIBLE_BADGE,
  },
  { key: 'followed_by', header: 'Followed By', keys: ['followed_by'] },
  { key: 'surveyor', header: 'Created By', keys: ['user.name', 'created_by'] },
  { key: 'electricity_bill_image', header: 'Electricity Bill', keys: ['electricity_bill_image'], kind: 'image' },
  { key: 'pan_image', header: 'PAN Card', keys: ['pan_image'], kind: 'image' },
  { key: 'aadhaar_image', header: 'Aadhaar Card', keys: ['aadhaar_image'], kind: 'image' },
  { key: 'passbook_image', header: 'Passbook', keys: ['passbook_image'], kind: 'image' },
  { key: 'created_at', header: 'Created Date', keys: ['created_at'], kind: 'date' },
];

export const DELHI_MAIN_MODULES: Record<string, MainPortalModuleConfig> = {
  'delhi.dashboard.srt_survey': {
    key: 'delhi.dashboard.srt_survey',
    state: 'delhi',
    stateLabel: 'Delhi',
    category: 'Dashboards',
    title: 'Delhi SRT Survey Dashboard',
    subtitle: 'District & division survey coverage, feasibility, capacity and monthly trend across Delhi',
    mode: 'dashboard',
    route: '/main-portal/delhi/dashboard/srt-survey',
    viewRoute: '/main-portal/delhi/srt/survey/view',
    addRoute: '/main-portal/delhi/srt/survey/add',
    uploadRoute: '/main-portal/delhi/srt/survey/upload',
    apis: DELHI_MAIN_APIS.DASHBOARDS.SRT_SURVEY,
    breadcrumbs: dlCrumb('Dashboards', 'Delhi SRT Survey'),
    quickLinks: [
      { label: '+ Add Survey', to: '/main-portal/delhi/srt/survey/add', tone: 'primary' },
      { label: 'View Surveys', to: '/main-portal/delhi/srt/survey/view', tone: 'secondary' },
      { label: 'Import Excel/CSV', to: '/main-portal/delhi/srt/survey/upload', tone: 'secondary' },
    ],
    table: { columns: DELHI_SURVEY_COLUMNS },
  },

  'delhi.srt.survey.add': {
    key: 'delhi.srt.survey.add',
    state: 'delhi',
    stateLabel: 'Delhi',
    category: 'SRT',
    subCategory: 'Survey',
    title: 'Add Delhi SRT Survey',
    subtitle: 'Fields marked with * are required. Supports multipart create & full-field edit.',
    mode: 'form',
    route: '/main-portal/delhi/srt/survey/add',
    viewRoute: '/main-portal/delhi/srt/survey/view',
    apis: DELHI_MAIN_APIS.SRT_SURVEY,
    breadcrumbs: dlCrumb('SRT • Survey', 'Add Survey'),
    form: {
      submitLabel: 'Save Survey',
      sections: [
        {
          id: 'dl-survey-beneficiary',
          title: 'Beneficiary & Contact Details',
          pillLabel: 'Beneficiary',
          columns: 3,
          fields: [
            {
              name: 'beneficiary_name',
              label: 'Beneficiary Name',
              type: 'text',
              required: true,
              maxLength: 150,
              placeholder: 'e.g. Ramesh Kumar',
            },
            {
              name: 'phone_no',
              label: 'Phone No',
              type: 'tel',
              required: true,
              minLength: 10,
              maxLength: 10,
              pattern: '^\\d{10}$',
              patternMessage: 'Phone No must be exactly 10 digits.',
              placeholder: '10-digit mobile number',
            },
            {
              name: 'email',
              label: 'Email',
              type: 'email',
              maxLength: 100,
              placeholder: 'name@example.com',
            },
            {
              name: 'ca_no',
              label: 'CA Number',
              type: 'text',
              maxLength: 50,
              placeholder: 'e.g. 100200300',
            },
          ],
        },
        {
          id: 'dl-survey-location',
          title: 'Location & Division Details',
          pillLabel: 'Location',
          columns: 3,
          fields: [
            {
              name: 'district',
              label: 'District',
              type: 'text',
              required: true,
              maxLength: 100,
              placeholder: 'e.g. South Delhi',
            },
            {
              name: 'division',
              label: 'Division',
              type: 'text',
              required: true,
              maxLength: 100,
              placeholder: 'e.g. Saket',
            },
            {
              name: 'followed_by',
              label: 'Followed By',
              type: 'text',
              maxLength: 100,
              placeholder: 'Field executive / officer name',
            },
            {
              name: 'address',
              label: 'Address',
              type: 'textarea',
              required: true,
              maxLength: 500,
              colSpan: 'full',
              rows: 3,
              placeholder: 'Full site address',
            },
            {
              name: 'latitude',
              label: 'Latitude',
              type: 'number',
              min: -90,
              max: 90,
              placeholder: 'e.g. 28.5245 (-90 to 90)',
            },
            {
              name: 'longitude',
              label: 'Longitude',
              type: 'number',
              min: -180,
              max: 180,
              placeholder: 'e.g. 77.2066 (-180 to 180)',
            },
          ],
        },
        {
          id: 'dl-survey-technical',
          title: 'Capacity, Status & Remarks',
          pillLabel: 'Technical & Status',
          columns: 2,
          fields: [
            {
              name: 'capacity',
              label: 'Capacity (kW)',
              type: 'number',
              min: 1,
              placeholder: 'Integer >= 1 (kW)',
            },
            {
              name: 'sanctioned_load',
              label: 'Sanctioned Load (kW)',
              type: 'number',
              min: 1,
              placeholder: 'Integer >= 1 (kW)',
            },
            {
              name: 'survey_status',
              label: 'Survey Status',
              type: 'select',
              defaultValue: '0',
              options: [
                { value: '0', label: 'Pending (0)' },
                { value: '1', label: 'Completed (1)' },
              ],
            },
            {
              name: 'feasible',
              label: 'Feasible',
              type: 'select',
              defaultValue: '0',
              options: [
                { value: '0', label: 'Not Feasible (0)' },
                { value: '1', label: 'Feasible (1)' },
              ],
            },
            {
              name: 'remarks',
              label: 'Remarks',
              type: 'textarea',
              maxLength: 1000,
              colSpan: 'full',
              rows: 3,
              placeholder: 'Survey observations or notes (max 1000 chars)...',
            },
          ],
        },
        {
          id: 'dl-survey-documents',
          title: 'Survey Documents',
          pillLabel: 'Documents',
          description: 'Accepted formats: jpg, jpeg, png, webp, pdf (max 5 MB each)',
          columns: 2,
          fields: [
            {
              name: 'electricity_bill_image',
              label: 'Electricity Bill Image',
              type: 'file',
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              maxSizeMb: 5,
            },
            {
              name: 'pan_image',
              label: 'PAN Card Image',
              type: 'file',
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              maxSizeMb: 5,
            },
            {
              name: 'aadhaar_image',
              label: 'Aadhaar Card Image',
              type: 'file',
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              maxSizeMb: 5,
            },
            {
              name: 'passbook_image',
              label: 'Passbook Image',
              type: 'file',
              accept: '.jpg,.jpeg,.png,.webp,.pdf',
              maxSizeMb: 5,
            },
          ],
        },
      ],
    },
  },

  'delhi.srt.survey.view': {
    key: 'delhi.srt.survey.view',
    state: 'delhi',
    stateLabel: 'Delhi',
    category: 'SRT',
    subCategory: 'Survey',
    title: 'View Delhi SRT Surveys',
    subtitle: 'View, inspect documents and edit Delhi Solar Rooftop site survey records',
    mode: 'table',
    route: '/main-portal/delhi/srt/survey/view',
    addRoute: '/main-portal/delhi/srt/survey/add',
    uploadRoute: '/main-portal/delhi/srt/survey/upload',
    dashboardRoute: '/main-portal/delhi/dashboard/srt-survey',
    apis: DELHI_MAIN_APIS.SRT_SURVEY,
    breadcrumbs: dlCrumb('SRT • Survey', 'View Surveys'),
    kpis: DELHI_SURVEY_KPIS,
    table: {
      allowEdit: true,
      allowDelete: false,
      searchPlaceholder: 'Search beneficiary, phone, CA no, district, division...',
      tabs: [
        { key: 'all', label: 'All Surveys', filter: () => true },
        {
          key: 'completed',
          label: 'Completed',
          filter: (r) => Number(r.survey_status ?? 0) === 1,
        },
        {
          key: 'pending',
          label: 'Pending',
          filter: (r) => Number(r.survey_status ?? 0) !== 1,
        },
        {
          key: 'feasible',
          label: 'Feasible',
          filter: (r) => Number(r.feasible ?? 0) === 1,
        },
        {
          key: 'not_feasible',
          label: 'Not Feasible',
          filter: (r) => Number(r.feasible ?? 0) !== 1,
        },
      ],
      filters: [
        { key: 'district', label: 'District', fieldKeys: ['district'] },
        { key: 'division', label: 'Division', fieldKeys: ['division'] },
      ],
      columns: DELHI_SURVEY_COLUMNS,
      detailGroups: [
        {
          title: 'Beneficiary & Contact Information',
          fields: [
            { label: 'Survey ID', keys: ['id'] },
            { label: 'Beneficiary Name', keys: ['beneficiary_name'] },
            { label: 'Phone No', keys: ['phone_no'] },
            { label: 'Email', keys: ['email'] },
            { label: 'CA Number', keys: ['ca_no'] },
            { label: 'Followed By', keys: ['followed_by'] },
            { label: 'Created By', keys: ['user.name', 'created_by'] },
          ],
        },
        {
          title: 'Location & Technical Details',
          fields: [
            { label: 'District', keys: ['district'] },
            { label: 'Division', keys: ['division'] },
            { label: 'Address', keys: ['address'] },
            { label: 'Latitude', keys: ['latitude'] },
            { label: 'Longitude', keys: ['longitude'] },
            { label: 'Capacity (kW)', keys: ['capacity'] },
            { label: 'Sanctioned Load (kW)', keys: ['sanctioned_load'] },
            { label: 'Survey Status (1=Done, 0=Pending)', keys: ['survey_status'] },
            { label: 'Feasible (1=Yes, 0=No)', keys: ['feasible'] },
            { label: 'Remarks', keys: ['remarks'] },
          ],
        },
      ],
    },
  },

  'delhi.srt.survey.upload': {
    key: 'delhi.srt.survey.upload',
    state: 'delhi',
    stateLabel: 'Delhi',
    category: 'SRT',
    subCategory: 'Survey',
    title: 'Import Delhi SRT Surveys',
    subtitle: 'Bulk import Delhi SRT survey records from Excel / CSV (.xlsx, .xls, .csv, max 10 MB)',
    mode: 'upload',
    route: '/main-portal/delhi/srt/survey/upload',
    viewRoute: '/main-portal/delhi/srt/survey/view',
    apis: DELHI_MAIN_APIS.SRT_SURVEY,
    breadcrumbs: dlCrumb('SRT • Survey', 'Upload Survey'),
    form: {
      submitLabel: 'Import Surveys',
      isBulkUpload: true,
      sampleHeaders: [
        'beneficiary_name',
        'phone_no',
        'address',
        'district',
        'division',
        'email',
        'ca_no',
        'capacity',
        'sanctioned_load',
        'latitude',
        'longitude',
        'followed_by',
        'survey_status',
        'feasible',
        'remarks',
      ],
      sampleFilename: 'delhi_srt_survey_sample.csv',
      sections: [
        {
          id: 'dl-survey-bulk-upload',
          title: 'Excel / CSV Import',
          pillLabel: 'Import File',
          description: 'Upload .xlsx, .xls or .csv file (Max 10 MB) to import Delhi SRT surveys.',
          columns: 1,
          fields: [
            {
              name: 'file',
              label: 'Survey Excel / CSV File',
              type: 'file',
              required: true,
              colSpan: 'full',
              accept: '.xlsx,.xls,.csv',
              maxSizeMb: 10,
              helperText: 'Accepted formats: .xlsx, .xls, .csv (Max 10 MB)',
            },
          ],
        },
      ],
    },
  },
};
