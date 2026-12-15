import type { ReactNode } from 'react';
import type { PageHeadBreadcrumb } from '../../shell/PageHead';
import type { MainPortalApiEndpoints } from '../Main_Portal_APIS';

export type MainPortalRecord = Record<string, any>;

export interface SelectOption {
  value: string;
  label: string;
  meta?: Record<string, any>;
}

export type MainPortalFieldType =
  | 'text'
  | 'number'
  | 'tel'
  | 'email'
  | 'date'
  | 'select'
  | 'textarea'
  | 'file'
  | 'radio'
  | 'readonly';

export interface MainPortalFormFieldConfig {
  name: string;
  label: string;
  type: MainPortalFieldType;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  defaultValue?: string;
  dateFormat?: 'Y-m-d' | 'd-m-Y';
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  helperText?: string;
  accept?: string;
  maxSizeMb?: number;
  colSpan?: 1 | 2 | 'full';
  rows?: number;
  options?: SelectOption[] | string[];
  optionsKey?: string;
  optionValueKey?: string;
  optionLabelKey?: string;
  dependsOn?: string[];
  loadOptions?: (values: Record<string, any>) => Promise<SelectOption[]>;
  visibleWhen?: (values: Record<string, any>, isEditing: boolean) => boolean;
}

export interface MainPortalFormSectionConfig {
  id: string;
  title: string;
  pillLabel?: string;
  description?: string;
  columns?: 1 | 2 | 3 | 4;
  fields: MainPortalFormFieldConfig[];
}

export type KpiTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet';

export interface MainPortalKpiConfig {
  key: string;
  label: string;
  tone: KpiTone;
  icon?: 'total' | 'active' | 'pending' | 'completed' | 'dispatch' | 'alert';
  unit?: string;
  getValue: (summary: Record<string, any>, rows: MainPortalRecord[]) => string | number;
  sub?: string | ((summary: Record<string, any>, rows: MainPortalRecord[]) => string);
}

export interface MainPortalColumnConfig {
  key: string;
  header: string;
  keys?: string[];
  kind?: 'text' | 'strong' | 'accent' | 'monospace' | 'badge' | 'clamp' | 'image' | 'date' | 'serial_list' | 'billing_doc';
  badgeMap?: Record<
    string,
    { label: string; tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent' }
  >;
  render?: (row: MainPortalRecord) => ReactNode;
  exportAccessor?: (row: MainPortalRecord) => string;
}

export interface MainPortalTabConfig {
  key: string;
  label: string;
  responseListKey?: string;
  filter: (row: MainPortalRecord) => boolean;
}

export interface MainPortalFilterConfig {
  key: string;
  label: string;
  placeholder?: string;
  fieldKeys: string[];
}

export interface MainPortalQuickLink {
  label: string;
  to: string;
  tone?: 'primary' | 'secondary';
}

export interface MainPortalDetailField {
  label: string;
  keys: string[];
  isMedia?: boolean;
}

export interface MainPortalDetailGroupConfig {
  title: string;
  fields: MainPortalDetailField[];
}

export interface MainPortalModuleConfig {
  key: string;
  state: string;
  stateLabel: string;
  category: string;
  subCategory?: string;
  title: string;
  subtitle: string;
  mode: 'dashboard' | 'form' | 'table' | 'upload';
  route: string;
  addRoute?: string;
  viewRoute?: string;
  uploadRoute?: string;
  dashboardRoute?: string;
  apis: MainPortalApiEndpoints;
  breadcrumbs: PageHeadBreadcrumb[];
  kpis?: MainPortalKpiConfig[];
  quickLinks?: MainPortalQuickLink[];
  form?: {
    submitLabel?: string;
    resetLabel?: string;
    isBulkUpload?: boolean;
    sampleHeaders?: string[];
    sampleFilename?: string;
    sections: MainPortalFormSectionConfig[];
  };
  table?: {
    searchPlaceholder?: string;
    emptyTitle?: string;
    emptyMessage?: string;
    rowIdKey?: string;
    tabs?: MainPortalTabConfig[];
    filters?: MainPortalFilterConfig[];
    columns: MainPortalColumnConfig[];
    detailGroups?: MainPortalDetailGroupConfig[];
    allowActions?: boolean;
    allowEdit?: boolean;
    allowDelete?: boolean;
  };
}
