import { ASSAM_MAIN_MODULES } from '../../../shared/configs/assamConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={ASSAM_MAIN_MODULES['assam.materials.products.view']} />;
}

export default ViewProduct;

