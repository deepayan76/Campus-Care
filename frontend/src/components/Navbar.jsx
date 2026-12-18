import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePathForRole } from '../services/authService';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">CC</span>
          <span>CampusCare</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink
            to="/catalogue"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Catalogue
          </NavLink>
          <NavLink
            to="/submit"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Report Issue
          </NavLink>
          <NavLink
            to="/track"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Track Request
          </NavLink>
          {user && (
            <NavLink
              to={getHomePathForRole(user.role)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-user">
          {user ? (
            <>
              <div className="nav-user-meta">
                <div className="nav-user-name">{user.full_name}</div>
                <div className="nav-user-role">{user.role.replace('_', ' ')}</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
