import { KASHMIR_MAIN_MODULES } from '../../../shared/configs/kashmirConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={KASHMIR_MAIN_MODULES['kashmir.materials.dispatch.view-inhouse']} />;
}
