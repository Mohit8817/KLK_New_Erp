import { MainPortalFormTemplate } from '../../../shared';
import { DELHI_MAIN_MODULES } from '../../../shared/configs/delhiConfigs';

export default function MainPortalPage() {
  return <MainPortalFormTemplate config={DELHI_MAIN_MODULES['delhi.srt.survey.upload']} />;
}
