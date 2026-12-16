import { MainPortalFormTemplate } from '../../../shared';
import { ARUNACHAL_MAIN_MODULES } from '../../../shared/configs/arunachalConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={ARUNACHAL_MAIN_MODULES['arunachal.materials.ho-dispatch.battery']} />;
}
