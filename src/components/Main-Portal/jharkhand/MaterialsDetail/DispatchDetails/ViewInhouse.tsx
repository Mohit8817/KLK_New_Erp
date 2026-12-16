import { JHARKHAND_MAIN_MODULES } from '../../../shared/configs/jharkhandConfigs';
import { MainPortalTableTemplate } from '../../../shared';

export default function ViewInhouse() {
  return <MainPortalTableTemplate config={JHARKHAND_MAIN_MODULES['jharkhand.materials.dispatch.view-inhouse']} />;
}
