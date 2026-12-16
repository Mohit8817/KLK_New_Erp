import { TRIPURA_MAIN_MODULES } from '../../../shared/configs/tripuraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewComplaint() {
  return <MainPortalTableTemplate config={TRIPURA_MAIN_MODULES['tripura.complaints.shl.view']} />;
}

export default ViewComplaint;

