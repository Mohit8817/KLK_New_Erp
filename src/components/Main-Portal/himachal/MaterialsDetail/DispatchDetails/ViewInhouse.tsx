import { HIMACHAL_MAIN_MODULES } from '../../../shared/configs/himachalConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={HIMACHAL_MAIN_MODULES['himachal.materials.dispatch.view-inhouse']} />;
}

