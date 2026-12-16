import { MainPortalFormTemplate } from '../../../shared';
import { MAHARASHTRA_MAIN_MODULES } from '../../../shared/configs/maharashtraConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={MAHARASHTRA_MAIN_MODULES['maharashtra.materials.ho-dispatch.battery']} />;
}
