import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function getNavItemsForRole(role) {
  switch (role) {
    case 'DEPT_ADMIN':
      return [
        { to: '/admin', label: 'Department Dashboard', end: true },
        { to: '/catalogue', label: 'Maintenance Catalogue' },
        { to: '/track', label: 'Public Tracker' },
        { to: '/submit', label: 'Submit Request' },
      ];
    case 'TEAM_MEMBER':
      return [
        { to: '/team', label: 'Assigned Work Orders', end: true },
        { to: '/catalogue', label: 'Maintenance Catalogue' },
        { to: '/track', label: 'Public Tracker' },
      ];
    default:
      return [
        { to: '/dashboard', label: 'Overview', end: true },
        { to: '/catalogue', label: 'Maintenance Catalogue' },
        { to: '/dashboard/submit', label: 'New Request' },
        { to: '/dashboard/requests', label: 'My Requests' },
        { to: '/track', label: 'Public Tracker' },
      ];
  }
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = getNavItemsForRole(user?.role);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link to="/" className="sidebar-brand">
          <span className="brand-mark">CC</span>
          <span>CampusCare</span>
        </Link>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontWeight: 600 }}>{user?.full_name}</div>
          <div className="sidebar-user-role">
            {user?.role?.replace('_', ' ')}
            {user?.team_name ? ` • ${user.team_name}` : ''}
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <strong>University Facility Operations</strong>
          </div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Signed in as <strong>{user?.email}</strong>
          </div>
        </header>

        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
