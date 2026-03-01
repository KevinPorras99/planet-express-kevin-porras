import { useEffect, useState } from 'react'
import { listShipments, processShipment, cancelShipment } from '../lib/api'
import StatusBadge from '../components/StatusBadge'
import { SparklesIcon, ChartIcon, BoltIcon } from '../components/Icons'

const PREDEFINED_ROUTES = [
  'Ruta Alfa-7', 'Ruta Nebulosa', 'Corredor Omicron-7',
  'Nebulosa Express', 'Ruta Omega-3', 'Corredor de Omicron Persei 8',
  'Ruta Delta-Canopus', 'Hyper-Express Andromeda', 'Corredor Neutro',
]

export default function AgentPanel() {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null) // shipment being processed
  const [form, setForm] = useState({ assigned_route: '', shipping_price: '' })
  const [submitting, setSubmitting] = useState(false)
  const [filterStatus, setFilterStatus] = useState('pending')

  const fetchShipments = async () => {
    setLoading(true)
    try {
      const res = await listShipments(filterStatus)
      setShipments(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchShipments() }, [filterStatus])

  const handleProcess = async (e) => {
    e.preventDefault()
    if (!processing) return
    const price = parseFloat(form.shipping_price)
    if (!form.assigned_route) { alert('Please select a route'); return }
    if (!price || price <= 0) { alert('Please enter a valid price'); return }

    setSubmitting(true)
    try {
      await processShipment(processing.id, {
        assigned_route: form.assigned_route,
        shipping_price: price,
      })
      setProcessing(null)
      setForm({ assigned_route: '', shipping_price: '' })
      fetchShipments()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to process shipment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async (s) => {
    const reason = prompt('Reason for cancellation:')
    if (reason === null) return
    try {
      await cancelShipment(s.id, reason)
      fetchShipments()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed')
    }
  }

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <h1 className="font-display font-800 text-2xl text-pe-light">Processing Panel</h1>
        <p className="text-pe-muted text-sm mt-1">Assign routes and prices to pending shipments</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['pending', 'ready_for_transport', 'in_transit', 'delivered', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
              filterStatus === s
                ? 'bg-pe-green text-white'
                : 'bg-pe-dark-3 text-pe-muted hover:text-pe-light'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-24" />)}
        </div>
      ) : shipments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-3 flex items-center justify-center">
            <SparklesIcon className="w-10 h-10 text-pe-muted" />
          </div>
          <p className="text-pe-light font-display font-semibold">No shipments with this status</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Route</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Status</th>
                <th>Date</th>
                {filterStatus === 'pending' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id}>
                  <td>
                    <p className="text-pe-light text-sm">
                      {s.origin_planet} → {s.dest_planet}
                    </p>
                    <p className="text-pe-muted text-xs">{s.origin_galaxy} → {s.dest_galaxy}</p>
                    {s.assigned_route && (
                      <p className="text-pe-green text-xs"><ChartIcon className="w-3 h-3 inline-block mr-1" />{s.assigned_route}</p>
                    )}
                  </td>
                  <td>
                    <p className="text-pe-light text-sm">{s.customer_name || '—'}</p>
                  </td>
                  <td>
                    <p className="text-pe-light text-sm capitalize">{s.package_type}</p>
                    <p className="text-pe-muted text-xs">{s.weight_kg} kg</p>
                    {s.is_urgent && <span className="text-red-400 text-xs"><BoltIcon className="w-4 h-4 inline-block mr-1" />Urgent</span>}
                  </td>
                  <td><StatusBadge status={s.status} /></td>
                  <td className="text-pe-muted text-xs">
                    {new Date(s.created_at).toLocaleDateString()}
                  </td>
                  {filterStatus === 'pending' && (
                    <td>
                      <div className="flex gap-2">
                        <button
                          onClick={() => { setProcessing(s); setForm({ assigned_route: '', shipping_price: '' }) }}
                          className="btn-primary text-xs !py-1.5 !px-3"
                        >
                          Process
                        </button>
                        <button
                          onClick={() => handleCancel(s)}
                          className="btn-danger text-xs !py-1.5 !px-3"
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Process modal */}
      {processing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-pe-dark-2 border border-pe-dark-3 rounded-2xl w-full max-w-lg">
            <div className="p-6 border-b border-pe-dark-3">
              <h2 className="font-display font-700 text-xl text-pe-light">Process Shipment</h2>
              <p className="text-pe-muted text-sm mt-1">
                {processing.origin_planet} → {processing.dest_planet}
              </p>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-pe-dark-3 rounded-lg p-3">
                <div>
                  <p className="text-pe-muted text-xs">Customer</p>
                  <p className="text-pe-light">{processing.customer_name}</p>
                </div>
                <div>
                  <p className="text-pe-muted text-xs">Package</p>
                  <p className="text-pe-light capitalize">{processing.package_type} · {processing.weight_kg} kg</p>
                </div>
                <div>
                  <p className="text-pe-muted text-xs">Origin</p>
                  <p className="text-pe-light">{processing.origin_planet}, {processing.origin_galaxy}</p>
                </div>
                <div>
                  <p className="text-pe-muted text-xs">Destination</p>
                  <p className="text-pe-light">{processing.dest_planet}, {processing.dest_galaxy}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProcess} className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-pe-muted text-xs font-mono mb-2">ASSIGN ROUTE *</label>
                <select className="input" value={form.assigned_route} onChange={(e) => setForm({ ...form, assigned_route: e.target.value })} required>
                  <option value="">Select route...</option>
                  {PREDEFINED_ROUTES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-pe-muted text-xs font-mono mb-2">SHIPPING PRICE (∂ memo-chips) *</label>
                <input
                  type="number"
                  className="input"
                  placeholder="250.00"
                  min="0.01"
                  step="0.01"
                  value={form.shipping_price}
                  onChange={(e) => setForm({ ...form, shipping_price: e.target.value })}
                  required
                />
              </div>
                <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? 'Processing...' : 'Mark Ready for Transport'}
                </button>
                <button type="button" onClick={() => setProcessing(null)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
