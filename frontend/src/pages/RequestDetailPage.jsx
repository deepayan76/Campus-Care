import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { trackMaintenanceRequest } from '../services/requestService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import RequestTimeline from '../components/RequestTimeline';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RequestDetailPage() {
  const { requestCode } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    trackMaintenanceRequest(requestCode)
      .then((data) => {
        if (!cancelled) {
          setRequest(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load request details.');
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
  }, [requestCode]);

  if (loading) {
    return <LoadingSpinner label="Loading request details..." />;
  }

  if (error) {
    return (
      <div>
        <div className="alert alert-error">{error}</div>
        <Link to="/dashboard/requests" className="btn btn-secondary">
          Back to My Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="form-stack">
      <div className="page-header">
        <div>
          <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            {request.request_code}
          </div>
          <h1>{request.title}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <StatusBadge status={request.status} />
          <PriorityBadge priority={request.priority} />
          <Link to="/dashboard/requests" className="btn btn-secondary btn-sm">
            Back
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="detail-list">
          <div>
            <div className="detail-item-label">Category</div>
            <div className="detail-item-value">{request.category_name}</div>
          </div>
          <div>
            <div className="detail-item-label">Location</div>
            <div className="detail-item-value">
              {request.location_name} ({request.building_code})
            </div>
          </div>
          <div>
            <div className="detail-item-label">Room / Area</div>
            <div className="detail-item-value">{request.room_details || 'Not specified'}</div>
          </div>
          <div>
            <div className="detail-item-label">Assigned Team</div>
            <div className="detail-item-value">
              {request.assigned_team_name || 'Awaiting Assignment'}
            </div>
          </div>
          <div>
            <div className="detail-item-label">Submitted On</div>
            <div className="detail-item-value">
              {new Date(request.created_at).toLocaleString()}
            </div>
          </div>
          {request.completed_at && (
            <div>
              <div className="detail-item-label">Completed On</div>
              <div className="detail-item-value">
                {new Date(request.completed_at).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <div className="detail-item-label">Description</div>
          <p style={{ marginTop: '0.25rem', marginBottom: 0 }}>{request.description}</p>
        </div>

        {request.admin_notes && (
          <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>
            <strong>Department Notes:</strong> {request.admin_notes}
          </div>
        )}

        {request.resolution_notes && (
          <div className="alert alert-success" style={{ marginBottom: 0 }}>
            <strong>Resolution Notes:</strong> {request.resolution_notes}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Progress Timeline</h2>
        </div>
        <RequestTimeline updates={request.updates} />
      </div>
    </div>
  );
}
