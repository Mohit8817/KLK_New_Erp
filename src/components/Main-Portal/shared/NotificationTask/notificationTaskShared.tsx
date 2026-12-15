import { DASH } from '../../../Vendor-Management/up/Installation/upInstallationShared';

export const NOTIFICATION_STATE_LABELS: Record<string, string> = {
  kashmir: 'Kashmir',
  jammu: 'Jammu',
  up: 'Uttar Pradesh',
  himachal: 'Himachal Pradesh',
  bihar: 'Bihar',
  assam: 'Assam',
  punjab: 'Punjab',
  karnataka: 'Karnataka',
  arunachal: 'Arunachal Pradesh',
  goa: 'Goa',
  tripura: 'Tripura',
  maharashtra: 'Maharashtra',
  jharkhand: 'Jharkhand',
};

export interface NotificationTaskProps {
  state: string;
  stateLabel?: string;
}

export function getNotificationStateLabel(state: string, customLabel?: string): string {
  return customLabel || NOTIFICATION_STATE_LABELS[state.toLowerCase()] || state;
}

export function getNotificationTaskRoutes(state: string): {
  add: string;
  view: string;
  byMe: string;
} {
  const s = state.toLowerCase();
  if (s === 'jammu') {
    return {
      add: '/main-portal/jammu/task-assign/add',
      view: '/main-portal/jammu/task-assign/view',
      byMe: '/main-portal/jammu/task-assign/by-me',
    };
  }
  if (s === 'up') {
    return {
      add: '/main-portal/up/task/add',
      view: '/main-portal/up/task/view',
      byMe: '/main-portal/up/task/by-me',
    };
  }
  if (s === 'kashmir') {
    return {
      add: '/main-portal/kashmir/other/task-assign',
      view: '/main-portal/kashmir/other/task-assign/view',
      byMe: '/main-portal/kashmir/other/task-assign/by-me',
    };
  }
  return {
    add: `/main-portal/${s}/other/task-assign/add`,
    view: `/main-portal/${s}/other/task-assign/view`,
    byMe: `/main-portal/${s}/other/task-assign/by-me`,
  };
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

/**
 * Formats task_details + task_amounts from GET /notification/view-task-claim
 * and GET /notification/view-task-claim-approval responses.
 */
export function formatNotificationClaimTasks(row: any): string {
  const details: any[] = Array.isArray(row?.task_details)
    ? row.task_details
    : Array.isArray(row?.matched_tasks)
    ? row.matched_tasks
    : [];

  const amountById = new Map<string, string>();
  try {
    const parsed =
      typeof row?.task_amounts === 'string'
        ? JSON.parse(row.task_amounts)
        : row?.task_amounts;
    if (Array.isArray(parsed)) {
      parsed.forEach((item: any) => {
        if (item?.id != null && item?.amount != null) {
          amountById.set(String(item.id), String(item.amount));
        }
      });
    }
  } catch {
    // Ignore malformed task_amounts JSON
  }

  if (details.length === 0) return DASH;
  return details
    .map((d: any) => {
      if (typeof d !== 'object' || d == null) {
        const amt = amountById.get(String(d));
        return amt != null ? `#${d} — ₹${amt}` : `#${d}`;
      }
      const amt = amountById.get(String(d.id));
      const label = [d.task_id || `#${d.id}`, d.task_type || d.site_name || d.task]
        .filter(Boolean)
        .join(' — ');
      return amt != null ? `${label} (₹${amt})` : label;
    })
    .join(', ');
}
