import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
import { MainPortalTableTemplate } from '../../../shared';

export function DistrictWise() {
  return <MainPortalTableTemplate config={BIHAR_MAIN_MODULES['bihar.srt.reports.district-wise']} />;
}

export default DistrictWise;
