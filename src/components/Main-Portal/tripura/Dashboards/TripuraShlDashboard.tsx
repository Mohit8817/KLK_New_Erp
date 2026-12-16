import { TRIPURA_MAIN_MODULES } from '../../shared/configs/tripuraConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export function TripuraShlDashboard() {
  return <MainPortalDashboardTemplate config={TRIPURA_MAIN_MODULES['tripura.dashboard.shl']} />;
}

export default TripuraShlDashboard;

