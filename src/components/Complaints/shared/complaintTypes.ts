import type { ReactNode } from 'react';
import type { PageHeadBreadcrumb } from '../../shell/PageHead';

export type ComplaintRecord = Record<string, any>;

export interface SelectOption {
  value: string;
  label: string;
  meta?: Record<string, any>;
}

export interface ChecklistItem {
  id: string | number;
  title: string;
  code?: string;
  subtitle?: string;
  meta?: Record<string, any>;
}

export type ComplaintFieldType =
  | 'text'
  | 'number'
  | 'tel'
  | 'email'
  | 'date'
  | 'select'
  | 'textarea'
  | 'file'
  | 'checklist'
  | 'radio'
  | 'readonly';

export interface ComplaintFormFieldConfig {
  name: string;
  label: string;
  type: ComplaintFieldType;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  defaultValue?: string;
  helperText?: string;
  accept?: string;
  maxSizeMb?: number;
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  /** Optional exact digit count validation (e.g. 10 for contact_no) */
  exactDigits?: number;
  /** Optional numeric validation (e.g. latitude / longitude) */
  numericOnly?: boolean;
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  colSpan?: 1 | 2 | 'full';
  maxWidth?: number;
  rows?: number;
  /** For date fields: backend expected format (defaults to yyyy-mm-dd) */
  submitDateFormat?: 'dd-mm-yyyy' | 'yyyy-mm-dd';
<<<<<<< HEAD
  /** Optional alternate FormData key used when editing/updating (e.g. 'start_date') */
  editSubmitKey?: string;
=======
<<<<<<< HEAD
  /** Optional alternate FormData key used when editing/updating (e.g. 'start_date') */
  editSubmitKey?: string;
  options?: SelectOption[] | string[];
  /** Optional static options prepended before dynamic options (e.g. [{ value: 'new', label: 'New' }]) */
  prependOptions?: SelectOption[];
  /** Key in initial API response or cascading response that holds options */
  optionsKey?: string;
  /** Optional visibility predicate; hidden fields skip required validation */
  visibleWhen?: (values: Record<string, any>, isEditing: boolean) => boolean;
<<<<<<< HEAD
  /** Skip submitting this field when editing/updating (e.g. immutable UID) */
  skipOnUpdate?: boolean;
=======
=======
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  options?: SelectOption[] | string[];
  /** Optional static options prepended before dynamic options (e.g. [{ value: 'new', label: 'New' }]) */
  prependOptions?: SelectOption[];
  /** Key in initial API response or cascading response that holds options */
  optionsKey?: string;
<<<<<<< HEAD
  /** Optional visibility predicate; hidden fields skip required validation */
  visibleWhen?: (values: Record<string, any>, isEditing: boolean) => boolean;
  /** Skip submitting this field when editing/updating (e.g. immutable UID) */
  skipOnUpdate?: boolean;
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  /** Field names this field depends on; changing parent clears & reloads this field */
  dependsOn?: string[];
  /** Dynamic loader called when parent dependency changes (or on mount if no dependsOn) */
  loadOptions?: (values: Record<string, any>) => Promise<SelectOption[] | ChecklistItem[]>;
  /** Called when this field changes to auto-populate other form fields from API */
  onChangeAutoFill?: (
    value: string,
    values: Record<string, any>,
    options: SelectOption[]
  ) => Promise<Record<string, any> | null>;
  /** For file fields: alternate backend keys to resolve existing file label on edit */
  existingFileKeys?: string[];
  /** Alternate keys on edit record to hydrate this field */
  hydrateKeys?: string[];
  /** For checklist fields: endpoint payload key when submitting (e.g. 'site[]') */
  submitArrayKey?: string;
  /** Optional extra hidden/alias fields to also set on submit from selected option */
  alsoSubmitOptionLabelAs?: string;
}

export interface ComplaintFormSectionConfig {
  id: string;
  title: string;
  pillLabel?: string;
  description?: string;
  columns?: 1 | 2 | 3;
  fields: ComplaintFormFieldConfig[];
}

export type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

export interface ComplaintKpiConfig {
  key: string;
  label: string;
  tone: KpiTone;
  sub?: string | ((summary: Record<string, any>, rows: ComplaintRecord[]) => string);
  icon?: 'total' | 'open' | 'pending' | 'resolved' | 'rejected' | 'assigned';
  /** Compute value from summary or rows */
  getValue?: (summary: Record<string, any>, rows: ComplaintRecord[]) => ReactNode;
}

export interface ComplaintTabConfig {
  key: string;
  label: string;
  /** Filter predicate on rows, or 'all' */
  filter?: (row: ComplaintRecord) => boolean;
  /** Optional key in API response holding pre-split rows for this tab */
  responseListKey?: string;
<<<<<<< HEAD
  /** Optional full column override when this tab is active */
  columns?: ComplaintColumnConfig[];
  /** Optional full column override when this tab is active in viewAll mode */
  viewAllColumns?: ComplaintColumnConfig[];
  /** Optional extra columns appended when this tab is active */
=======
  /** Optional columns override when this tab is active */
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  extraColumns?: ComplaintColumnConfig[];
  hideActionColumn?: boolean;
}

export interface ComplaintFilterConfig {
  key: string;
  label: string;
  allLabel?: string;
  /** Row property to match (defaults to key) */
  rowKey?: string;
  options?: SelectOption[];
}

export type ComplaintColumnKind =
  | 'text'
  | 'strong'
  | 'accent'
  | 'monospace'
  | 'date'
  | 'badge'
<<<<<<< HEAD
  | 'closerApproval'
=======
<<<<<<< HEAD
  | 'closerApproval'
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
  | 'image'
  | 'serialChips'
  | 'gps'
  | 'clamp'
  | 'assignSelect';

export interface ComplaintColumnConfig {
  key: string;
  header: string;
  kind?: ComplaintColumnKind;
  /** Alternative property names on row to resolve value */
  keys?: string[];
  fallback?: string;
  /** Optional secondary line below main text */
  subKey?: string;
  subPrefix?: string;
  align?: 'left' | 'center' | 'right';
  width?: number;
  /** Latitude & longitude keys for kind='gps' */
  latKey?: string;
  lngKey?: string;
  /** Map status values to badge tone + label */
  badgeMap?: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'neutral' }>;
  /** Custom export value */
  exportAccessor?: (row: ComplaintRecord, index: number) => string | number;
  /** Custom cell renderer */
  render?: (
    row: ComplaintRecord,
    helpers: {
      openLightbox: (url: string, title?: string) => void;
      openDetails: (row: ComplaintRecord) => void;
    }
  ) => ReactNode;
}

export interface ComplaintDetailGroupConfig {
  title: string;
  fields: {
    label: string;
    key?: string;
    keys?: string[];
    type?: 'text' | 'monospace' | 'phone' | 'date' | 'gps' | 'badge' | 'chips';
    latKey?: string;
    lngKey?: string;
    suffix?: string;
  }[];
}

export interface ComplaintActionFieldConfig {
  name: string;
  label: string;
<<<<<<< HEAD
  type: 'select' | 'multiselect' | 'textarea' | 'text' | 'date' | 'file' | 'email' | 'tel' | 'radio';
=======
  type: 'select' | 'textarea' | 'text' | 'date' | 'file' | 'email' | 'tel' | 'radio';
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  accept?: string;
  options?: SelectOption[];
  /** Populate options from vendors list returned by API */
  useVendorsList?: boolean;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
  /** Optional alternate FormData keys to also populate on submit when value is non-empty */
  alsoSubmitKeys?: string[];
  /** Optional alternate FormData array keys (`${key}[]`) for multiselect fields */
  alsoSubmitArrayKeys?: string[];
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
>>>>>>> fb322c754ef9a5aca6c0d9da4cf3a5a3309a3107
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de
>>>>>>> d976df31dcfbe1580253b557ea01c9c9f2da4926
}

export interface ComplaintApiEndpoints {
  /** GET endpoint returning initial form dropdown options / dynamic schema */
  formInit?: string;
  /** POST endpoint to create a complaint */
  create?: string;
  /** GET endpoint to fetch record for edit (?id= or /:id) */
  editFetch?: string | ((id: string) => string);
  /** POST/PUT endpoint to update complaint */
  update?: string | ((id: string) => string);
  /** GET endpoint to list complaints (+ optional summary/columns/tabs) */
  list?: string;
  /** GET endpoint for View All */
  viewAllList?: string;
  /** GET endpoint for dashboard summary + breakdowns */
  dashboard?: string;
  /** GET endpoint for close-complaint modal prefetch */
  closeFetch?: string | ((id: string) => string);
  /** POST endpoint for store-complaint-closure */
  closeSubmit?: string;
  /** POST endpoint for assign-vendor */
  assignVendor?: string;
  /** POST endpoint for close-status / status change */
  closeStatus?: string;
  /** Generic action endpoint fallback */
  actionSubmit?: string;
  /** DELETE endpoint */
  deleteRecord?: string | ((id: string) => string);
  /** Dynamic cascading lookup endpoints */
  lookups?: Record<string, string | ((params: Record<string, any>) => string)>;
}

export interface ComplaintDashboardBreakdownConfig {
  key: string;
  title: string;
  labelColumnHeader: string;
  labelKeys: string[];
  countKeys?: string[];
}

export interface ComplaintModuleConfig {
  id: string;
  state: string;
  stateLabel: string;
  category: string;
  categoryLabel: string;
  routes: {
    dashboard: string;
    add: string;
    view: string;
    viewAll?: string;
  };
  api: ComplaintApiEndpoints;
  form: {
    title: string;
    editTitle?: string;
    subtitle?: string;
    cardSubtitle?: string;
    submitLabel?: string;
    editSubmitLabel?: string;
    sections: ComplaintFormSectionConfig[];
  };
  table: {
    title: string;
    subtitle: string;
    cardTitle: string;
    viewAllTitle?: string;
    viewAllSubtitle?: string;
    searchPlaceholder?: string;
    exportFileBase: string;
    exportTitle: string;
    kpis: ComplaintKpiConfig[];
    tabs: ComplaintTabConfig[];
    filters?: ComplaintFilterConfig[];
    columns: ComplaintColumnConfig[];
    /** Optional columns override when rendered in View All mode */
    viewAllColumns?: ComplaintColumnConfig[];
    detailTitle?: string;
    detailGroups?: ComplaintDetailGroupConfig[];
    photoFields?: { key: string; keys?: string[]; label: string }[];
    /** Inline assign vendor config */
    inlineAssign?: {
      enabled: boolean;
      includeSelf?: boolean;
      includeOnsite?: boolean;
      rowKeys?: string[];
      payloadComplaintKey?: string;
      payloadVendorKey?: string;
      payloadStatusKey?: string;
    };
    /** Close complaint modal (store-complaint-closure) */
    closeModal?: {
      enabled: boolean;
      buttonLabel?: string;
      title?: string;
      submitLabel?: string;
      fields: ComplaintActionFieldConfig[];
    };
    /** Status approval modal (close-status / actionModal) */
    actionModal?: {
      buttonLabel: string;
      title: string;
      submitLabel?: string;
      fields: ComplaintActionFieldConfig[];
    };
    allowEdit?: boolean;
    allowDelete?: boolean;
  };
  dashboard: {
    title: string;
    subtitle: string;
    eyebrow?: string;
    breakdowns?: ComplaintDashboardBreakdownConfig[];
  };
  breadcrumbsBase: PageHeadBreadcrumb[];
}
