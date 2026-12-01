import { Link } from 'react-router-dom';

export function ComplaintsDashboard() {
  return (
    <div style={{ padding: '8px 4px 32px 4px', maxWidth: '1200px' }}>
      <nav
        aria-label="Breadcrumb"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          color: '#64748b',
          marginBottom: '16px',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            color: '#334155',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
          ERP Dashboard
        </Link>
        <span style={{ color: '#94a3b8' }}>›</span>
        <span style={{ color: '#1e293b', fontWeight: 600 }}>Complaints Dashboard</span>
      </nav>

      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 700, color: '#0f172a' }}>
          Complaints Dashboard
        </h1>
        <p style={{ margin: '0 auto', maxWidth: '500px', fontSize: '14px', color: '#64748b' }}>
          Select a state and complaint category from the sidebar to manage complaints.
        </p>
      </div>
    </div>
  );
}

export default ComplaintsDashboard;
