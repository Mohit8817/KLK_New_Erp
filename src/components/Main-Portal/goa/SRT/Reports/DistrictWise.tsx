import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function DistrictWise() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.srt.reports.district-wise']} />;
}

export default DistrictWise;

