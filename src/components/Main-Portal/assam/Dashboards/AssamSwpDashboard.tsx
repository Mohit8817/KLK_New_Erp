import { ASSAM_MAIN_MODULES } from '../../shared/configs/assamConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export function AssamSwpDashboard() {
  return <MainPortalDashboardTemplate config={ASSAM_MAIN_MODULES['assam.dashboard.swp']} />;
}

export default AssamSwpDashboard;

