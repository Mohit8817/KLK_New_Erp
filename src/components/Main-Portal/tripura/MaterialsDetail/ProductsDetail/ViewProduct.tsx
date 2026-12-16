import { TRIPURA_MAIN_MODULES } from '../../../shared/configs/tripuraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={TRIPURA_MAIN_MODULES['tripura.materials.products.view']} />;
}

export default ViewProduct;

