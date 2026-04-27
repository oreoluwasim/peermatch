import { useState, useEffect } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { getAllUsers, suspendUser } from '../services/api'

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    getAllUsers()
      .then(data => setUsers(data.users || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSuspend = async (userId) => {
    try {
      const result = await suspendUser(userId)
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, isActive: result.isActive } : u
      ))
    } catch (err) {
      alert('Could not update user status.')
    }
  }

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'All' || u.role === filter.toLowerCase()
    return matchSearch && matchFilter
  })

  if (loading) return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">Loading users...</p>
      </main>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">User management</h1>
            <p className="text-sm text-gray-500 mt-0.5">{users.length} registered accounts</p>
          </div>
        </div>

        <div className="flex gap-3 mb-4">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="flex-1 max-w-sm border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-400" />
          <div className="flex gap-2">
            {['All', 'Learner', 'Tutor', 'Admin'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  filter === f
                    ? 'bg-red-600 text-white border-red-600'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>{f}</button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="grid grid-cols-6 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
            <span className="col-span-2">Name</span>
            <span>Role</span>
            <span>Department</span>
            <span>Year</span>
            <span>Status</span>
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">No users found</p>
            </div>
          ) : filtered.map((u) => (
            <div key={u.id} className="grid grid-cols-6 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
              <div className="col-span-2">
                <p className="text-sm font-medium text-gray-900">{u.name}</p>
                <p className="text-xs text-gray-400">{u.email}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full w-fit ${
                u.role === 'tutor' ? 'bg-teal-50 text-teal-700' :
                u.role === 'admin' ? 'bg-red-50 text-red-700' :
                'bg-purple-50 text-purple-700'
              }`}>{u.role}</span>
              <span className="text-sm text-gray-600">{u.department || '—'}</span>
              <span className="text-sm text-gray-600">{u.year || '—'}</span>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  u.isActive ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'
                }`}>
                  {u.isActive ? 'Active' : 'Suspended'}
                </span>
                {u.role !== 'admin' && (
                  <button onClick={() => handleSuspend(u.id)}
                    className="text-xs text-gray-400 hover:text-red-600 transition-colors">
                    {u.isActive ? 'Suspend' : 'Reactivate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}