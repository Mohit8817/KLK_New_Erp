import { ASSAM_MAIN_MODULES } from '../../../shared/configs/assamConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={ASSAM_MAIN_MODULES['assam.materials.request.view']} />;
}

export default ViewRequest;

