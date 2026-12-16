import { GOA_MAIN_MODULES } from '../../shared/configs/goaConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export function GoaSrtDashboard() {
  return <MainPortalDashboardTemplate config={GOA_MAIN_MODULES['goa.dashboard.srt']} />;
}

export default GoaSrtDashboard;

