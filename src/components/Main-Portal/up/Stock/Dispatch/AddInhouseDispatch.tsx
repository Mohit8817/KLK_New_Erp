import { MainPortalFormTemplate } from '../../../shared';
import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={UP_MAIN_MODULES['up.stock.dispatch.inhouse.add']} />;
}
