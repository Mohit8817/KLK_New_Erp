import { MainPortalFormTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function UploadData() {
  return <MainPortalFormTemplate config={MAIN_PORTAL_MODULES['goa.srt.upload']} />;
}

export default UploadData;

