import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchMyRequests } from '../services/requestService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchMyRequests()
      .then((rows) => {
        if (!cancelled) {
          setRequests(rows);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load your maintenance requests.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openCount = requests.filter(
    (r) => !['COMPLETED', 'REJECTED'].includes(r.status)
  ).length;
  const inProgressCount = requests.filter((r) =>
    ['ASSIGNED', 'IN_PROGRESS'].includes(r.status)
  ).length;
  const completedCount = requests.filter((r) => r.status === 'COMPLETED').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome {user?.full_name}</h1>
        </div>
        <Link to="/dashboard/submit" className="btn btn-primary">
          + Submit New Request
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Submitted" value={requests.length} />
        <StatCard label="Active / Open" value={openCount} />
        <StatCard label="With Maintenance Team" value={inProgressCount} />
        <StatCard label="Completed" value={completedCount} />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Maintenance Requests</h2>
          <Link to="/dashboard/requests" className="btn btn-secondary btn-sm">
            View All
          </Link>
        </div>

        {loading && <LoadingSpinner label="Loading your requests..." />}
        {!loading && error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && requests.length === 0 && (
          <EmptyState
            title="No maintenance requests yet"
            description="Report an issue in your classroom, hostel, or campus area to get started."
            action={
              <Link to="/dashboard/submit" className="btn btn-primary">
                Report an Issue
              </Link>
            }
          />
        )}

        {!loading && !error && requests.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Issue</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 5).map((req) => (
                  <tr key={req.id}>
                    <td className="mono">{req.request_code}</td>
                    <td>
                      <strong>{req.title}</strong>
                      <div className="form-hint">{req.category_name}</div>
                    </td>
                    <td>{req.location_name}</td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>{new Date(req.updated_at).toLocaleDateString()}</td>
                    <td>
                      <Link
                        to={`/dashboard/requests/${encodeURIComponent(req.request_code)}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
