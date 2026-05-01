import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import { getDashboard } from '../services/api'
import Sidebar from '../components/Sidebar'
import StatCard from '../components/StatCard'
import MatchCard from '../components/MatchCard'

export default function LearnerDashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [])

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return dateStr
    }
  }

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <p className="text-sm text-gray-500">Loading dashboard...</p>
    </div>
  )

  if (!data) return null

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">
              Good morning, {data.user.firstName}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {data.pendingRequests > 0
                ? `You have ${data.pendingRequests} pending match request${data.pendingRequests > 1 ? 's' : ''}`
                : 'Welcome back to PeerMatch'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center text-sm font-medium text-purple-800">
              {data.user.firstName?.[0]}{data.user.lastName?.[0]}
            </div>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-600">Sign out</button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          <StatCard label="Active matches" value={data.stats.activeMatches} delta="+1 this week" />
          <StatCard label="Sessions completed" value={data.stats.sessionsCompleted} />
          <StatCard label="AI queries used" value={data.stats.aiQueries} />
          <StatCard label="Avg match score" value={data.stats.avgScore || '—'} />
        </div>

        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-purple-900">AI study bot — available 24/7</p>
            <p className="text-xs text-purple-600 mt-0.5">Upload your notes and get practice questions instantly</p>
          </div>
          <button onClick={() => navigate('/ai-bot')}
            className="bg-purple-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-purple-800 transition-colors">
            Open bot
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-900">My matches</h2>
              <span onClick={() => navigate('/matches')} className="text-xs text-blue-600 cursor-pointer">View all</span>
            </div>
            {data.matches && data.matches.length > 0 ? (
              data.matches.map(m => <MatchCard key={m.id} match={m} />)
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-gray-500 mb-3">No matches yet</p>
                <button onClick={() => navigate('/matches')}
                  className="bg-purple-700 text-white text-xs px-4 py-2 rounded-lg hover:bg-purple-800">
                  Find matches
                </button>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <h2 className="text-sm font-medium text-gray-900 mb-3">Upcoming sessions</h2>
            {data.upcomingSessions && data.upcomingSessions.length > 0 ? (
              data.upcomingSessions.map((s, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                  <div className="bg-gray-50 rounded-lg px-2.5 py-1.5 text-center min-w-12">
                    <p className="text-xs text-gray-400">Soon</p>
                    <p className="text-sm font-medium text-gray-900">{s.format}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{s.subject}</p>
                    <p className="text-xs text-gray-500">{formatDate(s.scheduledTime)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-gray-500 mb-3">No upcoming sessions</p>
                <button onClick={() => navigate('/book-session')}
                  className="bg-purple-700 text-white text-xs px-4 py-2 rounded-lg hover:bg-purple-800">
                  Book a session
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
