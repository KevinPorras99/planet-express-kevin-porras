import { useEffect, useState } from 'react'
import { listUsers, updateUserRole, updateUserStatus } from '../lib/api'
import { useAppContext } from '../contexts/AppContext'

const ROLES = ['admin', 'agent', 'customer']

const roleColor = {
  admin: 'text-pe-yellow',
  agent: 'text-blue-400',
  customer: 'text-pe-green-light',
}

export default function UsersAdmin() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const { dbUser } = useAppContext()

  const fetchUsers = async () => {
    try {
      const res = await listUsers()
      setUsers(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserRole(id, role)
      fetchUsers()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to update role')
    }
  }

  const handleStatusToggle = async (id, is_active) => {
    try {
      await updateUserStatus(id, !is_active)
      fetchUsers()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to update status')
    }
  }

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <h1 className="font-display font-800 text-2xl text-pe-light">User Management</h1>
        <p className="text-pe-muted text-sm mt-1">Crew roster of Planet Express, Inc.</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-16" />)}
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === dbUser?.id
                return (
                  <tr key={u.id}>
                    <td>
                      <p className="text-pe-light text-sm font-medium">{u.full_name}</p>
                      {isSelf && <span className="text-pe-green text-xs font-mono">(you)</span>}
                    </td>
                    <td className="text-pe-muted text-sm">{u.email}</td>
                    <td>
                      <select
                        className="bg-pe-dark-3 border border-pe-dark-4 text-xs rounded px-2 py-1 focus:outline-none focus:border-pe-green disabled:opacity-50"
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? 'badge-delivered' : 'badge-cancelled'}`}>
                        {u.is_active ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td className="text-pe-muted text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      {!isSelf && (
                        <button
                          onClick={() => handleStatusToggle(u.id, u.is_active)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            u.is_active
                              ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                              : 'bg-green-500/15 text-green-400 hover:bg-green-500/25'
                          }`}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
