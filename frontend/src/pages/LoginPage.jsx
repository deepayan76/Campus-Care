import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePathForRole } from '../services/authService';
import { useToast } from '../hooks/useToast';

const CORE_ACCOUNTS = [
  {
    label: 'Student',
    sublabel: 'Submit & track personal requests',
    email: 'student@campuscare.edu',
  },
  {
    label: 'Faculty Member (Admin)',
    sublabel: 'Classify, assign teams & manage catalogue',
    email: 'admin@campuscare.edu',
  },
];

const TEAM_ACCOUNTS = [
  {
    label: 'Electrical Maintenance Team',
    sublabel: 'ELEC',
    email: 'tech.elec@campuscare.edu',
  },
  {
    label: 'Plumbing & Water Supply Team',
    sublabel: 'PLUMB',
    email: 'tech.plumb@campuscare.edu',
  },
  {
    label: 'IT & Network Infrastructure Team',
    sublabel: 'NET',
    email: 'tech.net@campuscare.edu',
  },
  {
    label: 'Carpentry & Civil Works Team',
    sublabel: 'CIVIL',
    email: 'tech.civil@campuscare.edu',
  },
  {
    label: 'HVAC & Cooling Systems Team',
    sublabel: 'HVAC',
    email: 'tech.hvac@campuscare.edu',
  },
  {
    label: 'Sanitation & Housekeeping Team',
    sublabel: 'SANIT',
    email: 'tech.sanit@campuscare.edu',
  },
  {
    label: 'General Campus Facilities Team',
    sublabel: 'GEN',
    email: 'tech.gen@campuscare.edu',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function performLogin(credentials) {
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(credentials);
      addToast(`Signed in as ${loggedInUser.full_name}.`, 'success');
      const target = location.state?.from?.pathname || getHomePathForRole(loggedInUser.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    performLogin({ email, password });
  }

  function handleInstantLogin(demoEmail) {
    setEmail(demoEmail);
    setPassword('Password@123');
    performLogin({ email: demoEmail, password: 'Password@123' });
  }

  return (
    <div style={{ maxWidth: '540px', margin: '1rem auto' }}>
      <div className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: '1.3rem' }}>
            Sign In to CampusCare
          </h1>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <div className="detail-item-label" style={{ marginBottom: '0.6rem' }}>
            Quick Login (Users &amp; Admin)
          </div>

          <div className="form-stack" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
            <Link
              to="/submit"
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'space-between' }}
            >
              <span>Guest User</span>
              <span style={{ fontWeight: 400, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                No sign-in required
              </span>
            </Link>

            {CORE_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left' }}
                disabled={submitting}
                onClick={() => handleInstantLogin(account.email)}
              >
                <span>{account.label}</span>
                <span style={{ fontWeight: 400, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {account.sublabel}
                </span>
              </button>
            ))}
          </div>

          <div className="detail-item-label" style={{ marginBottom: '0.6rem' }}>
            Maintenance Teams
          </div>

          <div className="form-stack" style={{ gap: '0.45rem' }}>
            {TEAM_ACCOUNTS.map((team) => (
              <button
                key={team.email}
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left' }}
                disabled={submitting}
                onClick={() => handleInstantLogin(team.email)}
              >
                <span>{team.label}</span>
                <span className="mono" style={{ fontWeight: 600, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {team.sublabel}
                </span>
              </button>
            ))}
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.25rem 0' }} />

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              placeholder="name@campuscare.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', marginBottom: 0, fontSize: '0.9rem' }}>
          Need a student account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}
