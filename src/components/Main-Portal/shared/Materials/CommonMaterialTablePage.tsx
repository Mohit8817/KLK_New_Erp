import { useMemo } from 'react';
import { MainPortalTableTemplate } from '../MainPortalTableTemplate';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import type { MainPortalModuleConfig } from '../mainPortalTypes';
import {
  DEFAULT_MAIN_KPIS,
} from '../configs/sharedHelpers';
import {
  MATERIAL_STATUS_BADGE_MAP,
  formatDriverDetail,
  formatMaterialProducts,
  getMaterialStateLabel,
  resolveDispatchBy,
  type MaterialOrderMode,
} from './commonMaterialsShared';

export function CommonMaterialTablePage({
  state,
  mode,
}: {
  state: string;
  mode: MaterialOrderMode;
}) {
  const stateLabel = getMaterialStateLabel(state);

  const config = useMemo<MainPortalModuleConfig>(() => {
    if (mode === 'request') {
      return {
        key: `${state}.materials.request.view`,
        state,
        stateLabel,
        category: 'Materials Detail',
        subCategory: 'Request Details',
        title: 'View Product Request Data',
        subtitle: 'View Product Request Data',
        mode: 'table',
        route: `/main-portal/${state}/materials/request/view`,
        addRoute: `/main-portal/${state}/materials/request/add`,
        apis: COMMON_MATERIALS_API.REQUEST_DETAILS,
        breadcrumbs: [
          { label: 'Home', href: '/' },
          { label: stateLabel, href: `/state/${state}` },
          { label: 'View Product Request Data' },
        ],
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
      };
    }

    if (mode === 'inhouse') {
      return {
        key: `${state}.materials.dispatch.view-inhouse`,
        state,
        stateLabel,
        category: 'Materials Detail',
        subCategory: 'Dispatch Details',
        title: 'Inhouse Dispatch Product Data',
        subtitle: 'Dispatch Product Data',
        mode: 'table',
        route: `/main-portal/${state}/materials/dispatch/view-inhouse`,
        addRoute: `/main-portal/${state}/materials/dispatch/inhouse`,
        apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.VIEW_INHOUSE,
        breadcrumbs: [
          { label: 'Home', href: '/' },
          { label: stateLabel, href: `/state/${state}` },
          { label: 'Inhouse Dispatch Product Data' },
        ],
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
      };
    }

    return {
      key: `${state}.materials.dispatch.view-outer`,
      state,
      stateLabel,
      category: 'Materials Detail',
      subCategory: 'Dispatch Details',
      title: 'View Dispatch Product Data',
      subtitle: 'Dispatch Product Data',
      mode: 'table',
      route: `/main-portal/${state}/materials/dispatch/view-outer`,
      addRoute: `/main-portal/${state}/materials/dispatch/product`,
      apis: COMMON_MATERIALS_API.DISPATCH_DETAILS.VIEW_OUTER,
      breadcrumbs: [
        { label: 'Home', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: 'View Dispatch Product Data' },
      ],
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
    };
  }, [mode, state, stateLabel]);

  return <MainPortalTableTemplate config={config} />;
}
