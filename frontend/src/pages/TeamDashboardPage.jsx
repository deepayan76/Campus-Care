import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchTeamRequests } from '../services/teamService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function TeamDashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTeamRequests({ status: statusFilter });
      setRequests(data.requests);
      setSummary(data.summary);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load assigned work orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadWorkOrders();
  }, [loadWorkOrders]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{user?.team_name || 'Maintenance Team Dashboard'}</h1>
        </div>
      </div>

      {summary && (
        <div className="stats-grid">
          <StatCard label="Total Assigned" value={summary.total} />
          <StatCard label="Newly Assigned" value={summary.assigned} />
          <StatCard label="In Progress" value={summary.in_progress} />
          <StatCard label="On Hold" value={summary.on_hold} />
          <StatCard label="Completed" value={summary.completed} />
        </div>
      )}

      <div className="card">
        <div className="filter-bar">
          <div className="filter-item" style={{ maxWidth: '240px' }}>
            <label htmlFor="team-status-filter" className="form-label">
              Filter by Status
            </label>
            <select
              id="team-status-filter"
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Assigned</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading assigned work orders..." />}
        {!loading && error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && requests.length === 0 && (
          <EmptyState
            title="No assigned work orders"
            description="Requests assigned to your team by the Maintenance Department will appear here."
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
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td className="mono">{req.request_code}</td>
                    <td>
                      <strong>{req.title}</strong>
                      <div className="form-hint">{req.category_name}</div>
                    </td>
                    <td>
                      {req.location_name}
                      {req.room_details ? <div className="form-hint">{req.room_details}</div> : null}
                    </td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>{new Date(req.updated_at).toLocaleString()}</td>
                    <td>
                      <Link
                        to={`/team/requests/${encodeURIComponent(req.request_code)}`}
                        state={{ requestId: req.id }}
                        className="btn btn-primary btn-sm"
                      >
                        Manage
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
