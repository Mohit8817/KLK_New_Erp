import { TRIPURA_MAIN_MODULES } from '../../../shared/configs/tripuraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewInhouse() {
  return <MainPortalTableTemplate config={TRIPURA_MAIN_MODULES['tripura.materials.dispatch.view-inhouse']} />;
}

export default ViewInhouse;

