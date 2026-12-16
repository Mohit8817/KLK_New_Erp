import { MainPortalFormTemplate } from '../../../shared';
import { KARNATAKA_MAIN_MODULES } from '../../../shared/configs/karnatakaConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={KARNATAKA_MAIN_MODULES['karnataka.materials.ho-dispatch.battery']} />;
}
