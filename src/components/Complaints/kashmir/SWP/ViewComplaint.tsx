import { ComplaintTableTemplate, COMPLAINT_MODULES } from '../../shared';

export default function ViewComplaintPage() {
  return <ComplaintTableTemplate config={COMPLAINT_MODULES['kashmir.swp']} mode="view" />;
}
