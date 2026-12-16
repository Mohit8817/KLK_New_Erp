import { JAMMU_MAIN_MODULES } from '../../shared/configs/jammuConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export default function MainPortalPage() {
  return <MainPortalDashboardTemplate config={JAMMU_MAIN_MODULES['jammu.dashboard.srt70mw']} />;
}
