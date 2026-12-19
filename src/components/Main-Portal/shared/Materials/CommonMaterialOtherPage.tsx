import { useMemo } from 'react';
import { MainPortalTableTemplate } from '../MainPortalTableTemplate';
import { COMMON_MATERIALS_API } from '../../Main_Portal_APIS/MainPortalCommon_API';
import type { MainPortalModuleConfig } from '../mainPortalTypes';
import { COMMON_PROJECT_COLUMNS, DEFAULT_MAIN_KPIS } from '../configs/sharedHelpers';
import { getMaterialRoutes, getMaterialStateLabel } from './commonMaterialsShared';

export function CommonMaterialOtherPage({ state }: { state: string }) {
  const stateLabel = getMaterialStateLabel(state);
  const routes = getMaterialRoutes(state);

  const config = useMemo<MainPortalModuleConfig>(
    () => ({
      key: `${state}.materials.other`,
      state,
      stateLabel,
      category: 'Materials Detail',
      title: 'Other Material Records',
      subtitle: 'Additional material & stock logs',
      mode: 'table',
      route: routes.other,
      apis: COMMON_MATERIALS_API.MATERIALS_OTHER,
      breadcrumbs: [
        { label: 'Home', href: '/' },
        { label: stateLabel, href: `/state/${state}` },
        { label: 'Materials Detail' },
        { label: 'Other' },
      ],
      kpis: DEFAULT_MAIN_KPIS,
      table: {
        filters: [{ key: 'district', label: 'District', fieldKeys: ['district'] }],
        columns: COMMON_PROJECT_COLUMNS,
      },
    }),
    [routes, state, stateLabel]
  );

  return <MainPortalTableTemplate config={config} />;
}

export default CommonMaterialOtherPage;
