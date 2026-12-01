import { Link } from 'react-router-dom';

interface ComplaintPagePlaceholderProps {
  state: string;
  category: string;
  title: string;
  route: string;
}

export function ComplaintPagePlaceholder({
  state,
  category,
  title,
  route,
}: ComplaintPagePlaceholderProps) {
  return (
    <div style={{ padding: '8px 4px 32px 4px', maxWidth: '1100px' }}>
      <nav
        aria-label="Breadcrumb"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          color: '#64748b',
          marginBottom: '16px',
          flexWrap: 'wrap',
        }}
      >
        <Link
          to="/complaint-dashboard"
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
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Complaints Dashboard
        </Link>
        <span style={{ color: '#94a3b8' }}>›</span>
        <span>{state}</span>
        <span style={{ color: '#94a3b8' }}>›</span>
        <span>{category}</span>
        <span style={{ color: '#94a3b8' }}>›</span>
        <span style={{ color: '#1e293b', fontWeight: 600 }}>{title}</span>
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
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '999px',
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '14px',
          }}
        >
          {state} • {category}
        </div>
        <h1
          style={{
            margin: '0 0 8px 0',
            fontSize: '22px',
            fontWeight: 700,
            color: '#0f172a',
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: '0 auto 16px auto',
            maxWidth: '480px',
            fontSize: '14px',
            color: '#64748b',
          }}
        >
          Page ready for design &amp; API integration.
        </p>
        <code
          style={{
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: '6px',
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
            color: '#475569',
          }}
        >
          {route}
        </code>
      </div>
    </div>
  );
}

export default ComplaintPagePlaceholder;
