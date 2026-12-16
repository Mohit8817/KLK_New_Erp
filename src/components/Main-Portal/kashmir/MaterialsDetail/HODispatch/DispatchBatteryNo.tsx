import { MainPortalFormTemplate } from '../../../shared';
import { KASHMIR_MAIN_MODULES } from '../../../shared/configs/kashmirConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={KASHMIR_MAIN_MODULES['kashmir.materials.ho-dispatch.battery']} />;
}
