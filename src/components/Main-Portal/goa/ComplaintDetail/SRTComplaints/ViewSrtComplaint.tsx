import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewSrtComplaint() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.complaints.srt.view']} />;
}

export default ViewSrtComplaint;

