import { HIMACHAL_MAIN_MODULES } from '../../shared/configs/himachalConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export default function MainPortalPage() {
  return <MainPortalDashboardTemplate config={HIMACHAL_MAIN_MODULES['himachal.dashboard.ssl']} />;
}

