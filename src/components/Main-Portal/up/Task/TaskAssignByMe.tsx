import { ViewCreatedTask } from '../../bihar/SRT/TaskAssign/ViewCreatedTask';
import { UP_TASK_ASSIGN_CONFIG } from './upTaskConfig';

export function TaskAssignByMe() {
  return <ViewCreatedTask {...UP_TASK_ASSIGN_CONFIG} />;
}

export default TaskAssignByMe;
