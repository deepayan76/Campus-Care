import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { trackMaintenanceRequest } from '../services/requestService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import RequestTimeline from '../components/RequestTimeline';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function TrackRequestPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = useCallback(async (codeToSearch) => {
    const cleaned = codeToSearch.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a Request ID such as CC-2026-0001.');
      setRequest(null);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await trackMaintenanceRequest(cleaned);
      setRequest(data);
    } catch (err) {
      setRequest(null);
      setError(err.message || 'Unable to find a maintenance request with that ID.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  function handleSubmit(event) {
    event.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    setSearchParams(cleaned ? { code: cleaned } : {});
    performLookup(cleaned);
  }

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Track Maintenance Request</h1>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleSubmit} className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="filter-item">
            <label htmlFor="track-code-input" className="form-label">
              Request ID
            </label>
            <input
              id="track-code-input"
              type="text"
              className="form-control mono"
              placeholder="CC-2026-0001"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Look Up Request'}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner label="Fetching request status..." />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && !request && (
        <EmptyState
          title="Enter a Request ID above"
          description="Every maintenance submission receives a unique tracking number in the format CC-YYYY-NNNN."
        />
      )}

      {!loading && request && (
        <div className="form-stack">
          <div className="card">
            <div className="card-header">
              <div>
                <div className="mono" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {request.request_code}
                </div>
                <h2 className="card-title" style={{ fontSize: '1.2rem' }}>
                  {request.title}
                </h2>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <StatusBadge status={request.status} />
                <PriorityBadge priority={request.priority} />
              </div>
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
                <div className="detail-item-label">Room / Area</div>
                <div className="detail-item-value">{request.room_details || 'Not specified'}</div>
              </div>
              <div>
                <div className="detail-item-label">Assigned Team</div>
                <div className="detail-item-value">
                  {request.assigned_team_name || 'Pending Department Review'}
                </div>
              </div>
              <div>
                <div className="detail-item-label">Submitted By</div>
                <div className="detail-item-value">
                  {request.reporter_name}
                  {request.is_guest_submission ? ' (Guest)' : ''}
                </div>
              </div>
              <div>
                <div className="detail-item-label">Submitted On</div>
                <div className="detail-item-value">
                  {new Date(request.created_at).toLocaleString()}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div className="detail-item-label">Issue Description</div>
              <p style={{ marginTop: '0.25rem', marginBottom: 0 }}>{request.description}</p>
            </div>

            {request.admin_notes && (
              <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>
                <strong>Department Notes:</strong> {request.admin_notes}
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
              <h2 className="card-title">Chronological Progress History</h2>
            </div>
            <RequestTimeline updates={request.updates} />
          </div>
        </div>
      )}
    </div>
  );
}
