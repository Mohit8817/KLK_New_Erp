import { KASHMIR_MAIN_MODULES } from '../../shared/configs/kashmirConfigs';
﻿import { MainPortalDashboardTemplate } from '../../shared';

export default function MainPortalPage() {
  return <MainPortalDashboardTemplate config={KASHMIR_MAIN_MODULES['kashmir.dashboard.amarnath-ssl']} />;
}
