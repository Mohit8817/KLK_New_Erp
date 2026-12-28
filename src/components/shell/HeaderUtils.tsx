
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dropdown } from '../ui/Dropdown';
import { useCustomizer } from '../../context/CustomizerContext';
import { useAuth } from '../../context/AuthContext';
import { getUserAvatarUrl, isVendorUser } from '../../services/authService';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const ICON = {
  bell: (
    <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6" /><path d="M9 17v1a3 3 0 0 0 6 0v-1" /></svg>
  ),
  check: (
    <svg className="ax-dropdown__check ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M5 12l5 5l10 -10" /></svg>
  ),
  dots: (
    <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M11 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /><path d="M11 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" /></svg>
  ),
  expandLead: (
    <svg className="ax-icon ax-dropdown__lead" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M4 8v-2a2 2 0 0 1 2 -2h2" /><path d="M4 16v2a2 2 0 0 0 2 2h2" /><path d="M16 4h2a2 2 0 0 1 2 2v2" /><path d="M16 20h2a2 2 0 0 0 2 -2v-2" /></svg>
  ),
};

const SHED_LG = ['fullscreen'];

function useShed(): string[] {
  const belowLg = useMediaQuery('(max-width: 991.98px)');
  return belowLg ? SHED_LG : [];
}

export function HeaderUtils({ onCustomizer: _onCustomizer }: { onCustomizer: () => void }) {
  const c = useCustomizer();
  const { user, logout } = useAuth();
  const isVendor = isVendorUser(user);
  const navigate = useNavigate();
  const [full, setFull] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [notifItems, setNotifItems] = useState([
    {
      id: 'n1',
      title: 'Site Installation Verified',
      text: 'Bihar SRT — Commissioning & meter report approved.',
      time: '15m ago',
      unread: true,
      tone: 'success' as const,
      link: '/main-portal/bihar/srt/view',
    },
    {
      id: 'n2',
      title: 'Vendor Claim Submitted',
      text: 'UP Kusum-C — Installation claim pending review.',
      time: '1h ago',
      unread: true,
      tone: 'accent' as const,
      link: '/vendor-management/up/kusum-c/verify-claim',
    },
    {
      id: 'n3',
      title: 'Material Dispatch Updated',
      text: 'Kashmir SRT 70MW — Inverter & RMS logger dispatched.',
      time: '3h ago',
      unread: false,
      tone: 'neutral' as const,
      link: '/main-portal/kashmir/srt-70mw/view',
    },
  ]);
  const unreadCount = notifItems.filter((n) => n.unread).length;
  const shed = useShed();

  const avatarUrl = getUserAvatarUrl(user);
  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : (user?.role === 'vendor' ? 'VN' : 'KL');

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  useEffect(() => {
    const onFs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  return (
    <>
      {/* 5 · FULLSCREEN */}
      <button
        type="button"
        className="ax-fullscreen ax-icon-btn"
        onClick={toggleFullscreen}
        aria-pressed={full}
        aria-label="Toggle fullscreen"
      >
        {!full ? (
          <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M4 8v-2a2 2 0 0 1 2 -2h2" /><path d="M4 16v2a2 2 0 0 0 2 2h2" /><path d="M16 4h2a2 2 0 0 1 2 2v2" /><path d="M16 20h2a2 2 0 0 0 2 -2v-2" /></svg>
        ) : (
          <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M15 19v-2a2 2 0 0 1 2 -2h2" /><path d="M15 5v2a2 2 0 0 0 2 2h2" /><path d="M5 15h2a2 2 0 0 1 2 2v2" /><path d="M5 9h2a2 2 0 0 0 2 -2v-2" /></svg>
        )}
      </button>

      {/* 6 · LIGHT/DARK QUICK-TOGGLE */}
      <button
        type="button"
        className="ax-theme-toggle ax-icon-btn"
        data-ax-toggle="theme"
        onClick={c.toggleTheme}
        aria-pressed={c.themeResolved === 'dark'}
        aria-label="Toggle dark mode"
      >
        {c.themeResolved === 'dark' ? (
          <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" /></svg>
        ) : (
          <svg className="ax-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" width={24} height={24} aria-hidden="true"><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" /></svg>
        )}
      </button>

      {/* 9 · NOTIFICATIONS (Internal ERP Users only) */}
      {!isVendor && (
        <Dropdown
          className="ax-notif"
          panelClassName="ax-dropdown ax-notif__menu"
          panelRole="dialog"
          panelAriaLabel="Notifications"
          trigger={({ open, triggerProps }) => (
            <button type="button" className="ax-icon-btn ax-notif__trigger" aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'} {...triggerProps} aria-haspopup="dialog" aria-expanded={open}>
              {ICON.bell}
              {unreadCount > 0 && <span className="ax-badge-count ax-badge-count--dot" aria-hidden="true">{unreadCount}</span>}
            </button>
          )}
        >
          <div className="ax-dropdown__head ax-notif__head">
            <span>ERP Notifications</span>
            <button
              type="button"
              className="ax-notif__mark-all"
              onClick={() => setNotifItems((prev) => prev.map((n) => ({ ...n, unread: false })))}
            >
              Mark all read
            </button>
          </div>
          <ul className="ax-notif__list" role="presentation">
            {notifItems.map((n) => (
              <li
                key={n.id}
                className={`ax-notif__row${n.unread ? ' is-unread' : ''}`}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setNotifItems((prev) => prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item)));
                  navigate(n.link);
                }}
              >
                <span className={`ax-notif__chip${n.tone === 'success' ? ' ax-notif__chip--success' : ''}`}>
                  {n.tone === 'success' ? ICON.check : ICON.bell}
                </span>
                <span className="ax-notif__body">
                  <b className="ax-notif__title">{n.title}</b>
                  <span className="ax-notif__text">{n.text}</span>
                  <time className="ax-notif__time ax-mono">{n.time}</time>
                </span>
                {n.unread && <span className="ax-notif__dot" aria-label="Unread"></span>}
              </li>
            ))}
          </ul>
          <Link className="ax-dropdown__foot" to="/pages/notifications">View all notifications</Link>
        </Dropdown>
      )}

      {/* 10 · PROFILE */}
      <Dropdown
        className="ax-profile"
        panelClassName="ax-dropdown ax-profile__menu"
        trigger={({ open, triggerProps }) => (
          <button type="button" className="ax-profile__trigger" aria-label="Account menu" {...triggerProps} aria-expanded={open}>
            {avatarUrl && !avatarFailed ? (
              <img
                className="ax-avatar ax-profile__avatar"
                src={avatarUrl}
                alt={user?.name || 'Account'}
                width={32}
                height={32}
                style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <span
                className="ax-avatar ax-profile__avatar"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'var(--ax-accent, #2563eb)',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {initials}
              </span>
            )}
          </button>
        )}
      >
        <div className="ax-profile__card">
          {avatarUrl && !avatarFailed ? (
            <img
              src={avatarUrl}
              alt={user?.name || 'Account'}
              width={40}
              height={40}
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
              {initials}
            </div>
          )}
          <span className="ax-profile__card-meta">
            <b>{user?.name || (user?.role === 'vendor' ? `Vendor (${user?.vendor_id || ''})` : 'KLK Solar User')}</b>
            <small>{user?.email || (user?.vendor_id ? `ID: ${user.vendor_id}` : 'erp@klksolar.com')}</small>
          </span>
        </div>
        <div className="ax-dropdown__divider" role="separator"></div>
        <button
          type="button"
          className="ax-dropdown__item ax-dropdown__item--danger w-full text-left cursor-pointer"
          role="menuitem"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </Dropdown>

      {/* OVERFLOW (mobile / tablet shed) */}
      {shed.length > 0 && (
        <Dropdown
          className="ax-overflow"
          panelId="ax-overflow-menu"
          panelClassName="ax-dropdown ax-overflow__menu"
          trigger={({ open, triggerProps }) => (
            <button type="button" className="ax-icon-btn ax-overflow__trigger" aria-label="More" {...triggerProps} aria-expanded={open}>
              {ICON.dots}
            </button>
          )}
        >
          {({ close }) => (
            <>
              {/* FULLSCREEN (shed < lg) */}
              <button
                type="button"
                className="ax-dropdown__item"
                role="menuitem"
                data-ax-shed="fullscreen"
                onClick={() => {
                  toggleFullscreen();
                  close();
                }}
              >
                {ICON.expandLead}
                <span>{full ? 'Exit fullscreen' : 'Fullscreen'}</span>
              </button>
            </>
          )}
        </Dropdown>
      )}
    </>
  );
}

export default HeaderUtils;
