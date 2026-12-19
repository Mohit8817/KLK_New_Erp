import { AddSrtTask } from '../../bihar/SRT/TaskAssign/AddSrtTask';
import { UP_TASK_ASSIGN_CONFIG } from './upTaskConfig';

export function AddTask() {
  return <AddSrtTask {...UP_TASK_ASSIGN_CONFIG} />;
}

export default AddTask;
