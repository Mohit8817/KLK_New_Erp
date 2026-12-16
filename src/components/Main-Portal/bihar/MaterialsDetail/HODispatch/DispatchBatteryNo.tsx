import { MainPortalFormTemplate } from '../../../shared';
import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={BIHAR_MAIN_MODULES['bihar.materials.ho-dispatch.battery']} />;
}
