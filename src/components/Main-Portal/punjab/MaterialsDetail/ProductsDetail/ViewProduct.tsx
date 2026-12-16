import { PUNJAB_MAIN_MODULES } from '../../../shared/configs/punjabConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={PUNJAB_MAIN_MODULES['punjab.materials.products.view']} />;
}

export default ViewProduct;

