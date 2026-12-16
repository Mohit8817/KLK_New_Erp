import { MainPortalFormTemplate } from '../../../shared';
import { JHARKHAND_MAIN_MODULES } from '../../../shared/configs/jharkhandConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={JHARKHAND_MAIN_MODULES['jharkhand.materials.ho-dispatch.battery']} />;
}
