import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listMyShipments, cancelShipment } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import { PlusIcon, SparklesIcon, BoltIcon, ChartIcon } from '../components/Icons'

export default function MyShipments() {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState(null)
  const navigate = useNavigate()

  const fetchShipments = async () => {
    try {
      const res = await listMyShipments()
      setShipments(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchShipments() }, [])

  const handleCancel = async (id) => {
    const reason = prompt('Reason for cancellation (optional):') ?? ''
    if (reason === null) return
    setCancellingId(id)
    try {
      await cancelShipment(id, reason)
      fetchShipments()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to cancel shipment')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-800 text-2xl text-pe-light">My Shipments</h1>
          <p className="text-pe-muted text-sm mt-1">Track your intergalactic deliveries</p>
        </div>
        <button onClick={() => navigate('/new-shipment')} className="btn-primary flex items-center gap-2">
          <PlusIcon className="w-4 h-4" />
          <span className="hidden sm:inline">New Shipment</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse h-24" />
          ))}
        </div>
      ) : shipments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3 flex items-center justify-center">
            <SparklesIcon className="w-10 h-10 text-pe-muted" />
          </div>
          <p className="text-pe-light font-display font-semibold">No shipments yet</p>
          <p className="text-pe-muted text-sm mt-2">The universe awaits your first delivery!</p>
          <button onClick={() => navigate('/new-shipment')} className="btn-primary mt-4">
            Create First Shipment
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {shipments.map((s) => (
            <div key={s.id} className="card hover:border-pe-dark-4 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <StatusBadge status={s.status} />
                    {s.is_urgent && (
                      <span className="badge bg-red-500/15 text-red-400 border border-red-500/30"><BoltIcon className="w-4 h-4 inline-block mr-1" />URGENT</span>
                    )}
                    <span className="badge bg-pe-dark-3 text-pe-muted border border-pe-dark-4">
                      {s.package_type}
                    </span>
                  </div>
                  <p className="text-pe-light font-medium text-sm truncate">
                    {s.origin_planet}, {s.origin_galaxy} → {s.dest_planet}, {s.dest_galaxy}
                  </p>
                  <p className="text-pe-muted text-xs font-mono mt-1">
                    {s.weight_kg} kg · ID: {s.id.slice(0, 8)}...
                  </p>
                  {s.assigned_route && (
                    <p className="text-pe-green text-xs mt-1"><ChartIcon className="w-3 h-3 inline-block mr-1" />Route: {s.assigned_route}</p>
                  )}
                  {s.shipping_price && (
                    <p className="text-pe-yellow text-xs">Price: ∂{s.shipping_price} memo-chips</p>
                  )}
                  {s.cancel_reason && (
                    <p className="text-red-400 text-xs mt-1">{s.cancel_reason}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-pe-muted text-xs hidden sm:block">
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                  {s.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(s.id)}
                      disabled={cancellingId === s.id}
                      className="btn-danger text-xs !py-1.5 !px-3"
                    >
                      {cancellingId === s.id ? '...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
