import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function VendorWise() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.srt.reports.vendor-wise']} />;
}

export default VendorWise;

