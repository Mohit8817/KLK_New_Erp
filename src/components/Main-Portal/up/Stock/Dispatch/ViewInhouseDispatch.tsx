import { UP_MAIN_MODULES } from '../../../shared/configs/upConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export default function MainPortalPage() {
  return <MainPortalTableTemplate config={UP_MAIN_MODULES['up.stock.dispatch.inhouse.view']} />;
}
