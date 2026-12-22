import type { MainPortalModuleConfig } from '../mainPortalTypes';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import { DEFAULT_MAIN_KPIS, buildUploadFormSections } from './sharedHelpers';
import {
  MATERIAL_BINARY_BADGE_MAP,
  MATERIAL_STATUS_BADGE_MAP,
  formatDriverDetail,
  formatMaterialProducts,
  getMaterialRoutes,
  resolveDispatchBy,
} from '../Materials/commonMaterialsShared';

/**
 * Shared Materials Detail config factory
 * Used identically across all states: Kashmir, Jammu, Himachal, Assam, Bihar,
 * Jharkhand, Karnataka, Arunachal, Punjab, Maharashtra, Tripura, Goa, UP.
 * All endpoints come from COMMON_MATERIALS_API (/api/materials/* — state-free).
 */

export interface MaterialsConfigParams {
  state: string;
  stateLabel: string;
  districts: string[];
  apis?: any;
  crumb: (category: string, label: string) => { label: string; href?: string; to?: string }[];
}

export function createMaterialsConfigs(params: MaterialsConfigParams): Record<string, MainPortalModuleConfig> {
  const { state, stateLabel, districts, crumb } = params;
  const routes = getMaterialRoutes(state);
  const materialsCrumb = (sub: string) => crumb('Materials Detail', sub);

  return {
    // ═══════════════════════════════════════════════════════════════════════════
    // HO DISPATCH - Bulk Upload Forms
    // ═══════════════════════════════════════════════════════════════════════════
    [`${state}.materials.ho-dispatch.sim`]: {
      key: `${state}.materials.ho-dispatch.sim`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Dispatch Sim No',
      subtitle: 'Bulk import HO SIM numbers from Excel / CSV',
      mode: 'upload',
      route: routes.hoSim,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.SIM_IMPORT,
      breadcrumbs: materialsCrumb('Dispatch Sim No'),
      form: {
        isBulkUpload: true,
        submitLabel: 'Import SIM Numbers',
        sampleHeaders: ['sim_no', 'telecom_operator', 'dispatch_date'],
        sampleFilename: 'ho_sim_dispatch_sample.csv',
        sections: [
          {
            id: 'ho-sim',
            title: 'Upload SIM Number Excel / CSV',
            pillLabel: 'field: ho_sim_no',
            columns: 1,
            fields: [
              {
                name: 'ho_sim_no',
                label: 'SIM Number Excel / CSV File',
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
    },

    [`${state}.materials.ho-dispatch.panel`]: {
      key: `${state}.materials.ho-dispatch.panel`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Dispatch Panel No',
      subtitle: 'Bulk import HO Panel serial numbers from Excel / CSV',
      mode: 'upload',
      route: routes.hoPanel,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.PANEL_IMPORT,
      breadcrumbs: materialsCrumb('Dispatch Panel No'),
      form: {
        isBulkUpload: true,
        submitLabel: 'Import Panel Numbers',
        sampleHeaders: ['panel_no', 'make', 'wattage'],
        sampleFilename: 'ho_panel_dispatch_sample.csv',
        sections: [
          {
            id: 'ho-panel',
            title: 'Upload Panel Number Excel / CSV',
            pillLabel: 'field: ho_panel_no',
            columns: 1,
            fields: [
              {
                name: 'ho_panel_no',
                label: 'Panel Number Excel / CSV File',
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
    },

    [`${state}.materials.ho-dispatch.battery`]: {
      key: `${state}.materials.ho-dispatch.battery`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Dispatch Battery No',
      subtitle: 'Bulk import HO Battery serial numbers from Excel / CSV',
      mode: 'upload',
      route: routes.hoBattery,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.BATTERY_IMPORT,
      breadcrumbs: materialsCrumb('Dispatch Battery No'),
      form: {
        isBulkUpload: true,
        submitLabel: 'Import Battery Numbers',
        sampleHeaders: ['battery_no', 'make', 'capacity'],
        sampleFilename: 'ho_battery_dispatch_sample.csv',
        sections: [
          {
            id: 'ho-battery',
            title: 'Upload Battery Number Excel / CSV',
            pillLabel: 'field: ho_battery_no',
            columns: 1,
            fields: [
              {
                name: 'ho_battery_no',
                label: 'Battery Number Excel / CSV File',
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
    },

    [`${state}.materials.ho-dispatch.imei`]: {
      key: `${state}.materials.ho-dispatch.imei`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Dispatch IMEI No',
      subtitle: 'Bulk import HO IMEI numbers from Excel / CSV',
      mode: 'upload',
      route: routes.hoImei,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.IMEI_IMPORT,
      breadcrumbs: materialsCrumb('Dispatch IMEI No'),
      form: {
        isBulkUpload: true,
        submitLabel: 'Import IMEI Numbers',
        sampleHeaders: ['imei_no', 'device_model', 'dispatch_date'],
        sampleFilename: 'ho_imei_dispatch_sample.csv',
        sections: [
          {
            id: 'ho-imei',
            title: 'Upload IMEI Number Excel / CSV',
            pillLabel: 'field: ho_imei_no',
            columns: 1,
            fields: [
              {
                name: 'ho_imei_no',
                label: 'IMEI Number Excel / CSV File',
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
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // HO DISPATCH - Bulk Import Variants
    // ═══════════════════════════════════════════════════════════════════════════
    [`${state}.materials.ho-dispatch.sim-import`]: {
      key: `${state}.materials.ho-dispatch.sim-import`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Import SIM No (Bulk)',
      subtitle: 'Bulk import SIM numbers from Excel/CSV for HO Dispatch',
      mode: 'upload',
      route: `/main-portal/${state}/materials/ho-dispatch/sim-import`,
      viewRoute: routes.hoSim,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.SIM_IMPORT,
      breadcrumbs: materialsCrumb('Import SIM No (Bulk)'),
      form: {
        isBulkUpload: true,
        sampleHeaders: ['sim_no', 'telecom_operator', 'dispatch_date', 'challan_no', 'district', 'remarks'],
        sampleFilename: 'ho-sim-import-template.csv',
        sections: buildUploadFormSections(
          'HO SIM No. Bulk Import',
          'sim_no, telecom_operator, dispatch_date, challan_no, district, remarks',
          districts
        ),
      },
    },

    [`${state}.materials.ho-dispatch.panel-import`]: {
      key: `${state}.materials.ho-dispatch.panel-import`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Import Panel No (Bulk)',
      subtitle: 'Bulk import Panel serial numbers from Excel/CSV for HO Dispatch',
      mode: 'upload',
      route: `/main-portal/${state}/materials/ho-dispatch/panel-import`,
      viewRoute: routes.hoPanel,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.PANEL_IMPORT,
      breadcrumbs: materialsCrumb('Import Panel No (Bulk)'),
      form: {
        isBulkUpload: true,
        sampleHeaders: ['panel_no', 'wattage', 'dispatch_date', 'challan_no', 'district', 'remarks'],
        sampleFilename: 'ho-panel-import-template.csv',
        sections: buildUploadFormSections(
          'HO Panel No. Bulk Import',
          'panel_no, wattage, dispatch_date, challan_no, district, remarks',
          districts
        ),
      },
    },

    [`${state}.materials.ho-dispatch.battery-import`]: {
      key: `${state}.materials.ho-dispatch.battery-import`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Import Battery No (Bulk)',
      subtitle: 'Bulk import Battery serial numbers from Excel/CSV for HO Dispatch',
      mode: 'upload',
      route: `/main-portal/${state}/materials/ho-dispatch/battery-import`,
      viewRoute: routes.hoBattery,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.BATTERY_IMPORT,
      breadcrumbs: materialsCrumb('Import Battery No (Bulk)'),
      form: {
        isBulkUpload: true,
        sampleHeaders: ['battery_no', 'battery_capacity', 'dispatch_date', 'challan_no', 'district', 'remarks'],
        sampleFilename: 'ho-battery-import-template.csv',
        sections: buildUploadFormSections(
          'HO Battery No. Bulk Import',
          'battery_no, battery_capacity, dispatch_date, challan_no, district, remarks',
          districts
        ),
      },
    },

    [`${state}.materials.ho-dispatch.imei-import`]: {
      key: `${state}.materials.ho-dispatch.imei-import`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'HO Dispatch',
      title: 'Import IMEI No (Bulk)',
      subtitle: 'Bulk import IMEI numbers from Excel/CSV for HO Dispatch',
      mode: 'upload',
      route: `/main-portal/${state}/materials/ho-dispatch/imei-import`,
      viewRoute: routes.hoImei,
      apis: COMMON_MATERIALS_API.HO_DISPATCH.IMEI_IMPORT,
      breadcrumbs: materialsCrumb('Import IMEI No (Bulk)'),
      form: {
        isBulkUpload: true,
        sampleHeaders: ['imei_no', 'device_type', 'dispatch_date', 'challan_no', 'district', 'remarks'],
        sampleFilename: 'ho-imei-import-template.csv',
        sections: buildUploadFormSections(
          'HO IMEI No. Bulk Import',
          'imei_no, device_type, dispatch_date, challan_no, district, remarks',
          districts
        ),
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // PRODUCTS DETAIL
    // ═══════════════════════════════════════════════════════════════════════════
    [`${state}.materials.products.add`]: {
      key: `${state}.materials.products.add`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Products Detail',
      title: 'Add Product Data',
      subtitle: 'Add material or equipment item to warehouse stock',
      mode: 'form',
      route: routes.productsAdd,
      viewRoute: routes.productsView,
      apis: COMMON_MATERIALS_API.PRODUCTS_DETAIL,
      breadcrumbs: crumb('Materials Detail • Products Detail', 'Add Product Data'),
      form: {
        submitLabel: 'Save Product',
        sections: [
          {
            id: 'product-detail',
            title: 'Product Information',
            columns: 2,
            fields: [
              { name: 'category', label: 'Category', type: 'text', required: true, maxLength: 255, placeholder: 'e.g. Battery, Solar Panel, Inverter' },
              { name: 'name', label: 'Name', type: 'text', required: true, maxLength: 255 },
              { name: 'make', label: 'Maker', type: 'text', required: true, maxLength: 255 },
              { name: 'warehouse', label: 'Warehouse', type: 'select', required: true, options: ['Muzaffarpur', 'Vaishali', 'Pandaul', 'Patna'], optionsKey: 'warehouses' },
              { name: 'capacity', label: 'Capacity', type: 'text', required: true, maxLength: 255, placeholder: 'e.g. 30Ah / 540Wp' },
              { name: 'quantity', label: 'Quantity', type: 'number', required: true, min: 0, step: 'any' },
              { name: 'units', label: 'Units', type: 'select', required: true, options: ['Nos', 'Set', 'Meter', 'Kg', 'Box', 'Pcs'] },
              { name: 'image', label: 'Upload Image', type: 'file', colSpan: 'full', accept: '.jpg,.jpeg,.png,.webp', helperText: 'JPG, JPEG, PNG or WEBP (Max 5 MB)' },
            ],
          },
        ],
      },
    },

    [`${state}.materials.products.view`]: {
      key: `${state}.materials.products.view`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Products Detail',
      title: 'View Product Data',
      subtitle: 'Warehouse product inventory & live stock',
      mode: 'table',
      route: routes.productsView,
      addRoute: routes.productsAdd,
      apis: COMMON_MATERIALS_API.PRODUCTS_DETAIL,
      breadcrumbs: crumb('Materials Detail • Products Detail', 'View Product Data'),
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        allowEdit: true,
        filters: [
          { key: 'warehouse', label: 'Warehouse', fieldKeys: ['warehouse'] },
          { key: 'category', label: 'Category', fieldKeys: ['category'] },
        ],
        columns: [
          { key: 'name', header: 'Name', keys: ['name', 'product_name'], kind: 'strong' },
          { key: 'image', header: 'Product Image', keys: ['image_url', 'image'], kind: 'image' },
          { key: 'category', header: 'Category', keys: ['category'] },
          { key: 'make', header: 'Maker', keys: ['make'] },
          { key: 'warehouse', header: 'Warehouse', keys: ['warehouse'], kind: 'strong' },
          { key: 'capacity', header: 'Capacity', keys: ['capacity'] },
          { key: 'quantity', header: 'Quantity', keys: ['quantity', 'stock', 'opening_stock', 'qty'] },
          { key: 'units', header: 'Units', keys: ['units', 'unit'] },
          { key: 'created_at', header: 'Current Time', keys: ['current_time', 'created_at', 'updated_at'], kind: 'date' },
          { key: 'status', header: 'Status', keys: ['status'], kind: 'badge', badgeMap: MATERIAL_BINARY_BADGE_MAP },
        ],
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // REQUEST DETAILS
    // ═══════════════════════════════════════════════════════════════════════════
    [`${state}.materials.request.add`]: {
      key: `${state}.materials.request.add`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Request Details',
      title: 'Add Product Request Data',
      subtitle: 'Request multiple warehouse products with quantities & units',
      mode: 'form',
      route: routes.requestAdd,
      viewRoute: routes.requestView,
      apis: COMMON_MATERIALS_API.REQUEST_DETAILS,
      breadcrumbs: crumb('Materials Detail • Request Details', 'Add Request'),
      form: { sections: [] },
    },

    [`${state}.materials.request.view`]: {
      key: `${state}.materials.request.view`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Request Details',
      title: 'View Product Request Data',
      subtitle: 'View Product Request Data',
      mode: 'table',
      route: routes.requestView,
      addRoute: routes.requestAdd,
      apis: COMMON_MATERIALS_API.REQUEST_DETAILS,
      breadcrumbs: crumb('Materials Detail • Request Details', 'View Request'),
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        allowEdit: false,
        tabs: [
          { key: 'all', label: 'All Requests', filter: () => true },
          { key: 'pending', label: 'Pending', filter: (r) => String(r.status ?? '0') === '0' },
          { key: 'accepted', label: 'Accepted', filter: (r) => String(r.status ?? '0') === '1' },
          { key: 'rejected', label: 'Rejected', filter: (r) => String(r.status ?? '0') === '2' },
        ],
        filters: [{ key: 'warehouse', label: 'Warehouse', fieldKeys: ['warehouse'] }],
        columns: [
          { key: 'required_date', header: 'Required Date', keys: ['required_date', 'created_at'], kind: 'date' },
          { key: 'warehouse', header: 'Warehouse', keys: ['warehouse'], kind: 'strong' },
          { key: 'remarks', header: 'Remarks', keys: ['remarks'] },
          { key: 'products', header: 'Product', render: formatMaterialProducts, exportAccessor: formatMaterialProducts },
          { key: 'status', header: 'Status', keys: ['status'], kind: 'badge', badgeMap: MATERIAL_STATUS_BADGE_MAP },
        ],
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // DISPATCH DETAILS
    // ═══════════════════════════════════════════════════════════════════════════
    [`${state}.materials.dispatch.inhouse`]: {
      key: `${state}.materials.dispatch.inhouse`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Dispatch Details',
      title: 'Add Inhouse Dispatch Data',
      subtitle: 'Create an internal warehouse-to-warehouse dispatch',
      mode: 'form',
      route: routes.inhouseAdd,
      viewRoute: routes.inhouseView,
      apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.INHOUSE_DISPATCH,
      breadcrumbs: crumb('Materials Detail • Dispatch Details', 'Inhouse Dispatch'),
      form: { sections: [] },
    },

    [`${state}.materials.dispatch.view-inhouse`]: {
      key: `${state}.materials.dispatch.view-inhouse`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Dispatch Details',
      title: 'Inhouse Dispatch Product Data',
      subtitle: 'Dispatch Product Data',
      mode: 'table',
      route: routes.inhouseView,
      addRoute: routes.inhouseAdd,
      apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.VIEW_INHOUSE,
      breadcrumbs: crumb('Materials Detail • Dispatch Details', 'View Inhouse'),
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        allowEdit: false,
        filters: [{ key: 'warehouse', label: 'Warehouse', fieldKeys: ['warehouse'] }],
        columns: [
          { key: 'datedispatch', header: 'Date', keys: ['datedispatch', 'dispatch_date', 'created_at'], kind: 'date' },
          { key: 'driver_detail', header: 'Driver Detail', render: formatDriverDetail, exportAccessor: formatDriverDetail },
          { key: 'status', header: 'Status', keys: ['status'], kind: 'badge', badgeMap: MATERIAL_STATUS_BADGE_MAP },
          { key: 'dispatch_by', header: 'Dispacth By', render: resolveDispatchBy, exportAccessor: resolveDispatchBy },
          { key: 'products', header: 'Product', render: formatMaterialProducts, exportAccessor: formatMaterialProducts },
        ],
      },
    },

    [`${state}.materials.dispatch.product`]: {
      key: `${state}.materials.dispatch.product`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Dispatch Details',
      title: 'Add Outer Dispatch Data',
      subtitle: 'Dispatch products from warehouse to project site',
      mode: 'form',
      route: routes.outerAdd,
      viewRoute: routes.outerView,
      apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.PRODUCT_DISPATCH,
      breadcrumbs: crumb('Materials Detail • Dispatch Details', 'Product Dispatch'),
      form: { sections: [] },
    },

    [`${state}.materials.dispatch.view-outer`]: {
      key: `${state}.materials.dispatch.view-outer`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Dispatch Details',
      title: 'View Dispatch Product Data',
      subtitle: 'Dispatch Product Data',
      mode: 'table',
      route: routes.outerView,
      addRoute: routes.outerAdd,
      apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.VIEW_OUTER,
      breadcrumbs: crumb('Materials Detail • Dispatch Details', 'View Outer'),
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        allowEdit: false,
        filters: [{ key: 'warehouse', label: 'Warehouse', fieldKeys: ['warehouse', 'd_warehouse'] }],
        columns: [
          { key: 'datedispatch', header: 'Date', keys: ['datedispatch', 'dispatch_date', 'created_at'], kind: 'date' },
          { key: 'driver_detail', header: 'Driver Detail', render: formatDriverDetail, exportAccessor: formatDriverDetail },
          { key: 'status', header: 'Status', keys: ['status'], kind: 'badge', badgeMap: MATERIAL_STATUS_BADGE_MAP },
          { key: 'dispatch_by', header: 'Dispacth By', render: resolveDispatchBy, exportAccessor: resolveDispatchBy },
          { key: 'remarks', header: 'Remarks', keys: ['remarks'] },
          { key: 'products', header: 'Product', render: formatMaterialProducts, exportAccessor: formatMaterialProducts },
        ],
      },
    },
  };
}
