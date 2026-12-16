import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.materials.request.view']} />;
}

export default ViewRequest;

