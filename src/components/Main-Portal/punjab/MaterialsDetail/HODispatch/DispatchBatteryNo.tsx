import { MainPortalFormTemplate } from '../../../shared';
import { PUNJAB_MAIN_MODULES } from '../../../shared/configs/punjabConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={PUNJAB_MAIN_MODULES['punjab.materials.ho-dispatch.battery']} />;
}
