import { GearIcon, PackageIcon, RocketIcon, SparklesIcon, BoltIcon } from './Icons'

const STATUS_CONFIG = {
  pending: { label: 'Pending', className: 'badge-pending', icon: <GearIcon className="w-4 h-4 inline-block mr-1" /> },
  ready_for_transport: { label: 'Ready', className: 'badge-ready', icon: <PackageIcon className="w-4 h-4 inline-block mr-1" /> },
  in_transit: { label: 'In Transit', className: 'badge-transit', icon: <RocketIcon className="w-4 h-4 inline-block mr-1" /> },
  delivered: { label: 'Delivered', className: 'badge-delivered', icon: <SparklesIcon className="w-4 h-4 inline-block mr-1" /> },
  cancelled: { label: 'Cancelled', className: 'badge-cancelled', icon: <BoltIcon className="w-4 h-4 inline-block mr-1" /> },
}

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || { label: status, className: 'badge bg-pe-dark-3', icon: null }
  return (
    <span className={config.className}>
      {config.icon} {config.label}
    </span>
  )
}
