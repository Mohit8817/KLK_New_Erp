import { TRIPURA_MAIN_MODULES } from '../../../shared/configs/tripuraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={TRIPURA_MAIN_MODULES['tripura.materials.request.view']} />;
}

export default ViewRequest;

