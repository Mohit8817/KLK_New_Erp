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
  | 'repeater'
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

export type DashboardCardTone = 'accent' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'red' | 'pink';

export interface MainPortalDashboardKpiDef {
  key: string;
  label: string;
  tone?: DashboardCardTone;
  unit?: string;
  getValue: (payload: Record<string, any>, merged: Record<string, any>) => string | number;
  getSub?: (payload: Record<string, any>, merged: Record<string, any>) => string;
  getBadge?: (payload: Record<string, any>, merged: Record<string, any>) => string | undefined;
  statusKey?: string;
  route?: string;
}

export type MainPortalDashboardChartDef =
  | {
      key: string;
      type: 'bar';
      title: string;
      subtitle?: string;
      dataKey: string;
      drillMode?: 'district' | 'project' | 'phase';
      maxItems?: number;
      filterEmptyLabel?: boolean;
      getLabel: (row: Record<string, any>) => string;
      series: Array<{ key: string; label: string; color: string; getValue?: (row: Record<string, any>) => number }>;
    }
  | {
      key: string;
      type: 'donut';
      title: string;
      subtitle?: string;
      centerLabel: string;
      getCenterValue: (payload: Record<string, any>, merged: Record<string, any>) => string | number;
      segments: Array<{
        label: string;
        color: string;
        statusKey?: string;
        getValue: (payload: Record<string, any>, merged: Record<string, any>) => number;
      }>;
    }
  | {
      key: string;
      type: 'line';
      title: string;
      subtitle?: string;
      dataKey: string;
      fallbackDataKey?: string;
      maxItems?: number;
      getLabel: (row: Record<string, any>, idx: number) => string;
      series: Array<{
        key: string;
        label: string;
        color: string;
        dashed?: boolean;
        getValue?: (row: Record<string, any>) => number;
      }>;
    };

export interface MainPortalDashboardTableColDef {
  key: string;
  header: string;
  numeric?: boolean;
  bold?: boolean;
  accent?: boolean;
  color?: string;
  footerColor?: string;
  statusKey?: string;
  getValue: (row: Record<string, any>, idx: number) => string | number;
  renderCell?: (
    row: Record<string, any>,
    idx: number,
    drill: (statusKey: string, desc: string) => void
  ) => ReactNode;
  getFooterValue?: (filteredRows: Record<string, any>[], payload: Record<string, any>) => ReactNode;
}

export interface MainPortalDashboardTableTabDef {
  key: string;
  label: string;
  title: string;
  subtitle?: string;
  dataKey: string;
  fallbackDataKey?: string;
  showSrNo?: boolean;
  skipDistrictFilter?: boolean;
  minWidth?: number;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  hideSearch?: boolean;
  hideExport?: boolean;
  drillMode?: 'district' | 'block' | 'vendor' | 'phase' | 'lot' | 'division' | 'volume' | 'project' | 'wono';
  getDrillValue?: (row: Record<string, any>) => string;
  getRowLabel?: (row: Record<string, any>) => string;
  getRowKey?: (row: Record<string, any>, idx: number) => string;
  rowDrillStatusKey?: string;
  onRowClick?: (row: Record<string, any>) => void;
  totalLabel?: string | ((filteredRows: Record<string, any>[]) => string);
  extraHeadRows?: ReactNode;
  columns: MainPortalDashboardTableColDef[];
}

export interface MainPortalDashboardTableSectionDef {
  id: string;
  eyebrow: string;
  searchPlaceholder?: string;
  tabs: MainPortalDashboardTableTabDef[];
}

export interface MainPortalDashboardMilestoneDef {
  label: string;
  color: string;
  statusKey?: string;
  getValue: (payload: Record<string, any>, merged: Record<string, any>) => number;
  getTotal: (payload: Record<string, any>, merged: Record<string, any>) => number;
}

export interface MainPortalDashboardConfig {
  notice?: (payload: Record<string, any>, merged: Record<string, any>) => string;
  extraFilters?: Array<'bank' | 'year'>;
  skipVolumeParam?: boolean;
  totalKey?: string;
  doneKey?: string;
  pendingKey?: string;
  kpis: MainPortalDashboardKpiDef[];
  charts?: MainPortalDashboardChartDef[];
  milestones?: MainPortalDashboardMilestoneDef[];
  tableSections: MainPortalDashboardTableSectionDef[];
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
  dashboard?: MainPortalDashboardConfig;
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
    allowView?: boolean;
    allowEdit?: boolean;
    allowDelete?: boolean;
  };
}
