import { MainPortalTableTemplate } from '../../../shared';
import { DELHI_MAIN_MODULES } from '../../../shared/configs/delhiConfigs';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={DELHI_MAIN_MODULES['delhi.srt.survey.view']} />;
}
