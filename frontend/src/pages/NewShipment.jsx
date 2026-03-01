import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createShipment } from '../lib/api'
import { RocketIcon, PackageIcon, ChartIcon, BoltIcon, GearIcon } from '../components/Icons'

const GALAXIES = [
  'Milky Way', 'Andromeda', 'Omicron Persei', 'Neutral Zone',
  'Amphibios', 'Decapod Galaxy', 'Amazonia Galaxy', 'Chapek Galaxy',
]

const ROUTES_PLANETS = {
  'Milky Way': ['Earth', 'Mars', 'Chapek 9', 'Kif\'s Homeworld', 'Robot World'],
  'Andromeda': ['Canopus 4', 'Xanthor Prime', 'Doomsday Rock'],
  'Omicron Persei': ['Omicron Persei 8', 'Omicron Persei 9'],
  'Neutral Zone': ['Neutral Planet', 'The Nothing'],
  'Amphibios': ['Amphibios 9'],
  'Decapod Galaxy': ['Decapod 10', 'Decapod 11'],
  'Amazonia Galaxy': ['Amazonia 1'],
  'Chapek Galaxy': ['Chapek 9', 'Robot Hell'],
}

export default function NewShipment() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [form, setForm] = useState({
    origin_galaxy: '',
    origin_planet: '',
    dest_galaxy: '',
    dest_planet: '',
    package_type: '',
    weight_kg: '',
    is_urgent: false,
  })

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const validate = () => {
    if (!form.origin_galaxy || !form.origin_planet) return 'Origin is required'
    if (!form.dest_galaxy || !form.dest_planet) return 'Destination is required'
    if (
      form.origin_galaxy === form.dest_galaxy &&
      form.origin_planet === form.dest_planet
    ) return 'Destination cannot be same as origin'
    if (!form.package_type) return 'Package type is required'
    const w = parseFloat(form.weight_kg)
    if (!form.weight_kg || isNaN(w) || w <= 0 || w > 9999.99) return 'Weight must be between 0 and 9999.99 kg'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) { setError(err); return }

    setLoading(true)
    setError(null)
    try {
      const res = await createShipment({ ...form, weight_kg: parseFloat(form.weight_kg) })
      setSuccess(res.data.id)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to create shipment')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto animate-slide-up">
        <div className="card text-center">
          <div className="text-5xl mb-4 flex items-center justify-center"><RocketIcon className="w-12 h-12 text-pe-light" /></div>
          <h2 className="font-display font-800 text-xl text-pe-light mb-2">Shipment Created!</h2>
          <p className="text-pe-muted text-sm mb-4">Your package is in capable hands — or claws, or tentacles.</p>
          <div className="bg-pe-dark-3 rounded-lg p-3 mb-6">
            <p className="text-pe-muted text-xs font-mono mb-1">TRACKING ID</p>
            <p className="font-mono text-pe-green-light text-sm break-all">{success}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/my-shipments')} className="btn-primary flex-1">
              View My Shipments
            </button>
            <button onClick={() => { setSuccess(null); setForm({ origin_galaxy: '', origin_planet: '', dest_galaxy: '', dest_planet: '', package_type: '', weight_kg: '', is_urgent: false }) }} className="btn-secondary flex-1">
              New Shipment
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <div className="mb-6">
        <h1 className="font-display font-800 text-2xl text-pe-light">New Shipment Request</h1>
        <p className="text-pe-muted text-sm mt-1">Fill out the manifest and we'll get it there — eventually.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 text-red-400 text-sm">
          ⚠ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Origin */}
        <div className="card">
          <h3 className="font-display font-semibold text-pe-light mb-4 flex items-center gap-2">
            <ChartIcon className="w-5 h-5" /> Origin
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Galaxy *</label>
              <select className="input" value={form.origin_galaxy} onChange={(e) => { set('origin_galaxy', e.target.value); set('origin_planet', '') }} required>
                <option value="">Select galaxy...</option>
                {GALAXIES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Planet *</label>
              <select className="input" value={form.origin_planet} onChange={(e) => set('origin_planet', e.target.value)} required disabled={!form.origin_galaxy}>
                <option value="">Select planet...</option>
                {(ROUTES_PLANETS[form.origin_galaxy] || []).map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Destination */}
        <div className="card">
          <h3 className="font-display font-semibold text-pe-light mb-4 flex items-center gap-2">
            <ChartIcon className="w-5 h-5" /> Destination
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Galaxy *</label>
              <select className="input" value={form.dest_galaxy} onChange={(e) => { set('dest_galaxy', e.target.value); set('dest_planet', '') }} required>
                <option value="">Select galaxy...</option>
                {GALAXIES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Planet *</label>
              <select className="input" value={form.dest_planet} onChange={(e) => set('dest_planet', e.target.value)} required disabled={!form.dest_galaxy}>
                <option value="">Select planet...</option>
                {(ROUTES_PLANETS[form.dest_galaxy] || []).map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Package details */}
        <div className="card">
          <h3 className="font-display font-semibold text-pe-light mb-4 flex items-center gap-2">
            <PackageIcon className="w-5 h-5" /> Package Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Package Type *</label>
              <select className="input" value={form.package_type} onChange={(e) => set('package_type', e.target.value)} required>
                <option value="">Select type...</option>
                <option value="regular">Regular</option>
                <option value="fragile">Fragile</option>
                <option value="weapons">Weapons</option>
              </select>
            </div>
            <div>
              <label className="block text-pe-muted text-xs font-mono mb-2 uppercase">Weight (kg) *</label>
              <input
                type="number"
                className="input"
                placeholder="0.01"
                min="0.01"
                max="9999.99"
                step="0.01"
                value={form.weight_kg}
                onChange={(e) => set('weight_kg', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mt-4">
              <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-10 h-6 rounded-full transition-colors ${form.is_urgent ? 'bg-pe-red' : 'bg-pe-dark-4'} relative`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${form.is_urgent ? 'left-5' : 'left-1'}`} />
              </div>
              <input type="checkbox" className="sr-only" checked={form.is_urgent} onChange={(e) => set('is_urgent', e.target.checked)} />
              <span className="text-pe-light text-sm"><BoltIcon className="w-4 h-4 inline-block mr-1" />Mark as urgent</span>
              {form.is_urgent && <span className="text-xs text-pe-red font-mono">+PRIORITY FEE</span>}
            </label>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full text-center justify-center flex items-center gap-2 py-3">
          {loading ? (
            <>Launching shipment...</>
          ) : (
            <><RocketIcon className="w-5 h-5" /> Submit Shipment Request</>
          )}
        </button>
      </form>
    </div>
  )
}
