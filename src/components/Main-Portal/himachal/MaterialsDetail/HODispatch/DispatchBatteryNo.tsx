import { MainPortalFormTemplate } from '../../../shared';
import { HIMACHAL_MAIN_MODULES } from '../../../shared/configs/himachalConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={HIMACHAL_MAIN_MODULES['himachal.materials.ho-dispatch.battery']} />;
}
