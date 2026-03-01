import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { listShipments, updateShipmentStatus } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import { useAppContext } from '../contexts/AppContext'
import { SparklesIcon, BoltIcon } from '../components/Icons'

const STATUSES = ['pending', 'ready_for_transport', 'in_transit', 'delivered', 'cancelled']

export default function AllShipments() {
  const [searchParams] = useSearchParams()
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '')
  const [updatingId, setUpdatingId] = useState(null)
  const { isAdmin, isAgent } = useAppContext()
  const navigate = useNavigate()

  const fetchShipments = async () => {
    setLoading(true)
    try {
      const res = await listShipments(filterStatus || undefined)
      setShipments(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchShipments() }, [filterStatus])

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id)
    try {
      await updateShipmentStatus(id, newStatus)
      fetchShipments()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-800 text-2xl text-pe-light">All Shipments</h1>
          <p className="text-pe-muted text-sm mt-1">{shipments.length} shipments total</p>
        </div>
        <button onClick={fetchShipments} className="btn-secondary text-sm">↻ Refresh</button>
      </div>
      {isAgent && !isAdmin && (
        <div className="mb-4 text-sm text-pe-muted">
          The agents <strong>can't</strong> change states here.
          Use <button
            className="underline"
            onClick={() => navigate('/agent')}
          >Processing Panel</button> to assign routes and prices and process orders.
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilterStatus('')}
          className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
            filterStatus === '' ? 'bg-pe-green text-white' : 'bg-pe-dark-3 text-pe-muted hover:text-pe-light'
          }`}
        >
          all
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
              filterStatus === s ? 'bg-pe-green text-white' : 'bg-pe-dark-3 text-pe-muted hover:text-pe-light'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="card animate-pulse h-16" />)}
        </div>
      ) : shipments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3 flex items-center justify-center">
            <SparklesIcon className="w-10 h-10 text-pe-muted" />
          </div>
          <p className="text-pe-light font-display font-semibold">No shipments found</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Route</th>
                <th>Package</th>
                <th>Price</th>
                <th>Status</th>
                {isAdmin && <th>Admin Override</th>}
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id}>
                  <td className="font-mono text-pe-muted text-xs">{s.id.slice(0, 8)}...</td>
                  <td>
                    <p className="text-pe-light text-sm">{s.customer_name || '—'}</p>
                  </td>
                  <td>
                    <p className="text-pe-light text-sm">{s.origin_planet} → {s.dest_planet}</p>
                    {s.assigned_route && <p className="text-pe-green text-xs">{s.assigned_route}</p>}
                  </td>
                  <td>
                    <p className="text-pe-light text-sm capitalize">{s.package_type}</p>
                    <p className="text-pe-muted text-xs">{s.weight_kg} kg {s.is_urgent ? <BoltIcon className="w-3 h-3 inline-block ml-1" /> : ''}</p>
                  </td>
                  <td className="text-pe-yellow text-sm">
                    {s.shipping_price ? `∂${s.shipping_price}` : '—'}
                  </td>
                  <td><StatusBadge status={s.status} /></td>
                  {isAdmin && (
                    <td>
                      <select
                        className="bg-pe-dark-3 border border-pe-dark-4 text-pe-light text-xs rounded px-2 py-1 focus:outline-none focus:border-pe-green disabled:opacity-50"
                        value={s.status}
                        disabled={updatingId === s.id}
                        onChange={(e) => handleStatusChange(s.id, e.target.value)}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
