import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function PhaseWise() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.srt.reports.phase-wise']} />;
}

export default PhaseWise;

