import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
import { MainPortalTableTemplate } from '../../../shared';

export function PhaseWise() {
  return <MainPortalTableTemplate config={BIHAR_MAIN_MODULES['bihar.srt.reports.phase-wise']} />;
}

export default PhaseWise;
