import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePathForRole } from '../services/authService';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="landing-page">
      <div className="landing-masthead">
        <span className="landing-kicker"><span className="service-light" /> Campus facilities service desk</span>
        <span className="landing-edition">UNIVERSITY OPERATIONS <span>·</span> 01</span>
      </div>

      <section className="landing-hero">
        <div className="landing-copy">
          <p className="hero-eyebrow">Report it. We’ll route it.</p>
          <h1 className="hero-title">A better campus starts with the small things working.</h1>
          <p className="hero-lead">
            Tell us what needs attention. CampusCare gets your request to the right maintenance team
            and keeps the progress in one place.
          </p>
          <div className="hero-actions">
            <Link to="/submit" className="btn btn-primary landing-primary">
              Report an issue <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/track" className="landing-text-link">Track a request <span aria-hidden="true">→</span></Link>
          </div>
          <div className="landing-note">
            <span className="landing-note-rule" />
            No account needed to report an issue.
          </div>
        </div>

        <aside className="landing-route" aria-label="How a maintenance request is handled">
          <div className="route-heading">
            <span>HOW IT GETS DONE</span>
            <span className="route-index">01 — 03</span>
          </div>
          <ol className="route-steps">
            <li>
              <span className="route-number">01</span>
              <div><strong>Tell us what’s wrong</strong><p>Choose a service and add the location.</p></div>
            </li>
            <li>
              <span className="route-number">02</span>
              <div><strong>We send it to the right team</strong><p>Facilities staff review and assign the work.</p></div>
            </li>
            <li>
              <span className="route-number">03</span>
              <div><strong>Follow every update</strong><p>Use your request ID to see progress.</p></div>
            </li>
          </ol>
          <div className="route-foot">
            <span>REQUEST ID FORMAT</span>
            <code>CC-YYYY-0001</code>
          </div>
        </aside>
      </section>

      <section className="landing-shortcuts" aria-label="CampusCare services">
        <Link to="/catalogue" className="shortcut-link">
          <span className="shortcut-number">A</span>
          <span className="shortcut-copy"><strong>Browse services</strong><small>See what the facilities team handles</small></span>
          <span className="shortcut-arrow" aria-hidden="true">↗</span>
        </Link>
        <Link to="/track" className="shortcut-link">
          <span className="shortcut-number">B</span>
          <span className="shortcut-copy"><strong>Track a repair</strong><small>Check the latest request update</small></span>
          <span className="shortcut-arrow" aria-hidden="true">↗</span>
        </Link>
        {user ? (
          <Link to={getHomePathForRole(user.role)} className="shortcut-link">
            <span className="shortcut-number">C</span>
            <span className="shortcut-copy"><strong>Open your workspace</strong><small>See your CampusCare dashboard</small></span>
            <span className="shortcut-arrow" aria-hidden="true">↗</span>
          </Link>
        ) : (
          <Link to="/login" className="shortcut-link">
            <span className="shortcut-number">C</span>
            <span className="shortcut-copy"><strong>Sign in</strong><small>Manage your submitted requests</small></span>
            <span className="shortcut-arrow" aria-hidden="true">↗</span>
          </Link>
        )}
      </section>
    </div>
  );
}
