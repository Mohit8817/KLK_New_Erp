import { BIHAR_MAIN_APIS } from '../../Main_Portal_APIS';
import type { SrtTaskAssignConfig } from '../../bihar/SRT/TaskAssign/AddSrtTask';

export const UP_TASK_ASSIGN_CONFIG: SrtTaskAssignConfig = {
  stateLabel: 'Uttar Pradesh',
  shortLabel: 'UP',
  stateHref: '/state/up',
  categoryLabel: 'Task • Task Assign',
  addRoute: '/main-portal/up/task/add',
  viewCreatedRoute: '/main-portal/up/task/view-created',
  viewAssignRoute: '/main-portal/up/task/view-assign',
  apis: BIHAR_MAIN_APIS.SRT_TASK,
};
