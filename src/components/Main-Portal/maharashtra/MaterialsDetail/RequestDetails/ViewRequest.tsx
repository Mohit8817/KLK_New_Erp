import { MAHARASHTRA_MAIN_MODULES } from '../../../shared/configs/maharashtraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={MAHARASHTRA_MAIN_MODULES['maharashtra.materials.request.view']} />;
}

export default ViewRequest;

