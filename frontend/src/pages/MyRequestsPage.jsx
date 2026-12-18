import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyRequests } from '../services/requestService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const STATUS_FILTERS = [
  '',
  'SUBMITTED',
  'UNDER_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'REJECTED',
];

export default function MyRequestsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchMyRequests(statusFilter)
      .then((rows) => {
        if (!cancelled) {
          setRequests(rows);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to fetch your requests.');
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
  }, [statusFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Maintenance Requests</h1>
        </div>
        <Link to="/dashboard/submit" className="btn btn-primary">
          + New Request
        </Link>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="filter-item" style={{ maxWidth: '240px' }}>
            <label htmlFor="my-status-filter" className="form-label">
              Filter by Status
            </label>
            <select
              id="my-status-filter"
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status || 'ALL'} value={status}>
                  {status ? status.replace('_', ' ') : 'All Statuses'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading request history..." />}
        {!loading && error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && requests.length === 0 && (
          <EmptyState
            title="No matching requests"
            description="Try clearing the status filter or submit a new maintenance request."
            action={
              <Link to="/dashboard/submit" className="btn btn-primary">
                Submit Request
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
                  <th>Title &amp; Category</th>
                  <th>Location</th>
                  <th>Assigned Team</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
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
                    <td>{req.assigned_team_name || 'Pending'}</td>
                    <td>
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td>{new Date(req.created_at).toLocaleDateString()}</td>
                    <td>
                      <Link
                        to={`/dashboard/requests/${encodeURIComponent(req.request_code)}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Timeline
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
