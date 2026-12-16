import { ASSAM_MAIN_MODULES } from '../../../shared/configs/assamConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewInhouse() {
  return <MainPortalTableTemplate config={ASSAM_MAIN_MODULES['assam.materials.dispatch.view-inhouse']} />;
}

export default ViewInhouse;

