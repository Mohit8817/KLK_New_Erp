import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewData() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.srt.view']} />;
}

export default ViewData;

