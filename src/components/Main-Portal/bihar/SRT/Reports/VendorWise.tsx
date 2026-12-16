import { BIHAR_MAIN_MODULES } from '../../../shared/configs/biharConfigs';
import { MainPortalTableTemplate } from '../../../shared';

export function VendorWise() {
  return <MainPortalTableTemplate config={BIHAR_MAIN_MODULES['bihar.srt.reports.vendor-wise']} />;
}

export default VendorWise;
