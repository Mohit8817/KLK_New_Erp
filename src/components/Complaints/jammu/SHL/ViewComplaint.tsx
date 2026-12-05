import { ComplaintTableTemplate, COMPLAINT_MODULES } from '../../shared';

export default function ViewComplaintPage() {
  return <ComplaintTableTemplate config={COMPLAINT_MODULES['jammu.shl']} mode="view" />;
}
