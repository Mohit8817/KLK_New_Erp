import { MainPortalFormTemplate } from '../../shared';
import { JAMMU_MAIN_MODULES } from '../../shared/configs/jammuConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={JAMMU_MAIN_MODULES['jammu.srt70mw.ho-panel-import']} />;
}
