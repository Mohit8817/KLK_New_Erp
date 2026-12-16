import { MainPortalFormTemplate } from '../../../shared';
import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={GOA_MAIN_MODULES['goa.materials.dispatch.product']} />;
}
