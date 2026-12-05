import { ComplaintDashboardTemplate, COMPLAINT_MODULES } from '../../shared';

export default function ComplaintDashboardPage() {
  return <ComplaintDashboardTemplate config={COMPLAINT_MODULES['karnataka.swp']} />;
}
