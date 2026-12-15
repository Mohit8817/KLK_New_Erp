import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../V-Portal/v-portal-sidebar.css';

interface ComplaintNavItem {
  title: string;
  to: string;
}

interface ComplaintCategoryGroup {
  id: string;
  title: string;
  items: ComplaintNavItem[];
}

interface ComplaintStateSection {
  section: string;
  state: string;
  categories: ComplaintCategoryGroup[];
}

const COMPLAINTS_NAVIGATION: ComplaintStateSection[] = [
  /* ═══════════════════ KASHMIR ═══════════════════ */
  {
    section: 'Kashmir',
    state: 'kashmir',
    categories: [
      {
        id: 'kashmir.swp',
        title: 'SWP Complaint',
        items: [
          { title: 'Dashboard', to: '/swp-complaint-dashboard/kashmir' },
          { title: 'Add SWP Complaint', to: '/kashmir-swp-complaint' },
          { title: 'View SWP Complaint', to: '/view-kashmir-swp-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ JAMMU ═══════════════════ */
  {
    section: 'Jammu',
    state: 'jammu',
    categories: [
      {
        id: 'jammu.swp',
        title: 'SWP Complaint',
        items: [
          { title: 'Dashboard', to: '/swp-complaint-dashboard/jammu' },
          { title: 'Add SWP Complaint', to: '/jammu-swp-complaint' },
          { title: 'View SWP Complaint', to: '/view-jammu-swp-complaint' },
        ],
      },
      {
        id: 'jammu.shl',
        title: 'SHL Complaint',
        items: [
          { title: 'Dashboard', to: '/shl-complaint-dashboard/jammu' },
          { title: 'Add SHL Complaint', to: '/jammu-shl-complaint' },
          { title: 'View SHL Complaint', to: '/view-jammu-shl-complaint' },
        ],
      },
      {
        id: 'jammu.srt',
        title: 'SRT 70MW Complaint',
        items: [
          { title: 'Dashboard', to: '/srt-complaint-dashboard/jammu' },
          { title: 'Add SRT 70MW Complaint', to: '/jammu-srt-70mw-complaint' },
          { title: 'View SRT 70MW Complaint', to: '/view-jammu-srt-70mw-complaint' },
        ],
      },
      {
        id: 'jammu.ssl',
        title: 'SSL Complaint',
        items: [
          { title: 'Dashboard', to: '/ssl-complaint-dashboard/jammu' },
          { title: 'Add SSL Complaint', to: '/jammu-ssl-complaint' },
          { title: 'View SSL Complaint', to: '/view-jammu-ssl-complaint' },
          { title: 'View All SSL Complaint', to: '/view-all-jammu-ssl-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ UTTAR PRADESH ═══════════════════ */
  {
    section: 'UP',
    state: 'up',
    categories: [
      {
        id: 'up.kusum-b',
        title: 'Kusum B Complaint',
        items: [
          { title: 'Dashboard', to: '/kusum-b-complaint-dashboard/up' },
          { title: 'Add Kusum B Complaint', to: '/up-kusum-b-complaint' },
          { title: 'View Kusum B Complaint', to: '/view-up-kusum-b-complaint' },
        ],
      },
      {
        id: 'up.kusum-c',
        title: 'Kusum C Complaint',
        items: [
          { title: 'Dashboard', to: '/kusum-c-complaint-dashboard/up' },
          { title: 'Add Kusum C Complaint', to: '/up-kusum-c-complaint' },
          { title: 'View Kusum C Complaint', to: '/view-up-kusum-c-complaint' },
        ],
      },
      {
        id: 'up.ongrid',
        title: 'Ongrid Complaint',
        items: [
          { title: 'Dashboard', to: '/ongrid-complaint-dashboard/up' },
          { title: 'Add Ongrid Complaint', to: '/up-ongrid-complaint' },
          { title: 'View Ongrid Complaint', to: '/view-up-ongrid-complaint' },
        ],
      },
      {
        id: 'up.offgrid',
        title: 'Offgrid Complaints',
        items: [
          { title: 'Dashboard', to: '/offgrid-complaint-dashboard/up' },
          { title: 'Add Offgrid Complaint', to: '/up-offgrid-complaint' },
          { title: 'View Offgrid Complaint', to: '/view-up-offgrid-complaint' },
        ],
      },
      {
        id: 'up.power-pack',
        title: 'Power Pack Complaints',
        items: [
          { title: 'Dashboard', to: '/power-pack-complaint-dashboard/up' },
          { title: 'Add PP Complaint', to: '/up-power-pack-complaint' },
          { title: 'View PP Complaint', to: '/view-up-power-pack-complaint' },
        ],
      },
      {
        id: 'up.ssl',
        title: 'SSL Complaints',
        items: [
          { title: 'Dashboard', to: '/ssl-complaint-dashboard/up' },
          { title: 'Add SSL Complaint', to: '/up-ssl-complaint' },
          { title: 'View SSL Complaint', to: '/view-up-ssl-complaint' },
          { title: 'View All SSL Complaint', to: '/view-all-up-ssl-complaint' },
        ],
      },
      {
        id: 'up.resco',
        title: 'Resco Complaints',
        items: [
          { title: 'Dashboard', to: '/complaint/up/resco-complaint-dashboard/up' },
          { title: 'Add Resco Complaint', to: '/complaint/up/resco-add-complaint' },
          { title: 'View Resco Complaint', to: '/complaint/up/resco-view-complaint' },
        ],
      },
      {
        id: 'up.srlmsrt',
        title: 'SRLMSRT Complaints',
        items: [
          { title: 'Dashboard', to: '/srlmsrt-complaint-dashboard/up' },
          { title: 'Add SRLMSRT Complaint', to: '/up-srlmsrt-complaint' },
          { title: 'View SRLMSRT Complaint', to: '/view-up-srlmsrt-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ BIHAR ═══════════════════ */
  {
    section: 'Bihar',
    state: 'bihar',
    categories: [
      {
        id: 'bihar.srt',
        title: 'SRT Complaint',
        items: [
          { title: 'Dashboard', to: '/srt-complaint-dashboard/bihar' },
          { title: 'Add SRT Complaint', to: '/bihar-srt-complaint' },
          { title: 'View SRT Complaint', to: '/view-bihar-srt-complaint' },
        ],
      },
      {
        id: 'bihar.ssl',
        title: 'SSL Complaint',
        items: [
          { title: 'Dashboard', to: '/ssl-complaint-dashboard/bihar' },
          { title: 'Add SSL Complaint', to: '/bihar-ssl-complaint' },
          { title: 'View SSL Complaint', to: '/view-bihar-ssl-complaint' },
          { title: 'View All SSL Complaint', to: '/view-all-bihar-ssl-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ KARNATAKA ═══════════════════ */
  {
    section: 'Karnataka',
    state: 'karnataka',
    categories: [
      {
        id: 'karnataka.swp',
        title: 'SWP Complaint',
        items: [
          { title: 'Dashboard', to: '/swp-complaint-dashboard/karnataka' },
          { title: 'Add SWP Complaint', to: '/karnataka-swp-complaint' },
          { title: 'View SWP Complaint', to: '/view-karnataka-swp-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ HIMACHAL ═══════════════════ */
  {
    section: 'Himachal',
    state: 'himachal',
    categories: [
      {
        id: 'himachal.shl',
        title: 'SHL Complaint',
        items: [
          { title: 'Dashboard', to: '/shl-complaint-dashboard/himachal' },
          { title: 'Add SHL Complaint', to: '/himachal-shl-complaint' },
          { title: 'View SHL Complaint', to: '/view-himachal-shl-complaint' },
        ],
      },
      {
        id: 'himachal.ssl',
        title: 'SSL Complaint',
        items: [
          { title: 'Dashboard', to: '/ssl-complaint-dashboard/himachal' },
          { title: 'Add SSL Complaint', to: '/himachal-ssl-complaint' },
          { title: 'View SSL Complaint', to: '/view-himachal-ssl-complaint' },
          { title: 'View All SSL Complaint', to: '/view-all-himachal-ssl-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ JHARKHAND ═══════════════════ */
  {
    section: 'Jharkhand',
    state: 'jharkhand',
    categories: [
      {
        id: 'jharkhand.shl',
        title: 'SHL Complaint',
        items: [
          { title: 'Dashboard', to: '/shl-complaint-dashboard/jharkhand' },
          { title: 'Add SHL Complaint', to: '/jharkhand-shl-complaint' },
          { title: 'View SHL Complaint', to: '/view-jharkhand-shl-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ TRIPURA ═══════════════════ */
  {
    section: 'Tripura',
    state: 'tripura',
    categories: [
      {
        id: 'tripura.shl',
        title: 'SHL Complaint',
        items: [
          { title: 'Dashboard', to: '/shl-complaint-dashboard/tripura' },
          { title: 'Add SHL Complaint', to: '/tripura-shl-complaint' },
          { title: 'View SHL Complaint', to: '/view-tripura-shl-complaint' },
        ],
      },
    ],
  },

  /* ═══════════════════ GOA ═══════════════════ */
  {
    section: 'Goa',
    state: 'goa',
    categories: [
      {
        id: 'goa.srt',
        title: 'SRT Complaint',
        items: [
          { title: 'Dashboard', to: '/srt-complaint-dashboard/goa' },
          { title: 'Add SRT Complaint', to: '/goa-srt-complaint' },
          { title: 'View SRT Complaint', to: '/view-goa-srt-complaint' },
        ],
      },
    ],
  },
];

export const COMPLAINT_ROUTE_PATHS: string[] = [
  '/complaint-dashboard',
  '/complaints',
  ...COMPLAINTS_NAVIGATION.flatMap((sec) =>
    sec.categories.flatMap((cat) => cat.items.map((item) => item.to))
  ),
];

export function ComplaintsSidebar({
  filter = '',
  onNavigate,
}: {
  filter?: string;
  onNavigate?: () => void;
}) {
  const location = useLocation();
  const currentPath = location.pathname;
  const isDashboardActive = currentPath === '/complaint-dashboard' || currentPath === '/complaints';
  const q = filter.trim().toLowerCase();

  return (
    <div className="vp-sidebar">
      {/* ── Top Portal Switcher Card (matches V-Portal / DLE pattern) ── */}
      <div className="vp-sb__top-card">
        <div className="vp-sb__portal-info">
          <div className="vp-sb__portal-badge-icon" style={{ background: '#fef2f2', borderColor: 'rgba(220, 38, 38, 0.25)', color: '#dc2626' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div className="vp-sb__portal-text">
            <span className="vp-sb__portal-title">
              Complaints Desk
              <span className="vp-sb__live-dot" style={{ background: '#ef4444', boxShadow: '0 0 0 2px rgba(239, 68, 68, 0.25)' }} />
            </span>
            <span className="vp-sb__portal-sub">Service &amp; Breakdowns</span>
          </div>
        </div>
        <Link to="/" className="vp-sb__back-btn" onClick={onNavigate}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>Back to Main ERP</span>
        </Link>
      </div>

      {/* ── Primary Complaints Dashboard Link ── */}
      <div className="vp-sb__item-wrapper" style={{ marginBottom: 10 }}>
        <Link
          to="/complaint-dashboard"
          className={`vp-sb__item-link vp-sb__item-link--dashboard ${isDashboardActive ? 'is-active' : ''}`}
          onClick={onNavigate}
          title="Complaints Dashboard"
          data-tooltip="Complaints Dashboard"
        >
          <div className="vp-sb__icon-box vp-sb__icon-box--dashboard">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </div>
          <span className="vp-sb__label">Dashboard</span>
          <span className="vp-sb__badge-pill">Overview</span>
        </Link>
      </div>

      {/* ── State Navigation Sections ── */}
      {COMPLAINTS_NAVIGATION.map((sec) => {
        const filteredCategories = sec.categories
          .map((cat) => {
            const matchingItems = cat.items.filter(
              (item) =>
                !q ||
                item.title.toLowerCase().includes(q) ||
                cat.title.toLowerCase().includes(q) ||
                sec.section.toLowerCase().includes(q)
            );
            return matchingItems.length ? { ...cat, items: matchingItems } : null;
          })
          .filter(Boolean) as ComplaintCategoryGroup[];

        if (!filteredCategories.length) return null;

        return (
          <div key={sec.section} className="vp-sb__section-group">
            <div className="vp-sb__section">
              <span className="vp-sb__section-title">{sec.section}</span>
            </div>
            {filteredCategories.map((cat) => (
              <ComplaintCategoryItem
                key={cat.id}
                category={cat}
                currentPath={currentPath}
                filter={q}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Level 1: Category (e.g. SWP Complaint, SHL Complaint, SSL Complaint) — exact V-Portal pattern */
function ComplaintCategoryItem({
  category,
  currentPath,
  filter,
  onNavigate,
}: {
  category: ComplaintCategoryGroup;
  currentPath: string;
  filter: string;
  onNavigate?: () => void;
}) {
  const hasActiveChild = category.items.some((item) => currentPath === item.to);
  const [open, setOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) {
      setOpen(true);
    }
  }, [hasActiveChild]);

  const isOpen = filter ? true : open;

  return (
    <div className="vp-sb__group">
      <button
        type="button"
        className={`vp-sb__item-btn vp-sb__item-btn--group ${hasActiveChild ? 'is-trail' : ''}`}
        onClick={() => setOpen((o) => !o)}
        title={category.title}
        data-tooltip={category.title}
      >
        <div className="vp-sb__icon-box vp-sb__icon-box--complaints">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <span className="vp-sb__label">{category.title}</span>
        <svg
          className={`vp-sb__caret ${isOpen ? 'is-open' : ''}`}
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* ── Collapsed Flyout Popover (Active only when rail is collapsed) ── */}
      <div className="vp-sb__flyout" role="menu" aria-label={category.title}>
        <div className="vp-sb__flyout-header">
          <span className="vp-sb__flyout-title">{category.title}</span>
        </div>
        <div className="vp-sb__flyout-list">
          {category.items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`vp-sb__flyout-link ${currentPath === item.to ? 'is-active' : ''}`}
              onClick={onNavigate}
            >
              <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="6" />
              </svg>
              <span>{item.title}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Smooth CSS Grid Accordion for Expanded/Mobile view ── */}
      <div className={`vp-sb__collapse-wrapper ${isOpen ? 'is-open' : ''}`}>
        <div className="vp-sb__collapse-inner">
          <div className="vp-sb__children-tree">
            <div className="vp-sb__leaf-tree">
              {category.items.map((item) => {
                const active = currentPath === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`vp-sb__leaf-link ${active ? 'is-active' : ''}`}
                    onClick={onNavigate}
                  >
                    <svg className="vp-sb__leaf-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="6" />
                    </svg>
                    <span className="vp-sb__label">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplaintsSidebar;
