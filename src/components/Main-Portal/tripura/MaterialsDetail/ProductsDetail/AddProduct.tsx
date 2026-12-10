import { MainPortalFormTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function AddProduct() {
  return <MainPortalFormTemplate config={MAIN_PORTAL_MODULES['tripura.materials.products.add']} />;
}

export default AddProduct;

