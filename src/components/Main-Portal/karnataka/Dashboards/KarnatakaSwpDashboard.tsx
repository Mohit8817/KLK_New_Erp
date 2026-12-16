import { KARNATAKA_MAIN_MODULES } from '../../shared/configs/karnatakaConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export function KarnatakaSwpDashboard() {
  return <MainPortalDashboardTemplate config={KARNATAKA_MAIN_MODULES['karnataka.dashboard.swp']} />;
}

export default KarnatakaSwpDashboard;

