import { MainPortalTableTemplate } from '../../../shared';
import { KASHMIR_MAIN_MODULES } from '../../../shared/configs/kashmirConfigs';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={KASHMIR_MAIN_MODULES['kashmir.swp.survey.view']} />;
}
