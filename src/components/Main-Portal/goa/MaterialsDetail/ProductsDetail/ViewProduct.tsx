import { GOA_MAIN_MODULES } from '../../../shared/configs/goaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={GOA_MAIN_MODULES['goa.materials.products.view']} />;
}

export default ViewProduct;

