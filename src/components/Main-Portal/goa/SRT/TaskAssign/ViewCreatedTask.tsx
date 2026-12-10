import { MainPortalTableTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function ViewCreatedTask() {
  return <MainPortalTableTemplate config={MAIN_PORTAL_MODULES['goa.srt.task-assign.view-created']} />;
}

export default ViewCreatedTask;

