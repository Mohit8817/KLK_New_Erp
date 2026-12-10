import { MainPortalFormTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function AddSrtTask() {
  return <MainPortalFormTemplate config={MAIN_PORTAL_MODULES['goa.srt.task-assign.add']} />;
}

export default AddSrtTask;

