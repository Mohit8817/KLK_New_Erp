import { ComplaintFormTemplate, COMPLAINT_MODULES } from '../../shared';

export default function AddComplaintPage() {
  return <ComplaintFormTemplate config={COMPLAINT_MODULES['karnataka.swp']} />;
}
