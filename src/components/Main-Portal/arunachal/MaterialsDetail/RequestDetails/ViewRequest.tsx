import { ARUNACHAL_MAIN_MODULES } from '../../../shared/configs/arunachalConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={ARUNACHAL_MAIN_MODULES['arunachal.materials.request.view']} />;
}

export default ViewRequest;

