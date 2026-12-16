import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={BIHAR_MAIN_MODULES['bihar.materials.dispatch.view-inhouse']} />;
}

