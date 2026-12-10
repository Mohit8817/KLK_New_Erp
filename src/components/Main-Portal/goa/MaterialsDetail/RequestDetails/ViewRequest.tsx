import { MainPortalTableTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function ViewRequest() {
  return <MainPortalTableTemplate config={MAIN_PORTAL_MODULES['goa.materials.request.view']} />;
}

export default ViewRequest;

