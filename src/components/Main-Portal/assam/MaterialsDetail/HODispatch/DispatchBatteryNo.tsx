import { MainPortalFormTemplate } from '../../../shared';
import { ASSAM_MAIN_MODULES } from '../../../shared/configs/assamConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={ASSAM_MAIN_MODULES['assam.materials.ho-dispatch.battery']} />;
}
