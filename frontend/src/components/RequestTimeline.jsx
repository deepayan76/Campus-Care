import StatusBadge from './StatusBadge';

function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString();
}

export default function RequestTimeline({ updates = [] }) {
  if (updates.length === 0) {
    return <p className="form-hint">No status updates recorded yet.</p>;
  }

  return (
    <ol className="timeline">
      {updates.map((item) => (
        <li key={item.id} className="timeline-item">
          <span className="timeline-dot" aria-hidden="true" />
          <div className="timeline-meta">
            <StatusBadge status={item.new_status} />
            <span>{formatDateTime(item.created_at)}</span>
            {item.updated_by_name && (
              <span>
                by <strong>{item.updated_by_name}</strong>
                {item.updated_by_role ? ` (${item.updated_by_role.replace('_', ' ')})` : ''}
              </span>
            )}
          </div>
          <p className="timeline-comment">{item.comment}</p>
        </li>
      ))}
    </ol>
  );
}
