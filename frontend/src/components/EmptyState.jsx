export default function EmptyState({ title, description, action = null }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description && <p style={{ marginBottom: action ? '1rem' : 0 }}>{description}</p>}
      {action}
    </div>
  );
}
