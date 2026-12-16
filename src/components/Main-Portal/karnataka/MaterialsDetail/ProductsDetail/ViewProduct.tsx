import { KARNATAKA_MAIN_MODULES } from '../../../shared/configs/karnatakaConfigs';
﻿import { MainPortalTableTemplate } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={KARNATAKA_MAIN_MODULES['karnataka.materials.products.view']} />;
}

export default ViewProduct;

