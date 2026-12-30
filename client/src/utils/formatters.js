export function formatTimestamp(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getClassificationTone(classification) {
  switch (classification) {
    case 'High-priority lead':
      return 'gold';
    case 'Potential lead':
      return 'green';
    default:
      return 'muted';
  }
}

export function getStatusTone(status) {
  switch (status) {
    case 'Won':
      return 'green';
    case 'Proposal Sent':
    case 'Qualified':
      return 'gold';
    case 'Lost':
      return 'danger';
    case 'Contacted':
      return 'info';
    default:
      return 'muted';
  }
}
