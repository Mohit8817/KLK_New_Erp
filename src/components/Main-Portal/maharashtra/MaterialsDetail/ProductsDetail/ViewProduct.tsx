import { MAHARASHTRA_MAIN_MODULES } from '../../../shared/configs/maharashtraConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={MAHARASHTRA_MAIN_MODULES['maharashtra.materials.products.view']} />;
}

export default ViewProduct;

