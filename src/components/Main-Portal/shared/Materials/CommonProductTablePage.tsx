import { useMemo } from 'react';
import { MainPortalTableTemplate } from '../MainPortalTableTemplate';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import type { MainPortalModuleConfig } from '../mainPortalTypes';
import { DEFAULT_MAIN_KPIS } from '../configs/sharedHelpers';
import {
  MATERIAL_BINARY_BADGE_MAP,
  getMaterialRoutes,
  getMaterialStateLabel,
} from './commonMaterialsShared';

export function CommonProductTablePage({ state }: { state: string }) {
  const stateLabel = getMaterialStateLabel(state);
  const routes = getMaterialRoutes(state);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `${state}.materials.products.view`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Products Detail',
      title: 'View Product',
      subtitle: 'Warehouse product inventory & live stock',
      mode: 'table',
      route: routes.productsView,
      addRoute: routes.productsAdd,
      apis: COMMON_MATERIALS_API.PRODUCTS_DETAIL,
      breadcrumbs: [
        { label: 'Home', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: 'Materials Detail • Products Detail' },
        { label: 'View Product' },
      ],
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        allowEdit: true,
        filters: [
          { key: 'warehouse', label: 'Warehouse', fieldKeys: ['warehouse'] },
          { key: 'category', label: 'Category', fieldKeys: ['category'] },
        ],
        columns: [
          { key: 'id', header: 'ID', keys: ['id'], kind: 'accent' },
          { key: 'name', header: 'Product Name', keys: ['name', 'product_name'], kind: 'strong' },
          { key: 'category', header: 'Category', keys: ['category'] },
          { key: 'make', header: 'Make', keys: ['make'] },
          { key: 'warehouse', header: 'Warehouse', keys: ['warehouse'], kind: 'strong' },
          { key: 'capacity', header: 'Capacity', keys: ['capacity'] },
          { key: 'quantity', header: 'Stock Qty', keys: ['quantity', 'stock', 'opening_stock', 'qty'] },
          { key: 'units', header: 'Units', keys: ['units', 'unit'] },
          { key: 'image', header: 'Image', keys: ['image_url', 'image'], kind: 'image' },
          { key: 'status', header: 'Status', keys: ['status'], kind: 'badge', badgeMap: MATERIAL_BINARY_BADGE_MAP },
        ],
      },
    }),
    [routes, state, stateLabel]
  );

  return <MainPortalTableTemplate config={config} />;
}

export default CommonProductTablePage;
