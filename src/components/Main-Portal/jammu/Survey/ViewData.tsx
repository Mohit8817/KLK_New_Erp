import { MainPortalTableTemplate } from '../../shared';
import { JAMMU_MAIN_MODULES } from '../../shared/configs/jammuConfigs';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={JAMMU_MAIN_MODULES['jammu.swp.survey.view']} />;
}
