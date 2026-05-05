import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../services/authContext'
import TutorSidebar from '../components/TutorSidebar'
import { getTutorDashboard, getTutorEarnings } from '../services/api'

export default function TutorDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [accepted, setAccepted] = useState([])
  const [declined, setDeclined] = useState([])
  const [stats, setStats] = useState({
    totalEarned: 0,
    sessionsCompleted: 0,
    pendingRequests: 0,
    rating: 0,
    acceptanceRate: 0
  })
  const [earningsStats, setEarningsStats] = useState({
    totalEarned: 0,
    pending: 0,
    paidOut: 0
  })
  const [requests, setRequests] = useState([])
  const [sessions, setSessions] = useState([])

  // Derive initials from authContext — fixes hardcoded AK
  const firstName = user?.firstName || ''
  const lastName = user?.lastName || ''
  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase()

  useEffect(() => {
    getTutorDashboard()
      .then(data => {
        if (data.stats) setStats(data.stats)
        if (data.requests) setRequests(data.requests)
        if (data.upcomingSessions) setSessions(data.upcomingSessions)
      })
      .catch(() => {})

    // Fetch real earnings breakdown for the earnings card
    getTutorEarnings()
      .then(data => {
        if (data.stats) setEarningsStats(data.stats)
      })
      .catch(() => {})
  }, [])

  return (
    <div className="flex h-screen bg-gray-50">
      <TutorSidebar />
      <main className="flex-1 overflow-auto p-6">

        {/* Header — initials now from authContext */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-gray-900">
              Good morning, {firstName || 'Tutor'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {stats.pendingRequests} new match requests waiting
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center text-sm font-medium text-teal-800">
            {initials}
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            [`₦${stats.totalEarned.toLocaleString()}`, 'Earned this semester', '+₦1,500 per session'],
            [`${stats.rating}`, 'Average rating', 'From completed sessions'],
            [`${stats.sessionsCompleted}`, 'Sessions completed', 'All time'],
            [`${stats.acceptanceRate}%`, 'Acceptance rate', 'Of match requests']
          ].map(([v, l, d]) => (
            <div key={l} className="bg-white border border-gray-100 rounded-lg p-4">
              <p className="text-2xl font-medium text-gray-900 mb-1">{v}</p>
              <p className="text-xs text-gray-500">{l}</p>
              <p className="text-xs text-teal-600 mt-1">{d}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">

          {/* Incoming requests — real data from API */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-900">Incoming requests</p>
              <span onClick={() => navigate('/tutor/requests')}
                className="text-xs text-blue-600 cursor-pointer hover:underline">
                View all
              </span>
            </div>
            {requests.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No pending requests</p>
            ) : (
              requests.slice(0, 3).map(r => (
                !declined.includes(r.id) && (
                  <div key={r.id} className="mb-3 last:mb-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-xs font-medium text-purple-800">
                        {r.initials}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{r.name}</p>
                        <p className="text-xs text-gray-500">{r.subject} · {r.type}</p>
                      </div>
                      <span className="text-xs bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full">
                        {r.score}%
                      </span>
                    </div>
                    {accepted.includes(r.id) ? (
                      <div className="text-xs text-center py-2 bg-teal-50 text-teal-800 rounded-lg">
                        Accepted ✓
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => setAccepted([...accepted, r.id])}
                          className="flex-1 py-1.5 bg-teal-700 text-white text-xs rounded-lg hover:bg-teal-800">
                          Accept
                        </button>
                        <button onClick={() => setDeclined([...declined, r.id])}
                          className="flex-1 py-1.5 border border-gray-200 text-gray-500 text-xs rounded-lg hover:bg-gray-50">
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                )
              ))
            )}
          </div>

          {/* Upcoming sessions — real data from API */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Upcoming sessions</p>
            {sessions.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No upcoming sessions</p>
            ) : (
              sessions.slice(0, 3).map((s, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
                  <div className="bg-gray-50 rounded-lg px-2.5 py-1.5 text-center min-w-12">
                    <p className="text-xs text-gray-400">{s.date}</p>
                    <p className="text-sm font-medium text-gray-900">{s.time}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{s.learnerName || s.name}</p>
                    <p className="text-xs text-gray-500">{s.subject || s.course}</p>
                  </div>
                  <button className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    View
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">

          {/* Active learners — navigates to full page */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-900">Active learners</p>
              <span onClick={() => navigate('/tutor/learners')}
                className="text-xs text-blue-600 cursor-pointer hover:underline">
                View all
              </span>
            </div>
            <p className="text-sm text-gray-400 text-center py-4">
              Visit <span className="text-teal-600 cursor-pointer hover:underline"
                onClick={() => navigate('/tutor/learners')}>My learners</span> to see full details
            </p>
          </div>

          {/* Earnings card — all three values now real */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-sm font-medium text-gray-900 mb-3">Earnings & payout</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                [`₦${earningsStats.totalEarned.toLocaleString()}`, 'Total earned'],
                [`₦${earningsStats.pending.toLocaleString()}`, 'Pending'],
                [`₦${earningsStats.paidOut.toLocaleString()}`, 'Paid out']
              ].map(([v, l]) => (
                <div key={l} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-base font-medium text-gray-900">{v}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{l}</p>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/tutor/earnings')}
              className="w-full py-2 border border-teal-600 text-teal-700 text-sm rounded-lg hover:bg-teal-50 transition-colors">
              View full earnings
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}