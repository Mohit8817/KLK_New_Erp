import { MainPortalFormTemplate } from '../../../shared';
import { TRIPURA_MAIN_MODULES } from '../../../shared/configs/tripuraConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={TRIPURA_MAIN_MODULES['tripura.materials.ho-dispatch.battery']} />;
}
