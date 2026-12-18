import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { trackMaintenanceRequest } from '../services/requestService';
import { postTeamProgressUpdate } from '../services/teamService';
import { useToast } from '../hooks/useToast';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import RequestTimeline from '../components/RequestTimeline';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TeamRequestDetailPage() {
  const { requestCode } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('IN_PROGRESS');
  const [comment, setComment] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    try {
      const data = await trackMaintenanceRequest(requestCode);
      setRequest(data);
      if (['ASSIGNED', 'IN_PROGRESS', 'ON_HOLD'].includes(data.status)) {
        setStatus(data.status === 'ASSIGNED' ? 'IN_PROGRESS' : data.status);
      }
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load request details.');
    } finally {
      setLoading(false);
    }
  }, [requestCode]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  async function handleUpdateSubmit(event) {
    event.preventDefault();
    if (!request) return;
    setSubmitting(true);

    try {
      const updated = await postTeamProgressUpdate(request.id, {
        status,
        comment,
        resolution_notes: status === 'COMPLETED' ? resolutionNotes || comment : resolutionNotes,
      });
      setRequest(updated);
      setComment('');
      if (status === 'COMPLETED') {
        setResolutionNotes('');
      }
      addToast(`Updated ${updated.request_code} to ${updated.status}.`, 'success');
    } catch (err) {
      addToast(err.message || 'Unable to submit progress update.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSpinner label="Loading work order..." />;
  }

  if (error) {
    return (
      <div>
        <div className="alert alert-error">{error}</div>
        <Link to="/team" className="btn btn-secondary">
          Back to Assigned Work Orders
        </Link>
      </div>
    );
  }

  const isClosed = ['COMPLETED', 'REJECTED'].includes(request.status);
  const isAssignedToMyTeam = user?.team_id && request.assigned_team_id === user.team_id;

  return (
    <div className="form-stack">
      <div className="page-header">
        <div>
          <div className="mono form-hint">{request.request_code}</div>
          <h1>{request.title}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <StatusBadge status={request.status} />
          <PriorityBadge priority={request.priority} />
          <Link to="/team" className="btn btn-secondary btn-sm">
            Back
          </Link>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Work Order Details</h2>
          </div>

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
              <div className="detail-item-label">Room / Specific Area</div>
              <div className="detail-item-value">{request.room_details || 'Not specified'}</div>
            </div>
            <div>
              <div className="detail-item-label">Reporter</div>
              <div className="detail-item-value">{request.reporter_name}</div>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div className="detail-item-label">Reported Issue</div>
            <p style={{ marginTop: '0.25rem', marginBottom: 0 }}>{request.description}</p>
          </div>

          {request.admin_notes && (
            <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>
              <strong>Department Instructions:</strong> {request.admin_notes}
            </div>
          )}

          {request.resolution_notes && (
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              <strong>Resolution Summary:</strong> {request.resolution_notes}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Update Progress / Complete Work</h2>
          </div>

          {!isAssignedToMyTeam ? (
            <div className="alert alert-error" style={{ marginBottom: 0 }}>
              This request is not assigned to your maintenance team ({user?.team_name || 'Unknown'}).
            </div>
          ) : isClosed ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              This work order is already marked <strong>{request.status}</strong>.
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleUpdateSubmit}>
              <div className="form-field">
                <label htmlFor="team-update-status" className="form-label">
                  New Status
                </label>
                <select
                  id="team-update-status"
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="ON_HOLD">ON HOLD</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="team-update-comment" className="form-label">
                  Progress Comment<span className="required-mark">*</span>
                </label>
                <textarea
                  id="team-update-comment"
                  rows={3}
                  className="form-control"
                  placeholder="Describe inspection findings, repair steps taken, or reason for hold..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>

              {status === 'COMPLETED' && (
                <div className="form-field">
                  <label htmlFor="team-resolution-notes" className="form-label">
                    Final Resolution Notes
                  </label>
                  <textarea
                    id="team-resolution-notes"
                    rows={2}
                    className="form-control"
                    placeholder="Summary of the completed repair (defaults to progress comment if blank)"
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                  />
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? 'Recording Update...'
                  : status === 'COMPLETED'
                    ? 'Mark Request Completed'
                    : 'Save Progress Update'}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Chronological Update History</h2>
        </div>
        <RequestTimeline updates={request.updates} />
      </div>
    </div>
  );
}
