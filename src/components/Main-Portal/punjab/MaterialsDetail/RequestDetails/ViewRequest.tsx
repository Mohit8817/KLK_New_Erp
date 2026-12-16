import { PUNJAB_MAIN_MODULES } from '../../../shared/configs/punjabConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={PUNJAB_MAIN_MODULES['punjab.materials.request.view']} />;
}

export default ViewRequest;

