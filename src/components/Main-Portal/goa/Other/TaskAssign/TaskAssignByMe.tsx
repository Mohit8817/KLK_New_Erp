import { MainPortalTableTemplate, MAIN_PORTAL_MODULES } from '../../../shared';

export function TaskAssignByMe() {
  return <MainPortalTableTemplate config={MAIN_PORTAL_MODULES['goa.other.task-assign.by-me']} />;
}

export default TaskAssignByMe;

