import { UP_MAIN_MODULES } from '../../shared/configs/upConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export default function MainPortalPage() {
  return <MainPortalDashboardTemplate config={UP_MAIN_MODULES['up.dashboard.powerpack']} />;
}
