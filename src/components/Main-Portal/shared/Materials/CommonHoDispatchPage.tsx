import { useMemo } from 'react';
import { MainPortalFormTemplate } from '../MainPortalFormTemplate';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import type { MainPortalModuleConfig } from '../mainPortalTypes';
import { getMaterialRoutes, getMaterialStateLabel } from './commonMaterialsShared';

export type HoDispatchType = 'sim' | 'panel' | 'battery' | 'imei';

const HO_DISPATCH_META: Record<
  HoDispatchType,
  {
    title: string;
    subtitle: string;
    breadcrumbLabel: string;
    submitLabel: string;
    sectionTitle: string;
    fieldName: string;
    fieldLabel: string;
    sampleHeaders: string[];
    sampleFilename: string;
    routeKey: 'hoSim' | 'hoPanel' | 'hoBattery' | 'hoImei';
    api: (typeof COMMON_MATERIALS_API.HO_DISPATCH)[keyof typeof COMMON_MATERIALS_API.HO_DISPATCH];
  }
> = {
  sim: {
    title: 'Dispatch Sim No',
    subtitle: 'Bulk import HO SIM numbers from Excel / CSV',
    breadcrumbLabel: 'Dispatch Sim No',
    submitLabel: 'Import SIM Numbers',
    sectionTitle: 'Upload SIM Number Excel / CSV',
    fieldName: 'ho_sim_no',
    fieldLabel: 'SIM Number Excel / CSV File',
    sampleHeaders: ['sim_no', 'telecom_operator', 'dispatch_date'],
    sampleFilename: 'ho_sim_dispatch_sample.csv',
    routeKey: 'hoSim',
    api: COMMON_MATERIALS_API.HO_DISPATCH.SIM_IMPORT,
  },
  panel: {
    title: 'Dispatch Panel No',
    subtitle: 'Bulk import HO Panel serial numbers from Excel / CSV',
    breadcrumbLabel: 'Dispatch Panel No',
    submitLabel: 'Import Panel Numbers',
    sectionTitle: 'Upload Panel Number Excel / CSV',
    fieldName: 'ho_panel_no',
    fieldLabel: 'Panel Number Excel / CSV File',
    sampleHeaders: ['panel_no', 'make', 'wattage'],
    sampleFilename: 'ho_panel_dispatch_sample.csv',
    routeKey: 'hoPanel',
    api: COMMON_MATERIALS_API.HO_DISPATCH.PANEL_IMPORT,
  },
  battery: {
    title: 'Dispatch Battery No',
    subtitle: 'Bulk import HO Battery serial numbers from Excel / CSV',
    breadcrumbLabel: 'Dispatch Battery No',
    submitLabel: 'Import Battery Numbers',
    sectionTitle: 'Upload Battery Number Excel / CSV',
    fieldName: 'ho_battery_no',
    fieldLabel: 'Battery Number Excel / CSV File',
    sampleHeaders: ['battery_no', 'make', 'capacity'],
    sampleFilename: 'ho_battery_dispatch_sample.csv',
    routeKey: 'hoBattery',
    api: COMMON_MATERIALS_API.HO_DISPATCH.BATTERY_IMPORT,
  },
  imei: {
    title: 'Dispatch IMEI No',
    subtitle: 'Bulk import HO IMEI numbers from Excel / CSV',
    breadcrumbLabel: 'Dispatch IMEI No',
    submitLabel: 'Import IMEI Numbers',
    sectionTitle: 'Upload IMEI Number Excel / CSV',
    fieldName: 'ho_imei_no',
    fieldLabel: 'IMEI Number Excel / CSV File',
    sampleHeaders: ['imei_no', 'device_model', 'dispatch_date'],
    sampleFilename: 'ho_imei_dispatch_sample.csv',
    routeKey: 'hoImei',
    api: COMMON_MATERIALS_API.HO_DISPATCH.IMEI_IMPORT,
  },
};

export function CommonHoDispatchPage({
  state,
  type,
}: {
  state: string;
  type: HoDispatchType;
}) {
  const stateLabel = getMaterialStateLabel(state);
  const routes = getMaterialRoutes(state);
  const meta = HO_DISPATCH_META[type];

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `${state}.materials.ho-dispatch.${type}`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: meta.title,
      subtitle: meta.subtitle,
      mode: 'upload',
      route: routes[meta.routeKey],
      apis: meta.api,
      breadcrumbs: [
        { label: 'Home', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: 'Materials Detail • HO Dispatch' },
        { label: meta.breadcrumbLabel },
      ],
      form: {
        isBulkUpload: true,
        submitLabel: meta.submitLabel,
        sampleHeaders: meta.sampleHeaders,
        sampleFilename: meta.sampleFilename,
        sections: [
          {
            id: `ho-${type}`,
            title: meta.sectionTitle,
            pillLabel: `field: ${meta.fieldName}`,
            columns: 1,
            fields: [
              {
                name: meta.fieldName,
                label: meta.fieldLabel,
                type: 'file',
                required: true,
                colSpan: 'full',
                accept: '.xlsx,.xls,.csv',
                helperText: 'Accepted formats: .xlsx, .xls, .csv (Max 10 MB)',
              },
            ],
          },
        ],
      },
    }),
    [meta, routes, state, stateLabel, type]
  );

  return <MainPortalFormTemplate config={config} />;
}

export default CommonHoDispatchPage;
