const STATUS_CONFIG = {
  pending: { label: 'Pending', className: 'badge-pending', icon: '⏳' },
  ready_for_transport: { label: 'Ready', className: 'badge-ready', icon: '📦' },
  in_transit: { label: 'In Transit', className: 'badge-transit', icon: '🚀' },
  delivered: { label: 'Delivered', className: 'badge-delivered', icon: '✅' },
  cancelled: { label: 'Cancelled', className: 'badge-cancelled', icon: '✗' },
}

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || { label: status, className: 'badge bg-pe-dark-3', icon: '?' }
  return (
    <span className={config.className}>
      {config.icon} {config.label}
    </span>
  )
}
