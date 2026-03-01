import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDashboardStats } from '../lib/api'
import { PackageIcon, RocketIcon, SparklesIcon, BoltIcon, ChartIcon } from '../components/Icons'

const CARDS = [
  {
    key: 'processed',
    label: 'Processed',
    status: 'ready_for_transport',
    icon: <PackageIcon className="w-6 h-6" />,
    color: 'from-blue-600/20 to-blue-500/5',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    desc: 'Ready for transport',
  },
  {
    key: 'in_transit',
    label: 'En Route',
    status: 'in_transit',
    icon: <RocketIcon className="w-6 h-6" />,
    color: 'from-purple-600/20 to-purple-500/5',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
    desc: 'Flying through space',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    status: 'delivered',
    icon: <SparklesIcon className="w-6 h-6" />,
    color: 'from-green-600/20 to-green-500/5',
    border: 'border-green-500/30',
    text: 'text-green-400',
    desc: 'Mission accomplished',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    status: 'cancelled',
    icon: <BoltIcon className="w-6 h-6" />,
    color: 'from-red-600/20 to-red-500/5',
    border: 'border-red-500/30',
    text: 'text-red-400',
    desc: 'Lost in the void',
  },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const fetchStats = async () => {
    try {
      setLoading(true)
      const res = await getDashboardStats()
      setStats(res.data)
      setError(null)
    } catch (e) {
      setError('Failed to load stats. The servers might be on a delivery run.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStats() }, [])

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-800 text-2xl sm:text-3xl text-pe-light">
            Mission Control
          </h1>
          <p className="text-pe-muted text-sm mt-1 font-mono">
            "Good news everyone — here are your deliveries!"
          </p>
        </div>
        <button onClick={fetchStats} className="btn-secondary flex items-center gap-2 text-sm">
          <ChartIcon className={loading ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {CARDS.map((card, i) => (
          <button
            key={card.key}
            onClick={() => navigate(`/shipments?status=${card.status}`)}
            className={`bg-gradient-to-b ${card.color} border ${card.border} rounded-xl p-5 text-left
                       hover:scale-105 hover:shadow-lg transition-all duration-200 animate-slide-up group`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <span className="text-pe-muted text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                View →
              </span>
            </div>
            <div className={`font-display font-800 text-3xl ${card.text} mb-1`}>
              {loading ? (
                <span className="inline-block w-10 h-8 bg-pe-dark-3 rounded animate-pulse" />
              ) : (
                stats?.[card.key] ?? 0
              )}
            </div>
            <p className="font-display font-semibold text-pe-light text-sm">{card.label}</p>
            <p className="text-pe-muted text-xs mt-0.5">{card.desc}</p>
          </button>
        ))}
      </div>

      {/* Summary */}
      {stats && (
        <div className="card">
          <h2 className="font-display font-700 text-pe-light text-lg mb-4">Fleet Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-pe-dark-3 rounded-lg p-4">
              <p className="text-pe-muted text-xs font-mono mb-1">TOTAL MISSIONS</p>
              <p className="font-display font-800 text-2xl text-pe-light">{stats.total}</p>
            </div>
            <div className="bg-pe-dark-3 rounded-lg p-4">
              <p className="text-pe-muted text-xs font-mono mb-1">AWAITING AGENT</p>
              <p className="font-display font-800 text-2xl text-yellow-400">{stats.pending}</p>
            </div>
            <div className="bg-pe-dark-3 rounded-lg p-4 col-span-2 sm:col-span-1">
              <p className="text-pe-muted text-xs font-mono mb-1">SUCCESS RATE</p>
              <p className="font-display font-800 text-2xl text-pe-green-light">
                {stats.total > 0
                  ? `${Math.round((stats.delivered / stats.total) * 100)}%`
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
