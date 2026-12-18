const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export default function PriorityBadge({ priority }) {
  const label = PRIORITY_LABELS[priority] || priority;
  return <span className={`badge priority-${priority}`}>{label}</span>;
}
