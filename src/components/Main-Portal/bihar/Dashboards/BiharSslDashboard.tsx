import { BIHAR_MAIN_MODULES } from '../../shared/configs/biharConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export default function MainPortalPage() {
  return <MainPortalDashboardTemplate config={BIHAR_MAIN_MODULES['bihar.dashboard.ssl']} />;
}

