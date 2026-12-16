import { KARNATAKA_MAIN_MODULES } from '../../../shared/configs/karnatakaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={KARNATAKA_MAIN_MODULES['karnataka.materials.request.view']} />;
}

export default ViewRequest;

