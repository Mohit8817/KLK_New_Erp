import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../components/shell/PageHead';
import { MAIN_PORTAL_NOTIFICATION_API } from '../../components/Main-Portal/Main_Portal_APIS';
import { mainPortalService } from '../../components/Main-Portal/shared/mainPortalService';
import { getNotificationStateLabel } from '../../components/Main-Portal/shared/NotificationTask/notificationTaskShared';

type Filter = 'all' | 'unread' | 'tasks' | 'claims';
type TimeGroup = 'Today' | 'Yesterday' | 'Earlier';

interface LiveNotificationItem {
  id: string;
  title: string;
  subtitle: string;
  stateLabel: string;
  category: 'tasks' | 'claims';
  unread: boolean;
  group: TimeGroup;
  timeLabel: string;
  badge?: string;
  to?: string;
}

const DISMISS_ICON = (
  <svg
    className="ax-btn__icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6l-12 12" />
    <path d="M6 6l12 12" />
  </svg>
);

function parseNotificationDate(raw: any): Date | null {
  if (!raw) return null;
  const d = new Date(String(raw));
  return Number.isNaN(d.getTime()) ? null : d;
}

function classifyTimeGroup(date: Date | null): TimeGroup {
  if (!date) return 'Earlier';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const ts = date.getTime();
  if (ts >= startOfToday) return 'Today';
  if (ts >= startOfYesterday) return 'Yesterday';
  return 'Earlier';
}

function formatTimeLabel(date: Date | null, fallback?: string): string {
  if (!date) return fallback || '—';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMs >= 0 && diffMins < 1) return 'Just now';
  if (diffMs >= 0 && diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffMs >= 0 && diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isPendingStatus(status: any): boolean {
  const s = String(status ?? '').trim().toLowerCase();
  return s === '' || s === '0' || s === 'pending' || s === 'open' || s === 'in progress' || s === 'in_progress';
}

function buildStateTaskRoute(rawState: any): string | undefined {
  const s = String(rawState ?? '').trim().toLowerCase();
  if (!s) return undefined;
  if (s === 'jammu') return '/main-portal/jammu/task-assign/view';
  if (s === 'up') return '/main-portal/up/task/view';
  if (s === 'kashmir') return '/main-portal/kashmir/other/task-assign/view';
  return `/main-portal/${s}/other/task-assign/view`;
}

export function Notifications() {
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<LiveNotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());
  const [cleared, setCleared] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [tasksRes, claimRes] = await Promise.all([
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.view),
        mainPortalService.fetchRaw(MAIN_PORTAL_NOTIFICATION_API.viewTaskClaim).catch(() => null),
      ]);

      const td = tasksRes?.data ?? tasksRes ?? {};
      const taskList: any[] = Array.isArray(td.notification)
        ? td.notification
        : Array.isArray(td.tasks)
        ? td.tasks
        : Array.isArray(td)
        ? td
        : [];

      const cd = claimRes?.data ?? claimRes ?? {};
      const paymentList: any[] = Array.isArray(cd.payments) ? cd.payments : [];

      const mappedTasks: LiveNotificationItem[] = taskList.map((t: any, idx: number) => {
        const dt = parseNotificationDate(t.updated_at || t.created_at || t.date || t.deadline);
        const stateSlug = String(t.state || '').trim();
        const stateLabel = stateSlug ? getNotificationStateLabel(stateSlug) : 'ERP';
        const title = String(t.task_type || t.task || t.title || t.name || `Task #${t.task_id || t.id || idx + 1}`).trim();
        const detailParts = [
          t.task && t.task !== title ? String(t.task).trim() : '',
          t.instruction ? String(t.instruction).trim() : '',
          t.remarks ? `Remarks: ${String(t.remarks).trim()}` : '',
          t.name ? `By ${String(t.name).trim()}` : '',
        ].filter(Boolean);
        return {
          id: `task-${t.id ?? t.task_id ?? idx}`,
          title,
          subtitle: detailParts.join(' · ') || 'Assigned ERP task notification',
          stateLabel,
          category: 'tasks',
          unread: isPendingStatus(t.status),
          group: classifyTimeGroup(dt),
          timeLabel: formatTimeLabel(dt, t.formatted_date),
          badge: t.frequency ? String(t.frequency) : undefined,
          to: buildStateTaskRoute(stateSlug),
        };
      });

      const mappedClaims: LiveNotificationItem[] = paymentList.map((p: any, idx: number) => {
        const dt = parseNotificationDate(p.updated_at || p.created_at || p.date);
        const amount = p.claim_amount != null ? `₹${Number(p.claim_amount).toLocaleString('en-IN')}` : '';
        const title = amount ? `Task Claim ${amount}` : `Task Claim #${p.id ?? idx + 1}`;
        const detailParts = [
          p.remarks ? String(p.remarks).trim() : '',
          p.approve_remarks ? `Approval: ${String(p.approve_remarks).trim()}` : '',
        ].filter(Boolean);
        return {
          id: `claim-${p.id ?? idx}`,
          title,
          subtitle: detailParts.join(' · ') || 'Task claim payment record',
          stateLabel: 'Claims',
          category: 'claims',
          unread: isPendingStatus(p.status),
          group: classifyTimeGroup(dt),
          timeLabel: formatTimeLabel(dt, p.formatted_date),
          badge: isPendingStatus(p.status) ? 'Pending' : undefined,
        };
      });

      setItems([...mappedTasks, ...mappedClaims]);
    } catch (err: any) {
      setItems([]);
      setErrorMsg(err?.message || 'Unable to load ERP notifications from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const activeItems = useMemo(
    () =>
      items
        .filter((item) => !dismissedIds.has(item.id))
        .map((item) => ({
          ...item,
          unread: item.unread && !readIds.has(item.id),
        })),
    [items, dismissedIds, readIds]
  );

  const unreadCount = useMemo(() => activeItems.filter((i) => i.unread).length, [activeItems]);
  const taskCount = useMemo(() => activeItems.filter((i) => i.category === 'tasks').length, [activeItems]);
  const claimCount = useMemo(() => activeItems.filter((i) => i.category === 'claims').length, [activeItems]);

  const visibleItems = useMemo(() => {
    if (filter === 'unread') return activeItems.filter((i) => i.unread);
    if (filter === 'tasks') return activeItems.filter((i) => i.category === 'tasks');
    if (filter === 'claims') return activeItems.filter((i) => i.category === 'claims');
    return activeItems;
  }, [activeItems, filter]);

  const markAll = () => {
    setReadIds(new Set(activeItems.map((i) => i.id)));
    setCleared(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCleared(false), 3000);
  };

  const undoMarkAll = () => {
    setReadIds(new Set());
    setCleared(false);
  };

  const dismissItem = (id: string) => {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const groups: TimeGroup[] = ['Today', 'Yesterday', 'Earlier'];

  return (
    <>
      <PageHead
        title="ERP Notifications"
        subtitle="Site installations, vendor claims, material dispatches and complaint alerts."
        actions={
          <>
            <button
              type="button"
              className="ax-btn ax-btn--ghost"
              onClick={() => void loadNotifications()}
              disabled={loading}
            >
              <span className="ax-btn__label">{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <Link className="ax-btn ax-btn--ghost" to="/settings">
              <svg
                className="ax-btn__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065" />
                <path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
              </svg>
              <span className="ax-btn__label">Settings</span>
            </Link>
            <button
              type="button"
              className="ax-btn ax-btn--primary"
              onClick={markAll}
              disabled={unreadCount === 0}
            >
              <svg
                className="ax-btn__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 12l5 5l10 -10" />
                <path d="M2 12l5 5m5 -5l5 -5" />
              </svg>
              <span className="ax-btn__label">Mark all as read</span>
            </button>
          </>
        }
      />

      <div className="ax-dash-grid">
        <section className="ax-card ax-col--12" role="region" aria-label="Notifications list">
          <div className="ax-card__header">
            <div className="ax-card__titles" style={{ flex: '1 1 auto' }}>
              <div className="ax-tabs">
                <div className="ax-tabs__list" role="tablist" aria-label="Filter notifications">
                  <button
                    type="button"
                    className="ax-tabs__tab"
                    role="tab"
                    aria-selected={filter === 'all'}
                    onClick={() => setFilter('all')}
                  >
                    All
                    <span className="ax-tabs__badge ax-badge ax-badge--soft ax-badge--neutral ax-num">
                      {activeItems.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ax-tabs__tab"
                    role="tab"
                    aria-selected={filter === 'unread'}
                    onClick={() => setFilter('unread')}
                  >
                    Unread
                    <span className="ax-tabs__badge ax-badge ax-badge--soft ax-badge--accent ax-num">
                      {unreadCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ax-tabs__tab"
                    role="tab"
                    aria-selected={filter === 'tasks'}
                    onClick={() => setFilter('tasks')}
                  >
                    Tasks
                    <span className="ax-tabs__badge ax-badge ax-badge--soft ax-badge--neutral ax-num">
                      {taskCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ax-tabs__tab"
                    role="tab"
                    aria-selected={filter === 'claims'}
                    onClick={() => setFilter('claims')}
                  >
                    Claims
                    <span className="ax-tabs__badge ax-badge ax-badge--soft ax-badge--neutral ax-num">
                      {claimCount}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="ax-card__body" style={{ paddingTop: 0 }} aria-live="polite">
            {cleared && (
              <div className="ax-alert ax-alert--success" style={{ marginBottom: 'var(--ax-space-4)' }}>
                <span className="ax-alert__icon">
                  <svg
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12l5 5l10 -10" />
                  </svg>
                </span>
                <div className="ax-alert__content">
                  <p className="ax-alert__message">All notifications marked as read.</p>
                </div>
                <div className="ax-alert__actions">
                  <button type="button" className="ax-btn ax-btn--ghost ax-btn--sm" onClick={undoMarkAll}>
                    Undo
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="ax-alert ax-alert--danger" style={{ marginBottom: 'var(--ax-space-4)' }}>
                <div className="ax-alert__content">
                  <p className="ax-alert__message">{errorMsg}</p>
                </div>
                <div className="ax-alert__actions">
                  <button
                    type="button"
                    className="ax-btn ax-btn--secondary ax-btn--sm"
                    onClick={() => void loadNotifications()}
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: 'var(--ax-space-8) 0',
                  color: 'var(--ax-text-muted)',
                }}
              >
                <span className="ax-spinner" aria-hidden="true" />
                <span>Loading ERP notifications...</span>
              </div>
            ) : visibleItems.length === 0 ? (
              <div
                className="ax-cluster"
                style={{
                  justifyContent: 'center',
                  gap: 'var(--ax-space-2)',
                  padding: 'var(--ax-space-8) 0',
                  color: 'var(--ax-text-subtle)',
                  fontSize: 'var(--ax-text-sm)',
                }}
              >
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12l5 5l10 -10" />
                </svg>
                No notifications available for this filter.
              </div>
            ) : (
              groups.map((grp) => {
                const grpItems = visibleItems.filter((item) => item.group === grp);
                if (grpItems.length === 0) return null;
                return (
                  <div key={grp} style={{ marginTop: grp === 'Today' ? 0 : 'var(--ax-space-3)' }}>
                    <div
                      style={{
                        fontSize: 'var(--ax-text-xs)',
                        fontWeight: 'var(--ax-weight-semibold)',
                        textTransform: 'uppercase',
                        letterSpacing: '.05em',
                        color: 'var(--ax-text-subtle)',
                        padding: 'var(--ax-space-2) 0',
                        position: 'sticky',
                        top: 0,
                        background: 'var(--ax-surface-raised)',
                        zIndex: 1,
                      }}
                    >
                      {grp}
                    </div>
                    <ul className="ax-list">
                      {grpItems.map((item) => {
                        const rowStyle: React.CSSProperties = item.unread
                          ? {
                              borderInlineStart: '2px solid var(--ax-accent)',
                              background: 'var(--ax-accent-wash)',
                              paddingInlineStart: 'var(--ax-space-3)',
                            }
                          : { paddingInline: 0 };

                        return (
                          <li key={item.id} className="ax-list__row" style={rowStyle}>
                            <span className="ax-list__leading">
                              <span
                                className="ax-avatar ax-avatar--sm ax-avatar--squircle"
                                style={{
                                  background:
                                    item.category === 'claims'
                                      ? 'color-mix(in oklab,var(--ax-viz-emerald) 18%,transparent)'
                                      : 'color-mix(in oklab,var(--ax-accent) 18%,transparent)',
                                  color: item.category === 'claims' ? 'var(--ax-viz-emerald)' : 'var(--ax-accent)',
                                }}
                              >
                                <span className="ax-avatar__initials">
                                  {item.category === 'claims' ? 'CL' : 'TK'}
                                </span>
                              </span>
                            </span>
                            <span className="ax-list__content">
                              <span className="ax-list__title">
                                {item.to ? (
                                  <Link
                                    to={item.to}
                                    style={{ color: 'var(--ax-text-strong)', textDecoration: 'none', fontWeight: 700 }}
                                  >
                                    {item.title}
                                  </Link>
                                ) : (
                                  <b style={{ color: 'var(--ax-text-strong)' }}>{item.title}</b>
                                )}{' '}
                                <span style={{ color: 'var(--ax-accent)' }}>· {item.stateLabel}</span>
                                {item.badge && (
                                  <span
                                    className="ax-badge ax-badge--soft ax-badge--warning ax-badge--pill"
                                    style={{ marginLeft: 8 }}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </span>
                              <span className="ax-list__meta">{item.subtitle}</span>
                            </span>
                            <span
                              className="ax-list__trailing"
                              style={{ display: 'flex', alignItems: 'center', gap: 'var(--ax-space-3)' }}
                            >
                              {item.unread && (
                                <span
                                  style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: 'var(--ax-accent)',
                                  }}
                                  aria-label="Unread"
                                />
                              )}
                              <span
                                className="ax-num"
                                style={{
                                  fontFamily: 'var(--ax-font-mono)',
                                  fontSize: 'var(--ax-text-xs)',
                                  color: 'var(--ax-text-subtle)',
                                }}
                              >
                                {item.timeLabel}
                              </span>
                              <button
                                type="button"
                                className="ax-btn ax-btn--ghost ax-btn--icon ax-btn--sm"
                                aria-label="Dismiss notification"
                                onClick={() => dismissItem(item.id)}
                              >
                                {DISMISS_ICON}
                              </button>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </>
  );
}

export default Notifications;
