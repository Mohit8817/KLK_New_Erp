import { MainPortalTableTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function ViewSrtComplaint() {
  return <MainPortalTableTemplate config={MAIN_PORTAL_MODULES['goa.complaints.srt.view']} />;
}

export default ViewSrtComplaint;

