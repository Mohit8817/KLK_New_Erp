import { MainPortalTableTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function ViewProduct() {
  return <MainPortalTableTemplate config={MAIN_PORTAL_MODULES['goa.materials.products.view']} />;
}

export default ViewProduct;

