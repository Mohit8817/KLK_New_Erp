import { useMemo } from 'react';
import { MainPortalFormTemplate } from '../MainPortalFormTemplate';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import type { MainPortalModuleConfig } from '../mainPortalTypes';
import { getMaterialRoutes, getMaterialStateLabel } from './commonMaterialsShared';

export function CommonProductFormPage({ state }: { state: string }) {
  const stateLabel = getMaterialStateLabel(state);
  const routes = getMaterialRoutes(state);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `${state}.materials.products.add`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Products Detail',
      title: 'Add Product',
      subtitle: 'Add material or equipment item to warehouse stock',
      mode: 'form',
      route: routes.productsAdd,
      viewRoute: routes.productsView,
      apis: COMMON_MATERIALS_API.PRODUCTS_DETAIL,
      breadcrumbs: [
        { label: 'Home', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: 'Materials Detail • Products Detail', href: routes.productsView },
        { label: 'Add Product' },
      ],
      form: {
        submitLabel: 'Save Product',
        sections: [
          {
            id: 'product-detail',
            title: 'Product Information',
            columns: 2,
            fields: [
              {
                name: 'category',
                label: 'Category',
                type: 'text',
                required: true,
                placeholder: 'e.g. Battery, Solar Panel, Inverter',
              },
              { name: 'name', label: 'Product Name', type: 'text', required: true },
              { name: 'make', label: 'Make / Brand', type: 'text', required: true },
              {
                name: 'warehouse',
                label: 'Warehouse',
                type: 'select',
                required: true,
                optionsKey: 'warehouses',
              },
              {
                name: 'capacity',
                label: 'Capacity / Spec',
                type: 'text',
                required: true,
                placeholder: 'e.g. 30Ah / 540Wp',
              },
              { name: 'quantity', label: 'Quantity', type: 'number', required: true, min: 0 },
              {
                name: 'units',
                label: 'Units',
                type: 'select',
                required: true,
                options: ['Nos', 'Set', 'Meter', 'Kg', 'Box', 'Pcs'],
              },
              {
                name: 'image',
                label: 'Product Image',
                type: 'file',
                colSpan: 'full',
                accept: '.jpg,.jpeg,.png,.webp',
                helperText: 'JPG, PNG or WEBP (Max 5 MB)',
              },
            ],
          },
        ],
      },
    }),
    [routes, state, stateLabel]
  );

  return <MainPortalFormTemplate config={config} />;
}

export default CommonProductFormPage;
