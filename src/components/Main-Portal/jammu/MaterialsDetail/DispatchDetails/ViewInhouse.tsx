import { JAMMU_MAIN_MODULES } from '../../../shared/configs/jammuConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={JAMMU_MAIN_MODULES['jammu.materials.dispatch.view-inhouse']} />;
}
