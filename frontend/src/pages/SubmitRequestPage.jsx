import { useState } from 'react';
import { Link } from 'react-router-dom';
import RequestForm from '../components/RequestForm';

export default function SubmitRequestPage() {
  const [createdRequest, setCreatedRequest] = useState(null);

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Submit a Maintenance Request</h1>
        </div>
      </div>

      {createdRequest && (
        <div className="alert alert-success" role="status">
          <strong>Request Submitted!</strong> Your tracking ID is{' '}
          <span className="mono" style={{ fontWeight: 700 }}>
            {createdRequest.request_code}
          </span>
          .{' '}
          <Link to={`/track?code=${encodeURIComponent(createdRequest.request_code)}`}>
            Track this request now
          </Link>
        </div>
      )}

      <div className="card">
        <RequestForm onSubmitted={(req) => setCreatedRequest(req)} />
      </div>
    </div>
  );
}
