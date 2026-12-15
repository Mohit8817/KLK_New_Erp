/*
 * KLK Ventures ERP — Universal Dynamic Sidebar Host
 * Delegates to dedicated, isolated sidebars per portal:
 * - DLE Portal: <DLESidebar /> (src/components/DLE/DLESidebar.tsx)
 * - V-Portal: <VPortalSidebar /> (src/components/V-Portal/VPortalSidebar.tsx)
 * - Main ERP: <MainErpSidebar /> (src/components/shell/MainErpSidebar.tsx)
 */
import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useAuth } from '../../context/AuthContext';
import { isVendorUser } from '../../services/authService';
import { DLESidebar } from '../DLE/DLESidebar';
import { VPortalSidebar } from '../V-Portal/VPortalSidebar';
import { VendorManagementSidebar } from '../Vendor-Management/VendorManagementSidebar';
import { ComplaintsSidebar, COMPLAINT_ROUTE_PATHS } from '../Complaints/ComplaintsSidebar';
import { MainPortalSidebar, MAIN_PORTAL_ROUTE_PATHS } from '../Main-Portal/MainPortalSidebar';
import { MainErpSidebar } from './MainErpSidebar';

export function Sidebar({
  drawerOpen = false,
  onCloseDrawer,
}: {
  drawerOpen?: boolean; 
  onCloseDrawer?: () => void;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [filter, setFilter] = useState('');
  const rootRef = useRef<HTMLElement>(null);
  useFocusTrap(rootRef, drawerOpen, '.ax-sidebar__filter');

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const pathname = location.pathname;
  const isVendor = isVendorUser(user);

  const isMainPortal =
    MAIN_PORTAL_ROUTE_PATHS.includes(pathname) || pathname.startsWith('/main-portal');

  const isComplaintsPortal =
    COMPLAINT_ROUTE_PATHS.includes(pathname) || pathname.startsWith('/complaint');

  const isVendorManagement =
    pathname.startsWith('/vendor-management') ||
<<<<<<< HEAD
    pathname.startsWith('/karnataka-swp') ||
    pathname.startsWith('/karnataka-view-assign-swp') ||
    pathname.startsWith('/karnataka-verify-swp') ||
    pathname.startsWith('/karnataka-view-swp') ||
    pathname.startsWith('/karnataka/swp') ||
    pathname.startsWith('/up-dashboard-kusum-c') ||
    pathname.startsWith('/up/assign-kusum-c') ||
    pathname.startsWith('/up/view-assign-kusum-c') ||
    pathname.startsWith('/up/verify-kusum-c') ||
    pathname.startsWith('/up/view-kusum-c') ||
    pathname.startsWith('/up/resco-') ||
    pathname.startsWith('/up/ssl-18w-') ||
    pathname.startsWith('/up/ssl-18w-installation') ||
    pathname === '/up/ssl-18w-installation' ||
    pathname.startsWith('/up/resco/amc') ||
    pathname.startsWith('/up/ssl/amc') ||
    pathname.startsWith('/up/ssl18w/amc') ||
    pathname.startsWith('/up/kusumb/amc') ||
    pathname.startsWith('/up/kusumc/amc') ||
    pathname.startsWith('/up/powerpack/amc') ||
    pathname.startsWith('/up/ongrid/amc') ||
    pathname.startsWith('/up/offgrid/amc') ||
    pathname.startsWith('/bihar') ||
    pathname.startsWith('/vendor/assign-ssl-sites') ||
    pathname.startsWith('/vendor/view-assign-ssl-sites') ||
    pathname.startsWith('/ssl/view-bihar') ||
    pathname.startsWith('/srt/') ||
    pathname.startsWith('/assign-vendor-') ||
    pathname.startsWith('/bihar-') ||
    pathname.startsWith('/jammu') ||
    pathname.startsWith('/jammu-') ||
    pathname.startsWith('/jk/') ||
    pathname.startsWith('/kashmir') ||
    pathname.startsWith('/goa') ||
    pathname.startsWith('/goa-') ||
    pathname.startsWith('/punjab') ||
    pathname.startsWith('/arunachal') ||
    pathname === '/add-vendor' ||
    pathname === '/view-vendor' ||
    pathname.startsWith('/vendor/add-workorder') ||
    pathname.startsWith('/vendor/view-workorder') ||
    pathname.startsWith('/vendor/view-rm-request') ||
    pathname === '/view-payment' ||
    pathname === '/view-vendor-complaint' ||
    pathname === '/view-daily-progress';
=======
<<<<<<< HEAD
    pathname.startsWith('/arunachal/shl/installation');
=======
    (!isVendor && pathname.startsWith('/arunachal'));
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> 1734fe6c6a1a76ca36492f9e29deed599b8f9488
  const isDlePortal = pathname.startsWith('/dle');
<<<<<<< HEAD
=======
  const isVPortal =
    pathname.startsWith('/v-portal') ||
    pathname.startsWith('/v-dashboard') ||
    pathname.startsWith('/v/') ||
    pathname === '/v' ||
<<<<<<< HEAD
    (isVendor && (pathname.startsWith('/vendor') || pathname.startsWith('/assam') || pathname.startsWith('/jammu') || pathname.startsWith('/up') || pathname.startsWith('/arunachal')));
=======
<<<<<<< HEAD
    (isVendor && (pathname.startsWith('/vendor') || pathname.startsWith('/assam') || pathname.startsWith('/jammu') || pathname.startsWith('/up')));
=======
    pathname.startsWith('/assam') ||
    pathname.startsWith('/jammu') ||
    pathname.startsWith('/up') ||
    pathname.startsWith('/bihar') ||
    pathname.startsWith('/ssl') ||
    pathname.startsWith('/srt');
>>>>>>> badb0f295a88dcf0659d85f3d42697131e540c1b
>>>>>>> 5088f43ed9f14038a9aea42e1ee87fc739be08a6
>>>>>>> a8381e22087a6facbaa7bc41be7c9e1e68fe84de

  return (
    <aside className="ax-sidebar" role="navigation" aria-label="Primary" ref={rootRef}>
      {/* ===== BRAND ===== */}
      <div className="ax-sidebar__brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <Link className="ax-sidebar__logo" to={isVendor ? '/v-dashboard' : '/'} aria-label="KLK Solar ERP home" style={{ textDecoration: 'none' }} onClick={onCloseDrawer}>
          <img
            src="/logo-abbr.png"
            alt="KLK"
            className="ax-sidebar__logo-small"
            style={{ width: 32, height: 32, objectFit: 'contain' }}
          />
          <img
            src="/logo-full.png"
            alt="KLK VENTURES (P) LTD"
            className="ax-sidebar__logo-large"
            style={{ maxHeight: 38, maxWidth: 155, objectFit: 'contain' }}
          />
        </Link>
        {drawerOpen && (
          <button
            type="button"
            className="ax-sidebar__drawer-close"
            onClick={onCloseDrawer}
            aria-label="Close navigation menu"
            title="Close menu"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              minWidth: 36,
              minHeight: 36,
              borderRadius: 8,
              border: '1px solid var(--ax-border, #e2e8f0)',
              background: 'var(--ax-surface, #f8fafc)',
              color: 'var(--ax-text-muted, #64748b)',
              cursor: 'pointer',
              marginLeft: 'auto',
              flexShrink: 0,
            }}
          >
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* ===== MENU FILTER ===== */}
      <div className="ax-sidebar__search">
        <svg
          className="ax-icon ax-sidebar__search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          width={24}
          height={24}
          aria-hidden="true"
        >
          <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
          <path d="M21 21l-6 -6" />
        </svg>
        <input
          type="search"
          className="ax-sidebar__filter"
          placeholder="Filter menu…"
          aria-label="Filter menu"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setFilter('')}
        />
        {filter && (
          <button
            type="button"
            className="ax-sidebar__filter-clear"
            onClick={() => setFilter('')}
            aria-label="Clear filter"
          >
            <svg
              className="ax-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              width={24}
              height={24}
              aria-hidden="true"
            >
              <path d="M18 6l-12 12" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* ===== NAV TREE ===== */}
      <nav className="ax-sidebar__nav" role="tree" aria-label="Main menu">
        {isVendor ? (
          <VPortalSidebar filter={filter} onNavigate={onCloseDrawer} />
        ) : isMainPortal ? (
          <MainPortalSidebar filter={filter} onNavigate={onCloseDrawer} />
        ) : isComplaintsPortal ? (
          <ComplaintsSidebar filter={filter} onNavigate={onCloseDrawer} />
        ) : isVendorManagement ? (
          <VendorManagementSidebar filter={filter} onNavigate={onCloseDrawer} />
        ) : isDlePortal ? (
          <DLESidebar filter={filter} onNavigate={onCloseDrawer} />
        ) : (
          <MainErpSidebar filter={filter} onNavigate={onCloseDrawer} />
        )}
      </nav>

      {/* ===== SIDEBAR FOOTER (LOGOUT) ===== */}
      <div
        className="ax-sidebar__footer"
        style={{
          padding: 'var(--ax-space-3) var(--ax-space-4)',
          borderTop: '1px solid var(--ax-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--ax-space-2)',
          background: '#fff',
          marginTop: 'auto',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, overflow: 'hidden' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--ax-accent)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              fontSize: '13px',
              flexShrink: 0,
            }}
          >
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div className="ax-sidebar__user-meta" style={{ minWidth: 0, overflow: 'hidden' }}>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--ax-text-strong)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.name || 'Administrator'}
            </div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--ax-text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.email || user?.role || 'Operations'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Sign out of ERP"
          aria-label="Log out"
          style={{
            width: 34,
            height: 34,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--ax-radius-md)',
            border: '1px solid var(--ax-border)',
            background: 'var(--ax-surface)',
            color: 'var(--ax-text-muted)',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--ax-surface-hover, rgba(255, 255, 255, 0.1))';
            e.currentTarget.style.color = 'var(--ax-text-strong)';
            e.currentTarget.style.borderColor = 'var(--ax-border-strong, var(--ax-border))';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--ax-surface)';
            e.currentTarget.style.color = 'var(--ax-text-muted)';
            e.currentTarget.style.borderColor = 'var(--ax-border)';
          }}
        >
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2" />
            <path d="M9 12h12l-3-3" />
            <path d="M18 15l3-3" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;