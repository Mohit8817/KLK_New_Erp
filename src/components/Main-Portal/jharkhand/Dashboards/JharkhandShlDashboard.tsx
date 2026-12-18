import { MainPortalDashboardTemplate } from '../../shared';
import { JHARKHAND_MAIN_MODULES } from '../../shared/configs/jharkhandConfigs';

export default function JharkhandShlDashboard() {
  return <MainPortalDashboardTemplate config={JHARKHAND_MAIN_MODULES['jharkhand.dashboard.shl']} />;
}
