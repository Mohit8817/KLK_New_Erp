import { MainPortalFormTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function AddSrtComplaint() {
  return <MainPortalFormTemplate config={MAIN_PORTAL_MODULES['goa.complaints.srt.add']} />;
}

export default AddSrtComplaint;

