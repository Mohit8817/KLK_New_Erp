import { ComplaintTableTemplate, COMPLAINT_MODULES } from '../../shared';

export default function ViewAllComplaintPage() {
  return <ComplaintTableTemplate config={COMPLAINT_MODULES['jammu.ssl']} mode="viewAll" />;
}
