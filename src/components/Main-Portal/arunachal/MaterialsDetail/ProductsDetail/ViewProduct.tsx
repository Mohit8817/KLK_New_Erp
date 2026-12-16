import { ARUNACHAL_MAIN_MODULES } from '../../../shared/configs/arunachalConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={ARUNACHAL_MAIN_MODULES['arunachal.materials.products.view']} />;
}

export default ViewProduct;

