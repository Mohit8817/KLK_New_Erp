import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewInhouse() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.materials.dispatch.view-inhouse']} />;
}

export default ViewInhouse;

